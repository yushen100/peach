"""跟账本走的界面设置。

只有侧栏顺序进这里。测试重点是两件事：白名单不能被绕过（别的设置不该悄悄跟着
同步过去），以及归一化必须挡住坏载荷——侧栏渲染不出来会让整个导航不可用。
"""
import json
import sqlite3
import tempfile
import unittest
from unittest import mock
from pathlib import Path

from peach import web_settings
from peach.web_contract import WebContract
from peach.web_settings import (
    DEFAULT_SIDEBAR_ORDER,
    normalise_sidebar_order,
    q_settings,
    w_settings,
)

PROFILE_SCHEMA = """
CREATE TABLE profile(
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0,
  settings_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
INSERT INTO profile(id,user_id,name,is_default,settings_json,created_at,updated_at)
VALUES('local-default','local','Default',1,'{}','2026-08-14T12:17:23Z','2026-08-14T12:17:23Z');
"""


class SidebarOrderNormalisationTests(unittest.TestCase):
    def test_unknown_keys_are_dropped_instead_of_rendered(self):
        """不认识的键可能来自旧版本或手改的载荷，留着会渲染出点不开的入口。"""
        self.assertEqual(
            normalise_sidebar_order(["", "tags", "nope", "performers"]),
            ["", "tags", "performers"],
        )

    def test_duplicates_collapse_and_order_is_kept(self):
        self.assertEqual(
            normalise_sidebar_order(["tags", "", "tags", "performers", ""]),
            ["tags", "", "performers"],
        )

    def test_an_empty_result_falls_back_to_the_default(self):
        """空侧栏没有可用性可言，宁可回到默认顺序。"""
        self.assertEqual(normalise_sidebar_order([]), list(DEFAULT_SIDEBAR_ORDER))
        self.assertEqual(normalise_sidebar_order(["nope"]), list(DEFAULT_SIDEBAR_ORDER))
        self.assertEqual(normalise_sidebar_order("tags"), list(DEFAULT_SIDEBAR_ORDER))
        self.assertEqual(normalise_sidebar_order(None), list(DEFAULT_SIDEBAR_ORDER))

    def test_optional_entries_are_accepted(self):
        """可选入口加进侧栏就是「显示」——顺序和显隐是同一个数组。"""
        self.assertEqual(
            normalise_sidebar_order(["", "trash", "quality"]),
            ["", "trash", "quality"],
        )

    def test_old_cleanup_entries_collapse_into_the_combined_destination(self):
        self.assertEqual(
            normalise_sidebar_order(["", "ads", "dupes", "trash"]),
            ["", "data-cleanup", "trash"],
        )


class SettingsRoundTripTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db = Path(self.tmp.name) / "ledger.db"
        con = sqlite3.connect(self.db)
        con.executescript(PROFILE_SCHEMA)
        con.commit()
        con.close()
        self.contract = WebContract(self.db)
        # 系统语言随跑测试的机器变，这里固定成「报不出」。
        system = mock.patch.object(web_settings, "system_language", return_value=None)
        system.start()
        self.addCleanup(system.stop)

    def tearDown(self):
        self.tmp.cleanup()

    def _stored_json(self) -> dict:
        con = sqlite3.connect(self.db)
        try:
            raw = con.execute(
                "SELECT settings_json FROM profile WHERE id='local-default'").fetchone()[0]
        finally:
            con.close()
        return json.loads(raw)

    def test_manage_order_persists_independently_and_appends_missing_entries(self):
        original_sidebar = q_settings(self.contract)['sidebarOrder']
        saved = w_settings(self.contract, {'manageOrder': ['activity', 'stats', 'activity', 'invalid', 3]})
        self.assertEqual(saved['manageOrder'], ['activity', 'stats', 'taste', 'cleanup', 'follow', 'configuration'])
        self.assertEqual(q_settings(self.contract)['manageOrder'], saved['manageOrder'])
        self.assertEqual(q_settings(self.contract)['sidebarOrder'], original_sidebar)
        self.assertEqual(w_settings(self.contract, {'manageOrder': []})['manageOrder'],
                         list(web_settings.DEFAULT_MANAGE_ORDER))

    def test_navigation_groups_keep_independent_orders_and_fixed_first_item(self):
        w_settings(self.contract, {'navigationOrders': {'review': ['studio_logos', 'metadata_fields']}})
        saved = w_settings(self.contract, {'navigationOrders': {'favorites': ['tag', 'all', 'filters'], 'jav': ['online', 'discover']}})
        self.assertEqual(saved['navigationOrders']['review'][:2], ['studio_logos', 'metadata_fields'])
        self.assertEqual(saved['navigationOrders']['favorites'][:3], ['all', 'tag', 'filters'])
        self.assertEqual(saved['navigationOrders']['jav'], ['online', 'discover', 'library', 'wants', 'releases'])
        self.assertEqual(q_settings(self.contract)['navigationOrders'], saved['navigationOrders'])
        reset = w_settings(self.contract, {'navigationOrders': {'review': []}})
        self.assertEqual(reset['navigationOrders']['review'], list(web_settings.NAVIGATION_ORDERS['review']))
        self.assertEqual(reset['navigationOrders']['favorites'], saved['navigationOrders']['favorites'])

    def test_navigation_order_rejects_unknown_groups_and_entries(self):
        for value in ([], {'unknown': []}, {'review': ['unknown']}, {'review': [1]}, {'review': 'metadata_fields'}):
            with self.subTest(value=value), self.assertRaises(ValueError):
                w_settings(self.contract, {'navigationOrders': value})
        self.assertNotIn('navigationOrders', self._stored_json())

    def test_library_order_preserves_stable_ids_and_rejects_invalid_values(self):
        saved = w_settings(self.contract, {'libraryOrder': ['lib-b', 'lib-a']})
        self.assertEqual(saved['libraryOrder'], ['lib-b', 'lib-a'])
        for order in ([1], ['same', 'same'], [''], {}, None):
            with self.subTest(order=order), self.assertRaises(ValueError):
                w_settings(self.contract, {'libraryOrder': order})
        self.assertEqual(q_settings(self.contract)['libraryOrder'], ['lib-b', 'lib-a'])
        self.assertEqual(w_settings(self.contract, {'libraryOrder': []})['libraryOrder'], [])

    def test_sort_controls_preserve_visibility_and_merge_page_groups(self):
        original_sidebar = q_settings(self.contract)['sidebarOrder']
        w_settings(self.contract, {'sortControls': {'catalog': {'order': ['size', 'rating'], 'hidden': ['rating']}}})
        saved = w_settings(self.contract, {'sortControls': {'follow': {'order': ['dur', 'new'], 'hidden': ['new', 'hot', 'dur']}}})
        self.assertEqual(saved['sortControls']['catalog']['order'][:5], ['performer', 'studio', 'tags', 'size', 'rating'])
        self.assertEqual(saved['sortControls']['catalog']['hidden'], ['rating'])
        self.assertEqual(saved['sortControls']['catalog']['order'][-1], 'release')
        self.assertEqual(saved['sortControls']['follow'], {'order': ['source', 'tags', 'dur', 'new', 'hot'], 'hidden': ['new', 'hot', 'dur']})
        self.assertEqual(q_settings(self.contract)['sortControls'], saved['sortControls'])
        self.assertEqual(saved['sidebarOrder'], original_sidebar)
        reset = w_settings(self.contract, {'sortControls': {'catalog': {'order': [], 'hidden': []}}})
        self.assertEqual(reset['sortControls']['catalog'], {'order': list(web_settings.SORT_CONTROL_KEYS['catalog']), 'hidden': []})
        self.assertEqual(reset['sortControls']['follow'], saved['sortControls']['follow'])
        dated = w_settings(self.contract, {'sortControls': {'catalog': {'order': ['release', 'size'], 'hidden': []}}})
        self.assertEqual(dated['sortControls']['catalog']['order'][:5], ['performer', 'studio', 'tags', 'release', 'size'])

    def test_sort_controls_reject_invalid_payloads_before_writing(self):
        invalid = [None, [], {'unknown': {'order': [], 'hidden': []}}, {'catalog': []},
                   {'catalog': {'order': ['missing'], 'hidden': []}},
                   {'catalog': {'order': [], 'hidden': ['size', 'size']}},
                   {'catalog': {'order': [], 'hidden': [1]}},
                   {'catalog': {'order': []}}]
        for value in invalid:
            with self.subTest(value=value), self.assertRaises(ValueError):
                w_settings(self.contract, {'sortControls': value})
        self.assertNotIn('sortControls', self._stored_json())

    def test_an_unset_profile_reads_the_default_order(self):
        self.assertEqual(q_settings(self.contract),
                         {"sidebarOrder": list(DEFAULT_SIDEBAR_ORDER),
                          "tableLayouts": {},
                          "browsePreferences": {},
                          "avatarRefreshDays": 90, "faviconRefreshDays": 365,
                          "followInitialDays": 30, "postSetupTutorialDone": False,
                          "organizeTemplates": {}, "codePatterns": [],
                          "feedHideGroupCompilations": True,
                          "feedHideSoloCompilations": False, "feedHideExcerpts": True,
                          "searchHistoryLimit": None, "performerNameLanguage": "zh-CN", "taskSpeedMode": "standard",
                          "interfaceLanguage": "auto", "systemLanguage": None, "javBrowserWantOnNoMatch": True,
                          "javdbCoverFallback": False, "sourceTagsOriginal": False,
                          "wantStaleSearchDays": 7, "wantStaleAttemptLimit": 3,
                          "sourceBudgetRequests": 6000, "sourceBudgetHours": 4, "sourceBudgetGigabytes": 1})

    def test_table_layouts_merge_independent_tables_and_reset_one_field(self):
        w_settings(self.contract, {"tableLayouts": {"catalog": {
            "widths": {"name": 360}, "visibility": {"library": False}, "order": ["library", "name"],
        }}})
        w_settings(self.contract, {"tableLayouts": {"media-directory": {"widths": {"name": 250}}}})
        current = w_settings(self.contract, {"tableLayouts": {"catalog": {"widths": {}}}})["tableLayouts"]
        self.assertEqual(current, {
            "catalog": {"widths": {}, "visibility": {"library": False}, "order": ["library", "name"]},
            "media-directory": {"widths": {"name": 250}},
        })
        self.assertEqual(q_settings(self.contract)["tableLayouts"], current)

    def test_legacy_table_layout_only_imports_fields_the_instance_has_never_saved(self):
        w_settings(self.contract, {"tableLayouts": {"catalog": {"widths": {}, "order": []}}})
        w_settings(self.contract, {"tableLayouts": {"catalog": {"legacy": {
            "widths": {"name": 420}, "order": ["size", "name"], "visibility": {"size": True},
        }}}})
        self.assertEqual(q_settings(self.contract)["tableLayouts"]["catalog"],
                         {"widths": {}, "order": [], "visibility": {"size": True}})

    def test_invalid_table_layouts_are_rejected_without_partial_writes(self):
        for invalid in ({"widths": {"name": True}}, {"widths": {"name": float("inf")}},
                        {"order": ["name", "name"]}, {"legacy": {"visibility": {"size": 1}}}, {"extra": []}):
            with self.subTest(value=invalid), self.assertRaises(ValueError):
                w_settings(self.contract, {"tableLayouts": {"catalog": invalid, "media-directory": {"order": []}}})
        self.assertEqual(q_settings(self.contract)["tableLayouts"], {})

    def test_code_patterns_are_checked_when_saved(self):
        """写错的规则在保存那一刻报出来；存下的规则去掉空行，读回来是同一份。"""
        rules = [r"^\+{3}\s*(?<code>FC2-PPV-\d+)", "", r"\[(\w+-\d+)\]"]
        saved = w_settings(self.contract, {"codePatterns": rules})["codePatterns"]
        self.assertEqual(saved, [rules[0], rules[2]])
        self.assertEqual(q_settings(self.contract)["codePatterns"], saved)
        for broken in (["(unclosed"], "not a list", ["x" * 201], ["a"] * 21):
            with self.assertRaises(ValueError, msg=repr(broken)[:40]):
                w_settings(self.contract, {"codePatterns": broken})
        self.assertEqual(self._stored_json()["codePatterns"], saved)

    def test_default_task_speed_accepts_each_mode_and_rejects_unknown_values(self):
        from peach.processing_control import default_mode
        for mode in ('low', 'standard', 'high'):
            with self.subTest(mode=mode):
                saved = w_settings(self.contract, {'taskSpeedMode': mode})
                self.assertEqual(saved['taskSpeedMode'], mode)
                self.assertEqual(default_mode(self.contract), mode)
        for value in (None, '', 'fast', 1, ['low']):
            with self.subTest(value=value), self.assertRaises(ValueError):
                w_settings(self.contract, {'taskSpeedMode': value})
        self.assertEqual(q_settings(self.contract)['taskSpeedMode'], 'high')

    def test_name_language_is_shared_and_preserves_other_profile_settings(self):
        self.assertEqual(q_settings(self.contract)['performerNameLanguage'], 'zh-CN')
        self.assertEqual(self._stored_json(), {})
        order = ['tags', '']
        w_settings(self.contract, {'sidebarOrder': order, 'performerNameLanguage': 'ja'})
        other_device = WebContract(self.db.resolve())
        self.assertEqual(q_settings(other_device)['performerNameLanguage'], 'ja')
        w_settings(other_device, {'performerNameLanguage': 'zh-CN'})
        self.assertEqual(q_settings(self.contract)['performerNameLanguage'], 'zh-CN')
        self.assertEqual(self._stored_json(), {'sidebarOrder': order, 'performerNameLanguage': 'zh-CN'})
        for value in ('en', 'ja-local', 'local-ja'):
            with self.subTest(value=value):
                w_settings(other_device, {'performerNameLanguage': value})
                self.assertEqual(q_settings(self.contract)['performerNameLanguage'], value)

    def test_invalid_name_languages_leave_the_stored_preference_unchanged(self):
        w_settings(self.contract, {'performerNameLanguage': 'ja'})
        for value in ('en-US', 'ja ', 'local', None, True, 1, [], {}):
            with self.subTest(value=value), self.assertRaises(ValueError):
                w_settings(self.contract, {'performerNameLanguage': value})
            self.assertEqual(self._stored_json(), {'performerNameLanguage': 'ja'})

    def test_source_tags_setting_round_trips_and_only_accepts_booleans(self):
        w_settings(self.contract, {'performerNameLanguage': 'ja'})
        self.assertFalse(q_settings(self.contract)['sourceTagsOriginal'])
        self.assertTrue(w_settings(self.contract, {'sourceTagsOriginal': True})['sourceTagsOriginal'])
        with self.assertRaises(ValueError):
            w_settings(self.contract, {'sourceTagsOriginal': 'false'})
        self.assertTrue(q_settings(self.contract)['sourceTagsOriginal'])
        self.assertFalse(w_settings(self.contract, {'sourceTagsOriginal': False})['sourceTagsOriginal'])
        self.assertEqual(self._stored_json(), {'performerNameLanguage': 'ja', 'sourceTagsOriginal': False})

    def test_interface_language_is_shared_and_rejects_languages_without_translations(self):
        self.assertEqual(q_settings(self.contract)['interfaceLanguage'], 'auto')
        w_settings(self.contract, {'interfaceLanguage': 'auto'})
        self.assertEqual(q_settings(self.contract)['interfaceLanguage'], 'auto')
        w_settings(self.contract, {'interfaceLanguage': 'en'})
        self.assertEqual(q_settings(WebContract(self.db.resolve()))['interfaceLanguage'], 'en')
        for value in ('fr', 'EN', '', None, 1, ['en']):
            with self.subTest(value=value), self.assertRaises(ValueError):
                w_settings(self.contract, {'interfaceLanguage': value})
        self.assertEqual(self._stored_json(), {'interfaceLanguage': 'en'})

    def test_interface_languages_have_locale_resources(self):
        """后端放行的语言必须有译文目录，否则存进去以后整页回落成中文。

        Weblate 新开的语言先只有目录，翻到能用再登记，所以目录可以比放行的多。
        """
        locales = Path(__file__).resolve().parents[1] / 'resources' / 'locales'
        present = {path.name for path in locales.iterdir() if path.is_dir() and path.name != 'glossary'}
        self.assertLessEqual(set(web_settings.INTERFACE_LANGUAGES), present)

    def test_a_hand_broken_rule_reads_as_unset(self):
        con = sqlite3.connect(self.db)
        con.execute("UPDATE profile SET settings_json=? WHERE id='local-default'",
                    (json.dumps({"codePatterns": ["(unclosed"]}),))
        con.commit()
        con.close()
        self.assertEqual(q_settings(self.contract)["codePatterns"], [])

    def test_the_search_history_limit_stays_unset_until_a_device_writes_it(self):
        """没写过读出 None，前端据此把本机记着的那个数同步上来一次；写过之后各端读同一个数。"""
        self.assertIsNone(q_settings(self.contract)["searchHistoryLimit"])
        for limit in (0, 5, 50, "20"):
            w_settings(self.contract, {"searchHistoryLimit": limit})
            self.assertEqual(q_settings(self.contract)["searchHistoryLimit"], int(limit))
        for odd in (-1, 51, True, None, "many", 3.5, [5]):
            with self.assertRaises(ValueError, msg=repr(odd)):
                w_settings(self.contract, {"searchHistoryLimit": odd})
        self.assertEqual(self._stored_json(), {"searchHistoryLimit": 20})

    def test_the_compilation_switches_take_only_booleans(self):
        with self.assertRaises(ValueError):
            w_settings(self.contract, {"feedHideSoloCompilations": "yes"})
        self.assertEqual(web_settings.hidden_compilations(self.contract),
                         frozenset({"group", "excerpt"}))
        w_settings(self.contract, {"feedHideSoloCompilations": True,
                                   "feedHideGroupCompilations": False, "feedHideExcerpts": False})
        self.assertEqual(web_settings.hidden_compilations(self.contract), frozenset({"solo"}))

    def test_the_watermarked_cover_fallback_defaults_off_and_takes_only_booleans(self):
        """#531：没有别的封面时用不用 JavDB 带水印的图，默认关，跟着账本走。"""
        self.assertFalse(q_settings(self.contract)["javdbCoverFallback"])
        with self.assertRaises(ValueError):
            w_settings(self.contract, {"javdbCoverFallback": "on"})
        self.assertTrue(w_settings(self.contract, {"javdbCoverFallback": True})["javdbCoverFallback"])
        self.assertEqual(self._stored_json(), {"javdbCoverFallback": True})

    def test_the_browser_want_switch_defaults_on_and_takes_only_booleans(self):
        self.assertTrue(q_settings(self.contract)["javBrowserWantOnNoMatch"])
        with self.assertRaises(ValueError):
            w_settings(self.contract, {"javBrowserWantOnNoMatch": "off"})
        self.assertEqual(self._stored_json(), {})
        self.assertFalse(w_settings(self.contract, {"javBrowserWantOnNoMatch": False})["javBrowserWantOnNoMatch"])
        self.assertFalse(q_settings(self.contract)["javBrowserWantOnNoMatch"])
        self.assertEqual(self._stored_json(), {"javBrowserWantOnNoMatch": False})

    def test_the_want_search_cadence_takes_only_listed_choices(self):
        for body in ({"wantStaleSearchDays": 2}, {"wantStaleAttemptLimit": -1}, {"wantStaleAttemptLimit": True}):
            with self.assertRaises(ValueError):
                w_settings(self.contract, body)
        self.assertEqual(self._stored_json(), {})
        saved = w_settings(self.contract, {"wantStaleSearchDays": 14, "wantStaleAttemptLimit": 0})
        self.assertEqual((saved["wantStaleSearchDays"], saved["wantStaleAttemptLimit"]), (14, 0))
        self.assertEqual(self._stored_json(), {"wantStaleSearchDays": 14, "wantStaleAttemptLimit": 0})

    def test_the_source_budget_takes_only_listed_choices(self):
        """每趟采集预算三项只收列出的档位；拒收时整次不写。"""
        for body in ({"sourceBudgetRequests": 7000}, {"sourceBudgetHours": True}, {"sourceBudgetGigabytes": "2"},
                     {"sourceBudgetHours": 8, "sourceBudgetRequests": 1}):
            with self.assertRaises(ValueError, msg=repr(body)):
                w_settings(self.contract, body)
        self.assertEqual(self._stored_json(), {})
        saved = w_settings(self.contract, {"sourceBudgetRequests": 24000, "sourceBudgetHours": 12})
        self.assertEqual((saved["sourceBudgetRequests"], saved["sourceBudgetHours"], saved["sourceBudgetGigabytes"]),
                         (24000, 12, 1))
        self.assertEqual(self._stored_json(), {"sourceBudgetRequests": 24000, "sourceBudgetHours": 12})

    def test_avatar_and_favicon_periods_are_read_only(self):
        settings = q_settings(self.contract)
        self.assertEqual(settings["avatarRefreshDays"], 90)
        self.assertEqual(settings["faviconRefreshDays"], 365)
        for key in ("avatarRefreshDays", "faviconRefreshDays", "metadataRefreshDays"):
            with self.assertRaises(ValueError):
                w_settings(self.contract, {key: 7})
        self.assertEqual(self._stored_json(), {})

    def test_a_written_order_survives_a_reread(self):
        order = ["", "follow", "tags", "trash"]
        self.assertEqual(w_settings(self.contract, {"sidebarOrder": order}),
                         {"ok": True, "sidebarOrder": order, "tableLayouts": {}, "browsePreferences": {},
                          "avatarRefreshDays": 90, "faviconRefreshDays": 365,
                          "followInitialDays": 30, "postSetupTutorialDone": False,
                          "organizeTemplates": {}, "codePatterns": [],
                          "feedHideGroupCompilations": True,
                          "feedHideSoloCompilations": False, "feedHideExcerpts": True,
                          "searchHistoryLimit": None, "performerNameLanguage": "zh-CN", "taskSpeedMode": "standard",
                          "interfaceLanguage": "auto", "systemLanguage": None, "javBrowserWantOnNoMatch": True,
                          "javdbCoverFallback": False, "sourceTagsOriginal": False,
                          "wantStaleSearchDays": 7, "wantStaleAttemptLimit": 3,
                          "sourceBudgetRequests": 6000, "sourceBudgetHours": 4, "sourceBudgetGigabytes": 1})
        self.assertEqual(q_settings(self.contract)["sidebarOrder"], order)
        self.assertEqual(self._stored_json()["sidebarOrder"], order)

    def test_ai_sidebar_entry_upgrades_the_old_default_and_can_be_hidden(self):
        previous = ["", "follow", "jav", "performers", "tags", "studios", "flagged", "manage"]
        web_settings._write_settings(self.contract, {"sidebarOrder": previous})
        self.assertEqual(q_settings(self.contract)["sidebarOrder"], list(DEFAULT_SIDEBAR_ORDER))
        self.assertEqual(w_settings(self.contract, {"sidebarOrder": previous})["sidebarOrder"], previous)
        self.assertEqual(q_settings(self.contract)["sidebarOrder"], previous)

    def test_ai_sidebar_entry_preserves_an_existing_custom_order(self):
        custom = ["jav", "", "follow"]
        web_settings._write_settings(self.contract, {"sidebarOrder": custom})
        self.assertEqual(q_settings(self.contract)["sidebarOrder"], custom)
        self.assertEqual(w_settings(self.contract, {"sidebarOrder": [*custom, "ai"]})["sidebarOrder"], [*custom, "ai"])

    def test_browse_preferences_import_and_merge_without_replacing_other_devices_choices(self):
        w_settings(self.contract, {"browsePreferences": {
            "catalogView": "list", "theme": "light", "pageSizes": {"library": 30},
        }})
        w_settings(self.contract, {"browsePreferences": {
            "legacy": {"catalogView": "cards", "pageSizes": {"library": 50, "feeds": 40}},
            "pageSizes": {"jav-releases": 24}, "queueSort": {"junk-files": {"sort": "size", "dir": "desc"}},
        }})
        expected = {
            "catalogView": "list", "theme": "light", "pageSizes": {"library": 30, "feeds": 40, "jav-releases": 24},
            "queueSort": {"junk-files": {"sort": "size", "dir": "desc"}},
        }
        self.assertEqual(q_settings(self.contract)["browsePreferences"], expected)
        w_settings(self.contract, {"browsePreferences": {"queueSort": {"junk-files": None}}})
        expected["queueSort"]["junk-files"] = None
        for invalid in ({"localAppearance": True}, {"pageSizes": {"library": True}}, {"legacy": {"theme": "unsupported"}}):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                w_settings(self.contract, {"browsePreferences": invalid})
        self.assertEqual(q_settings(self.contract)["browsePreferences"], expected)

    def test_the_tutorial_marker_is_a_boolean_that_survives_a_reread(self):
        """装完就是装完：换台设备打开不该再被教一遍，所以它也跟着账本走。"""
        self.assertFalse(q_settings(self.contract)["postSetupTutorialDone"])
        self.assertTrue(w_settings(self.contract, {"postSetupTutorialDone": True})
                        ["postSetupTutorialDone"])
        self.assertIs(self._stored_json()["postSetupTutorialDone"], True)
        for truthy in ("yes", 1, [1]):
            self.assertFalse(w_settings(self.contract, {"postSetupTutorialDone": truthy})
                             ["postSetupTutorialDone"], truthy)
        w_settings(self.contract, {"postSetupTutorialDone": True})
        self.assertEqual(w_settings(self.contract, {"sidebarOrder": ["", "tags"]})
                         ["postSetupTutorialDone"], True)

    def test_initial_history_range_is_persisted_without_changing_other_preferences(self):
        w_settings(self.contract, {"sidebarOrder": ["", "tags"]})
        for days in (0, 7, 30, 90):
            self.assertEqual(w_settings(self.contract, {"followInitialDays": days})['followInitialDays'], days)
            self.assertEqual(web_settings.follow_initial_days(self.contract), days)
        self.assertEqual(q_settings(self.contract)['sidebarOrder'], ['', 'tags'])
        for invalid in (-1, True, None, 'invalid', 3650):
            self.assertEqual(w_settings(self.contract, {"followInitialDays": invalid})['followInitialDays'], 30)

    def test_a_write_normalises_before_it_lands(self):
        """坏载荷不能进账本——存进去之后每次读都要再挡一遍。"""
        w_settings(self.contract, {"sidebarOrder": ["tags", "nope", "tags", ""]})
        self.assertEqual(self._stored_json()["sidebarOrder"], ["tags", ""])

    def test_settings_outside_the_allow_list_are_refused(self):
        """白名单不是黑名单：新增设置字段的人必须显式表态它该不该跨机同步。"""
        with self.assertRaises(ValueError) as caught:
            w_settings(self.contract, {"hoverDelaySeconds": 3})
        self.assertIn("hoverDelaySeconds", str(caught.exception))
        with self.assertRaises(ValueError):
            w_settings(self.contract, {"sidebarOrder": [""], "batchSize": 90})
        self.assertEqual(self._stored_json(), {}, "被拒的请求不该留下任何写入")

    def test_a_write_merges_instead_of_replacing_the_whole_blob(self):
        """请求没提到的键要保持原样，否则旧版本前端提交一次就会抹掉新字段。"""
        con = sqlite3.connect(self.db)
        con.execute("UPDATE profile SET settings_json=? WHERE id='local-default'",
                    (json.dumps({"futureKey": "keep me"}),))
        con.commit()
        con.close()
        w_settings(self.contract, {"sidebarOrder": ["", "tags"]})
        self.assertEqual(self._stored_json()["futureKey"], "keep me")

    def test_a_corrupt_blob_reads_as_unset_rather_than_breaking_the_page(self):
        con = sqlite3.connect(self.db)
        con.execute("UPDATE profile SET settings_json='not json' WHERE id='local-default'")
        con.commit()
        con.close()
        self.assertEqual(q_settings(self.contract)["sidebarOrder"],
                         list(DEFAULT_SIDEBAR_ORDER))

    def test_a_non_object_body_is_a_type_error(self):
        with self.assertRaises(TypeError):
            w_settings(self.contract, ["", "tags"])
        with self.assertRaises(ValueError):
            w_settings(self.contract, {})


class ContractRegistrationTests(unittest.TestCase):
    def test_the_routes_are_registered_and_the_write_stays_behind_the_ledger_gate(self):
        """写侧栏顺序要写账本，所以它必须留在只读闸门后面。

        reader（macOS）因此改不了顺序，但读到的是 writer 的那一份——这正是
        「同一份习惯」的意思，不是缺陷。
        """
        from peach import web_contract

        self.assertIs(web_contract.GET_HANDLERS["/api/settings"], q_settings)
        self.assertIs(web_contract.POST_HANDLERS["/api/settings"], w_settings)
        self.assertNotIn(
            "/api/settings", web_contract.READ_ONLY_POST_ROUTES,
            "这个 POST 写数据库，不能放进只读白名单",
        )

    def test_the_sidebar_key_lists_match_the_web_surface(self):
        """键表是前后端共用的语义契约，两边各写一份就会漂。

        漂了不会报错：后端把前端没有的键判成合法、存进账本，前端渲染时又整个丢掉，
        表现是「排好的顺序刷新后自己变了」。所以逐字比对两份清单。
        """
        import re

        page = (Path(__file__).resolve().parents[1] / "frontend" / "src" / "sidebar.ts").read_text(
            encoding="utf-8")

        def js_list(name):
            raw = re.search(rf"export const {name}: readonly string\[\] = \[(.*?)\];", page).group(1)
            return tuple(item.strip().strip("'") for item in raw.split(","))

        self.assertEqual(js_list("DEFAULT_SIDEBAR_ORDER"), DEFAULT_SIDEBAR_ORDER)
        # AI 助手紧接首页。系列、事务所、播放列表和沉浸模式可按需添加。
        self.assertEqual(
            DEFAULT_SIDEBAR_ORDER,
            ("", "ai", "follow", "jav", "performers", "tags", "studios", "flagged", "manage"))
        self.assertNotIn("playlists", DEFAULT_SIDEBAR_ORDER)
        self.assertIn("series", web_settings.OPTIONAL_SIDEBAR_KEYS)
        self.assertIn("agencies", web_settings.OPTIONAL_SIDEBAR_KEYS)
        self.assertIn("playlists", web_settings.OPTIONAL_SIDEBAR_KEYS)
        self.assertIn("immerse", web_settings.OPTIONAL_SIDEBAR_KEYS)
        self.assertEqual(js_list("OPTIONAL_SIDEBAR_KEYS"),
                         web_settings.OPTIONAL_SIDEBAR_KEYS)

    def test_initial_history_choices_are_in_settings_and_match_the_server(self):
        import re
        root = Path(__file__).resolve().parents[1]
        page = (root / 'frontend/src/application/initial-follow-ranges.ts').read_text(encoding='utf-8')
        options = re.search(r'\bFOLLOW_INITIAL_RANGE_OPTIONS\s*=\s*\[(.*?)\]\s*as const', page, re.S).group(1)
        self.assertEqual(tuple(int(value) for value in re.findall(r"\['(\d+)',", options)),
                         web_settings.FOLLOW_INITIAL_DAYS)

if __name__ == "__main__":
    unittest.main()
