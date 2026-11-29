"""已声明来源的官方移动：冲突、成员核验、确定性拒绝与状态未知、路径边界。"""
import ssl
import unittest
from pathlib import PureWindowsPath
from types import SimpleNamespace
from unittest.mock import MagicMock, Mock, call, patch
from urllib.parse import unquote, urlsplit

import httpx
import grpc

from peach.organize_clouddrive import (ACCEPTED, DAV_ORIGIN, REJECTED, MoveNotExecuted, PikPakDav,
                                       UnconfirmedMove)
from peach import downloads_clouddrive_pb2 as pb, organize_clouddrive
from peach.task_retry import transient_delay
from peach.os_errors import UserFileNotFoundError

MAPPING = organize_clouddrive.PikPakPaths('A:\\', '/Pikpak')


class Status(grpc.RpcError):
    def __init__(self, code):
        self._code = code

    def code(self):
        return self._code


class ConfiguredPaths(unittest.TestCase):
    def setUp(self):
        self.mapping = organize_clouddrive.PikPakPaths('P:\\Library', '/My cloud/Movies', '/Movies')

    def test_parent_creation_keeps_server_retry_after_but_stops_for_authentication(self):
        for status, delay in ((429, 1200), (503, 1200), (401, None), (403, None)):
            with self.subTest(status=status), httpx.Client(transport=httpx.MockTransport(
                    lambda request, status=status: httpx.Response(status, headers={'Retry-After': '1200'}))) as http:
                dav = PikPakDav(http, self.mapping, Mock(), listing=lambda path: [], rename=Mock(), move_remote=Mock())
                with self.assertRaises(OSError) as failure:
                    dav.ensure_parent('P:\\Library\\new\\film.mp4')
                self.assertEqual(transient_delay(failure.exception), delay)

    def test_certificate_failure_does_not_become_a_retryable_file_error(self):
        error = httpx.ConnectError('证书校验失败')
        error.__cause__ = ssl.SSLCertVerificationError('证书不可信')
        with httpx.Client(transport=httpx.MockTransport(Mock(side_effect=error))) as http:
            dav = PikPakDav(http, self.mapping, Mock(), listing=lambda path: [], rename=Mock(), move_remote=Mock())
            with self.assertRaises(OSError) as failure:
                dav.ensure_parent('P:\\Library\\new\\film.mp4')
            self.assertIsNone(transient_delay(failure.exception))

    def test_directory_network_failure_retries_but_permission_failure_stops(self):
        for code, delay in ((grpc.StatusCode.UNAVAILABLE, 0), (grpc.StatusCode.DEADLINE_EXCEEDED, 0),
                            (grpc.StatusCode.PERMISSION_DENIED, None)):
            with self.subTest(code=code):
                stream = Mock()
                stream.__iter__ = Mock(side_effect=Status(code))
                cloud = Mock(token='test-token')
                cloud.channel.unary_stream.return_value.return_value = stream
                with self.assertRaises(OSError) as failure:
                    organize_clouddrive._cloud_listing(cloud, 'P:\\Library', self.mapping)
                self.assertEqual(transient_delay(failure.exception), delay)
                stream.cancel.assert_called_once()

    def test_custom_drive_subdirectory_and_remote_name(self):
        self.assertEqual(self.mapping.cloud_path('p:\\library\\人名\\a.mp4'), '/My cloud/Movies/人名/a.mp4')
        self.assertEqual(self.mapping.dav_path('P:\\Library\\人名\\a.mp4'), '/Movies/人名/a.mp4')
        dav = PikPakDav(Mock(), self.mapping, Mock(), listing=Mock(), rename=Mock(), move_remote=Mock())
        self.assertEqual(unquote(dav.url('P:\\Library\\a b.mp4')), DAV_ORIGIN + '/Movies/a b.mp4')
        dav.ensure_parent('P:\\Library\\a.mp4')
        dav.listing.assert_not_called()

    def test_paths_outside_the_declared_directory_are_rejected(self):
        for path in ('A:\\a.mp4', 'P:\\LibraryOther\\a.mp4', 'P:\\Library\\..\\a.mp4',
                     'P:Library\\a.mp4', 'P:\\Library\\a.mp4:secret'):
            with self.subTest(path=path), self.assertRaises(ValueError):
                self.mapping.cloud_path(path)

    def test_mapping_comes_from_the_samples_declared_root(self):
        roots = {'pikpak': ('P:\\Library', 'Q:\\Second')}
        prefixes = (organize_clouddrive.CloudPrefix('/My cloud/Movies', 'P:\\Library'),
                    organize_clouddrive.CloudPrefix('/Another account', 'Q:\\Second'))
        selected = organize_clouddrive._configured_paths('Q:\\Second\\a.mp4', roots, prefixes)
        self.assertEqual((selected.root, selected.remote), ('Q:\\Second', '/Another account'))
        for mappings in ((), prefixes + (organize_clouddrive.CloudPrefix('/Duplicate', 'Q:\\Second'),)):
            with self.subTest(mappings=mappings), self.assertRaises(ValueError):
                organize_clouddrive._configured_paths('Q:\\Second\\a.mp4', roots, mappings)

    def test_protocol_requests_use_the_configured_remote_directory(self):
        cloud = Mock(token='test-token')
        cloud.channel.unary_unary.return_value.return_value = SimpleNamespace(success=True)
        organize_clouddrive._move_remote(cloud, 'P:\\Library\\old\\a.mp4',
                                        'P:\\Library\\new\\a.mp4', self.mapping)
        request = cloud.channel.unary_unary.return_value.call_args.args[0]
        self.assertEqual(list(request.theFilePaths), ['/My cloud/Movies/old/a.mp4'])
        self.assertEqual(request.destPath, '/My cloud/Movies/new')
        organize_clouddrive._rename_remote(cloud, 'P:\\Library\\old\\a.mp4',
                                          'P:\\Library\\old\\b.mp4', self.mapping)
        request = cloud.channel.unary_unary.return_value.call_args.args[0]
        self.assertEqual((request.path, request.newName), ('/My cloud/Movies/old/a.mp4', 'b.mp4'))

    def test_custom_root_directory_listing_stays_within_mapping(self):
        cloud = Mock(token='test-token')
        stream = OfficialDirectoryEvidence.Stream([
            SimpleNamespace(fullPathName='/My cloud/Movies/a.mp4', size=20, isDirectory=False)])
        cloud.channel.unary_stream.return_value.return_value = stream
        self.assertEqual(organize_clouddrive._cloud_listing(cloud, 'P:\\Library', self.mapping),
                         [dict(path='P:\\Library\\a.mp4', size=20, directory=False)])
        request = cloud.channel.unary_stream.return_value.call_args.args[0]
        self.assertEqual(request.path, '/My cloud/Movies')
        self.assertTrue(stream.cancelled)

    def test_custom_root_authentication_checks_account_relative_path(self):
        cloud = Mock(token='test-token')
        cloud.channel.unary_unary.return_value.return_value = SimpleNamespace(
            directUrl=DAV_ORIGIN + '/Movies/a.mp4', userAgent='',
            additionalHeaders={'Authorization': 'test-credential'})
        headers = organize_clouddrive._download_headers(cloud, 'P:\\Library\\a.mp4', self.mapping)
        self.assertEqual(headers, {'Authorization': 'test-credential'})
        request = cloud.channel.unary_unary.return_value.call_args.args[0]
        self.assertEqual(request.path, '/My cloud/Movies/a.mp4')

    def test_declared_root_cannot_be_a_move_target(self):
        cloud = Mock(token='test-token')
        with self.assertRaises(ValueError):
            organize_clouddrive._move_remote(cloud, 'P:\\Library\\nested\\Library',
                                            'P:\\Library', self.mapping)
        cloud.channel.unary_unary.assert_not_called()


class AccountRootDiscovery(unittest.TestCase):
    remote = '/Renamed account/Movies'
    roots = {'pikpak': (r'P:\Library',)}
    sample = r'P:\Library\a.mp4'

    def setUp(self):
        prefix = organize_clouddrive.CloudPrefix(self.remote, self.roots['pikpak'][0])
        settings = self.enterContext(patch.object(organize_clouddrive, 'PushDiscoverySettings'))
        settings.return_value.load.return_value = SimpleNamespace(prefixes=(prefix,))
        credentials = self.enterContext(patch.object(organize_clouddrive, 'CredentialStore'))
        credentials.return_value.load.return_value = SimpleNamespace(values={'token': 'test-token'})
        downloads = self.enterContext(patch.object(organize_clouddrive, 'DownloadSettings'))
        downloads.return_value.load.return_value = SimpleNamespace(clouddrive_address='http://example.test')
        client = self.enterContext(patch.object(organize_clouddrive, 'CloudDriveClient'))
        self.cloud = client.return_value.__enter__.return_value
        self.cloud.root = '/'
        self.headers = self.enterContext(patch.object(organize_clouddrive, '_download_headers', return_value={}))
        self.enterContext(patch.object(organize_clouddrive, 'http_client'))

    @staticmethod
    def folder(full_path, *, cloud='WebDAV', account='one', directory=True, root=False, **fields):
        return pb.CloudDriveFile(fullPathName=full_path, isDirectory=directory, isCloudRoot=root,
                                 CloudAPI=pb.CloudAPI(name=cloud, userName=account, **fields))

    def mount_binding(self, *points, account='one'):
        root = '/Renamed account'
        folders = {self.remote: self.folder(self.remote, path=root), root: self.folder(root, root=True, account=account)}
        self.cloud.find.side_effect = folders.get
        self.cloud.token_info.return_value.permissions.allow_get_mounts = True
        self.cloud.call.return_value = pb.GetMountPointsResult(mountPoints=[
            pb.MountPoint(mountPoint=local, sourceDir=remote, isMounted=True) for local, remote in points])
        self.enterContext(patch.object(organize_clouddrive, 'translate_ledger_path', return_value=r'T:\Movies'))

    def test_verified_drive_mount_creates_and_checks_directory_without_download_credentials(self):
        self.mount_binding(('T:', '/Renamed account'))
        with patch.object(organize_clouddrive, '_cloud_listing', return_value=[]), \
                patch.object(organize_clouddrive, '_refresh_listing', return_value=[
                    dict(path=r'P:\Library\new', directory=True, size=0)]) as refresh, \
                organize_clouddrive.pikpak_drive(self.sample, self.roots, verify_mount=True) as drive:
            drive.ensure_parent(r'P:\Library\new\video.mp4')
            refresh.return_value = []
            with self.assertRaises(OSError):
                drive.ensure_parent(r'P:\Library\other\video.mp4')
        self.cloud.create_folder.assert_any_call('/Renamed account/Movies/new')
        self.headers.assert_not_called()

    def test_most_specific_mount_must_be_unique_and_match_the_cloud_path(self):
        points = (('T:', '/Other'), (r'T:\Movies', self.remote))
        self.mount_binding(*points)
        with organize_clouddrive.pikpak_drive(self.sample, self.roots, verify_mount=True):
            pass
        for point in (pb.MountPoint(mountPoint=r'T:\Movies', sourceDir=self.remote, isMounted=True),
                      pb.MountPoint(mountPoint=r'T:\Movies', sourceDir='/Foreign', isMounted=True)):
            with self.subTest(point=point.sourceDir):
                self.cloud.call.return_value = pb.GetMountPointsResult(mountPoints=[point,
                    pb.MountPoint(mountPoint=points[1][0], sourceDir=points[1][1], isMounted=True)])
                with self.assertRaises(ValueError), organize_clouddrive.pikpak_drive(
                        self.sample, self.roots, verify_mount=True):
                    pass
        self.headers.assert_not_called()

    def test_mount_evidence_rejects_another_account_and_a_nested_redirection(self):
        self.mount_binding(('T:', '/Renamed account'), (r'T:\Movies\other', '/Other'), account='two')
        with self.assertRaises(ValueError), organize_clouddrive.pikpak_drive(self.sample, self.roots, verify_mount=True):
            pass
        self.cloud.find.side_effect = {self.remote: self.folder(self.remote, path='/Renamed account'),
                                      '/Renamed account': self.folder('/Renamed account', root=True)}.get
        with organize_clouddrive.pikpak_drive(self.sample, self.roots, verify_mount=True) as drive:
            with self.assertRaises(ValueError):
                drive.settle_file(self.sample, r'P:\Library\other\a.mp4', {}, Mock())
        self.headers.assert_not_called()
        self.cloud.create_folder.assert_not_called()

    def test_unavailable_mount_listing_keeps_strict_download_authentication(self):
        self.mount_binding(('T:', '/Renamed account'))
        self.cloud.token_info.return_value.permissions.allow_get_mounts = False
        with organize_clouddrive.pikpak_drive(self.sample, self.roots, verify_mount=True):
            pass
        self.headers.assert_called_once()
        self.cloud.call.assert_not_called()

    def test_channel_uses_the_configured_webdav_account_subdirectory(self):
        self.cloud.find.return_value = self.folder(self.remote, path='/Renamed account')
        with patch.object(organize_clouddrive.organize, 'verified_renames') as registration:
            with organize_clouddrive.pikpak_drive(self.sample, self.roots) as dav:
                self.assertEqual(dav.url(self.sample), DAV_ORIGIN + '/Movies/a.mp4')
            registration.assert_not_called()
        self.cloud.find.assert_called_once_with(self.remote)
        self.assertEqual(self.headers.call_args.args[2].dav_root, '/Movies')

    def test_restricted_token_stops_before_account_discovery(self):
        self.cloud.root = '/Renamed account'
        with self.assertRaises(organize_clouddrive.UserValueError) as raised:
            with organize_clouddrive.pikpak_renames(self.sample, self.roots):
                pass
        self.assertEqual(raised.exception.code, 'errors.organizeClouddrive.tokenRootRestricted')
        self.cloud.find.assert_not_called()

    def test_subdirectory_without_account_path_uses_the_verified_parent_root(self):
        parent = '/Renamed account'
        self.cloud.find.side_effect = {self.remote: self.folder(self.remote),
                                       parent: self.folder(parent, root=True)}.__getitem__
        with organize_clouddrive.pikpak_drive(self.sample, self.roots) as dav:
            self.assertEqual(dav.url(self.sample), DAV_ORIGIN + '/Movies/a.mp4')
        self.assertEqual(self.cloud.find.call_args_list, [call(self.remote), call(parent)])
        self.cloud.call.assert_not_called()

    def test_an_unidentified_account_cannot_adopt_an_ancestor(self):
        self.cloud.find.return_value = self.folder(self.remote, account='')
        with self.assertRaises(organize_clouddrive.UserValueError) as raised:
            with organize_clouddrive.pikpak_drive(self.sample, self.roots):
                pass
        self.assertEqual(raised.exception.code, 'errors.organizeClouddrive.accountRootMissing')
        self.cloud.find.assert_called_once_with(self.remote)
        self.headers.assert_not_called()

    def test_source_must_be_the_exact_webdav_directory(self):
        for source in (self.folder('/Other', root=True), self.folder(self.remote, directory=False, root=True)):
            with self.subTest(source=source):
                self.cloud.find.return_value = source
                with self.assertRaises(organize_clouddrive.UserValueError) as raised:
                    with organize_clouddrive.pikpak_drive(self.sample, self.roots):
                        pass
                self.assertEqual(raised.exception.code, 'errors.organizeClouddrive.webdavSourceMissing')
                self.headers.assert_not_called()

    def test_subdirectory_requires_a_matching_directory_and_account_before_using_a_parent(self):
        parent = '/Renamed account'
        for candidate in (None, self.folder('/Other', root=True), self.folder(parent, directory=False, root=True),
                          self.folder(parent, cloud='115', root=True), self.folder(parent, account='two', root=True),
                          self.folder(parent, account='', root=True), self.folder(parent)):
            with self.subTest(candidate=candidate):
                self.cloud.find.side_effect = {self.remote: self.folder(self.remote), parent: candidate}.__getitem__
                with self.assertRaises(organize_clouddrive.UserValueError) as raised:
                    with organize_clouddrive.pikpak_drive(self.sample, self.roots):
                        pass
                self.assertEqual(raised.exception.code, 'errors.organizeClouddrive.accountRootMissing')
                self.headers.assert_not_called()


class OfficialMoves(unittest.TestCase):
    def setUp(self):
        self.entries = {'A:\\old': True, 'A:\\old\\film.mp4': 20, 'A:\\new': True}
        self.requests = []
        self.refresh = Mock()
        self.http = httpx.Client(transport=httpx.MockTransport(self.handle), follow_redirects=False)
        self.addCleanup(self.http.close)
        self.dav = PikPakDav(self.http, MAPPING, self.refresh, listing=self.listing,
                             rename=Mock(side_effect=self.relocate),
                             move_remote=Mock(side_effect=self.relocate))

    def handle(self, request):
        path = 'A:' + unquote(urlsplit(str(request.url)).path).replace('/', '\\').rstrip('\\')
        self.requests.append((request.method, path))
        if request.method != 'MKCOL':
            return httpx.Response(405)
        self.entries[path] = True
        return httpx.Response(201)

    def listing(self, path):
        if path != 'A:\\' and self.entries.get(path) is not True:
            raise UserFileNotFoundError('errors.organizeClouddrive.cloudParentMissing')
        return [dict(path=name, size=0 if value is True else value, directory=value is True)
                for name, value in self.entries.items()
                if name != path and str(PureWindowsPath(name).parent) == path]

    def relocate(self, source, target):
        for name in list(self.entries):
            if name == source or name.startswith(source + '\\'):
                self.entries[target + name[len(source):]] = self.entries.pop(name)
        return ACCEPTED

    def test_failed_step_continues_only_after_its_destination_is_visible(self):
        source, middle, target = r'A:\old\film.mp4', r'A:\old\title.mp4', r'A:\new\title.mp4'
        self.dav.account_id = 'verified'
        intent = dict(source=source, target=target, root=MAPPING.root, remote=MAPPING.remote,
                      dav_root=MAPPING.dav_root, size=20, step=0, account_id='verified')
        for evidence in ('source', 'wrong-account', 'both', 'wrong-size'):
            with self.subTest(evidence=evidence):
                self.entries = {source: 20, r'A:\old': True, r'A:\new': True}
                if evidence != 'source':
                    self.entries[middle] = 19 if evidence == 'wrong-size' else 20
                if evidence in ('wrong-account', 'wrong-size'):
                    self.entries.pop(source)
                self.dav.account_id = 'changed' if evidence == 'wrong-account' else 'verified'
                with self.assertRaises(UnconfirmedMove):
                    self.dav.settle_file(source, target, intent, Mock(), confirm_step=True)
                self.dav.rename.assert_not_called()
                self.dav.move_remote.assert_not_called()
        self.entries[middle] = 20
        self.dav.settle_file(source, target, intent, Mock(), confirm_step=True)
        self.dav.rename.assert_not_called()
        self.dav.move_remote.assert_called_once_with(middle, target)
        self.assertEqual(self.entries[target], 20)
        self.dav.settle_file(source, target, intent, Mock(), confirm_step=True)
        self.dav.move_remote.assert_called_once()
        self.assertIn(unittest.mock.call(r'A:\new'), self.refresh.call_args_list)

    def test_confirmed_first_step_requires_complete_evidence_from_every_route_parent(self):
        source, middle, target = r'A:\old\film.mp4', r'A:\old\title.mp4', r'A:\new\title.mp4'
        self.dav.account_id = 'verified'
        intent = dict(source=source, target=target, root=MAPPING.root, remote=MAPPING.remote,
                      dav_root=MAPPING.dav_root, size=20, step=0, account_id='verified')
        self.relocate(source, middle)
        self.entries.pop(r'A:\new')
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock(), confirm_step=True)
        self.assertFalse(self.requests)
        self.dav.move_remote.assert_not_called()

    def test_cross_directory_move_waits_for_converging_listings_after_a_negative_reply(self):
        source, middle, target = r'A:\old\film.mp4', r'A:\old\title.mp4', r'A:\new\title.mp4'
        moment = [0]
        def sleep(seconds):
            moment[0] += seconds
        self.dav.confirm_attempts = 4
        self.dav.move_remote = Mock(return_value=REJECTED)
        def listing(parent):
            if self.dav.move_remote.called:
                if moment[0] < 7:
                    self.entries[target] = 20
                elif moment[0] < 22:
                    self.entries.pop(middle, None)
                    self.entries.pop(target, None)
                elif moment[0] < 40:
                    raise organize_clouddrive.RetryableIOError('errors.organizeClouddrive.cloudListingUnavailable',
                                                               {'status': 'UNAVAILABLE'})
                else:
                    self.entries[target] = 20
            return self.listing(parent)
        self.dav.listing = listing
        with patch.object(organize_clouddrive.time, 'sleep', side_effect=sleep), \
                patch.object(organize_clouddrive.time, 'monotonic', side_effect=lambda: moment[0]):
            self.dav.settle_file(source, target, {}, Mock())
        self.assertGreaterEqual(moment[0], 40)
        self.assertLess(moment[0], 90)
        self.dav.rename.assert_called_once_with(source, middle)
        self.dav.move_remote.assert_called_once_with(middle, target)

    def test_denied_grpc_submission_cannot_confirm_a_concurrent_matching_target(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        self.dav.confirm_attempts = 4
        def denied(old, new):
            self.relocate(old, new)
            return grpc.StatusCode.PERMISSION_DENIED
        self.dav.move_remote = Mock(side_effect=denied)
        with patch.object(organize_clouddrive.time, 'sleep') as sleep, self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, {}, Mock())
        self.dav.move_remote.assert_called_once()
        sleep.assert_not_called()

    def test_file_readback_stops_immediately_for_an_unrelated_file_at_the_target(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        self.dav.confirm_attempts = 4
        def conflicting(old, new):
            self.entries[new] = 42
            return ACCEPTED
        self.dav.move_remote = Mock(side_effect=conflicting)
        with patch.object(organize_clouddrive.time, 'sleep') as sleep, self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, {}, Mock())
        sleep.assert_not_called()
        self.dav.move_remote.assert_called_once()

    def test_ambiguous_file_move_times_out_with_one_submission_and_a_saved_receipt(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        moment, intent = [0], {}
        self.dav.confirm_attempts = 4
        self.dav.move_remote = Mock(return_value=ACCEPTED)
        def sleep(seconds):
            moment[0] += seconds
        def listing(parent):
            if self.dav.move_remote.called and parent == r'A:\new':
                moment[0] += 4
                self.entries[target] = 20
            return self.listing(parent)
        self.dav.listing = listing
        with patch.object(organize_clouddrive.time, 'sleep', side_effect=sleep), \
                patch.object(organize_clouddrive.time, 'monotonic', side_effect=lambda: moment[0]), \
                self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock())
        self.assertGreaterEqual(moment[0], 70)
        self.assertLessEqual(moment[0], 90)
        self.assertEqual(intent['submitted_step'], 0)
        self.dav.move_remote.assert_called_once()

    def test_late_cloud_visibility_extends_only_readback_and_finishes_same_submission(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        self.dav.confirm_attempts = 4
        self.dav.move_remote = Mock(return_value=ACCEPTED)
        def delay(seconds):
            if seconds == 10:
                self.relocate(source, target)
        with patch.object(organize_clouddrive.time, 'sleep', side_effect=delay) as wait:
            self.dav.settle_file(source, target, {}, Mock())
        self.assertEqual([call.args[0] for call in wait.call_args_list], [2, 2, 2, 5, 10])
        self.dav.move_remote.assert_called_once_with(source, target)

    def test_unknown_submission_at_source_survives_worker_restart_without_resubmission(self):
        source, target = r'A:\old\film.mp4', r'A:\old\title.mp4'
        self.dav.rename = Mock(return_value=ACCEPTED)
        intent = {}
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock())
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, dict(intent), Mock())
        self.dav.rename.assert_called_once_with(source, target)
        self.relocate(source, target)
        self.dav.settle_file(source, target, dict(intent), Mock())
        self.dav.rename.assert_called_once()

    def test_settle_resumes_either_leg_without_repeating_a_completed_submission(self):
        source, middle, target = r'A:\old\film.mp4', r'A:\old\title.mp4', r'A:\new\title.mp4'
        for stopped_after in (middle, target):
            with self.subTest(stopped_after=stopped_after):
                self.entries = {source: 20, r'A:\old': True, r'A:\new': True}
                intent, persisted, calls = {}, {}, []

                def submit(old, new, receipt=persisted, submissions=calls, stop=stopped_after):
                    self.assertTrue(receipt)
                    submissions.append((old, new))
                    self.relocate(old, new)
                    if new == stop:
                        raise KeyboardInterrupt()
                    return ACCEPTED

                self.dav.rename = self.dav.move_remote = submit
                with self.assertRaises(KeyboardInterrupt):
                    self.dav.settle_file(source, target, intent, lambda state=intent, disk=persisted: disk.update(state))
                self.dav.settle_file(source, target, persisted, lambda: None)
                self.assertEqual(calls, [(source, middle), (middle, target)])
                self.assertEqual(self.entries[target], 20)

    def test_settle_preserves_evidence_when_both_paths_appear_or_mapping_changes(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        intent = {}

        def copy(old, new):
            self.entries[new] = self.entries[old]
            return ACCEPTED

        self.dav.move_remote.side_effect = copy
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock())
        with self.assertRaises(UnconfirmedMove):
            self.dav.restore_file(source, target, intent, Mock())
        self.entries.pop(source)
        self.dav.mapping = organize_clouddrive.PikPakPaths('A:\\', '/AnotherAccount')
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock(), verify_only=True)
        self.dav.move_remote.assert_called_once()

    def test_restore_undoes_only_the_legs_present_in_the_cloud(self):
        source, middle, target = r'A:\old\film.mp4', r'A:\old\title.mp4', r'A:\new\title.mp4'
        for stopped_after in (source, middle, target):
            with self.subTest(stopped_after=stopped_after):
                self.entries = {source: 20, r'A:\old': True, r'A:\new': True}
                intent, calls = {}, []

                def submit(old, new, stop=stopped_after):
                    if stop == source:
                        raise KeyboardInterrupt()
                    self.relocate(old, new)
                    if new == stop:
                        raise KeyboardInterrupt()
                    return ACCEPTED

                self.dav.rename = self.dav.move_remote = submit
                with self.assertRaises(KeyboardInterrupt):
                    self.dav.settle_file(source, target, intent, Mock())

                def restore(old, new, submissions=calls):
                    submissions.append((old, new))
                    self.relocate(old, new)
                    raise KeyboardInterrupt()

                self.dav.rename = self.dav.move_remote = restore
                while source not in self.entries:
                    with self.assertRaises(KeyboardInterrupt):
                        self.dav.restore_file(source, target, intent, Mock())
                self.dav.restore_file(source, target, intent, Mock())
                moves = [(target, middle)] if stopped_after == target else []
                if stopped_after != source:
                    moves.append((middle, source))
                self.assertEqual(calls, moves)
                self.assertEqual(self.entries[source], 20)

    def test_settle_file_refuses_a_collision_at_either_reserved_path(self):
        source, target = r'A:\old\film.mp4', r'A:\new\title.mp4'
        for occupied in (r'A:\old\title.mp4', target):
            with self.subTest(occupied=occupied):
                self.entries[occupied] = 20
                with self.assertRaises(FileExistsError):
                    self.dav.settle_file(source, target, {}, Mock())
                self.entries.pop(occupied)
        self.dav.rename.assert_not_called()
        self.dav.move_remote.assert_not_called()

    def test_settle_file_verification_never_submits_and_requires_original_size(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        intent = {}
        self.dav.move_remote.side_effect = None
        self.dav.move_remote.return_value = REJECTED
        with self.assertRaises(MoveNotExecuted):
            self.dav.settle_file(source, target, intent, Mock())
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock(), verify_only=True)
        self.relocate(source, target)
        self.entries[target] = 19
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock(), verify_only=True)
        self.entries[target] = 20
        self.dav.settle_file(source, target, intent, Mock(), verify_only=True)
        self.dav.move_remote.assert_called_once()

    def test_directory_creation_rejection_preserves_an_intermediate_move(self):
        source, middle, target = r'A:\old\film.mp4', r'A:\old\title.mp4', r'A:\new\title.mp4'
        intent = {}

        def stop_after_rename(old, new):
            self.relocate(old, new)
            raise KeyboardInterrupt()

        self.dav.rename.side_effect = stop_after_rename
        with self.assertRaises(KeyboardInterrupt):
            self.dav.settle_file(source, target, intent, Mock())
        self.entries.pop(r'A:\new')
        self.dav.create_folder = Mock(side_effect=organize_clouddrive.DownloadError(
            'rejected', 'errors.organizeClouddrive.folderNotConfirmed'))
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock())
        self.assertEqual(self.entries[middle], 20)
        self.dav.move_remote.assert_not_called()
        self.dav.create_folder.assert_called_once_with(r'A:\new')

    def test_receipt_refuses_a_replacement_account_and_accepts_a_legacy_receipt(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        self.dav.account_id = 'first-digest'
        intent = {}
        self.dav.settle_file(source, target, intent, Mock())
        self.dav.account_id = 'replacement-digest'
        with self.assertRaises(UnconfirmedMove):
            self.dav.restore_file(source, target, intent, Mock())
        intent.pop('account_id')
        self.dav.restore_file(source, target, intent, Mock())
        self.assertEqual(self.entries[source], 20)
        self.assertEqual(intent['account_id'], 'replacement-digest')

    def test_settle_case_only_rename_requires_the_cloud_spelling(self):
        source, target = r'A:\old\film.mp4', r'A:\old\FILM.mp4'
        self.dav.settle_file(source, target, {}, Mock())
        self.assertEqual(self.entries[target], 20)
        self.dav.rename.assert_called_once_with(source, target)

    def test_rename_reads_each_parent_once_per_observation_and_rechecks_after_save(self):
        source, target = r'A:\old\film.mp4', r'A:\old\title.mp4'
        self.dav.listing = Mock(wraps=self.listing)
        self.dav.settle_file(source, target, {}, Mock())
        observed = [call.args[0] for call in self.dav.listing.call_args_list]
        # 初次取证、写回执后的提交前核对、提交后的落点核验。
        self.assertEqual(observed.count(r'A:\old'), 3)
        self.assertEqual(self.entries[target], 20)
        self.relocate(target, source)
        self.dav.rename.reset_mock()
        def occupy():
            self.entries[target] = 42
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, {}, occupy)
        self.dav.rename.assert_not_called()

    def test_confirmation_retries_read_fresh_rows_and_submit_a_file_only_once(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        self.dav.confirm_attempts = 2
        self.dav.move_remote.side_effect = None
        self.dav.move_remote.return_value = ACCEPTED
        with patch.object(organize_clouddrive.time, 'sleep', side_effect=lambda _: self.relocate(source, target)) as wait:
            self.dav.settle_file(source, target, {}, Mock())
        wait.assert_called_once()
        self.dav.move_remote.assert_called_once_with(source, target)

    def test_confirmation_requires_a_complete_listing_of_both_changed_parents(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        def remove_old_directory(old, new):
            self.relocate(old, new)
            self.entries.pop(r'A:\old')
            return ACCEPTED
        self.dav.move_remote.side_effect = remove_old_directory
        intent = {}
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, intent, Mock())
        self.assertEqual(intent['size'], 20)
        for verify_only in (False, True):
            with self.subTest(verify_only=verify_only), self.assertRaises(UnconfirmedMove):
                self.dav.settle_file(source, target, intent, Mock(), verify_only=verify_only)
        self.dav.move_remote.assert_called_once_with(source, target)

    def test_missing_destination_parent_after_creation_stops_before_submission(self):
        source, target = r'A:\old\film.mp4', r'A:\new\film.mp4'
        def remove_new_parent():
            self.entries.pop(r'A:\new')
        self.dav.create_folder = Mock()
        with self.assertRaises(UnconfirmedMove):
            self.dav.settle_file(source, target, {}, remove_new_parent)
        self.dav.create_folder.assert_called_once_with(r'A:\new')
        self.dav.move_remote.assert_not_called()

    def test_official_move_preserves_size_and_refreshes_both_parents(self):
        self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.assertEqual(self.entries['A:\\new\\film.mp4'], 20)
        self.assertNotIn('A:\\old\\film.mp4', self.entries)
        self.dav.move_remote.assert_called_once_with('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.rename.assert_not_called()
        self.assertEqual({c.args[0] for c in self.refresh.call_args_list}, {'A:\\old', 'A:\\new'})

    def test_target_collision_never_submits_move(self):
        self.entries['A:\\new\\film.mp4'] = 40
        with self.assertRaises(FileExistsError):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.move_remote.assert_not_called()
        self.assertEqual(self.entries['A:\\new\\film.mp4'], 40)

    def test_rejected_submission_is_a_failure_with_the_source_in_place(self):
        self.dav.move_remote = Mock(return_value=REJECTED)
        self.dav.confirm_attempts = 4
        with patch.object(organize_clouddrive.time, 'sleep') as sleep, self.assertRaises(MoveNotExecuted):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.move_remote.assert_called_once()
        sleep.assert_not_called()
        self.assertEqual(self.entries['A:\\old\\film.mp4'], 20)

    def test_unchanged_source_after_the_confirmation_budget_is_a_failure(self):
        for status in (None, ACCEPTED):
            with self.subTest(status=status):
                self.dav.move_remote = Mock(return_value=status)
                self.dav.confirm_attempts = 4
                with patch.object(organize_clouddrive.time, 'sleep') as sleep, \
                        self.assertRaises(MoveNotExecuted):
                    self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
                self.dav.move_remote.assert_called_once()
                self.assertEqual(sleep.call_count, 3)
                self.assertEqual(self.entries['A:\\old\\film.mp4'], 20)

    def test_rename_acknowledgement_without_path_change_is_a_failure(self):
        self.dav.rename = Mock(return_value=ACCEPTED)
        with self.assertRaises(MoveNotExecuted):
            self.dav.move('A:\\old\\film.mp4', 'A:\\old\\title.mp4')
        self.dav.rename.assert_called_once()
        self.assertEqual(self.entries['A:\\old\\film.mp4'], 20)

    def test_same_parent_rename_uses_the_official_rename(self):
        self.dav.move('A:\\old\\film.mp4', 'A:\\old\\title.mp4')
        self.dav.rename.assert_called_once_with('A:\\old\\film.mp4', 'A:\\old\\title.mp4')
        self.dav.move_remote.assert_not_called()
        self.assertEqual(self.entries['A:\\old\\title.mp4'], 20)

    def test_collection_move_checks_all_members(self):
        self.dav.move('A:\\old', 'A:\\new\\old')
        self.assertEqual(self.entries['A:\\new\\old\\film.mp4'], 20)
        self.assertNotIn('A:\\old', self.entries)

    def test_incomplete_collection_stops_without_repeating_move(self):
        def lossy(source, target):
            self.relocate(source, target)
            self.entries.pop(target + '\\film.mp4')
            return ACCEPTED
        self.dav.move_remote = Mock(side_effect=lossy)
        with self.assertRaises(UnconfirmedMove):
            self.dav.move('A:\\old', 'A:\\new\\old')
        self.dav.move_remote.assert_called_once()

    def test_source_and_target_both_present_stop_the_batch(self):
        def copy(source, target):
            self.entries[target] = self.entries[source]
            return ACCEPTED
        self.dav.move_remote = Mock(side_effect=copy)
        with self.assertRaises(UnconfirmedMove):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.move_remote.assert_called_once()

    def test_source_and_target_both_absent_stop_the_batch(self):
        def lose(source, target):
            self.entries.pop(source)
            return None
        self.dav.move_remote = Mock(side_effect=lose)
        with self.assertRaises(UnconfirmedMove):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.move_remote.assert_called_once()

    def test_empty_collection_requires_destination_entry(self):
        del self.entries['A:\\old\\film.mp4']
        self.dav.move('A:\\old', 'A:\\new\\old')
        self.assertIs(self.entries['A:\\new\\old'], True)

    def test_nested_parent_is_created_in_order(self):
        self.dav.move('A:\\old\\film.mp4', 'A:\\deep\\nested\\film.mp4')
        self.assertEqual([r[1] for r in self.requests if r[0] == 'MKCOL'], ['A:\\deep', 'A:\\deep\\nested'])

    def test_cross_drive_is_rejected_before_network(self):
        with self.assertRaises(ValueError):
            self.dav.move('A:\\old\\film.mp4', 'R:\\film.mp4')
        self.assertFalse(self.requests)

    def test_cross_parent_rename_is_rejected_before_submission(self):
        with self.assertRaises(ValueError):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\title.mp4')
        self.dav.move_remote.assert_not_called()
        self.dav.rename.assert_not_called()
        self.assertFalse(self.requests)

    def test_unicode_path_is_utf8_percent_encoded(self):
        self.assertEqual(self.dav.url('A:\\创作者\\a b.mp4'), DAV_ORIGIN + '/%E5%88%9B%E4%BD%9C%E8%80%85/a%20b.mp4')

    def test_creator_handle_keeps_the_literal_at_sign(self):
        self.assertEqual(self.dav.url('A:\\old\\creator@handle'), DAV_ORIGIN + '/old/creator@handle')

    def test_delayed_listing_only_rechecks_the_single_submitted_move(self):
        self.dav.move_remote = Mock(return_value=ACCEPTED)
        self.dav.confirm_attempts = 4
        reads = 0
        def refresh(path):
            nonlocal reads
            reads += 1
            if reads == 3:
                self.entries['A:\\new\\film.mp4'] = self.entries.pop('A:\\old\\film.mp4')
        self.dav.refresh = refresh
        with patch.object(organize_clouddrive.time, 'sleep'):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.move_remote.assert_called_once()
        self.assertEqual(self.entries['A:\\new\\film.mp4'], 20)

    def test_cache_failure_after_submission_preserves_intent(self):
        self.dav.move_remote = Mock(return_value=ACCEPTED)
        self.dav.refresh = Mock(side_effect=OSError('connection refused'))
        with self.assertRaises(UnconfirmedMove):
            self.dav.move('A:\\old\\film.mp4', 'A:\\new\\film.mp4')
        self.dav.move_remote.assert_called_once()


class OfficialMoveProtocol(unittest.TestCase):
    def test_conflict_skip_and_false_optional_flags_are_encoded(self):
        cloud = Mock(token='test-token')
        cloud.channel.unary_unary.return_value.return_value = SimpleNamespace(success=True)
        self.assertEqual(organize_clouddrive._move_remote(cloud, 'A:\\old\\film.mp4', 'A:\\new\\film.mp4', MAPPING), ACCEPTED)
        request = cloud.channel.unary_unary.return_value.call_args.args[0]
        self.assertEqual(list(request.theFilePaths), ['/Pikpak/old/film.mp4'])
        self.assertEqual(request.destPath, '/Pikpak/new')
        self.assertEqual(request.conflictPolicy, 2)
        for flag in ('moveAcrossClouds', 'handleConflictRecursively'):
            self.assertTrue(request.HasField(flag))
            self.assertFalse(getattr(request, flag))

    def test_path_boundaries_stop_before_rpc(self):
        cloud = Mock(token='test-token')
        for target in ('R:\\film.mp4', 'A:\\new\\other.mp4', 'A:\\old\\film.mp4', 'A:\\new\\..\\film.mp4'):
            with self.subTest(target=target), self.assertRaises(ValueError):
                organize_clouddrive._move_remote(cloud, 'A:\\old\\film.mp4', target, MAPPING)
        for target in ('A:\\new\\title.mp4', 'R:\\old\\title.mp4'):
            with self.subTest(target=target), self.assertRaises(ValueError):
                organize_clouddrive._rename_remote(cloud, 'A:\\old\\film.mp4', target, MAPPING)
        cloud.channel.unary_unary.assert_not_called()

    def test_rpc_timeout_has_no_automatic_resubmission(self):
        for submit in (organize_clouddrive._move_remote, organize_clouddrive._rename_remote):
            with self.subTest(submit=submit.__name__):
                cloud = Mock(token='test-token')
                cloud.channel.unary_unary.return_value.side_effect = Status(grpc.StatusCode.DEADLINE_EXCEEDED)
                target = 'A:\\new\\film.mp4' if submit is organize_clouddrive._move_remote else 'A:\\old\\title.mp4'
                self.assertIsNone(submit(cloud, 'A:\\old\\film.mp4', target, MAPPING))
                cloud.channel.unary_unary.return_value.assert_called_once()

    def test_request_rejections_are_deterministic(self):
        for code in (grpc.StatusCode.INVALID_ARGUMENT, grpc.StatusCode.PERMISSION_DENIED):
            for submit, target in ((organize_clouddrive._move_remote, 'A:\\new\\film.mp4'),
                                   (organize_clouddrive._rename_remote, 'A:\\old\\title.mp4')):
                with self.subTest(code=code, submit=submit.__name__):
                    cloud = Mock(token='test-token')
                    cloud.channel.unary_unary.return_value.side_effect = Status(code)
                    self.assertEqual(submit(cloud, 'A:\\old\\film.mp4', target, MAPPING), code)

    def test_rename_reply_maps_to_submission_status(self):
        for success, expected in ((True, ACCEPTED), (False, REJECTED)):
            with self.subTest(success=success):
                cloud = Mock(token='test-token')
                cloud.channel.unary_unary.return_value.return_value = SimpleNamespace(success=success)
                self.assertEqual(organize_clouddrive._rename_remote(cloud, 'A:\\old\\film.mp4', 'A:\\old\\title.mp4', MAPPING), expected)
                request = cloud.channel.unary_unary.return_value.call_args.args[0]
                self.assertEqual((request.path, request.newName), ('/Pikpak/old/film.mp4', 'title.mp4'))

    def test_readback_rpcs_use_the_remaining_deadline_and_stop_at_expiry(self):
        cloud = Mock(token='test-token')
        reader = cloud.channel.unary_stream.return_value
        reader.return_value = MagicMock()
        expire = cloud.channel.unary_unary.return_value
        with organize_clouddrive._FILE_READBACK_DEADLINE.set(100.0), \
                patch.object(organize_clouddrive.time, 'monotonic', side_effect=[98.75, 99.5, 100.0]):
            organize_clouddrive._read_cloud_directory(cloud, r'A:\old', MAPPING)
            organize_clouddrive._expire_directory(cloud, r'A:\old', MAPPING)
            with self.assertRaises(UnconfirmedMove):
                organize_clouddrive._read_cloud_directory(cloud, r'A:\old', MAPPING)
        self.assertEqual(reader.call_args.kwargs['timeout'], 1.25)
        self.assertEqual(expire.call_args.kwargs['timeout'], .5)
        reader.assert_called_once()

    def test_cache_scope_rejects_another_drive(self):
        cloud = Mock(token='test-token')
        with self.assertRaises(ValueError):
            organize_clouddrive._refresh_listing(cloud, 'B:\\MVP', MAPPING)
        cloud.channel.unary_unary.assert_not_called()


class OfficialDirectoryEvidence(unittest.TestCase):
    class Stream:
        def __init__(self, rows):
            self.rows, self.cancelled = rows, False
        def __iter__(self):
            yield SimpleNamespace(subFiles=self.rows)
        def cancel(self):
            self.cancelled = True

    def setUp(self):
        self.paths, self.streams = [], []
        self.entries = {'/Pikpak': [('old', True, 0)], '/Pikpak/old': [('creator@handle', True, 0)],
                        '/Pikpak/old/creator@handle': [('film.mp4', False, 20)]}
        def read(request, **kwargs):
            self.paths.append((request.path, request.forceRefresh))
            rows = [SimpleNamespace(fullPathName=request.path + '/' + name, isDirectory=directory, size=size)
                    for name, directory, size in self.entries[request.path]]
            stream = self.Stream(rows)
            self.streams.append(stream)
            return stream
        self.cloud = Mock(token='test-token')
        self.cloud.channel.unary_stream.return_value = read

    def test_ancestor_listings_confirm_the_complete_unicode_directory(self):
        rows = organize_clouddrive._cloud_listing(self.cloud, 'A:\\old\\creator@handle', MAPPING)
        self.assertEqual(rows, [dict(path='A:\\old\\creator@handle\\film.mp4', directory=False, size=20)])
        self.assertEqual(self.paths, [('/Pikpak', True), ('/Pikpak/old', True), ('/Pikpak/old/creator@handle', True)])
        self.assertTrue(all(stream.cancelled for stream in self.streams))

    def test_siblings_share_ancestor_evidence_only_within_the_same_read(self):
        self.entries['/Pikpak/old'].append(('other', True, 0))
        self.entries['/Pikpak/old/other'] = []
        parents = [PureWindowsPath(r'A:\old\creator@handle'), PureWindowsPath(r'A:\old\other')]
        def read(path):
            return organize_clouddrive._read_cloud_directory(self.cloud, path, MAPPING)
        rows = organize_clouddrive._directory_listings(MAPPING, parents, read)
        self.assertEqual(rows[parents[0]][0]['size'], 20)
        self.assertEqual(rows[parents[1]], [])
        self.assertCountEqual(self.paths, [(path, True) for path in self.entries])
        self.entries['/Pikpak/old'] = []
        self.paths.clear()
        self.assertEqual(organize_clouddrive._directory_listings(MAPPING, parents, read),
                         dict.fromkeys(parents))
        self.assertEqual(self.paths, [('/Pikpak', True), ('/Pikpak/old', True)])

    def test_bound_account_refuses_explicitly_foreign_members_and_accepts_unspecified_ownership(self):
        mapping = organize_clouddrive.PikPakPaths('A:\\', '/Pikpak', account='first')
        cloud = Mock(token='test-token')
        for account in (pb.CloudAPI(), pb.CloudAPI(name='WebDAV'), pb.CloudAPI(userName='first')):
            with self.subTest(account=account):
                member = pb.CloudDriveFile(fullPathName='/Pikpak/a.mp4', size=20, CloudAPI=account)
                cloud.channel.unary_stream.return_value.return_value = self.Stream([member])
                self.assertEqual(organize_clouddrive._cloud_listing(cloud, 'A:\\', mapping)[0]['size'], 20)
        for account in (pb.CloudAPI(name='115'), pb.CloudAPI(userName='second')):
            with self.subTest(account=account), self.assertRaises(ValueError):
                member = pb.CloudDriveFile(fullPathName='/Pikpak/a.mp4', size=20, CloudAPI=account)
                cloud.channel.unary_stream.return_value.return_value = self.Stream([member])
                organize_clouddrive._cloud_listing(cloud, 'A:\\', mapping)

    def test_missing_ancestor_does_not_read_an_unverified_child(self):
        self.entries['/Pikpak/old'] = []
        with self.assertRaises(FileNotFoundError):
            organize_clouddrive._cloud_listing(self.cloud, 'A:\\old\\creator@handle', MAPPING)
        self.assertEqual(len(self.paths), 2)

    def test_foreign_drive_never_uses_the_existing_credential(self):
        with self.assertRaises(ValueError):
            organize_clouddrive._cloud_listing(self.cloud, 'R:\\Media', MAPPING)
        self.assertFalse(self.paths)

    def test_duplicate_members_stop_and_cancel_the_stream(self):
        self.entries['/Pikpak/old/creator@handle'] *= 2
        with self.assertRaises(ValueError):
            organize_clouddrive._cloud_listing(self.cloud, 'A:\\old\\creator@handle', MAPPING)
        self.assertTrue(all(stream.cancelled for stream in self.streams))


class AuthenticationSamples(unittest.TestCase):
    class Missing(grpc.RpcError):
        def code(self):
            return grpc.StatusCode.NOT_FOUND

    def test_moved_sample_uses_existing_catalog_sample(self):
        cloud = Mock(token='test-token')
        reply = SimpleNamespace(directUrl=DAV_ORIGIN + '/available/image.jpg', userAgent='', additionalHeaders={'Authorization': 'test-credential'})
        stub = cloud.channel.unary_unary.return_value
        stub.side_effect = [self.Missing(), reply]
        with patch.object(organize_clouddrive, '_fallback_samples', return_value=['A:\\available\\image.jpg']):
            headers = organize_clouddrive._download_headers(cloud, 'A:\\moved\\image.jpg', MAPPING)
        self.assertEqual(headers, {'Authorization': 'test-credential'})
        self.assertEqual([c.args[0].path for c in stub.call_args_list], ['/Pikpak/moved/image.jpg', '/Pikpak/available/image.jpg'])

    def test_moved_sample_tries_the_receipt_target_before_catalog_images(self):
        cloud = Mock(token='test-token')
        cloud.channel.unary_unary.return_value.side_effect = [
            self.Missing(), SimpleNamespace(directUrl=DAV_ORIGIN + '/target.mp4', userAgent='',
                                            additionalHeaders={'Authorization': 'test-credential'})]
        with patch.object(organize_clouddrive, '_fallback_samples') as catalog:
            headers = organize_clouddrive._download_headers(cloud, r'A:\old.mp4', MAPPING, (r'A:\target.mp4',))
        self.assertIn('Authorization', headers)
        catalog.assert_not_called()

    def test_missing_samples_stop_after_three_calls(self):
        cloud = Mock(token='test-token')
        stub = cloud.channel.unary_unary.return_value
        stub.side_effect = self.Missing()
        with patch.object(organize_clouddrive, '_fallback_samples', return_value=['A:\\first.jpg', 'A:\\second.jpg']), self.assertRaises(ValueError):
            organize_clouddrive._download_headers(cloud, 'A:\\moved.jpg', MAPPING)
        self.assertEqual(stub.call_count, 3)

    def test_foreign_download_source_is_rejected(self):
        cloud = Mock(token='test-token')
        cloud.channel.unary_unary.return_value.return_value = SimpleNamespace(directUrl='https://example.test/image.jpg', additionalHeaders={}, userAgent='')
        with self.assertRaises(ValueError):
            organize_clouddrive._download_headers(cloud, 'A:\\image.jpg', MAPPING)
