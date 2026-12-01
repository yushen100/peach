import hashlib
import json
import os
import io
from pathlib import Path
import tempfile
import unittest
from urllib.request import Request
import zipfile
from unittest import mock

from scripts import github_release_candidate as github


class GitHubCandidateTests(unittest.TestCase):
    def payload(self, name="program.exe"):
        stream = io.BytesIO()
        with zipfile.ZipFile(stream, "w") as package:
            package.writestr(name, b"verified bytes")
        return stream.getvalue()

    def test_download_checks_server_digest_before_extracting(self):
        payload = self.payload()
        record = {"run_id": 7, "artifacts": {"desktop-candidate": {"id": 9,
            "digest": "sha256:" + hashlib.sha256(payload).hexdigest()}}}
        with tempfile.TemporaryDirectory() as directory, mock.patch.object(github, "select", return_value=record), \
                mock.patch.object(github, "request", side_effect=lambda *_: io.BytesIO(payload)):
            root = Path(directory)
            self.assertTrue(github.download("owner/repo", "a" * 40, "desktop", root)["promoted"])
            self.assertEqual((root / "program.exe").read_bytes(), b"verified bytes")
            record["artifacts"]["desktop-candidate"]["digest"] = "sha256:" + "0" * 64
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                github.download("owner/repo", "a" * 40, "desktop", root / "second")
            self.assertFalse((root / "second/program.exe").exists())

    def test_verified_zip_cannot_escape_or_replace_an_existing_file(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            path = root / "artifact.zip"
            path.write_bytes(self.payload("../outside"))
            with self.assertRaises(ValueError):
                github.extract(path, root / "target")
            self.assertFalse((root / "outside").exists())
            path.write_bytes(self.payload())
            (root / "program.exe").write_bytes(b"keep original")
            with self.assertRaises(ValueError):
                github.extract(path, root)
            self.assertEqual((root / "program.exe").read_bytes(), b"keep original")

    def test_cross_host_redirect_drops_ci_authorization(self):
        original = Request("https://api.github.com/repos/owner/repo/actions/artifacts/9/zip",
                           headers={"Authorization": "Bearer test-value"})
        redirected = github.ArtifactRedirect().redirect_request(original, None, 302, "Found", {}, "https://artifacts.example/package")
        self.assertIsNone(redirected.get_header("Authorization"))
        with self.assertRaises(ValueError):
            github.ArtifactRedirect().redirect_request(original, None, 302, "Found", {}, "http://artifacts.example/package")

    def test_expired_artifacts_and_skipped_smoke_are_not_successful_candidates(self):
        run = {"id": 7, "head_sha": "a" * 40, "head_branch": "master", "event": "push", "status": "completed", "conclusion": "success"}
        jobs = [{"name": name, "conclusion": "success"} for name in github.REQUIRED_JOBS]
        artifacts = [{"name": name, "id": index, "expired": False, "digest": "sha256:" + "b" * 64}
                     for index, name in enumerate(sorted(github.REQUIRED_ARTIFACTS))]
        def api(_repo, endpoint):
            return {"workflow_runs": [run]} if "workflows/" in endpoint else {"jobs": jobs} if "/jobs?" in endpoint else {"artifacts": artifacts}
        with mock.patch.object(github, "api", side_effect=api):
            self.assertEqual(github.select("owner/repo", "a" * 40)["run_id"], 7)
            artifacts[0]["expired"] = True
            with self.assertRaises(ValueError):
                github.select("owner/repo", "a" * 40)
            artifacts[0]["expired"] = False
            jobs[0]["conclusion"] = "skipped"
            with self.assertRaises(ValueError):
                github.select("owner/repo", "a" * 40)

    def test_a_dispatched_rehearsal_is_promoted_when_the_push_run_was_skipped(self):
        def row(run_id, event, conclusion, branch="master"):
            return {"id": run_id, "head_sha": "a" * 40, "head_branch": branch, "event": event,
                    "status": "completed", "conclusion": conclusion}
        runs = [row(5, "workflow_dispatch", "success"), row(6, "push", "skipped"),
                row(8, "push", "failure", branch="v0.37.0"), row(9, "pull_request", "success")]
        jobs = [{"name": name, "conclusion": "success"} for name in github.REQUIRED_JOBS]
        artifacts = [{"name": name, "id": index, "expired": False, "digest": "sha256:" + "b" * 64}
                     for index, name in enumerate(sorted(github.REQUIRED_ARTIFACTS))]
        def api(_repo, endpoint):
            return {"workflow_runs": runs} if "workflows/" in endpoint else {"jobs": jobs} if "/jobs?" in endpoint else {"artifacts": artifacts}
        with mock.patch.object(github, "api", side_effect=api):
            self.assertEqual(github.select("owner/repo", "a" * 40)["run_id"], 5)
            runs[0]["conclusion"] = "failure"
            with self.assertRaisesRegex(ValueError, "尚未成功"):
                github.select("owner/repo", "a" * 40)
            del runs[:2]
            with self.assertRaisesRegex(ValueError, "未取得"):
                github.select("owner/repo", "a" * 40)

    def test_loaded_docker_image_must_match_the_recorded_image_content(self):
        image = {"Id": "sha256:" + "b" * 64, "Architecture": "arm64", "Os": "linux",
                 "RootFS": {"Type": "layers", "Layers": ["sha256:" + "1" * 64, "sha256:" + "2" * 64]},
                 "Config": {"Entrypoint": ["/entrypoint.sh"], "Env": ["PATH=/usr/bin"], "Labels": {
                     "org.opencontainers.image.version": "1.2.3", "org.opencontainers.image.revision": "a" * 40}}}
        inspected = []
        def inspect(command, **_kw):
            inspected.append(command[-1])
            return json.dumps(image)
        with tempfile.TemporaryDirectory() as directory, mock.patch.dict(os.environ, {"GITHUB_SHA": "a" * 40}), \
                mock.patch.object(github.subprocess, "check_output", side_effect=inspect):
            receipt = Path(directory) / "image.json"
            github.image_receipt(receipt, "1.2.3", "arm64", verify=False)
            github.image_receipt(receipt, "1.2.3", "arm64", verify=True)
            self.assertEqual(set(inspected), {"longmeidao/peach:candidate-arm64"}, "每个架构核对自己的候选标签")
            with self.assertRaisesRegex(ValueError, "架构"):
                github.image_receipt(receipt, "1.2.3", "amd64", verify=True)
            # 在 arm64 runner（overlay2）记录、在 amd64 runner（containerd）载入后核对：Id 换了，内容没变。
            image["Id"] = "sha256:" + "c" * 64
            github.image_receipt(receipt, "1.2.3", "arm64", verify=True)
            image["RootFS"]["Layers"][-1] = "sha256:" + "3" * 64
            with self.assertRaises(ValueError):
                github.image_receipt(receipt, "1.2.3", "arm64", verify=True)
            image["RootFS"]["Layers"][-1] = "sha256:" + "2" * 64
            image["Config"]["Entrypoint"] = ["/other.sh"]
            with self.assertRaises(ValueError):
                github.image_receipt(receipt, "1.2.3", "arm64", verify=True)

    def test_docker_promotion_requires_an_accepted_candidate_for_every_architecture(self):
        self.assertTrue({"docker-candidate-amd64", "docker-candidate-arm64"} <= github.REQUIRED_ARTIFACTS)
        self.assertTrue({"Linux amd64 镜像构建与验收", "Linux arm64 镜像构建与验收"} <= github.REQUIRED_JOBS)
