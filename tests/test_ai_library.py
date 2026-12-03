"""AI work suggestions use local evidence and write only after review."""
import asyncio
import base64
import io
import json
import os
import tempfile
import unittest
from contextlib import nullcontext
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch
from urllib.parse import quote

import httpx
from fastapi import FastAPI
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from peach import web_ai_custom_tasks, web_ai_library, ai_prompts, web_ai_search, web_ai_timeline, ai_usage, personal_records, sample_images, web_catalog
from peach.ai_inference import InferenceError, InferenceResult
from peach import help_guide, help_repository, routes_api, web_ai_attachment, web_ai_help
from peach.user_messages import UserValueError
from peach.web_contract import WebContract
from support.ledger import fresh_ledger


class AILibraryTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.contract = WebContract(
            fresh_ledger(self.root), cover_root=self.root / "covers", follow_sources_root=self.root / "sources",
            follow_state_root=self.root / "state", follow_secrets_root=self.root / "secrets",
            follow_shared_root=self.root / "shared",
        )
        self.addCleanup(self.contract.stop_background_jobs)
        self.state = SimpleNamespace(
            settings=SimpleNamespace(secrets_root=self.root / "secrets", access_path=self.root / "secrets" / "access.json", token="test-token"),
            web_contract=self.contract, http_transport=SimpleNamespace(client=object()),
        )
        with self.contract.write_transaction() as conn:
            conn.execute(
                "INSERT INTO asset(id, location, path, name, medium, code, original_title, catalog_title) "
                "VALUES(1, 'local', 'D:/demo/fixture.mp4', 'fixture.mp4', 'video', 'DEMO-001', ?, ?)",
                ("眼鏡の人", "Source title"),
            )
            conn.execute("INSERT INTO asset(id, location, path, name, medium) "
                         "VALUES(2, 'local', 'D:/demo/other.mp4', 'other.mp4', 'video')")
        metadata = self.root / "sources" / "library-metadata"
        metadata.mkdir(parents=True)
        (metadata / "DEMO-001-dmm.json").write_text(
            json.dumps({"description": "青い服を着た人が本を読む。"}), encoding="utf-8",
        )
        web_ai_library.configure(self.state, {"provider": "deepseek", "model": "deepseek-flash", "api_key": "fixture-key"})

    def test_official_help_sends_only_the_question_and_cites_public_help(self):
        def retrieve(request):
            self.assertEqual(request.method, "QUERY")
            self.assertEqual(str(request.url), web_ai_help.SEARCH_ENDPOINT)
            self.assertEqual(json.loads(request.content), {"q": "Where is Docker data stored?"})
            return httpx.Response(200, headers={"Content-Type": "text/markdown"}, text=(
                "# Search results\n\n"
                "## https://peach.video/en/help/ (score: 0.91)\n\n"
                "---\r\ndescription: Official help index metadata\r\n---\r\n\n"
                "## How do I install Peach on Windows, macOS, or Docker?\n\nUse Docker Compose.\n\n"
                "## Where is my data stored, and what should I keep when upgrading?\n\n"
                "Peach stores its database in `/data`.\n\n"
                "## How do I add media from a cloud drive or NAS?\n\nMount the drive first.\n\n---\n\n"
                "## https://example.com/en/help/ (score: 0.82)\n\n"
                "Use the alternate setup.\n"
            ))

        payload = {"query": "Where is Docker data stored?", "previous_filters": {"title": "private fixture"}}
        expected_sources = [{
            "url": "https://peach.video/en/help/#storage",
            "excerpt": "## Where is my data stored, and what should I keep when upgrading?\n\n"
                       "Peach stores its database in `/data`.",
        }]
        with (
            httpx.Client(transport=httpx.MockTransport(retrieve)) as client,
            patch.object(help_repository, "sources", return_value=[]),
            patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(client)) as website_client,
            patch.object(web_ai_library, "infer", return_value=InferenceResult(
                "deepseek-flash", {"answer": "Keep the /data volume."}
            )) as infer,
        ):
            result = web_ai_help.search(self.state, payload, allow_oauth=False, on_usage=None, prompt_language="en")
            self.assertEqual(result, {"answer": "", "sources": expected_sources})
            infer.assert_not_called()
            self.assertEqual(website_client.call_args.kwargs["root"], self.root / "secrets")
            result = web_ai_help.search(
                self.state, {**payload, "summarize": True}, allow_oauth=False, on_usage=None, prompt_language="en",
            )
            self.assertEqual(result, {"answer": "Keep the /data volume.", "answer_origin": "model", "sources": expected_sources})
            self.assertEqual(json.loads(infer.call_args.kwargs["text"]),
                             {"question": payload["query"], "sources": expected_sources})

    def test_official_help_refuses_redirects_and_distinguishes_no_match(self):
        for response, expected_error in [
            (httpx.Response(307, headers={"Location": "https://example.com/"}), "api.aiLibrary.helpUnavailable"),
            (httpx.Response(503, text="Not configured"), "api.aiLibrary.helpUnavailable"),
            (httpx.Response(200, headers={"Content-Type": "text/markdown"}, text="# Search results\n\nNo results."), ""),
        ]:
            with self.subTest(status=response.status_code), httpx.Client(
                transport=httpx.MockTransport(lambda _, response=response: response)
            ) as client, patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(client)):
                if expected_error:
                    with self.assertRaises(UserValueError) as caught:
                        web_ai_help.search(self.state, {"query": "fictional query"}, allow_oauth=False,
                                           on_usage=None, prompt_language="en")
                    self.assertEqual(caught.exception.code, expected_error)
                    self.assertEqual(caught.exception.status_code, 502)
                else:
                    self.assertEqual(
                        web_ai_help.search(self.state, {"query": "fictional query"}, allow_oauth=False,
                                           on_usage=None, prompt_language="en"),
                        {"answer": "", "sources": []},
                    )

    def test_help_citations_match_a_unique_paragraph_and_a_returned_source_excerpt(self):
        paragraph = "Keep the data volume."
        repeated = "Check your settings."
        answer = "\n\n".join([paragraph, repeated, repeated])
        evidence = {"paragraph": paragraph, "source": 2, "quote": "persistent volume"}
        sources = [{"excerpt": "Mount the media directory."}, {"excerpt": "Use a persistent volume for data."}]
        citations = [evidence, evidence, {**evidence, "source": 0}, {**evidence, "source": 3},
                     {**evidence, "quote": "Back up your files."}, {**evidence, "paragraph": repeated},
                     {**evidence, "paragraph": "A different answer."}]
        infer = Mock(return_value=InferenceResult("fixture", {"answer": answer, "citations": citations}))
        result = web_ai_help._summarize_reply(infer, None, {"question": "Where is my data?"},
                                             {"sources": sources}, {})
        self.assertEqual(result["answer"], answer)
        self.assertEqual(result["citations"], [{"paragraph": paragraph, "source": 2}])

    def test_bundled_help_links_its_paragraph_to_the_same_returned_manual(self):
        guide = help_guide.find_guide("", "install", "zh-CN")[0]
        page, fragment = guide["url"].split("#")
        url = f"{page}#{quote(fragment)}"
        for returned, expected in [(url, True), (url + "-other", False)]:
            with self.subTest(url=returned), patch.object(help_repository, "sources", return_value=[
                {"kind": "code", "url": page + "#L3", "excerpt": "Implementation."},
                {"kind": "manual", "url": returned, "excerpt": "Versioned Docker instructions."}
            ]):
                result = web_ai_help.search(self.state, {"query": "Docker?", "topic": "install"},
                                            allow_oauth=False, on_usage=None, prompt_language="zh-CN", public_topic_only=True)
                self.assertEqual(result["answer"], guide["excerpt"])
                self.assertEqual(result.get("citations", []),
                                 [{"paragraph": guide["excerpt"], "source": 2}] if expected else [])

    def test_official_help_remains_available_for_known_topics_when_website_fails(self):
        with (
            httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(503))) as client,
            patch.object(help_repository, "sources", return_value=[]),
            patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(client)),
        ):
            result = web_ai_help.search(
                self.state, {"query": "如何用 Docker 部署 Peach？", "topic": "install"},
                allow_oauth=False, on_usage=None, prompt_language="zh-CN",
            )
        self.assertTrue(result["bundled"])
        self.assertIn("PEACH_BIND", result["sources"][0]["excerpt"])
        self.assertTrue(result["sources"][0]["url"].endswith("DOCKER.md#nas-快速开始"))

    def test_help_uses_the_requested_language_and_preserves_the_matching_anchor(self):
        markdown = (
            "## https://peach.video/en/help/ (score: 0.9)\n\n"
            "## How do I open Peach on my phone or another computer?\n\nEnable LAN access.\n\n"
            "## https://peach.video/help/#install (score: 0.8)\n\n安装 Peach。\n\n"
            "## https://peach.video/help/#access (score: 0.7)\n\n开启局域网访问。"
        )
        with httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(
            200, headers={"Content-Type": "text/markdown"}, text=markdown,
        ))) as client, patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(client)), (
            patch.object(help_repository, "sources", return_value=[])
        ):
            result = web_ai_help.search(
                self.state, {"query": "手机怎么打开 Peach？"}, allow_oauth=False, on_usage=None, prompt_language="zh-CN",
            )
        self.assertEqual(result["sources"], [{"url": "https://peach.video/help/#access", "excerpt": "开启局域网访问。"}])

    def test_every_help_manual_points_to_a_section_of_the_document_in_its_language(self):
        """Read each configured chapter through the same extractor used for online manuals."""
        repo = Path(__file__).resolve().parents[1]

        def local(fetch, url, **_):
            return (repo / url.split("/v0/", 1)[1]).read_text(encoding="utf-8")

        with patch.object(help_repository, "_get", side_effect=local):
            for language in ("zh-CN", "en"):
                locations = [help_guide.manual(topic, language) for topic in help_guide.GUIDES]
                locations += [help_guide.manual_location(location, language)
                              for related in help_repository._RELATED_DOCS[language].values() for location in related]
                for location in locations:
                    if location.startswith("https://"):
                        continue
                    with self.subTest(language=language, location=location):
                        self.assertEqual(location.startswith("zh-CN/"), language == "zh-CN")
                        self.assertIsNotNone(help_repository._manual(None, help_repository.REPO, "v0", "docs/" + location))

    def test_help_keeps_the_relevant_bundled_guide_when_the_website_page_lacks_that_section(self):
        markdown = (
            "## https://peach.video/help/ (score: 0.9)\n\n"
            "## 安装、访问或播放失败怎么排查？\n\n检查应用版本。"
        )
        with httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(
            200, headers={"Content-Type": "text/markdown"}, text=markdown,
        ))) as client, patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(client)), (
            patch.object(help_repository, "sources", return_value=[])
        ):
            result = web_ai_help.search(
                self.state, {"query": "采集超时怎么设置代理"}, allow_oauth=False, on_usage=None, prompt_language="zh-CN",
            )
        self.assertTrue(result["bundled"])
        self.assertTrue(result["sources"][0]["url"].endswith("guide/SOURCES.md#采集连接与网盘读取"))

    def test_english_help_keeps_the_localized_manual_when_only_code_and_chinese_search_results_exist(self):
        code = {"kind": "code", "url": "https://github.com/peach-mitao/peach/blob/example/proxy.py#L1",
                "excerpt": "def http_client():"}
        markdown = "## https://peach.video/help/#proxy (score: 0.9)\n\n检查代理设置。"
        with (
            patch.object(help_repository, "sources", return_value=[code]),
            httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(
                200, headers={"content-type": "text/markdown"}, text=markdown))) as client,
            patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(client)),
        ):
            result = web_ai_help.search(self.state, {"query": "Why does the proxy time out?", "topic": "proxy"},
                                        allow_oauth=False, on_usage=None, prompt_language="en", public_topic_only=True)
        guide = result["sources"][0]
        self.assertTrue(guide["url"].endswith("/docs/guide/SOURCES.md#fetching-connections-and-cloud-drive-reads"))
        self.assertEqual(result["sources"][1:], [code])
        self.assertEqual(result["citations"], [{"paragraph": guide["excerpt"], "source": 1}])

    def test_manual_reference_uses_the_checkout_or_the_matching_release(self):
        reference = help_guide.repository_ref
        self.addCleanup(reference.cache_clear)
        with patch.object(help_guide, "PROJECT_ROOT", self.root):
            for version, expected in [("0.64.0", help_guide.HELP_ROUTING["unreleased_revisions"]["0.64.0"]),
                                      ("1.2.3", "v1.2.3")]:
                with self.subTest(version=version), patch.object(help_guide, "__version__", version):
                    reference.cache_clear()
                    self.assertEqual(reference(), expected)
            (self.root / ".git").touch()
            with patch.object(help_guide.VersionManager, "head_commit", return_value="a" * 40):
                reference.cache_clear()
                self.assertIn("/blob/" + "a" * 40 + "/docs/guide/", help_guide.find_guide("", "assistant", "en")[0]["url"])

    def test_troubleshooting_help_uses_startup_and_playback_guides(self):
        documents = {
            "INSTALL_WINDOWS.md": "## 开始使用\n\n先检查安装包。\n\n## 反馈问题\n\n如何提交反馈。",
            "OPERATIONS.md": "## 播放与转码\n\n检查文件和转码设置。",
            "DOCKER.md": "## 健康检查与容器日志\n\n查看容器启动日志。",
        }
        with (
            httpx.Client(transport=httpx.MockTransport(
                lambda request: httpx.Response(200, text=documents[request.url.path.rsplit("/", 1)[-1]])
            )) as client,
            patch.object(help_repository.peach_proxy, "http_client", return_value=nullcontext(client)),
        ):
            result = web_ai_help.search(
                self.state, {"query": "安装或播放失败怎么排查？", "topic": "troubleshoot"},
                allow_oauth=False, on_usage=None, prompt_language="zh-CN",
            )
        self.assertIn("安装或启动失败", result["answer"])
        self.assertIn("视频播放失败", result["answer"])
        self.assertEqual([row["excerpt"].splitlines()[0] for row in result["sources"]],
                         ["## 开始使用", "## 播放与转码", "## 健康检查与容器日志"])

    def test_home_blank_asks_the_model_for_clarification_and_options(self):
        with (
            patch.object(web_ai_help, "_website_sources", return_value=[]) as website,
            patch.object(help_repository, "sources", return_value=[]) as repository,
            patch.object(web_ai_library, "infer", side_effect=[
                InferenceResult("deepseek-flash", {"topic": "unknown"}),
                InferenceResult("deepseek-flash", {"answer": "侧栏还显示吗？", "suggestions": ["侧栏可见", "整个窗口空白"]}),
            ]) as infer,
        ):
            ambiguous = web_ai_help.search(
                self.state, {"query": "为什么首页空白", "summarize": True},
                allow_oauth=False, on_usage=None, prompt_language="zh-CN",
            )
        self.assertEqual(ambiguous["answer"], "侧栏还显示吗？")
        self.assertEqual(ambiguous["suggestions"], ["侧栏可见", "整个窗口空白"])
        self.assertEqual(infer.call_count, 2)
        website.assert_called_once_with(self.state, "为什么首页空白", topic=None, language="zh-CN")
        repository.assert_not_called()

    def test_repository_help_cites_the_installed_revision_and_fixed_public_community_queries(self):
        requests = []

        def fetch(request):
            requests.append(str(request.url))
            if request.url.path.endswith("OPERATIONS.md"):
                return httpx.Response(200, text=(
                    "### 首次设置页\n\n- 首页是首次设置表单。\n\n### Next\nExclude this."
                ))
            if request.url.path.endswith("routes_pages.py"):
                return httpx.Response(200, text="# routes\n\ndef index(request):\n    return setup_shell()\n\ndef other():\n    pass")
            if request.url.path == "/search/issues":
                return httpx.Response(200, json={"items": [
                    {"number": 9, "title": " unrelated", "body": "unrelated"},
                    {"number": 12, "title": "白屏", "body": "A public report."},
                ]})
            return httpx.Response(200, text='<a href="/peach-mitao/peach/discussions/7">主页白屏</a>')

        with (
            httpx.Client(transport=httpx.MockTransport(fetch)) as client,
            patch.object(help_repository.peach_proxy, "http_client", return_value=nullcontext(client)),
            patch.object(help_repository, "repository_ref", return_value="v1.2.3"),
        ):
            sources = help_repository.sources(self.root / "secrets", "app_home")
        self.assertEqual([row["kind"] for row in sources], ["manual", "code", "issue", "discussion"])
        self.assertTrue(all("/blob/v1.2.3/" in row["url"] for row in sources[:2]))
        self.assertNotIn("Exclude this", sources[0]["excerpt"])
        self.assertIn("首页是首次设置表单", sources[0]["excerpt"])
        self.assertTrue(sources[1]["url"].endswith("#L3-L5"))
        self.assertIn("repo:peach-mitao/peach is:issue", httpx.URL(requests[2]).params["q"])
        self.assertEqual(httpx.URL(requests[3]).params["discussions_q"], "白屏")

    def test_library_home_help_keeps_technical_evidence_as_a_source_without_a_model(self):
        source = {"kind": "manual", "url": "https://github.com/peach-mitao/peach/blob/v0.63.0/docs/OPERATIONS.md",
                  "excerpt": "Check /healthz."}
        with (
            patch.object(web_ai_help, "_website_sources", return_value=[]),
            patch.object(help_repository, "sources", return_value=[source]),
        ):
            result = web_ai_help.search(self.state, {"query": "为什么馆藏首页空白"}, allow_oauth=False,
                                        on_usage=None, prompt_language="zh-CN")
        self.assertEqual(result["answer_origin"], "guide")
        self.assertIn("全部媒体库", result["answer"])
        self.assertEqual(result["sources"], [source])

    def test_help_topics_prefer_specific_intent_over_generic_words(self):
        for question, topic in (
            ("Windows怎么安装 Peach？", "install_windows"),
            ("How do I install Peach on macOS?", "install_macos"),
            ("怎么安装 Peach？", "install_overview"),
            ("How do I deploy Peach with Docker?", "install"),
            ("Where is Docker data stored?", "storage"),
            ("升级后视频无法播放", "playback"),
            ("AI 助手怎么设置模型？", "assistant"),
            ("怎样提交反馈？", "feedback"),
        ):
            with self.subTest(question=question):
                self.assertEqual(help_guide.guide_topics(question, None)[0], topic)

    def test_website_can_use_an_unambiguous_unanchored_chunk(self):
        prefix = "## https://peach.video/en/help/ (score: 0.9)\n\n"
        playback = "## What can I do if a video will not play, shows a black screen, or stutters?\n\nCheck the original file."
        self.assertEqual(web_ai_help._extract_results(prefix + playback, None, "en")[0]["url"],
                         "https://peach.video/en/help/#playback")
        multiple = prefix + playback + "\n\n## How do I install Peach on Windows, macOS, or Docker?\n\nChoose a platform."
        self.assertEqual(web_ai_help._extract_results(multiple, None, "en"), [])

    def test_empty_library_followup_looks_up_the_import_guide_without_a_model(self):
        with (
            patch.object(web_ai_help, "_website_sources", return_value=[]),
            patch.object(help_repository, "sources", return_value=[]) as sources,
        ):
            result = web_ai_help.search(self.state, {
                "query": "首页和馆藏页都没有作品",
                "previous_help": {"question": "为什么首页空白"},
            }, allow_oauth=False, on_usage=None, prompt_language="zh-CN")
        self.assertEqual(sources.call_args.args[1], "library")
        self.assertTrue(result["bundled"])
        self.assertTrue(result["sources"])

    def test_help_can_ask_for_details_when_public_search_is_unavailable(self):
        with (
            patch.object(web_ai_help, "_website_sources",
                         side_effect=UserValueError("api.aiLibrary.helpUnavailable", status_code=502)) as website,
            patch.object(help_repository, "sources", return_value=[]),
            patch.object(web_ai_library, "infer", return_value=InferenceResult("deepseek-flash", {
                "answer": "侧栏和搜索框还看得到吗？",
                "suggestions": ["看得到侧栏", "整个页面空白", "看得到侧栏"],
            })) as infer,
        ):
            result = web_ai_help.search(self.state, {
                "query": "为什么馆藏首页空白", "summarize": True,
                "previous_help": {"question": "为什么首页空白", "answer": "你看到的是哪个页面？"},
            }, allow_oauth=False, on_usage=None, prompt_language="zh-CN")

        website.assert_not_called()
        evidence = json.loads(infer.call_args.kwargs["text"])
        self.assertEqual(evidence["question"], "为什么馆藏首页空白")
        self.assertEqual(evidence["previous_help"]["question"], "为什么首页空白")
        self.assertEqual(result["suggestions"], ["看得到侧栏", "整个页面空白"])
        self.assertIn("全部媒体库", result["sources"][0]["excerpt"])
        self.assertEqual(result["answer"], "侧栏和搜索框还看得到吗？")

    def test_help_screenshot_uses_the_selected_provider_and_only_searches_for_a_public_topic(self):
        model = "gpt-5.6-sol"
        web_ai_library.configure(self.state, {"provider": "openai", "model": model, "api_key": "fixture-key"})
        with io.BytesIO() as output:
            Image.new("RGBA", (160, 96), "#123456").save(output, "PNG")
            screenshot = base64.b64encode(output.getvalue()).decode("ascii")
        app = FastAPI()
        app.state.settings = self.state.settings
        app.state.web_contract = self.contract
        app.state.http_transport = self.state.http_transport
        app.dependency_overrides[routes_api.require_auth] = lambda: {}
        app.include_router(routes_api.router)
        requests = []

        def transport(request):
            payload = json.loads(request.content)
            requests.append(request.method)
            if request.method == "QUERY":
                self.assertEqual(payload, {"q": "Peach proxy, source timeouts, HTTP 403 and 429"})
                return httpx.Response(200, headers={"content-type": "text/markdown"}, text=(
                    "## https://peach.video/en/help/ (score: 0.9)\n\n"
                    "## Why does Peach time out when the source opens in my browser?\n\n"
                    "Configure Peach Proxy under Network and Access."
                ))
            self.assertEqual(request.url.host, "api.openai.com")
            self.assertEqual(payload["model"], model)
            content = payload["messages"][-1]["content"]
            if isinstance(content, list):
                self.assertEqual(json.loads(content[0]["text"]), {"question": ""})
                prefix, data = content[1]["image_url"]["url"].split(",", 1)
                self.assertEqual(prefix, "data:image/png;base64")
                self.assertEqual(data, screenshot)
                with Image.open(io.BytesIO(base64.b64decode(data))) as prepared:
                    self.assertEqual((prepared.format, prepared.size), ("PNG", (160, 96)))
                reply = {"topic": "proxy", "observation": "The Peach Proxy settings panel is visible."}
            else:
                evidence = json.loads(content)
                self.assertIn("Peach Proxy", evidence["attachment_observation"])
                self.assertIn("Network and Access", evidence["sources"][0]["excerpt"])
                self.assertEqual(evidence["sources"][0]["url"], "https://peach.video/en/help/#proxy")
                reply = {"answer": "Open Network and Access, then choose Peach Proxy."}
            return httpx.Response(200, json={
                "model": model, "choices": [{"finish_reason": "stop", "message": {"content": json.dumps(reply)}}],
                "usage": {"prompt_tokens": 70, "completion_tokens": 9},
            })

        with (
            httpx.Client(transport=httpx.MockTransport(transport)) as upstream,
            TestClient(app) as browser,
            patch.object(routes_api, "private_ai_client", return_value=True),
            patch.object(routes_api, "host_ai_client", return_value=True),
            patch.object(help_repository, "sources", return_value=[]),
            patch.object(web_ai_help.peach_proxy, "website_client", return_value=nullcontext(upstream)),
        ):
            self.state.http_transport.client = upstream
            route = "/api/ai-library/help-search"
            headers = {"Sec-Fetch-Site": "same-origin"}
            response = browser.post(route, headers=headers, json={
                "image": screenshot, "prompt_language": "en",
                "connection": {"provider": "openai", "model": model, "effort": "default"},
            })
            self.assertEqual((response.status_code, response.headers["cache-control"]), (200, "no-store"))
            self.assertEqual(response.json()["answer"], "Open Network and Access, then choose Peach Proxy.")
            self.assertEqual(response.json()["usage"], {"requests": 2, "measured": 2, "input_tokens": 140, "output_tokens": 18})
            self.assertEqual(requests, ["POST", "QUERY", "POST"])

            response = browser.post(route, headers=headers, json={"image": "not an image"})
            self.assertEqual(response.status_code, 400)
            with patch.object(web_ai_attachment, "MAX_REQUEST_BYTES", 128):
                response = browser.post(route, headers=headers, content=b"x" * 129)
            self.assertEqual((response.status_code, response.headers["cache-control"]), (413, "no-store"))
            response = browser.post(route, headers={"Sec-Fetch-Site": "cross-site"}, json={"image": screenshot})
            self.assertEqual(response.status_code, 403)
            self.assertEqual(requests, ["POST", "QUERY", "POST"])

    def test_unreadable_help_screenshot_stops_without_searching(self):
        with io.BytesIO() as output:
            Image.new("RGB", (24, 24)).save(output, "WEBP")
            screenshot = base64.b64encode(output.getvalue()).decode("ascii")
        with patch.object(web_ai_library, "infer", return_value=InferenceResult(
            "deepseek-flash", {"topic": "unknown", "observation": ""}
        )), patch.object(web_ai_help, "_website_sources") as retrieve:
            with self.assertRaises(UserValueError) as caught:
                web_ai_help.search(self.state, {"image": screenshot}, allow_oauth=False, on_usage=None, prompt_language="en")
            self.assertEqual(caught.exception.code, "api.aiLibrary.helpImageUnclear")
            retrieve.assert_not_called()

    def test_assistant_attachment_preserves_the_log_and_selected_scope(self):
        origin = {"scope": "both", "attachment_text": "TEST-001 failed to import."}
        with patch.object(web_ai_library, "infer", side_effect=[
            InferenceResult("deepseek-flash", {"task": "answer", "answer": "The log reports an import failure."}),
            InferenceResult("deepseek-flash", {"task": "search", "q": "TEST-001", "outside": "TEST-001"}),
        ]) as infer:
            result = web_ai_search.plan(self.state, origin, allow_oauth=False, prompt_language="en")
            self.assertEqual(result["answer"], "The log reports an import failure.")
            payload = json.loads(infer.call_args.kwargs["text"])
            self.assertEqual(payload["attachment_text"], origin["attachment_text"])
            self.assertIsNone(infer.call_args.kwargs["image"])
            result = web_ai_search.plan(
                self.state, {**origin, "query": "Find this work both in and outside my library"},
                allow_oauth=False, prompt_language="en",
            )
            self.assertEqual(result["filters"], {"q": "TEST-001", "outside": "TEST-001"})

    def test_assistant_sends_original_video_and_requires_an_explicit_question(self):
        model = "google/gemini-video-fixture"
        base_url = "https://openrouter.ai/api/v1"
        encoded = base64.b64encode(b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00original video and audio").decode("ascii")
        body = {"scope": "library", "query": "What is said at the beginning?",
                "video": {"mime_type": "video/mp4", "data": encoded}}
        with patch("peach.ai_inference._custom_request") as upstream:
            with self.assertRaises(UserValueError) as unsupported:
                web_ai_search.plan(self.state, body, allow_oauth=False, prompt_language="en")
            self.assertEqual(unsupported.exception.code, "api.aiLibrary.videoAttachmentUnsupported")
            upstream.assert_not_called()
            web_ai_library.configure(self.state, {
                "provider": "openai", "model": model, "api_key": "fixture-key", "base_url": base_url,
            })
            selection = {"provider": "openai", "model": model, "effort": "default"}
            with self.assertRaises(UserValueError) as missing:
                web_ai_search.plan(self.state, {**body, "query": "", "connection": selection}, allow_oauth=False, prompt_language="en")
            self.assertEqual(missing.exception.code, "api.aiLibrary.videoAttachmentQuestion")
            upstream.assert_not_called()
            upstream.return_value = {"model": model, "choices": [{"finish_reason": "stop", "message": {
                "content": json.dumps({"task": "answer", "answer": "The speaker says hello."}),
            }}]}
            result = web_ai_search.plan(self.state, {**body, "connection": selection}, allow_oauth=False, prompt_language="en")
        endpoint, _, payload = upstream.call_args.args
        self.assertEqual(endpoint, base_url + "/chat/completions")
        text, video = payload["messages"][-1]["content"]
        self.assertEqual(json.loads(text["text"])["question"], body["query"])
        self.assertEqual(video, {"type": "video_url", "video_url": {"url": "data:video/mp4;base64," + encoded}})
        self.assertEqual(result["answer"], "The speaker says hello.")

    def test_help_log_sends_a_public_topic_to_website_search(self):
        with (
            patch.object(web_ai_help, "_website_sources", return_value=[]) as retrieve,
            patch.object(help_repository, "sources", return_value=[]),
            patch.object(web_ai_library, "infer", side_effect=[
                InferenceResult("deepseek-flash", {"topic": "proxy", "observation": "The source timed out."}),
                InferenceResult("deepseek-flash", {"answer": "Check Peach Proxy."}),
            ]) as infer,
        ):
            result = web_ai_help.search(
                self.state, {"attachment_text": "Private host fixture.internal timed out."},
                allow_oauth=False, on_usage=None, prompt_language="en",
            )
        retrieve.assert_called_once_with(self.state, "Peach proxy, source timeouts, HTTP 403 and 429",
                                         topic="proxy", language="en")
        first, answer = [json.loads(call.kwargs["text"]) for call in infer.call_args_list]
        self.assertIn("fixture.internal", first["attachment_text"])
        self.assertNotIn("fixture.internal", json.dumps(answer))
        self.assertEqual(result["answer"], "Check Peach Proxy.")

    def test_attachment_text_rejects_binary_and_oversize_content(self):
        for content in ("\0custom", "\ud800", "字" * web_ai_attachment.MAX_TEXT_BYTES):
            with self.subTest(size=len(content)), self.assertRaises(UserValueError) as caught:
                web_ai_attachment.prepare({"attachment_text": content})
            self.assertEqual(caught.exception.code, "api.aiLibrary.invalidAttachmentText")

    def test_custom_task_uses_its_saved_model_and_returns_only_a_text_answer(self):
        saved = web_ai_custom_tasks.configure(self.state, {
            "name": "Summarize",
            "prompt": "Summarize the supplied note in one line.",
            "connection": {"provider": "deepseek", "model": "deepseek-flash", "effort": "none"},
        }, allow_oauth=False)
        task_id = saved["id"]
        self.assertEqual(web_ai_custom_tasks.list_tasks(self.state)["tasks"], [
            {"id": task_id, "name": "Summarize", "provider": "deepseek"},
        ])
        self.assertEqual(saved["tasks"][0]["effort"], "none")
        with patch.object(web_ai_library, "infer", return_value=InferenceResult(
            "deepseek-flash", {"answer": "The list is ready."}
        )) as infer:
            result = web_ai_custom_tasks.run(self.state, {"id": task_id, "text": "I finished the list."},
                                         allow_oauth=False, on_usage=None, prompt_language="en")
        self.assertEqual(result["answer"], "The list is ready.")
        self.assertEqual(infer.call_args.args[1:3], ("deepseek", "deepseek-flash"))
        self.assertEqual(infer.call_args.kwargs["effort"], "none")
        self.assertEqual(json.loads(infer.call_args.kwargs["text"]), {"text": "I finished the list."})
        self.assertIn("Summarize the supplied note in one line.", infer.call_args.kwargs["system"])
        with patch.object(web_ai_library, "infer", return_value=InferenceResult(
            "deepseek-flash", {"answer": "The file reports a timeout."}
        )) as infer:
            result = web_ai_custom_tasks.run(
                self.state, {"id": task_id, "attachment_text": "Connection timed out"},
                allow_oauth=False, on_usage=None, prompt_language="en",
            )
            self.assertEqual(result["answer"], "The file reports a timeout.")
            self.assertEqual(json.loads(infer.call_args.kwargs["text"])["attachment_text"], "Connection timed out")
        web_ai_custom_tasks.configure(self.state, {"id": task_id, "remove": True}, allow_oauth=False)
        self.assertEqual(web_ai_custom_tasks.list_tasks(self.state)["tasks"], [])

    def test_timeline_selects_different_periods_and_uses_adjacent_evidence(self):
        frames = []
        for index in range(60):
            image = Image.new("RGB", (96, 64), "#1b2534")
            draw = ImageDraw.Draw(image)
            x, y = index * 17 % 79, index * 7 % 44
            draw.rectangle((x, y, x + 16, y + 19), fill=(190 + index, 202 - index, 22 + index))
            frames.append(web_ai_timeline._frame(index, index * 10, image))
        original = frames[0]
        frames[1] = web_ai_timeline.Frame(2, 10, original.jpeg, original.signature, original.quality)
        selected = web_ai_timeline.select(frames)
        self.assertLessEqual(len(selected), web_ai_timeline.INITIAL_FRAMES)
        self.assertTrue({1, 2} - {frame.number for frame in selected})
        self.assertLess(selected[0].seconds, 100)
        self.assertGreater(selected[-1].seconds, 500)

        def inference(*args, **kwargs):
            prompt = kwargs["text"]
            groups = json.loads(prompt.split("Frame groups: ", 1)[1].split(". Allowed tags: ", 1)[0])
            first = groups[0][0]
            if len(groups[0]) <= 3:
                evidence = [{"tag": "接吻", "evidence": "two adjacent frames", "frames": groups[0][:2]}]
            else:
                evidence = [{"tag": "眼镜", "evidence": "visible", "frames": [first]},
                            {"tag": "接吻", "evidence": "single frame", "frames": [first]},
                            {"tag": "黑发", "evidence": "outside input", "frames": [900]}]
            return InferenceResult("served-model", {"tags": evidence, "poses": [],
                                                    "needs_context": [first]})

        timeline = web_ai_timeline.Timeline("peach", len(frames), frames)
        with patch.object(web_ai_timeline, "read", return_value=timeline), patch.object(web_ai_library, "infer", side_effect=inference):
            result = web_ai_library.suggest(self.state, 1, {"provider": "deepseek", "task": "vision", "image": "timeline"})
        self.assertEqual([row["tag"] for row in result["tags"]], ["眼镜", "接吻"])
        self.assertGreater(result["coverage"]["sent"], len(selected))
        self.assertLessEqual(result["coverage"]["sent"], web_ai_timeline.MAX_FRAMES)
        first, second = result["tags"][1]["frames"]
        self.assertLessEqual(second["seconds"] - first["seconds"], 45)
        with self.contract.read_connection() as conn:
            self.assertIsNone(conn.execute("SELECT 1 FROM asset_tag WHERE asset_id=1").fetchone())
        web_ai_library.approve(self.contract, 1, {"token": result["token"], "tags": ["接吻"]})
        with self.contract.read_connection() as conn:
            metadata = conn.execute("SELECT metadata_json FROM asset_entity WHERE asset_id=1").fetchone()[0]
        self.assertEqual(json.loads(metadata)["ai_review"]["frames"], [first, second])

    def test_timeline_retains_completed_batches_when_provider_limits_a_later_batch(self):
        frames = []
        for index in range(7):
            image = Image.new("RGB", (96, 64), "#1b2534")
            draw = ImageDraw.Draw(image)
            draw.rectangle((10 * index, 10, 10 * index + 20, 36), fill="#ffbf41")
            frames.append(web_ai_timeline._frame(index, None, image))
        timeline = web_ai_timeline.Timeline("snapshot", 9, frames)
        good = InferenceResult("model", {"tags": [], "poses": [], "needs_context": []})
        with patch.object(web_ai_timeline, "select", return_value=frames):
            _, result = web_ai_timeline.analyze(timeline, set(), unittest.mock.Mock(side_effect=[good, InferenceError("quota")]))
        self.assertEqual(result["coverage"]["analyzed"], 6)
        self.assertEqual(result["coverage"]["sent"], 7)
        self.assertEqual(result["coverage"]["error"], "quota")

    def test_official_stills_keep_photo_number_and_do_not_claim_temporal_action(self):
        cache = sample_images.SampleCache(self.root / "sample-cache")
        self.state.sample_cache = cache
        with self.contract.write_transaction() as conn:
            sample_images.land(conn, "DEMO-001", "dmm", [
                "https://pics.dmm.co.jp/digital/video/demo001/demo001jp-1.jpg",
                "https://javdb.com/sample.jpg",
            ], source="sample-test")
        folder = cache.root / "DEMO-001"
        folder.mkdir(parents=True)
        image = Image.new("RGB", (96, 64), "#19233b")
        ImageDraw.Draw(image).rectangle((5, 9, 65, 49), fill="#f7c745")
        image.save(folder / "1.thumb.jpg")
        self.assertEqual(web_ai_library.detail(self.contract, 1)["official_samples"], 1)
        reply = {"tags": [{"tag": tag, "evidence": "sample", "frames": [1]} for tag in ("眼镜", "接吻")],
                 "poses": [], "needs_context": [1]}
        with patch.object(web_ai_library, "infer", return_value=InferenceResult("served-model", reply)):
            result = web_ai_library.suggest(self.state, 1, {"provider": "deepseek", "task": "vision", "image": "official"})
        self.assertEqual(result["coverage"]["source"], "official")
        self.assertEqual(result["tags"], [{"tag": "眼镜", "evidence": "sample",
                                           "frames": [{"frame": 1, "seconds": None}]}])

    def test_usage_counts_provider_output_that_cannot_be_used_and_keeps_oauth_local(self):
        root = self.contract.follow_state_root
        self.assertEqual(ai_usage.summary(root, include_oauth=True)["rows"], [])
        self.assertFalse((root / "ai-usage.db").exists())
        replies = [
            {"model": "served-model", "usage": {"prompt_tokens": 90, "completion_tokens": 5},
             "choices": [{"finish_reason": "length"}]},
            {"model": "served-model", "choices": [{"finish_reason": "stop", "message": {"content": '{"tags":[]}'}}]},
        ]
        with httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(200, json=replies.pop(0)))) as client:
            self.state.http_transport.client = client
            body = {"provider": "deepseek", "task": "tags"}
            with self.assertRaises(UserValueError):
                web_ai_library.suggest(self.state, 1, body)
            web_ai_library.suggest(self.state, 1, body)
        ai_usage.record(root, "openai-oauth", "some-model", "vision", None)
        local_report = ai_usage.summary(root, include_oauth=True, days=7)
        remote_report = ai_usage.summary(root, include_oauth=False, days=7)
        local = local_report["rows"]
        remote = remote_report["rows"]
        self.assertEqual(local_report["days"], 7)
        self.assertEqual(remote_report["daily"], [{
            "day": remote_report["end"], "provider": "deepseek", "requests": 2, "measured": 1,
            "input_tokens": 90, "output_tokens": 5,
        }])
        self.assertEqual(local_report["daily"][1]["provider"], "openai-oauth")
        self.assertIsNone(local_report["daily"][1]["input_tokens"])
        self.assertEqual(remote, [{"provider": "deepseek", "model": "served-model", "task": "tags",
                                   "requests": 2, "measured": 1, "input_tokens": 90, "output_tokens": 5}])
        self.assertEqual(local[0], remote[0])
        self.assertEqual(local[1]["requests"], 1)
        self.assertIsNone(local[1]["input_tokens"])

    def test_organization_usage_aggregates_pages_and_cached_tokens(self):
        replies = [
            {"data": [{"results": [{"input_tokens": 100, "input_cached_tokens": 20, "output_tokens": 12}]}],
             "has_more": True, "next_page": "more"},
            {"data": [{"results": [{"input_tokens": 9, "output_tokens": 1}]}], "has_more": False},
            {"data": [{"results": [{"uncached_input_tokens": 7, "output_tokens": 3, "cache_read_input_tokens": 110,
                                    "cache_creation": {"ephemeral_1h_input_tokens": 5, "ephemeral_5m_input_tokens": 10}}]}],
             "has_more": False},
        ]
        requests = []

        def report(request):
            requests.append(request)
            return httpx.Response(200, json=replies.pop(0))

        with (patch.dict(os.environ, OPENAI_ADMIN_KEY="openai-fixture", ANTHROPIC_ADMIN_KEY="claude-fixture"),
              httpx.Client(transport=httpx.MockTransport(report)) as client):
            self.state.http_transport.client = client
            self.assertEqual(ai_usage.account_usage(self.state, "openai", 30), {"kind": "organization", "tokens": 122})
            self.assertEqual(ai_usage.account_usage(self.state, "anthropic", 7), {"kind": "organization", "tokens": 135})
        self.assertEqual(requests[0].headers["Authorization"], "Bearer openai-fixture")
        self.assertEqual(requests[1].url.params["page"], "more")
        self.assertEqual(requests[2].headers["x-api-key"], "claude-fixture")

    def test_account_usage_keeps_balance_and_subscription_separate_from_tokens(self):
        def balance(request):
            self.assertEqual(request.url.path, "/user/balance")
            self.assertEqual(request.headers["Authorization"], "Bearer fixture-key")
            return httpx.Response(200, json={"balance_infos": [{"currency": "CNY", "total_balance": "24.50"}]})

        with (patch.dict(os.environ, OPENAI_ADMIN_KEY=""), httpx.Client(transport=httpx.MockTransport(balance)) as client):
            self.state.http_transport.client = client
            self.assertEqual(ai_usage.account_usage(self.state, "deepseek", 30),
                             {"kind": "balance", "balances": [{"currency": "CNY", "amount": "24.50"}]})
            self.assertEqual(ai_usage.account_usage(self.state, "openai-oauth", 30), {"kind": "subscription"})
            self.assertEqual(ai_usage.account_usage(self.state, "openai", 30), {"kind": "admin_required"})

    def test_account_usage_classifies_connection_timeout_and_http_error(self):
        def timeout(request):
            raise httpx.ReadTimeout("fixture timeout", request=request)

        def connection(request):
            raise httpx.ConnectError("fixture connection error", request=request)

        def denied(_request):
            return httpx.Response(429, text="fixture response must stay private")

        for transport, expected in (
            (timeout, {"kind": "unavailable", "reason": "timeout"}),
            (connection, {"kind": "unavailable", "reason": "connection"}),
            (denied, {"kind": "unavailable", "reason": "status", "status": 429}),
        ):
            with self.subTest(expected=expected), httpx.Client(transport=httpx.MockTransport(transport)) as client:
                self.state.http_transport.client = client
                self.assertEqual(ai_usage.account_usage(self.state, "deepseek", 30), expected)

    def suggest(self, task, value):
        with patch.object(web_ai_library, "infer", return_value=InferenceResult("fixture-model", value)) as infer:
            result = web_ai_library.suggest(self.state, 1, {"provider": "deepseek", "task": task, "language": "zh-TW"})
        return result, infer.call_args.kwargs["text"]

    def test_translation_is_separate_and_requires_matching_review(self):
        result, text = self.suggest("translate", {"title": "戴眼鏡的人", "summary": "穿藍衣的人正在看書。"})
        self.assertIn("青い服を着た人が本を読む。", text)
        self.assertNotIn("D:/demo", text)
        self.assertEqual(web_ai_library.detail(self.contract, 1)["translations"], [])
        with self.assertRaises(UserValueError):
            web_ai_library.approve(self.contract, 2, {"token": result["token"]})
        web_ai_library.approve(self.contract, 1, {
            "token": result["token"], "translation": {"title": "眼鏡讀者", "summary": result["summary"]},
        })
        row, = web_ai_library.detail(self.contract, 1)["translations"]
        self.assertEqual((row["title"], row["quality"], row["model"]), ("眼鏡讀者", "human", "fixture-model"))
        with self.assertRaises(UserValueError):
            web_ai_library.approve(self.contract, 1, {"token": result["token"]})
        with self.contract.write_transaction() as conn:
            title = conn.execute("SELECT original_title FROM asset WHERE id=1").fetchone()[0]
            self.assertEqual(title, "眼鏡の人")
            personal_records.delete_asset_rows(conn, [1])
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM asset_content_translation").fetchone()[0], 0)

    def test_english_translation_uses_task_model_and_effort_without_changing_tagging(self):
        web_ai_library.configure(self.state, {"provider": "openai", "model": "gpt-5.4-mini", "api_key": "fixture-key"})
        web_ai_library.configure_task(self.state, {"task": "translate", "provider": "openai", "model": "gpt-6-luna",
                                               "effort": "none"}, allow_oauth=False)
        with patch.object(web_ai_library, "infer", return_value=InferenceResult(
                "gpt-6-luna", {"title": "A reader with glasses", "summary": "A person in blue reads a book."})) as infer:
            suggestion = web_ai_library.suggest(self.state, 1, {"task": "translate", "language": "en"})
            self.assertEqual(infer.call_args.args[1], "openai")
            self.assertEqual(infer.call_args.args[2], "gpt-6-luna")
            self.assertEqual(infer.call_args.kwargs["effort"], "none")
            self.assertIn("summary to English", infer.call_args.kwargs["system"])
        self.assertEqual(web_ai_library.detail(self.contract, 1)["translations"], [])
        web_ai_library.approve(self.contract, 1, {"token": suggestion["token"]})
        saved, = web_ai_library.detail(self.contract, 1)["translations"]
        self.assertEqual((saved["language"], saved["title"]), ("en", "A reader with glasses"))
        missing = web_catalog.q_items(self.contract, {"translation_missing": "en"})
        self.assertEqual([row["id"] for row in missing["items"]], [2])
        with patch.object(web_ai_library, "infer", return_value=InferenceResult("gpt-5.4-mini", {"tags": []})) as infer:
            web_ai_library.suggest(self.state, 1, {"provider": "openai", "task": "tags"})
            self.assertEqual(infer.call_args.args[2], "gpt-5.4-mini")
            self.assertEqual(infer.call_args.kwargs["effort"], "low")

    def test_saved_prompts_apply_only_to_the_matching_model_operation(self):
        ai_prompts.configure(self.state, {"scope": "system", "text": "Use short explanations."})
        ai_prompts.configure(self.state, {"scope": "translate", "text": "Choose plain language."})
        ai_prompts.configure(self.state, {"scope": "metadata", "text": "Preserve the studio's official case."})
        with patch.object(web_ai_library, "infer", return_value=InferenceResult(
                "fixture-model", {"title": "A reader", "summary": "A person reads."})) as infer:
            web_ai_library.suggest(self.state, 1, {"task": "translate", "language": "en"})
        call = infer.call_args.kwargs
        self.assertIn("Use short explanations.", call["system"])
        self.assertIn("Choose plain language.", call["system"])
        self.assertNotIn("official case", call["system"])
        self.assertNotIn("fixture-key", call["system"] + call["text"])
        self.assertEqual(json.loads(call["text"])["title"], "眼鏡の人")
        planning = ai_prompts.instructions(self.state, "search", "Keep the schema.")
        self.assertIn("official case", planning)
        self.assertNotIn("Choose plain language.", planning)
        self.assertTrue(planning.endswith("Keep the schema."))
        with self.assertRaises(UserValueError):
            ai_prompts.configure(self.state, {"scope": "translate", "text": "x" * (ai_prompts.LIMIT + 1)})
        restored = ai_prompts.configure(self.state, {"scope": "translate", "text": ""})
        self.assertNotIn("translate", restored["overrides"])
        self.assertIn(json.dumps(restored["defaults"]["translate"], ensure_ascii=False),
                      ai_prompts.instructions(self.state, "translate", ""))

    def test_default_prompts_follow_interface_language_and_overrides_are_verbatim(self):
        chinese = ai_prompts.settings(self.state, "zh-CN")["defaults"]
        english = ai_prompts.settings(self.state, "en")["defaults"]
        self.assertEqual(tuple(chinese), tuple(english))
        for scope in chinese:
            self.assertNotEqual(chinese[scope], english[scope])
        with patch.object(web_ai_library, "infer", return_value=InferenceResult(
                "fixture-model", {"title": "讀者", "summary": "日誌"})) as infer:
            web_ai_library.suggest(self.state, 1, {"task": "translate", "language": "zh-TW"}, prompt_language="en")
        self.assertIn(json.dumps(english["translate"], ensure_ascii=False), infer.call_args.kwargs["system"])
        self.assertIn("Traditional Chinese (Taiwan)", infer.call_args.kwargs["system"])
        ai_prompts.configure(self.state, {"scope": "translate", "text": "保留作品番号"}, "zh-CN")
        self.assertIn("保留作品番号", ai_prompts.instructions(self.state, "translate", "", "en"))
        restored = ai_prompts.configure(self.state, {"scope": "translate", "text": ""}, "en")
        self.assertEqual(restored["defaults"]["translate"], english["translate"])

    def test_open_access_ai_settings_allow_the_host_and_reject_another_lan_device(self):
        from fastapi import HTTPException, Request, Response
        from ipaddress import IPv4Address
        from peach import access, routes_api, routes_pages

        self.state.settings.access_path = self.root / "secrets" / "access.json"
        self.state.settings.mdns_name = "peach-fixture"
        access.save(self.state.settings.access_path, "")
        host_address = str(IPv4Address(bytes((192, 168, 0, 2))))
        other_address = str(IPv4Address(bytes((192, 168, 0, 3))))
        mdns_address = f"{self.state.settings.mdns_name}.local"

        def request(peer, *, host=mdns_address, site="same-origin"):
            return Request({
                "type": "http", "method": "GET", "scheme": "https", "path": "/",
                "query_string": b"",
                "headers": [(b"host", host.encode()), (b"sec-fetch-site", site.encode())],
                "client": (peer, 12345), "server": (host_address, 443),
                "app": SimpleNamespace(state=self.state),
            })

        for host in (mdns_address, host_address):
            with self.subTest(host=host):
                local = request(host_address, host=host)
                connections = routes_api.ai_connections(local, Response())
                self.assertTrue(connections["settings_editable"])
                subscription = next(row for row in connections["providers"] if row["id"] == "openai-oauth")
                self.assertEqual(subscription["status"], "disconnected")
                with patch.object(routes_api.ai_openai_oauth, "start", return_value={"status": "pending"}) as start:
                    self.assertEqual(routes_api.ai_openai_sign_in(local, {})["status"], "pending")
                self.assertEqual(start.call_args.kwargs["result_url"], f"https://{host}/settings/ai/authorization")
                with patch.object(routes_pages.ai_openai_oauth, "status", return_value={"status": "error", "error": "expired"}):
                    receipt = routes_pages.ai_authorization_result(request(host_address, host=host, site="cross-site"))
                self.assertEqual(receipt.status_code, 200)
                self.assertIn("defaults", routes_api.ai_prompt_settings(local, Response()))
                self.assertIn("tasks", routes_api.ai_fixed_tasks(local, Response(), edit=True))
                self.assertIn("rows", routes_api.ai_usage_summary(local, days=30))

        remote = request(other_address)
        with self.assertRaises(HTTPException) as denied:
            routes_api.ai_connections(remote, Response())
        self.assertEqual(denied.exception.status_code, 403)
        self.assertEqual(denied.exception.detail["message_code"], "api.aiLibrary.lanSignIn")
        with patch.object(routes_api, "authenticated_client", return_value=True):
            self.assertFalse(any(row["id"] == "openai-oauth" for row in routes_api.ai_connections(remote, Response())["providers"]))
            with self.assertRaises(HTTPException) as denied:
                routes_api.ai_openai_sign_in(remote, {})
            self.assertEqual(denied.exception.detail["message_code"], "api.configuration.openOnHost")
            with self.assertRaises(HTTPException) as denied_receipt:
                routes_pages.ai_authorization_result(remote)
            self.assertEqual(denied_receipt.exception.status_code, 404)
        with self.assertRaises(HTTPException) as cross_site:
            routes_api.ai_connections(request(host_address, site="cross-site"), Response())
        self.assertEqual(cross_site.exception.detail["message_code"], "api.auth.submitFromSettings")

    def test_shared_subscription_is_scoped_to_private_devices_and_cannot_manage_the_account(self):
        from fastapi import HTTPException, Request, Response
        from peach import access, routes_api

        from ipaddress import IPv4Address
        access.save(self.state.settings.access_path, "")
        host, peer = (str(IPv4Address(bytes((192, 168, 1, tail)))) for tail in (10, 11))
        request = Request({"type": "http", "method": "GET", "scheme": "http", "path": "/",
                           "headers": [(b"host", host.encode()), (b"sec-fetch-site", b"same-origin")],
                           "client": (peer, 1234), "server": (host, 8080),
                           "app": SimpleNamespace(state=self.state)})
        for docker in (True, False):
            with self.subTest(docker=docker), patch.object(routes_api.distribution, "docker", return_value=docker), \
                    patch.object(routes_api.ai_openai_oauth, "status") as status:
                status.return_value = dict(configured=True, status="connected", model="sample", email="private@example.test")
                with self.assertRaises(HTTPException):
                    routes_api._ai_access(request, subscription=True)
                status.return_value["share_with_lan"] = True
                self.assertTrue(routes_api._ai_access(request, subscription=True))
                connections = routes_api.ai_connections(request, Response())
                self.assertFalse(connections["settings_editable"])
                self.assertEqual([row["id"] for row in connections["providers"]], ["openai-oauth"])
                subscription, = connections["providers"]
                self.assertTrue(subscription["configured"])
                self.assertFalse(subscription["manage"])
                self.assertNotIn("email", subscription)
                for body in ({"disconnect": True}, {"set_sharing": True}, {"set_model": True}, {}):
                    with self.assertRaises(HTTPException):
                        routes_api.ai_openai_sign_in(request, body)
                with self.assertRaises(HTTPException):
                    routes_api.ai_search_models(request, "deepseek")
                with self.assertRaises(UserValueError):
                    web_ai_library.task_request(self.state, "translate", provider="deepseek", allow_oauth=True, oauth_only=True)
                provider, _ = web_ai_library.task_request(self.state, "translate", allow_oauth=True, oauth_only=True)
                self.assertEqual(provider, "openai-oauth")

    def test_nas_desktop_management_requires_a_desktop_session_with_ssh(self):
        from peach import chatgpt_transfer, distribution

        cases = (("win32", "", "", "ssh", True), ("darwin", "", "", "ssh", True),
                 ("darwin", "", "", None, False), ("win32", "", "1", "ssh", False),
                 ("win32", "docker", "", "ssh", False), ("linux", "", "", "ssh", False))
        for platform, package, headless, ssh, expected in cases:
            with (self.subTest(platform=platform, package=package, headless=headless, ssh=ssh),
                  patch.object(distribution.sys, "platform", platform),
                  patch.dict(os.environ, PEACH_DISTRIBUTION=package, PEACH_HEADLESS_MANAGED=headless),
                  patch.object(chatgpt_transfer.shutil, "which", return_value=ssh)):
                self.assertEqual(chatgpt_transfer.desktop_available(), expected)

    def test_nas_pairing_request_requires_separate_owner_approval_for_account_changes(self):
        from http.cookies import SimpleCookie
        from fastapi import HTTPException, Request, Response
        from peach import access, chatgpt_transfer, routes_api
        from peach.ai_credentials import store_for

        access.save(self.state.settings.access_path, "")
        def request(cookie="", scheme="https", extra=()):
            return Request({"type": "http", "method": "POST", "scheme": scheme, "path": "/",
                            "headers": [(b"host", b"localhost"), (b"sec-fetch-site", b"same-origin"),
                                        (b"cookie", cookie.encode()), *extra],
                            "client": ("127.0.0.1", 1234), "server": ("127.0.0.1", 443),
                            "app": SimpleNamespace(state=self.state)})

        with patch.object(routes_api.distribution, "docker", return_value=True):
            response = Response()
            code = routes_api.ai_pair_browser(request(), response)["challenge"]
            jar = SimpleCookie()
            jar.load(response.headers["set-cookie"])
            morsel = jar[chatgpt_transfer.OWNER_COOKIE]
            self.assertTrue(morsel["httponly"] and morsel["secure"])
            cookie = f"{morsel.key}={morsel.value}"
            with self.assertRaises(HTTPException):
                routes_api.ai_openai_sign_in(request(cookie), {"disconnect": True})
            chatgpt_transfer.approve_browser(store_for(self.state), code)
            with patch.object(routes_api.ai_openai_oauth, "disconnect", return_value={"revoked": True}) as disconnect:
                self.assertTrue(routes_api.ai_openai_sign_in(request(cookie), {"disconnect": True})["revoked"])
                disconnect.assert_called_once_with(self.state, transfer_only=True)
            for body in ({}, {"set_model": True}):
                with self.assertRaises(HTTPException):
                    routes_api.ai_openai_sign_in(request(cookie), body)
            with self.assertRaises(HTTPException):
                routes_api.ai_openai_sign_in(request(cookie, extra=[(b"forwarded", b"proto=https")]), {"disconnect": True})
            with self.assertRaises(HTTPException):
                routes_api.ai_manage_nas(request(cookie), {"action": "status"})

    def test_nas_password_access_uses_browser_login_and_a_transferred_grant(self):
        from fastapi import Request
        from peach import access, routes_api

        self.state.settings.access_path = self.root / "secrets" / "access.json"
        policy = access.save(self.state.settings.access_path, "sample-admin-password")
        sessions = access.Sessions(access.sessions_path(self.state.settings.access_path))

        def request(cookie, extra=()):
            return Request({"type": "http", "method": "GET", "scheme": "https", "path": "/",
                            "headers": [(b"host", b"localhost"), (b"cookie", f"{access.COOKIE}={cookie}".encode()), *extra],
                            "client": ("127.0.0.1", 1234), "server": ("127.0.0.1", 443),
                            "app": SimpleNamespace(state=self.state)})

        password_cookie, _ = access.issue(policy, 0, sessions, password_login=True)
        api_cookie, _ = access.issue(policy, 0, sessions)
        with patch.object(routes_api.distribution, "docker", return_value=True):
            self.assertFalse(routes_api._oauth_client(request(password_cookie)))
            with patch.object(routes_api.ai_openai_oauth, "migrated", return_value=True):
                self.assertTrue(routes_api._oauth_client(request(password_cookie)))
                self.assertFalse(routes_api._oauth_client(request(api_cookie)))
                self.assertFalse(routes_api._oauth_client(request("")))
                self.assertFalse(routes_api._oauth_client(request(password_cookie, [(b"forwarded", b"proto=https")])))

    def test_public_routes_cannot_use_saved_connections_with_a_valid_session(self):
        from fastapi import HTTPException, Request, Response
        from peach import routes_api

        def request(host, peer, extra=()):
            headers = [("host", host), ("sec-fetch-site", "same-origin"), *extra]
            return Request({"type": "http", "method": "GET", "scheme": "https", "path": "/",
                            "headers": [(key.encode(), value.encode()) for key, value in headers],
                            "client": (peer, 12345), "app": SimpleNamespace(state=self.state)})

        from ipaddress import IPv4Address

        private_host = str(IPv4Address(bytes((192, 168, 0, 2))))
        private_peer = str(IPv4Address(bytes((192, 168, 0, 3))))
        public_requests = (
            request("peach.example.test", "127.0.0.1"),
            request(private_host, "8.8.8.8"),
            request("127.0.0.1", "127.0.0.1", [("cf-ray", "example")]),
            request(private_host, private_peer, [("x-forwarded-host", "peach.example.test")]),
            request("127.0.0.1", "127.0.0.1", [("origin", "https://peach.example.test")]),
        )
        with (patch.dict(os.environ, {"PEACH_HEADLESS_MANAGED": "0"}),
              patch.object(routes_api, "authenticated_client", return_value=True)):
            for public in public_requests:
                for call in (
                    lambda public=public: routes_api.ai_connections(public, Response()),
                    lambda public=public: routes_api.ai_account_usage(public, "deepseek", 30),
                    lambda public=public: routes_api.ai_search_models(public, "openai"),
                    lambda public=public: asyncio.run(routes_api.ai_search_plan(public)),
                    lambda public=public: asyncio.run(routes_api.ai_run_fixed_task(public)),
                    lambda public=public: asyncio.run(routes_api.ai_help_search(public)),
                    lambda public=public: routes_api.ai_asset_suggest(public, 1, {"task": "translate"}),
                ):
                    with self.assertRaises(HTTPException) as denied:
                        call()
                    self.assertEqual(denied.exception.status_code, 403)
                    self.assertEqual(denied.exception.detail["message_code"], "api.aiLibrary.privateAccess")
            private = request(private_host, f"::ffff:{private_peer}")
            result = routes_api.ai_connections(private, Response())
            self.assertTrue(result["providers"])
            self.assertFalse(result["settings_editable"])

    def test_unified_assistant_uses_public_help_and_keeps_local_keyword_search(self):
        payload = {"assistant": True, "use_model": False, "scope": "library"}
        with (patch.object(help_repository, "sources", return_value=[]),
              patch.object(web_ai_help, "_website_sources", return_value=[]) as website,
              patch.object(web_ai_library, "task_request") as model):
            help_result = web_ai_search.plan(self.state, {
                **payload, "query": "如何用 Docker 部署 Peach？部署在 private.example",
            }, allow_oauth=False)
            library_result = web_ai_search.plan(self.state, {
                **payload, "query": "DEMO-001",
            }, allow_oauth=False)
        self.assertIn("PEACH_MEDIA_ROOT", help_result["help"]["answer"])
        self.assertEqual(library_result, {"filters": {"q": "DEMO-001"}})
        self.assertEqual(website.call_args.args[1], "安装与 Docker 部署")
        model.assert_not_called()

    def test_unified_model_routes_help_then_catalog_without_a_mode(self):
        options = {"assistant": True, "use_model": True, "scope": "library"}
        responses = [
            InferenceResult("served-model", {"task": "help", "help_topic": "proxy"}),
            InferenceResult("served-model", {"answer": "Open the proxy settings.", "suggestions": []}),
            InferenceResult("served-model", {"task": "search", "q": "DEMO-001"}),
        ]
        with (patch.object(web_ai_library, "infer", side_effect=responses) as infer,
              patch.object(help_repository, "sources", return_value=[])):
            help_result = web_ai_search.plan(self.state, {
                **options, "query": "How do I change the proxy?",
            }, allow_oauth=False, prompt_language="en")
            catalog = web_ai_search.plan(self.state, {
                **options, "query": "Find DEMO-001",
                "previous_help": {"question": "How do I change the proxy?", "answer": help_result["help"]["answer"]},
            }, allow_oauth=False, prompt_language="en")
        self.assertEqual(help_result["help"]["answer"], "Open the proxy settings.")
        self.assertEqual(catalog["filters"], {"q": "DEMO-001"})
        self.assertIn("Use the previous help turn only", infer.call_args.kwargs["system"])
        self.assertIn("Find DEMO-001", infer.call_args.kwargs["text"])

    def test_search_plan_keeps_supported_filters_and_ignores_model_supplied_results(self):
        proposal = InferenceResult("served-model", {"tag": "眼镜,unknown,眼镜", "year": "2024",
                                    "state": "fresh", "translation_missing": "en", "outside": "DEMO-001",
                                    "items": [{"id": 99}], "sql": "DROP TABLE asset"})
        with patch.object(web_ai_library, "infer", return_value=proposal) as infer:
            result = web_ai_search.plan(self.state, {"query": "Glasses\nwithout English translations", "scope": "library"},
                                    allow_oauth=False)
        self.assertEqual(result, {"filters": {"tag": "眼镜", "year": "2024", "state": "fresh", "translation_missing": "en"},
                                  "provider": "deepseek", "model": "served-model"})
        self.assertIn("Glasses without English translations", infer.call_args.kwargs["text"])

    def test_search_follow_up_sends_only_supported_previous_filters(self):
        proposal = InferenceResult("served-model", {"q": "DEMO-001", "state": "fresh"})
        with patch.object(web_ai_library, "infer", return_value=proposal) as infer:
            result = web_ai_search.plan(self.state, {
                "query": "Only unwatched", "scope": "library",
                "previous_filters": {"q": "DEMO-001", "releaseFrom": "2024-01-31", "releaseTo": "2024-02-31", "items": [41]},
            }, allow_oauth=False)
        self.assertIn('Previous filters: {"q": "DEMO-001", "releaseFrom": "2024-01-31"}', infer.call_args.kwargs["text"])
        self.assertEqual(result["filters"], {"q": "DEMO-001", "state": "fresh"})

    def test_work_plan_returns_a_bounded_metadata_draft(self):
        proposal = InferenceResult("served-model", {
            "task": "metadata", "target": "DEMO-001",
            "metadata": {"title": "Edited title", "release_date": "2024-02-31", "asset_id": 99},
        })
        with patch.object(web_ai_library, "infer", return_value=proposal):
            result = web_ai_search.plan(self.state, {"query": "Give DEMO-001 the title Edited title", "scope": "library"},
                                    allow_oauth=False)
        self.assertEqual(result["filters"], {})
        self.assertEqual(result["work"], {"kind": "metadata", "target": "DEMO-001", "metadata": {"title": "Edited title"}})

    def test_external_search_uses_source_rows_and_excludes_owned_codes(self):
        source_rows = [{"number": "DEMO-001"}, {"number": "TEST-002", "title": "Discovery"},
                       {"number": "TEST-002"}, {"number": "../invalid"}]
        with patch.object(web_ai_search.javdb_public.PUBLIC_API, "search_movies", return_value=source_rows) as search:
            result = web_ai_search.external(self.contract, "keyword")
        search.assert_called_once_with("keyword")
        self.assertEqual(result, {"items": [{"code": "TEST-002", "title": "Discovery"}], "source": "javdb"})

    def test_external_search_projects_verified_cover_and_cast_metadata(self):
        public = web_ai_search.javdb_public.PUBLIC_API
        row = {"number": "TEST-008", "id": "catalog8", "title": "Search title"}
        movie = {"id": "catalog8", "number": "TEST-008", "origin_title": "Source title",
                 "cover_url": "https://pics.dmm.co.jp/digital/video/test008/test008pl.jpg",
                 "actors": [{"id": "actor8", "name": "Performer", "gender": "female"}],
                 "tags": [{"name": "眼镜"}]}
        with patch.object(public, "search_movies", return_value=[row]), patch.object(public, "movie", return_value=movie) as fetch:
            result = web_ai_search.external(self.contract, "title")
        fetch.assert_called_once_with("TEST-008", source_id="catalog8")
        item, = result["items"]
        self.assertEqual(item["title"], "Source title")
        self.assertTrue(item["has_remote_cover"])
        self.assertEqual(item["performer_refs"][0]["name"], "Performer")
        self.assertEqual(item["tags"], ["眼镜"])

    def test_cost_effective_openai_recommendations_cover_both_connection_methods(self):
        for provider in ("openai", "openai-oauth"):
            with self.subTest(provider=provider):
                text = web_ai_library.connection_choices(provider, "gpt-6-luna")
                vision = web_ai_library.connection_choices(provider, "gpt-6.1-terra")
                self.assertEqual(text["suggested_models"]["translate"][0], "gpt-6-luna")
                self.assertEqual(text["suggested_models"]["tags"][0], "gpt-6-luna")
                self.assertEqual(vision["suggested_models"]["vision"][0], "gpt-6.1-terra")
                self.assertEqual(text["default_efforts"]["translate"], "none")
                self.assertEqual(vision["default_efforts"]["vision"], "medium")

    def test_effort_recommendations_follow_the_selected_model_and_task(self):
        cases = [
            ("openai", "gpt-6-luna", "search", "low"),
            ("openai-oauth", "gpt-6.2-astra-2026-10-01", "vision", "high"),
            ("openai", "gpt-6.1-terra", "vision", "medium"),
            ("anthropic", "claude-sonnet-5-5", "tags", "low"),
            ("anthropic", "claude-opus-5-5", "tags", "medium"),
            ("anthropic", "claude-fable-5-2", "vision", "high"),
            ("deepseek", "deepseek-flash", "search", "low"),
            ("deepseek", "deepseek-v4-pro", "search", "high"),
        ]
        for provider, model, task, expected in cases:
            with self.subTest(provider=provider, model=model, task=task):
                result = web_ai_library.model_choices(provider, model)
                self.assertEqual(result["default_efforts"][task], expected)
                self.assertIn(expected, result["efforts"])

    def test_gateway_effort_recommendations_use_only_reported_choices(self):
        model = "vendor/gpt-6.2-astra"
        result = web_ai_library.model_choices("custom", model, protocol="openai", reported=["low", "medium"])
        self.assertEqual(result["default_efforts"]["vision"], "medium")
        self.assertNotIn("high", result["efforts"])
        unknown = web_ai_library.model_choices("custom", model, protocol="openai")
        self.assertEqual(unknown["default_efforts"]["vision"], "default")

    def test_official_connection_precedes_an_override_when_the_task_has_no_profile(self):
        web_ai_library.configure(self.state, {"provider": "anthropic", "model": "relay-model", "api_key": "relay-test-key",
                                         "base_url": "https://gateway.example/v1"})
        provider, _ = web_ai_library.task_request(self.state, "translate", allow_oauth=False)
        self.assertEqual(provider, "deepseek")
        web_ai_library.configure_task(self.state, {"task": "translate", "provider": "anthropic", "model": "relay-model",
                                  "effort": "default"}, allow_oauth=False)
        provider, _ = web_ai_library.task_request(self.state, "translate", allow_oauth=False)
        self.assertEqual(provider, "anthropic")

    def test_text_tag_requires_literal_evidence_and_canonical_tag(self):
        result, _ = self.suggest("tags", {"tags": [
            {"tag": "眼镜", "evidence": "眼鏡"},
            {"tag": "双马尾", "evidence": "fabricated"},
            {"tag": "unknown label", "evidence": "眼鏡"},
        ]})
        self.assertEqual(result["tags"], [{"tag": "眼镜", "evidence": "眼鏡"}])
        with self.contract.read_connection() as conn:
            self.assertIsNone(conn.execute("SELECT 1 FROM asset_tag WHERE asset_id=1").fetchone())
        with self.assertRaises(UserValueError):
            web_ai_library.approve(self.contract, 1, {"token": result["token"], "tags": ["双马尾"]})
        web_ai_library.approve(self.contract, 1, {"token": result["token"], "tags": ["眼镜"]})
        with self.contract.read_connection() as conn:
            self.assertEqual(conn.execute("SELECT tag FROM asset_tag WHERE asset_id=1").fetchone()[0], "眼镜")

    def test_changed_origin_invalidates_pending_translation(self):
        result, _ = self.suggest("translate", {"title": "戴眼鏡的人", "summary": "穿藍衣的人正在看書。"})
        with self.contract.write_transaction() as conn:
            conn.execute("UPDATE asset SET original_title='New source' WHERE id=1")
        with self.assertRaises(UserValueError) as raised:
            web_ai_library.approve(self.contract, 1, {"token": result["token"]})
        self.assertEqual(raised.exception.status_code, 409)

    def test_connection_status_never_returns_key(self):
        result = web_ai_library.connections(self.state)
        row = next(row for row in result["providers"] if row["id"] == "deepseek")
        self.assertTrue(row["configured"])
        self.assertNotIn("fixture-key", json.dumps(result))
        web_ai_library.configure(self.state, {"provider": "deepseek", "remove": True})
        self.assertFalse(next(row for row in web_ai_library.connections(self.state)["providers"]
                              if row["id"] == "deepseek")["configured"])

    def test_opencode_ships_as_a_builtin_preset(self):
        row = next(row for row in web_ai_library.connections(self.state)["providers"] if row["id"] == "opencode")
        self.assertEqual(row["label"], "OpenCode")
        self.assertEqual(row["model"], "grok-build-0.1")
        self.assertEqual(row["host"], "opencode.ai")
        self.assertEqual(row["key_url"], "https://opencode.ai/console")
        self.assertEqual(row["default_base_url"], "https://opencode.ai/inference/openai/v1")
        self.assertFalse(row["configured"])
        suggested = web_ai_library.connection_choices("opencode", "grok-build-0.1")["suggested_models"]
        self.assertEqual(set(suggested), {"translate", "tags", "vision", "search"})

    def test_verification_does_not_replace_saved_credentials(self):
        with patch.object(web_ai_library, "verify_model", return_value="verified-model") as request:
            result = web_ai_library.verify_connection(self.state, {
                "provider": "deepseek", "model": "tested-model", "api_key": "temporary-key",
            })
            request.assert_called_once_with(self.state.http_transport.client, "deepseek", "tested-model", "temporary-key")
        self.assertEqual(result, {"model": "verified-model"})
        configured = next(row for row in web_ai_library.connections(self.state)["providers"] if row["id"] == "deepseek")
        self.assertEqual(configured["model"], "deepseek-flash")

    def test_switching_api_base_requires_a_fresh_key_for_catalog_verify_and_save(self):
        draft = {"provider": "deepseek", "model": "gateway-model", "base_url": "http://localhost/v1", "port": "11434"}
        for operation in (web_ai_library.connection_models, web_ai_library.verify_connection, web_ai_library.configure):
            with self.subTest(operation=operation.__name__), patch.object(web_ai_library, "_saved_key") as read_key:
                with self.assertRaises(UserValueError) as raised:
                    operation(self.state, draft)
                self.assertEqual(raised.exception.code, "api.aiLibrary.endpointKey")
                read_key.assert_not_called()
        result = web_ai_library.configure(self.state, {**draft, "api_key": "gateway-test-key"})
        row = next(row for row in result["providers"] if row["id"] == "deepseek")
        base = "http://localhost:11434/v1"
        self.assertEqual(row["base_url"], base)
        self.assertNotIn("gateway-test-key", json.dumps(result))
        with patch.object(web_ai_library, "list_models", return_value=[]) as catalog:
            web_ai_library.connection_models(self.state, {"provider": "deepseek"})
            catalog.assert_called_once_with(self.state.http_transport.client, "deepseek", "gateway-test-key", base_url=base)
        with patch.object(web_ai_library, "infer", return_value=InferenceResult("gateway-model", {})) as infer:
            _, request = web_ai_library.task_request(self.state, "translate", "deepseek")
            request("catalog example", None, None, instructions="Translate")
            self.assertEqual(infer.call_args.kwargs["base_url"], base)
        with patch.object(ai_usage, "_deepseek_balance") as balance:
            self.assertEqual(ai_usage.account_usage(self.state, "deepseek", 30),
                             {"kind": "unavailable", "reason": "custom_endpoint"})
            balance.assert_not_called()
        with self.assertRaises(UserValueError) as raised:
            web_ai_library.configure(self.state, {"provider": "deepseek", "model": "deepseek-flash", "base_url": ""})
        self.assertEqual(raised.exception.code, "api.aiLibrary.endpointKey")

    def test_standalone_providers_keep_their_own_catalogs_models_and_usage(self):
        base = {"provider": "custom", "protocol": "anthropic", "base_url": "https://gateway.example/v1",
                "port": "9443", "api_key": "example-gateway-key", "model": "gateway/compact"}
        found = [{"id": base["model"], "label": "Compact", "reasoning_levels": ["none", "low", "high"], "vision": True}]
        with patch.object(web_ai_library, "list_models", return_value=found) as listing:
            result = web_ai_library.connection_models(self.state, base)
        self.assertEqual(result["models"][0]["efforts"], ("default", "low", "high"))
        self.assertTrue(result["models"][0]["vision"])
        listing.assert_called_once_with(self.state.http_transport.client, "anthropic", "example-gateway-key",
                                        base_url="https://gateway.example:9443/v1", external=True)
        web_ai_library.configure(self.state, {**base, "label": "Example gateway"})
        result = web_ai_library.configure(self.state, {**base, "label": "Local models", "protocol": "openai",
            "base_url": "http://localhost:3425/v1", "port": "", "model": "local/model", "manual_model": True})
        gateway, local = [row for row in result["providers"] if row.get("custom")]
        self.assertNotEqual(gateway["id"], local["id"])
        self.assertNotIn("example-gateway-key", json.dumps(result))
        self.assertEqual(gateway["base_url"], "https://gateway.example:9443/v1")
        with patch.object(web_ai_library, "list_models") as listing:
            result = web_ai_library.connection_models(self.state, {"provider": local["id"]})
        self.assertEqual(result["models"][0]["id"], local["model"])
        self.assertEqual(result["models"][0]["default_efforts"]["translate"], "default")
        self.assertFalse(result["models"][0]["effort_reported"])
        listing.assert_not_called()
        web_ai_library.configure_task(self.state, {"task": "translate", "provider": gateway["id"],
                                  "model": gateway["model"], "effort": "high"}, allow_oauth=True)
        def inference(*args, **options):
            options["on_usage"](gateway["model"], ai_usage.TokenUsage(4, 1))
            return InferenceResult(gateway["model"], {})

        with patch.object(web_ai_library, "infer", side_effect=inference) as infer:
            provider, request = web_ai_library.task_request(self.state, "translate")
            request("catalog example", None, None, instructions="Translate")
        self.assertEqual(provider, gateway["id"])
        self.assertEqual(infer.call_args.args[1:4], ("anthropic", gateway["model"], "example-gateway-key"))
        self.assertEqual(infer.call_args.kwargs["base_url"], gateway["base_url"])
        self.assertEqual(infer.call_args.kwargs["effort"], "high")
        row, = ai_usage.summary(self.contract.follow_state_root, include_oauth=True)["rows"]
        self.assertEqual((row["provider"], row["input_tokens"], row["output_tokens"]), (gateway["id"], 4, 1))
        self.assertEqual(ai_usage.account_usage(self.state, gateway["id"], 30), {"kind": "custom"})
        with self.assertRaises(UserValueError) as raised:
            web_ai_library.connection_models(self.state, {"provider": gateway["id"], "protocol": "openai"})
        self.assertEqual(raised.exception.code, "api.aiLibrary.endpointKey")
        result = web_ai_library.configure(self.state, {"provider": gateway["id"], "remove": True})
        self.assertEqual([row["id"] for row in result["providers"] if row.get("custom")], [local["id"]])
        self.assertEqual(result["task_profiles"]["translate"], {})
