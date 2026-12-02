(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "221464d2-747a-4048-8970-853161fcad70", e._sentryDebugIdIdentifier = "sentry-dbid-221464d2-747a-4048-8970-853161fcad70");
	} catch {}
})();
import { ActionSpinner as e, ApiError as t, BC as n, Button as r, ButtonLink as i, Chip as a, DIAGNOSTICS_KEY as o, DataTable as s, Disclosure as c, EmptyState as l, Fact as u, FactList as d, Fieldset as f, FieldsetTitle as p, IndexSearch as m, Input as h, ItemLibrary as g, LOC as _, LinkButton as v, Note as y, OpenDetailsIcon as b, QueryErrorNote as x, Section as S, SectionToc as C, SettingsCard as w, SiteMark as T, Stack as E, StartupCapture as D, TaskProgress as O, Xt as ee, Yt as te, __toESM as k, activityKind as A, apiGet as j, apiSend as M, busyProps as N, checkText$1 as P, codedText as F, configurationSection as I, cx as L, diagnosticHeaders as R, diagnosticsSkeleton as z, errorMessage as B, fetchDiagnostics as V, fmtDur as ne, fmtSize as re, interfaceLanguage as H, queryClient as U, require_jsx_runtime as ie, require_react as ae, settingsPath as oe, stageText as W, t as G, tl as se, useAction as K, useLibraryFilterOptions as ce, useLibraryTints as le, useQuery as q, useQueryClient as ue, withBackoff as de } from "./peach-app.js";
import { ErrorExcerpt as fe } from "./peach-app.error-excerpt-Ugft6I5o.js";
import { useCheckReceipt as pe } from "./peach-app.use-check-receipt-CVw_ZYdx.js";
// src/react/diagnostics/health-list.tsx
var J = /* @__PURE__ */ k(ae(), 1), Y = ie(), X = (e) => e.title || e.name || e.code || G("manage:healthList.videoFallback", { id: e.id }), me = (e, t) => [[
	G("manage:shared.video"),
	G("manage:shared.code"),
	G("manage:shared.fileName"),
	G("manage:shared.library"),
	G("manage:shared.path"),
	G("manage:healthList.durationSeconds"),
	G("manage:healthList.sizeBytes")
], ...e.map((e) => [
	X(e),
	e.code ?? "",
	e.name,
	t(e),
	e.path,
	e.duration ?? "",
	e.size ?? ""
])].map((e) => e.map((e) => String(e ?? "").replace(/[\t\r\n]+/g, " ")).join("	")).join("\n");
function he({ group: e, groupKey: t, openItem: i, receipt: a }) {
	let [u, d] = (0, J.useState)({}), [f, p] = (0, J.useState)(""), [h, S] = (0, J.useState)(!1), C = ue(), w = JSON.stringify(u), T = q({
		queryKey: [
			"diagnostics-library",
			t,
			w,
			h,
			f
		],
		enabled: !!f || h || w !== "{}",
		queryFn: ({ signal: e }) => j(`/api/diagnostics/library?${new URLSearchParams({
			group: t,
			q: f,
			column_filters: w,
			view: h ? "ignored" : "active"
		})}`, e)
	}), D = T.data ?? (h || f ? {
		...e,
		items: [],
		count: e.ignored_count ?? 0
	} : e), O = ce(), k = K(), A = F(D, "label"), [P, I] = (0, J.useState)([]), L = le({ names: !0 }), R = (e) => L.get(e.library_id || "")?.name || _[e.location] || e.location, z = (e) => void k.run("copy", () => navigator.clipboard.writeText(me(e, R)), () => a(G("manage:healthList.copied"))), B = (e) => void k.run("ignore", async (n) => {
		await M("/api/diagnostics/library/ignored", {
			group: t,
			ids: e.map((e) => e.id),
			ignore: !h
		}, "POST", n), I([]), await Promise.all([C.invalidateQueries({ queryKey: o }), C.invalidateQueries({ queryKey: ["diagnostics-library", t] })]);
	}, () => a(G(h ? "manage:healthList.restored" : "manage:healthList.ignored"))), V = G(h ? "manage:healthList.restoreIssue" : "manage:healthList.ignoreIssue"), H = [
		{
			id: "title",
			label: G("manage:shared.video"),
			value: X,
			width: 172,
			min: 160,
			render: (e) => /* @__PURE__ */ (0, Y.jsxs)("span", {
				className: "flex min-w-0 flex-col items-start gap-1",
				children: [/* @__PURE__ */ (0, Y.jsx)(v, {
					variant: "primary",
					title: X(e),
					"data-health-title": "",
					className: "max-w-full justify-start whitespace-normal text-left",
					onClick: () => i(e.id),
					children: /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "line-clamp-2 wrap-anywhere",
						children: X(e)
					})
				}), e.name && e.name !== X(e) ? /* @__PURE__ */ (0, Y.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.name,
					className: "block min-w-0 max-w-full text-caption-1-regular text-text-secondary",
					children: e.name
				}) : null]
			})
		},
		{
			id: "actions",
			label: G("manage:healthList.actions"),
			width: 128,
			min: 128,
			required: !0,
			render: (e) => /* @__PURE__ */ (0, Y.jsx)(r, {
				size: "small",
				variant: "secondary",
				"data-health-ignore": e.id,
				"aria-label": G(h ? "manage:healthList.restoreRow" : "manage:healthList.ignoreRow", { name: X(e) }),
				disabled: T.isFetching || !!k.busy,
				onClick: () => B([e]),
				children: V
			})
		},
		{
			id: "code",
			label: G("manage:shared.code"),
			width: 144,
			value: (e) => e.code || "",
			render: (e) => /* @__PURE__ */ (0, Y.jsx)("span", {
				className: "whitespace-nowrap",
				children: e.code || G("manage:shared.unrecognized")
			})
		},
		{
			id: "location",
			label: G("manage:shared.library"),
			width: 160,
			value: R,
			filter: {
				values: (e) => e.library_id || "none",
				option: (e) => O.get(e) ?? { label: e === "none" ? G("cleanup:shared.none") : e }
			},
			render: (e) => /* @__PURE__ */ (0, Y.jsx)(g, {
				libraryId: e.library_id,
				location: e.location,
				fallback: G("manage:shared.notFound")
			})
		},
		{
			id: "path",
			label: G("manage:healthList.filePath"),
			width: 320,
			min: 180,
			value: (e) => e.path,
			render: (e) => /* @__PURE__ */ (0, Y.jsx)("span", {
				"data-middle-truncate": !0,
				title: e.path,
				className: "block min-w-0 w-full text-body-2-regular text-text-secondary",
				children: e.path || G("manage:shared.notFound")
			})
		},
		{
			id: "duration",
			label: G("manage:shared.duration"),
			width: 112,
			value: (e) => e.duration ?? 0,
			filter: {
				range: "duration",
				value: (e) => e.duration || null
			},
			render: (e) => e.duration && e.duration > 0 ? ne(e.duration) : G("manage:shared.notFound")
		},
		{
			id: "size",
			label: G("manage:shared.size"),
			width: 112,
			value: (e) => e.size ?? 0,
			filter: {
				range: "size",
				value: (e) => e.size
			},
			render: (e) => e.size === null ? G("manage:shared.notFound") : re(e.size)
		}
	], U = h ? e.count : D.count;
	return /* @__PURE__ */ (0, Y.jsx)(c, {
		summary: U === null ? `${A} · ${G("manage:shared.notFound")}` : G("manage:healthList.groupSummary", {
			label: A,
			count: U
		}),
		children: D.count === null ? /* @__PURE__ */ (0, Y.jsx)(y, {
			tone: "neutral",
			children: G("manage:healthList.listNotFound")
		}) : /* @__PURE__ */ (0, Y.jsxs)(E, { children: [
			e.ignored_count || h ? /* @__PURE__ */ (0, Y.jsx)(r, {
				size: "small",
				variant: "secondary",
				className: "self-start",
				disabled: k.busy === "ignore",
				onClick: () => {
					S(!h), I([]), d({});
				},
				children: h ? G("manage:healthList.showActive") : G("manage:healthList.showIgnored", { count: e.ignored_count })
			}) : null,
			k.error ? /* @__PURE__ */ (0, Y.jsx)(y, {
				tone: "error",
				children: k.error
			}) : null,
			T.isError ? /* @__PURE__ */ (0, Y.jsx)(x, {
				titleKey: "manage:healthList.loadFailed",
				query: T
			}) : null,
			!D.items.length && !T.isFetching && !f && w === "{}" && !T.isError ? /* @__PURE__ */ (0, Y.jsx)(l, {
				icon: se,
				title: G(h ? "manage:healthList.noIgnored" : "manage:healthList.emptyTitle"),
				size: "compact",
				children: h ? null : G("manage:healthList.emptyBody")
			}) : /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [D.truncated ? /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "text-body-2-regular text-text-secondary",
						children: G("manage:healthList.loadedCount", {
							loaded: D.items.length,
							count: D.count
						})
					}) : null, /* @__PURE__ */ (0, Y.jsx)(r, {
						size: "small",
						variant: "secondary",
						...N(k.busy === "copy"),
						onClick: () => z(D.items),
						children: G("manage:healthList.copyList")
					})]
				}),
				k.error ? /* @__PURE__ */ (0, Y.jsx)(y, {
					tone: "error",
					children: k.error
				}) : null,
				T.isError ? /* @__PURE__ */ (0, Y.jsx)(x, {
					titleKey: "manage:healthList.loadFailed",
					query: T
				}) : null,
				/* @__PURE__ */ (0, Y.jsx)(s, {
					preferenceId: `diagnostics-health-${t}`,
					label: A,
					title: G("manage:healthList.tableTitle"),
					unit: G("manage:healthList.tableUnit"),
					panel: !1,
					toolbarSearch: /* @__PURE__ */ (0, Y.jsx)(m, {
						fullWidth: !0,
						label: G("shell:dataTable.searchIn", { label: A }),
						value: f,
						onQuery: (e) => {
							p(e), I([]);
						}
					}),
					busy: T.isFetching,
					filters: {
						values: u,
						facets: D.column_facets ?? {},
						onChange: d
					},
					items: D.items,
					columns: H,
					rowId: (e) => String(e.id),
					rowLabel: X,
					selected: P,
					onSelected: I,
					contextOperations: (e) => [
						{
							id: "open",
							label: G("catalog:mediaActions.open"),
							icon: b,
							run: () => i(e.id)
						},
						{
							id: "copy",
							label: G("manage:healthList.copyRow"),
							icon: n,
							disabled: k.busy === "copy",
							run: () => z([e])
						},
						{
							id: "ignore",
							label: V,
							icon: h ? ee : te,
							disabled: k.busy === "ignore" || T.isFetching,
							run: () => B([e])
						}
					],
					actions: () => [],
					controls: (e) => /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsx)(r, {
						size: "small",
						variant: "secondary",
						...N(k.busy === "copy"),
						onClick: () => z(e),
						children: G("manage:healthList.copySelected")
					}), /* @__PURE__ */ (0, Y.jsx)(r, {
						size: "small",
						variant: "secondary",
						disabled: T.isFetching,
						...N(k.busy === "ignore"),
						onClick: () => B(e),
						children: V
					})] })
				})
			] })
		] })
	});
}
// src/react/diagnostics/scraping-export.tsx
var Z = "/api/diagnostics/exports", Q = ["diagnostic-export"], ge = de((e) => ["running", "cancelling"].includes(e?.status || "") ? 1e3 : !1);
function _e({ kind: n, codes: a = "", children: o }) {
	let s = K(), c = q({
		queryKey: Q,
		queryFn: ({ signal: e }) => j(Z, e),
		refetchInterval: ge
	}), l = c.data, u = s.busy === "start", d = s.busy === "cancel", f = !u && l?.kind === n ? l : void 0, p = l?.status === "running" || l?.status === "cancelling", m = f?.status === "cancelling", h = m ? 0 : f?.total, g = G(n === "support" ? "manage:diagnosticsExport.downloadReport" : "manage:diagnosticsExport.exportFetchLog"), _ = (e) => {
		U.setQueryData(Q, e);
	}, v = () => void s.run("start", async (e) => {
		let r = await fetch(Z, {
			method: "POST",
			signal: e,
			credentials: "same-origin",
			headers: {
				...await R(),
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				kind: n,
				codes: a
			})
		}), i = await r.json().catch(() => null);
		if (!r.ok) throw new t(i?.detail || i?.error || G("manage:diagnosticsExport.startFailed"), r.status, i);
		if (!i || !i.job_id) throw Error(G("manage:diagnosticsExport.statusNotFound"));
		return i;
	}, _), b = /* @__PURE__ */ (0, Y.jsx)(r, {
		type: "button",
		variant: "secondary",
		disabled: !l || p,
		leadingIcon: u ? e : void 0,
		...N(u),
		onClick: v,
		children: g
	});
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex w-full min-w-0 flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-wrap justify-end gap-2",
				children: [
					n === "support" ? b : null,
					f && p ? /* @__PURE__ */ (0, Y.jsx)(r, {
						type: "button",
						variant: "secondary",
						disabled: m,
						leadingIcon: d ? e : void 0,
						...N(d),
						onClick: () => void s.run("cancel", (e) => M(`${Z}/${f.job_id}/cancel`, {}, "POST", e), _),
						children: G("manage:diagnosticsExport.cancelExport")
					}) : null,
					f?.status === "complete" && f.download_url ? /* @__PURE__ */ (0, Y.jsx)(i, {
						variant: "secondary",
						href: f.download_url,
						children: G("manage:diagnosticsExport.downloadFile")
					}) : null,
					n === "scraping" ? b : null,
					o
				]
			}),
			f && p ? /* @__PURE__ */ (0, Y.jsx)(O, {
				embedded: n === "scraping",
				kind: A("diagnostic-export", f.stage_code),
				value: f.done || 0,
				total: h,
				label: h ? G("manage:diagnosticsExport.progress", {
					stage: W(f),
					done: f.done || 0,
					count: h
				}) : [
					W(f) || G("manage:diagnosticsExport.preparing"),
					!m && f.rows ? G("manage:diagnosticsExport.candidateCount", { count: f.rows }) : "",
					!m && f.files ? G("manage:diagnosticsExport.fileCount", { count: f.files }) : ""
				].filter(Boolean).join(" · ")
			}) : null,
			f?.status === "complete" ? /* @__PURE__ */ (0, Y.jsx)("p", {
				role: "status",
				className: "text-right text-body-2-regular text-text-secondary",
				children: G("manage:diagnosticsExport.completedSize", { size: ((f.bytes || 0) / 1024 / 1024).toFixed(2) })
			}) : null,
			f?.status === "cancelled" ? /* @__PURE__ */ (0, Y.jsx)(y, {
				tone: "neutral",
				children: G("manage:diagnosticsExport.canceled")
			}) : null,
			c.isError ? /* @__PURE__ */ (0, Y.jsx)(y, {
				tone: "error",
				title: G("manage:diagnosticsExport.progressNotFound"),
				action: /* @__PURE__ */ (0, Y.jsx)(r, {
					type: "button",
					variant: "secondary",
					...N(c.isFetching),
					onClick: () => {
						c.refetch();
					},
					children: G("manage:diagnosticsExport.reload")
				}),
				children: B(c.error)
			}) : null,
			s.error || f?.status === "failed" ? /* @__PURE__ */ (0, Y.jsx)(y, {
				tone: "error",
				children: s.error || f?.error
			}) : null
		]
	});
}
function ve() {
	let [e, t] = (0, J.useState)("");
	return /* @__PURE__ */ (0, Y.jsx)(f, {
		layout: "stack",
		labelledBy: "scraping-export-title",
		footer: /* @__PURE__ */ (0, Y.jsx)(_e, {
			kind: "scraping",
			codes: e
		}),
		children: /* @__PURE__ */ (0, Y.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4",
			"aria-label": G("manage:diagnosticsExport.exportFetchLog"),
			children: [
				/* @__PURE__ */ (0, Y.jsx)(p, {
					id: "scraping-export-title",
					children: G("manage:diagnosticsExport.fetchLogTitle")
				}),
				/* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: G("manage:diagnosticsExport.fetchLogHint")
				}),
				/* @__PURE__ */ (0, Y.jsx)(h, {
					label: G("manage:diagnosticsExport.codesLabel"),
					name: "scraping-codes",
					value: e,
					onChange: t,
					autoComplete: "off",
					spellCheck: "false",
					maxLength: 1300,
					placeholder: G("manage:diagnosticsExport.codesPlaceholder"),
					hint: G("manage:diagnosticsExport.codesHint")
				})
			]
		})
	});
}
// src/react/diagnostics/diagnostics-page.tsx
var ye = {
	ok: G("manage:diagnostics.statusOk"),
	warning: G("manage:diagnostics.statusWarning"),
	failed: G("manage:diagnostics.statusFailed"),
	unknown: G("manage:shared.notFound"),
	disabled: G("manage:diagnostics.statusDisabled"),
	stale: G("manage:diagnostics.statusStale"),
	unchecked: G("manage:diagnostics.statusUnchecked")
}, be = { "/tasks": G("manage:diagnostics.viewTasks") }, xe = [
	[G("manage:diagnostics.groupLibraries"), ["media_mounts", "data_root"]],
	[G("manage:diagnostics.groupDatabase"), ["database", "schema"]],
	[G("manage:diagnostics.groupTools"), ["ffmpeg"]],
	[G("manage:diagnostics.groupConfig"), [
		"configured",
		"security",
		"port",
		"version"
	]],
	[G("manage:diagnostics.groupTasks"), ["tasks"]]
], $ = (e) => new Date(e).toLocaleString(H), Se = /* @__PURE__ */ new Set([
	"warning",
	"failed",
	"unknown"
]);
function Ce({ status: e }) {
	return /* @__PURE__ */ (0, Y.jsx)(a, {
		variant: "caption",
		"data-diagnostic-status": e,
		color: e === "failed" ? "rose" : e === "ok" ? "lime" : e === "warning" || e === "stale" ? "yellow" : "neutral",
		children: ye[e] ?? G("manage:shared.notFound")
	});
}
function we({ name: e, check: t, compact: n = !1 }) {
	let r = t.target === "/settings/library" && (e === "security" || e === "port") ? oe("network") : t.target, a = n ? "h4" : "h3", o = P(t);
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		"data-diagnostic-check": e,
		className: L("flex flex-col gap-4 border-b border-separator-border pr-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between", n ? "py-3" : "py-5"),
		children: [/* @__PURE__ */ (0, Y.jsxs)("div", {
			className: L("flex min-w-0 flex-1 flex-col", n ? "gap-1" : "gap-2"),
			children: [
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [/* @__PURE__ */ (0, Y.jsx)(a, {
						className: L("text-text-primary", n ? "text-body-2-medium" : "text-body-medium"),
						children: o.label
					}), /* @__PURE__ */ (0, Y.jsx)(Ce, { status: t.status })]
				}),
				/* @__PURE__ */ (0, Y.jsx)("p", {
					"data-check-reason": !0,
					className: L("text-body-2-regular break-words", n ? "text-text-secondary" : "text-text-primary"),
					children: o.reason
				}),
				o.action ? /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: G("manage:diagnostics.suggestedFixText", { action: o.action })
				}) : null
			]
		}), r ? /* @__PURE__ */ (0, Y.jsx)("div", {
			className: "shrink-0 self-end sm:self-auto",
			children: /* @__PURE__ */ (0, Y.jsx)(i, {
				size: "small",
				variant: "secondary",
				href: r,
				children: r.startsWith("/settings/") ? G("manage:diagnostics.openSection", { section: I(r) }) : be[r] ?? G("manage:diagnostics.openRelated")
			})
		}) : null]
	});
}
function Te({ source: e }) {
	return /* @__PURE__ */ (0, Y.jsx)("article", {
		"data-diagnostic-source": e.source,
		children: /* @__PURE__ */ (0, Y.jsx)(w, { children: /* @__PURE__ */ (0, Y.jsxs)(E, { children: [
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, Y.jsxs)("h3", {
					className: "flex min-w-0 items-center gap-2 text-body-medium text-text-primary",
					children: [/* @__PURE__ */ (0, Y.jsx)(T, { source: e.source }), e.label]
				}), /* @__PURE__ */ (0, Y.jsx)(Ce, { status: e.status })]
			}),
			/* @__PURE__ */ (0, Y.jsx)(fe, {
				text: F(e, "reason"),
				className: "text-body-regular text-text-primary"
			}),
			/* @__PURE__ */ (0, Y.jsx)(c, {
				summary: G("manage:diagnostics.sessionDetails"),
				children: /* @__PURE__ */ (0, Y.jsxs)(d, { children: [
					/* @__PURE__ */ (0, Y.jsx)(u, {
						term: G("manage:diagnostics.lastSuccess"),
						children: e.last_success_at ? $(e.last_success_at) : G("manage:diagnostics.noSuccessYet")
					}),
					e.last_check_at ? /* @__PURE__ */ (0, Y.jsxs)(u, {
						term: G("manage:diagnostics.lastChecked"),
						children: [$(e.last_check_at), e.elapsed_s !== void 0 && e.elapsed_s !== null ? G("manage:diagnostics.checkDuration", { seconds: e.elapsed_s.toFixed(2) }) : ""]
					}) : null,
					/* @__PURE__ */ (0, Y.jsx)(u, {
						term: G("manage:diagnostics.pausedUntil"),
						children: e.cooldown_until ? $(e.cooldown_until) : G("manage:diagnostics.notPaused")
					})
				] })
			})
		] }) })
	});
}
function Ee({ sources: e }) {
	let t = e.filter((e) => e.status === "ok" || e.status === "unchecked" || e.status === "disabled"), n = e.filter((e) => !t.includes(e));
	return /* @__PURE__ */ (0, Y.jsxs)("section", {
		id: "diagnostics-sessions",
		"data-guide-target": "sessions",
		"aria-label": G("manage:diagnostics.sourceSessions"),
		className: "flex min-w-0 flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, Y.jsx)("h2", {
					className: "px-3 text-title-3-medium text-text-primary",
					children: G("manage:diagnostics.sourceSessions")
				}), /* @__PURE__ */ (0, Y.jsx)(i, {
					size: "small",
					variant: "secondary",
					href: "/sources",
					children: G("manage:diagnostics.openSources")
				})]
			}),
			n.map((e) => /* @__PURE__ */ (0, Y.jsx)(Te, { source: e }, e.source)),
			t.length ? /* @__PURE__ */ (0, Y.jsx)(c, {
				findable: !0,
				summary: G("manage:diagnostics.otherSources", { count: t.length }),
				contentClassName: "gap-3",
				children: t.map((e) => /* @__PURE__ */ (0, Y.jsx)(Te, { source: e }, e.source))
			}) : null
		]
	});
}
function De(t) {
	let n = q({
		queryKey: o,
		queryFn: ({ signal: e }) => V(e),
		staleTime: 1e4
	}), i = K(), { checked: a, checkFailed: s } = pe(), [l, u] = (0, J.useState)(""), d = () => void i.run("refresh", async () => {
		let e = await n.refetch();
		if (e.error) throw e.error;
	}, () => {
		u(""), a(G("manage:diagnostics.reportRefreshed"));
	}, (e) => {
		let t = B(e);
		u(t), s(G("manage:diagnostics.checkAgain"), t);
	}), f = i.busy === "refresh", p = /* @__PURE__ */ (0, Y.jsx)("div", {
		id: "diagnostics-report",
		"data-guide-target": "report",
		children: /* @__PURE__ */ (0, Y.jsx)(_e, {
			kind: "support",
			children: /* @__PURE__ */ (0, Y.jsx)(r, {
				variant: "secondary",
				leadingIcon: f ? e : void 0,
				onClick: d,
				...N(f),
				children: G("manage:diagnostics.checkAgain")
			})
		})
	}), m = {
		id: "diagnostics-report",
		label: G("manage:diagnosticsExport.reportTitle")
	}, h = {
		id: "diagnostics-startup",
		label: G("manage:startupCapture.title")
	}, g = {
		id: "diagnostics-scraping",
		label: G("manage:diagnosticsExport.fetchLogTitle")
	}, _ = /* @__PURE__ */ (0, Y.jsx)("div", {
		id: g.id,
		children: /* @__PURE__ */ (0, Y.jsx)(ve, {})
	}), v = n.data;
	if (!v && n.isPending) return /* @__PURE__ */ (0, Y.jsx)("div", {
		role: "status",
		"aria-label": G("manage:diagnostics.loading"),
		dangerouslySetInnerHTML: { __html: z() }
	});
	if (!v) return /* @__PURE__ */ (0, Y.jsxs)(C, {
		inline: !0,
		label: G("settings:configurationPage.contents"),
		entries: [
			m,
			h,
			g
		],
		children: [
			p,
			/* @__PURE__ */ (0, Y.jsx)(D, {}),
			/* @__PURE__ */ (0, Y.jsx)(y, {
				tone: "error",
				title: G("manage:diagnostics.loadFailed"),
				children: l || (n.error ? B(n.error) : G("manage:diagnostics.reportNotFound"))
			}),
			_
		]
	});
	let b = Object.entries(v.checks).filter(([, e]) => Se.has(e.status)), x = Object.entries(v.checks).filter(([, e]) => !Se.has(e.status)), T = [
		m,
		...b.length ? [{
			id: "diagnostics-attention",
			label: G("manage:diagnostics.attention")
		}] : [],
		h,
		{
			id: "diagnostics-health",
			label: G("manage:diagnostics.collectionHealth")
		},
		...x.length ? [{
			id: "diagnostics-checks",
			label: G("manage:diagnostics.systemChecks")
		}] : [],
		g,
		{
			id: "diagnostics-sessions",
			label: G("manage:diagnostics.sourceSessions")
		}
	];
	return /* @__PURE__ */ (0, Y.jsxs)(C, {
		inline: !0,
		label: G("settings:configurationPage.contents"),
		entries: T,
		children: [
			p,
			l ? /* @__PURE__ */ (0, Y.jsx)(y, {
				tone: "error",
				children: l
			}) : null,
			b.length ? /* @__PURE__ */ (0, Y.jsx)(S, {
				id: "diagnostics-attention",
				guide: "attention",
				title: G("manage:diagnostics.attentionTitle", { count: b.length }),
				children: b.map(([e, t]) => /* @__PURE__ */ (0, Y.jsx)(we, {
					name: e,
					check: t
				}, e))
			}) : null,
			/* @__PURE__ */ (0, Y.jsx)(D, {}),
			/* @__PURE__ */ (0, Y.jsx)(S, {
				id: "diagnostics-health",
				guide: "health",
				title: G("manage:diagnostics.collectionHealth"),
				children: /* @__PURE__ */ (0, Y.jsxs)(E, { children: [v.library.issue_at ? /* @__PURE__ */ (0, Y.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: G("manage:diagnostics.healthRecordedAtTime", { time: $(v.library.issue_at) })
				}) : null, Object.entries(v.library.groups).map(([e, n]) => /* @__PURE__ */ (0, Y.jsx)(he, {
					groupKey: e,
					group: n,
					...t
				}, e))] })
			}),
			x.length ? /* @__PURE__ */ (0, Y.jsx)("section", {
				id: "diagnostics-checks",
				"aria-label": G("manage:diagnostics.systemChecks"),
				children: /* @__PURE__ */ (0, Y.jsx)(c, {
					findable: !0,
					summary: G("manage:diagnostics.otherChecks", { count: x.length }),
					contentClassName: "gap-5",
					children: xe.map(([e, t]) => {
						let n = x.filter(([e]) => t.some((t) => t === e));
						return n.length ? /* @__PURE__ */ (0, Y.jsxs)("section", {
							"aria-label": e,
							"data-diagnostic-group": "",
							className: "flex min-w-0 flex-col gap-2",
							children: [/* @__PURE__ */ (0, Y.jsxs)("h3", {
								className: "flex items-center gap-2 px-3 text-body-medium text-text-primary",
								children: [e, /* @__PURE__ */ (0, Y.jsx)("span", {
									className: "text-caption-1-regular text-text-secondary",
									children: G("manage:diagnostics.groupCount", { count: n.length })
								})]
							}), /* @__PURE__ */ (0, Y.jsx)(w, { children: n.map(([e, t]) => /* @__PURE__ */ (0, Y.jsx)(we, {
								name: e,
								check: t,
								compact: !0
							}, e)) })]
						}, e) : null;
					})
				})
			}) : null,
			_,
			/* @__PURE__ */ (0, Y.jsx)(Ee, { sources: v.sources })
		]
	});
}
export { De as DiagnosticsPage };

//# debugId=221464d2-747a-4048-8970-853161fcad70