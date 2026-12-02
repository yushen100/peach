(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "a9580b87-1adb-494f-83b6-bd3b287cd5fa", e._sentryDebugIdIdentifier = "sentry-dbid-a9580b87-1adb-494f-83b6-bd3b287cd5fa");
	} catch {}
})();
import { $fe21c36db05242bb$export$d7b12c4107be0d61 as e, AMANE_BRIDGE_CHECK_URL as t, AMANE_BRIDGE_KEY as n, AMANE_BRIDGE_REBUILD_URL as r, ActionSpinner as i, Button as a, CHECK_ALL_KEY as o, COVER_JOB_KEY as s, CUSTOM_SOURCES_KEY as c, CUSTOM_SOURCES_URL as l, Checkbox as u, CodeBlock as d, Disclosure as f, ErrorText as p, ExternalLink as m, Fact as h, FactList as g, FieldLabel as _, Footer as v, Help as y, Input as b, IssueRow as ee, JAVDB_BROWSER_LOGIN_URL as te, LinkButton as ne, Note as x, QueryErrorNote as S, Rows as re, SCRAPING_CHECK_ALL_URL as C, SCRAPING_CHECK_URL as ie, SCRAPING_COVER_URL as ae, SCRAPING_KEY as w, SCRAPING_SETTINGS_URL as oe, SEGMENT as se, SEGMENTED_TRACK as ce, Section as T, SectionToc as E, SegmentedRadioGroup as le, Select$1 as ue, SelectField as D, SelectItem$1 as de, SettingsCard as fe, SettingsRow as pe, SiteMark as O, Stack as k, StatusLabel as A, TaskProgress as j, __toESM as M, activityKind as N, apiSend as P, busyProps as F, checkText as me, codedText as I, composingKey as L, confirmModal as R, errorMessage as z, esc as B, fetchAmaneBridge as V, fetchCheckAllJob as H, fetchCoverJob as he, fetchCustomSources as U, fetchSources as ge, i2 as _e, interfaceLanguage as ve, jobText as W, joinList as G, momentText as K, partsLabel as q, queryClient as J, require_jsx_runtime as ye, require_react as Y, serverLabel as be, spinnerHtml as xe, t as X, useAction as Se, useBackgroundJob as Ce, useMutation as Z, useQuery as we } from "./peach-app.js";
import { ConnectionStatus as Te } from "./peach-app.connection-status-BrXhLGSm.js";
import { Page as Ee } from "./peach-app.page-QAncjzM1.js";
import { SourceBrowserLoginButton as De, SourceBrowserLoginStatus as Oe, sourceBrowserLoginUrl as ke, useSourceBrowserLogin as Ae } from "./peach-app.source-browser-login-x7L-xBDi.js";
// src/react/scraping/custom-sources.tsx
var Q = /* @__PURE__ */ M(Y(), 1), $ = ye(), je = [
	["code", X("manage:shared.code")],
	["title", X("manage:shared.title")],
	["studio", X("manage:customSources.fieldStudio")],
	["series", X("manage:shared.series")],
	["release_date", X("manage:shared.releaseDate")],
	["performers", X("manage:customSources.fieldPerformers")],
	["tags", X("manage:customSources.fieldTags")]
], Me = [
	["censored", X("manage:customSources.typeCensored")],
	["amateur", X("manage:customSources.typeAmateur")],
	["uncensored", X("manage:shared.uncensored")],
	["fc2", "FC2"],
	["kmib", X("manage:customSources.typeKoreanMib")],
	["other", X("manage:shared.other")],
	["unsure", X("manage:customSources.typeUnverifiedCode")],
	["unknown", X("manage:shared.unknown")]
], Ne = () => ({
	name: "",
	endpoint: "",
	enabled: !1,
	fields: {
		code: "id",
		title: "title"
	},
	content_types: ["censored"]
});
function Pe({ receipt: e }) {
	let [t, n] = (0, Q.useState)(null), r = we({
		queryKey: c,
		queryFn: ({ signal: e }) => U(e)
	}), i = Se(), o = (e) => J.setQueryData(c, e), s = !!(r.isPending || r.error || r.data?.items.length || i.error), u = /* @__PURE__ */ (0, $.jsx)(a, {
		variant: "secondary",
		onClick: () => n(Ne()),
		children: X("manage:customSources.addSource")
	});
	return /* @__PURE__ */ (0, $.jsxs)(T, {
		id: "custom-sources",
		title: X("manage:customSources.title"),
		children: [
			s ? /* @__PURE__ */ (0, $.jsxs)(k, { children: [
				r.isPending ? /* @__PURE__ */ (0, $.jsxs)("div", {
					role: "status",
					"data-skeleton": "",
					"aria-label": X("manage:customSources.loading"),
					className: "flex min-h-9 items-center gap-3",
					"aria-busy": "true",
					children: [/* @__PURE__ */ (0, $.jsx)("span", {
						className: "skeleton-sheen h-3.5 w-1/3 rounded-sm",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, $.jsx)("span", {
						className: "skeleton-sheen ml-auto h-8 w-24 rounded-lg",
						"aria-hidden": "true"
					})]
				}) : null,
				r.error ? /* @__PURE__ */ (0, $.jsx)(S, {
					titleKey: "manage:customSources.loadFailed",
					query: r
				}) : null,
				r.data?.items.map((t) => /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: "min-w-0 flex-1",
							children: t.name
						}),
						/* @__PURE__ */ (0, $.jsx)(A, {
							tone: t.enabled ? "success" : "neutral",
							children: t.enabled ? X("manage:customSources.enabled") : X("manage:customSources.disabled")
						}),
						/* @__PURE__ */ (0, $.jsx)(a, {
							variant: "secondary",
							onClick: () => n(t),
							children: X("manage:shared.edit")
						}),
						/* @__PURE__ */ (0, $.jsx)(a, {
							variant: "secondary",
							...F(i.busy === t.id),
							onClick: () => void i.run(t.id, (e) => P(l, {
								...t,
								enabled: !t.enabled
							}, "POST", e), (n) => {
								o(n), e(t.enabled ? X("manage:customSources.sourceDisabled") : X("manage:customSources.sourceEnabled"));
							}),
							children: t.enabled ? X("manage:customSources.disable") : X("manage:customSources.enable")
						}),
						/* @__PURE__ */ (0, $.jsx)(a, {
							variant: "secondary",
							onClick: () => R({
								title: X("manage:customSources.deleteTitle"),
								body: X("manage:customSources.deleteBody", { name: B(t.name) }),
								confirmLabel: X("manage:customSources.deleteConfirm"),
								danger: !0,
								holdToConfirm: !0,
								onConfirm: async () => {
									o(await P(l, {
										action: "delete",
										id: t.id
									})), n(null), e(X("manage:customSources.deleted"));
								}
							}),
							children: X("manage:shared.delete")
						})
					]
				}, t.id)),
				i.error ? /* @__PURE__ */ (0, $.jsx)(p, { children: i.error }) : null
			] }) : null,
			t ? null : s ? /* @__PURE__ */ (0, $.jsx)(v, { children: u }) : /* @__PURE__ */ (0, $.jsx)(k, { children: /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex justify-end",
				children: u
			}) }),
			t ? /* @__PURE__ */ (0, $.jsx)(Fe, {
				initial: t,
				cancel: () => n(null),
				saved: (t) => {
					o(t), n(null), e(X("manage:customSources.saved"));
				}
			}, t.id || "new") : null
		]
	});
}
function Fe({ initial: e, cancel: t, saved: n }) {
	let [r, i] = (0, Q.useState)(e), [o, s] = (0, Q.useState)(""), [c, f] = (0, Q.useState)(""), m = (0, Q.useRef)(0), h = Se(), g = (e) => {
		m.current++, i((t) => ({
			...t,
			...e
		})), f("");
	};
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		"aria-label": X("manage:customSources.formLabel"),
		"aria-busy": h.busy === "preview",
		onSubmit: (e) => {
			e.preventDefault(), h.run("save", (e) => P(l, r, "POST", e), n);
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(k, { children: [
			/* @__PURE__ */ (0, $.jsx)(b, {
				label: X("manage:customSources.name"),
				value: r.name,
				maxLength: 80,
				onChange: (e) => g({ name: e })
			}),
			/* @__PURE__ */ (0, $.jsx)(b, {
				label: X("manage:customSources.endpoint"),
				value: r.endpoint,
				maxLength: 2048,
				placeholder: "https://example.com/api/movies/{code}",
				onChange: (e) => g({ endpoint: e })
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(_, { children: X("manage:customSources.network") }), /* @__PURE__ */ (0, $.jsx)(D, {
					id: "custom-source-network",
					label: X("manage:customSources.network"),
					epoch: 0,
					value: r.network || "direct",
					options: [["direct", X("manage:processingTraffic.connectionDirect")], ["peach_proxy", X("manage:customSources.peachProxy")]],
					onPick: (e) => g({ network: e })
				})]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(_, { children: X("manage:customSources.codeFormat") }), /* @__PURE__ */ (0, $.jsx)(D, {
					id: "custom-source-code-format",
					label: X("manage:customSources.codeFormat"),
					epoch: 0,
					value: r.code_format || "original",
					options: [
						["original", X("manage:customSources.codeAsIs")],
						["lowercase", X("manage:customSources.codeLowercase")],
						["compact", X("manage:customSources.codeNoHyphens")],
						["underscore", X("manage:customSources.codeUnderscores")]
					],
					onPick: (e) => g({ code_format: e })
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)(y, { children: X("manage:customSources.help") }),
			je.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(b, {
				label: X("manage:customSources.fieldPath", { field: t }),
				value: r.fields[e] || "",
				onChange: (t) => {
					let n = { ...r.fields };
					t ? n[e] = t : delete n[e], g({ fields: n });
				}
			}, e)),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-wrap gap-3",
				role: "group",
				"aria-label": X("manage:customSources.contentTypes"),
				children: Me.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(u, {
					isSelected: r.content_types.includes(e),
					onChange: (t) => g({ content_types: t ? [...r.content_types, e] : r.content_types.filter((t) => t !== e) }),
					children: t
				}, e))
			}),
			/* @__PURE__ */ (0, $.jsx)(u, {
				isSelected: r.enabled,
				onChange: (e) => g({ enabled: e }),
				children: X("manage:customSources.enableSource")
			}),
			/* @__PURE__ */ (0, $.jsx)(b, {
				label: X("manage:customSources.testCode"),
				value: o,
				onChange: (e) => {
					m.current++, s(e), f("");
				},
				onKeyDown: (e) => {
					if (e.key !== "Enter" || L(e.nativeEvent)) return;
					e.preventDefault();
					let t = m.current;
					h.run("preview", (e) => P(l, {
						...r,
						code: o,
						action: "preview"
					}, "POST", e), (e) => {
						t === m.current && f(JSON.stringify(e.record, null, 2));
					}, (e) => {
						t === m.current && h.setError(z(e));
					});
				}
			}),
			h.busy === "preview" ? /* @__PURE__ */ (0, $.jsxs)(y, {
				role: "status",
				children: [/* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: xe(X("manage:customSources.testing")) } }), X("manage:customSources.testing")]
			}) : null,
			c ? /* @__PURE__ */ (0, $.jsx)(d, {
				code: c,
				language: "json",
				label: X("manage:customSources.response")
			}) : null,
			h.error ? /* @__PURE__ */ (0, $.jsx)(p, { children: h.error }) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(v, { children: [/* @__PURE__ */ (0, $.jsx)(a, {
			variant: "secondary",
			type: "button",
			onClick: t,
			children: X("manage:shared.cancel")
		}), /* @__PURE__ */ (0, $.jsx)(a, {
			type: "submit",
			...F(h.busy === "save"),
			children: X("manage:customSources.saveSource")
		})] })]
	});
}
// src/react/scraping/scraping-page.tsx
var Ie = [["peach", X("manage:customSources.peachProxy")], ["direct", X("manage:sourceSettings.direct")]];
function Le(e) {
	return Ie.some(([t]) => t === e) || !e ? [...Ie] : [...Ie, [e, e]];
}
function Re(e) {
	try {
		return new URL(e).host || e;
	} catch {
		return e;
	}
}
var ze = [["paste", X("manage:sourceSettings.pasteCookie")], ["file", X("manage:sourceSettings.uploadFile")]], Be = [w];
function Ve() {
	return /* @__PURE__ */ (0, $.jsx)(O, { source: "github" });
}
function He({ source: t, browserAvailable: n, toast: r, open: i, onOpenChange: o }) {
	let s = t.source === "javdb", c = n && (s || t.browser_login === !0), [l, u] = (0, Q.useState)(t.network), [d, h] = (0, Q.useState)(""), [g, y] = (0, Q.useState)(""), [ee, S] = (0, Q.useState)(""), [C, ae] = (0, Q.useState)(ze[0][0]), [T, E] = (0, Q.useState)(""), [D, j] = (0, Q.useState)(""), M = (0, Q.useRef)(null);
	function N() {
		h(""), y(""), S(""), E(""), j(""), M.current && (M.current.value = "");
	}
	let L = Z({
		mutationFn: (e) => P(oe, {
			source: t.source,
			network: l,
			cookie: d,
			cookies_text: ee,
			revoke: e,
			...g ? { api_key: g } : {}
		}),
		onSuccess: (e, n) => {
			J.setQueryData(w, (t) => t && {
				...t,
				sources: t.sources.map((t) => t.source === e.saved.source ? e.saved : t)
			}), N(), r(X(n ? t.accepts_api_key ? "manage:sourceSettings.apiKeyRemoved" : "manage:sourceSettings.cookieRevoked" : "manage:sourceSettings.saved"));
		}
	}), R = Z({ mutationFn: () => P(ie, {
		source: t.source,
		lookup: !0
	}) }), B = Z({ mutationFn: () => P(ie, {
		source: t.source,
		verify_session: !0
	}) }), V = Ae(s ? te : ke(t.source), c && i, Be), H = L.isPending || R.isPending || B.isPending || V.busy, he = (e) => {
		e.preventDefault(), H || (R.reset(), B.reset(), L.mutate(!1));
	}, U = () => {
		H || (R.reset(), B.reset(), L.mutate(!0));
	}, ge = () => {
		H || (L.reset(), R.mutate());
	};
	async function W(e) {
		let t = e.currentTarget, n = t.files?.[0];
		if (S(""), j(""), !n) E("");
		else if (n.size > 262144) t.value = "", E(""), j(X("manage:sourceSettings.cookieTooLarge"));
		else try {
			let e = await n.text();
			S(e), E(n.name);
		} catch {
			j(X("manage:sourceSettings.cookieFileUnread"));
		}
	}
	let G = D || (L.error ? z(L.error) : "") || (R.error ? z(R.error) : "") || (B.error ? z(B.error) : "") || V.error, K = R.data?.results ?? [], q = B.data?.results[0], ye = l === "peach" || t.accepts_cookie || t.accepts_api_key || t.browser || !!G || K.length > 0, Y = I(t, "label"), be = /* @__PURE__ */ (0, $.jsxs)("form", {
		"aria-label": Y,
		noValidate: !0,
		onSubmit: he,
		className: "min-w-0 wrap-anywhere",
		children: [
			t.login ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex pb-2 pr-3",
				children: /* @__PURE__ */ (0, $.jsx)(m, {
					href: s ? new URL("/login", t.login).href : t.login,
					children: s ? X("manage:sourceSettings.javdbSignIn") : Re(t.login)
				})
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(re, { children: /* @__PURE__ */ (0, $.jsx)(pe, {
				label: X("manage:sourceSettings.connectionMode"),
				children: /* @__PURE__ */ (0, $.jsx)(ue, {
					"aria-label": X("manage:sourceSettings.connectionMode"),
					className: "w-44 min-w-0",
					selectedKey: l,
					onSelectionChange: (e) => {
						e !== null && u(String(e));
					},
					children: Le(l).map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(de, {
						id: e,
						children: t
					}, e))
				})
			}) }),
			t.cooldown_until && t.cooldown_until > Date.now() / 1e3 ? /* @__PURE__ */ (0, $.jsx)(x, {
				tone: "warning",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, $.jsx)(A, {
						tone: "warning",
						children: X("manage:sourceSettings.coolingDown")
					}), /* @__PURE__ */ (0, $.jsx)("span", { children: X("manage:sourceSettings.retryAfter", { time: (/* @__PURE__ */ new Date(t.cooldown_until * 1e3)).toLocaleString(ve) }) })]
				})
			}) : null,
			ye ? /* @__PURE__ */ (0, $.jsxs)(k, {
				divided: !0,
				children: [
					l === "peach" ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "self-start",
						children: /* @__PURE__ */ (0, $.jsx)(ne, {
							href: "/settings/network#peachProxy",
							size: "small",
							trailingIcon: _e,
							children: X("manage:sourceSettings.setUpProxy")
						})
					}) : null,
					t.browser ? /* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: X("manage:sourceSettings.browserVerification")
					}) : null,
					t.accepts_api_key ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: "self-start",
							children: /* @__PURE__ */ (0, $.jsx)(A, {
								tone: t.api_key_saved ? "success" : "neutral",
								children: X(t.api_key_saved ? "manage:sourceSettings.apiKeySaved" : "manage:sourceSettings.apiKeyNotSet")
							})
						}),
						/* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-body-2-regular text-text-secondary",
							"data-copy-key": `source-settings.${t.source}.hint`,
							children: X(t.source === "theporndb" ? "manage:sourceSettings.thePornDbHint" : "manage:sourceSettings.stashDbHint")
						}),
						/* @__PURE__ */ (0, $.jsx)(b, {
							type: "password",
							label: X("manage:sourceSettings.apiKey"),
							autoComplete: "off",
							value: g,
							onChange: y
						})
					] }) : null,
					t.accepts_cookie && !t.browser ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex flex-col gap-2",
							children: [
								/* @__PURE__ */ (0, $.jsx)("span", {
									className: "self-start",
									children: /* @__PURE__ */ (0, $.jsx)(A, {
										tone: t.cookie_saved ? "success" : "neutral",
										children: t.cookie_saved ? X("manage:sourceSettings.cookieSaved") : X("manage:sourceSettings.cookieNotSet")
									})
								}),
								/* @__PURE__ */ (0, $.jsx)("p", {
									className: "text-body-2-regular text-text-secondary",
									children: X(s && V.data?.available ? "manage:sourceSettings.javdbSessionHint" : t.cookie_saved ? "manage:sourceSettings.signInUnverified" : "manage:sourceSettings.provideCookieHint")
								}),
								c || s ? /* @__PURE__ */ (0, $.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, $.jsx)(De, {
										login: V,
										disabled: H,
										onStart: B.reset
									}), s ? /* @__PURE__ */ (0, $.jsx)(a, {
										variant: "secondary",
										...F(H),
										onClick: () => {
											H || (L.reset(), B.mutate());
										},
										children: X("manage:sourceSettings.testJavdbSession")
									}) : null]
								}) : null,
								/* @__PURE__ */ (0, $.jsx)(Oe, {
									login: V,
									saved: t.cookie_saved
								}),
								q ? /* @__PURE__ */ (0, $.jsx)(x, {
									tone: q.ok ? "success" : q.kind === "unchecked" ? "neutral" : "warning",
									children: me(q, Y)
								}) : null
							]
						}),
						/* @__PURE__ */ (0, $.jsx)(le, {
							"aria-label": X("manage:sourceSettings.cookieMethod"),
							value: C,
							onChange: (e) => {
								ae(e), N();
							},
							className: ce,
							children: ze.map(([t, n]) => /* @__PURE__ */ (0, $.jsx)(e, {
								value: t,
								className: se,
								children: n
							}, t))
						}),
						C === "paste" ? /* @__PURE__ */ (0, $.jsx)(b, {
							type: "password",
							label: "Cookie",
							autoComplete: "off",
							value: d,
							onChange: h
						}) : /* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex flex-col gap-2",
							children: [
								/* @__PURE__ */ (0, $.jsx)(_, { children: X("manage:sourceSettings.cookieFileLabel") }),
								/* @__PURE__ */ (0, $.jsxs)("div", {
									className: "flex flex-wrap items-center gap-3",
									children: [/* @__PURE__ */ (0, $.jsx)(a, {
										variant: "secondary",
										onClick: () => M.current?.click(),
										children: X("manage:sourceSettings.chooseFile")
									}), /* @__PURE__ */ (0, $.jsx)("span", {
										className: "min-w-0 text-body-2-regular break-all text-text-secondary",
										children: T || X("manage:sourceSettings.noFileChosen")
									})]
								}),
								/* @__PURE__ */ (0, $.jsx)("input", {
									ref: M,
									type: "file",
									accept: ".txt",
									tabIndex: -1,
									"aria-hidden": !0,
									className: "hidden",
									onChange: (e) => {
										W(e);
									}
								})
							]
						})
					] }) : null,
					G ? /* @__PURE__ */ (0, $.jsx)(p, { children: G }) : null,
					K.map((e) => {
						let n = e.kind === "unchecked" ? "neutral" : e.ok ? "success" : "error", r = e.target === "lookup" ? X(e.ok ? "manage:sourceSettings.sampleMatched" : "manage:sourceSettings.sampleFailed") : e.kind === "unchecked" ? X("manage:sourceSettings.unchecked") : e.ok ? X("manage:sourceSettings.reachable") : X("manage:sourceSettings.connectionFailed");
						return /* @__PURE__ */ (0, $.jsx)(x, {
							tone: n,
							children: /* @__PURE__ */ (0, $.jsxs)("span", {
								className: "flex flex-col items-start gap-1",
								children: [/* @__PURE__ */ (0, $.jsx)(Te, {
									tone: n,
									children: r
								}), /* @__PURE__ */ (0, $.jsx)("span", { children: me(e, I(t, "label")) })]
							})
						}, e.label);
					})
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(v, { children: [
				t.api_key_saved ? /* @__PURE__ */ (0, $.jsx)(a, {
					variant: "secondary",
					onClick: U,
					...F(H),
					children: X("manage:sourceSettings.removeApiKey")
				}) : null,
				t.accepts_cookie && t.cookie_saved ? /* @__PURE__ */ (0, $.jsx)(a, {
					variant: "secondary",
					onClick: U,
					...F(H),
					children: X("manage:sourceSettings.revokeCookie")
				}) : null,
				/* @__PURE__ */ (0, $.jsx)(a, {
					variant: "secondary",
					onClick: ge,
					...F(H),
					children: X("manage:sourceSettings.testConnection")
				}),
				/* @__PURE__ */ (0, $.jsx)(a, {
					type: "submit",
					...F(H),
					children: X("manage:shared.save")
				})
			] })
		]
	});
	return /* @__PURE__ */ (0, $.jsx)("div", {
		id: `source-${t.source}`,
		className: "[&_summary]:pr-3",
		children: /* @__PURE__ */ (0, $.jsx)(fe, { children: /* @__PURE__ */ (0, $.jsx)(f, {
			isOpen: i,
			onOpenChange: o,
			trailing: !0,
			contentClassName: "pt-0",
			summary: /* @__PURE__ */ (0, $.jsxs)("span", {
				className: "flex min-w-0 items-center gap-2 py-3 pr-2 text-body-medium text-text-primary",
				children: [/* @__PURE__ */ (0, $.jsx)(O, { source: t.source }), /* @__PURE__ */ (0, $.jsx)("span", { children: Y })]
			}),
			children: be
		}) })
	});
}
var Ue = {
	ok: "success",
	auth: "warning",
	http: "error",
	cooldown: "warning",
	network: "error",
	skipped: "neutral"
}, We = [
	"ok",
	"auth",
	"cooldown",
	"http",
	"network",
	"skipped"
];
function Ge(e, t) {
	let n = I(e, "label");
	return t.target === "cdn" ? X("manage:connectionCheck.hdImages", { source: n }) : n;
}
function Ke({ toast: e }) {
	let { job: t, running: n, start: r, query: i } = Ce({
		queryKey: o,
		queryFn: ({ signal: e }) => H(e),
		start: (e) => P(C, { retry_failed: e }),
		onFinish: (t) => {
			J.invalidateQueries({
				queryKey: w,
				exact: !0
			}), t.status === "complete" && e(t.failed ? X("manage:connectionCheck.doneWithFailures", { count: t.failed }) : X("manage:connectionCheck.doneAllReachable"));
		}
	}), s = (e) => {
		e.preventDefault(), !i.data || n || r.isPending || r.mutate(!1);
	}, c = (t?.results ?? []).flatMap((e) => e.results.map((t) => ({
		source: e.source,
		name: Ge(e, t),
		check: t
	}))), l = (e, t) => /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-1.5",
		children: [/* @__PURE__ */ (0, $.jsx)(O, { source: e }), t]
	}), u = c.filter(({ check: e }) => e.outcome === "ok"), d = c.some(({ check: e }) => e.outcome === "network" || e.outcome === "http" && e.reason !== "rate_limited"), p = c.filter(({ check: e }) => e.outcome !== "ok").sort((e, t) => We.indexOf(e.check.outcome) - We.indexOf(t.check.outcome)), m = r.error ? z(r.error) : i.error ? z(i.error) : t?.status === "failed" ? W(t, "error") || X("manage:connectionCheck.notFinished") : "", _ = t?.status === "complete" && t.completed_at ? [K((/* @__PURE__ */ new Date(t.completed_at * 1e3)).toISOString()), t.elapsed_s === void 0 ? "" : X("manage:connectionCheck.elapsed", { seconds: t.elapsed_s.toFixed(1) })].filter(Boolean).join(" · ") : "";
	return /* @__PURE__ */ (0, $.jsxs)(T, {
		id: "check-all",
		title: X("manage:connectionCheck.title"),
		onSubmit: s,
		children: [/* @__PURE__ */ (0, $.jsxs)(k, { children: [
			i.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("manage:connectionCheck.loadingStatus"),
				"data-skeleton": "",
				className: "skeleton-sheen h-6 rounded-md"
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(y, { children: X("manage:connectionCheck.help") }),
			n ? /* @__PURE__ */ (0, $.jsx)(j, {
				embedded: !0,
				kind: "radar",
				value: t?.checked ?? 0,
				total: t?.total ?? 0,
				label: X("manage:connectionCheck.checkedCount", {
					checked: t?.checked ?? 0,
					count: t?.total ?? 0
				})
			}) : null,
			m ? /* @__PURE__ */ (0, $.jsx)(x, {
				tone: "error",
				children: m
			}) : null,
			c.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: We.map((e) => {
					let t = c.filter(({ check: t }) => t.outcome === e).length;
					return t ? /* @__PURE__ */ (0, $.jsxs)(A, {
						tone: Ue[e],
						children: [
							I(c.find(({ check: t }) => t.outcome === e)?.check, "outcome_label"),
							" ",
							t
						]
					}, e) : null;
				})
			}) : null,
			p.length ? /* @__PURE__ */ (0, $.jsx)("ul", {
				className: "flex min-w-0 flex-col",
				children: p.map(({ source: e, name: t, check: n }) => /* @__PURE__ */ (0, $.jsx)(ee, {
					title: l(e, t),
					children: /* @__PURE__ */ (0, $.jsxs)("span", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)(A, {
								tone: Ue[n.outcome],
								children: I(n, "outcome_label")
							}),
							n.outcome === "auth" ? /* @__PURE__ */ (0, $.jsx)("a", {
								href: `#source-${e}`,
								className: "underline",
								children: X("manage:connectionCheck.openSource")
							}) : null,
							n.message ? /* @__PURE__ */ (0, $.jsx)("span", {
								className: "text-body-2-regular text-text-secondary",
								children: I(n, "message")
							}) : null
						]
					})
				}, t))
			}) : null,
			u.length ? /* @__PURE__ */ (0, $.jsx)(f, {
				summary: X("manage:connectionCheck.reachableCount", { count: u.length }),
				children: /* @__PURE__ */ (0, $.jsx)(g, { children: u.map(({ source: e, name: t, check: n }) => /* @__PURE__ */ (0, $.jsx)(h, {
					term: l(e, t),
					children: [n.width ? `${n.width} × ${n.height}` : "", n.elapsed_s === void 0 ? "" : X("manage:connectionCheck.seconds", { seconds: n.elapsed_s.toFixed(2) })].filter(Boolean).join(" · ")
				}, t)) })
			}) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(v, {
			status: _ ? X("manage:connectionCheck.lastChecked", { time: _ }) : void 0,
			children: [d ? /* @__PURE__ */ (0, $.jsx)(a, {
				variant: "secondary",
				disabled: n || r.isPending,
				onClick: () => r.mutate(!0),
				children: X("manage:connectionCheck.retryFailed")
			}) : null, /* @__PURE__ */ (0, $.jsx)(a, {
				type: "submit",
				disabled: !i.data,
				...F(n || r.isPending),
				children: X("manage:connectionCheck.checkAll")
			})]
		})]
	});
}
var qe = (e) => be(e.result_code ?? "", e.result ?? "", e.result_params), Je = (e) => q(e.error_parts, W(e, "error"));
function Ye({ toast: e }) {
	let [t, n] = (0, Q.useState)(""), { running: r, outcome: o, start: c, query: l } = Ce({
		queryKey: s,
		queryFn: ({ signal: e }) => he(e),
		start: () => P(ae, { code: t }),
		onFinish: (t) => {
			t.status === "complete" && e(qe(t) || X("manage:hdCover.fetched"));
		}
	}), u = (e) => {
		e.preventDefault(), l.data && !r && !c.isPending && t.trim() && c.mutate();
	}, d = c.isPending || c.isError ? null : o, f = c.error ? z(c.error) : l.error ? z(l.error) : d?.status === "failed" ? Je(d) || X("manage:hdCover.notFound") : "";
	return /* @__PURE__ */ (0, $.jsx)(T, {
		id: "hd-cover",
		title: X("manage:hdCover.title"),
		onSubmit: u,
		children: /* @__PURE__ */ (0, $.jsxs)(k, { children: [
			l.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("manage:hdCover.loadingStatus"),
				"data-skeleton": "",
				className: "skeleton-sheen h-6 rounded-md"
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ (0, $.jsx)(b, {
						"aria-label": X("manage:hdCover.codeLabel"),
						isRequired: !0,
						isDisabled: r,
						value: t,
						onChange: n,
						placeholder: X("manage:hdCover.codePlaceholder")
					})
				}), /* @__PURE__ */ (0, $.jsx)(a, {
					type: "submit",
					disabled: !l.data || !t.trim(),
					leadingIcon: c.isPending ? i : void 0,
					...F(r || c.isPending),
					children: X("manage:hdCover.fetchCover")
				})]
			}),
			r ? /* @__PURE__ */ (0, $.jsx)(j, {
				embedded: !0,
				kind: N("scraping-cover"),
				label: X("manage:hdCover.fetching")
			}) : null,
			f ? /* @__PURE__ */ (0, $.jsx)(x, {
				tone: "error",
				children: f
			}) : null,
			d?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(x, {
				tone: "success",
				children: qe(d) || X("manage:hdCover.fetched")
			}) : null
		] })
	});
}
function Xe({ toast: e }) {
	let { query: o, running: s, outcome: c, start: l } = Ce({
		queryKey: n,
		queryFn: ({ signal: e }) => V(e),
		start: () => P(r, {}),
		jobOf: (e) => e.job,
		withJob: (e, t) => e && {
			...e,
			job: t
		},
		onFinish: (t) => {
			t.status === "complete" && e(I(t, "result") || X("manage:amaneRuntime.rebuilt"));
		}
	}), u = Z({ mutationFn: () => P(t, {}) }), d = o.data;
	if (!d) return o.error ? /* @__PURE__ */ (0, $.jsx)(T, {
		id: "amane",
		title: "amane",
		children: /* @__PURE__ */ (0, $.jsx)(k, { children: /* @__PURE__ */ (0, $.jsx)(x, {
			tone: "error",
			children: z(o.error)
		}) })
	}) : null;
	let p = s || l.isPending || u.isPending, _ = l.isPending || l.isError ? null : c, b = l.error ? z(l.error) : u.error ? z(u.error) : _?.status === "failed" ? W(_, "error") || X("manage:amaneRuntime.rebuildNotFinished") : "";
	return /* @__PURE__ */ (0, $.jsxs)(T, {
		id: "amane",
		title: "amane",
		aside: /* @__PURE__ */ (0, $.jsx)(m, {
			href: d.repository,
			leadingIcon: Ve,
			children: d.repository
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(g, { children: [
				/* @__PURE__ */ (0, $.jsx)(h, {
					term: X("manage:amaneRuntime.installedVersion"),
					children: d.installed_version || X("manage:amaneRuntime.notInstalled")
				}),
				/* @__PURE__ */ (0, $.jsx)(h, {
					term: X("manage:amaneRuntime.latestVersion"),
					children: u.data ? I(u.data, "latest") : X("manage:amaneRuntime.notChecked")
				}),
				/* @__PURE__ */ (0, $.jsx)(h, {
					term: X("manage:amaneRuntime.runtime"),
					children: d.installed ? X("manage:amaneRuntime.installed") : X("manage:amaneRuntime.notInstalled")
				}),
				/* @__PURE__ */ (0, $.jsx)(h, {
					term: X("manage:amaneRuntime.builtInSites"),
					children: X("manage:amaneRuntime.siteCount", { count: d.sites.length })
				})
			] }),
			/* @__PURE__ */ (0, $.jsxs)(k, {
				divided: !0,
				children: [
					d.sites.length ? /* @__PURE__ */ (0, $.jsx)(f, {
						summary: X("manage:amaneRuntime.showSites"),
						children: /* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-body-2-regular text-text-secondary",
							children: G(d.sites.map((e) => I(e, "label")))
						})
					}) : null,
					d.problem ? /* @__PURE__ */ (0, $.jsx)(x, {
						tone: "error",
						children: d.problem
					}) : /* @__PURE__ */ (0, $.jsx)(y, { children: X("manage:amaneRuntime.help", {
						license: d.license,
						version: d.version
					}) }),
					s ? /* @__PURE__ */ (0, $.jsx)(j, {
						embedded: !0,
						kind: N("amane-bridge"),
						label: X("manage:amaneRuntime.rebuilding")
					}) : null,
					b ? /* @__PURE__ */ (0, $.jsx)(x, {
						tone: "error",
						children: b
					}) : null,
					_?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(x, {
						tone: "success",
						children: I(_, "result") || X("manage:amaneRuntime.rebuilt")
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(v, { children: [/* @__PURE__ */ (0, $.jsx)(a, {
				variant: "secondary",
				onClick: () => {
					p || u.mutate();
				},
				...F(u.isPending),
				children: X("manage:amaneRuntime.checkUpstream")
			}), /* @__PURE__ */ (0, $.jsx)(a, {
				disabled: !!d.problem,
				onClick: () => {
					p || l.mutate();
				},
				leadingIcon: l.isPending ? i : void 0,
				...F(s || l.isPending),
				children: d.installed ? X("manage:amaneRuntime.reinstall") : X("manage:amaneRuntime.install")
			})] })
		]
	});
}
var Ze = [
	{
		id: "western",
		sources: [
			"stashdb",
			"theporndb",
			"vixen-network"
		]
	},
	{
		id: "japanese",
		sources: [
			"r18dev",
			"dmm",
			"prestige",
			"mgstage",
			"faleno",
			"dahlia",
			"makers",
			"1pondo",
			"javdb",
			"javbus",
			"airav",
			"avsox",
			"avbase",
			"freejavbt"
		]
	},
	{
		id: "fc2",
		sources: [
			"fc2",
			"fc2cmadb",
			"fc2ppvdb",
			"fc2club",
			"javten",
			"javarchive"
		]
	},
	{
		id: "people",
		sources: [
			"avwikidb",
			"minnano-av",
			"instagram"
		]
	},
	{
		id: "resources",
		sources: ["manko", "sukebei"]
	}
];
function Qe({ id: e, title: t, children: n }) {
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: e,
		"aria-label": t,
		className: "flex min-w-0 flex-col gap-3",
		children: [/* @__PURE__ */ (0, $.jsx)("h3", {
			className: "px-3 text-title-3-medium text-text-primary",
			children: /* @__PURE__ */ (0, $.jsx)("span", { children: t })
		}), n]
	});
}
function $e({ toast: e }) {
	let t = we({
		queryKey: w,
		queryFn: ({ signal: e }) => ge(e)
	}), [n, r] = (0, Q.useState)(() => /* @__PURE__ */ new Set([location.hash.slice(1)])), i = (0, Q.useCallback)((e, t) => {
		e.startsWith("source-") && !e.startsWith("source-group-") && r((n) => {
			if (n.has(e) === t) return n;
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, []);
	(0, Q.useEffect)(() => {
		let e = () => i(location.hash.slice(1), !0);
		return window.addEventListener("hashchange", e), () => window.removeEventListener("hashchange", e);
	}, [i]);
	let a = t.data;
	if (!a) return /* @__PURE__ */ (0, $.jsx)(Ee, { children: /* @__PURE__ */ (0, $.jsx)(x, {
		tone: "error",
		title: X("manage:scrapingSources.loadFailedTitle"),
		children: t.error ? z(t.error) : X("manage:scrapingSources.loadFailed")
	}) });
	let o = Ze.map(({ id: e, sources: t }) => ({
		id: `source-group-${e}`,
		title: X(`manage:scrapingSources.groups.${e}`),
		sources: t.flatMap((e) => {
			let t = a.sources.find((t) => t.source === e);
			return t ? [t] : [];
		})
	})), s = new Set(o.flatMap((e) => e.sources.map((e) => e.source))), c = a.sources.filter((e) => !s.has(e.source));
	c.length && o.push({
		id: "source-group-other",
		title: X("manage:scrapingSources.groups.other"),
		sources: c
	});
	let l = o.filter((e) => e.sources.length), u = X("manage:scrapingSources.groups.tools");
	return /* @__PURE__ */ (0, $.jsxs)(Ee, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
		className: "text-body-2-regular text-text-secondary",
		children: X("manage:scrapingSources.proxyHint")
	}), /* @__PURE__ */ (0, $.jsxs)(E, {
		label: X("manage:scrapingSources.contents"),
		entries: [...l.map((e) => ({
			id: e.id,
			label: e.title
		})), {
			id: "source-tools",
			label: u
		}],
		children: [l.map((r) => /* @__PURE__ */ (0, $.jsx)(Qe, {
			id: r.id,
			title: r.title,
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-col gap-2",
				children: r.sources.map((r) => /* @__PURE__ */ (0, $.jsx)(He, {
					source: r,
					toast: e,
					browserAvailable: !!t.data?.browser_available,
					open: n.has(`source-${r.source}`),
					onOpenChange: (e) => i(`source-${r.source}`, e)
				}, r.source))
			})
		}, r.id)), /* @__PURE__ */ (0, $.jsx)(Qe, {
			id: "source-tools",
			title: u,
			children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-6",
				children: [
					/* @__PURE__ */ (0, $.jsx)(Ke, { toast: e }),
					/* @__PURE__ */ (0, $.jsx)(Ye, { toast: e }),
					/* @__PURE__ */ (0, $.jsx)(Pe, { receipt: e }),
					/* @__PURE__ */ (0, $.jsx)("div", {
						id: "source-amane",
						children: /* @__PURE__ */ (0, $.jsx)(Xe, { toast: e })
					})
				]
			})
		})]
	})] });
}
export { $e as ScrapingPage, Re as linkHost, Le as networkOptions };

//# debugId=a9580b87-1adb-494f-83b6-bd3b287cd5fa