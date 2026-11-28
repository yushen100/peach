"""既有库边车识别和统一处理的隔离回归。"""
import io
import csv
import json
import os
import sqlite3
import tempfile
import threading
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path, PureWindowsPath
from types import SimpleNamespace
from unittest.mock import DEFAULT, Mock, patch
from contextlib import closing, contextmanager

from filelock import FileLock
from PIL import Image
from peach import artifact_rules, library_processing, upgrade_rules

from peach.field_owners import auto_owner, owner_of, review_owner
from peach.genre_taxonomy import map_genres
from peach.jav_cover_fetch import NotFound
from peach.metadata import relayed
from peach.http import HttpResponse
from peach.library_nfo import read_nfo, sidecars, local_art
from peach.library_processing import (STALL_AFTER_SECONDS, ProcessingBusy, _candidate_identity, _save,
                                      decorate, issues_path, _merge_local_performer_profiles,
                                      process_library, snapshot, state_path, _fields)
from peach.metadata_auto_apply import _apply_metadata_candidate
from peach.repository import LedgerDatabase
from peach.review_csv import read_rows
from peach.settings_file import PeachConfig
from support.conditions import windows_ledger_roots, without_capacity_reserve
from support.ledger import fresh_ledger


def setUpModule():
    # 这些用例不测容量闸；不让本机磁盘余量决定它们红不红（见 `without_capacity_reserve`）。
    reserve = without_capacity_reserve()
    reserve.start()
    unittest.addModuleCleanup(reserve.stop)
    # 本模块隔离系统 OCR；逐帧判定与后台接线由 test_junk_visual 覆盖。
    reader = patch('peach.image_ocr.ImageReader.read', return_value=[''] * 9)
    reader.start()
    unittest.addModuleCleanup(reader.stop)


#: 只防工作线程卡死的上限，不是判据：负载高时一轮处理要几十秒，判据是线程自己的状态。
HUNG_THREAD_SECONDS = 180.0


def wait_while_running(done, *threads, until=None):
    """等 `done()` 成立，或 `threads` 全部结束（再等也不会成立了），返回 `done()`。

    `until` 是单调时钟上的卡死上限，默认从现在起 `HUNG_THREAD_SECONDS`。
    """
    until = time.monotonic() + HUNG_THREAD_SECONDS if until is None else until
    while not done() and any(thread.is_alive() for thread in threads) and time.monotonic() < until:
        time.sleep(0.01)
    return done()


def stub_provider():
    """只关心 r18.dev 那一档的用例用它：DMM 兜底与综合索引那两档按「没有」桩掉。

    来源链在 r18.dev 没给全必填标量时会接着问 DMM，再问综合索引（`peach.metadata_routes`）。
    桩不给答复，那几问拿到的是 Mock 的自动属性，报出来的错和被测行为无关。
    `provider.query.return_value` 与 `side_effect` 仍由各用例设，只对 r18.dev 那一问生效。
    """
    provider = Mock()

    def dmm_has_nothing(code, source='r18dev', **_):
        if source in ('dmm', 'javdb'):
            raise NotFound(*relayed('HTTP 404'))
        return DEFAULT

    provider.query.side_effect = dmm_has_nothing
    provider.community.side_effect = NotFound('errors.libraryProcessing.communitySaidNo')
    provider.amane.side_effect = NotFound('errors.libraryProcessing.amaneSitesSaidNo')
    provider.wiki.side_effect = NotFound('errors.seesaa.notInSearch')
    return provider


def _mirror_page(image='https://storage92000.contents.fc2.com/file/1.jpg', video=3189161):
    """fc2cmadb 的作品页：Inertia 把整棵 props 树连同握手版本号放在一个 script 里。

    和真的 `_fetch` 一样交字节。
    """
    page = {'component': 'Articles/Show', 'version': 'fcb3b524d4c7f8f3d2c38e437b35b7a9',
            'url': f'/articles/{video}',
            'props': {'article': {'video_id': video, 'title': '【無】コスプレシリーズ',
                                  'release_date': '2023-02-19', 'duration': '46:06',
                                  'image_url': image,
                                  'writer': {'slug': 'rina_vlog', 'name': '梨奈'},
                                  'tags': [{'name': 'ハメ撮り'}]}}}
    return (f'<script data-page="app" type="application/json">'
            f'{json.dumps(page, ensure_ascii=False)}</script><div id="app"></div>').encode()


#: JavArchive 的作品地址把商品号夹在标题里，站上真的用空格分隔（用户 2026-09-22 给的
#: `FC2PPV%203232110%20…`）；搜索结果那一步要 unquote 之后才认得出这个号。
_ARCHIVE_LINK = '/859881-FC2PPV%203232110%20%E3%81%BF%E3%81%8A-pn.html'
_ARCHIVE_COVER = 'https://img.javstore.net/images/2023/12/26/3232110pl.jpg'
#: 同一页上的第二个图位（schema.org 的 `image`）。转存者存的图会失效，排头那张 404 时
#: 只有这张还能用——2026-09-22 实测 `FC2-PPV-1021177` 那页排头的图就已经是 404。
_ARCHIVE_COVER_SECOND = 'https://img.javstore.net/images/2023/12/26/FC2PPV-3232110-2.jpg'


def _archive_pages(url):
    """JavArchive 那一档的两跳：先搜出站内地址，作品页上才有封面和正文那块资料。和真的 `_fetch` 一样交字节。"""
    if 'search' in url:
        return f'<div class="post"><a href="{_ARCHIVE_LINK}">FC2PPV 3232110</a></div>'.encode()
    return ('<h1><a href="' + _ARCHIVE_LINK + '">FC2PPV 3232110 みおちゃんが素人さん</a></h1>'
            f'<div class="fisrst_sc"><img src="{_ARCHIVE_COVER}" alt="x" /></div>'
            f'<img itemprop="image" src="{_ARCHIVE_COVER_SECOND}" alt="x" />'
            '<div class="news">标签：素人 <br />日期：2023/03/23 <br />时长：45:12 <br /></div>').encode()


class LibraryNfoTests(unittest.TestCase):
    def _fc2_metadata_session(self, name, *, known=False, mirror=True, catalog='r18dev'):
        from peach.entities import normalize_entity_name
        from peach.library_processing import _MissCache, _RemoteSession
        db = LedgerDatabase(fresh_ledger(self.root))
        with db.write_transaction() as connection:
            connection.execute("INSERT INTO asset(id,location,path,name,code,medium) VALUES(1,?,?,?,?,'video')",
                               ('local', 'B:\\a.mp4', 'FC2-PPV-1234567.mp4', 'FC2-PPV-1234567'))
        if known:
            with db.write_transaction() as connection:
                identity = connection.execute(
                    "INSERT INTO entity(kind,canonical_name,normalized_name,created_at,updated_at) "
                    "VALUES('performer',?,?,?,?)", ('春野あや', normalize_entity_name('春野あや'), '2024', '2024')).lastrowid
                connection.execute('INSERT INTO entity_alias(entity_id,alias,normalized_alias,source,confidence) VALUES(?,?,?,?,1)',
                                   (identity, name, normalize_entity_name(name), 'user:manual'))
                connection.execute('INSERT INTO entity_external_ref(entity_id,provider,external_kind,external_id,last_synced_at) VALUES(?,?,?,?,?)',
                                   (identity, catalog, 'performer', '101', '2024'))
        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        provider = stub_provider()
        payload = dict(id='FC2-PPV-1234567', title='作品标题', maker='', release_date='2024-01-01',
                       actresses=[{'japanese_name': name}] if name else [], genres=['素人'],
                       javdb_rule=2, source_id='Example')
        provider.community.side_effect = None
        provider.community.return_value = [('javdb', payload)]
        provider.fc2.return_value = ([('fc2cmadb', dict(payload, actresses=[{'japanese_name': '春野あや'}]))]
                                     if mirror else [])
        session = _RemoteSession(config, lambda: provider, _MissCache(self.root / 'misses.json'),
                                 retrying=True, database=db)
        return session, provider, payload, db

    def test_fc2_uses_complete_javdb_metadata_for_a_confirmed_performer(self):
        session, provider, _payload, _db = self._fc2_metadata_session('春野あや', known=True)
        found = session._metadata({'id': 1, 'name': 'FC2-PPV-1234567.mp4', 'path': 'B:\\a.mp4'},
                                  'FC2-PPV-1234567', ['title','studio','performers','release_date'],
                                  update=lambda **_: None, issue=Mock())
        self.assertEqual([source for source, _, _ in found], ['javdb'])
        provider.fc2.assert_not_called()

    def test_fc2_resolves_a_confirmed_alias_before_deciding_to_stop(self):
        session, provider, _payload, _db = self._fc2_metadata_session('あやちゃん', known=True)
        session._metadata({'id': 1, 'name': 'FC2-PPV-1234567.mp4', 'path': 'B:\\a.mp4'},
                          'FC2-PPV-1234567', ['performers'], update=lambda **_: None, issue=Mock())
        provider.fc2.assert_not_called()

    def test_fc2_missing_or_unconfirmed_javdb_names_continue_to_specialists(self):
        for name in ('', 'Chisa', 'みおちゃん'):
            with self.subTest(name=name), tempfile.TemporaryDirectory() as folder:
                previous = self.root
                self.root = Path(folder).resolve()
                try:
                    session, provider, _payload, _db = self._fc2_metadata_session(name)
                    found = session._metadata({'id': 1, 'name': 'FC2-PPV-1234567.mp4', 'path': 'B:\\a.mp4'},
                                              'FC2-PPV-1234567', ['performers'],
                                              update=lambda **_: None, issue=Mock())
                    self.assertEqual([source for source, _, _ in found], ['javdb', 'fc2cmadb'])
                    provider.fc2.assert_called_once()
                finally:
                    self.root = previous

    def test_an_unconfirmed_fc2_javdb_name_stays_a_review_candidate(self):
        session, _provider, payload, database = self._fc2_metadata_session('Chisa', mirror=False)
        groups = {}
        row = dict(id=1, name='FC2-PPV-1234567.mp4', path='B:\\a.mp4', size=8)
        library_processing._merge_candidates(groups, row, 'FC2-PPV-1234567', 'javdb', payload,
                                             self.root / 'source.json', {}, database=database)
        candidate = json.loads(groups['asset:1:performers']['candidates_json'])[0]
        self.assertTrue(candidate['requires_review'])
        from peach.metadata_auto_apply import metadata_auto_apply_candidate
        group = {**groups['asset:1:performers'], 'candidates': [candidate]}
        with database.read_connection() as connection:
            self.assertIsNone(metadata_auto_apply_candidate(connection, group))
        specialist = dict(payload, actresses=[{'japanese_name': '春野あや'}])
        library_processing._merge_candidates(groups, row, 'FC2-PPV-1234567', 'fc2cmadb', specialist,
                                             self.root / 'specialist.json', {}, database=database)
        group = {**groups['asset:1:performers'],
                 'candidates': json.loads(groups['asset:1:performers']['candidates_json'])}
        with database.read_connection() as connection:
            chosen = metadata_auto_apply_candidate(connection, group)
        self.assertEqual(chosen['source'], 'fc2cmadb')

    def test_a_javdb_actor_id_alone_does_not_confirm_an_fc2_name(self):
        session, provider, _payload, _database = self._fc2_metadata_session('Chisa', known=True, catalog='javdb')
        session._metadata({'id': 1, 'name': 'FC2-PPV-1234567.mp4', 'path': 'B:\\a.mp4'},
                          'FC2-PPV-1234567', ['performers'], update=lambda **_: None, issue=Mock())
        provider.fc2.assert_called_once()

    def test_a_confirmed_fc2_alias_keeps_the_existing_automatic_candidate(self):
        _session, _provider, payload, database = self._fc2_metadata_session('あやちゃん', known=True)
        groups = {}
        row = dict(id=1, name='FC2-PPV-1234567.mp4', path='B:\\a.mp4', size=8)
        library_processing._merge_candidates(groups, row, 'FC2-PPV-1234567', 'javdb', payload,
                                             self.root / 'source.json', {}, database=database)
        candidate = json.loads(groups['asset:1:performers']['candidates_json'])[0]
        self.assertFalse(candidate.get('requires_review', False))
        from peach.metadata_auto_apply import metadata_auto_apply_candidate
        with database.read_connection() as connection:
            chosen = metadata_auto_apply_candidate(connection, {
                **groups['asset:1:performers'], 'candidates': [candidate]})
        self.assertEqual(chosen['source'], 'javdb')

    def test_old_completed_receipts_retry_only_fc2_rows_without_cast(self):
        from peach.entities import normalize_entity_name
        from peach.library_processing import _LibraryCheckpoints
        database = LedgerDatabase(fresh_ledger(self.root))
        rows = [{'id': value, 'path': f'R:\\{value}.mp4'} for value in (1, 2, 3)]
        with database.write_transaction() as connection:
            for row, code in zip(rows, ('FC2-PPV-1234567','ABW-123','FC2-PPV-1234568')):
                connection.execute('INSERT INTO asset(id,location,path,name,code) VALUES(?,?,?,?,?)',
                                   (row['id'], 'local', row['path'], f"{row['id']}.mp4", code))
            identity = connection.execute(
                "INSERT INTO entity(kind,canonical_name,normalized_name,created_at,updated_at) "
                "VALUES('performer',?,?,?,?)", ('春野あや', normalize_entity_name('春野あや'), '2024', '2024')).lastrowid
            connection.execute('INSERT INTO asset_entity(asset_id,entity_id,role,source,confidence) VALUES(?,?,?,?,1)',
                               (3, identity, 'performer', 'user:manual'))
        keys = [library_processing._checkpoint_key(row) for row in rows]
        previous = dict(processing_rule=upgrade_rules.PROCESSING, completed_metadata=keys, completed_previews=keys)
        current = {}
        checkpoints = _LibraryCheckpoints(current, previous, database, database.db_path)
        self.assertEqual([row['id'] for _, row in checkpoints.remaining_metadata(rows)], [1])
        self.assertEqual(set(current['completed_previews']), set(keys))
        self.assertEqual(set(current['completed_metadata']), set(keys[1:]))

    def test_creator_nicknames_with_numbers_stay_unknown_until_there_is_release_evidence(self):
        """#572：创作者目录里「昵称加数字」和番号同形，分不清就不写成番号。"""
        from peach.catalog_rules import release_code_from_filename
        ambiguous = (dict(name='sumwall95 masturbation_1.mp4', creator='sunwall'),
                     dict(name='oscarkim123 cos.mp4', creator='oscarkim123'),
                     dict(name='aerith 2412a.mp4', creator='cosplayer'))
        for row in ambiguous:
            self.assertTrue(release_code_from_filename(row['name']), row['name'])
            self.assertIsNone(library_processing._filename_code(row), row['name'])
        # 没有创作者、有厂牌或出演者、写法本身属于发行体系的，照旧认出番号。
        for row, code in ((dict(name='ABP-123.mp4'), 'ABP-123'),
                          (dict(name='ABP-123.mp4', creator='uploader', studio='Prestige'), 'ABP-123'),
                          (dict(name='ABP-123.mp4', creator='uploader', performers='someone'), 'ABP-123'),
                          (dict(name='FC2-PPV-1234567.mp4', creator='uploader'), 'FC2-PPV-1234567'),
                          (dict(name='300MIUM-698.mp4', creator='uploader'), '300MIUM-698')):
            self.assertEqual(library_processing._filename_code(row), code, row)

    def test_old_completed_receipts_retry_codeless_videos_the_current_rules_now_recognise(self):
        from peach.library_processing import _LibraryCheckpoints
        database = LedgerDatabase(fresh_ledger(self.root))
        names = ('T28-612 片名.mp4', '旅行记录.mp4', 'ABW-123.mp4', 'IBW-483z.mp4',
                 'S2MBD-049.mp4', 'CDRP-10.mp4')
        rows = [{'id': index, 'path': f'R:\\{name}'} for index, name in enumerate(names, 1)]
        with database.write_transaction() as connection:
            # 4 是升级补修刚补回尾字母的番号（`truncated_suffix_codes`），要按新番号再采一次。
            for row, name, code in zip(rows, names, (None, None, 'ABW-123', 'IBW-483Z', None, 'CDRP-010')):
                connection.execute(
                    "INSERT INTO asset(id,location,path,name,medium,code) VALUES(?,?,?,?,'video',?)",
                    (row['id'], 'local', row['path'], name, code))
        keys = [library_processing._checkpoint_key(row) for row in rows]
        previous = dict(processing_rule=upgrade_rules.PROCESSING, fc2_metadata_rule=upgrade_rules.FC2_METADATA,
                        filename_code_rule=2,
                        completed_metadata=keys, completed_previews=keys)
        current = {}
        checkpoints = _LibraryCheckpoints(current, previous, database, database.db_path)
        self.assertEqual([row['id'] for _, row in checkpoints.remaining_metadata(rows)], [1, 4, 5, 6])
        self.assertEqual(set(current['completed_metadata']), set(keys[1:3]))
        self.assertEqual(current['filename_code_rule'], upgrade_rules.FILENAME_CODES)
        # 同一判据版本只撤一次：重新处理完成后不再反复重跑。
        again = _LibraryCheckpoints({}, {**current, 'completed_metadata': keys}, database, database.db_path)
        self.assertEqual(list(again.remaining_metadata(rows)), [])

    def test_javdb_candidate_keeps_its_verified_rule_and_source_identity(self):
        from peach.library_processing import _merge_candidates
        from peach.javdb_identity import current_candidate
        groups = {}
        document = {'id': 'MIKR-023', 'title': '原题', 'javdb_rule': 2,
                    'source_id': 'XeYkdb', 'source_url': 'https://javdb.com/v/XeYkdb'}
        row = {'id': 1, 'name': 'MIKR-023.mp4', 'path': 'R:/Films/MIKR-023.mp4', 'size': 1}
        _merge_candidates(groups, row, 'MIKR-023', 'javdb', document, self.root / 'raw.json', {})
        candidate = json.loads(groups['asset:1:title']['candidates_json'])[0]
        self.assertTrue(current_candidate(candidate))
        self.assertEqual((candidate['source_id'], candidate['source_url']),
                         ('XeYkdb', 'https://javdb.com/v/XeYkdb'))

    @windows_ledger_roots
    def test_targeted_recheck_asks_a_source_despite_old_miss_but_normal_collection_keeps_it(self):
        from peach.library_processing import _MissCache, misses_path
        for recheck in (False, True):
            with self.subTest(recheck=recheck):
                root = self.root / ('recheck' if recheck else 'normal')
                media = root / 'media'
                media.mkdir(parents=True)
                video = media / 'DASS-468.mp4'
                video.write_bytes(b'video')
                db = fresh_ledger(root)
                config = PeachConfig(root, root / 'config.toml', present=True,
                                     locations={'local': (str(media),)})
                with closing(sqlite3.connect(db)) as connection, connection:
                    connection.execute('INSERT INTO asset(id,location,path,name,medium,code) VALUES(1,?,?,?,?,?)',
                                       ('local', str(video), video.name, 'video', 'DASS-468'))
                misses = _MissCache(misses_path(config))
                misses.record('javdb', 'DASS-468')
                misses.record('javdb', 'DASS-469')
                document = {'id': 'DASS-468', 'title': '原题', 'maker': 'Das', 'release_date': '2024-09-10',
                            'actresses': [{'japanese_name': '胡桃さくら'}]}
                provider = stub_provider()
                provider.query.side_effect = lambda code, source='r18dev', document=document, **kwargs: (
                    {**document, 'genres': ['高跟鞋'], 'javdb_rule': 2} if source == 'javdb' else document)
                provider.cover.return_value = False
                process_library(config, db, root / 'generated', root / 'covers', asset_ids=[1],
                                stage='metadata', recheck_existing=recheck, provider_factory=lambda provider=provider: provider)
                javdb_calls = [call for call in provider.query.call_args_list if call.args[1] == 'javdb']
                self.assertEqual(len(javdb_calls), 1 if recheck else 0)
                self.assertTrue(_MissCache(misses_path(config)).fresh('javdb', 'DASS-469'))

    def test_cover_failure_retains_redacted_exception_in_scraping_export_and_remains_retryable(self):
        from peach.library_processing import _MissCache, _ProcessingIssues, _RemoteSession
        from peach.scraping_diagnostics import _issues

        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        path = issues_path(config, 'cover-job')
        path.parent.mkdir(parents=True, exist_ok=True)
        provider = stub_provider()
        failure = RuntimeError('model unreadable token=hidden-secret C:\\private\\model.onnx')
        provider.cover.side_effect = [failure, False]
        remote = _RemoteSession(config, lambda: provider, _MissCache(self.root / 'misses.json'), retrying=False)
        state = dict(job_id='cover-job', notes={}, issue_count=0, paused_count=0,
                     issue_preview=[], retryable_asset_ids=[], issues_truncated=False)
        issue = _ProcessingIssues(state, path, lambda: None, lambda values: None)
        row = {'id': 1, 'name': 'ABC-199_AI.mp4', 'path': 'R:/Films/ABC-199_AI.mp4'}
        remote._cover(row, 'ABC-199', self.root / 'covers', update=lambda **values: None, issue=issue)
        remote._cover(dict(row, id=2), 'ABC-200', self.root / 'covers', update=lambda **values: None, issue=issue)
        self.assertEqual(provider.cover.call_count, 2)
        self.assertFalse(remote.misses.fresh('cover', 'ABC-199'))
        recorded = json.loads(path.read_text(encoding='utf-8'))
        self.assertEqual(recorded['diagnostics']['code'], 'ABC-199')
        self.assertEqual(recorded['diagnostics']['stage'], 'fetching_cover')
        self.assertEqual(recorded['diagnostics']['exception'][0]['type'], 'RuntimeError')
        self.assertTrue(recorded['diagnostics']['frames'])
        self.assertNotIn('hidden-secret', json.dumps(recorded))
        self.assertNotIn('private', json.dumps(recorded))
        self.assertEqual((state['issue_count'], state['retryable_asset_ids']), (1, [1]))
        exported = {}
        export = SimpleNamespace(add=lambda name, value: exported.update({name: value}),
                                 unavailable=lambda *args: self.fail(str(args)))
        _issues(config, {1}, export)
        self.assertEqual(exported['issues.json']['records'][0]['diagnostics'], recorded['diagnostics'])
        self.assertEqual(exported['issues.json']['records'][0]['job_id'], 'cover-job')

    def test_collection_keeps_local_and_smb_resources_in_their_online_roots(self):
        from peach.library_processing import _collection_rows, _online_source_root
        from peach.smb_media import SmbResource

        db = fresh_ledger(self.root)
        remote = SmbResource('nas', 'R:/Films', 'smb://files.invalid/films', (), None)
        outside = SmbResource('other', 'R:/Films', 'smb://other.invalid/films', (), None)
        local = self.root / 'local'
        names = ['ABC-101.mp4', 'ABC-102.mp4', 'ABC-103.mp4']
        paths = ['R:/Films/' + names[0], str(local / names[1]), 'R:/Other/' + names[2]]
        resources = [remote / names[0], local / names[1], outside / names[2]]
        translated = dict(zip(paths, resources))
        translated['R:/Films'] = remote
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.executemany('INSERT INTO asset(location,path,name,medium) VALUES(?,?,?,?)',
                                   [('local', path, name, 'video') for path, name in zip(paths, names)])
        before = db.read_bytes()
        with patch('peach.library_processing.translate_ledger_path', side_effect=translated.__getitem__), \
                patch('peach.library_processing.root_online', return_value=True):
            for roots in ([remote, local], [local, remote]):
                rows, _ = _collection_rows(db, locations={'local': ('R:/Films', str(local))},
                                            online_roots=roots, asset_ids=None)
                self.assertEqual([row['name'] for row in rows], names[:2])
            rows, _ = _collection_rows(db, locations={'local': ('R:/Films',)},
                                        online_roots=[remote], asset_ids=[1, 3])
            self.assertEqual([row['name'] for row in rows], names[:1])
            self.assertIsNone(_online_source_root('local', 'R:/Films', {'local': [local / names[1]]},
                                                 retrying=True, issue=Mock()))
            self.assertEqual(_online_source_root('local', 'R:/Films', {'local': [remote / names[0]]},
                                                retrying=True, issue=Mock()), remote)
        self.assertEqual(db.read_bytes(), before)

    def test_collection_selects_main_video_and_preserves_registered_trailer(self):
        from peach.library_processing import _collection_rows
        db = fresh_ledger(self.root)
        with closing(sqlite3.connect(db)) as connection, connection:
            for name in ('ABC-123.mp4', 'ABC-123-trailer.mp4'):
                connection.execute('INSERT INTO asset(location,path,name,medium) VALUES(?,?,?,?)',
                                   ('local', str(self.root / name), name, 'video'))
        before = db.read_bytes()
        rows, _ = _collection_rows(db, locations={'local': (str(self.root),)},
                                    online_roots=[self.root], asset_ids=None)
        self.assertEqual([row['name'] for row in rows], ['ABC-123.mp4'])
        self.assertEqual(db.read_bytes(), before)

    def test_collection_preserves_directory_extras_and_selects_only_the_feature(self):
        from peach.library_processing import _collection_rows
        db = fresh_ledger(self.root)
        names = ('Film/Film.mp4', 'Film/Extras/Disc 1/Making of.mkv', 'Film/Actor-interview2.mp4')
        with closing(sqlite3.connect(db)) as connection, connection:
            for name in names:
                connection.execute('INSERT INTO asset(location,path,name,medium) VALUES(?,?,?,?)',
                                   ('local', str(self.root / name), Path(name).name, 'video'))
        before = db.read_bytes()
        rows, _ = _collection_rows(db, locations={'local': (str(self.root),)},
                                    online_roots=[self.root], asset_ids=None)
        self.assertEqual([row['name'] for row in rows], ['Film.mp4'])
        self.assertEqual(db.read_bytes(), before)

    def test_task_sidecar_index_does_not_walk_the_folder_for_each_video(self):
        from peach.library_nfo import SidecarIndex
        class CountedFiles(dict):
            walks = 0
            def values(self):
                self.walks += 1
                return super().values()
        files = CountedFiles()
        for index in range(100):
            for suffix in ('.mp4', '.jpg'):
                name = f'合集-{index}{suffix}'
                files[name.casefold()] = self.root / name
        listing = SidecarIndex(files)
        for index in range(100):
            nfo, posters = listing.for_video(self.root / f'合集-{index}.mp4')
            self.assertIsNone(nfo)
            self.assertEqual(posters, [self.root / f'合集-{index}.jpg'])
        self.assertEqual(files.walks, 1)

    @windows_ledger_roots
    def test_retry_assets_with_one_code_share_a_fresh_source_answer(self):
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-101-CD1.mp4', 'ABW-101-CD2.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='scan')
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-101', 'title': '同一作品', 'maker': '厂牌',
            'release_date': '2026-01-01', 'actresses': [{'japanese_name': '测试演员'}]}
        provider.cover.side_effect = NotFound('errors.libraryProcessing.noCover')
        result = process_library(config, db, self.root / 'generated', self.root / 'covers', stage='metadata',
            retry_ids=[1, 2], provider_factory=lambda: provider)
        r18 = [call for call in provider.query.call_args_list if call.args[1] == 'r18dev']
        self.assertEqual(len(r18), 1)
        self.assertEqual(provider.cover.call_count, 1)
        candidates = read_rows(self.root / 'generated/library-metadata-field-candidates.csv')
        titles = [row for row in candidates if row['field'] == 'title']
        self.assertEqual({row['asset_id'] for row in titles}, {'1', '2'})
        self.assertEqual(result['checked'], 2)

    @windows_ledger_roots
    def test_a_later_source_only_adds_tags_to_a_field_filled_during_the_run(self):
        """本轮先补上的标签，后来的来源只按并集补新增的（ADR-0139），一个不删、不进复核页。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'SSIS-057.mp4').write_bytes(b'video')
        (media / 'SSIS-057.nfo').write_text(
            '<movie><id>SSIS-057</id><title>本地标题</title></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        database = LedgerDatabase(db)
        provider = stub_provider()
        provider.cover.return_value = False

        def tags():
            with database.read_connection() as connection:
                return {row[0] for row in connection.execute(
                    "SELECT tag FROM asset_tag WHERE asset_id=1 AND tag NOT LIKE 'performer:%'")}

        def query(code, source='r18dev', **kwargs):
            if source == 'javdb':
                self.assertIn('巨乳', tags())
                return {'id': code, 'genres': ['高跟鞋', '絲襪'], 'javdb_rule': 2, 'source_id': 'Ssis057'}
            if source == 'dmm':
                raise NotFound('errors.dmm.notFound')
            return {'id': code, 'title': '本地标题', 'maker': 'Prestige', 'release_date': '2023-05-26',
                    'actresses': [{'japanese_name': '涼森れむ'}], 'genres': ['巨乳']}

        provider.query.side_effect = query
        with patch('peach.library_processing._enrich_finished_performers',
                   return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            process_library(config, db, self.root / 'generated', self.root / 'covers',
                            provider_factory=lambda: provider, database=database,
                            route_overrides='censored=r18dev,javdb')
        self.assertEqual(tags(), {'巨乳', '高跟', '丝袜'})
        group = next(row for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')
                     if row['field'] == 'tags')
        choice = next(item for item in json.loads(group['candidates_json']) if item['source'] == 'javdb')
        self.assertTrue(choice['requires_review'])
        from peach.web_contract import WebContract
        from peach.web_review import q_review
        contract = WebContract(db, candidate_root=self.root / 'generated', database=database)
        pending = q_review(contract)['sections']['metadata_fields']
        self.assertNotIn('tags', [item['field'] for item in pending])

    @windows_ledger_roots
    def test_a_confirmed_site_is_visible_before_another_site_reaches_its_deadline(self):
        from peach.library_processing import LibraryMetadataProvider
        from peach.jav_cover_fetch import DeadlineExceeded
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("INSERT INTO asset(path,name,location,medium,code) VALUES(?,?,'local','video','ABW-358')",
                               (str(media / 'ABW-358.mp4'), 'ABW-358.mp4'))
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.cover = Mock(return_value=False)
        provider.transport = Mock()
        seen = []

        def site(source, code, **kwargs):
            if source == 'avbase':
                return {'id': code, 'title': '已确认来源标题'}
            if source == 'javbus':
                with closing(sqlite3.connect(db)) as connection:
                    seen.extend(connection.execute('SELECT catalog_title FROM asset').fetchone())
                self.assertTrue((config.directory('sources') / 'library-metadata/ABW-358-avbase.json').is_file())
                raise DeadlineExceeded('errors.javCoverFetch.deadline')
            raise NotFound('errors.javdb.notFound')

        provider.site = site
        with patch('peach.library_processing._enrich_finished_performers',
                   return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            process_library(config, db, self.root / 'generated', self.root / 'covers', stage='metadata',
                            provider_factory=lambda: provider, database=LedgerDatabase(db),
                            route_overrides='censored=avbase,javbus,javdb')
        self.assertEqual(seen, ['已确认来源标题'])
        candidates = read_rows(self.root / 'generated/library-metadata-field-candidates.csv')
        self.assertEqual(json.loads(candidates[0]['candidates_json'])[0]['source'], 'avbase')

    @windows_ledger_roots
    def test_metadata_checkpoint_is_saved_when_evidence_was_flushed_before_cover_finished(self):
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("INSERT INTO asset(path,name,location,medium,code) VALUES(?,?,'local','video','ABW-358')",
                               (str(media / 'ABW-358.mp4'), 'ABW-358.mp4'))
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358', 'title': '已保存资料'}
        provider.cover.return_value = False
        with patch('peach.library_processing.CANDIDATE_FLUSH_SECONDS', 0), \
                patch('peach.library_processing.CANDIDATE_FLUSH_COST_RATIO', 0):
            result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                     stage='metadata', provider_factory=lambda: provider)
        self.assertEqual(len(result['completed_metadata']), 1)
        provider.query.reset_mock()
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='metadata',
                        provider_factory=lambda: provider, resume_state=result)
        provider.query.assert_not_called()

    @windows_ledger_roots
    def test_a_slow_candidate_file_is_rewritten_no_more_often_than_its_cost_allows(self):
        """候选表整份写一次越久，两次写之间隔得越开：处理线程不能一半时间都在写文件。"""
        media = self.root / 'media'
        media.mkdir()
        db = fresh_ledger(self.root)
        with closing(sqlite3.connect(db)) as connection, connection:
            for number in range(1, 9):
                (media / f'ABW-35{number}.mp4').write_bytes(b'video')
                connection.execute("INSERT INTO asset(path,name,location,medium,code) VALUES(?,?,'local','video',?)",
                                   (str(media / f'ABW-35{number}.mp4'), f'ABW-35{number}.mp4', f'ABW-35{number}'))
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.side_effect = lambda code, *args, **kwargs: {'id': code, 'title': f'{code} 资料'}
        provider.cover.return_value = False
        writes = []
        real_write = library_processing.write_rows

        def slow_write(*args, **kwargs):
            started = time.monotonic()
            time.sleep(0.2)
            real_write(*args, **kwargs)
            writes.append((started, time.monotonic()))

        with patch('peach.library_processing.CANDIDATE_FLUSH_SECONDS', 0), \
                patch('peach.library_processing.CANDIDATE_FLUSH_COST_RATIO', 20), \
                patch('peach.library_processing.write_rows', side_effect=slow_write):
            process_library(config, db, self.root / 'generated', self.root / 'covers',
                            stage='metadata', provider_factory=lambda: provider)
        # 每次写耗时约 0.2 秒、倍数取 20：节流的写之间至少隔 4 秒，八部片采完用不了这么久，
        # 只剩第一次节流写与几处收尾的强制写。倍数不起作用时每采一部片就写一次。
        self.assertLessEqual(len(writes), 5, writes)
        self.assertTrue(read_rows(self.root / 'generated/library-metadata-field-candidates.csv'))

    @windows_ledger_roots
    def test_library_policy_decides_which_network_steps_run(self):
        from dataclasses import replace
        from peach import media_identity
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("INSERT INTO asset(path,name,location,medium,code) VALUES(?,?,'local','video','ABW-358')",
                               (str(media / 'ABW-358.mp4'), 'ABW-358.mp4'))
        base = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        libraries, roots = media_identity.catalog(base)

        def run(**policy):
            for value in libraries.values():
                value.update(policy)
            provider = stub_provider()
            provider.query.return_value = {'id': 'ABW-358', 'title': '外部资料'}
            provider.cover.return_value = False
            config = media_identity.project(replace(base), libraries, roots)
            process_library(config, db, self.root / 'generated', self.root / 'covers', stage='metadata',
                            provider_factory=lambda: provider)
            return provider

        local = run(policy='local')
        local.query.assert_not_called()
        local.cover.assert_not_called()
        metadata_only = run(policy='custom', stages='metadata')
        metadata_only.query.assert_called()
        metadata_only.cover.assert_not_called()
        run(policy='', stages='').cover.assert_called()

    @windows_ledger_roots
    def test_user_pause_keeps_published_fields_and_resumes_the_same_collection(self):
        import threading
        from peach.processing_control import control_for
        media = self.root / 'media'
        media.mkdir()
        video = media / 'ABW-358.mp4'
        video.write_bytes(b'video')
        db = fresh_ledger(self.root)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("INSERT INTO asset(path,name,location,medium,code) VALUES(?,?,'local','video','ABW-358')",
                               (str(video), video.name))
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358', 'title': '已确认资料'}
        provider.cover.return_value = False
        control = control_for(config)
        paused, requested = threading.Event(), threading.Event()
        pause_lock = threading.Lock()
        results, errors = [], []
        def report(state):
            if state['status'] == 'paused':
                paused.set()
            elif state.get('auto_applied', 0):
                with pause_lock:
                    if not requested.is_set():
                        requested.set()
                        control.request('pause', state['job_id'])
        def run():
            try:
                results.append(process_library(config, db, self.root / 'generated', self.root / 'covers',
                    stage='metadata', speed_mode='high', job_id='one', report=report,
                    provider_factory=lambda: provider, database=LedgerDatabase(db)))
            except BaseException as exc:
                errors.append(exc)
        with patch('peach.library_processing.CANDIDATE_FLUSH_SECONDS', 0), \
                patch('peach.library_processing.CANDIDATE_FLUSH_COST_RATIO', 0), \
                patch('peach.library_processing._enrich_finished_performers',
                      return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            thread = threading.Thread(target=run)
            thread.start()
            # 负载高时单条处理也要好几秒：等到停在暂停点，或这一轮没暂停就跑完了。
            until = time.monotonic() + HUNG_THREAD_SECONDS
            try:
                self.assertTrue(wait_while_running(paused.is_set, thread, until=until), (errors, results))
                with closing(sqlite3.connect(db)) as connection:
                    self.assertEqual(connection.execute('SELECT catalog_title FROM asset').fetchone()[0], '已确认资料')
                self.assertTrue(read_rows(self.root / 'generated/library-metadata-field-candidates.csv'))
                self.assertEqual(snapshot(config)['status'], 'paused')
            finally:
                with pause_lock:
                    requested.set()
                    control.request('resume', 'one')
                thread.join(max(0.0, until - time.monotonic()))
        self.assertFalse(thread.is_alive())
        self.assertEqual(errors, [])
        self.assertEqual((results[0]['job_id'], results[0]['status']), ('one', 'complete'))
        self.assertGreater(results[0]['auto_applied'], 0)

    @windows_ledger_roots
    def test_all_local_titles_are_committed_before_the_first_online_request(self):
        media = self.root / 'media'
        media.mkdir()
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        for code in ('ABW-358', 'ABW-359'):
            (media / f'{code}.mp4').write_bytes(b'video')
            (media / f'{code}.nfo').write_text(
                f'<movie><id>{code}</id><title>本地 {code}</title></movie>', encoding='utf-8')
        seen = []

        def query(*args, **kwargs):
            with closing(sqlite3.connect(db)) as connection:
                seen.append(connection.execute('SELECT catalog_title FROM asset ORDER BY id').fetchall())
            raise KeyboardInterrupt()

        provider = stub_provider()
        provider.query.side_effect = query
        def previews(*args, **kwargs):
            with closing(sqlite3.connect(db)) as connection:
                self.assertEqual(connection.execute('SELECT catalog_title FROM asset ORDER BY id').fetchall(),
                                 [('本地 ABW-358',), ('本地 ABW-359',)])

        with self.assertRaises(KeyboardInterrupt), patch('peach.library_processing._generate_previews', side_effect=previews):
            process_library(config, db, self.root / 'generated', self.root / 'covers',
                            provider_factory=lambda: provider, database=LedgerDatabase(db))
        self.assertEqual(seen, [[('本地 ABW-358',), ('本地 ABW-359',)]])
        self.assertTrue(read_rows(self.root / 'generated/library-metadata-field-candidates.csv'))

    @windows_ledger_roots
    def test_confirmed_online_fields_are_committed_while_cover_fetch_is_pending(self):
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358', 'title': '已确认标题', 'maker': 'Prestige',
            'release_date': '2023-05-26', 'actresses': [{'japanese_name': '涼森れむ'}]}
        visible = []

        def cover(*args, **kwargs):
            with closing(sqlite3.connect(db)) as connection:
                visible.extend(connection.execute('SELECT catalog_title FROM asset').fetchone())
            raise KeyboardInterrupt()

        provider.cover.side_effect = cover
        with self.assertRaises(KeyboardInterrupt):
            process_library(config, db, self.root / 'generated', self.root / 'covers',
                            provider_factory=lambda: provider, database=LedgerDatabase(db))
        self.assertEqual(visible, ['已确认标题'])

    @windows_ledger_roots
    def test_targeted_collection_keeps_global_progress_and_unrelated_candidates(self):
        media = self.root / 'media'
        media.mkdir()
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        db = fresh_ledger(self.root)
        database = LedgerDatabase(db)
        with database.write_transaction() as connection:
            for aid, code in ((1, 'ABW-358'), (2, 'ABW-359')):
                video = media / f'{code}.mp4'
                video.write_bytes(b'video')
                video.with_suffix('.nfo').write_text(
                    f'<movie><title>作品 {aid}</title><sorttitle>{code}</sorttitle></movie>', encoding='utf-8')
                connection.execute('INSERT INTO asset(id,location,path,name,medium,code) VALUES(?,?,?,?,?,?)',
                                   (aid, 'local', str(video), video.name, 'video', code))
        provider = stub_provider()
        provider.query.return_value = {}
        generated = self.root / 'generated'
        covers = self.root / 'covers'
        with patch('peach.library_processing._enrich_finished_performers',
                   return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            process_library(config, db, generated, covers, provider_factory=lambda: provider)
            prior = state_path(config).read_bytes()
            output = self.root / 'state/download-processing/1.json'
            result = process_library(config, db, generated, covers, retry_ids=[1], stage='collect',
                                     state_file=output, provider_factory=lambda: provider, database=database)
        self.assertEqual(state_path(config).read_bytes(), prior)
        self.assertTrue(output.exists())
        self.assertEqual(result['total'], 1)
        candidates = read_rows(generated / 'library-metadata-field-candidates.csv')
        self.assertEqual(result['candidates'], sum(row['asset_id'] == '1' for row in candidates))
        with database.read_connection() as connection:
            self.assertIsNotNone(connection.execute('SELECT catalog_title FROM asset WHERE id=1').fetchone()[0])
            self.assertIsNone(connection.execute('SELECT catalog_title FROM asset WHERE id=2').fetchone()[0])

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()

    @windows_ledger_roots
    def test_amane_preparation_failure_preserves_the_unprocessed_selection_for_retry(self):
        from peach import metadata_amane
        media = self.root / 'media'
        media.mkdir()
        for code in ('SSIS-057', 'SSIS-058', 'FC2-PPV-1234567'):
            (media / f'{code}.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        generated, covers = self.root / 'generated', self.root / 'covers'
        process_library(config, db, generated, covers, stage='scan')
        with closing(sqlite3.connect(db)) as connection:
            expected = {row[0] for row in connection.execute("SELECT id FROM asset WHERE name LIKE 'SSIS%'")}
        with patch.object(metadata_amane, 'ensure',
                          side_effect=metadata_amane.PreparationError('errors.metadataAmane.runtimeUnavailable')) as prepare, \
                patch('peach.library_processing._RemoteSession.collect', return_value=([], 0)) as collect:
            result = process_library(config, db, generated, covers, stage='metadata')
        self.assertEqual(prepare.call_count, 1)
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(result['issue_count'], 1)
        self.assertEqual(set(result['retryable_asset_ids']), expected)
        self.assertEqual(collect.call_count, 1)
        self.assertEqual(collect.call_args.args[1], 'FC2-PPV-1234567')
        self.assertIn('amane 运行环境不可用', result['issue_preview'][0]['message'])
        provider = stub_provider()
        provider.query.return_value = {'id': 'SSIS-057', 'title': '作品资料'}
        provider.cover.return_value = False
        retried = process_library(config, db, generated, covers, stage='metadata',
            retry_ids=result['retryable_asset_ids'], provider_factory=lambda: provider,
            route_overrides='censored=r18dev')
        self.assertEqual(retried['checked'], 2)
        self.assertTrue(provider.query.called)

    @windows_ledger_roots
    def test_filename_code_families_enter_metadata_collection(self):
        media = self.root / 'media'
        media.mkdir()
        codes = {'LAF-41.mpg': 'LAF-041', 'MKBD-S94.mkv': 'MKBD-S94',
                 'MKD-S118.iso': 'MKD-S118', '040221_0012.flv': '040221_0012'}
        for name in codes:
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='scan')
        provider = stub_provider()
        provider.query.side_effect = lambda code, *args, **kwargs: {
            'id': code, 'title': f'测试作品 {code}', 'maker': '测试厂牌',
            'release_date': '2026-01-01', 'actresses': [{'japanese_name': '测试演员'}]}
        with patch('peach.library_processing._asks_cover', return_value=False), \
                patch('peach.library_processing._enrich_finished_performers',
                      return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                stage='metadata', provider_factory=lambda: provider, database=LedgerDatabase(db),
                route_overrides='censored=r18dev;uncensored=r18dev')
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['identified'], len(codes))
        self.assertEqual({call.args[0] for call in provider.query.call_args_list}, set(codes.values()))
        with closing(sqlite3.connect(db)) as connection:
            rows = connection.execute('SELECT name,code,catalog_title FROM asset').fetchall()
        self.assertEqual({name: code for name, code, _ in rows}, codes)
        self.assertEqual({code: title for _, code, title in rows},
                         {code: f'测试作品 {code}' for code in codes.values()})

    @windows_ledger_roots
    def test_recollecting_one_video_replaces_garbled_scraped_text_but_keeps_edited_fields(self):
        """#208：详情页点名重采这一部，不复用快照，已有字段也按来源再核；你改过的字段不动。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASD-813.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='scan')
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE asset SET catalog_title=?,series=?,field_owners=? WHERE name='DASD-813.mp4'",
                               ('\ufffd\u01e5\ufffd', '\ufffd系列', json.dumps({
                                   'code': 'scan:filename', 'catalog_title': 'auto:r18dev', 'series': 'user:manual'})))
            asset_id = connection.execute("SELECT id FROM asset WHERE name='DASD-813.mp4'").fetchone()[0]
        provider = stub_provider()
        provider.query.side_effect = lambda code, *args, **kwargs: {
            'id': code, 'title': '正しい題名', 'series': '来源系列', 'maker': '测试厂牌',
            'release_date': '2021-02-13'}

        def run(**options):
            with patch('peach.library_processing._asks_cover', return_value=False),                     patch('peach.library_processing._enrich_finished_performers',
                          return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
                return process_library(config, db, self.root / 'generated', self.root / 'covers',
                    stage='metadata', provider_factory=lambda: provider, database=LedgerDatabase(db),
                    asset_ids=[asset_id], route_overrides='censored=r18dev', **options)

        run()
        with closing(sqlite3.connect(db)) as connection:
            self.assertEqual(connection.execute('SELECT catalog_title FROM asset WHERE id=?', (asset_id,)).fetchone()[0],
                             '\ufffd\u01e5\ufffd')
        self.assertEqual(run(recheck_existing=True)['status'], 'complete')
        with closing(sqlite3.connect(db)) as connection:
            title, series = connection.execute('SELECT catalog_title,series FROM asset WHERE id=?',
                                               (asset_id,)).fetchone()
        self.assertEqual(title, '正しい題名')
        self.assertEqual(series, '\ufffd系列')

    def test_the_watermarked_cover_fallback_follows_the_ledger_setting(self):
        """#531：采集封面时按账本设置决定能不能退到 JavDB 水印图，没设过按关。"""
        from peach.library_processing import _RemoteSession
        database = LedgerDatabase(fresh_ledger(self.root))
        session = _RemoteSession(None, None, None, retrying=False, database=database)
        self.assertFalse(session._watermarked_covers())
        with database.write_transaction() as connection:
            connection.execute("UPDATE profile SET settings_json=? WHERE id='local-default'",
                               (json.dumps({'javdbCoverFallback': True}),))
        self.assertTrue(session._watermarked_covers())
        self.assertFalse(_RemoteSession(None, None, None, retrying=False)._watermarked_covers())

    def test_recollect_is_only_for_a_few_named_videos_and_the_metadata_stage(self):
        from peach.web_library_processing import RECHECK_LIMIT, _recheck_grant
        self.assertTrue(_recheck_grant({'recheck': True}, 'metadata', [7]))
        self.assertFalse(_recheck_grant({}, 'all', None))
        for body, stage, ids in (({'recheck': True}, 'metadata', None),
                                 ({'recheck': True}, 'previews', [7]),
                                 ({'recheck': True}, 'all', [7]),
                                 ({'recheck': True}, 'metadata', list(range(RECHECK_LIMIT + 1))),
                                 ({'recheck': 'yes'}, 'metadata', [7])):
            with self.subTest(stage=stage, ids=ids), self.assertRaises(ValueError):
                _recheck_grant(body, stage, ids)

    def test_javboss_fields_and_original_tags(self):
        path = self.root / 'sample.nfo'
        path.write_text('<movie><generator>JavBoss</generator><uniqueid type="javboss">ABW-358</uniqueid>'
            '<title>作品</title><originaltitle>原題</originaltitle><set><name>系列</name></set>'
            '<premiered>2023-05-26</premiered><runtime>210</runtime><actor><name>涼森れむ</name></actor>'
            '<genre>自定义标签</genre><tag>有码</tag><tag>主觀視角</tag><tag>苗條</tag>'
            '<tag>單體作品</tag><tag>MGSだけのおまけ映像付き</tag>'
            '<tag>フルハイビジョン(FHD)</tag></movie>', encoding='utf-8')
        payload, raw = read_nfo(path)
        self.assertEqual(payload['id'], 'ABW-358')
        self.assertEqual(payload['source_generator'], 'JavBoss')
        tags = _fields(payload)['tags']['value']
        self.assertEqual(tags, ['自定义标签', '有码', '主观视角', '苗条'])
        self.assertEqual(payload['runtime'], '210')
        self.assertEqual(raw, path.read_bytes())

    def test_movie_sidecar_only_when_unambiguous_and_named_file_preferred(self):
        video = self.root / 'one.mp4'
        video.touch()
        common = self.root / 'movie.nfo'
        common.touch()
        self.assertEqual(sidecars(video)[0], common)
        (self.root / 'two.mkv').touch()
        self.assertIsNone(sidecars(video)[0])
        named = self.root / 'one.NFO'
        named.touch()
        self.assertEqual(sidecars(video)[0], named)

    def test_numbered_image_set_beside_the_video_is_not_its_poster(self):
        gallery = self.root / 'gallery'
        gallery.mkdir()
        video = gallery / 'TG@BOT- (1).mp4'
        for name in ('TG@BOT- (1).mp4', 'TG@BOT- (1).jpg', 'TG@BOT- (2).jpg', 'TG@BOT- (10).jpg'):
            (gallery / name).touch()
        self.assertEqual(sidecars(video)[1], [])
        (gallery / 'cover.jpg').touch()
        self.assertEqual(sidecars(video)[1], [gallery / 'cover.jpg'])

    def test_release_sidecar_is_shared_by_parts_and_versions(self):
        video = self.root / 'ABC-123-CD1.mp4'
        for name in (video.name, 'ABC-123-CD2.mp4', 'ABC-123-4K.mkv', 'ABC-124.mp4'):
            (self.root / name).touch()
        shared = self.root / 'ABC-123.nfo'
        shared.write_text('<movie><id>ABC-123</id><title>本地标题</title></movie>', encoding='utf-8')
        for name in (video.name, 'ABC-123-CD2.mp4', 'ABC-123-4K.mkv'):
            self.assertEqual(sidecars(self.root / name)[0], shared)
        self.assertIsNone(sidecars(self.root / 'ABC-124.mp4')[0])
        named = video.with_suffix('.nfo')
        named.touch()
        self.assertEqual(sidecars(video)[0], named)
        (self.root / 'ABC-123-4K.nfo').touch()
        self.assertIsNone(sidecars(self.root / 'ABC-123-CD2.mp4')[0])

    def test_movie_sidecar_is_shared_only_by_one_release(self):
        video = self.root / 'ABC-123-CD1.mp4'
        for name in (video.name, 'ABC-123-CD2.mp4'):
            (self.root / name).touch()
        common = self.root / 'movie.nfo'
        common.touch()
        self.assertEqual(sidecars(video)[0], common)
        (self.root / 'ABC-124.mp4').touch()
        self.assertIsNone(sidecars(video)[0])

    @windows_ledger_roots
    def test_shared_nfo_fills_parts_and_verifies_cached_remote_metadata(self):
        media = self.root / 'media'
        media.mkdir()
        for part in (1, 2):
            (media / f'ABW-358-CD{part}.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text(
            '<movie><id>ABW-358</id><title>本地标题</title><studio>本地厂牌</studio>'
            '<premiered>2023-05-26</premiered><actor><name>本地演员</name></actor>'
            '<tag>主观视角</tag></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {
            'id': 'ABW-358', 'title': '本地标题', 'maker': '本地厂牌',
            'release_date': '2023-05-26', 'actresses': [{'japanese_name': '本地演员'}],
            'genres': ['主觀視角'],
        }
        factory = Mock(return_value=provider)
        with patch('peach.library_processing._asks_cover', return_value=False), \
                patch('peach.library_processing._generate_previews', return_value=0), \
                patch('peach.library_processing._enrich_finished_performers',
                      return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                     provider_factory=factory, database=LedgerDatabase(db),
                                     route_overrides='censored=r18dev')
        self.assertEqual(result['status'], 'complete')
        provider.query.assert_called_once()
        with closing(sqlite3.connect(db)) as connection:
            self.assertEqual(connection.execute(
                'SELECT code,catalog_title,studio FROM asset ORDER BY name').fetchall(),
                [('ABW-358', '本地标题', '本地厂牌')] * 2)
            self.assertEqual(connection.execute(
                "SELECT count(*) FROM review_decision WHERE status='approved'").fetchone()[0], 10)

    @windows_ledger_roots
    def test_nfo_errors_allow_remote_fill_and_existing_values_require_review(self):
        from peach.web_contract import WebContract
        from peach.web_review import q_review, w_review_decision
        documents = (
            '<movie><title>未闭合',
            '<metadata><title>其他格式</title></metadata>',
            '<movie><id>ABW-359</id><title>其他作品</title></movie>',
            '<movie><id>ABW-358</id><title>本地标题</title><premiered>2023-99-99</premiered></movie>',
        )
        for index, document in enumerate(documents):
            with self.subTest(document=index):
                root = self.root / str(index)
                root.mkdir()
                media = root / 'media'
                media.mkdir()
                (media / 'ABW-358.mp4').write_bytes(b'video')
                (media / 'ABW-358.nfo').write_text(document, encoding='utf-8')
                db = fresh_ledger(root)
                config = PeachConfig(root, root / 'config.toml', present=True,
                                     locations={'local': (str(media),)})
                provider = stub_provider()
                provider.query.return_value = {
                    'id': 'ABW-358', 'title': '在线标题', 'maker': '片商', 'release_date': '2023-05-26',
                    'actresses': [{'japanese_name': '测试演员'}], 'genres': ['主觀視角'],
                }
                generated = root / 'generated'
                covers = root / 'covers'
                with patch('peach.library_processing._asks_cover', return_value=False), \
                        patch('peach.library_processing._generate_previews', return_value=0), \
                        patch('peach.library_processing._enrich_finished_performers',
                              return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
                    for _ in range(2):
                        process_library(config, db, generated, covers, provider_factory=Mock(return_value=provider),
                                        database=LedgerDatabase(db), route_overrides='censored=r18dev')
                provider.query.assert_called_once()
                with closing(sqlite3.connect(db)) as connection:
                    title, date = connection.execute('SELECT catalog_title,release_date FROM asset').fetchone()
                self.assertEqual(date, '2023-05-26')
                self.assertEqual(title, '本地标题' if index == 3 else '在线标题')
                contract = WebContract(db, candidate_root=generated, cover_root=covers)
                queue = q_review(contract)['sections']['metadata_fields']
                self.assertEqual([row['field'] for row in queue], ['title'] if index == 3 else [])
                if queue:
                    row = queue[0]
                    choice = next(candidate for candidate in row['candidates'] if candidate['source'] == 'r18dev')
                    w_review_decision(contract, {
                        'category': 'metadata_fields', 'item_key': row['item_key'], 'status': 'approved',
                        'candidate_key': choice['candidate_key'],
                        'expected_revision': row['asset_mutation_revision'],
                    })
                    self.assertEqual(q_review(contract)['sections']['metadata_fields'], [])
                    with closing(sqlite3.connect(db)) as connection:
                        self.assertEqual(connection.execute('SELECT catalog_title FROM asset').fetchone()[0], '在线标题')
                    with patch('peach.library_processing._asks_cover', return_value=False), \
                            patch('peach.library_processing._generate_previews', return_value=0), \
                            patch('peach.library_processing._enrich_finished_performers',
                                  return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
                        process_library(config, db, generated, covers, provider_factory=Mock(return_value=provider),
                                        database=LedgerDatabase(db), route_overrides='censored=r18dev')
                    self.assertEqual(q_review(contract)['sections']['metadata_fields'], [])

    def test_releases_sharing_a_folder_keep_their_same_name_posters(self):
        for code in ('ABC-123', 'ABC-124'):
            (self.root / f'{code}.mp4').touch()
            (self.root / f'{code}.jpg').touch()
        (self.root / 'ABC-123-fanart.jpg').touch()
        self.assertEqual(sidecars(self.root / 'ABC-123.mp4')[1], [self.root / 'ABC-123.jpg'])

    def test_episode_and_plain_set_without_jav_identity(self):
        path = self.root / 'episode.nfo'
        path.write_text('<episodedetails><title>Episode</title><uniqueid type="tmdb">123</uniqueid>'
            '<set>Collection</set><aired>2024-01-02</aired></episodedetails>', encoding='utf-8')
        payload, _ = read_nfo(path)
        self.assertEqual(payload['id'], '')
        self.assertEqual(payload['series'], 'Collection')
        self.assertEqual(payload['release_date'], '2024-01-02')

    def test_jav_id_and_imdb_id_have_distinct_meanings(self):
        path = self.root / 'movie.nfo'
        path.write_text('<movie><id>ABW-358</id></movie>', encoding='utf-8')
        self.assertEqual(read_nfo(path)[0]['id'], 'ABW-358')
        path.write_text('<movie><id>tt1234567</id></movie>', encoding='utf-8')
        self.assertEqual(read_nfo(path)[0]['id'], '')

    def test_entity_declarations_rejected_in_utf16(self):
        path = self.root / 'unsafe.nfo'
        path.write_bytes('<!DOCTYPE movie [<!ENTITY x "test">]><movie><title>&x;</title></movie>'.encode('utf-16'))
        with self.assertRaises(ValueError):
            read_nfo(path)

    def test_unescaped_ampersand_in_nfo_tolerated(self):
        path = self.root / 'unescaped.nfo'
        path.write_text('<movie><title>Test &amp; Demo</title><plot>A & B</plot></movie>', encoding='utf-8')
        payload, _ = read_nfo(path)
        self.assertEqual(payload['title'], 'Test & Demo')

    def test_unescaped_ampersands_preserve_nfo_encoding_and_original_bytes(self):
        document = '<?xml version="1.0" encoding="{encoding}"?><movie><title>Café & A &amp; B</title></movie>'
        for encoding in ('utf-8', 'utf-16', 'utf-16-le', 'utf-16-be', 'iso-8859-1'):
            with self.subTest(encoding=encoding):
                raw = document.format(encoding=encoding).encode(encoding)
                path = self.root / 'unescaped.nfo'
                path.write_bytes(raw)
                payload, original = read_nfo(path)
                self.assertEqual(payload['title'], 'Café & A & B')
                self.assertEqual(original, raw)

    def test_utf16_without_bom_can_begin_with_xml_whitespace(self):
        for encoding in ('utf-16-le', 'utf-16-be'):
            for prefix in (' ', '\t', '\r', '\n'):
                with self.subTest(encoding=encoding, prefix=prefix):
                    raw = (prefix + '<movie><title>Café & A &amp; B</title></movie>').encode(encoding)
                    path = self.root / 'unescaped.nfo'
                    path.write_bytes(raw)
                    payload, original = read_nfo(path)
                    self.assertEqual(payload['title'], 'Café & A & B')
                    self.assertEqual(original, raw)

    def test_repairing_nfo_ampersands_preserves_cdata_fields_and_comment_boundaries(self):
        document = ('<?xml version="1.0" encoding="{encoding}"?>'
                    '<?example <![CDATA[ & marker?><movie>'
                    '<!-- <![CDATA[ remains comment & text -->'
                    '<studio>A & B</studio>'
                    '<title><![CDATA[Café & A &amp; B &unknown;]]></title>'
                    '<actor><name><![CDATA[Actor & Name]]></name></actor></movie>')
        for encoding in ('utf-8', 'utf-16', 'utf-16-le', 'utf-16-be', 'iso-8859-1'):
            with self.subTest(encoding=encoding):
                raw = document.format(encoding=encoding).encode(encoding)
                path = self.root / 'cdata.nfo'
                path.write_bytes(raw)
                payload, original = read_nfo(path)
                self.assertEqual(payload['title'], 'Café & A &amp; B &unknown;')
                self.assertEqual(payload['maker'], 'A & B')
                self.assertEqual(payload['actresses'], [{'japanese_name': 'Actor & Name'}])
                self.assertEqual(original, raw)

    def test_art_cannot_escape_media_directory(self):
        folder = self.root / 'film'
        folder.mkdir()
        (self.root / 'outside.jpg').touch()
        self.assertIsNone(local_art(folder / 'film.mp4', {'local_art': '../outside.jpg'}))
        self.assertIsNone(local_art(folder / 'film.mp4', {'local_art': 'https://example.com/poster.jpg'}))

    @windows_ledger_roots
    def test_scan_import_and_explicit_review_use_exact_asset(self):
        media = self.root / 'media'
        media.mkdir()
        video = media / 'film.mp4'
        video.write_bytes(b'video')
        (media / 'movie.nfo').write_text('<movie><title>Local title</title><tag>自定义标签</tag></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        factory = Mock()
        result = process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertEqual(result['status'], 'complete')
        factory.assert_not_called()
        groups = read_rows(self.root / 'generated/library-metadata-field-candidates.csv')
        title = next(row for row in groups if row['field'] == 'title')
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.row_factory = sqlite3.Row
            self.assertIsNone(connection.execute('SELECT catalog_title FROM asset WHERE medium="video"').fetchone()[0])
            candidate = json.loads(title['candidates_json'])[0]
            owner = review_owner('local_nfo')
            self.assertEqual(
                _apply_metadata_candidate(connection, title, candidate, '2026-09-06', owner), 1)
            written = connection.execute(
                'SELECT catalog_title,field_owners FROM asset WHERE medium="video"').fetchone()
            self.assertEqual(written['catalog_title'], 'Local title')
            # 批准写下的值要答得出是谁写的，否则下一轮自动落库分不清该不该覆盖它。
            self.assertEqual(owner_of(written['field_owners'], 'catalog_title'), owner)
            title['asset_path'] = 'moved.mp4'
            with self.assertRaises(ValueError):
                _apply_metadata_candidate(connection, title, candidate, '2026-09-06', owner)
        self.assertEqual(snapshot(config)['status'], 'complete')

    def test_status_reads_do_not_start_processing(self):
        from peach.web_library_processing import q_library_processing
        from unittest.mock import patch
        contract = Mock()
        contract.db_path = self.root / 'database/ledger.db'
        contract.library_processing_job.snapshot.return_value = {'status': 'running', 'job_id': 'one'}
        contract.task_runs.query.return_value = []
        with patch('peach.web_library_processing.process_library') as worker:
            self.assertEqual(q_library_processing(contract, {})['job_id'], 'one')
            worker.assert_not_called()

    def test_network_recovery_retries_only_a_run_that_skipped_rows_offline(self):
        from peach.web_library_processing import retry_after_network_recovery
        skipped = {'status': 'failed', 'offline_skipped': 2, 'retryable_asset_ids': [1, 2]}
        writer, reader = SimpleNamespace(read_only=False), SimpleNamespace(read_only=True)
        cases = {
            'skipped offline': (skipped, writer, True),
            'failed for other reasons': ({**skipped, 'offline_skipped': 0}, writer, False),
            'nothing left': ({**skipped, 'retryable_asset_ids': []}, writer, False),
            'read-only device': (skipped, reader, False),
        }
        for name, (live, sync, expected) in cases.items():
            with self.subTest(name):
                contract = Mock()
                contract.db_path = self.root / 'database/ledger.db'
                contract.library_processing_job.thread = None
                contract.library_processing_job.snapshot.return_value = {**live, 'job_id': 'one', 'started_at': 1}
                with patch('peach.web_library_processing.settings_file.active'), \
                        patch('peach.web_library_processing.snapshot', return_value={}), \
                        patch('peach.web_library_processing.w_library_processing') as start:
                    retry_after_network_recovery(contract, sync)
                if expected:
                    start.assert_called_once_with(contract, {'job_id': 'one', 'retry': []}, automatic=True)
                else:
                    start.assert_not_called()
        # 断网那一趟还在收尾：这次恢复不算用掉，留给探测器下一次判回联网。
        contract = Mock()
        contract.library_processing_job.snapshot.return_value = {**skipped, 'status': 'running', 'job_id': 'one'}
        with patch('peach.web_library_processing.w_library_processing') as start:
            self.assertIs(retry_after_network_recovery(contract, writer), False)
        start.assert_not_called()

    @windows_ledger_roots
    def test_processing_auto_applies_safe_nfo_fields_before_it_finishes(self):
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text(
            '<movie><title>涼森れむ流</title><sorttitle>ABW-358</sorttitle></movie>',
            encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358'}

        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider),
                                 database=LedgerDatabase(db))

        self.assertGreaterEqual(result['auto_applied'], 1)
        self.assertEqual(result['auto_rejected'], 0)
        with closing(sqlite3.connect(db)) as connection:
            title, owners = connection.execute(
                "SELECT catalog_title,field_owners FROM asset WHERE code='ABW-358'").fetchone()
            decision = connection.execute(
                "SELECT status,note FROM review_decision WHERE category='metadata_fields' "
                "AND item_key='asset:1:title'").fetchone()
        self.assertEqual(title, '涼森れむ流')
        self.assertEqual(owner_of(owners, 'catalog_title'), auto_owner('local_nfo'))
        self.assertEqual(decision[0], 'approved')
        self.assertEqual(json.loads(decision[1])['rule'], 'adr-0029-empty-field-local-nfo')

    @windows_ledger_roots
    def test_stop_preserves_committed_fields_and_prevents_followup_writes(self):
        """停止保留已提交资料，禁止后续写入与头像下载。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text(
            '<movie><title>涼森れむ流</title><sorttitle>ABW-358</sorttitle>'
            '<actor><name>涼森れむ</name></actor></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        transport = Mock()
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358'}
        # 采集跑完、收尾还没开始的那一刻按下停止。
        alive = {'value': True}
        commits = []
        database = LedgerDatabase(db)
        database.after_commit = lambda: commits.append(alive['value'])

        def report(state):
            if state.get('stage') == '保存待确认资料':
                alive['value'] = False

        with self.assertRaises(InterruptedError):
            process_library(config, db, self.root / 'generated', self.root / 'covers',
                            provider_factory=Mock(return_value=provider),
                            database=database, report=report,
                            active=lambda: alive['value'])

        with closing(sqlite3.connect(db)) as connection:
            decisions = connection.execute(
                "SELECT count(*) FROM review_decision").fetchone()[0]
            title = connection.execute(
                "SELECT catalog_title FROM asset WHERE code='ABW-358'").fetchone()[0]
        self.assertEqual(decisions, 2)
        self.assertEqual(title, '涼森れむ流')
        self.assertTrue(commits)
        self.assertTrue(all(commits))
        transport.assert_not_called()
        self.assertFalse((self.root / 'generated' / 'avatars').exists())

    @windows_ledger_roots
    def test_profile_evidence_gives_the_candidate_a_new_identity(self):
        """把资料页证据并进 NFO 那条候选之后，`candidate_key` 换成新取值的那一个。

        键是「用户批准的是哪一版」的唯一凭据。补了 DMM 编号和官方头像却留着旧键，
        事后按键回溯拿到的是没有这些证据的那一版，两边对不上。
        """
        groups = {}
        key = 'asset:1:performers'
        people = [{'name': '涼森れむ'}]
        groups[key] = {'item_key': key, 'field': 'performers',
                       'candidates_json': json.dumps(
                           [{'candidate_key': _candidate_identity('local_nfo', people),
                             'source': 'local_nfo', 'value': people}], ensure_ascii=False)}
        before = json.loads(groups[key]['candidates_json'])[0]['candidate_key']

        _merge_local_performer_profiles(groups, key, {'value': [{
            'name': '涼森れむ', 'external_id': '1051912',
            'thumb_url': 'https://pics.dmm.co.jp/mono/actjpgs/suzumori_remu.jpg',
            'profile_source': 'r18dev'}]}, 'r18dev')

        candidate = json.loads(groups[key]['candidates_json'])[0]
        self.assertNotEqual(candidate['candidate_key'], before)
        self.assertEqual(candidate['candidate_key'],
                         _candidate_identity('local_nfo', candidate['value']))

    @windows_ledger_roots
    def test_new_import_normalizes_nfo_tags_and_enriches_the_same_performer(self):
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text(
            '<movie><title>涼森れむ流</title><sorttitle>ABW-358</sorttitle>'
            '<actor><name>涼森れむ</name></actor><tag>主觀視角</tag><tag>苗條</tag>'
            '<tag>單體作品</tag><tag>フルハイビジョン(FHD)</tag></movie>',
            encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        image = io.BytesIO()
        Image.new('RGB', (125, 125), '#795548').save(image, format='JPEG')
        transport = Mock(return_value=HttpResponse(
            200, {'content-type': 'image/jpeg'}, image.getvalue(),
            'https://pics.dmm.co.jp/mono/actjpgs/suzumori_remu.jpg'))
        provider = stub_provider()
        provider.transport = transport
        provider.query.return_value = {
            'id': 'ABW-358',
            'actresses': [{
                'dmm_id': 1051912, 'japanese_name': '涼森れむ',
                'name_kana': 'すずもりれむ', 'name_romaji': 'Remu Suzumori',
                'thumb_url': 'https://pics.dmm.co.jp/mono/actjpgs/suzumori_remu.jpg',
                'profile_source': 'r18dev',
            }],
        }
        provider.cover.return_value = False

        with patch('peach.scraping_access.SourceTransport', return_value=transport), \
                patch('peach.avatar_provider.FaceProbe') as face, \
                patch('peach.library_processing._generate_previews', return_value=0):
            face.return_value.return_value = None
            result = process_library(
                config, db, self.root / 'generated', self.root / 'covers',
                provider_factory=Mock(return_value=provider),
                database=LedgerDatabase(db))

        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['performer_aliases'], 2)
        self.assertEqual(result['performer_avatars'], 1)
        with closing(sqlite3.connect(db)) as connection:
            entity_id = connection.execute(
                "SELECT id FROM entity WHERE kind='performer' AND canonical_name='涼森れむ'").fetchone()[0]
            aliases = {row[0] for row in connection.execute(
                'SELECT alias FROM entity_alias WHERE entity_id=?', (entity_id,))}
            tags = {row[0] for row in connection.execute(
                "SELECT tag FROM asset_tag WHERE tag NOT LIKE 'performer:%'")}
        self.assertEqual(aliases, {'すずもりれむ', 'Remu Suzumori'})
        self.assertEqual(tags, {'主观视角', '苗条'})
        self.assertTrue((self.root / 'generated' / 'avatars'
                         / f'performer-{entity_id}.img').is_file())
        transport.assert_called_once()

    @windows_ledger_roots
    def test_no_code_video_pairs_with_its_sibling_image_without_nfo(self):
        """无番号、无 NFO 的视频也拿同目录图片当海报，落在 `{id}_4.jpg`。"""
        from PIL import Image
        media = self.root / 'media'
        media.mkdir()
        (media / '梓怡-背著老公.mp4').write_bytes(b'video')
        Image.new('RGB', (24, 36), (180, 120, 90)).save(media / '梓怡-背著老公.png')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        result = process_library(config, db, self.root / 'generated',
                                 self.root / 'covers', provider_factory=Mock())
        with closing(sqlite3.connect(db)) as connection:
            asset_id = connection.execute(
                "SELECT id FROM asset WHERE name='梓怡-背著老公.mp4'").fetchone()[0]
        self.assertEqual(result['covers'], 1)
        self.assertTrue(
            (self.root / 'generated' / 'posters' / f'{asset_id}_4.jpg').is_file())

    @windows_ledger_roots
    def test_slow_sibling_cover_is_retryable_and_the_next_file_is_processed(self):
        import subprocess
        from peach.local_poster import read_jpeg
        media = self.root / 'media'
        media.mkdir()
        for name in ('合集一', '合集二'):
            (media / f'{name}.mp4').write_bytes(b'video')
            Image.new('RGB', (24, 36), 'teal').save(media / f'{name}.png')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        def read(source, **options):
            if source.stem == '合集一':
                raise subprocess.TimeoutExpired('local-image', 20)
            return read_jpeg(source, **options)
        reports = []
        with patch('peach.local_poster.read_jpeg', side_effect=read):
            result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                     report=lambda state: reports.append(dict(state)))
        self.assertEqual((result['checked'], result['total'], result['covers']), (2, 2, 1))
        self.assertEqual(result['issue_count'], 1)
        self.assertEqual(result['issue_preview'][0]['message'], '读取配套图片超时，可稍后重试')
        self.assertEqual(len(result['retryable_asset_ids']), 1)
        reading = next(state for state in reports if state['current_action'] == 'reading_local_cover')
        self.assertAlmostEqual(reading['current_deadline_at'] - reading['current_started_at'], 20, places=2)

    def test_reader_cannot_scan_or_create_candidates(self):
        from peach.settings_file import ReplicationSettings
        config = PeachConfig(self.root, self.root / 'config.toml', replication=ReplicationSettings(enabled=True))
        with self.assertRaisesRegex(ValueError, '只读端'):
            process_library(config, self.root / 'ledger.db', self.root / 'generated', self.root / 'covers')
        self.assertFalse((self.root / 'generated').exists())
        self.assertFalse((self.root / 'ledger.db').exists())

    @windows_ledger_roots
    def test_local_metadata_remote_completion_and_repeat_are_one_pipeline(self):
        from PIL import Image
        media = self.root / 'media'
        media.mkdir()
        video = media / 'ABW-358.mp4'
        video.write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text('<movie><title>Local title</title><sorttitle>ABW-358</sorttitle>'
            '<premiered>2023-05-26</premiered><actor><name>涼森れむ</name></actor><tag>自定义标签</tag></movie>', encoding='utf-8')
        # 本地海报按长边判断可用尺寸。
        Image.new('RGB', (600, 900), 'blue').save(media / 'ABW-358-poster.jpg')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'maker': 'Studio', 'id': 'ABW-358', 'director': 'Director', 'runtime': 210}
        factory = Mock(return_value=provider)
        result = process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['identified'], 1)
        self.assertEqual(result['covers'], 1)
        provider.cover.assert_not_called()
        self.assertEqual([call.args for call in provider.query.call_args_list],
                         [('ABW-358', 'r18dev'), ('ABW-358', 'dmm')])
        self.assertIn('deadline', provider.query.call_args.kwargs)
        groups = read_rows(self.root / 'generated/library-metadata-field-candidates.csv')
        studio = next(row for row in groups if row['field'] == 'studio')
        self.assertEqual(json.loads(studio['candidates_json'])[0]['catalog_evidence']['runtime']['value'], 210)
        # 成功快照和未取得记录均在有效期内，重复核查直接复用。
        second = process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertEqual(second['status'], 'complete')
        self.assertEqual(second['candidates'], result['candidates'])
        self.assertEqual([call.args for call in provider.query.call_args_list],
                         [('ABW-358', 'r18dev'), ('ABW-358', 'dmm')])
        asked = (provider.query.call_count, provider.community.call_count, provider.amane.call_count)
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertEqual((provider.query.call_count, provider.community.call_count, provider.amane.call_count),
                         asked)

    @windows_ledger_roots
    def test_offline_scan_finishes_locally_and_leaves_only_remote_rows_for_retry(self):
        """断网首扫：NFO 资料照落，要出网的行记成可重试，一个来源都不问；联网后重试补齐。

        有 NFO 的作品联网时也要拿外部来源核对一遍，所以它同样留给重试；不出网的行不记。"""
        from PIL import Image
        from peach.library_processing import OFFLINE_MESSAGE
        from peach.network_reachability import NetworkReachability
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text(
            '<movie><title>Local title</title><sorttitle>ABW-358</sorttitle><studio>Studio</studio>'
            '<premiered>2023-05-26</premiered><actor><name>涼森れむ</name></actor><tag>自定义标签</tag></movie>',
            encoding='utf-8')
        Image.new('RGB', (600, 900), 'blue').save(media / 'ABW-358-poster.jpg')
        (media / 'SSIS-057.mp4').write_bytes(b'video')
        # 文件名读不出番号的本地作品：有 NFO 也不问外部来源，断网时不进重试。
        (media / 'holiday.mp4').write_bytes(b'video')
        (media / 'holiday.nfo').write_text('<movie><title>假期</title></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'SSIS-057', 'title': '作品资料'}
        provider.cover.return_value = False
        factory = Mock(return_value=provider)
        generated, covers = self.root / 'generated', self.root / 'covers'
        offline = NetworkReachability(check=lambda: False, retry_delay=0)
        self.addCleanup(offline.stop)

        # 只看资料：测试里的假视频生成不了预览，那一步的失败会混进重试集合。
        process_library(config, db, generated, covers, stage='scan')
        result = process_library(config, db, generated, covers, provider_factory=factory, stage='metadata',
                                 database=LedgerDatabase(db), network=offline)

        self.assertEqual(provider.method_calls, [])
        self.assertEqual((result['status'], result['offline_skipped']), ('failed', 2))
        with closing(sqlite3.connect(db)) as connection:
            ids = dict(connection.execute('SELECT name,id FROM asset'))
            title = connection.execute("SELECT catalog_title FROM asset WHERE code='ABW-358'").fetchone()[0]
        self.assertEqual(title, 'Local title')
        self.assertEqual(sorted(result['retryable_asset_ids']), sorted([ids['ABW-358.mp4'], ids['SSIS-057.mp4']]))
        self.assertIn('holiday.mp4', ids)
        self.assertEqual({issue['message_code'] for issue in result['issue_preview']}, {OFFLINE_MESSAGE['code']})
        self.assertEqual({issue['message'] for issue in result['issue_preview']}, {'无法连接外部资料来源'})

        online = NetworkReachability(check=lambda: True, retry_delay=0)
        self.addCleanup(online.stop)
        retried = process_library(config, db, generated, covers, provider_factory=factory,
                                  database=LedgerDatabase(db), network=online,
                                  retry_ids=result['retryable_asset_ids'])
        self.assertEqual(retried['offline_skipped'], 0)
        self.assertEqual({call.args[0] for call in provider.query.call_args_list}, {'ABW-358', 'SSIS-057'})

    @windows_ledger_roots
    def test_spent_source_budget_stops_remote_rows_with_one_summary(self):
        """整趟采集预算到顶后，后面要出网的行一家都不问，只记一条汇总，留给重试接着采。"""
        from peach.scraping_access import BUDGET_SPENT
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-358', 'SSIS-057', 'SSIS-058'):
            (media / f'{name}.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358', 'title': '作品资料'}
        provider.cover.return_value = False
        # 第一部问完预算就到顶。
        provider.budget_spent.side_effect = lambda: BUDGET_SPENT['seconds'] if provider.query.called else ''
        generated, covers = self.root / 'generated', self.root / 'covers'

        process_library(config, db, generated, covers, stage='scan')
        result = process_library(config, db, generated, covers, provider_factory=Mock(return_value=provider),
                                 stage='metadata', database=LedgerDatabase(db))

        self.assertEqual(len({call.args[0] for call in provider.query.call_args_list}), 1)
        self.assertEqual(result['budget_skipped'], 2)
        summary = [issue for issue in result['issue_preview'] if issue['message'].startswith('本趟采集时间已用完')]
        self.assertEqual([issue['message'] for issue in summary],
                         ['本趟采集时间已用完，还有 2 部没问外部来源，再跑一次接着采。'])
        self.assertTrue(result['error'].startswith('本趟采集时间已用完，还有 2 部'))
        asked = {call.args[0] for call in provider.query.call_args_list}
        with closing(sqlite3.connect(db)) as connection:
            unasked = {row_id for row_id, code in connection.execute('SELECT id,code FROM asset')
                       if code not in asked}
        self.assertEqual(len(unasked), 2)
        self.assertLessEqual(unasked, set(result['retryable_asset_ids']))
        self.assertLessEqual(unasked, set(result['paused_asset_ids']))

        fresh = stub_provider()
        fresh.query.return_value = {'id': 'SSIS-057', 'title': '作品资料'}
        fresh.cover.return_value = False
        process_library(config, db, generated, covers, provider_factory=Mock(return_value=fresh),
                        database=LedgerDatabase(db), retry_ids=result['retryable_asset_ids'])
        self.assertLessEqual({code for code in ('ABW-358', 'SSIS-057', 'SSIS-058') if code not in asked},
                             {call.args[0] for call in fresh.query.call_args_list})

    @windows_ledger_roots
    def test_local_nfo_fields_keep_remote_differences_for_review(self):
        """本地字段优先补空，在线不同值保留为覆盖复核候选。"""
        from PIL import Image
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text('<movie><title>涼森れむ流</title><sorttitle>ABW-358</sorttitle>'
            '<actor><name>涼森れむ</name></actor></movie>', encoding='utf-8')
        Image.new('RGB', (40, 60), 'blue').save(media / 'ABW-358-poster.jpg')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358', 'title': 'Remu Style', 'maker': 'Prestige',
                                       'actresses': [{'japanese_name': 'Remu Suzumori'}]}
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        provider_factory=Mock(return_value=provider))
        groups = {row['field']: [entry['source'] for entry in json.loads(row['candidates_json'])]
                  for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        self.assertEqual(groups['title'], ['local_nfo', 'r18dev'])
        self.assertEqual(groups['performers'], ['local_nfo', 'r18dev'])
        self.assertEqual(groups['studio'], ['r18dev'])

    @windows_ledger_roots
    def test_online_sources_only_offer_fields_the_ledger_has_no_value_for(self):
        """账本有日文原题，r18 的英文机翻不是分歧，只是写法。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASS-468.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'DASS-468', 'title': 'I Was Spoiled To Death', 'maker': 'Das',
                                       'series': 'Spoiled To Death', 'release_date': '2024-09-10',
                                       'actresses': [{'japanese_name': '胡桃さくら'}]}
        factory = Mock(return_value=provider)
        candidates = self.root / 'generated/library-metadata-field-candidates.csv'
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertEqual({row['field'] for row in read_rows(candidates)},
                         {'title', 'studio', 'series', 'release_date', 'performers'})
        with closing(sqlite3.connect(db)) as connection, connection:
            asset_id = connection.execute("SELECT id FROM asset WHERE code='DASS-468'").fetchone()[0]
            connection.execute("UPDATE asset SET catalog_title=?, studio=?, series=?, release_date=? WHERE id=?",
                               ('ふわとろ巨乳の年下義母 胡桃さくら', 'Das', 'ふわとろ巨乳の年下義母',
                                '2024-09-06', asset_id))
            connection.execute("INSERT INTO asset_tag(asset_id, tag, confidence, source) VALUES(?,?,?,?)",
                               (asset_id, '巨乳', 1.0, 'user'))
            connection.execute("INSERT INTO entity(kind, canonical_name, normalized_name, created_at, updated_at) "
                               "VALUES(?,?,?,?,?)",
                               ('performer', '胡桃樱花', 'hutaoyinghua', '2026-09-15', '2026-09-15'))
            entity_id = connection.execute("SELECT id FROM entity WHERE canonical_name='胡桃樱花'").fetchone()[0]
            connection.execute("INSERT INTO asset_entity(asset_id, entity_id, role, source, confidence) "
                               "VALUES(?,?,?,?,?)", (asset_id, entity_id, 'performer', 'user', 1.0))
        candidates.unlink()
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertEqual(list(read_rows(candidates, missing_ok=True)), [])
        self.assertEqual([call.args[1] for call in provider.query.call_args_list], ['r18dev', 'javdb'])

    @windows_ledger_roots
    def test_a_performer_marker_is_not_a_content_tag_the_ledger_already_has(self):
        """`performer:` 是出演者在 `asset_tag` 上的扁平投影，算成标签就再也采不回 genre。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / 'MIDE-612.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'MIDE-612', 'title': '痴女秘書', 'maker': 'MOODYZ',
                                       'release_date': '2018-01-01', 'genres': ['淫語'],
                                       'actresses': [{'japanese_name': '本田岬'}]}
        factory = Mock(return_value=provider)
        candidates = self.root / 'generated/library-metadata-field-candidates.csv'
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        with closing(sqlite3.connect(db)) as connection, connection:
            asset_id = connection.execute("SELECT id FROM asset WHERE code='MIDE-612'").fetchone()[0]
            connection.execute("UPDATE asset SET catalog_title=?, studio=?, release_date=? WHERE id=?",
                               ('痴女秘書', 'MOODYZ', '2018-01-01', asset_id))
            connection.execute("INSERT INTO asset_tag(asset_id, tag, confidence, source) VALUES(?,?,?,?)",
                               (asset_id, 'performer:本田岬', 1.0, 'user'))
        candidates.unlink()
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertIn('tags', {row['field'] for row in read_rows(candidates, missing_ok=True)})

    def _collect_with_maker(self, code, maker, payload, r18dev=None, javdb=None):
        """一部有码片走采集，官方档由经桥的片商站 `maker` 答 `payload`；返回 (provider, 候选行)。"""
        media = self.root / 'media'
        media.mkdir()
        (media / f'{code}.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.amane.side_effect = None
        provider.amane.return_value = [(maker, {'id': code, 'content_id': code, 'source': maker, **payload})]
        provider.query.return_value = r18dev or {'id': code}
        if javdb is not None:
            other_query = provider.query.side_effect
            provider.query.side_effect = lambda query, source='r18dev', **kwargs: (
                javdb if source == 'javdb' else other_query(query, source, **kwargs))
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        provider_factory=Mock(return_value=provider))
        return provider, read_rows(self.root / 'generated/library-metadata-field-candidates.csv')

    def _collect_amateur(self, code, wiki_answers, performer=None):
        """一部素人片走采集：MGStage 给齐标量、演员只给素人名义，认人 Wiki 按 `wiki_answers` 答。

        `performer` 给了就先把这个演员挂到账本上，这一行就不缺演员。返回 (provider, 候选行)。"""
        media = self.root / 'media'
        media.mkdir()
        (media / f'{code}.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        if performer:
            # 先扫一遍入库，再把标量与演员写进账本：这一行只剩列表字段可补。第一遍桩出来的「没有」
            # 记忆一并清掉，第二遍问不问 Wiki 只看这一行缺不缺演员。
            from peach.library_processing import misses_path
            scan = stub_provider()
            scan.query.return_value = {'id': code}
            process_library(config, db, self.root / 'generated', self.root / 'covers',
                            provider_factory=Mock(return_value=scan))
            with closing(sqlite3.connect(db)) as connection, connection:
                connection.execute("UPDATE asset SET catalog_title=?, studio=?, release_date=? WHERE code=?",
                                   ('素人の標題', 'ラグジュTV', '2024-01-01', code))
                connection.execute("INSERT INTO entity(kind, canonical_name, normalized_name, created_at, updated_at) "
                                   "VALUES('performer', ?, ?, '2026-11-05', '2026-11-05')", (performer, performer))
                connection.execute("INSERT INTO asset_entity(asset_id, entity_id, role, source, confidence) "
                                   "SELECT a.id, e.id, 'performer', 'manual', 1.0 FROM asset a, entity e "
                                   "WHERE a.code=? AND e.canonical_name=?", (code, performer))
            misses_path(config).unlink(missing_ok=True)
            (self.root / 'generated/library-metadata-field-candidates.csv').unlink(missing_ok=True)
        provider = stub_provider()
        provider.amane.side_effect = None
        provider.amane.return_value = [('mgstage', {
            'id': code, 'content_id': code, 'source': 'mgstage', 'title': '素人の標題', 'maker': 'ラグジュTV',
            'release_date': '2024-01-01', 'actresses': [{'japanese_name': 'まいな'}]})]

        def wiki(source, query, **_):
            if source not in wiki_answers:
                raise NotFound('errors.seesaa.notInSearch')
            return [(source, {'id': query, 'source': source, 'actresses': [{'japanese_name': wiki_answers[source]}]})]

        provider.wiki.side_effect = wiki
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        provider_factory=Mock(return_value=provider))
        return provider, read_rows(self.root / 'generated/library-metadata-field-candidates.csv', missing_ok=True)

    @windows_ledger_roots
    def test_a_missing_amateur_cast_asks_the_name_wikis_after_mgstage_and_stops_at_the_first_answer(self):
        """MGStage 只给素人名义，缺演员的素人片接着问认人 Wiki；素人系総合 Wiki 没有就问 av_neme，
        有一个给出艺名就停，不再落到综合索引（ADR-0145）。"""
        provider, rows = self._collect_amateur('259LUXU-1378', {'av_neme': '優梨まいな'})
        self.assertEqual([call.args[0] for call in provider.wiki.call_args_list], ['sougouwiki', 'av_neme'])
        provider.community.assert_not_called()
        performers = next(row for row in rows if row['field'] == 'performers')
        self.assertEqual({candidate['source'] for candidate in json.loads(performers['candidates_json'])},
                         {'mgstage', 'av_neme'})

    @windows_ledger_roots
    def test_an_amateur_code_neither_wiki_knows_settles_on_mgstage_without_the_community_sites(self):
        provider, rows = self._collect_amateur('259LUXU-1378', {})
        self.assertEqual([call.args[0] for call in provider.wiki.call_args_list], ['sougouwiki', 'av_neme'])
        provider.community.assert_not_called()
        performers = next(row for row in rows if row['field'] == 'performers')
        self.assertEqual({candidate['source'] for candidate in json.loads(performers['candidates_json'])},
                         {'mgstage'})

    @windows_ledger_roots
    def test_an_amateur_row_that_already_has_its_cast_does_not_ask_the_wikis(self):
        provider, _ = self._collect_amateur('259LUXU-1378', {'sougouwiki': '優梨まいな'}, performer='優梨まいな')
        provider.wiki.assert_not_called()

    @windows_ledger_roots
    def test_javdb_tags_are_collected_with_their_community_identity_after_maker_scalars(self):
        provider, rows = self._collect_with_maker('SSIS-057', 'makers', {
            'title': '標題', 'maker': 'エスワン ナンバーワンスタイル', 'release_date': '2021-05-07',
            'genres': ['巨乳'], 'actresses': [{'japanese_name': '葵つかさ'}]},
            javdb={'id': 'SSIS-057', 'genres': ['高跟鞋', '絲襪', '待收錄分類']})
        self.assertEqual([call.args[1] for call in provider.query.call_args_list], ['javdb'])
        provider.community.assert_not_called()
        tags = next(row for row in rows if row['field'] == 'tags')
        candidate = next(c for c in json.loads(tags['candidates_json']) if c['source'] == 'javdb')
        self.assertEqual(candidate['value'], ['高跟', '丝袜'])
        self.assertEqual(candidate['unmapped_genres'], ['待收錄分類'])
        self.assertEqual((candidate['source_kind'], candidate['official']), ('community', False))

    @windows_ledger_roots
    def test_a_maker_site_answering_every_scalar_settles_the_chain_before_r18dev(self):
        """片商官网给齐标量后，只额外请求 JavDB 内容类别。"""
        provider, rows = self._collect_with_maker('SSIS-057', 'makers', {
            'title': '標題', 'maker': 'エスワン ナンバーワンスタイル', 'release_date': '2021-05-07',
            'genres': ['巨乳'], 'actresses': [{'japanese_name': '葵つかさ'}]})
        self.assertEqual(provider.amane.call_args.kwargs['route'], ('makers',))
        self.assertEqual([call.args[1] for call in provider.query.call_args_list], ['javdb'])
        provider.community.assert_not_called()
        title = next(row for row in rows if row['field'] == 'title')
        self.assertEqual([candidate['source'] for candidate in json.loads(title['candidates_json'])], ['makers'])

    @windows_ledger_roots
    def test_a_maker_site_without_tags_leaves_them_to_r18dev_but_not_to_the_indexes(self):
        """FALENO 官网不给类别：继续请求 r18.dev 与 JavDB。"""
        provider, rows = self._collect_with_maker('FSDSS-437', 'faleno', {
            'title': '標題', 'maker': 'FALENO', 'release_date': '2022-07-07',
            'actresses': [{'japanese_name': '女優'}]},
            r18dev={'id': 'FSDSS-437', 'genres': ['巨乳']})
        self.assertEqual(provider.amane.call_args.kwargs['route'], ('faleno',))
        self.assertEqual([call.args[1] for call in provider.query.call_args_list], ['r18dev', 'javdb'])
        provider.community.assert_not_called()
        tags = next(row for row in rows if row['field'] == 'tags')
        self.assertEqual({candidate['source'] for candidate in json.loads(tags['candidates_json'])}, {'r18dev'})

    def test_the_collector_carries_the_cookies_saved_in_scraping_settings(self):
        """采集设置里贴的 JavBus Cookie 要真的跟着采集走。

        凭据根多给一层 `follow` 不会报错，只会让每个来源都读成「没贴过 Cookie」，
        表现是 JavBus 一直回年龄确认页。
        """
        from peach import scraping_access
        from peach.library_processing import _RemoteSession
        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        scraping_access.save(config.directory('secrets'), 'javbus', {'cookie': 'existmag=all; age=verified'})
        session = _RemoteSession(config, None, None, retrying=False)
        root = session.provider().transport.inner.root
        self.assertTrue(list(scraping_access.cookie_jar(scraping_access.values_for(root, 'javbus'), 'javbus')))

    @windows_ledger_roots
    def test_a_candidate_repeating_the_current_value_is_not_a_question(self):
        """连本地 NFO 也一样：值和账本里那个字一模一样时没有什么可判断的。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-358.mp4').write_bytes(b'video')
        (media / 'ABW-358.nfo').write_text('<movie><title>涼森れむ流</title><sorttitle>ABW-358</sorttitle>'
            '<studio>Prestige</studio></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'ABW-358'}
        factory = Mock(return_value=provider)
        candidates = self.root / 'generated/library-metadata-field-candidates.csv'
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        self.assertIn('title', {row['field'] for row in read_rows(candidates)})
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE asset SET catalog_title=? WHERE code='ABW-358'", ('涼森れむ流',))
        candidates.unlink()
        process_library(config, db, self.root / 'generated', self.root / 'covers', provider_factory=factory)
        from peach.web_contract import WebContract
        from peach.web_review import q_review
        queue = q_review(WebContract(db, candidate_root=candidates.parent))['sections']['metadata_fields']
        self.assertNotIn('title', {row['field'] for row in queue})

    def test_r18_metadata_takes_japanese_title_series_and_names(self):
        from peach.library_processing import LibraryMetadataProvider
        detail = {'content_id': '118abw358', 'title': 'Remu Style', 'maker': {'name': 'Prestige'},
                  'series': {'name': 'HOW TO SEX'}, 'actresses': [{'name': 'Remu Suzumori'}]}
        combined = {'content_id': '118abw358', 'title_ja': '涼森れむ流', 'series_name_ja': '保健室の先生',
                    'label_name_ja': 'ABSOLUTELY WONDERFUL', 'maker_name_ja': 'プレステージ',
                    'actresses': [{'id': 1051912, 'image_url': 'suzumori_remu.jpg',
                                   'name_kanji': '涼森れむ', 'name_kana': 'すずもりれむ',
                                   'name_romaji': 'Remu Suzumori'}],
                    'directors': [{'name_kanji': 'チャーリー中田'}]}
        pages = lambda transport, url, **kwargs: json.dumps(combined if 'combined=' in url else detail)
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages) as fetch:
            payload = provider.query('ABW-358')
        self.assertIn('combined=118abw358', fetch.call_args_list[1].args[1])
        fields = _fields(payload)
        self.assertEqual(fields['title']['value'], '涼森れむ流')
        self.assertEqual(fields['series']['value'], '保健室の先生')
        self.assertEqual(fields['performers']['display_value'], '涼森れむ')
        self.assertEqual(fields['performers']['value'][0]['external_id'], '1051912')
        self.assertEqual(fields['performers']['value'][0]['aliases'],
                         ['すずもりれむ', 'Remu Suzumori'])
        self.assertEqual(fields['performers']['value'][0]['thumb_url'],
                         'https://pics.dmm.co.jp/mono/actjpgs/suzumori_remu.jpg')
        # 账本厂牌实体用品牌名，日文写法会另起一个实体。
        self.assertEqual(fields['studio']['value'], 'Prestige')

    def test_r18_genres_are_taken_in_japanese_not_in_r18s_english(self):
        """英文是 r18 在 DMM 那套词上再译一层，取日文原词才不丢信息。

        丢的是词根：`その他フェチ` 一眼看得出是「フェチ」那一格的兜底，从
        `Other Fetishes` 反推不回去。英文写法要另外逐条登记才追得平。
        """
        from peach.library_processing import LibraryMetadataProvider
        detail = {'content_id': '118miad573', 'title': 'x',
                  'categories': [{'name': 'Variety'}, {'name': 'Other Fetishes'},
                                 {'name': 'Slender'}]}
        combined = {'content_id': '118miad573',
                    'categories': [{'name_en': 'Variety', 'name_ja': '企画'},
                                   {'name_en': 'Other Fetishes', 'name_ja': 'その他フェチ'},
                                   {'name_en': 'Slender', 'name_ja': 'スレンダー'}]}
        pages = lambda transport, url, **kwargs: json.dumps(combined if 'combined=' in url else detail)
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            payload = provider.query('MIAD-573')
        self.assertEqual(payload['genres'], ['企画', 'その他フェチ', 'スレンダー'])
        tags, unmapped = map_genres(payload['genres'])
        self.assertEqual(tags, ['苗条'])
        self.assertEqual(unmapped, [], '`企画` 是发行企划、`その他フェチ` 是兜底格，都按非内容排除')

    def test_without_the_japanese_page_r18_gives_no_english_title_or_romaji_cast(self):
        from peach.jav_cover_fetch import Unavailable
        from peach.library_processing import LibraryMetadataProvider
        detail = {'content_id': '118abw358', 'title': 'Remu Style', 'actresses': [{'name': 'Remu Suzumori'}],
                  'categories': [{'name': 'Slender'}]}
        def pages(transport, url, **kwargs):
            if 'combined=' in url:
                raise Unavailable(*relayed('HTTP 503'))
            return json.dumps(detail)
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            payload = provider.query('ABW-358')
        fields = _fields(payload)
        self.assertNotIn('title', fields, '英文页的标题是 r18 的译文，留空让来源链去问下一家')
        self.assertNotIn('performers', fields, '罗马字演员会建出罗马字的女优实体')
        self.assertEqual(payload['genres'], ['Slender'], '日文页没取到时，genre 仍然能投影')
        self.assertNotIn('translations', payload)

    def test_fc2cmadb_asks_a_second_time_for_the_women_that_page_holds_back(self):
        """女优是那一页的延迟 prop：第一跳拿到的 HTML 里一个人也没有。"""
        from peach.library_processing import LibraryMetadataProvider
        asked = []
        def pages(transport, url, **kwargs):
            asked.append((url, kwargs.get('extra_headers') or {}))
            if 'fc2cmadb.com' not in url:
                raise NotFound(*relayed('HTTP 404'))
            if kwargs.get('extra_headers'):
                return json.dumps({'props': {'actresses': [{'name': '野々宮すず'}]}}).encode()
            return _mirror_page()
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3189161', route=('fc2', 'fc2cmadb'))
        self.assertEqual(found, [('fc2cmadb', found[0][1])])
        self.assertEqual(found[0][1]['actresses'], [{'japanese_name': '野々宮すず'}])
        second = [headers for url, headers in asked if headers]
        self.assertEqual([headers['X-Inertia-Partial-Data'] for headers in second], ['actresses'])
        self.assertEqual(_fields(found[0][1])['performers']['display_value'], '野々宮すず',
                         '点名问来的女优进演员候选')

    def test_a_silent_second_ask_costs_the_women_and_nothing_else(self):
        """那一跳撞上限流是常事，其余字段是站上最全的一份，不跟着一起丢。"""
        from peach.jav_cover_fetch import Unavailable
        from peach.library_processing import LibraryMetadataProvider
        def pages(transport, url, **kwargs):
            if 'fc2cmadb.com' not in url:
                raise NotFound(*relayed('HTTP 404'))
            if kwargs.get('extra_headers'):
                raise Unavailable(*relayed('HTTP 429'))
            return _mirror_page()
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3189161', route=('fc2', 'fc2cmadb'))
        self.assertEqual(found[0][1]['actresses'], [])
        self.assertEqual(found[0][1]['title'], '【無】コスプレシリーズ')

    def _fc2_provider(self, asked, *, image='https://storage92000.contents.fc2.com/file/1.jpg'):
        """三档都摆好的 FC2 链：官方页已空，镜像在，JavArchive 上另有一张转存封面。"""
        from peach.library_processing import LibraryMetadataProvider
        def pages(transport, url, **kwargs):
            if 'fc2cmadb.com' in url:
                if kwargs.get('extra_headers'):
                    # 女优那一栏点名再问一次，问的还是这一页，不算又问了一档。
                    return json.dumps({'props': {'actresses': []}}).encode()
                asked.append(url)
                return _mirror_page(image=image, video=3232110)
            asked.append(url)
            if 'javarchive.com' in url:
                return _archive_pages(url)
            raise NotFound(*relayed('HTTP 404'))
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        return provider, pages

    def test_the_metadata_step_stops_at_the_source_that_answers(self):
        """标量字段够了就不必再问一档：那一趟只多一批标签，一份流量却是实打实的。"""
        asked = []
        provider, pages = self._fc2_provider(asked)
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3232110')
        self.assertEqual([source for source, _ in found], ['fc2cmadb'])
        self.assertFalse([url for url in asked if 'javarchive.com' in url])

    def _live_fc2_provider(self, asked, *, mirror=True):
        """官方商品页还在：它答上了标题、卖家和发行日，却没有演员栏。"""
        from peach.library_processing import LibraryMetadataProvider
        product = {'@type': 'Product', '@id': 'article:3232110', 'sku': '3232110', 'name': '在售的那一部',
                   'image': {'url': 'https://storage92000.contents.fc2.com/file/1.jpg'},
                   'brand': {'url': 'https://adult.contents.fc2.com/users/rina_vlog/'}}
        shop = (f'<script type="application/ld+json">{json.dumps(product, ensure_ascii=False)}</script>'
                '<div class="items_article_headerInfo"><h3>在售的那一部</h3>'
                '<a href="https://adult.contents.fc2.com/users/rina_vlog/">梨奈</a></div>'
                '<div class="items_article_Releasedate"><p>販売日 : 2022/04/28</p></div>')
        def pages(transport, url, **kwargs):
            if 'fc2cmadb.com' in url:
                if not mirror:
                    asked.append(url)
                    raise NotFound(*relayed('HTTP 404'))
                if kwargs.get('extra_headers'):
                    return json.dumps({'props': {'actresses': [{'name': '梨奈'}]}}).encode()
                asked.append(url)
                return _mirror_page(video=3232110)
            asked.append(url)
            if 'javarchive.com' in url:
                return _archive_pages(url)
            return shop.encode()
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        return provider, pages

    def test_a_live_product_without_women_still_asks_the_mirror_for_them(self):
        """发行方商品页没有演员栏，镜像站那一栏是 FC2 链上唯一对得上人的地方。"""
        asked = []
        provider, pages = self._live_fc2_provider(asked)
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3232110', required=('title', 'performers'))
        self.assertEqual([source for source, _ in found], ['fc2', 'fc2cmadb'])
        self.assertEqual(found[1][1]['actresses'], [{'japanese_name': '梨奈'}])
        self.assertFalse([url for url in asked if 'javarchive.com' in url], 'JavArchive 不给演员，不为演员去问它')

    def test_the_database_is_asked_for_the_women_the_mirror_does_not_name_and_javten_is_not(self):
        """镜像那一栏空着时接着问 FC2PPV-DB，它也有女优栏；JAVten 不给演员，不为演员去问它。"""
        from peach.library_processing import LibraryMetadataProvider
        asked = []
        database = ('<html><body><main><h1>FC2-PPV-3232110 在售的那一部</h1>'
                    '<div><div><p>出演女優</p></div><div><a href="/ja/actresses/x"><span><img alt="梨奈"></span>'
                    '<span>梨奈</span></a></div></div></main></body></html>')

        def pages(transport, url, **kwargs):
            asked.append(url)
            if 'fc2cmadb.com' in url:
                if kwargs.get('extra_headers'):
                    return json.dumps({'props': {'actresses': []}}).encode()
                return _mirror_page(video=3232110)
            if 'fc2ppv-db.com' in url:
                return database.encode()
            raise NotFound(*relayed('HTTP 404'))

        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3232110', required=('title', 'performers'))
        self.assertEqual([source for source, _ in found], ['fc2cmadb', 'fc2ppvdb'])
        self.assertEqual(found[1][1]['actresses'], [{'japanese_name': '梨奈'}])
        self.assertFalse([url for url in asked if 'javten.com' in url or 'javarchive.com' in url])

    def test_a_row_that_already_has_its_cast_stops_at_the_product_page(self):
        asked = []
        provider, pages = self._live_fc2_provider(asked)
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3232110', required=('title',))
        self.assertEqual([source for source, _ in found], ['fc2'])
        self.assertFalse([url for url in asked if 'fc2cmadb.com' in url])

    def test_a_cached_product_page_counts_as_answered(self):
        """缓存里已有官方那页：只为演员去问镜像，镜像也没有就交空，不把整档记成「没有」。"""
        known = [{'id': 'FC2-PPV-3232110', 'title': '在售的那一部', 'actresses': []}]
        for mirror, sources in ((True, ['fc2cmadb']), (False, [])):
            asked = []
            provider, pages = self._live_fc2_provider(asked, mirror=mirror)
            with self.subTest(mirror=mirror), patch('peach.jav_cover_fetch._fetch', side_effect=pages):
                found = provider.fc2('FC2-PPV-3232110', required=('performers',),
                                     route=('fc2cmadb', 'javarchive'), known=known)
                self.assertEqual([source for source, _ in found], sources)
                self.assertFalse([url for url in asked if 'fc2cmadb.com' not in url], '官方页与 JavArchive 都不再问')

    def test_a_cached_answer_skips_non_cast_sources_and_reaches_the_mirror(self):
        from peach import metadata_routes
        known = [{'id': 'FC2-PPV-3232110', 'title': '缓存标题', 'actresses': []}]
        asked = []
        provider, pages = self._live_fc2_provider(asked)
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3232110', required=('performers',),
                                 route=metadata_routes.FC2_STAGE, known=known)
        self.assertEqual([source for source, _ in found], ['fc2cmadb'])
        self.assertTrue(asked)
        self.assertTrue(all('fc2cmadb.com' in url for url in asked))

    def test_the_cover_step_asks_the_rest_of_the_chain_for_more_image_sources(self):
        """答上的那一档给的地址下不下得来图，这一层判不出来，所以图源要凑齐再挑。"""
        asked = []
        provider, pages = self._fc2_provider(asked)
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            provider.fc2('FC2-PPV-3232110')
            found = provider.fc2('FC2-PPV-3232110', covers=True)
        self.assertEqual([source for source, _ in found], ['fc2cmadb', 'javarchive'])
        self.assertEqual(found[1][1]['cover_url'], _ARCHIVE_COVER)
        self.assertEqual([url for url in asked if 'fc2cmadb.com' in url and 'articles' in url].count(
            'https://fc2cmadb.com/articles/3232110'), 1, '资料那步问过的档不再问第二遍')

    def test_the_mirrors_placeholder_leaves_the_cover_to_the_next_source(self):
        """镜像站标着没有商品图时，它那一栏挂的是占位件，不是这部片的封面。"""
        asked = []
        provider, pages = self._fc2_provider(asked, image='/storage/images/article/no-image.jpg')
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            found = provider.fc2('FC2-PPV-3232110', covers=True)
        self.assertEqual(found[0][1]['cover_url'], '')
        self.assertEqual(found[0][1]['title'], '【無】コスプレシリーズ', '资料照旧带着走')
        self.assertEqual(found[1][1]['cover_url'], _ARCHIVE_COVER)

    def test_every_image_slot_on_the_page_becomes_a_candidate(self):
        """一页上收了几个图位就交几个：排头那张失效时，另一张还得有人量过。"""
        asked = []
        provider, pages = self._fc2_provider(asked)
        with patch('peach.jav_cover_fetch._fetch', side_effect=pages):
            candidates = provider._official_candidates('FC2-PPV-3232110')
        self.assertEqual([candidate.url for candidate in candidates],
                         ['https://storage92000.contents.fc2.com/file/1.jpg',
                          _ARCHIVE_COVER, _ARCHIVE_COVER_SECOND])

    def test_javdb_keeps_its_own_host_interval_on_both_of_its_hosts(self):
        """这一档的节奏由用户定，改动要连图床一起改：页面与图分别落在两个主机上。"""
        from peach.library_processing import SOURCE_INTERVALS
        self.assertEqual(SOURCE_INTERVALS, {'javdb.com': 3.0, 'jdbstatic.com': 3.0})

    def test_every_provider_waits_on_one_shared_host_interval(self):
        """想要作品资料采集、新作资料采集与资料处理各起一个 provider；同时跑时问 javdb 也要排同一条队。"""
        from peach.library_processing import SOURCE_LIMITER, LibraryMetadataProvider
        from peach.web_feeds import _transport
        with tempfile.TemporaryDirectory() as root:
            first, second = LibraryMetadataProvider(root), LibraryMetadataProvider(root)
            feed = _transport(SimpleNamespace(follow_secrets_root=Path(root)))
        self.assertIs(first.transport.limiter, SOURCE_LIMITER)
        self.assertIs(second.transport.limiter, SOURCE_LIMITER)
        self.assertIs(feed.limiter, SOURCE_LIMITER)

    def test_community_sources_are_asked_once_per_code_and_say_why_they_failed(self):
        """资料和封面两步都要社区来源的结果，javdb 的配额经不起同一部片问两遍。"""
        from peach.jav_cover_fetch import NotFound, Unavailable
        from peach.library_processing import LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        avbase = Mock(side_effect=NotFound('errors.avbase.notFound'))
        javdb = Mock(return_value={'id': 'ORETD-615'})
        asks = {'avbase': avbase, 'javdb': javdb}
        provider.site = lambda source, code, deadline=None: asks[source](provider.transport, code, deadline=deadline)
        with patch('peach.community_catalog.COMMUNITY_SOURCES', ('avbase', 'javdb')):
            self.assertEqual(provider.community('ORETD-615'), [('javdb', {'id': 'ORETD-615'})])
            provider.community('ORETD-615')
            javdb.side_effect = TimeoutError()
            with self.assertRaisesRegex(Unavailable, r'^javdb：处理出错（TimeoutError）$'):
                provider.community('ORETD-616')
            with self.assertRaisesRegex(Unavailable, 'javdb：'):
                provider.community('ORETD-616')
            javdb.side_effect = Unavailable('errors.javdb.loginRequired')
            with self.assertRaisesRegex(Unavailable, '^javdb 要求登录$'):
                provider.community('ORETD-617')
            javdb.side_effect = NotFound('errors.javdb.notFound')
            with self.assertRaises(NotFound):
                provider.community('ORETD-618')
        self.assertEqual(javdb.call_count, 4)

    def test_a_small_official_cover_stays_unless_a_bigger_one_is_confirmed_by_another_origin(self):
        """小封面比没有封面强；社区来源的大图要另一个图源对得上才换上（ADR-0030）。"""
        from peach.jav_cover_fetch import Candidate, NotFound, Unavailable
        from peach.library_processing import LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        provider.community = Mock(return_value=[('javdb', {'cover_urls': ['https://c0.jdbstatic.com/covers/x.jpg']})])
        small = (Candidate('image.mgstage.com', 'https://image.mgstage.com/pf_o1.jpg'), (300, 200), b'small')
        large = (Candidate('img.javbus.com', 'https://img.javbus.com/covers/x.jpg'), (1200, 800), b'large',
                 ('javdb', 'mgstage'))
        covers = self.root / 'covers'
        with patch('peach.jav_cover_fetch.best_cover', return_value=small) as official, \
                patch('peach.community_catalog.verified_cover', return_value=large) as verified:
            self.assertTrue(provider.cover('ORETD-615', covers))
        self.assertEqual(official.call_args.kwargs['minimum_width'], 240)
        self.assertEqual(verified.call_args.kwargs['reference'], small)
        self.assertEqual((covers / 'ORETD-615.jpg').read_bytes(), b'large')
        evidence = json.loads((covers / 'ORETD-615.scraping.json').read_text(encoding='utf-8'))
        self.assertEqual((evidence['width'], evidence['verified_by']), (1200, ['javdb', 'mgstage']))

        with patch('peach.jav_cover_fetch.best_cover', return_value=small), \
                patch('peach.community_catalog.verified_cover', side_effect=Unavailable('errors.communityCatalog.mismatch', {'origins': 'javdb、mgstage'})):
            self.assertTrue(provider.cover('ORETD-616', covers))
        self.assertEqual((covers / 'ORETD-616.jpg').read_bytes(), b'small')

        lone = (Candidate('img.javbus.com', 'https://img.javbus.com/covers/y.jpg'), (800, 538), b'lone', ())
        with patch('peach.jav_cover_fetch.best_cover', side_effect=NotFound('errors.javCoverFetch.noCandidates')), \
                patch('peach.community_catalog.verified_cover', return_value=lone):
            self.assertTrue(provider.cover('IPX-060', covers))
        evidence = json.loads((covers / 'IPX-060.scraping.json').read_text(encoding='utf-8'))
        self.assertEqual(((covers / 'IPX-060.jpg').read_bytes(), evidence['verified_by']), (b'lone', []),
                         '只有一个图源的封面照样装上，verified_by 为空即未经印证')

        with patch('peach.jav_cover_fetch.best_cover', side_effect=Unavailable('errors.javCoverFetch.officialTooSmall')), \
                patch('peach.community_catalog.verified_cover', side_effect=Unavailable('errors.communityCatalog.downloadFailed')), \
                self.assertRaisesRegex(Unavailable, '^官方封面只有缩略图或占位图；社区来源的封面下载失败$'):
            provider.cover('ORETD-617', covers)
        provider.community.side_effect = NotFound('errors.libraryProcessing.communitySaidNo')
        with patch('peach.jav_cover_fetch.best_cover', side_effect=NotFound('errors.javCoverFetch.noCandidates')), \
                self.assertRaises(NotFound):
            provider.cover('ORETD-618', covers)

    def test_catalog_connection_failure_preserves_installed_cover_and_provenance(self):
        from peach import jav_cover_fetch
        from peach.library_processing import LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock(return_value=Mock(status=404, body=b''))
        candidate = jav_cover_fetch.candidate_for('https://official.example/missing.jpg')
        provider._official_candidates = Mock(return_value=(candidate,))
        provider.community = Mock(side_effect=NotFound('errors.libraryProcessing.communitySaidNo'))
        covers = self.root / 'covers'
        covers.mkdir()
        target = covers / 'SSIS-057.jpg'
        buffer = io.BytesIO()
        Image.new('RGB', (800, 540), 'gray').save(buffer, format='JPEG')
        target.write_bytes(buffer.getvalue())
        provenance = target.with_suffix('.scraping.json')
        saved = json.dumps({'source_url': 'https://official.example/installed.jpg', 'checked_at': 1})
        provenance.write_text(saved, encoding='utf-8')
        with patch.object(jav_cover_fetch, 'dmm_evidence', side_effect=jav_cover_fetch.httpx.ConnectError('TLS EOF')), \
                patch.object(jav_cover_fetch, 'r18_evidence', return_value=jav_cover_fetch.MetadataEvidence()):
            with self.assertRaises(jav_cover_fetch.Unavailable) as caught:
                provider.cover('SSIS-057', covers)
        self.assertNotIsInstance(caught.exception, NotFound)
        provider.community.assert_called_once()
        self.assertEqual(target.read_bytes(), buffer.getvalue())
        self.assertEqual(provenance.read_text(encoding='utf-8'), saved)

    def test_a_thumbnail_on_disk_is_asked_again_and_only_a_wider_cover_replaces_it(self):
        """缩略图不算有了封面：发行方那里常常还留着原图，问来的更宽才换。"""
        from peach.jav_cover_fetch import Candidate
        from peach.library_processing import CoverKept, LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        provider._official_candidates = Mock(return_value=())
        covers = self.root / 'covers'
        covers.mkdir()

        def picture(path, size):
            buffer = io.BytesIO()
            Image.new('RGB', size, 'gray').save(buffer, format='JPEG')
            path.write_bytes(buffer.getvalue())

        picture(covers / 'FC2-PPV-1.jpg', (800, 450))
        with patch('peach.jav_cover_fetch.best_cover') as official:
            self.assertFalse(provider.cover('FC2-PPV-1', covers))
        official.assert_not_called()

        picture(covers / 'FC2-PPV-2.jpg', (276, 154))
        big = (Candidate('storage.contents.fc2.com', 'https://storage.contents.fc2.com/2.jpg'),
               (1180, 2100), b'big')
        with patch('peach.jav_cover_fetch.best_cover', return_value=big):
            self.assertTrue(provider.cover('FC2-PPV-2', covers))
        self.assertEqual((covers / 'FC2-PPV-2.jpg').read_bytes(), b'big')

        picture(covers / 'FC2-PPV-3.jpg', (276, 154))
        before = (covers / 'FC2-PPV-3.jpg').read_bytes()
        # 同一张缩略图转存到别处常差一行像素：面积大一点不算更清楚。
        same = (Candidate('storage.contents.fc2.com', 'https://storage.contents.fc2.com/3.jpg'),
                (276, 155), b'same')
        provider.community = Mock(side_effect=NotFound('errors.libraryProcessing.communitySaidNo'))
        with patch('peach.jav_cover_fetch.best_cover', return_value=same), \
                self.assertRaises(CoverKept):
            provider.cover('FC2-PPV-3', covers)
        self.assertEqual((covers / 'FC2-PPV-3.jpg').read_bytes(), before)

        # 官方这一趟没问成时，镜像给的缩略图不能让这部片一周都不再问。
        from peach.jav_cover_fetch import Unavailable
        mirror = (Candidate('img.javstore.net', 'https://img.javstore.net/3.jpg'), (276, 155), b'mirror')
        provider.community = Mock(return_value=[])
        with patch('peach.jav_cover_fetch.best_cover', side_effect=Unavailable('errors.javCoverFetch.coolingDown')), \
                patch('peach.community_catalog.verified_cover', return_value=(*mirror, ())), \
                self.assertRaises(Unavailable) as raised:
            provider.cover('FC2-PPV-3', covers)
        self.assertNotIsInstance(raised.exception, CoverKept)
        self.assertEqual((covers / 'FC2-PPV-3.jpg').read_bytes(), before)

        # 官方图全回 404（卖家删了图）是确定答复：镜像那张不比本机宽，就是保留，一周不再问。
        with patch('peach.jav_cover_fetch.best_cover', side_effect=NotFound('errors.javCoverFetch.officialNoImage')), \
                patch('peach.community_catalog.verified_cover', return_value=(*mirror, ())), \
                self.assertRaises(CoverKept):
            provider.cover('FC2-PPV-3', covers)
        self.assertEqual((covers / 'FC2-PPV-3.jpg').read_bytes(), before)

    def test_an_upgrade_attempt_blocked_by_an_official_source_keeps_a_usable_cover_without_retrying(self):
        """本机已有一张能用的封面（800×539），这一趟只是想换更大的：官方那一档被挡（CloudFront 403，来源层
        已让它冷却），别处给的又不比本机大，就按「没换到更大的」收，一周内不为升级重问整条链；原因留给诊断（#144）。
        连接抖动这类说不准的失败照旧下趟再问，见上一条用例。"""
        from peach.jav_cover_fetch import Candidate
        from peach.library_processing import CoverKept, LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        provider._official_candidates = Mock(return_value=())
        provider.community = Mock(return_value=[])
        provider.community_problems = Mock(return_value=[])
        covers = self.root / 'covers'
        covers.mkdir()
        buffer = io.BytesIO()
        Image.new('RGB', (800, 539), 'gray').save(buffer, format='JPEG')
        (covers / 'ABF-002.jpg').write_bytes(buffer.getvalue())
        (covers / 'ABF-002.scraping.json').write_text(json.dumps(
            {'source_url': 'https://pics.dmm.co.jp/mono/movie/adult/118abf002/118abf002pl.jpg'}), encoding='utf-8')
        same = (Candidate('pics.dmm.co.jp', 'https://pics.dmm.co.jp/x.jpg'), (800, 539), b'same')
        from peach.scraping_access import SourcePaused
        blocked = SourcePaused('errors.javCoverFetch.coolingDown')
        for verified in ((*same, ('javdb',)), NotFound('errors.libraryProcessing.communitySaidNo')):
            with self.subTest(community=type(verified).__name__),                     patch('peach.jav_cover_fetch.best_cover', side_effect=blocked),                     patch('peach.community_catalog.verified_cover',
                          **({'side_effect': verified} if isinstance(verified, Exception) else {'return_value': verified})),                     self.assertRaises(CoverKept):
                provider.cover('ABF-002', covers)
            self.assertEqual(len(provider.cover_problems), 1, '被挡的那一处原因留着')
        with Image.open(covers / 'ABF-002.jpg') as kept:
            self.assertEqual(kept.size, (800, 539))

    def test_an_unfinished_official_catalog_keeps_a_corroborated_cover(self):
        from peach.jav_cover_fetch import CATALOG_UNFINISHED_CODE, Unavailable
        from peach.library_processing import CoverKept, LibraryMetadataProvider

        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        provider._official_candidates = Mock(return_value=())
        provider.community = Mock(return_value=[])
        provider.community_problems = Mock(return_value=[])
        covers = self.root / 'covers'
        covers.mkdir()
        cover = covers / 'ABF-002.jpg'
        evidence = cover.with_suffix('.scraping.json')
        Image.new('RGB', (1121, 758), 'gray').save(cover)
        original = cover.read_bytes()
        source_url = 'https://pics.dmm.co.jp/mono/movie/adult/118abf002/118abf002pl.jpg'
        with patch('peach.jav_cover_fetch.best_cover', side_effect=Unavailable(CATALOG_UNFINISHED_CODE)) as official, \
                patch('peach.community_catalog.verified_cover',
                      side_effect=NotFound('errors.libraryProcessing.communitySaidNo')):
            evidence.write_text(json.dumps({'source_url': source_url, 'verified_by': ['dmm', 'javdb']}), encoding='utf-8')
            with self.assertRaises(CoverKept):
                provider.cover('ABF-002', covers)
            self.assertEqual(cover.read_bytes(), original)

            official.side_effect = Unavailable(*relayed('timeout'))
            with self.assertRaises(Unavailable):
                provider.cover('ABF-002', covers)

            official.side_effect = Unavailable(CATALOG_UNFINISHED_CODE)
            evidence.write_text(json.dumps({'source_url': source_url, 'verified_by': ['dmm', 'dmm']}), encoding='utf-8')
            with self.assertRaises(Unavailable):
                provider.cover('ABF-002', covers)

            cover.unlink()
            evidence.write_text(json.dumps({'source_url': source_url, 'verified_by': ['dmm', 'javdb']}), encoding='utf-8')
            with self.assertRaises(Unavailable):
                provider.cover('ABF-002', covers)

    def test_a_verified_cover_replaces_a_wider_unverified_picture_of_something_else(self):
        """官方那一档按尺寸挑中的是正片截图：同页竖版商品图经 javdb 印证后，窄一点也换上。

        FC2 官方存储上那张是卖家自己传的商品图，没印证也不当错图换；已经印证过的也不换。
        """
        from peach.jav_cover_fetch import Candidate
        from peach.library_processing import CoverKept, LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        portrait_url = 'https://img.javstore.net/images/FC2PPV-1PS.jpg'
        siblings = (Candidate('img.javstore.net', portrait_url),)
        provider._official_candidates = Mock(return_value=siblings)
        provider.community = Mock(return_value=[('javdb', {'cover_urls': ['https://c0.jdbstatic.com/covers/x.jpg']})])
        covers = self.root / 'covers'
        covers.mkdir()

        def gradient(size, rising):
            image = Image.new('L', size)
            image.putdata([int(255 * (x if rising else size[0] - 1 - x) / (size[0] - 1))
                           for x in range(size[0])] * size[1])
            buffer = io.BytesIO()
            image.convert('RGB').save(buffer, format='JPEG')
            return buffer.getvalue()

        screenshot = (Candidate('img.javstore.net', 'https://img.javstore.net/images/FC2PPV-1.jpg'),
                      (605, 364), gradient((605, 364), True))
        portrait = (siblings[0], (510, 616), gradient((510, 616), False), ('img.javstore.net', 'javdb'))

        def kept(code, **evidence):
            (covers / f'{code}.jpg').write_bytes(screenshot[2])
            (covers / f'{code}.scraping.json').write_text(json.dumps(
                {'source_url': screenshot[0].url, 'verified_by': [], **evidence}), encoding='utf-8')

        kept('FC2-PPV-1')
        with patch('peach.jav_cover_fetch.best_cover', return_value=screenshot), \
                patch('peach.community_catalog.verified_cover', return_value=portrait) as verified:
            self.assertTrue(provider.cover('FC2-PPV-1', covers))
        self.assertEqual(verified.call_args.kwargs['siblings'], siblings)
        self.assertEqual((covers / 'FC2-PPV-1.jpg').read_bytes(), portrait[2])
        evidence = json.loads((covers / 'FC2-PPV-1.scraping.json').read_text(encoding='utf-8'))
        self.assertEqual((evidence['width'], evidence['verified_by']), (510, ['img.javstore.net', 'javdb']))

        kept('FC2-PPV-2', source_url='https://storage71000.contents.fc2.com/file/1.jpg')
        kept('FC2-PPV-3', verified_by=['dmm', 'javdb'])
        for code in ('FC2-PPV-2', 'FC2-PPV-3'):
            with patch('peach.jav_cover_fetch.best_cover', return_value=screenshot), \
                    patch('peach.community_catalog.verified_cover', return_value=portrait), \
                    self.assertRaises(CoverKept):
                provider.cover(code, covers)
            self.assertEqual((covers / f'{code}.jpg').read_bytes(), screenshot[2])

    @windows_ledger_roots
    def test_codes_r18_does_not_know_are_collected_from_the_community_sources(self):
        """r18.dev 没有的番号问 AVBase 与 javdb，两家各留一条候选；免不免复核由落库那道闸按几家一致判。"""
        from peach.jav_cover_fetch import NotFound
        media = self.root / 'media'
        media.mkdir()
        (media / 'ORETD-615.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = Mock()
        provider.amane.side_effect = NotFound('errors.libraryProcessing.amaneSitesSaidNo')
        provider.query.side_effect = NotFound(*relayed('HTTP 404'))
        provider.community.return_value = [
            ('avbase', {'id': 'ORETD-615', 'title': 'たまき', 'release_date': '2024-01-05',
                        'source_url': 'https://www.avbase.net/works/orenoshirouto:ORETD-615'}),
            ('javdb', {'id': 'ORETD-615', 'title': 'たまき', 'release_date': '2024-01-04',
                       'source_url': 'https://javdb.com/v/abc'})]
        provider.cover.return_value = False
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider))
        self.assertEqual((result['status'], result['issue_count']), ('complete', 0))
        rows = {row['field']: row for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        title = json.loads(rows['title']['candidates_json'])
        self.assertEqual(sorted((c['source'], c['provider'], c['source_kind'], c['official'], c['provider_id'])
                                for c in title),
                         [('avbase', 'avbase-search', 'community', False, 'ORETD-615'),
                          ('javdb', 'javdb-api', 'community', False, 'ORETD-615')])
        self.assertEqual(rows['title']['source_profile'], 'library')
        self.assertEqual(len(json.loads(rows['release_date']['candidates_json'])), 2)

    @windows_ledger_roots
    def test_korean_mib_codes_ask_no_jav_source_for_metadata_or_cover(self):
        """`HA-101` 是 MIB 的编号，也是一部日本片的番号：问了就取回那部日本片。"""
        media = self.root / 'media'
        media.mkdir()
        for name in ('HA-101.mp4', 'ABW-001.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'maker': 'Studio', 'id': 'ABW-001', 'source_url': ''}
        provider.cover.return_value = False
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider))
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['identified'], 2)
        # r18.dev 只答了厂牌，链接着问 DMM 兜底；两问都只为 ABW-001 发。
        self.assertEqual([item.args[:2] for item in provider.query.call_args_list],
                         [('ABW-001', 'r18dev'), ('ABW-001', 'dmm')])
        self.assertEqual([item.args[0] for item in provider.cover.call_args_list], ['ABW-001'])

    @windows_ledger_roots
    def test_codes_of_other_systems_ask_nobody_and_misread_ones_ask_only_the_indexes(self):
        """国产的 `兔子先生TZ-105` 形状和有码一样，按有码链问是每一家都白问一遍、封面还可能取回同号日本片。

        文件名被读错了号的（`UWFr85dczsVeysGg` 读成 `UWFR-085`）只问综合索引一遍。
        """
        media = self.root / 'media'
        (media / '兔子先生TZ-105').mkdir(parents=True)
        (media / '兔子先生TZ-105' / '兔子先生TZ-105K杯.mp4').write_bytes(b'video')
        (media / 'UWFr85dczsVeysGg.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.cover.return_value = False
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='scan',
                        provider_factory=lambda: provider)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE asset SET code='TZ-105' WHERE name LIKE '%TZ-105%'")
            connection.execute("UPDATE asset SET code='UWFR-085' WHERE name LIKE 'UWF%'")
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='collect',
                        provider_factory=lambda: provider)
        provider.query.assert_not_called()
        provider.amane.assert_not_called()
        self.assertEqual([item.args[0] for item in provider.community.call_args_list], ['UWFR-085'])
        self.assertEqual([item.args[0] for item in provider.cover.call_args_list], ['UWFR-085'])

    @windows_ledger_roots
    def test_fc2_codes_ask_the_shop_itself_and_never_r18(self):
        """r18.dev 没有 FC2，问一次就是白等一次主机间隔；发行方自己那一页才有这批番号。"""
        media = self.root / 'media'
        media.mkdir()
        for name in ('FC2-PPV-1239052.mp4', 'ABW-001.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'maker': 'Studio', 'id': 'ABW-001', 'source_url': ''}
        provider.fc2.return_value = [('fc2', {
            'id': 'FC2-PPV-1239052', 'content_id': '1239052', 'maker': 'FC2-PPV',
            'title': 'みお(19)の動画', 'label': '大人仮面Z', 'genres': ['おっぱい'],
            'release_date': '2024-03-31', 'actresses': [],
            'source_url': 'https://adult.contents.fc2.com/article/1239052/'})]
        provider.cover.return_value = False
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider))
        self.assertEqual(result['status'], 'complete')
        self.assertEqual([item.args[:2] for item in provider.query.call_args_list],
                         [('ABW-001', 'r18dev'), ('ABW-001', 'dmm')])
        self.assertEqual([item.args[0] for item in provider.fc2.call_args_list], ['FC2-PPV-1239052'])
        self.assertEqual(sorted(item.args[0] for item in provider.cover.call_args_list),
                         ['ABW-001', 'FC2-PPV-1239052'])
        self.assertEqual(result['issue_count'], 0)
        rows = {(row['code'], row['field']): row
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        title = json.loads(rows[('FC2-PPV-1239052', 'title')]['candidates_json'])
        self.assertEqual([(c['source'], c['provider'], c['source_kind'], c['official']) for c in title],
                         [('fc2', 'fc2-article', 'official', True)])
        self.assertEqual(json.loads(rows[('FC2-PPV-1239052', 'studio')]['candidates_json'])[0]['value'],
                         'FC2-PPV')

    @windows_ledger_roots
    def test_a_dated_code_asks_1pondo_only_when_this_file_says_it_is_theirs(self):
        """一本道与カリビアンコム 的番号同形：问错那家，答回来的是同一天发行的另一部片。

        指不着一本道的那条落到综合索引，不问 r18.dev：无码番号在它上面没有
        （`peach.metadata_routes.ROUTES['uncensored']`）。
        """
        media = self.root / 'media'
        (media / '1pon').mkdir(parents=True)
        (media / 'Carib-040221-001-FHD').mkdir()
        (media / '1pon' / '112312_478-1pon-whole1_hd.mp4').write_bytes(b'video')
        (media / 'Carib-040221-001-FHD' / '040221-001-carib-1080p.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.one_pondo.return_value = [('1pondo', {
            'id': '112312_478', 'content_id': '112312_478', 'maker': '一本道',
            'title': '裸演奏 〜第5回演奏会・ホルン〜', 'series': '裸演奏',
            'release_date': '2012-11-23', 'genres': ['スレンダー'],
            'actresses': [{'japanese_name': '飯岡かなこ', 'name_romaji': 'Kanako Iioka'}],
            'source_url': 'https://www.1pondo.tv/movies/112312_478/'})]
        provider.community.side_effect = None
        provider.community.return_value = [('javdb', {
            'id': '040221-001', 'maker': 'カリビアンコム', 'title': '未熟な僕と年上の彼女',
            'release_date': '2021-04-02', 'actresses': [{'japanese_name': '倉本すみれ'}],
            'source_url': 'https://javdb.com/v/carib'})]
        provider.cover.return_value = False
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider))
        self.assertEqual(result['status'], 'complete')
        self.assertEqual([item.args[0] for item in provider.one_pondo.call_args_list], ['112312_478'])
        self.assertEqual([item.args[0] for item in provider.community.call_args_list], ['040221-001'])
        provider.query.assert_not_called()
        rows = {(row['code'], row['field']): row
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        performers = json.loads(rows[('112312_478', 'performers')]['candidates_json'])
        self.assertEqual([(c['source'], c['provider'], c['official']) for c in performers],
                         [('1pondo', '1pondo-json', True)])
        self.assertEqual(performers[0]['display_value'], '飯岡かなこ')
        self.assertEqual(result['issue_count'], 0)

    @windows_ledger_roots
    def test_files_without_a_code_are_registered_but_not_reported(self):
        """账本里两万多行创作者作品本来就没有番号，逐行报问题只会淹掉真正要处理的几十条。"""
        media = self.root / 'media'
        media.mkdir()
        (media / '某创作者的作品.mp4').write_bytes(b'video')
        from PIL import Image
        Image.new('RGB', (4, 6), 'teal').save(media / '某创作者的作品.png')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        factory = Mock()
        reports = []
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=factory, report=lambda state: reports.append(dict(state)))
        factory.assert_not_called()
        self.assertEqual((result['status'], result['issue_count'], result['checked']), ('complete', 0, 1))
        self.assertTrue((self.root / 'generated' / 'posters' / '1_4.jpg').is_file(), '本地海报照常登记')
        local = next(state for state in reports if state.get('current_action') == 'reading_local')
        self.assertEqual(local['stage'], '检查配套文件')
        self.assertEqual(local['eta_scope'], '整趟任务')
        prepared = next(state for state in reports if state.get('estimate_pending', {}).get('metadata') == 0)
        self.assertNotIn('local', prepared['estimate_pending'])

    @windows_ledger_roots
    def test_a_directory_name_sitting_in_the_code_column_counts_as_no_code(self):
        """`asset.code` 里的创作者自编号不是发行番号：问不到来源，也不该报成格式无效。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'DTW003-放课后.mp4').write_bytes(b'video')
        from PIL import Image
        Image.new('RGB', (4, 6), 'teal').save(media / 'DTW003-放课后.png')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.return_value = {'id': 'DTW003', 'maker': 'Studio', 'source_url': ''}
        provider.cover.return_value = False
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        stage='scan', provider_factory=lambda: provider)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE asset SET code='DTW003'")
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 stage='collect', provider_factory=lambda: provider)
        provider.query.assert_not_called()
        self.assertEqual((result['status'], result['issue_count'], result['checked']), ('complete', 0, 1))
        self.assertTrue((self.root / 'generated' / 'posters' / '1_4.jpg').is_file(), '本地海报照常登记')

    @windows_ledger_roots
    def test_a_tokyo_hot_code_written_with_the_site_name_is_asked_for(self):
        """账本里按目录名落的 `TOKYO-HOT-N0762` 是真番号，要按规范写法去问来源。

        Tokyo-Hot 的编号是无码那条链，问的是综合索引而不是 r18.dev。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / 'n0762.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.community.side_effect = None
        provider.community.return_value = [('javdb', {
            'id': 'n0762', 'maker': 'Tokyo-Hot', 'title': '東京熱 n0762',
            'release_date': '2011-09-30', 'actresses': [{'japanese_name': '倉本すみれ'}],
            'source_url': 'https://javdb.com/v/n0762'})]
        provider.cover.return_value = False
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        stage='scan', provider_factory=lambda: provider)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE asset SET code='TOKYO-HOT-N0762'")
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 stage='collect', provider_factory=lambda: provider)
        self.assertEqual([item.args[0] for item in provider.community.call_args_list], ['n0762'])
        provider.query.assert_not_called()
        self.assertEqual(result['issue_count'], 0)

    @windows_ledger_roots
    def test_a_throttled_source_reads_as_waiting_not_as_a_thing_that_went_wrong(self):
        """限流和取不到分开报：一个等一会儿就有，一个再点多少次都是同一句。"""
        from peach.jav_cover_fetch import NotFound
        from peach.scraping_access import SourcePaused
        media = self.root / 'media'
        media.mkdir()
        (media / 'STP-26232.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.side_effect = NotFound(*relayed('HTTP 404'))
        provider.community.side_effect = SourcePaused('errors.scrapingAccess.coolingDown')
        provider.cover.side_effect = SourcePaused('errors.scrapingAccess.requestBudgetSpent')
        state = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                provider_factory=Mock(return_value=provider))
        self.assertEqual([row['message'] for row in state['issue_preview']],
                         ['外部资料本趟没轮到：已暂时停止访问来源，请稍后重试。已有图片会保留。',
                          '封面本趟没轮到：已达到本次查询次数上限。重新运行可继续，已有图片会保留。'])
        self.assertEqual({row['severity'] for row in state['issue_preview']}, {'paused'})
        self.assertEqual((state['issue_count'], state['paused_count']), (2, 2))
        self.assertEqual(state['error'], '2 项都卡在来源限流上，等一会儿再跑一次。')
        self.assertEqual(state['retryable_asset_ids'], [1], '等来源放开之后重试仍然有意义')
        self.assertEqual(state['paused_asset_ids'], [1], '升级补全据此把这部片延后而不是判失败')

    def test_the_two_kinds_are_counted_apart_in_the_line_that_sums_them_up(self):
        from peach.library_processing import issue_summary, phrase_text
        self.assertIsNone(issue_summary(0))
        self.assertEqual(phrase_text(issue_summary(3)), '3 项需要处理，可重试未完成的部分。')
        self.assertEqual(phrase_text(issue_summary(3, 1)),
                         '3 项需要处理，其中 1 项是来源限流，等一会儿再跑；其余可重试未完成的部分。')
        self.assertEqual(phrase_text(issue_summary(3, 3)), '3 项都卡在来源限流上，等一会儿再跑一次。')

    def test_several_reasons_stay_coded_so_an_english_interface_reads_english(self):
        """几处原因连成一句时每处仍是自己的 code，分隔符在资源里：英文界面不露中文。"""
        import re
        from peach import interface_text
        from peach.library_processing import _unreached, describe_failure, phrase, source_name
        from peach.scraping_access import SourcePaused
        problems = [(phrase('errors.libraryProcessing.sourceProblem',
                            {'source': source_name('local_nfo'), 'problem': describe_failure(
                                SourcePaused('errors.scrapingAccess.requestBudgetSpent'))}), True),
                    (describe_failure(RuntimeError('boom')), True)]
        error = _unreached(problems)
        self.assertIsInstance(error, SourcePaused)
        self.assertEqual(str(error), '本地 NFO：已达到本次查询次数上限。重新运行可继续，已有图片会保留。；处理出错（RuntimeError）')
        english = interface_text.text(f'server:{error.code}', error.params, 'en')
        self.assertIn('Local NFO', english)
        self.assertIn('Processing error (RuntimeError)', english)
        self.assertIsNone(re.search(r'[㐀-鿿]', english), english)

    @windows_ledger_roots
    def test_a_source_that_said_no_is_not_asked_again_for_a_week(self):
        """r18.dev 不认识的番号每轮都重问、每条卡一次 2 秒的主机间隔，答案永远一样。

        只记来源明确说「没有」的（`NotFound`）；超时与网络故障照旧下次再问。
        「重试未完成项」按上一任务的失败集合强制重试，不看这份记忆。
        """
        from peach.jav_cover_fetch import NotFound, Unavailable
        from peach.library_processing import _MissCache, misses_path
        media = self.root / 'media'
        media.mkdir()
        (media / 'STP-26232.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True, locations={'local': (str(media),)})
        provider = stub_provider()
        provider.query.side_effect = NotFound(*relayed('HTTP 404'))
        provider.community.side_effect = NotFound('errors.libraryProcessing.communitySaidNo')
        provider.cover.side_effect = Unavailable(*relayed('HTTP 503'))
        run = lambda **extra: process_library(config, db, self.root / 'generated', self.root / 'covers',
                                              provider_factory=Mock(return_value=provider), **extra)
        first = run()
        self.assertEqual((provider.query.call_count, provider.community.call_count), (1, 1))
        self.assertEqual([row['message'] for row in first['issue_preview']],
                         ['封面采集失败：来源返回 HTTP 503'], '来源说没有只报一个数，不占问题清单')
        self.assertEqual(first['notes'], {'querying_metadata': 1})
        recorded = json.loads(misses_path(config).read_text(encoding='utf-8'))
        self.assertEqual(list(recorded['misses']),
                         ['mgstage', 'sougouwiki', 'av_neme', 'avbase', 'javbus', 'javdb', 'r18dev'],
                         '按站记，不按档记')
        self.assertEqual(provider.amane.call_args.kwargs['route'], ('mgstage',))
        self.assertEqual(list(recorded['misses']['r18dev']), ['STP-26232'])

        provider.cover.side_effect = NotFound('errors.javCoverFetch.noCandidates')
        second = run()
        self.assertEqual((provider.query.call_count, provider.community.call_count), (1, 1), '资料 7 天内不再问')
        self.assertEqual(provider.cover.call_count, 2, '封面上次是来源故障，这次照问')
        self.assertEqual(second['issue_preview'], [])
        self.assertEqual(second['notes'], {'querying_metadata': 1, 'fetching_cover': 1})
        self.assertEqual(second['retryable_asset_ids'], [])
        self.assertEqual((second['status'], second['issue_count']), ('complete', 0))
        self.assertEqual((first['status'], first['issue_count']), ('failed', 1))
        # 状态文件里没有 `notes` 的任务，读出来要按日志把告知项和问题分开重算。
        stored = dict(second, status='failed', error='2 项需要处理，可重试未完成的部分。', issue_count=2,
                      issue_preview=[{'asset_id': 1, 'title': 'STP-26232.mp4', 'path': '',
                                      'message': message, 'severity': 'error'}
                                     for message in ('外部来源没有这部片的资料，7 天内不再问',
                                                     '外部来源没有这部片的封面，7 天内不再问')])
        stored.pop('notes')
        state_path(config).write_text(json.dumps(stored), encoding='utf-8')
        projected = snapshot(config)
        self.assertEqual((projected['status'], projected['issue_count'], projected['issue_preview']),
                         ('complete', 0, []))
        self.assertEqual(projected['notes'], {'querying_metadata': 1, 'fetching_cover': 1})
        self.assertEqual(json.loads(state_path(config).read_text(encoding='utf-8'))['status'], 'failed')

        third = run()
        self.assertEqual((provider.query.call_count, provider.cover.call_count), (1, 2))
        self.assertEqual(third['issue_count'], 0)
        self.assertEqual((third['status'], third['retryable_asset_ids']), ('complete', []))

        run(retry_ids=[1])
        self.assertEqual((provider.query.call_count, provider.cover.call_count), (2, 3), '重试未完成项不看记忆')

        cache = _MissCache(misses_path(config), now=lambda: time.time() + 8 * 24 * 3600)
        self.assertFalse(cache.fresh('r18dev', 'STP-26232'), '7 天后再问一次')
        self.assertFalse(_MissCache(self.root / 'missing.json').fresh('r18dev', 'STP-26232'))

    @windows_ledger_roots
    def test_a_source_that_already_answered_within_the_week_is_not_asked_again(self):
        """上一趟存下的原始快照还新鲜就直接用，不发请求。

        有效期与「说过没有」的记忆同一个（7 天）。给过待批候选的来源不重问；
        重试忽略过期/缺失记忆，只向尚未给过候选的来源请求新答复。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASS-468.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        snapshot_path = config.directory('sources') / 'library-metadata' / 'DASS-468-r18dev.json'
        snapshot_path.parent.mkdir(parents=True, exist_ok=True)
        snapshot_path.write_text(json.dumps({
            'id': 'DASS-468', 'title': '甘やかされて', 'maker': 'Das', 'release_date': '2024-09-10',
            'actresses': [{'japanese_name': '胡桃さくら'}], 'source_url': 'https://r18.dev/'}),
            encoding='utf-8')
        artifact_rules.remember(snapshot_path, str(upgrade_rules.PROVIDER_EVIDENCE))
        provider = stub_provider()
        provider.query.return_value = json.loads(snapshot_path.read_text(encoding='utf-8'))
        provider.cover.return_value = False
        run = lambda **extra: process_library(config, db, self.root / 'generated', self.root / 'covers',
                                              provider_factory=Mock(return_value=provider), **extra)
        result = run()
        self.assertEqual([call.args[1] for call in provider.query.call_args_list], ['javdb'])
        provider.community.assert_not_called()
        self.assertEqual((result['status'], result['issue_count']), ('complete', 0))
        rows = {row['field']: json.loads(row['candidates_json'])
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        self.assertEqual([entry['source'] for entry in rows['title']], ['r18dev'])

        os.utime(snapshot_path, (time.time() - 8 * 24 * 3600,) * 2)
        run(retry_ids=[1])
        # r18dev 的整份答复已在待批候选表；重试不重复该来源。DMM 尚未给过候选，
        # 社区档在重试时可以再查此前只说过「没有」的 JavDB。
        retry_sources = [call.args[1] for call in provider.query.call_args_list[1:]]
        self.assertEqual(retry_sources, ['dmm'])
        provider.community.assert_called_once()
        self.assertIn('javdb', provider.community.call_args.kwargs['route'])
        rows = {row['field']: json.loads(row['candidates_json'])
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        self.assertEqual([entry['source'] for entry in rows['title']], ['r18dev'])
        self.assertEqual(rows['title'][0]['value'], '甘やかされて')

    @windows_ledger_roots
    def test_fresh_official_and_javdb_snapshots_supply_scalars_and_tags_without_queries(self):
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASS-468.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        directory = config.directory('sources') / 'library-metadata'
        directory.mkdir(parents=True)
        documents = {
            'r18dev': {'id': 'DASS-468', 'title': '甘やかされて', 'maker': 'Das',
                      'release_date': '2024-09-10', 'actresses': [{'japanese_name': '胡桃さくら'}]},
            'javdb': {'id': 'DASS-468', 'genres': ['高跟鞋', 'Anal Play'], 'javdb_rule': 2,
                      'source_url': 'https://javdb.com/v/example'},
        }
        for source, payload in documents.items():
            path = directory / f'DASS-468-{source}.json'
            path.write_text(
                json.dumps(payload, ensure_ascii=False), encoding='utf-8')
            artifact_rules.remember(path, str(upgrade_rules.PROVIDER_EVIDENCE))
        provider = stub_provider()
        provider.cover.return_value = False
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider))
        provider.query.assert_not_called()
        provider.community.assert_not_called()
        self.assertEqual((result['status'], result['issue_count']), ('complete', 0))
        rows = {row['field']: json.loads(row['candidates_json'])
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        self.assertEqual([entry['source'] for entry in rows['title']], ['r18dev'])
        self.assertEqual([(entry['source'], entry['value']) for entry in rows['tags']],
                         [('javdb', ['高跟', '屁眼'])])
        self.assertEqual(Path(rows['tags'][0]['raw_snapshot']), directory / 'DASS-468-javdb.json')

    def test_javdb_snapshot_requires_current_identity_evidence_without_removing_raw_json(self):
        from peach.library_processing import _MissCache, _RemoteSession, misses_path
        from peach.javdb_identity import current_evidence
        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        directory = config.directory('sources') / 'library-metadata'
        directory.mkdir(parents=True)
        for marker in (None, 1, True, '2', 2):
            with self.subTest(marker=marker):
                payload = {'id': 'DASS-468', 'title': '原题', 'javdb_rule': marker}
                path = directory / 'DASS-468-javdb.json'
                path.write_text(json.dumps(payload), encoding='utf8')
                artifact_rules.remember(path, str(upgrade_rules.PROVIDER_EVIDENCE))
                before = path.read_bytes()
                session = _RemoteSession(config, None, _MissCache(misses_path(config)), retrying=False)
                self.assertEqual(session._cached_evidence(['javdb'], 'DASS-468'),
                                 [('javdb', payload, path)] if marker == 2 and type(marker) is int else [])
                self.assertEqual(current_evidence(payload), marker == 2 and type(marker) is int)
                self.assertEqual(path.read_bytes(), before)

    def test_damaged_snapshot_is_not_reused_even_with_a_current_receipt(self):
        from peach.library_processing import _MissCache, _RemoteSession, misses_path
        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        path = config.directory('sources') / 'library-metadata' / 'DASS-468-makers.json'
        path.parent.mkdir(parents=True)
        for field, value in (('title', '坏\ufffd标题'),
                             ('actresses', [{'japanese_name': '坏\ufffd姓名'}]),
                             ('genres', ['坏\ufffd标签'])):
            with self.subTest(field=field):
                path.write_text(json.dumps({'id': 'DASS-468', field: value}), encoding='utf-8')
                artifact_rules.remember(path, str(upgrade_rules.PROVIDER_EVIDENCE))
                before = path.read_bytes()
                session = _RemoteSession(config, None, _MissCache(misses_path(config)), retrying=False)
                self.assertEqual(session._cached_evidence(['makers'], 'DASS-468'), [])
                self.assertEqual(path.read_bytes(), before, '原始损坏证据保留供诊断')

        payload = {'id': 'DASS-468', 'title': '完整标题',
                   'collection_diagnostics': {'detail': '历史诊断\ufffd'}}
        path.write_text(json.dumps(payload), encoding='utf-8')
        artifact_rules.remember(path, str(upgrade_rules.PROVIDER_EVIDENCE))
        session = _RemoteSession(config, None, _MissCache(misses_path(config)), retrying=False)
        self.assertEqual(session._cached_evidence(['makers'], 'DASS-468'), [('makers', payload, path)])

    def test_expired_javdb_snapshot_is_requested_once_and_answered_sources_are_skipped(self):
        from peach.library_processing import _MissCache, _RemoteSession, misses_path
        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        path = config.directory('sources') / 'library-metadata' / 'DASS-468-javdb.json'
        path.parent.mkdir(parents=True)
        path.write_text(json.dumps({'id': 'DASS-468', 'genres': ['口交']}), encoding='utf-8')
        os.utime(path, (time.time() - 8 * 24 * 3600,) * 2)
        provider = Mock()
        provider.query.return_value = {'id': 'DASS-468', 'genres': ['高跟鞋']}
        session = _RemoteSession(config, Mock(return_value=provider),
                                 _MissCache(misses_path(config)), retrying=False)
        options = dict(update=Mock(), issue=Mock(), deadline=time.monotonic() + 60)
        try:
            entries = session._preferred_tags({}, 'DASS-468', ['tags'], ('r18dev', 'javdb'),
                                              [], set(), **options)
            self.assertEqual([(source, payload['genres']) for source, payload, _ in entries],
                             [('javdb', ['高跟鞋'])])
            provider.query.assert_called_once()
            self.assertEqual(provider.query.call_args.args, ('DASS-468', 'javdb'))
            # 同一趟已取到的来源、已有待批候选的来源均不重问；新鲜快照直接复用。
            self.assertEqual(session._preferred_tags({}, 'DASS-468', ['tags'], ('r18dev', 'javdb'),
                                                      entries, set(), **options), [])
            self.assertEqual(session._preferred_tags({}, 'DASS-468', ['tags'], ('r18dev', 'javdb'),
                                                      [], {'javdb'}, **options), [])
            cached = session._preferred_tags({}, 'DASS-468', ['tags'], ('r18dev', 'javdb'),
                                             [], set(), **options)
            self.assertEqual(cached, entries)
            provider.query.assert_called_once()
        finally:
            session.close()

    def test_a_refused_javdb_tag_request_is_no_issue_when_the_chain_already_gave_tags(self):
        """MIAB-086：片商官网这一趟已给标签，JavDB 拒绝访问只是换不到更细的类别，不记成问题。"""
        from peach.library_processing import _MissCache, _RemoteSession, misses_path
        from peach.scraping_access import SourcePaused
        config = PeachConfig(self.root, self.root / 'config.toml', present=True)
        provider = Mock()
        provider.query.side_effect = SourcePaused('errors.scrapingAccess.refused')
        session = _RemoteSession(config, Mock(return_value=provider),
                                 _MissCache(misses_path(config)), retrying=False)
        issue = Mock()
        options = dict(update=Mock(), issue=issue, deadline=time.monotonic() + 60)
        official = [('makers', {'id': 'MIAB-086', 'genres': ['痴女', '护士']}, None)]
        try:
            self.assertEqual(session._preferred_tags({}, 'MIAB-086', ['tags'], ('makers', 'javdb'),
                                                     official, set(), **options), [])
            issue.assert_not_called()
            # 链上没给标签时照旧记成限流问题。
            session._preferred_tags({}, 'MIAB-086', ['tags'], ('makers', 'javdb'), [], set(), **options)
            self.assertTrue(issue.call_args.kwargs['paused'])
        finally:
            session.close()

    @windows_ledger_roots
    def test_a_cached_product_page_still_sends_the_row_to_the_mirror_for_its_cast(self):
        """缓存里只有官方商品页、那一页没有演员栏：这一行缺的演员照样去镜像站要，官方页不再问。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'FC2-PPV-2851534.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        product = {'id': 'FC2-PPV-2851534', 'title': 'キュートなバニーメイド', 'maker': 'rina_vlog',
                   'release_date': '2022-04-28', 'actresses': [], 'source_url': 'https://adult.contents.fc2.com/'}
        snapshot_path = config.directory('sources') / 'library-metadata' / 'FC2-PPV-2851534-fc2.json'
        snapshot_path.parent.mkdir(parents=True, exist_ok=True)
        snapshot_path.write_text(json.dumps(product, ensure_ascii=False), encoding='utf-8')
        artifact_rules.remember(snapshot_path, str(upgrade_rules.PROVIDER_EVIDENCE))
        provider = stub_provider()
        provider.fc2.return_value = [('fc2cmadb', {'id': 'FC2-PPV-2851534', 'actresses': [{'japanese_name': '梨奈'}],
                                                   'source_url': 'https://fc2cmadb.com/articles/2851534'})]
        provider.cover.return_value = False
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        provider_factory=Mock(return_value=provider))
        provider.fc2.assert_called_once()
        kwargs = provider.fc2.call_args.kwargs
        self.assertNotIn('fc2', kwargs['route'])
        self.assertEqual(kwargs['known'], [product])
        rows = {row['field']: json.loads(row['candidates_json'])
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        self.assertEqual([(entry['source'], entry['display_value']) for entry in rows['performers']],
                         [('fc2cmadb', '梨奈')])

    @windows_ledger_roots
    def test_a_pending_candidate_skips_only_the_source_that_gave_it(self):
        """演员栏只有 fc2cmadb 一条待批候选：重跑时照样去问演员，只是不再问 fc2cmadb。

        待批候选不是账本的值，免复核要两家一致；把它当成「已有着落」，FC2PPV-DB 就一次都轮不到。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / 'FC2-PPV-2851534.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.fc2.return_value = [
            ('fc2', {'id': 'FC2-PPV-2851534', 'title': 'キュートなバニーメイド', 'maker': 'rina_vlog',
                     'release_date': '2022-04-28', 'actresses': [], 'source_url': 'https://adult.contents.fc2.com/'}),
            ('fc2cmadb', {'id': 'FC2-PPV-2851534', 'actresses': [{'japanese_name': '梨奈'}],
                          'source_url': 'https://fc2cmadb.com/articles/2851534'})]
        provider.cover.return_value = False
        run = lambda: process_library(config, db, self.root / 'generated', self.root / 'covers',
                                      provider_factory=Mock(return_value=provider))
        run()
        provider.fc2.return_value = [('fc2ppvdb', {'id': 'FC2-PPV-2851534', 'actresses': [{'japanese_name': '梨奈'}],
                                                   'source_url': 'https://fc2ppvdb.com/articles/2851534'})]
        run()
        kwargs = provider.fc2.call_args.kwargs
        self.assertIn('performers', kwargs['required'])
        self.assertEqual(kwargs['route'], ('fc2ppvdb', 'javten', 'javarchive'))
        rows = {row['field']: json.loads(row['candidates_json'])
                for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')}
        self.assertEqual([entry['source'] for entry in rows['performers']], ['fc2cmadb', 'fc2ppvdb'])
        self.assertEqual([entry['source'] for entry in rows['title']], ['fc2'], '同一家不重复产候选')

    def test_the_cover_step_reuses_the_r18_answer_the_metadata_step_just_fetched(self):
        """资料那一步刚取回 r18.dev 的作品 JSON，封面那一步拿里面的原图地址直接量，不再问 r18.dev。

        处理链里 `best_cover` 手上没有缓存目录，每个非 FC2 番号都要再问一遍 r18.dev；
        快照交下去之后，这一问省掉了，装上的是同一张图。
        """
        from peach.library_processing import LibraryMetadataProvider
        buffer = io.BytesIO()
        Image.new('RGB', (800, 538), 'gray').save(buffer, format='JPEG')
        picture = buffer.getvalue()
        raw = {'content_id': 'ipx00060', 'images': {'jacket_image': {
            'large': 'https://pics.dmm.co.jp/digital/video/ipx00060/ipx00060pl.jpg'}}}
        asked = {}
        for label, snapshots in (('without', ()), ('with', [('r18dev', {'id': 'IPX-060', 'raw': raw})])):
            hits = asked.setdefault(label, [])

            def transport(request, timeout, limit, hits=hits):
                hits.append(request.url)
                if 'r18.dev' in request.url:
                    return HttpResponse(200, {}, json.dumps(raw).encode(), request.url)
                return HttpResponse(200, {}, picture, request.url)

            provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
            provider.transport = transport
            provider.community = Mock(side_effect=NotFound('errors.libraryProcessing.communitySaidNo'))
            covers = self.root / label
            self.assertTrue(provider.cover('IPX-060', covers, snapshots=snapshots))
            with Image.open(covers / 'IPX-060.jpg') as installed:
                self.assertEqual(installed.size, (800, 538))
        self.assertEqual(sum('r18.dev' in url for url in asked['without']), 1)
        self.assertEqual(sum('r18.dev' in url for url in asked['with']), 0)
        self.assertLess(len(asked['with']), len(asked['without']))

    def test_the_cover_step_skips_r18_where_the_route_never_asks_it(self):
        """r18.dev 不在这个番号的链上（无码、判不准的番号），或一周内说过没有：封面那一步也不问它。"""
        from peach.library_processing import _official_evidence
        self.assertIsNone(_official_evidence([]))
        self.assertEqual(_official_evidence([], {'r18dev'}).sources, frozenset({'r18dev'}))
        self.assertIsNone(_official_evidence([('r18dev', {'id': 'X-1'})]), '没有作品 JSON 也没有图址的快照不算证据')

    def test_maker_snapshot_supplies_its_own_cover_candidate(self):
        from peach.library_processing import _official_evidence
        url = 'https://cdn.up-timely.com/image/30/content/68732/cover.jpg'
        evidence = _official_evidence([('makers', {
            'source_url': 'https://moodyz.com/works/detail/midv377',
            'cover_urls': [url], 'title': '作品', 'genres': ['Blu-ray（ブルーレイ）'],
        }), ('javdb', {'cover_urls': ['https://c0.jdbstatic.com/covers/x.jpg']})])
        self.assertIsNotNone(evidence)
        self.assertEqual([candidate.url for candidate in evidence.candidates], [url])

    def test_fc2_snapshots_supply_only_product_storage_originals(self):
        from peach.library_processing import _official_evidence
        original = 'https://storage12000.contents.fc2.com/file/342/34141418/1554539118.7.jpg'
        evidence = _official_evidence([('javten', {'cover_urls': [original]}),
            ('javarchive', {'cover_urls': ['https://img.javstore.net/a.jpg']}),
            ('javdb', {'cover_urls': ['https://c0.jdbstatic.com/a.jpg']})])
        self.assertEqual([candidate.url for candidate in evidence.candidates], [original])

    def test_community_cover_is_eligible_for_official_replacement(self):
        from peach.library_processing import cover_settled
        target = self.root / 'MIDV-377.jpg'
        Image.new('RGB', (800, 438)).save(target)
        target.with_suffix('.scraping.json').write_text(json.dumps({
            'source': 'c0.jdbstatic.com', 'source_url': 'https://c0.jdbstatic.com/covers/x.jpg',
        }), encoding='utf-8')
        self.assertFalse(cover_settled(target))

    def test_official_cover_can_replace_a_larger_community_copy(self):
        from peach.jav_cover_fetch import Candidate
        from peach.library_processing import LibraryMetadataProvider
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        provider._official_candidates = Mock(return_value=())
        covers = self.root / 'covers'
        covers.mkdir()
        target = covers / 'MIDV-377.jpg'
        Image.new('RGB', (2000, 1100), 'gray').save(target)
        target.with_suffix('.scraping.json').write_text(json.dumps({
            'source_url': 'https://c0.jdbstatic.com/covers/x.jpg',
        }), encoding='utf-8')
        data = io.BytesIO()
        Image.new('RGB', (1600, 1200), 'blue').save(data, 'JPEG')
        official = (Candidate('awsimgsrc.dmm.com', 'https://awsimgsrc.dmm.com/dig/cover.jpg'),
                    (1600, 1200), data.getvalue())
        with patch('peach.jav_cover_fetch.best_cover', return_value=official):
            self.assertTrue(provider.cover('MIDV-377', covers, snapshots=[('makers', {
                'title': '作品', 'genres': ['Blu-ray（ブルーレイ）'],
            })]))
        installed = json.loads(target.with_suffix('.scraping.json').read_text(encoding='utf-8'))
        self.assertEqual(installed['source'], 'awsimgsrc.dmm.com')
        self.assertEqual(installed['title'], '作品 Blu-ray')

    def test_a_source_held_by_its_cooldown_is_reported_as_not_yet_reached(self):
        """冷却里的来源说的是「本趟没轮到」，不是「没取到」：社区那一档与封面那一步都按它分档。

        自写来源撞上验证页或限流时，来源层已经把那一站写进冷却（`SourceFailure.cooldown_action`），
        与传输层的 `SourcePaused` 同一档。
        """
        from peach.jav_cover_fetch import Unavailable
        from peach.library_processing import LibraryMetadataProvider
        from peach.scraping_access import SourcePaused
        from peach.sources.base import FailureReason, SourceFailure
        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        answers = {'avbase': SourcePaused('errors.scrapingAccess.coolingDown'), 'javbus': NotFound('errors.javbus.notFound'),
                   'javdb': SourceFailure(FailureReason.CLOUDFLARE_CHALLENGE, 'errors.base.cloudflareUpdateCookie',
                                          {'label': 'javdb'})}

        def site(source, code, **_):
            raise answers[source]

        provider.site = site
        route = ('avbase', 'javbus', 'javdb')
        with self.assertRaises(SourcePaused):
            provider.community('ORETD-701', route=route)
        answers['javbus'] = Unavailable(*relayed('HTTP 503'))
        with self.assertRaises(Unavailable):
            provider.community('ORETD-702', route=route)

        provider._official_candidates = Mock(return_value=())
        # 社区那一档把各家原因连成一句转述（`_unreached`）。
        provider.community = Mock(side_effect=SourcePaused(*relayed('javdb：来源正在冷却')))
        with patch('peach.jav_cover_fetch.best_cover', side_effect=SourcePaused('errors.scrapingAccess.requestBudgetSpent')), \
                self.assertRaisesRegex(SourcePaused, '^已达到本次查询次数上限。重新运行可继续，已有图片会保留。；javdb：来源正在冷却$'):
            provider.cover('ORETD-703', self.root / 'covers')
        with patch('peach.jav_cover_fetch.best_cover', side_effect=Unavailable(*relayed('HTTP 503'))), \
                self.assertRaises(Unavailable):
            provider.cover('ORETD-704', self.root / 'covers')

    @windows_ledger_roots
    def test_a_challenge_on_a_source_of_its_own_is_listed_as_not_yet_reached(self):
        """r18.dev 撞上验证页、其余几档说没有：这一行在问题清单里是「本趟没轮到」，不是失败。"""
        from peach.sources.base import FailureReason, SourceFailure
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASS-468.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()

        def answer(code, source='r18dev', **_):
            if source == 'dmm':
                raise NotFound(*relayed('HTTP 404'))
            raise SourceFailure(FailureReason.CLOUDFLARE_CHALLENGE, 'errors.scrapingAccess.challengeTimedOut')

        provider.query.side_effect = answer
        provider.cover.return_value = False
        state = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                provider_factory=Mock(return_value=provider))
        self.assertEqual(len(state['issue_preview']), 1)
        issue = state['issue_preview'][0]
        self.assertEqual(issue['severity'], 'paused')
        self.assertTrue(issue['message'].startswith('外部资料本趟没轮到：r18.dev：'))
        self.assertIn('已有图片保留', issue['message'])
        self.assertEqual(state['paused_count'], 1)

    def test_waiting_for_someone_to_click_a_verification_is_not_charged_to_the_title(self):
        """浏览器来源第一次弹验证窗口要等两分多钟，那段时间不算进这部片的预算：下一站照样有预算可问。

        ADR-0065 第二条：弹窗那一段从弹出起算、不受请求时限约束，一部片 90 秒的资料预算装不下它。
        """
        from peach.library_processing import LibraryMetadataProvider
        from peach.sources.base import FailureReason, SourceFailure
        clock = [100.0]
        seen = {}

        class Challenged:
            def records(self, code, *, session):
                seen['fc2ppvdb'] = session.deadline
                clock[0] += 45 + 120
                raise SourceFailure(FailureReason.NOT_FOUND, 'errors.base.itemNotListed', {'label': 'FC2PPV-DB'})

        class Next:
            def records(self, code, *, session):
                seen['javten'] = session.deadline
                return [SimpleNamespace(payload=lambda: {'id': code, 'title': '日本語タイトル'})]

        provider = LibraryMetadataProvider.__new__(LibraryMetadataProvider)
        provider.transport = Mock()
        with patch.dict('peach.sources.SITE_SOURCES', {'fc2ppvdb': Challenged, 'javten': Next}), \
                patch('peach.library_processing.time', SimpleNamespace(monotonic=lambda: clock[0])):
            found = provider.fc2('FC2-PPV-1234567', deadline=190.0, route=('fc2ppvdb', 'javten'), covers=True)
        self.assertEqual([name for name, _ in found], ['javten'])
        self.assertEqual((seen['fc2ppvdb'], seen['javten']), (190.0, 310.0))
        self.assertEqual(provider.excused, 120.0)

    def test_a_browser_source_gets_the_whole_automatic_verification_window(self):
        """浏览器来源一条请求给 45 秒，不按剩余预算往下裁：自动过验证最多要 40 秒。"""
        from peach.jav_cover_fetch import BROWSER_REQUEST_TIMEOUT, request_timeout
        self.assertEqual(request_timeout('https://fc2ppv-db.com/ja/articles/1', 10.0), BROWSER_REQUEST_TIMEOUT)
        self.assertEqual(request_timeout('https://javten.com/video/1', None), BROWSER_REQUEST_TIMEOUT)
        self.assertEqual(request_timeout('https://r18.dev/videos/1', 10.0), 10.0)
        self.assertEqual(request_timeout('https://r18.dev/videos/1', None), 30.0)

    @windows_ledger_roots
    def test_a_route_override_decides_who_gets_asked(self):
        """用户把有码那条链换成只问综合索引，r18.dev 就一次都不问。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASS-468.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        provider = stub_provider()
        provider.community.side_effect = None
        provider.community.return_value = [('javdb', {
            'id': 'DASS-468', 'title': '甘やかされて', 'maker': 'Das', 'release_date': '2024-09-10',
            'actresses': [{'japanese_name': '胡桃さくら'}], 'source_url': 'https://javdb.com/v/x'})]
        provider.cover.return_value = False
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=Mock(return_value=provider),
                                 route_overrides='censored=javdb')
        provider.query.assert_not_called()
        self.assertEqual(provider.community.call_args.kwargs['route'], ('javdb',))
        self.assertEqual((result['status'], result['issue_count']), ('complete', 0))

    def test_a_new_site_clears_only_the_memories_whose_lineup_it_joined(self):
        """接上一站只让链上有它的那几条「封面没有」失效，别的站说过的「没有」照旧作数。

        2026-09-21 接上 FC2 商品页与 fc2cmadb 时，430 个 FC2 番号手上压着一条
        「封面没有」：答案没变，能问的人变了。有码番号的链上没有这两站，它们的记忆不该跟着作废，
        javdb 对某个番号说过的「没有」也还是 javdb 的答复。
        """
        from peach.library_processing import _MissCache
        path = self.root / 'misses.json'
        clock = [1000.0]
        now = lambda: clock[0]
        before = _MissCache(path, now=now, sites=('fc2', 'javdb', 'r18dev'))
        before.record('cover', 'FC2-PPV-3189161')
        before.record('cover', 'DASS-468')
        before.record('javdb', 'FC2-PPV-3189161')

        clock[0] = 2000.0
        widened = _MissCache(path, now=now, sites=('fc2', 'fc2cmadb', 'javdb', 'r18dev'))
        self.assertFalse(widened.fresh('cover', 'FC2-PPV-3189161', ('fc2', 'fc2cmadb', 'javdb')))
        self.assertTrue(widened.fresh('cover', 'DASS-468', ('r18dev', 'javdb')))
        self.assertTrue(widened.fresh('javdb', 'FC2-PPV-3189161'))

        clock[0] = 3000.0
        widened.record('r18dev', 'DASS-468')
        again = _MissCache(path, now=now, sites=('fc2', 'fc2cmadb', 'javdb', 'r18dev'))
        self.assertFalse(again.fresh('cover', 'FC2-PPV-3189161', ('fc2', 'fc2cmadb', 'javdb')),
                         '接入时刻落了盘，重开之后那条旧记忆仍不作数')
        clock[0] = 4000.0
        again.record('cover', 'FC2-PPV-3189161')
        self.assertTrue(again.fresh('cover', 'FC2-PPV-3189161', ('fc2', 'fc2cmadb', 'javdb')),
                        '新站接入之后记下的「没有」作数')

    def test_a_memory_kept_per_stage_trusts_only_the_single_site_stages(self):
        """按档记的文件：单站成档的键就是那一站的答复，合档的键说不清是哪一站，丢掉；
        不带来源目录指纹的更早写法无从判断，一律重问。"""
        from peach.library_processing import _legacy_fingerprint, _MissCache
        path = self.root / 'legacy.json'
        stamp = time.time()
        path.write_text(json.dumps({'sources': _legacy_fingerprint(), 'misses': {
            'r18dev': {'STP-26232': stamp}, 'community': {'STP-26232': stamp},
            'cover': {'STP-26232': stamp}, 'fc2cmadb-cast': {'FC2-PPV-1': stamp}}}), encoding='utf-8')
        cache = _MissCache(path)
        self.assertTrue(cache.fresh('r18dev', 'STP-26232'))
        self.assertFalse(cache.fresh('cover', 'STP-26232', ('mgstage', 'javdb', 'r18dev')))
        self.assertTrue(cache.fresh('fc2cmadb-cast', 'FC2-PPV-1'), 'FC2 演员复核脚本记的键照旧作数')
        self.assertFalse(cache.fresh('community', 'STP-26232'))

        path.write_text(json.dumps({'r18dev': {'STP-26232': stamp}}), encoding='utf-8')
        self.assertFalse(_MissCache(path).fresh('r18dev', 'STP-26232'))

    def test_official_cover_catalog_misses_use_the_current_rule_generation(self):
        from peach import upgrade_rules
        from peach.library_processing import MISS_FORMAT, _MissCache
        path = self.root / 'cover-misses.json'
        old = {'format': MISS_FORMAT, 'sites': ['dmm', 'r18dev', 'fc2'], 'joined': {},
               'misses': {'cover': {'SSIS-057': 1000.0, 'FC2-PPV-1': 1000.0},
                          'dmm': {'SSIS-057': 1000.0}, 'r18dev': {'SSIS-057': 1000.0}}}
        for generation in (None, upgrade_rules.OFFICIAL_COVER_CATALOG_MISSES - 1):
            with self.subTest(generation=generation):
                path.write_text(json.dumps({**old, 'cover_catalog_rules': generation}), encoding='utf-8')
                cache = _MissCache(path, now=lambda: 1100.0)
                self.assertFalse(cache.fresh('cover', 'SSIS-057'))
                self.assertTrue(cache.fresh('cover', 'FC2-PPV-1'))
                self.assertTrue(cache.fresh('dmm', 'SSIS-057'))
                self.assertTrue(cache.fresh('r18dev', 'SSIS-057'))
                self.assertEqual(json.loads(path.read_text(encoding='utf-8'))['misses'], old['misses'])
                cache.record('cover', 'SSIS-057')
                restored = _MissCache(path, now=lambda: 1200.0)
                self.assertTrue(restored.fresh('cover', 'SSIS-057'))
                self.assertTrue(restored.fresh('cover', 'FC2-PPV-1'))
                self.assertTrue(restored.fresh('dmm', 'SSIS-057'))
                saved = json.loads(path.read_text(encoding='utf-8'))
                self.assertEqual(saved['cover_catalog_rules'], upgrade_rules.OFFICIAL_COVER_CATALOG_MISSES)

    def test_upgraded_prestige_sku_search_retries_only_the_affected_source_and_cover_misses(self):
        from peach import upgrade_rules
        from peach.library_processing import MISS_FORMAT, _MissCache

        path = self.root / 'prestige-misses.json'
        path.write_text(json.dumps({
            'format': MISS_FORMAT, 'sites': ['dmm', 'prestige'], 'joined': {},
            'cover_catalog_rules': upgrade_rules.OFFICIAL_COVER_CATALOG_MISSES,
            'misses': {
                'prestige': {'ABW-125': 1000},
                'dmm': {'ABW-125': 1000},
                'cover': {'ABW-125': 1000, 'ABW-126': 1000},
            },
        }), encoding='utf-8')
        cache = _MissCache(path, now=lambda: 1100.0)
        self.assertFalse(cache.fresh('prestige', 'ABW-125'))
        self.assertFalse(cache.fresh('cover', 'ABW-125'))
        self.assertTrue(cache.fresh('dmm', 'ABW-125'))
        self.assertTrue(cache.fresh('cover', 'ABW-126'))
        cache.record('prestige', 'ABW-125')
        self.assertTrue(_MissCache(path, now=lambda: 1200.0).fresh('prestige', 'ABW-125'))

    @windows_ledger_roots
    def test_a_stage_asks_only_the_sites_that_have_not_said_no(self):
        """综合索引那一档里 AVBase 与 JavBus 说过没有，javdb 没说过：这一档只问 javdb。"""
        from peach.library_processing import _MissCache, misses_path
        media = self.root / 'media'
        media.mkdir()
        (media / 'DASS-468.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                             locations={'local': (str(media),)})
        misses = _MissCache(misses_path(config))
        for site in ('avbase', 'javbus'):
            misses.record(site, 'DASS-468')
        provider = stub_provider()
        provider.query.side_effect = NotFound(*relayed('HTTP 404'))
        provider.cover.return_value = False
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        provider_factory=Mock(return_value=provider))
        self.assertEqual(provider.community.call_args.kwargs['route'], ('javdb',))
        self.assertTrue(_MissCache(misses_path(config)).fresh('javdb', 'DASS-468'))

    def test_management_controls_keep_credentials_and_empty_sections_visible(self):
        root = Path(__file__).resolve().parents[1]
        # 关注管理只列出可添加的来源；凭据列表接受空清单。
        follow = root / 'frontend/src/react/follow-manage'
        add = (follow / 'add-source.tsx').read_text(encoding='utf-8')
        creds = (follow / 'credentials.tsx').read_text(encoding='utf-8')
        self.assertIn('const rows = (credentials.providers || []).filter((row) => row.followable);', add)
        self.assertIn('const rows = data.providers || [];', creds)
        configuration = (root / 'frontend/src/react/settings/configuration-page.tsx').read_text(encoding='utf-8')
        self.assertNotIn("'/api/library-processing'", configuration)


class LibraryStatePersistenceTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        self.path = self.root / 'state/library-processing.json'
        self.path.parent.mkdir()
        self.previous = {'status': 'running', 'job_id': 'one', 'title': '处理进度'}
        self.path.write_text(json.dumps(self.previous, ensure_ascii=False), encoding='utf-8')

    def test_state_save_retries_temporary_replace_denial(self):
        replace = os.replace
        attempts = []
        current = {**self.previous, 'processed': 2}

        def busy_reader(source, destination):
            attempts.append(source)
            if len(attempts) <= 2:
                self.assertEqual(json.loads(self.path.read_text(encoding='utf-8')), self.previous)
                self.assertEqual(json.loads(Path(source).read_text(encoding='utf-8')), current)
                raise PermissionError(13, '目标文件正在读取', str(destination))
            return replace(source, destination)

        with patch('os.replace', side_effect=busy_reader):
            _save(self.path, current)
        self.assertEqual(len(attempts), 3)
        self.assertEqual(json.loads(self.path.read_text(encoding='utf-8')), current)
        self.assertEqual(list(self.path.parent.iterdir()), [self.path])

    def test_state_save_reports_persistent_denial_and_cleans_staging(self):
        denied = PermissionError(13, '目标文件不可替换', str(self.path))
        with patch('os.replace', side_effect=denied), patch('peach.fsutil.READER_WAIT', 0):
            with self.assertRaises(PermissionError) as raised:
                _save(self.path, {**self.previous, 'processed': 2})
        self.assertIs(raised.exception, denied)
        self.assertEqual(json.loads(self.path.read_text(encoding='utf-8')), self.previous)
        self.assertEqual(list(self.path.parent.iterdir()), [self.path])

    def test_concurrent_state_saves_publish_complete_payloads(self):
        replace = os.replace
        ready = threading.Barrier(2)
        writer = threading.local()
        staging = []
        payloads = [{**self.previous, 'processed': index, 'details': '进度' * 1024} for index in (1, 2)]

        def interleaved_replace(source, destination):
            if not getattr(writer, 'ready', False):
                staging.append(Path(source))
                writer.ready = True
                ready.wait(timeout=5)
            return replace(source, destination)

        with patch('os.replace', side_effect=interleaved_replace), ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(_save, self.path, payload) for payload in payloads]
            for future in futures:
                future.result(timeout=10)
        self.assertEqual(len(set(staging)), 2)
        self.assertTrue(all(path.parent == self.path.parent for path in staging))
        self.assertIn(json.loads(self.path.read_text(encoding='utf-8')), payloads)
        self.assertEqual(list(self.path.parent.iterdir()), [self.path])


    @unittest.skipUnless(os.name == 'nt', '需要 Windows 文件共享语义')
    def test_state_save_waits_for_a_windows_reader_to_close(self):
        from peach.library_processing import _save
        replace = os.replace
        reader = self.path.open(encoding='utf-8')
        self.addCleanup(reader.close)
        blocked = []
        def replace_while_reading(source, destination):
            try:
                return replace(source, destination)
            except PermissionError as error:
                blocked.append(error)
                reader.close()
                raise
        current = {**self.previous, 'processed':2}
        with patch('os.replace', side_effect=replace_while_reading):
            _save(self.path, current)
        self.assertEqual(len(blocked),1)
        self.assertIn(blocked[0].winerror,(5,32))
        self.assertEqual(json.loads(self.path.read_text(encoding='utf-8')),current)
        self.assertEqual(list(self.path.parent.iterdir()),[self.path])


class LibraryWatchdogTests(unittest.TestCase):
    """扫描与采集任务的进度心跳、卡住提示、预算与失败项重试。"""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()

    def _config(self, media):
        return PeachConfig(self.root, self.root / 'config.toml', present=True,
                           locations={'local': (str(media),)})

    def _provider(self):
        provider = stub_provider()
        provider.query.return_value = {'id': 'code', 'maker': 'Studio', 'source_url': ''}
        provider.cover.return_value = False
        return provider

    @windows_ledger_roots
    def test_library_selection_limits_scan_collection_and_completion(self):
        from dataclasses import replace
        from peach.media_libraries import libraries
        first, second = self.root / 'first', self.root / 'second'
        first.mkdir()
        second.mkdir()
        (first / 'ABW-204.mp4').write_bytes(b'video')
        (second / 'ABW-205.mp4').write_bytes(b'video')
        config = replace(self._config(first), locations={'local': (str(first), str(second))})
        library_id = libraries(config)[0]['id']
        db = fresh_ledger(self.root)
        provider = self._provider()
        scanned = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                  stage='scan', library_id=library_id, provider_factory=lambda: provider)
        with closing(sqlite3.connect(db)) as connection:
            self.assertEqual([row[0] for row in connection.execute('SELECT name FROM asset')], ['ABW-204.mp4'])
        self.assertEqual(scanned['library_id'], library_id)
        self.assertEqual(len(scanned['asset_ids']), 1)
        collected = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                    stage='collect', library_id=library_id, provider_factory=lambda: provider)
        self.assertEqual(collected['total'], 1)
        self.assertEqual(collected['library_id'], library_id)
        with self.assertRaisesRegex(ValueError, '媒体库'):
            process_library(config, db, self.root / 'generated', self.root / 'covers', library_id='missing')

    def test_directory_scan_discovers_descendants_without_touching_other_folders(self):
        from dataclasses import replace
        from peach.library_processing_scope import directory_choices
        from peach.web_library_processing import _resume_request

        library = self.root / 'media'
        ledger_root = PureWindowsPath(r'R:\Media')
        chosen = library / 'chosen'
        sibling = library / 'chosen-other'
        (chosen / 'nested').mkdir(parents=True)
        sibling.mkdir()
        (chosen / 'nested' / 'ABW-204.mp4').write_bytes(b'video')
        (sibling / 'ABW-205.mp4').write_bytes(b'video')
        config = replace(self._config(library), locations={'local': (str(ledger_root),)},
                         mounts={'local': (library,)})
        db = fresh_ledger(self.root)
        selected = str(ledger_root / 'chosen')
        expected = str(ledger_root / 'chosen' / 'nested')
        self.assertEqual(directory_choices(config, selected)['directories'], [{'name': 'nested', 'path': expected}])
        with patch('peach.settings_file.active', return_value=config):
            result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                     stage='scan', directory=selected, provider_factory=self._provider)
        with closing(sqlite3.connect(db)) as connection:
            self.assertEqual(connection.execute('SELECT path FROM asset').fetchall(), [(expected + '\\ABW-204.mp4',)])
        self.assertEqual(_resume_request(result, 'standard')['directory'], selected)
        with self.assertRaisesRegex(ValueError, '有效目录'):
            directory_choices(config, selected + r'\..\..')

    @windows_ledger_roots
    def test_western_metadata_enters_review_without_creating_a_jav_code(self):
        from peach.http import HttpResponse
        from peach.repository import LedgerDatabase
        from tests.test_western_artwork import node

        media = self.root / 'media'
        media.mkdir()
        filename = 'Tushy.19.08.14.Lena.Anderson.Cam.To.Me.1080p.mp4'
        (media / filename).write_bytes(b'video')
        config = self._config(media)
        db = fresh_ledger(self.root)
        provider = self._provider()
        scene = {**node(), 'images': {}}

        def official(request, timeout, max_bytes):
            variables = json.loads(request.body)['variables']
            data = ({'searchVideos': {'edges': [{'node': scene}]}} if 'query' in variables
                    else {'findOneVideo': scene})
            return HttpResponse(200, {}, json.dumps({'data': data}).encode())

        provider.transport = Mock(side_effect=official)
        candidates = self.root / 'candidates'
        covers = self.root / 'covers'
        process_library(config, db, candidates, covers, stage='scan', provider_factory=lambda: provider)
        result = process_library(config, db, candidates, covers, stage='metadata',
                                 database=LedgerDatabase(db), provider_factory=lambda: provider)
        self.assertEqual(result['status'], 'complete')
        with closing(sqlite3.connect(db)) as connection:
            code, title = connection.execute('SELECT code, catalog_title FROM asset WHERE name=?', (filename,)).fetchone()
        self.assertFalse(code)
        self.assertFalse(title)
        with (candidates / 'library-metadata-field-candidates.csv').open(encoding='utf-8-sig', newline='') as evidence:
            title_row = next(row for row in csv.DictReader(evidence) if row['field'] == 'title')
        candidate, = json.loads(title_row['candidates_json'])
        self.assertEqual(candidate['content_id'], 'tushy:cam-to-me')
        self.assertTrue(candidate['requires_review'])
        self.assertFalse((covers / 'ASSET-ID-1.jpg').exists())
        provider.query.assert_not_called()

    @windows_ledger_roots
    def test_stashdb_is_opt_in_and_publishes_other_publishers_to_review(self):
        from peach.repository import LedgerDatabase
        from peach.scraping_access import save

        media = self.root / 'media'
        media.mkdir()
        (media / 'Aster.Studio.25.02.03.Example.Scene.mp4').write_bytes(b'video')
        config = self._config(media)
        db = fresh_ledger(self.root)
        provider = self._provider()
        scene_id = 'acda6af1-3a18-4588-9d07-4942d8d1601f'
        scene = {'id': scene_id, 'date': '2025-02-03', 'title': 'Example Scene', 'studio': {'name': 'Aster Studio'}}

        def catalog(request, timeout, max_bytes):
            self.assertEqual(request.url, 'https://stashdb.org/graphql')
            self.assertEqual(request.headers['ApiKey'], 'fixture-key')
            variables = json.loads(request.body)['variables']
            data = ({'searchScenes': {'count': 1, 'scenes': [scene]}} if 'term' in variables else {'findScene': scene})
            return HttpResponse(200, {}, json.dumps({'data': data}).encode())

        provider.transport = Mock(side_effect=catalog)
        candidates = self.root / 'candidates'
        covers = self.root / 'covers'
        process_library(config, db, candidates, covers, stage='scan', provider_factory=lambda: provider)
        process_library(config, db, candidates, covers, stage='metadata', provider_factory=lambda: provider)
        provider.transport.assert_not_called()
        save(config.directory('secrets'), 'stashdb', {'api_key': 'fixture-key'})
        result = process_library(config, db, candidates, covers, stage='metadata', database=LedgerDatabase(db),
                                 provider_factory=lambda: provider)
        self.assertEqual(result['status'], 'complete')
        with (candidates / 'library-metadata-field-candidates.csv').open(encoding='utf-8-sig', newline='') as evidence:
            title = next(row for row in csv.DictReader(evidence) if row['field'] == 'title')
        candidate, = json.loads(title['candidates_json'])
        self.assertEqual((candidate['source'], candidate['content_id']), ('stashdb', scene_id))
        self.assertTrue(candidate['requires_review'])
        self.assertNotIn('fixture-key', json.dumps(candidate))
        with closing(sqlite3.connect(db)) as connection:
            self.assertEqual(connection.execute('SELECT COALESCE(code, \x27\x27), COALESCE(catalog_title, \x27\x27) FROM asset').fetchone(),
                             ('', ''))
        provider.query.assert_not_called()

    @windows_ledger_roots
    def test_cross_publisher_scan_uses_theporndb_after_stashdb_returns_no_match(self):
        from urllib.parse import urlsplit
        from peach.scraping_access import save

        media = self.root / 'media'
        media.mkdir()
        (media / 'Aster.Studio.25.02.03.Example.Scene.mp4').write_bytes(b'video')
        config = self._config(media)
        db = fresh_ledger(self.root)
        provider = self._provider()
        scene_id = 'acda6af1-3a18-4588-9d07-4942d8d1601f'
        scene = {'id': scene_id, 'date': '2025-02-03', 'title': 'Example Scene', 'site': {'name': 'Aster Studio'}}
        save(config.directory('secrets'), 'stashdb', {'api_key': 'stash-key'})
        save(config.directory('secrets'), 'theporndb', {'api_key': 'tpdb-key'})
        calls = []

        def catalogs(request, timeout, max_bytes):
            url = urlsplit(request.url)
            calls.append(url.hostname)
            if url.hostname == 'stashdb.org':
                self.assertEqual(request.headers['ApiKey'], 'stash-key')
                payload = {'data': {'searchScenes': {'count': 0, 'scenes': []}}}
            else:
                self.assertEqual(request.headers['Authorization'], 'Bearer tpdb-key')
                self.assertNotIn('ApiKey', request.headers)
                data = {'/scenes': [scene], '/movies': [], f'/scenes/{scene_id}': scene}[url.path]
                payload = {'data': data, 'links': {'next': None}}
            return HttpResponse(200, {}, json.dumps(payload).encode())

        provider.transport = Mock(side_effect=catalogs)
        candidates, covers = self.root / 'candidates', self.root / 'covers'
        process_library(config, db, candidates, covers, stage='scan', provider_factory=lambda: provider)
        result = process_library(config, db, candidates, covers, stage='metadata', provider_factory=lambda: provider)
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(calls, ['stashdb.org', 'api.theporndb.net', 'api.theporndb.net', 'api.theporndb.net'])
        with (candidates / 'library-metadata-field-candidates.csv').open(encoding='utf-8-sig', newline='') as evidence:
            title = next(row for row in csv.DictReader(evidence) if row['field'] == 'title')
        candidate, = json.loads(title['candidates_json'])
        self.assertEqual((candidate['source'], candidate['content_id']), ('theporndb', 'scenes:' + scene_id))
        self.assertTrue(candidate['requires_review'])

    @windows_ledger_roots
    def test_empty_incremental_sync_completes_without_metadata_queries(self):
        media = self.root/'media'
        media.mkdir()
        db = fresh_ledger(self.root)
        provider = self._provider()
        result = process_library(self._config(media),db,self.root/'generated',self.root/'covers',
                                 incremental=True,provider_factory=lambda:provider)
        self.assertEqual(result['status'],'complete')
        self.assertEqual(result['asset_ids'],[])
        provider.query.assert_not_called()

    def test_state_save_waits_for_a_reader_holding_the_file(self):
        # 进度条轮询读状态时，Windows 上替换被占着的目标会报 WinError 5，任务随之中断。
        config = self._config(self.root / 'media')
        path = state_path(config)
        _save(path, {'status': 'running', 'checked': 1})
        reader = path.open(encoding='utf-8')
        release = threading.Timer(0.5, reader.close)
        release.start()
        self.addCleanup(release.cancel)
        self.addCleanup(reader.close)
        _save(path, {'status': 'running', 'checked': 2})
        self.assertEqual(json.loads(path.read_text(encoding='utf-8'))['checked'], 2)
        self.assertEqual(sorted(item.name for item in path.parent.iterdir()), [path.name])

    @windows_ledger_roots
    def test_reports_carry_current_asset_action_and_rising_sequence(self):
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-001.mp4', 'ABW-002.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = self._config(media)
        reports = []
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=lambda: self._provider(), report=reports.append)
        actions = [row['current_action'] for row in reports]
        names = {row['current_asset_name'] for row in reports if row['current_asset_name']}
        self.assertEqual(names, {'ABW-001.mp4', 'ABW-002.mp4'})
        self.assertIn('reading_local', actions)
        self.assertIn('querying_metadata', actions)
        self.assertIn('fetching_cover', actions)
        sequences = [row['progress_seq'] for row in reports]
        self.assertEqual(sequences, sorted(sequences))
        self.assertEqual(len(set(sequences)), len(sequences))
        self.assertEqual(result['status'], 'complete')
        self.assertIsNone(result['current_asset_id'])
        self.assertEqual(result['current_action'], '')

    @windows_ledger_roots
    def test_issue_preview_is_capped_while_the_log_keeps_every_row(self):
        media = self.root / 'media'
        media.mkdir()
        for index in range(25):
            (media / f'样品{index:02d}.mp4').write_bytes(b'video')
            (media / f'样品{index:02d}.nfo').write_text('<movie><title>没闭合', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = self._config(media)
        result = process_library(config, db, self.root / 'generated', self.root / 'covers')
        self.assertEqual(result['issue_count'], 25)
        self.assertEqual(len(result['issue_preview']), 20)
        self.assertTrue(result['issues_truncated'])
        log = issues_path(config, result['job_id'])
        self.assertEqual(len([line for line in log.read_text(encoding='utf-8').splitlines() if line]), 25)
        from peach.web_library_processing import q_library_processing_issues
        contract = Mock()
        contract.library_processing_job.snapshot.return_value = {'status': 'running', 'job_id': result['job_id']}
        with patch('peach.web_library_processing.settings_file.active', return_value=config):
            page = q_library_processing_issues(contract, {'job_id': result['job_id'], 'offset': 20, 'limit': 5})
        self.assertEqual(page['total'], 25)
        self.assertEqual(len(page['rows']), 5)
        logged = [json.loads(line) for line in log.read_text(encoding='utf-8').splitlines() if line]
        self.assertEqual(page['rows'], logged[20:25])

    def test_status_read_recovers_the_log_path_left_by_an_earlier_job(self):
        """上一趟任务的状态文件里没有这个字段，它那份完整清单却还在磁盘上。"""
        from peach.web_library_processing import q_library_processing
        config = self._config(self.root / 'media')
        log = issues_path(config, 'old')
        log.parent.mkdir(parents=True, exist_ok=True)
        log.write_text(json.dumps({'asset_id': 1, 'message': '未识别到番号'}) + '\n', encoding='utf-8')
        state_path(config).write_text(json.dumps({'status': 'failed', 'job_id': 'old', 'issue_count': 1}),
                                      encoding='utf-8')
        contract = Mock()
        contract.db_path = self.root / 'database/ledger.db'
        contract.library_processing_job.snapshot.return_value = None
        from peach.repository import LedgerDatabase
        contract.db_path.parent.mkdir()
        fresh_ledger(contract.db_path.parent)
        contract.database = LedgerDatabase(contract.db_path)
        with patch('peach.web_library_processing.settings_file.active', return_value=config):
            self.assertEqual(q_library_processing(contract, {})['issues_log'], str(log))

    def test_status_responses_leave_resume_fields_and_media_paths_on_the_server(self):
        """状态文件里续跑用的大字段（含完整媒体路径）不随每 10 秒一次的轮询发给页面。"""
        from peach.web_library_processing import q_library_processing, w_library_processing
        config = self._config(self.root / 'media')
        state = {'status': 'failed', 'job_id': 'old', 'requested_stage': 'all', 'checked': 2,
                 'retryable_asset_ids': [7], 'asset_ids': [7, 8], 'completed_metadata': ['8:R:\\media\\b.mp4'],
                 'local_metadata': {'7': {'path': 'R:\\media\\secret\\a.mp4'}}, 'progress_seq': 3}
        state_path(config).parent.mkdir(parents=True, exist_ok=True)
        state_path(config).write_text(json.dumps(state), encoding='utf-8')
        contract = Mock()
        contract.db_path = self.root / 'database/ledger.db'
        contract.library_processing_job.snapshot.return_value = None
        from peach.repository import LedgerDatabase
        contract.db_path.parent.mkdir(exist_ok=True)
        fresh_ledger(contract.db_path.parent)
        contract.database = LedgerDatabase(contract.db_path)
        with contract.database.write_transaction() as connection:
            connection.execute("INSERT INTO asset(id,location,path,name,medium) "
                               "VALUES(7,'local','R:\\media\\a.mp4','a.mp4','video')")
        with patch('peach.web_library_processing.settings_file.active', return_value=config):
            read = q_library_processing(contract, {})
            # 正在跑时再点一次开始，回的是当前任务，同样只回投影。
            contract.library_processing_job.snapshot.return_value = {**state, 'status': 'running'}
            again = w_library_processing(contract, {})
        self.assertEqual((read['status'], read['checked'], read['retryable_asset_ids']), ('failed', 2, [7]))
        self.assertEqual((again['status'], again['requested_stage']), ('running', 'all'))
        for response in (read, again):
            for field in ('asset_ids', 'completed_metadata', 'local_metadata', 'progress_seq'):
                self.assertNotIn(field, response)
            self.assertNotIn('secret', json.dumps(response))

    @windows_ledger_roots
    def test_each_issue_names_the_item_its_path_and_where_the_full_log_is(self):
        """一句「NFO 无法解析」加一个链接，是哪个文件得逐个点开才知道；改名或去磁盘上
        确认时要用的是路径。完整清单的地址跟着状态一起给出，不让人按 job_id 自己去拼。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / '样品.mp4').write_bytes(b'video')
        (media / '样品.nfo').write_text('<movie><title>没闭合', encoding='utf-8')
        db = fresh_ledger(self.root)
        config = self._config(media)
        result = process_library(config, db, self.root / 'generated', self.root / 'covers')
        preview = result['issue_preview'][0]
        self.assertEqual(preview['title'], '样品.mp4')
        self.assertTrue(preview['path'].endswith('样品.mp4'), preview['path'])
        self.assertEqual(result['issues_log'], str(issues_path(config, result['job_id'])))
        log = issues_path(config, result['job_id'])
        logged = json.loads(log.read_text(encoding='utf-8').splitlines()[0])
        self.assertEqual(logged['title'], '样品.mp4')
        self.assertEqual(logged['path'], preview['path'])

    def test_stalled_warning_never_flips_a_live_task_to_failed(self):
        config = self._config(self.root / 'media')
        path = state_path(config)
        path.parent.mkdir(parents=True, exist_ok=True)
        old = time.time() - (STALL_AFTER_SECONDS + 30)
        path.write_text(json.dumps({'status': 'running', 'job_id': 'one', 'started_at': old,
                                    'last_progress_at': old, 'current_started_at': old,
                                    'current_action': 'reading_local'}), encoding='utf-8')
        with FileLock(str(path) + '.lock', timeout=0):
            live = snapshot(config)
        self.assertEqual(live['status'], 'running')
        self.assertTrue(live['stalled'])
        dead = snapshot(config)
        self.assertEqual(dead['status'], 'failed')
        self.assertIn('中断', dead['error'])
        self.assertEqual(json.loads(path.read_text(encoding='utf-8'))['status'], 'failed')
        # 另一个读取者正好占着锁时读到的也是同一个结论，不会跳回「运行中」。
        with FileLock(str(path) + '.lock', timeout=0):
            again = snapshot(config)
        self.assertEqual(again['status'], 'failed')
        self.assertNotIn('stalled', again)

    def test_deadline_within_budget_is_running_and_expired_is_stalled(self):
        now = time.time()
        within = decorate({'status': 'running', 'last_progress_at': now - 300,
                           'current_deadline_at': now + 30}, now=now)
        expired = decorate({'status': 'running', 'last_progress_at': now - 300,
                            'current_deadline_at': now - 1}, now=now)
        self.assertFalse(within['stalled'])
        self.assertTrue(expired['stalled'])

    def test_stalled_read_hides_stale_eta_without_mutating_worker_state(self):
        state = dict(status='running', last_progress_at=100, current_started_at=100,
                     eta_seconds_min=63, eta_seconds_max=94, eta_kind='measured')
        waiting = decorate(state, now=100 + STALL_AFTER_SECONDS + 1)
        self.assertTrue(waiting['stalled'])
        self.assertIsNone(waiting['eta_seconds_min'])
        self.assertIsNone(waiting['eta_seconds_max'])
        self.assertEqual(state['eta_seconds_max'], 94)
        resumed = decorate({**state, 'last_progress_at': 1000}, now=1001)
        self.assertFalse(resumed['stalled'])
        self.assertEqual(resumed['eta_seconds_max'], 94)

    def test_starting_a_job_keeps_the_previous_issue_log(self):
        from peach.library_processing import _processing_issue_log
        config = self._config(self.root / 'media')
        path = state_path(config)
        path.parent.mkdir(parents=True, exist_ok=True)
        previous = issues_path(config, 'previous')
        previous.write_text('previous evidence\n', encoding='utf-8')
        current = _processing_issue_log(config, path, 'current', False)
        self.assertEqual(current, issues_path(config, 'current'))
        self.assertEqual(previous.read_text(encoding='utf-8'), 'previous evidence\n')

    def test_interleaved_folders_share_the_same_task_directory_index(self):
        from peach.library_processing import _DirectoryIndex
        folders = [self.root / str(index) for index in range(10)]
        listing = _DirectoryIndex()
        with patch('peach.library_processing.directory_files', side_effect=lambda path: {'video.mp4': path / 'video.mp4'}) as read:
            for folder in folders + folders:
                self.assertIn('video.mp4', listing.files(folder))
        self.assertEqual(read.call_count, 10)

    def test_a_video_restored_after_prefetch_is_found_in_a_fresh_listing(self):
        root = self.root / 'media'
        root.mkdir()
        listing = library_processing._DirectoryIndex()
        listing.prefetch([root])
        video = root / 'sample.mp4'
        replacement = root / 'replacement.mp4'
        replacement.write_bytes(b'video')
        replacement.replace(video)
        self.assertTrue(listing.contains_video(video))
        self.assertFalse(listing.contains_video(root / 'missing.mp4'))
        self.assertIsNone(listing.fingerprint(root))

    def test_legacy_issue_list_projects_into_count_and_preview(self):
        legacy = [{'asset_id': index, 'message': '未识别到番号'} for index in range(1, 26)]
        state = decorate({'status': 'failed', 'job_id': 'old', 'issues': legacy})
        self.assertNotIn('issues', state)
        self.assertEqual(state['issue_count'], 25)
        self.assertEqual(len(state['issue_preview']), 20)
        self.assertEqual(state['issue_preview'][0],
                         {'asset_id': 1, 'title': '', 'path': '', 'message': '未识别到番号'})
        self.assertTrue(state['issues_truncated'])

    def test_finished_issues_and_interruption_have_distinct_outcomes(self):
        finished = dict(status='failed', stage='处理结束', completed_at=123,
                        issue_count=14, retryable_asset_ids=[1, 2])
        self.assertEqual(decorate(finished)['outcome'], 'partial')
        self.assertNotIn('outcome', finished)
        for state in ({**finished, 'stage': '生成预览图'},
                      {**finished, 'outcome': 'interrupted'},
                      {**finished, 'completed_at': None}):
            self.assertEqual(decorate(state)['outcome'], 'interrupted')
        from peach.web_library_processing import public_state
        self.assertEqual(public_state(decorate(finished))['outcome'], 'partial')
        legacy = dict(status='failed', stage='处理结束', completed_at=123,
                      issues=[{'asset_id': 1, 'message': '视频抽帧超时'}])
        self.assertEqual(decorate(legacy)['outcome'], 'partial')

    @windows_ledger_roots
    def test_deadline_skips_one_asset_and_keeps_processing(self):
        from peach.jav_cover_fetch import DeadlineExceeded
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-101.mp4', 'ABW-102.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = self._config(media)
        provider = self._provider()
        # ABW-101 在 r18.dev 那一问就用尽预算；ABW-102 的 r18.dev 只答厂牌，接着问 DMM 兜底。
        provider.query.side_effect = [DeadlineExceeded('errors.javCoverFetch.deadline'), provider.query.return_value, NotFound(*relayed('HTTP 404'))]
        result = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                 provider_factory=lambda: provider)
        with closing(sqlite3.connect(db)) as connection:
            ids = {name: row_id for name, row_id in connection.execute('SELECT name, id FROM asset')}
        self.assertEqual(result['retryable_asset_ids'], [ids['ABW-101.mp4']])
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(result['outcome'], 'partial')
        self.assertEqual([item.args for item in provider.query.call_args_list],
                         [('ABW-101', 'r18dev'), ('ABW-102', 'r18dev'), ('ABW-102', 'dmm')])
        self.assertEqual(provider.reset.call_count, 1)

    @windows_ledger_roots
    def test_retry_skips_rescan_and_touches_only_listed_assets(self):
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-201.mp4', 'ABW-202.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = self._config(media)
        provider = self._provider()
        first = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                provider_factory=lambda: provider)
        self.assertEqual(first['total'], 2)
        with closing(sqlite3.connect(db)) as connection:
            ids = {name: row_id for name, row_id in connection.execute('SELECT name, id FROM asset')}
        provider.reset_mock()
        with patch('peach.library_processing.scan_location') as scan:
            retried = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                      retry_ids=[ids['ABW-202.mp4']],
                                      provider_factory=lambda: provider)
        scan.assert_not_called()
        self.assertEqual(retried['total'], 1)
        self.assertEqual(retried['checked'], 1)
        self.assertEqual(retried['status'], 'complete')

    @windows_ledger_roots
    def test_retry_ignores_an_unrelated_offline_source(self):
        missing = self.root / 'missing-local'
        cloud = self.root / 'cloud'
        cloud.mkdir()
        (cloud / 'ABW-203.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(
            self.root, self.root / 'config.toml', present=True,
            locations={'local': (str(missing),), '115': (str(cloud),)})
        first = process_library(
            config, db, self.root / 'generated', self.root / 'covers', stage='scan',
            provider_factory=lambda: self._provider())
        self.assertEqual(first['status'], 'failed')
        self.assertEqual(first['issue_preview'][0]['message'], 'local 来源离线')
        with closing(sqlite3.connect(db)) as connection:
            asset_id = connection.execute(
                "SELECT id FROM asset WHERE name='ABW-203.mp4'").fetchone()[0]
        retried = process_library(
            config, db, self.root / 'generated', self.root / 'covers',
            retry_ids=[asset_id], stage='collect', provider_factory=lambda: self._provider())
        self.assertEqual(
            (retried['status'], retried['total'], retried['checked'], retried['issue_count']),
            ('complete', 1, 1, 0))

    @windows_ledger_roots
    def test_retry_still_reports_the_target_source_offline(self):
        cloud = self.root / 'cloud'
        cloud.mkdir()
        (cloud / 'ABW-204.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = PeachConfig(
            self.root, self.root / 'config.toml', present=True,
            locations={'115': (str(cloud),)})
        process_library(
            config, db, self.root / 'generated', self.root / 'covers', stage='scan',
            provider_factory=lambda: self._provider())
        with closing(sqlite3.connect(db)) as connection:
            asset_id = connection.execute(
                "SELECT id FROM asset WHERE name='ABW-204.mp4'").fetchone()[0]
        cloud.rename(self.root / 'offline-cloud')
        retried = process_library(
            config, db, self.root / 'generated', self.root / 'covers',
            retry_ids=[asset_id], stage='collect', provider_factory=lambda: self._provider())
        self.assertEqual((retried['status'], retried['issue_count']), ('failed', 1))
        self.assertEqual(retried['issue_preview'][0]['message'], '115 来源离线')

    @windows_ledger_roots
    def test_scanning_alone_registers_the_files_and_asks_no_source(self):
        """只扫描那一段登记完文件就收工，不读本地资料也不联网。

        新盘刚接上时要的就是这个：几万个文件进了馆藏就能用，采集可以留到夜里。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-203.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        provider = self._provider()
        state = process_library(self._config(media), db, self.root / 'generated',
                                self.root / 'covers', stage='scan',
                                provider_factory=lambda: provider)
        self.assertEqual(state['status'], 'complete')
        self.assertEqual(state['scanned'], 1)
        self.assertEqual(state['checked'], 0)
        self.assertEqual(state['candidates'], 0)
        provider.query.assert_not_called()
        with closing(sqlite3.connect(db)) as connection:
            self.assertEqual(connection.execute('SELECT count(*) FROM asset').fetchone()[0], 1,
                             "文件要进馆藏，只是没往下走采集")

    @windows_ledger_roots
    def test_collecting_alone_walks_the_library_without_touching_the_disk_again(self):
        """只采集那一段不再扫一遍来源目录，处理的仍是整个馆藏。

        采集被网络拖住时重跑的就是它：几万个文件的目录遍历没有必要再走一趟。
        """
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-204.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = self._config(media)
        provider = self._provider()
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        stage='scan', provider_factory=lambda: provider)
        with patch('peach.library_processing.scan_location') as scan:
            state = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                    stage='collect', provider_factory=lambda: provider)
        scan.assert_not_called()
        self.assertEqual(state['status'], 'complete')
        self.assertEqual(state['total'], 1)
        self.assertEqual(state['checked'], 1)

    @windows_ledger_roots
    def test_media_is_checked_for_local_metadata_when_sources_are_settled(self):
        """目录列表用于核对媒体与 NFO；媒体消失时记录问题，在线来源缓存仍然有效。"""
        from peach import metadata_routes
        from peach.library_processing import FIELDS, _MissCache, misses_path
        from peach.review_csv import write_rows
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-205.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        config = self._config(media)
        provider = self._provider()
        process_library(config, db, self.root / 'generated', self.root / 'covers',
                        stage='scan', provider_factory=lambda: provider)
        with closing(sqlite3.connect(db)) as connection, connection:
            asset_id = connection.execute("UPDATE asset SET code='ABW-205', catalog_title='t', studio='s', "
                                          "release_date='2024-01-01' RETURNING id").fetchone()[0]
        (self.root / 'covers').mkdir()
        Image.new('RGB', (800, 538), 'gray').save(self.root / 'covers' / 'ABW-205.jpg', format='JPEG')
        blank = {field: '' for field in FIELDS}
        write_rows(self.root / 'generated' / 'library-metadata-field-candidates.csv', FIELDS,
                   [dict(blank, item_key=f'asset:{asset_id}:{field}') for field in ('performers', 'tags')])
        misses = _MissCache(misses_path(config))
        for site in metadata_routes.route_for_code('ABW-205'):
            misses.record(site, 'ABW-205')
        (media / 'ABW-205.mp4').unlink()
        with patch('peach.library_processing.sidecars') as listing:
            state = process_library(config, db, self.root / 'generated', self.root / 'covers',
                                    stage='collect', provider_factory=lambda: provider)
        listing.assert_not_called()
        provider.query.assert_not_called()
        self.assertEqual((state['status'], state['checked'], state['issue_count']), ('failed', 1, 1))

    @windows_ledger_roots
    def test_one_directory_is_listed_once_for_all_the_videos_in_it(self):
        """同一个文件夹里的片子共用一次目录列表，找 NFO 和找海报也不各列一遍。"""
        from peach import library_nfo, media_io
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-206.mp4', 'ABW-207.mp4', 'ABW-208.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        provider = self._provider()
        with patch('peach.library_processing.directory_files', wraps=library_nfo.directory_files) as listed,                 patch('peach.media_io.read_directories', wraps=media_io.read_directories) as prefetched:
            state = process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                    provider_factory=lambda: provider)
        self.assertEqual(state['checked'], 3)
        self.assertEqual(listed.call_count, 0)
        self.assertEqual([[str(path) for path in call.args[0]] for call in prefetched.call_args_list], [[str(media)]])

    def _nfo_run(self, media, db, provider):
        from peach import media_io
        with patch('peach.library_processing.read_nfo', wraps=media_io.read_nfo) as read:
            state = process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                    stage='metadata', provider_factory=lambda: provider)
        return state, read.call_count

    @windows_ledger_roots
    def test_a_later_run_reuses_local_evidence_while_the_folder_is_unchanged(self):
        """「立即重试」与下一轮处理不重读没动过的 NFO；目录里任何文件改了、增删了都重读。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-212.mp4').write_bytes(b'video')
        nfo = media / 'ABW-212.nfo'
        nfo.write_text('<movie><title>Local title</title><sorttitle>ABW-212</sorttitle></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        provider = self._provider()
        process_library(self._config(media), db, self.root / 'generated', self.root / 'covers', stage='scan')
        first, reads = self._nfo_run(media, db, provider)
        self.assertEqual((first['status'], reads), ('complete', 1))
        second, reads = self._nfo_run(media, db, provider)
        self.assertEqual((second['status'], reads), ('complete', 0))
        self.assertEqual(second['candidates'], first['candidates'])
        nfo.write_text('<movie><title>Edited title</title><sorttitle>ABW-212</sorttitle></movie>', encoding='utf-8')
        os.utime(nfo, ns=(nfo.stat().st_atime_ns, nfo.stat().st_mtime_ns + 10**9))
        third, reads = self._nfo_run(media, db, provider)
        self.assertEqual(reads, 1)
        titles = [json.loads(row['candidates_json'])
                  for row in read_rows(self.root / 'generated/library-metadata-field-candidates.csv')
                  if row['field'] == 'title']
        self.assertIn('Edited title', json.dumps(titles, ensure_ascii=False))
        (media / 'poster.jpg').write_bytes(b'not read here')
        _fourth, reads = self._nfo_run(media, db, provider)
        self.assertEqual(reads, 1)

    @windows_ledger_roots
    def test_old_nfo_evidence_is_read_again_in_later_and_resumed_runs(self):
        from peach import library_processing, media_io
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-212.mp4').write_bytes(b'video')
        (media / 'ABW-214.mp4').write_bytes(b'video')
        (media / 'ABW-212.nfo').write_text(
            '<movie><title><![CDATA[Café & A]]></title><studio>A & B</studio>'
            '<sorttitle>ABW-212</sorttitle></movie>', encoding='utf-8')
        db = fresh_ledger(self.root)
        provider = self._provider()
        config = self._config(media)
        process_library(config, db, self.root / 'generated', self.root / 'covers', stage='scan')
        first, reads = self._nfo_run(media, db, provider)
        self.assertEqual(reads, 1)
        cache_root = Path(next(iter(first['local_metadata'].values()))).parent
        index_path = cache_root / 'index.json'
        cache_index = json.loads(index_path.read_text(encoding='utf-8'))
        nfo_key = None
        for position, (key, cached_path) in enumerate(first['local_metadata'].items()):
            legacy = json.loads(Path(cached_path).read_text(encoding='utf-8'))
            legacy.pop('nfo_parser', None)
            if legacy['local'][1]:
                nfo_key = key
                legacy['local'][2]['title'] = 'Café &amp; A'
            legacy_path = cache_root / f'legacy-{position}.json'
            legacy_path.write_text(json.dumps(legacy, ensure_ascii=False), encoding='utf-8')
            cache_index['entries'][key][1] = legacy_path.name
            first['local_metadata'][key] = str(legacy_path)
        self.assertIsNotNone(nfo_key)
        index_path.write_text(json.dumps(cache_index), encoding='utf-8')

        with patch('peach.library_processing._read_local_metadata',
                   wraps=library_processing._read_local_metadata) as local_read:
            later, reads = self._nfo_run(media, db, provider)
        self.assertEqual(reads, 1)
        self.assertEqual(local_read.call_count, 1)
        cached = json.loads(Path(later['local_metadata'][nfo_key]).read_text(encoding='utf-8'))
        self.assertEqual(cached['local'][2]['title'], 'Café & A')
        with patch('peach.library_processing.read_nfo', wraps=media_io.read_nfo) as read:
            resumed = process_library(
                config, db, self.root / 'generated', self.root / 'covers', stage='metadata',
                provider_factory=lambda: provider,
                resume_state={**first, 'status': 'interrupted', 'completed_metadata': []})
        self.assertEqual(read.call_count, 1)
        cached = json.loads(Path(resumed['local_metadata'][nfo_key]).read_text(encoding='utf-8'))
        self.assertEqual(cached['local'][2]['title'], 'Café & A')
        self.assertEqual(self._nfo_run(media, db, provider)[1], 0)

    @windows_ledger_roots
    def test_a_source_that_failed_is_kept_for_diagnosis_when_another_one_answered(self):
        """r18.dev 没答上、DMM 给齐了：这部片照常完成，r18.dev 的原因作为告知项留在日志与诊断里，
        不算问题、不进重试；说过「没有」的来源另记，和没答上的分开。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-216.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        process_library(self._config(media), db, self.root / 'generated', self.root / 'covers', stage='scan')
        provider = stub_provider()

        def query(code, source='r18dev', **_):
            if source == 'r18dev':
                raise ConnectionError('r18.dev timed out')
            if source == 'dmm':
                return {'id': code, 'title': 'DMM title', 'maker': 'Studio', 'release_date': '2024-01-02',
                        'actresses': [{'japanese_name': '涼森れむ'}], 'source_url': ''}
            raise NotFound(*relayed('HTTP 404'))

        provider.query.side_effect = query
        provider.cover.return_value = False
        state = process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                stage='metadata', provider_factory=lambda: provider)
        self.assertEqual((state['status'], state['issue_count'], state['retryable_asset_ids']), ('complete', 0, []))
        self.assertEqual(state['notes'].get('partial_metadata'), 1)
        rows = [json.loads(line) for line in Path(state['issues_log']).read_text(encoding='utf-8').splitlines()]
        partial = next(row for row in rows if row.get('message_code') == 'errors.libraryProcessing.someSourcesUnfetched')
        self.assertEqual((partial['severity'], partial['retryable'], partial['failed_action']),
                         ('info', False, 'querying_metadata'))
        self.assertIn('r18.dev', partial['message'])
        self.assertEqual([failure['source'] for failure in partial['diagnostics']['failures']], ['r18dev'])

    @windows_ledger_roots
    def test_an_image_source_that_failed_is_kept_when_the_cover_still_landed(self):
        """封面从别处取到了，没答上的图源原因照样留一条告知项，不算问题。"""
        from peach.library_processing import phrase
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-217.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        process_library(self._config(media), db, self.root / 'generated', self.root / 'covers', stage='scan')
        provider = self._provider()

        def cover(code, cover_root, **_):
            provider.cover_problems = [(phrase('errors.libraryProcessing.sourceProblem',
                                               {'source': 'JavBus', 'problem': 'HTTP 503'}), False)]
            return 1

        provider.cover.side_effect = cover
        state = process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                stage='covers', provider_factory=lambda: provider)
        self.assertEqual((state['status'], state['issue_count'], state['covers']), ('complete', 0, 1))
        self.assertEqual(state['notes'].get('partial_cover'), 1)
        rows = Path(state['issues_log']).read_text(encoding='utf-8')
        self.assertIn('JavBus', rows)

    @windows_ledger_roots
    def test_a_kept_cover_with_a_blocked_source_is_a_note_and_is_not_asked_again_this_week(self):
        """升级没成（来源被挡、别处不更大）：不记问题、不进重试名单，留一条告知项；下一趟直接短路（#144）。"""
        from peach.library_processing import CoverKept, phrase
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-218.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        process_library(self._config(media), db, self.root / 'generated', self.root / 'covers', stage='scan')
        provider = self._provider()

        def cover(code, cover_root, **_):
            provider.cover_problems = [(phrase('errors.libraryProcessing.sourceProblem',
                                               {'source': 'MGStage', 'problem': 'HTTP 403'}), False)]
            raise CoverKept('errors.libraryProcessing.coverNotImproved', {'width': 800, 'height': 539})

        provider.cover.side_effect = cover
        run = lambda: process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                      stage='covers', provider_factory=lambda: provider)
        state = run()
        self.assertEqual((state['status'], state['issue_count'], state['retryable_asset_ids']), ('complete', 0, []))
        self.assertEqual(state['notes'].get('partial_cover'), 1)
        self.assertIn('MGStage', Path(state['issues_log']).read_text(encoding='utf-8'))
        provider.cover.reset_mock()
        run()
        provider.cover.assert_not_called()

    @windows_ledger_roots
    def test_the_covers_stage_asks_only_for_covers(self):
        """「只补封面」不问资料与人物资料，配额都用在封面上；新入库的影片照旧算待补全。"""
        from peach.library_new_assets import pending, remember
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-215.mp4').write_bytes(b'video')
        db = fresh_ledger(self.root)
        process_library(self._config(media), db, self.root / 'generated', self.root / 'covers', stage='scan')
        with closing(sqlite3.connect(db)) as connection:
            asset_id = connection.execute('SELECT id FROM asset').fetchone()[0]
        remember(db, [asset_id])
        provider = self._provider()
        provider.cover.return_value = True
        state = process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                stage='covers', provider_factory=lambda: provider)
        self.assertEqual((state['status'], state['requested_stage'], state['covers']), ('complete', 'covers', 1))
        provider.query.assert_not_called()
        provider.community.assert_not_called()
        self.assertEqual(provider.cover.call_args.args[0], 'ABW-215')
        self.assertEqual([step['label_code'] for step in state['steps']][-1],
                         'labels.libraryProcessing.step.fetchCovers')
        self.assertEqual(pending(db), [asset_id])

    def test_the_source_budget_follows_the_settings_and_defaults_stay(self):
        """每趟采集预算三项按设置走，没设过、不在档位里的按默认（6000 次、4 小时、1 GiB）。"""
        from peach.library_processing import LibraryMetadataProvider, SourceBudget, source_budget
        db = fresh_ledger(self.root)
        self.assertEqual(source_budget(db), SourceBudget(6000, 1024 ** 3, 4 * 3600))
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE profile SET settings_json=? WHERE id='local-default'", (json.dumps(
                {'sourceBudgetRequests': 24000, 'sourceBudgetHours': 12, 'sourceBudgetGigabytes': 3}),))
        budget = source_budget(LedgerDatabase(db))
        self.assertEqual(budget, SourceBudget(24000, 1024 ** 3, 12 * 3600))
        transport = LibraryMetadataProvider(self.root / 'secrets', budget=budget).transport.inner
        self.assertEqual((transport.max_requests, transport.max_bytes), (24000, 1024 ** 3))

    @windows_ledger_roots
    def test_local_evidence_is_not_reused_after_the_code_patterns_change(self):
        """番号识别规则改了，旧的读法可能认出别的番号：跨任务的本地证据整份不用。"""
        media = self.root / 'media'
        media.mkdir()
        (media / 'ABW-213.mp4').write_bytes(b'video')
        (media / 'ABW-213.nfo').write_text('<movie><title>Local</title><sorttitle>ABW-213</sorttitle></movie>',
                                           encoding='utf-8')
        db = fresh_ledger(self.root)
        provider = self._provider()
        process_library(self._config(media), db, self.root / 'generated', self.root / 'covers', stage='scan')
        self.assertEqual(self._nfo_run(media, db, provider)[1], 1)
        with closing(sqlite3.connect(db)) as connection, connection:
            connection.execute("UPDATE profile SET settings_json=? WHERE id='local-default'",
                               (json.dumps({'codePatterns': [r'ZZZ-\d+']}),))
        _state, reads = self._nfo_run(media, db, provider)
        self.assertEqual(reads, 1)

    @windows_ledger_roots
    def test_candidates_are_written_once_for_a_short_batch_not_once_per_asset(self):
        """候选 CSV 按时间节流落盘，结束时写全；三条资产不该重写三遍整份文件。"""
        from peach import review_csv
        media = self.root / 'media'
        media.mkdir()
        for name in ('ABW-209.mp4', 'ABW-210.mp4', 'ABW-211.mp4'):
            (media / name).write_bytes(b'video')
        db = fresh_ledger(self.root)
        provider = self._provider()
        with patch('peach.library_processing.time', wraps=time) as clock, \
                patch('peach.library_processing.write_rows', wraps=review_csv.write_rows) as written:
            clock.monotonic.return_value = 100.0
            state = process_library(self._config(media), db, self.root / 'generated', self.root / 'covers',
                                    provider_factory=lambda: provider)
        self.assertEqual(state['status'], 'complete')
        self.assertEqual(written.call_count, 1)
        rows = read_rows(self.root / 'generated' / 'library-metadata-field-candidates.csv')
        self.assertEqual(len({row['asset_id'] for row in rows}), 3)

    def test_the_stage_asked_for_is_the_stage_that_runs(self):
        """页面点哪一段就跑哪一段，不认识的段数拒绝掉。

        段名要一路传到管线里。只拿它换一句提示文字的话，按钮看着分了工、跑起来
        全是同一件事，而且页面上看不出区别。
        """
        from peach.web_library_processing import w_library_processing
        contract = SimpleNamespace(
            db_path=Path(self.root / 'database' / 'ledger.db'),
            candidate_root=self.root / 'generated', cover_root=self.root / 'covers',
            cache_bust=lambda: None, database=Mock(),
            library_processing_job=SimpleNamespace(
                snapshot=lambda: None,
                start=lambda work, restart, initial, recovery: (work('job'), initial)[1],
                update=lambda job_id, **values: None))
        media = self.root / 'media'
        media.mkdir()
        (self.root / 'database').mkdir(exist_ok=True)
        fresh_ledger(self.root / 'database')
        config = self._config(media)
        with patch('peach.web_library_processing.settings_file.active', return_value=config), \
             patch('peach.web_library_processing.process_library') as run:
            run.return_value = {'job_id': 'job', 'status': 'complete'}
            initial = w_library_processing(contract, {'stage': 'collect'})
            self.assertEqual(run.call_args.kwargs['stage'], 'collect')
            self.assertEqual(initial['requested_stage'], 'collect')
            self.assertEqual(initial['stage'], '准备采集资料')
            w_library_processing(contract, {})
            self.assertEqual(run.call_args.kwargs['stage'], 'all')
            w_library_processing(contract, {'incremental':True})
            self.assertTrue(run.call_args.kwargs['incremental'])
            from peach.media_libraries import libraries
            library_id = libraries(config)[0]['id']
            initial = w_library_processing(contract, {'library_id': library_id, 'incremental': True})
            self.assertEqual(run.call_args.kwargs['library_id'], library_id)
            self.assertEqual(initial['library_id'], library_id)
            with self.assertRaisesRegex(ValueError, '媒体库'):
                w_library_processing(contract, {'library_id': 'missing'})
            with self.assertRaisesRegex(ValueError, '开关值'):
                w_library_processing(contract, {'incremental':'true'})
            with self.assertRaisesRegex(ValueError, '只支持扫描或同步'):
                w_library_processing(contract, {'stage':'metadata','incremental':True})
            with self.assertRaises(ValueError):
                w_library_processing(contract, {'stage': 'thumbnails'})

    def test_retry_request_accepts_only_the_previous_failure_set(self):
        from peach.web_library_processing import _retry_ids
        previous = {'job_id': 'one', 'retryable_asset_ids': [130, 131]}
        self.assertIsNone(_retry_ids(previous, {}))
        self.assertEqual(_retry_ids(previous, {'job_id': 'one', 'retry': [130]}), [130])
        self.assertEqual(_retry_ids(previous, {'job_id': 'one', 'retry': []}), [130, 131])
        with self.assertRaises(ValueError):
            _retry_ids(previous, {'job_id': 'old', 'retry': [130]})
        with self.assertRaises(ValueError):
            _retry_ids(previous, {'job_id': 'one', 'retry': [999]})
        with self.assertRaises(ValueError):
            _retry_ids(previous, {'job_id': 'one', 'retry': 'all'})

    def test_fetch_refuses_to_start_after_its_budget_is_gone(self):
        from peach.jav_cover_fetch import DeadlineExceeded, _fetch
        transport = Mock()
        with self.assertRaises(DeadlineExceeded):
            _fetch(transport, 'https://example.com/a.jpg', referer='https://example.com/',
                   limit=100, deadline=time.monotonic() - 1)
        transport.assert_not_called()

    def test_fetch_clamps_each_attempt_to_the_remaining_budget(self):
        from peach.jav_cover_fetch import _fetch
        transport = Mock()
        transport.return_value = Mock(status=200, body=b'x')
        _fetch(transport, 'https://example.com/a.jpg', referer='https://example.com/',
               limit=100, deadline=time.monotonic() + 5)
        timeout = transport.call_args.args[1]
        self.assertGreater(timeout, 4)
        self.assertLessEqual(timeout, 5)


class LibraryPreviewCompletionTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        self.media = self.root / 'media'
        self.media.mkdir()
        self.ledger_roots = {
            'local': str(self.media) if os.name == 'nt' else 'R:\\Media',
            'pikpak': str(self.root / 'unmounted-cloud') if os.name == 'nt' else 'A:\\Media',
        }
        self.config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                                  locations={key: (root,) for key, root in self.ledger_roots.items()},
                                  mounts={'local': (str(self.media),),
                                          'pikpak': (str(self.root / 'unmounted-cloud'),)})
        self.enterContext(patch('peach.settings_file.active', return_value=self.config))
        directory = self.root / 'database'
        directory.mkdir()
        self.db = fresh_ledger(directory)
        self.database = LedgerDatabase(self.db)
        self.resolver = Mock()
        self.resolver.ffmpeg.return_value = SimpleNamespace(path=Path('test-ffmpeg'))
        with self.database.write_transaction() as connection:
            for aid, location, medium, disposal in ((1, 'local', 'video', None),
                                                    (2, 'pikpak', 'video', None),
                                                    (3, 'local', 'photo', None),
                                                    (4, 'local', 'video', 'trash')):
                video = self.media / f'clip-{aid}.mp4'
                video.write_bytes(b'video')
                connection.execute(
                    'INSERT INTO asset(id,location,path,name,medium,duration,disposal) VALUES(?,?,?,?,?,?,?)',
                    (aid, location, str(PureWindowsPath(self.ledger_roots[location]) / video.name),
                     video.name, medium, 30, disposal))

    def run_processing(self, **options):
        return process_library(self.config, self.db, self.root / 'candidates', self.root / 'covers',
                               database=self.database, **options)

    @staticmethod
    def make_tile(_ffmpeg, _pattern, _columns, _rows, destination, **_options):
        Image.new('RGB', (1440, 810), 'green').save(destination, format='JPEG')
        return True

    def test_a_missing_video_has_one_issue_and_incremental_sync_rechecks_the_restored_path(self):
        from peach.library_new_assets import pending

        self.config = replace(self.config, locations={'local': (self.ledger_roots['local'],)})
        (self.media / 'clip-2.mp4').unlink()
        video = self.media / 'clip-1.mp4'
        video.unlink()
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True), \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile), \
                patch('peach.library_processing._finish_collection', return_value={}):
            first = self.run_processing(asset_ids=[1])
            self.assertEqual(pending(self.db), [])
            video.write_bytes(b'replacement video')
            retried = self.run_processing(incremental=True)
        self.assertEqual(first['issue_count'], 1)
        self.assertEqual(first['issue_preview'][0]['message_code'], 'errors.libraryProcessing.mediaInaccessible')
        self.assertEqual(first['retryable_asset_ids'], [1])
        self.assertEqual(retried['asset_ids'], [1])
        self.assertEqual((retried['status'], retried['issue_preview'], retried['previews']), ('complete', [], 1))
        self.assertNotEqual(first['job_id'], retried['job_id'])
        self.assertTrue(Path(first['issues_log']).is_file())

    def test_a_completed_metadata_checkpoint_keeps_an_unfinished_preview_pending(self):
        from peach.library_new_assets import pending, remember

        remember(self.db, ids=[1])
        state = {'retryable_asset_ids': [1], 'issue_count': 1}
        checkpoints = library_processing._LibraryCheckpoints(state, None, self.database, self.db)
        row = {'id': 1, 'path': str(PureWindowsPath(self.ledger_roots['local']) / 'clip-1.mp4')}
        checkpoints.queue_metadata(row, ['evidence'], issues_before=1)
        checkpoints.commit_metadata(lambda **_args: None)
        self.assertTrue(state['completed_metadata'])
        self.assertEqual(pending(self.db), [1])

    def test_selected_completion_generates_a_snapshot_without_scanning_or_cloud_reads(self):
        reports = []
        with patch('peach.library_processing.scan_location') as scan, \
                patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True) as capture, \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile), \
                patch('peach.library_processing._finish_collection', return_value={}), \
                patch('peach.library_processing.root_online', return_value=True) as online:
            result = self.run_processing(asset_ids=[1], report=reports.append)
        scan.assert_not_called()
        self.assertEqual(capture.call_count, 9)
        online.assert_called_once_with(self.media)
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['previews'], 1)
        self.assertEqual(result['requested_stage'], 'all')
        self.assertEqual(result['asset_ids'], [1])
        self.assertTrue(any(row.get('current_action') == 'generating_preview' for row in reports))
        with self.database.read_connection() as connection:
            snapshot = connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0]
            self.assertIsNone(connection.execute('SELECT snapshot_path FROM asset WHERE id=2').fetchone()[0])
        self.assertTrue(Path(snapshot).is_relative_to(self.root / 'generated' / 'snapshots'))
        self.assertTrue(Path(snapshot).is_file())
        with patch('peach.frame_capture.capture_with_retry') as capture:
            second = self.run_processing(stage='previews')
        self.assertEqual(second['previews'], 0)
        self.assertEqual(second['status'], 'complete')
        capture.assert_not_called()

    def cloud_clip(self, *, cost):
        """把 2 号放进真实可读的网盘挂载目录，目录的流量保护按 `cost` 设。"""
        from dataclasses import replace
        mount = self.root / 'unmounted-cloud'
        mount.mkdir(exist_ok=True)
        (mount / 'clip-2.mp4').write_bytes(b'video')
        self.config = replace(self.config, media_costs={self.ledger_roots['pikpak']: cost})
        self.enterContext(patch('peach.settings_file.active', return_value=self.config))

    def test_unprotected_cloud_directory_gets_previews_like_local(self):
        self.cloud_clip(cost='free')
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True), \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile):
            result = self.run_processing(stage='previews')
        self.assertEqual((result['status'], result['previews']), ('complete', 2))
        with self.database.read_connection() as connection:
            snapshot = connection.execute('SELECT snapshot_path FROM asset WHERE id=2').fetchone()[0]
        self.assertTrue(Path(snapshot).is_relative_to(self.root / 'generated' / 'snapshots' / 'pikpak'))

    def test_protected_directory_is_read_only_with_an_explicit_grant(self):
        self.cloud_clip(cost='metered')
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True) as capture, \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile):
            skipped = self.run_processing(stage='previews', asset_ids=[2])
            self.assertEqual((skipped['previews'], capture.call_count), (0, 0))
            granted = self.run_processing(stage='previews', asset_ids=[2], allow_metered=True)
        self.assertEqual((granted['status'], granted['previews']), ('complete', 1))
        self.assertTrue(granted['allow_metered'])

    def test_metered_grant_only_covers_named_videos_for_previews(self):
        from peach.web_library_processing import _metered_grant
        self.assertTrue(_metered_grant({'allow_metered': True}, 'previews', [2]))
        self.assertFalse(_metered_grant({}, 'previews', None))
        for body, stage, ids in (({'allow_metered': True}, 'collect', [2]),
                                 ({'allow_metered': True}, 'all', [2]),
                                 ({'allow_metered': True}, 'previews', None),
                                 ({'allow_metered': 'yes'}, 'previews', [2])):
            with self.subTest(stage=stage, ids=ids), self.assertRaises(ValueError):
                _metered_grant(body, stage, ids)

    def test_one_video_reuses_decode_probe_for_all_nine_frames(self):
        from peach import frame_capture, hardware_transcode
        from peach.media_io import file_stat
        ffmpeg = self.root / ('ffmpeg.exe' if os.name == 'nt' else 'ffmpeg')
        ffmpeg.write_bytes(b'fixture')
        ffmpeg.with_name('ffprobe' + ffmpeg.suffix).write_bytes(b'fixture')
        self.resolver.ffmpeg.return_value = SimpleNamespace(path=ffmpeg)
        timestamps = []

        def capture(_ffmpeg, _source, timestamp, destination, **options):
            timestamps.append(timestamp)
            self.assertEqual(options['input_options'], ('-hwaccel', 'd3d11va'))
            Image.new('RGB', (480, 270), 'green').save(destination, format='JPEG')
            return True, ''

        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.hardware_transcode.sys.platform', 'win32'), \
                patch.object(hardware_transcode, '_d3d11va_ready', return_value=True), \
                patch.object(hardware_transcode, '_frame_codec', return_value='hevc'), \
                patch('peach.media_processing_policy.acceleration', return_value='auto'), \
                patch('peach.media_io.file_stat', wraps=file_stat) as reads, \
                patch.object(frame_capture, 'capture_frame', side_effect=capture), \
                patch.object(frame_capture, 'tile_frames', side_effect=self.make_tile):
            result = self.run_processing(stage='previews')
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['previews'], 1)
        self.assertEqual(len(set(timestamps)), 9)
        self.assertEqual(reads.call_count, 1)
        with self.database.read_connection() as connection:
            snapshot = connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0]
        self.assertTrue(Path(snapshot).is_file())

    def test_preview_only_leaves_candidates_and_sources_untouched(self):
        factory = Mock(side_effect=AssertionError('外部资料不属于预览任务'))
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True), \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile), \
                patch('peach.library_processing._finish_collection') as finish:
            result = self.run_processing(stage='previews', provider_factory=factory)
        self.assertEqual(result['total'], 1)
        self.assertEqual(result['previews'], 1)
        self.assertFalse((self.root / 'candidates').exists())
        finish.assert_not_called()
        factory.assert_not_called()
        self.assertEqual([(step['id'], step['status']) for step in result['steps']],
                         [('sources', 'complete'), ('inspect', 'complete'), ('media', 'complete')])

    def test_missing_ffmpeg_is_retryable_and_collection_can_finish_its_work(self):
        self.resolver.ffmpeg.return_value = None
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.library_processing._finish_collection', return_value={'auto_applied': 2}) as finish:
            result = self.run_processing(stage='collect', asset_ids=[1])
        finish.assert_called_once()
        self.assertEqual(result['auto_applied'], 2)
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(result['retryable_asset_ids'], [1])
        issue = json.loads(Path(result['issues_log']).read_text(encoding='utf-8').splitlines()[0])
        self.assertEqual(issue['failed_action'], 'generating_preview')
        self.assertIn('FFmpeg', result['issue_preview'][0]['message'])

    def test_metadata_only_never_extracts_frames(self):
        with patch('peach.library_processing._generate_previews') as generate, \
                patch('peach.library_processing._finish_collection', return_value={}):
            result = self.run_processing(stage='metadata', asset_ids=[1])
        generate.assert_not_called()
        self.assertEqual(result['previews'], 0)
        self.assertEqual(result['status'], 'complete')

    def test_management_mode_keeps_collection_and_suppresses_automatic_previews(self):
        from peach.media_processing_policy import save
        save(self.config.directory('state'), True)
        with patch('peach.library_processing._generate_previews', side_effect=AssertionError('不应抽帧')), \
                patch('peach.library_processing._finish_collection', return_value={}) as finish:
            result = self.run_processing(stage='collect', asset_ids=[1])
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['previews'], 0)
        finish.assert_called_once()
        with self.assertRaisesRegex(ValueError, '视频预览生成已关闭'):
            self.run_processing(stage='previews', asset_ids=[1])

    def test_local_preview_is_available_when_online_collection_starts(self):
        with self.database.write_transaction() as connection:
            connection.execute("UPDATE asset SET code='ABW-358' WHERE id=1")
        def collect(*_args, **_kwargs):
            with self.database.read_connection() as connection:
                path = connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0]
            self.assertTrue(Path(path).is_file())
            return [], 0
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True), \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile), \
                patch('peach.metadata_amane.ensure'), \
                patch('peach.library_processing._RemoteSession.collect', side_effect=collect) as online, \
                patch('peach.library_processing._finish_collection', return_value={}):
            result = self.run_processing(stage='collect', asset_ids=[1])
        online.assert_called_once()
        self.assertEqual(result['previews'], 1)
        with self.database.read_connection() as connection:
            path = connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0]
        self.assertTrue(Path(path).is_file())

    def test_inspection_uses_measured_rows_and_removes_ads_before_preview_or_metadata(self):
        events = []
        with self.database.write_transaction() as connection:
            connection.execute("UPDATE asset SET duration=NULL,code='ABW-358' WHERE id=1")
            connection.execute("INSERT INTO asset(id,location,path,name,medium,size,duration,creator,code) "
                "VALUES(5,'local',?,'附件.mp4','video',1048576,NULL,'bbsxv.xyz','ABC-123')",
                (str(PureWindowsPath(self.ledger_roots['local']) / 'bbsxv.xyz-ABC-123' / '附件.mp4'),))
        def probe(_ffprobe, path, _timeout):
            events.append('probe')
            return (10 if path.endswith('附件.mp4') else 1800), 1920, 1080, 'h264', 30, None
        def previews(_config, rows, *_args, **_options):
            events.append('preview')
            self.assertEqual([(row['id'], row['duration']) for row in rows], [(1, 1800)])
        def collect(*_args, **_options):
            events.append('metadata')
            return [], 0
        self.resolver.ffprobe.return_value = SimpleNamespace(path=Path('test-ffprobe'))
        with patch('peach.media_probe.probe_file', side_effect=probe), \
                patch('peach.media_probe.resolve_case_insensitive', str), \
                patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.library_processing._generate_previews', side_effect=previews), \
                patch('peach.metadata_amane.ensure'), \
                patch('peach.library_processing._RemoteSession.collect', side_effect=collect), \
                patch('peach.library_processing._finish_collection', return_value={}):
            result = self.run_processing(stage='collect', asset_ids=[1, 5])
        self.assertEqual(events, ['probe', 'probe', 'preview', 'metadata'])
        self.assertEqual((result['status'], result['junk_isolated']), ('complete', 1))
        with self.database.read_connection() as connection:
            self.assertEqual(connection.execute('SELECT disposal FROM asset WHERE id=5').fetchone()[0], 'trash')

    def test_metadata_stage_inspects_known_evidence_without_reading_video(self):
        with self.database.write_transaction() as connection:
            connection.execute("UPDATE asset SET name='点击进入.mp4',size=1000 WHERE id=1")
        with patch('peach.library_processing.probe_unmeasured') as probe, \
                patch('peach.library_processing._generate_previews') as previews, \
                patch('peach.library_processing._RemoteSession.collect') as collect, \
                patch('peach.library_processing._finish_collection', return_value={}):
            result = self.run_processing(stage='metadata', asset_ids=[1])
        self.assertEqual((result['status'], result['junk_isolated']), ('complete', 1))
        probe.assert_not_called()
        previews.assert_not_called()
        collect.assert_not_called()

    def test_failed_tiling_leaves_no_registered_or_partial_snapshot(self):
        import subprocess
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True), \
                patch('peach.frame_capture.tile_frames', side_effect=subprocess.TimeoutExpired('ffmpeg', 60)):
            result = self.run_processing(stage='previews')
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(result['retryable_asset_ids'], [1])
        self.assertIn('超时', result['issue_preview'][0]['message'])
        self.assertFalse(list((self.root / 'generated').rglob('*.jpg')))
        with self.database.read_connection() as connection:
            self.assertIsNone(connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0])

    def test_frame_failure_evidence_is_saved_and_included_in_the_support_zip(self):
        import io
        import zipfile
        from peach import support_bundle

        def fail(_ffmpeg, video, _timestamp, _destination, *, diagnostics, timeout, decode_options):
            self.assertEqual(decode_options, ())
            self.assertGreater(timeout, 0)
            self.assertLessEqual(timeout, 45)
            diagnostics.update(reason='ffmpeg_error', returncode=69, timestamp_seconds=2.4667,
                               timeout_seconds=timeout, attempts=[],
                               stderr=f'Error decoding {video}\nInvalid data token=private-token')
            return False

        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', side_effect=fail):
            result = self.run_processing(stage='previews', asset_ids=[1])
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(result['retryable_asset_ids'], [1])
        issue = json.loads(Path(result['issues_log']).read_text(encoding='utf-8').splitlines()[0])
        detail = issue['diagnostics']
        self.assertEqual(detail['returncode'], 69)
        self.assertEqual(detail['frame_index'], 0)
        self.assertEqual(detail['duration_seconds'], 30)
        self.assertIn('Invalid data', detail['stderr'])
        self.assertNotIn(str(self.media), detail['stderr'])
        self.assertNotIn('private-token', detail['stderr'])
        self.assertIn('导出诊断报告', issue['message'])
        with patch.object(support_bundle.error_reporting, 'log_directories', return_value=[]):
            payload = support_bundle.bundle_bytes(config=self.config)
        with zipfile.ZipFile(io.BytesIO(payload)) as archive:
            evidence = json.loads(archive.read('processing/' + Path(result['issues_log']).name))
            state = json.loads(archive.read('processing/library-processing.json'))
        self.assertEqual(evidence['diagnostics'], detail)
        self.assertEqual(evidence['asset_id'], 1)
        self.assertEqual(evidence['title'], '<media>')
        self.assertNotIn(str(self.media), evidence['path'])
        self.assertEqual(state['retryable_asset_ids'], [1])
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True), \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile):
            retried = self.run_processing(stage='previews', asset_ids=[1])
        self.assertEqual(retried['status'], 'complete')
        self.assertEqual(retried['issue_count'], 0)
        self.assertEqual(retried['retryable_asset_ids'], [])

    def test_cells_in_an_undecodable_tail_take_earlier_frames(self):
        # 容器写 30 秒，实际只有前 9 秒解得出：靠后的格子先失败，再往前找到好帧。
        calls = []

        def capture(_ffmpeg, _video, timestamp, _destination, *, diagnostics, timeout, decode_options):
            calls.append(timestamp)
            if timestamp < 9:
                diagnostics.update(reason='success', returncode=0)
                return True
            diagnostics.update(reason='ffmpeg_error', returncode=234, attempts=[],
                               stderr='Could not open encoder before EOF')
            return False

        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', side_effect=capture), \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile):
            result = self.run_processing(stage='previews', asset_ids=[1])
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['previews'], 1)
        planned = [30 * (0.03 + 0.94 * (index + 0.5) / 9) for index in range(9)]
        healthy = [value for value in planned if value < 9]
        taken = [value for value in calls if value < 9]
        self.assertEqual(len(taken), 9)
        self.assertEqual(taken[:len(healthy)], healthy)
        self.assertGreater(len(calls), 9)
        with self.database.read_connection() as connection:
            snapshot = connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0]
        self.assertTrue(Path(snapshot).is_file())

    def test_healthy_video_extracts_each_cell_once(self):
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', return_value=True) as capture, \
                patch('peach.frame_capture.tile_frames', side_effect=self.make_tile):
            result = self.run_processing(stage='previews', asset_ids=[1])
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(capture.call_count, 9)

    def test_undecodable_video_still_fails_after_earlier_attempts(self):
        calls = []

        def fail(_ffmpeg, _video, timestamp, _destination, *, diagnostics, timeout, decode_options):
            calls.append(timestamp)
            diagnostics.update(reason='no_frame', returncode=0, attempts=[], stderr='')
            return False

        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', side_effect=fail):
            result = self.run_processing(stage='previews', asset_ids=[1])
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(result['retryable_asset_ids'], [1])
        detail = json.loads(Path(result['issues_log']).read_text(encoding='utf-8').splitlines()[0])['diagnostics']
        self.assertEqual((detail['frame_index'], detail['reason']), (0, 'no_frame'))
        earlier = [attempt['timestamp_seconds'] for attempt in detail['earlier_attempts']]
        self.assertTrue(earlier)
        self.assertEqual(calls[1:], earlier)
        self.assertEqual(earlier, sorted(earlier, reverse=True))
        self.assertLess(earlier[0], calls[0])
        with self.database.read_connection() as connection:
            self.assertIsNone(connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0])

    def test_timed_out_cell_does_not_retry_earlier_points(self):
        def slow(_ffmpeg, _video, timestamp, _destination, *, diagnostics, timeout, decode_options):
            diagnostics.update(reason='timeout', returncode=None, attempts=[], stderr='')
            return False

        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', side_effect=slow) as capture:
            result = self.run_processing(stage='previews', asset_ids=[1])
        self.assertEqual(result['status'], 'failed')
        self.assertEqual(capture.call_count, 1)

    def test_earlier_points_stay_inside_the_clip_and_move_backwards(self):
        from peach.library_processing import _earlier_timestamps
        self.assertEqual(_earlier_timestamps(27.5, 30), [13.75, 6.875, 1.5])
        # 0.1 秒的短片：0.5 秒那个保底点已经越过片尾，不再尝试。
        self.assertEqual(_earlier_timestamps(0.08, 0.1), [0.04, 0.02])
        # 首格本来就靠前：保底点不比上一次更早就跳过。
        self.assertEqual(_earlier_timestamps(2.4, 30), [1.2, 0.6])

    def test_selected_assets_fit_the_connection_parameter_limit(self):
        from peach.library_processing import _asset_selection
        connect = sqlite3.connect
        def limited_connection(*args, **kwargs):
            connection = connect(*args, **kwargs)
            connection.setlimit(sqlite3.SQLITE_LIMIT_VARIABLE_NUMBER, 1)
            return connection
        with patch('peach.library_processing.sqlite3.connect', side_effect=limited_connection):
            self.assertEqual(_asset_selection(self.db, [2, 1, 2]), [2, 1])
            for invalid in (3, 4, 99):
                with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                    _asset_selection(self.db, [2, 1, invalid])

    def test_selected_processing_queries_fit_the_connection_parameter_limit(self):
        from peach.library_processing import _chosen_asset_paths, _collection_rows
        from peach.processing_control import initial_estimate
        from peach.processing_traffic_plan import ledger_rows
        connect = sqlite3.connect
        def limited_connection(*args, **kwargs):
            connection = connect(*args, **kwargs)
            connection.setlimit(sqlite3.SQLITE_LIMIT_VARIABLE_NUMBER, 3)
            return connection
        selection = [2, 1] * 4
        with patch('peach.library_processing.sqlite3.connect', side_effect=limited_connection):
            with self.subTest(query='paths'):
                self.assertEqual(set(_chosen_asset_paths(self.db, selection)), {'local', 'pikpak'})
            with self.subTest(query='collection'):
                rows, _ = _collection_rows(self.db, locations=self.config.locations,
                                           online_roots=(self.media,), asset_ids=selection)
                self.assertEqual([row['id'] for row in rows], [1])
            with self.subTest(query='estimate'):
                estimate = initial_estimate(self.config, self.db, 'all', selection, mode='high')
                self.assertEqual(estimate['estimate_file_count'], 2)
            with self.subTest(query='traffic'):
                self.assertEqual({row['id'] for row in ledger_rows(self.db, selection)}, {1, 2})
                self.assertEqual(ledger_rows(self.db, []), [])

    def test_selected_assets_require_active_videos(self):
        for selection in ([], [True], [0], [-1], ['1'], '1', [99], [3], [4]):
            with self.subTest(selection=selection), self.assertRaises(ValueError), \
                    patch('peach.library_processing.scan_location') as scan:
                self.run_processing(asset_ids=selection)
            scan.assert_not_called()
        with self.assertRaises(ValueError):
            self.run_processing(asset_ids=[1], retry_ids=[1])

    def test_stop_during_extraction_registers_no_snapshot(self):
        alive = [True]
        def capture(*_args, **_kwargs):
            alive[0] = False
            return True
        with patch('peach.library_processing.FFmpegResolver', return_value=self.resolver), \
                patch('peach.frame_capture.capture_with_retry', side_effect=capture), \
                self.assertRaises(InterruptedError):
            self.run_processing(stage='previews', active=lambda: alive[0])
        with self.database.read_connection() as connection:
            self.assertIsNone(connection.execute('SELECT snapshot_path FROM asset WHERE id=1').fetchone()[0])
        self.assertFalse(list((self.root / 'generated').rglob('*.jpg')))

    def test_web_request_preserves_preview_scope_when_retrying(self):
        from peach.web_library_processing import w_library_processing
        previous = {'job_id': 'old', 'status': 'failed', 'requested_stage': 'previews',
                    'retryable_asset_ids': [1]}
        job = SimpleNamespace(snapshot=lambda: None, update=lambda *_args, **_kwargs: None,
                              start=lambda work, restart, initial, recovery: (work('new'), initial)[1])
        contract = SimpleNamespace(db_path=self.db, database=self.database,
                                   candidate_root=self.root / 'candidates', cover_root=self.root / 'covers',
                                   library_processing_job=job, cache_bust=lambda: None)
        with patch('peach.web_library_processing.settings_file.active', return_value=self.config), \
                patch('peach.web_library_processing.snapshot', return_value=previous), \
                patch('peach.web_library_processing.process_library', return_value={'status': 'complete'}) as run:
            result = w_library_processing(contract, {'job_id': 'old', 'retry': []})
            self.assertEqual(result['requested_stage'], 'previews')
            self.assertEqual(run.call_args.kwargs['stage'], 'previews')
            self.assertEqual(run.call_args.kwargs['retry_ids'], [1])
            w_library_processing(contract, {'stage': 'collect', 'asset_ids': [1, 1]})
            self.assertEqual(run.call_args.kwargs['asset_ids'], [1])
            for selection in ([], None, [99], [True]):
                with self.subTest(selection=selection), self.assertRaises(ValueError):
                    w_library_processing(contract, {'asset_ids': selection})

    def test_preview_checkpoint_restarts_only_unfinished_movies(self):
        from peach import library_processing
        with self.database.write_transaction() as connection:
            video = self.media / 'clip-5.mp4'
            video.write_bytes(b'video')
            connection.execute(
                "INSERT INTO asset(id,location,path,name,medium,duration) VALUES(5,'local',?,?, 'video',30)",
                (str(PureWindowsPath(self.ledger_roots['local']) / video.name), video.name))
        seen = []
        def capture(_config, row, _database, _resolver, *, progress):
            seen.append(row['id'])
            progress()
            if row['id'] == 5:
                raise InterruptedError('simulated service exit')
            return True
        with patch.object(library_processing, '_generate_preview', side_effect=capture):
            with self.assertRaises(InterruptedError):
                self.run_processing(stage='previews', asset_ids=[1, 5])
        saved = snapshot(self.config)
        self.assertEqual(saved['completed_previews'],
                         [f'1:{PureWindowsPath(self.ledger_roots["local"]) / "clip-1.mp4"}'])
        seen.clear()
        with patch.object(library_processing, '_generate_preview',
                          side_effect=lambda _c, row, *_a, **_k: seen.append(row['id']) or True):
            result = self.run_processing(stage='previews', asset_ids=[1, 5], resume_state=saved)
        self.assertEqual(seen, [5])
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['previews'], 2)

    def test_retry_checkpoint_records_only_current_problems_and_keeps_completed_previews(self):
        """定向重试保留成功检查点，并用本趟错误替换问题清单。"""
        state_file = self.root / 'download-processing' / '1.json'
        with patch.object(library_processing, '_generate_preview', side_effect=ValueError('first failure')):
            first = self.run_processing(stage='previews', asset_ids=[1], state_file=state_file)
        self.assertEqual(first['issue_count'], 1)
        log = Path(first['issues_log'])
        self.assertIn('first failure', log.read_text(encoding='utf-8'))
        with patch.object(library_processing, '_generate_preview', side_effect=ValueError('current failure')):
            second = self.run_processing(stage='previews', retry_ids=[1], state_file=state_file,
                                         resume_state=first)
        self.assertEqual((second['status'], second['issue_count']), ('failed', 1))
        self.assertEqual(second['retryable_asset_ids'], [1])
        issues = [json.loads(line) for line in log.read_text(encoding='utf-8').splitlines()]
        self.assertEqual([row['message'] for row in issues], ['current failure'])
        with patch.object(library_processing, '_generate_preview', return_value=True) as capture:
            complete = self.run_processing(stage='previews', retry_ids=[1], state_file=state_file,
                                           resume_state=second)
            self.assertEqual(capture.call_count, 1)
            capture.reset_mock()
            resumed = self.run_processing(stage='previews', retry_ids=[1], state_file=state_file,
                                          resume_state=complete)
            capture.assert_not_called()
        self.assertEqual((complete['status'], complete['issue_count'], complete['issue_preview']),
                         ('complete', 0, []))
        self.assertEqual(complete['retryable_asset_ids'], [])
        self.assertEqual(resumed['completed_previews'], complete['completed_previews'])
        self.assertEqual(resumed['previews'], 1)
        self.assertFalse(log.exists())

    def test_resume_checkpoint_keeps_problems_from_the_same_processing_attempt(self):
        with patch.object(library_processing, '_generate_preview', side_effect=ValueError('preview failure')):
            first = self.run_processing(stage='previews', asset_ids=[1])
        with patch.object(library_processing, '_generate_preview', return_value=True):
            resumed = self.run_processing(stage='previews', asset_ids=[1], resume_state=first)
        self.assertEqual((resumed['status'], resumed['issue_count']), ('failed', 1))
        self.assertEqual(resumed['issue_preview'], first['issue_preview'])

    def test_real_local_video_produces_a_snapshot_and_card_poster(self):
        import subprocess
        from peach.ffmpeg import FFmpegResolver
        from peach.previews import PreviewService
        from peach.repository import LedgerRepository
        resolver = FFmpegResolver(self.config.directory('tools') / 'ffmpeg')
        choice = resolver.ffmpeg()
        if choice is None or resolver.ffprobe() is None:
            self.skipTest('需要 FFmpeg 和 ffprobe')
        video = self.media / 'clip-1.mp4'
        subprocess.run([str(choice.path), '-y', '-v', 'error', '-f', 'lavfi',
                        '-i', 'testsrc2=size=320x180:rate=10', '-t', '3', '-an',
                        '-c:v', 'mpeg4', str(video)], capture_output=True, check=True, timeout=30)
        with self.database.write_transaction() as connection:
            connection.execute('UPDATE asset SET duration=NULL WHERE id=1')
        result = self.run_processing(stage='previews')
        self.assertEqual(result['status'], 'complete')
        self.assertEqual(result['previews'], 1)
        with self.database.read_connection() as connection:
            row = connection.execute('SELECT snapshot_path,duration FROM asset WHERE id=1').fetchone()
        self.assertGreater(row['duration'], 0)
        with Image.open(row['snapshot_path']) as image:
            self.assertEqual(image.size, (1440, 810))
        generated = self.root / 'generated'
        service = PreviewService(LedgerRepository(self.database), resolver, generated / 'snapshots',
                                 generated / 'posters', generated / 'avatars', generated / 'logos')
        with Image.open(service.poster(1)) as image:
            self.assertEqual(image.size, (480, 270))


class ProcessingLockTests(unittest.TestCase):
    """全库处理锁：用户发起的处理等锁，后台定向任务让路而不是报错。"""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        media = self.root / 'media'
        media.mkdir()
        prefix = str(media) if os.name == 'nt' else 'R:\\Media'
        self.config = PeachConfig(self.root, self.root / 'config.toml', present=True,
                                  locations={'local': (prefix,)}, mounts={'local': (str(media),)})
        self.enterContext(patch('peach.settings_file.active', return_value=self.config))
        self.db = fresh_ledger(self.root)
        self.database = LedgerDatabase(self.db)
        with self.database.write_transaction() as connection:
            for aid, code in ((1, 'ABW-358'), (2, 'ABW-359')):
                video = media / f'{code}.mp4'
                video.write_bytes(b'video')
                connection.execute('INSERT INTO asset(id,location,path,name,medium,code) VALUES(?,?,?,?,?,?)',
                                   (aid, 'local', str(PureWindowsPath(prefix) / video.name), video.name,
                                    'video', code))

    def test_a_user_can_cancel_while_waiting_for_the_processing_lock(self):
        stopped = threading.Event()
        errors = []
        provider = stub_provider()
        holder = FileLock(str(state_path(self.config)) + '.lock', timeout=0)
        holder.acquire()

        def user_run():
            try:
                process_library(self.config, self.db, self.root / 'generated', self.root / 'covers',
                                provider_factory=lambda: provider, database=self.database,
                                active=lambda: not stopped.is_set())
            except Exception as error:
                errors.append(error)

        with patch('peach.library_processing.LOCK_RETRY_SECONDS', 0.01):
            thread = threading.Thread(target=user_run)
            thread.start()
            until = time.monotonic() + HUNG_THREAD_SECONDS
            try:
                self.assertTrue(wait_while_running(library_processing._foreground_waiting, thread, until=until),
                                errors)
                stopped.set()
                thread.join(max(0.0, until - time.monotonic()))
                self.assertFalse(thread.is_alive())
            finally:
                stopped.set()
                holder.release()
                thread.join(max(0.0, until - time.monotonic()))
        self.assertEqual(len(errors), 1)
        self.assertIsInstance(errors[0], InterruptedError)
        self.assertFalse(library_processing._foreground_waiting())
        provider.query.assert_not_called()

    def test_a_background_collection_steps_aside_while_the_processing_lock_is_held(self):
        config, db, database = self.config, self.db, self.database
        provider = stub_provider()
        provider.query.return_value = {}
        output = self.root / 'state/upgrade-repairs/1.json'
        holder = FileLock(str(state_path(config)) + '.lock', timeout=0)
        holder.acquire()
        try:
            with self.assertRaises(ProcessingBusy) as caught:
                process_library(config, db, self.root / 'generated', self.root / 'covers', asset_ids=[1],
                                stage='collect', state_file=output, provider_factory=lambda: provider,
                                database=database)
            self.assertFalse(caught.exception.ready())
        finally:
            holder.release()
        self.assertTrue(caught.exception.ready())
        provider.query.assert_not_called()

    def test_a_user_run_waits_for_the_processing_lock_and_holds_background_work_back(self):
        config, db, database = self.config, self.db, self.database
        provider = stub_provider()
        provider.query.return_value = {}
        holder = FileLock(str(state_path(config)) + '.lock', timeout=0)
        holder.acquire()
        results, errors = [], []

        def user_run():
            try:
                results.append(process_library(config, db, self.root / 'generated', self.root / 'covers',
                                               provider_factory=lambda: provider, database=database))
            except Exception as error:
                errors.append(error)

        with patch('peach.library_processing.LOCK_RETRY_SECONDS', 0.01), \
                patch('peach.library_processing._enrich_finished_performers',
                      return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            thread = threading.Thread(target=user_run)
            thread.start()
            until = time.monotonic() + HUNG_THREAD_SECONDS
            try:
                self.assertTrue(wait_while_running(library_processing._foreground_waiting, thread, until=until),
                                (errors, results))
                with self.assertRaises(ProcessingBusy):
                    process_library(config, db, self.root / 'generated', self.root / 'covers', asset_ids=[1],
                                    stage='collect', state_file=self.root / 'state/upgrade-repairs/1.json',
                                    provider_factory=lambda: provider, database=database)
            finally:
                holder.release()
                thread.join(max(0.0, until - time.monotonic()))
        self.assertFalse(thread.is_alive())
        self.assertEqual(errors, [])
        self.assertNotEqual(results[0].get('outcome'), 'interrupted')
        self.assertEqual(sorted({call.args[0] for call in provider.query.call_args_list}), ['ABW-358', 'ABW-359'])
        self.assertFalse(library_processing._foreground_waiting())

    def test_a_running_background_collection_yields_to_a_user_run_at_its_next_checkpoint(self):
        config, db, database = self.config, self.db, self.database
        entered, proceed = threading.Event(), threading.Event()
        stopping = threading.Event()

        processing_lock = library_processing._processing_lock

        @contextmanager
        def pause_background(config, *, background, active):
            with processing_lock(config, background=background, active=active) as locked_active:
                if background:
                    entered.set()
                    proceed.wait()
                yield locked_active

        provider = stub_provider()
        provider.query.return_value = {}
        background, user = [], []

        def run(sink, **options):
            try:
                sink.append(process_library(config, db, self.root / 'generated', self.root / 'covers',
                                            provider_factory=lambda: provider, database=database,
                                            active=lambda: not stopping.is_set(), **options))
            except Exception as error:
                sink.append(error)

        with patch('peach.library_processing.LOCK_RETRY_SECONDS', 0.01), \
                patch('peach.library_processing._processing_lock', pause_background), \
                patch('peach.library_processing._enrich_finished_performers',
                      return_value={'aliases': 0, 'avatars': 0, 'conflicts': 0, 'failed': 0}):
            first = threading.Thread(target=run, args=(background,), kwargs=dict(
                asset_ids=[1, 2], stage='collect', state_file=self.root / 'state/upgrade-repairs/1.json'))
            threads = [first]
            first.start()
            until = time.monotonic() + HUNG_THREAD_SECONDS
            try:
                self.assertTrue(wait_while_running(entered.is_set, first, until=until),
                                f'后台处理尚未取得锁，实际结果：{background!r}')
                second = threading.Thread(target=run, args=(user,))
                second.start()
                threads.append(second)
                self.assertTrue(wait_while_running(library_processing._foreground_waiting, second, until=until),
                                f'用户处理没有排上等锁，实际结果：{user!r}')
                proceed.set()
                for thread in threads:
                    thread.join(max(0.0, until - time.monotonic()))
                    self.assertFalse(thread.is_alive())
            finally:
                stopping.set()
                proceed.set()
                for thread in threads:
                    thread.join()
        self.assertIsInstance(background[0], ProcessingBusy)
        self.assertIsInstance(user[0], dict)
        self.assertNotEqual(user[0].get('outcome'), 'interrupted')
