"""按 UTC 日汇总经单独同意的功能使用量。"""
from __future__ import annotations

import asyncio
import json
import os
import re
import uuid
from datetime import datetime, timedelta, timezone

from filelock import FileLock, Timeout

from . import __version__, posthog_reporting
from .fsutil import atomic_write_text
from .reporting_identity import event_metadata

SCHEMA = 2
FEATURES = frozenset({'catalog_search', 'catalog_filter', 'library_scan', 'library_collection',
                      'web_playback', 'external_playback', 'subscription_add'})
CATALOG_FILTERS = frozenset({'column_filters', 'tag', 'len', 'dur_min', 'dur_max', 'orient', 'region',
                             'year', 'translation_missing'})


def _path(config):
    return config.directory('state') / 'product-usage.json'


def _lock(path):
    return FileLock(path.with_suffix('.lock'), timeout=0.2)


def _load(path):
    try:
        state = json.loads(path.read_text(encoding='utf-8'))
        if (type(state.get('schema')) is int and state['schema'] == SCHEMA
                and uuid.UUID(hex=state['instance']).hex == state['instance'] and isinstance(state['days'], dict)):
            return state
    except (OSError, ValueError, TypeError, AttributeError, KeyError):
        pass
    return {}


def _write(path, state):
    atomic_write_text(path, json.dumps(state, separators=(',', ':')))


def snapshot(config):
    state = _load(_path(config))
    return {'enabled': bool(state), 'available': bool(posthog_reporting.target()),
            'delivery': state.get('delivery')}


def save(config, enabled):
    if type(enabled) is not bool:
        raise ValueError('enabled must be a boolean')
    path = _path(config)
    path.parent.mkdir(parents=True, exist_ok=True)
    with _lock(path):
        if enabled:
            if not _load(path):
                _write(path, {'schema': SCHEMA, 'instance': uuid.uuid4().hex, 'days': {}})
        else:
            path.unlink(missing_ok=True)
    return snapshot(config)


def catalog_features(route, args):
    if route != 'items' or args.get('offset', '0') != '0' or args.get('summary_only') == '1':
        return ()
    return (
        *(('catalog_search',) if args.get('q', '').strip() else ()),
        *(('catalog_filter',) if any(args.get(key) for key in CATALOG_FILTERS) else ()),
    )


def post_features(route, body):
    if route in {'play', 'follow/play'}:
        return ('web_playback',)
    action = body.get('action')
    if route == 'follow/source' and (action or 'add') == 'add':
        return ('subscription_add',)
    if route == 'feeds/source' and (action in ('follow-name', 'follow-pages')
                                    or (action == 'follow' and body.get('enabled') is True)):
        return ('subscription_add',)
    return ()


def _today():
    return datetime.now(timezone.utc).date()


def _record(path, instance, features, succeeded):
    with _lock(path):
        state = _load(path)
        if state.get('instance') != instance:
            return
        days = state['days']
        today = _today()
        oldest = (today - timedelta(days=7)).isoformat()
        state['days'] = days = {key: value for key, value in days.items() if key >= oldest}
        daily = days.setdefault(f'{today.isoformat()}/{__version__}', {})
        for feature in features:
            counts = daily.setdefault(feature, [0, 0])
            counts[0 if succeeded else 1] += 1
        _write(path, state)


def measure(config, features):
    """捕获动作开始时的授权，布尔结果进入计数。"""
    if not features or not posthog_reporting.target():
        return lambda _success: None
    path = _path(config)
    instance = _load(path).get('instance')

    def finish(success):
        if instance and type(success) is bool:
            try:
                _record(path, instance, features, success)
            except (OSError, Timeout, ValueError, TypeError, KeyError, AttributeError, IndexError):
                pass

    return finish


def observe_response(config, features, operation):
    finish = measure(config, features)
    try:
        result = operation()
    except Exception as error:
        if getattr(error, 'status_code', None) != 409:
            finish(False)
        raise
    status = getattr(result, 'status_code', 200)
    if status != 409:
        accepted = not isinstance(result, dict) or all(result.get(key) is not False for key in ('ok', 'opened'))
        finish(status < 400 and accepted)
    return result


def _take(path):
    with _lock(path):
        state = _load(path)
        if not state.get('days'):
            return None, {}
        today = _today()
        lower, upper = (today - timedelta(days=7)).isoformat(), today.isoformat()
        days = {key: value for key, value in state['days'].items() if lower <= key < upper}
        if any(key < upper for key in state['days']):
            state['days'] = {key: value for key, value in state['days'].items() if key >= upper}
            _write(path, state)
        return state['instance'], days


def _items(days):
    environment = event_metadata('usage')['environment']
    for key, daily in days.items():
        day, _, release = key.partition('/')
        try:
            if (datetime.fromisoformat(day).date().isoformat() != day or not isinstance(daily, dict)
                    or not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', release)):
                continue
        except ValueError:
            continue
        for feature, counts in daily.items():
            if (feature in FEATURES and isinstance(counts, list) and len(counts) == 2
                    and all(type(count) is int and 0 <= count < 2**53 for count in counts) and sum(counts)):
                yield {'usage_day': day, 'feature': feature, 'peach_version': release,
                       'environment': environment, 'usage_schema': SCHEMA, 'attempts': sum(counts),
                       'successes': counts[0], 'failures': counts[1]}


def flush(config):
    target = posthog_reporting.target()
    path = _path(config)
    if not target or os.environ.get('PEACH_REPORTING_TEST_MODE') == '1' or not _load(path).get('days'):
        return
    instance, days = _take(path)
    items = list(_items(days))
    if not items:
        return
    status = posthog_reporting.send(target, instance, items,
                                    lambda: _load(path).get('instance') == instance)
    with _lock(path):
        state = _load(path)
        if state.get('instance') == instance:
            state['delivery'] = {'status': status, 'at': datetime.now(timezone.utc).isoformat()}
            _write(path, state)


async def run(config):
    if os.environ.get('PEACH_REPORTING_TEST_MODE') == '1':
        return
    while True:
        try:
            await asyncio.to_thread(flush, config)
        except (OSError, Timeout, ValueError, TypeError, KeyError):
            pass
        await asyncio.sleep(300)
