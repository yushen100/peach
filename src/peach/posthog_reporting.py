"""PostHog Cloud 接收配置与显式功能汇总事件。"""
from __future__ import annotations

import json
import os
import re
import uuid
from datetime import datetime, timezone

import httpx

from . import __version__
from .peach_proxy import http_client

HOSTS = frozenset({'https://us.i.posthog.com', 'https://eu.i.posthog.com'})
TOKEN_ENV = 'POSTHOG_PROJECT_TOKEN'
HOST_ENV = 'POSTHOG_HOST'


def parse_target(token: str, host: str) -> tuple[str, str] | None:
    if re.fullmatch(r'phc_[A-Za-z0-9_-]{3,160}', token) and host.rstrip('/') in HOSTS:
        return token, host.rstrip('/')
    return None


def target() -> tuple[str, str] | None:
    token, host = os.environ.get(TOKEN_ENV, '').strip(), os.environ.get(HOST_ENV, '').strip()
    if token or host:
        return parse_target(token, host)
    from .settings_file import PROJECT_ROOT
    try:
        data = json.loads((PROJECT_ROOT / 'sentry.json').read_text(encoding='utf-8'))
        return parse_target(data.get('posthog_project_token', ''), data.get('posthog_host', ''))
    except (OSError, ValueError, TypeError, AttributeError):
        return None


def _timestamp():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')


def send(destination, instance, rows, allowed):
    """发送封闭日的白名单汇总。HTTP 成功还需逐条读取接收结果。"""
    if os.environ.get('PEACH_REPORTING_TEST_MODE') == '1':
        return 'blocked'
    token, host = destination
    events = [{
        'event': 'peach_feature_usage',
        'uuid': str(uuid.uuid7()),
        'distinct_id': instance,
        'timestamp': f"{row['usage_day']}T23:59:59.000Z",
        'options': {'process_person_profile': False, 'disable_skew_correction': True},
        'properties': {**row, '$geoip_disable': True},
    } for row in rows]
    now = _timestamp()
    headers = {
        'Authorization': f'Bearer {token}',
        'User-Agent': f'Peach/{__version__}',
        'PostHog-Sdk-Info': f'Peach/{__version__}',
        'PostHog-Request-Id': str(uuid.uuid4()),
        'PostHog-Attempt': '1',
        'PostHog-Request-Timestamp': now,
    }
    try:
        with http_client(timeout=5, follow_redirects=False) as client:
            if not allowed():
                return 'blocked'
            response = client.post(f'{host}/i/v1/analytics/events', headers=headers,
                                   json={'created_at': now, 'batch': events})
    except httpx.HTTPError:
        return 'unknown'
    if response.status_code != 200:
        return 'failed'
    try:
        results = response.json()['results']
        states = [results[event['uuid']]['result'] for event in events]
    except (ValueError, KeyError, TypeError):
        return 'unknown'
    accepted = sum(state in ('ok', 'warning') for state in states)
    if accepted == len(events):
        return 'accepted'
    return 'partial' if accepted else 'failed'
