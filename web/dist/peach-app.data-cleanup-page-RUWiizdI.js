(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "abdb8a7f-aab7-4f4e-a2a1-786202d71fa5", e._sentryDebugIdIdentifier = "sentry-dbid-abdb8a7f-aab7-4f4e-a2a1-786202d71fa5");
	} catch {}
})();
import { AnimatedNumber as e, BATCH_DELETE_TEXT as t, BC as n, BoardTabs as r, Button as i, ButtonLink as a, CLEANUP_ENTRY as o, CLEANUP_ENTRY_GRID as s, CLEANUP_HASH_REDIRECTS as c, CLEANUP_TOOLS as l, Chip as u, ColumnFilterAvatar as d, DIRECTORY_TEMPLATE_ERROR as f, DUPLICATES_KEY as p, DataTable as m, DeleteIcon as h, EmptyState as g, Fieldset as _, FieldsetTitle as v, IDLE_REPAIR as y, IconButton as b, ImageWithFallback as x, IndexSearch as S, Input as C, JUNK_KEY as w, LEGACY_AVATAR_IMG as T, LINKS_KEY as ee, LINK_CHECK_KEY as E, LINK_KINDS as D, LINK_PRUNE_KEY as te, LOC as O, LibraryLabel as k, LibraryProcessingCard as A, M6 as j, MEDIA_REPAIR_KEY as M, MEDIA_REPAIR_URL as N, MEDIA_SOURCES_KEY as P, MEDIA_SOURCE_ICONS as ne, Note as F, ORGANIZE_KEY as I, ORGANIZE_PARAMETER_HINT as re, ORGANIZE_SCOPE_HINT as ie, ORGANIZE_TEXT as L, ORPHAN_RECORDS_KEY as ae, ORPHAN_RECORDS_TEXT as oe, PERFORMER_DELETE_KEY as se, PLAIN_STAT_STRIP as ce, PlainStat as le, Progress as ue, QUALITY_GOALS_KEY as de, QueryErrorNote as R, RECORD_LABELS as fe, REPAIR_CARD_TEXT as pe, REPAIR_LIBRARIES_KEY as me, RESOURCE_APPLY_KEY as z, RESOURCE_SCAN_KEY as he, RESOURCE_SYNC_TEXT as B, REVIEW_COUNTS_KEY as V, SOURCE_LABELS as ge, SectionHeading as _e, Select as ve, SelectItem as ye, SiteMark as be, SourceLabel as xe, SourceMark as Se, StatusLabel as Ce, TRASH_KEY as we, TabCount as Te, TaskProgress as H, Wt as Ee, Yt as De, _8 as Oe, __toESM as ke, activityKind as U, apiSend as Ae, applyConfirmText as je, applyLeftovers as Me, applyPlanText as Ne, applyText as Pe, attachOrphan as Fe, baseName as Ie, busyProps as W, candidateText as Le, cardClass as Re, checkLine as ze, cleanupToolSkeletonHtml as Be, codedText as Ve, confirmModal as He, cx as Ue, dZ as We, deletePerformerVideos as Ge, entityDisplayName as Ke, entityFaceImg as qe, entityPath as Je, errorMessage as G, esc as Ye, fetchDeletePerformers as Xe, fetchDeletePlan as Ze, fetchDuplicates as Qe, fetchJunkSummary as $e, fetchLinkCheck as et, fetchLinkPrune as tt, fetchLinkStats as nt, fetchMediaRepair as rt, fetchMediaSources as it, fetchOrganize as at, fetchOrganizeExample as ot, fetchOrphanRecords as st, fetchQualityGoals as ct, fetchRepairLibraries as lt, fetchResourceApply as ut, fetchResourceScan as dt, fetchReviewCounts as ft, fetchTrashSummary as pt, firstGrapheme as mt, fmtSize as K, hasChanges as ht, hasResourceRoots as gt, hs as _t, jobText as q, junkBreakdown as vt, ks as yt, linkLabel as bt, m7 as xt, missingToolText as St, organizeOutcome as Ct, peachHistory$1 as wt, pickOrganizeFolder as Tt, plainStatClass as Et, planSummary as Dt, previewOrganize as Ot, pruneText as kt, purgeCount as At, purgeOrphan as jt, queryClient as J, recordsText as Mt, rememberTemplates as Nt, require_jsx_runtime as Pt, require_react as Ft, reviewSummary as It, runBulkAction as Lt, scanLine as Rt, serverLabel as zt, sourceMeta as Bt, spriteGlyph as Y, stageText as Vt, startLinkCheck as Ht, startLinkPrune as Ut, startOrganize as Wt, startResourceApply as Gt, startResourceScan as Kt, statusLine as qt, t as X, useAction as Jt, useBackgroundJob as Yt, useEntityNames as Xt, useMutation as Zt, useOrderedLibraries as Qt, useQuery as Z, withOrganizeJob as $t, xm as en } from "./peach-app.js";
import { Page as tn } from "./peach-app.page-QAncjzM1.js";
import { ErrorExcerpt as nn } from "./peach-app.error-excerpt-Ugft6I5o.js";
import { SnapshotStat as rn } from "./peach-app.snapshot-stat-BAMk35Rf.js";
import { FolderSearchIcon as an } from "./peach-app.folder-rows-DnYZvEtf.js";
import { ConnectionStatus as on } from "./peach-app.connection-status-C8hVIgjG.js";
// src/react/data-cleanup/cleanup-entry-card.tsx
var Q = /* @__PURE__ */ ke(Ft(), 1), $ = Pt(), sn = Y("chevron-right");
function cn({ label: e, icon: t, summary: n, detail: r, state: i, attributes: a, onOpen: s }) {
	return /* @__PURE__ */ (0, $.jsxs)("button", {
		type: "button",
		...a,
		className: o.face,
		onClick: s,
		"data-entry-state": i,
		"aria-busy": i === "loading" || void 0,
		children: [
			/* @__PURE__ */ (0, $.jsx)("span", {
				"aria-hidden": !0,
				className: o.icon,
				children: /* @__PURE__ */ (0, $.jsx)(t, {
					"aria-hidden": !0,
					className: "size-5"
				})
			}),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: o.body,
				children: [
					/* @__PURE__ */ (0, $.jsx)("span", {
						className: o.title,
						children: e
					}),
					/* @__PURE__ */ (0, $.jsx)("span", {
						className: Ue(o.summary, i === "error" && "text-text-error-primary"),
						children: n
					}),
					r ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: o.detail,
						children: r
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(sn, {
				"aria-hidden": !0,
				className: o.arrow
			})
		]
	});
}
// src/react/media-repair/media-repair-card.tsx
var ln = (e) => ne[e] || e, un = (e) => J.setQueryData(M, e);
function dn({ toast: e = () => {} }) {
	let t = Yt({
		queryKey: M,
		queryFn: ({ signal: e }) => rt(e),
		start: (e) => Ae(N, {
			library: e,
			restart: !0
		}),
		onFinish: (t) => {
			t.status === "complete" && !t.failed && !t.missing_tool && e(t.repaired ? X("cleanup:mediaRepair.repaired", { count: t.repaired }) : X("cleanup:mediaRepair.nothingToRepair"));
		}
	}), n = Z({
		queryKey: me,
		queryFn: ({ signal: e }) => lt(e)
	}), [r, a] = (0, Q.useState)(""), o = Jt(), s = t.job ?? y, c = Qt(n.data ?? [], (e) => e.id), l = s.status === "running", u = c.find((e) => e.id === (l ? s.library : r)) ?? c.find((e) => e.id === s.library) ?? c[0], d = () => {
		u && He({
			title: X("cleanup:mediaRepair.confirmTitle", { name: u.name }),
			body: [X("cleanup:mediaRepair.body"), ...u.metered ? [X("cleanup:mediaRepair.meteredWarning")] : []].join(X("cleanup:shared.sentenceGap")),
			confirmLabel: X("cleanup:mediaRepair.confirm"),
			onConfirm: async () => {
				await t.start.mutateAsync(u.id);
			}
		});
	}, f = () => void o.run("stop", (e) => Ae(N, { stop: !0 }, "POST", e), un), p = t.outcome, m = qt(l ? s : p ?? y), h = o.error || q(p, "error") || (t.query.error ? X("cleanup:mediaRepair.statusUnavailable") : "");
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, $.jsx)(_, {
			layout: "split",
			label: X("cleanup:tools.mediaRepair"),
			footer: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(ve, {
				"aria-label": X("cleanup:mediaRepair.library"),
				prefix: X("cleanup:mediaRepair.library"),
				className: "w-48",
				selectedKey: u?.id ?? null,
				isDisabled: l || !c.length,
				"aria-busy": n.isPending || void 0,
				onSelectionChange: (e) => {
					e !== null && a(String(e));
				},
				children: c.map((e) => /* @__PURE__ */ (0, $.jsx)(ye, {
					id: e.id,
					textValue: e.name,
					children: /* @__PURE__ */ (0, $.jsx)(k, { library: {
						id: e.id,
						name: e.name,
						icon: ln(e.icon)
					} })
				}, e.id))
			}), l ? /* @__PURE__ */ (0, $.jsx)(i, {
				onClick: f,
				...W(o.busy === "stop"),
				children: X("cleanup:shared.stop")
			}) : /* @__PURE__ */ (0, $.jsx)(i, {
				onClick: d,
				disabled: !u,
				children: X("cleanup:mediaRepair.start")
			})] }),
			children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsx)(v, { children: X("cleanup:tools.mediaRepair") }),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: pe
					}),
					l && s.total ? /* @__PURE__ */ (0, $.jsx)(ue, {
						label: X("cleanup:mediaRepair.progress"),
						value: s.checked,
						max: s.total
					}) : null,
					m ? /* @__PURE__ */ (0, $.jsx)("p", {
						role: "status",
						className: "text-caption-1-regular text-text-secondary",
						children: m
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, $.jsxs)("div", {
			"aria-live": "polite",
			className: "flex flex-col gap-4 empty:hidden",
			children: [
				p?.status === "complete" && p.missing_tool ? /* @__PURE__ */ (0, $.jsx)(F, {
					tone: "warning",
					title: X("cleanup:mediaRepair.missingTool"),
					action: /* @__PURE__ */ (0, $.jsx)(i, {
						variant: "ghost",
						size: "small",
						onClick: t.dismiss,
						children: X("cleanup:mediaRepair.dismiss")
					}),
					children: St(p)
				}) : null,
				n.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
					titleKey: "cleanup:mediaRepair.librariesUnavailable",
					query: n
				}) : null,
				h ? /* @__PURE__ */ (0, $.jsx)(F, {
					tone: "error",
					children: h
				}) : null
			]
		})]
	});
}
// src/react/data-cleanup/link-check-icon.tsx
function fn({ className: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("svg", {
		"aria-hidden": !0,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		className: e,
		"data-link-check-icon": "",
		children: [
			/* @__PURE__ */ (0, $.jsx)("path", { d: "m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71" }),
			/* @__PURE__ */ (0, $.jsx)("path", { d: "m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71" }),
			/* @__PURE__ */ (0, $.jsxs)("g", {
				"data-link-check-rays": "",
				children: [
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M8 2v3" }),
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M2 8h3" }),
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M16 19v3" }),
					/* @__PURE__ */ (0, $.jsx)("path", { d: "M19 16h3" })
				]
			})
		]
	});
}
// src/react/data-cleanup/link-manager.tsx
var pn = Y("rotate-cw"), mn = X("cleanup:links.goneHint"), hn = X("cleanup:links.unclearHint"), gn = X("cleanup:links.pruneHint"), _n = (e) => Number(e || 0).toLocaleString();
function vn({ title: e, items: t, hint: r, picked: i, onPick: a, actions: o, controls: s, retry: c, retrying: l, footer: u, confirmed: f = !1 }) {
	if (!t.length) return null;
	let p = [
		{
			id: "entity",
			label: X("cleanup:links.columnEntry"),
			width: 180,
			min: 128,
			value: (e) => e.entity,
			filter: {
				values: (e) => e.entity,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(d, {
					person: {
						...t.face,
						id: t.entity_id,
						name: e
					},
					kind: t.entity_kind,
					markId: t.entity_kind === "studio" || t.entity_kind === "agency" ? t.id : null
				}) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("a", {
				className: "flex min-w-24 items-center gap-2 text-text-secondary hover:text-text-primary",
				"data-inline-action": e.entity_id && e.entity_kind ? "" : void 0,
				href: e.entity_id && e.entity_kind ? Je(e.entity_kind, e.entity, e.entity_id) : void 0,
				"data-link-identity": "",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					"data-link-avatar": "",
					className: `relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-primary ${T}`,
					"aria-hidden": !0,
					dangerouslySetInnerHTML: { __html: `<span>${Ye(mt(e.entity))}</span>` + qe({
						kind: e.entity_kind,
						id: e.entity_id,
						hasImage: e.face?.has_image,
						version: e.face?.image_version,
						focus: e.face?.avatar_focus,
						thumb: !0,
						mark: e.entity_kind === "studio" || e.entity_kind === "agency" ? e.id : null
					}) }
				}), /* @__PURE__ */ (0, $.jsx)("span", {
					className: "min-w-0 wrap-anywhere",
					children: e.entity
				})]
			})
		},
		{
			id: "kind",
			label: X("cleanup:shared.type"),
			width: 128,
			value: (e) => D[e.link_kind] || e.link_kind,
			filter: {
				values: (e) => e.link_kind,
				option: (e) => ({ label: D[e] || e })
			},
			render: (e) => D[e.link_kind] || e.link_kind
		},
		{
			id: "label",
			label: X("cleanup:links.columnName"),
			min: 128,
			value: (e) => bt(e.label),
			filter: {
				values: (e) => bt(e.label) || new URL(e.url).hostname,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(be, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)("span", {
				className: "flex min-w-24 items-center gap-2",
				"data-link-name": "",
				children: /* @__PURE__ */ (0, $.jsx)("span", {
					className: "min-w-0 wrap-anywhere",
					children: bt(e.label) || new URL(e.url).hostname
				})
			})
		},
		{
			id: "note",
			label: X("cleanup:links.columnResult"),
			width: 320,
			min: 192,
			value: (e) => e.note,
			filter: { values: (e) => zt(e.note_code ?? "", e.note, e.note_params) },
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "min-w-0 w-full",
				"data-link-result": f ? "gone" : "unclear",
				children: [/^(?:HTTP\s+)?[1-5]\d{2}$/.test(e.note.trim()) ? /* @__PURE__ */ (0, $.jsx)(Ce, {
					tone: f || /^(?:HTTP\s+)?5\d{2}$/.test(e.note.trim()) ? "error" : "warning",
					"data-link-code": "",
					children: e.note.trim()
				}) : /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col items-start gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)(Ce, {
						tone: f ? "error" : "warning",
						children: X(f ? "cleanup:links.dead" : "cleanup:links.inconclusive")
					}), /* @__PURE__ */ (0, $.jsx)(nn, {
						text: zt(e.note_code ?? "", e.note, e.note_params),
						className: "tabular-nums text-text-secondary"
					})]
				}), !f && e.temporary && e.attempts ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-link-rechecked": "",
					className: "mt-1 block text-body-2-regular text-text-secondary",
					children: X("cleanup:links.rechecked", { count: e.attempts })
				}) : null]
			})
		},
		{
			id: "url",
			label: X("cleanup:links.columnUrl"),
			width: 360,
			min: 180,
			value: (e) => e.url,
			filter: {
				values: (e) => new URL(e.url).hostname,
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(be, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("a", {
				href: e.url,
				target: "_blank",
				rel: "noopener noreferrer",
				title: e.url,
				"data-link-address": "",
				className: "flex min-w-0 items-center gap-1 text-text-secondary hover:text-text-primary",
				children: [
					/* @__PURE__ */ (0, $.jsx)(be, { linkId: e.id }),
					/* @__PURE__ */ (0, $.jsx)("span", {
						"data-middle-truncate": !0,
						"data-external-link-label": "",
						className: "min-w-0 truncate",
						children: e.url
					}),
					/* @__PURE__ */ (0, $.jsx)(Ee, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					})
				]
			})
		}
	];
	return /* @__PURE__ */ (0, $.jsx)("div", {
		className: "min-w-0",
		"data-link-results": f ? "gone" : "unclear",
		children: /* @__PURE__ */ (0, $.jsx)(m, {
			preferenceId: f ? "links-dead" : "links-unreached",
			label: e,
			items: t,
			columns: p,
			rowId: (e) => String(e.id),
			searchText: (e) => [
				e.entity,
				bt(e.label),
				e.url
			].join(" "),
			description: r,
			unit: X("cleanup:links.unit"),
			footerActions: u,
			rowLabel: (e) => X("cleanup:links.rowLabel", {
				entity: e.entity,
				link: bt(e.label) || e.url
			}),
			selected: i.map(String),
			onSelected: (e) => a(e.map(Number)),
			contextOperations: (e) => [{
				id: "copy",
				label: X("cleanup:links.copyLink"),
				icon: n,
				run: () => navigator.clipboard.writeText(e.url)
			}, ...c ? [{
				id: "retry",
				label: X("manage:shared.retryNow"),
				icon: We,
				disabled: l,
				run: () => c(e.id)
			}] : []],
			actions: (e) => o?.(e) ?? [],
			controls: () => s
		})
	});
}
function yn() {
	let t = Z({
		queryKey: ee,
		queryFn: ({ signal: e }) => nt(e)
	}), [n, o] = (0, Q.useState)(null), [s, c] = (0, Q.useState)([]), [l, d] = (0, Q.useState)([]), f = Yt({
		queryKey: te,
		queryFn: ({ signal: e }) => tt(e),
		start: Ut,
		onFinish: () => {
			J.invalidateQueries({
				queryKey: ee,
				exact: !0
			}), J.invalidateQueries({
				queryKey: E,
				exact: !0
			});
		}
	}), p = Yt({
		queryKey: E,
		queryFn: ({ signal: e }) => et(e),
		start: Ht,
		onStarted: () => {
			f.dismiss(), c([]), d([]);
		}
	}), m = p.job, _ = m?.check_id ?? "";
	(0, Q.useEffect)(() => {
		c([]), d([]), o(null);
	}, [_]);
	let v = p.running || p.start.isPending, y = f.running || f.start.isPending, b = f.running ? f.job : void 0, x = !!p.job && !!f.job, S = m?.status === "complete", C = m?.gone ?? [], w = m?.unclear ?? [], T = n ?? (C.length ? "gone" : "unclear"), O = S ? w : [], k = O.filter((e) => s.includes(e.id)).map((e) => e.id), A = t.data, j = (A?.top_hosts ?? []).slice(0, 3), M = (e) => {
		!x || v || y || e && !e.length || p.start.mutate(e ? {
			retry: e,
			checkId: _
		} : {});
	}, N = (e, t = !1) => ({
		key: t ? "prune-all" : "prune",
		label: e,
		reversal: "irreversible",
		danger: !0,
		holdToConfirm: !0,
		confirm: (e) => ({
			title: X("cleanup:links.deleteDead"),
			danger: !0,
			body: X("cleanup:links.deleteDeadBody", { count: e.length })
		}),
		run: async (e) => {
			await f.start.mutateAsync({
				checkId: _,
				ids: t ? void 0 : e.map((e) => e.id)
			});
		},
		receipt: () => ""
	}), P = { receipt: () => {} }, ne = () => {
		x && !v && !y && C.length && Lt(N(X("cleanup:links.deleteDead"), !0), C, P);
	}, I = y || f.start.isError ? null : f.outcome, re = p.start.error ?? f.start.error, ie = null, L = null;
	if (I?.status === "failed") L = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:links.pruneIncomplete"),
		action: /* @__PURE__ */ (0, $.jsx)(a, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: X("shell:routeTitle.tasks")
			})
		}),
		children: q(I, "error") || X("cleanup:links.checkTaskLog")
	});
	else if (I && !C.length && !w.length) L = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "success",
		title: X("cleanup:links.pruneDone"),
		children: kt(I)
	});
	else if (re) L = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:links.checkFailed"),
		children: G(re)
	});
	else if (p.query.isError) L = /* @__PURE__ */ (0, $.jsx)(R, {
		titleKey: "cleanup:links.checkStatusFailed",
		query: p.query
	});
	else if (m?.status === "failed") L = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:links.checkFailed"),
		action: /* @__PURE__ */ (0, $.jsx)(a, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: X("shell:routeTitle.tasks")
			})
		}),
		children: q(m, "error") || X("cleanup:links.checkTaskLog")
	});
	else if (m && m.status !== "idle") {
		let t = ze(m);
		ie = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [m.status === "running" ? /* @__PURE__ */ (0, $.jsx)(H, {
			embedded: !0,
			kind: U("link-check"),
			label: t,
			labelContent: m.total ? /* @__PURE__ */ (0, $.jsx)(e, { value: t }) : t,
			value: Math.min(m.checked || 0, m.total || 0),
			total: m.total
		}) : null, y ? /* @__PURE__ */ (0, $.jsx)(H, {
			embedded: !0,
			kind: U("link-prune"),
			label: q(b) || X("cleanup:links.pruning"),
			value: b?.checked,
			total: b?.total
		}) : null] });
		let n = X("cleanup:links.retrySelected", { count: k.length });
		L = S || C.length || w.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-3",
			children: [I?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(F, {
				tone: "success",
				title: X("cleanup:links.pruneDone"),
				children: kt(I)
			}) : null, C.length || w.length ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(r, {
					label: X("cleanup:links.columnResult"),
					panelPrefix: "link-results",
					className: "self-start max-w-full",
					value: T,
					onChange: o,
					tabs: [{
						value: "gone",
						label: X("cleanup:links.dead"),
						badge: /* @__PURE__ */ (0, $.jsx)(Te, { value: C.length })
					}, {
						value: "unclear",
						label: X("cleanup:links.unreached"),
						badge: /* @__PURE__ */ (0, $.jsx)(Te, { value: w.length })
					}]
				}),
				/* @__PURE__ */ (0, $.jsx)("div", {
					role: "tabpanel",
					id: "link-results-panel-gone",
					"aria-labelledby": "link-results-tab-gone",
					hidden: T !== "gone",
					children: T === "gone" && (C.length ? /* @__PURE__ */ (0, $.jsx)(vn, {
						title: X("cleanup:links.dead"),
						items: C,
						hint: mn,
						picked: l,
						onPick: d,
						confirmed: !0,
						footer: S && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
							className: "mr-auto min-w-0 text-caption-1-regular text-text-secondary",
							children: gn
						}), /* @__PURE__ */ (0, $.jsx)(i, {
							variant: "secondary",
							disabled: !x || v,
							...W(y),
							onClick: ne,
							children: X("cleanup:links.deleteDeadCount", { count: C.length })
						})] }),
						actions: (e) => [{
							action: N(X("cleanup:links.deleteSelected", { count: e.length })),
							items: e,
							host: P,
							disabled: !x || !S || v || y,
							rowAction: {
								label: X("cleanup:links.deleteDead"),
								icon: h
							}
						}]
					}) : /* @__PURE__ */ (0, $.jsx)(g, {
						size: "compact",
						icon: xt,
						title: X("cleanup:links.noDead"),
						children: null
					}))
				}),
				/* @__PURE__ */ (0, $.jsx)("div", {
					role: "tabpanel",
					id: "link-results-panel-unclear",
					"aria-labelledby": "link-results-tab-unclear",
					hidden: T !== "unclear",
					children: T === "unclear" && (w.length ? /* @__PURE__ */ (0, $.jsx)(vn, {
						title: X("cleanup:links.unreached"),
						items: w,
						hint: hn,
						picked: s,
						onPick: c,
						retry: S ? (e) => M([e]) : void 0,
						retrying: !x || v || y,
						footer: O.length > 0 && /* @__PURE__ */ (0, $.jsx)(i, {
							variant: "primary",
							leadingIcon: pn,
							disabled: !x || y,
							...W(v),
							onClick: () => M(O.map((e) => e.id)),
							children: X("cleanup:links.retryAll", { count: O.length })
						}),
						controls: O.length > 0 && /* @__PURE__ */ (0, $.jsx)(i, {
							variant: "secondary",
							leadingIcon: pn,
							disabled: !x || y || !k.length,
							...W(v),
							onClick: () => M(k),
							children: n
						})
					}) : /* @__PURE__ */ (0, $.jsx)(g, {
						size: "compact",
						icon: xt,
						title: X("cleanup:links.noRetry"),
						children: null
					}))
				})
			] }) : S && !I ? /* @__PURE__ */ (0, $.jsx)(g, {
				size: "compact",
				icon: m.total ? xt : en,
				title: m.total ? X("cleanup:links.checkClear") : X("cleanup:links.nothingChecked"),
				children: m.total ? ze(m) : null
			}) : null]
		}) : null;
	}
	return !L && m?.status === "idle" && A && (L = /* @__PURE__ */ (0, $.jsx)(g, {
		size: "compact",
		icon: en,
		title: A.total ? X("cleanup:links.notChecked") : X("cleanup:links.noLinks"),
		children: A.total ? X("cleanup:links.notCheckedHint") : null
	})), /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "link-manager",
		"aria-labelledby": "link-manager-title",
		className: "flex min-w-0 scroll-mt-20 flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, $.jsx)("h2", {
					id: "link-manager-title",
					"data-copy-key": "cleanup.tools.links",
					"data-link-page-heading": "",
					children: X("cleanup:tools.links")
				}), /* @__PURE__ */ (0, $.jsx)(i, {
					"data-link-check": "",
					leadingIcon: fn,
					disabled: !x || y || A?.total === 0,
					...W(v),
					onClick: () => M(),
					children: X(v ? "cleanup:links.checking" : S ? "cleanup:links.checkAgain" : "cleanup:links.checkLinks")
				})]
			}),
			f.query.isError && /* @__PURE__ */ (0, $.jsx)(R, {
				titleKey: "cleanup:links.pruneStatusFailed",
				query: f.query
			}),
			t.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
				titleKey: "cleanup:links.statsLoadFailed",
				query: t
			}) : A && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-3 md:flex-row",
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "min-w-0 md:w-1/4 md:min-w-46 md:shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(rn, {
						icon: en,
						label: X("cleanup:links.totalLinks"),
						figure: _n(A.total),
						meta: X("cleanup:links.entitySpread", { count: A.entities })
					})
				}), (Object.keys(A.by_kind).length > 0 || j.length > 0) && /* @__PURE__ */ (0, $.jsxs)("div", {
					className: Re({ className: "flex min-w-0 flex-1 flex-col justify-center gap-3" }),
					children: [Object.keys(A.by_kind).length > 0 && /* @__PURE__ */ (0, $.jsxs)("section", { children: [/* @__PURE__ */ (0, $.jsx)("h3", {
						"data-copy-key": "cleanup.links.types",
						className: "mb-2 text-body-2-medium text-text-secondary",
						children: X("cleanup:links.types")
					}), /* @__PURE__ */ (0, $.jsx)("ul", {
						"aria-label": X("cleanup:links.types"),
						className: "flex flex-wrap gap-x-5 gap-y-2",
						children: Object.entries(A.by_kind).map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("li", {
							className: "inline-flex items-center gap-1.5 text-body-2-medium",
							children: [D[e] || e, /* @__PURE__ */ (0, $.jsx)(u, {
								variant: "caption",
								color: "neutral",
								children: _n(t)
							})]
						}, e))
					})] }), j.length > 0 && /* @__PURE__ */ (0, $.jsxs)("section", { children: [/* @__PURE__ */ (0, $.jsx)("h3", {
						"data-copy-key": "cleanup.links.topSites",
						className: "mb-2 text-body-2-medium text-text-secondary",
						children: X("cleanup:links.topSites")
					}), /* @__PURE__ */ (0, $.jsx)("ul", {
						className: "flex min-w-0 flex-wrap gap-x-5 gap-y-2",
						children: j.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("li", {
							"data-top-host": "",
							className: "inline-flex min-w-0 max-w-full items-center gap-1.5",
							children: [/* @__PURE__ */ (0, $.jsxs)("a", {
								href: `https://${e}`,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-primary",
								children: [
									/* @__PURE__ */ (0, $.jsx)(be, { linkId: A.top_host_link_ids?.[e] }),
									/* @__PURE__ */ (0, $.jsx)("span", {
										className: "min-w-0 wrap-anywhere",
										children: e
									}),
									/* @__PURE__ */ (0, $.jsx)(Ee, {
										"aria-hidden": !0,
										className: "size-(--icon-inline) shrink-0"
									})
								]
							}), /* @__PURE__ */ (0, $.jsx)(u, {
								variant: "caption",
								color: "neutral",
								children: /* @__PURE__ */ (0, $.jsx)("span", {
									className: "tabular-nums",
									children: _n(t)
								})
							})]
						}, e))
					})] })]
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-3 empty:hidden",
				children: ie
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: "min-w-0 empty:hidden",
				children: L
			})
		]
	});
}
// src/react/data-cleanup/organize-card.tsx
var bn = (e, t) => t ? X("cleanup:organize.applyBodyPath", {
	name: e,
	path: t
}) : X("cleanup:organize.applyBodyAll", { name: e }), xn = X("cleanup:organize.rollbackBody"), Sn = 8;
function Cn({ plan: e }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ol", {
		className: "mt-2 flex min-w-0 flex-col gap-1",
		children: e.rows.slice(0, Sn).map((e) => /* @__PURE__ */ (0, $.jsxs)("li", {
			className: "flex min-w-0 items-center gap-2 text-caption-1-regular text-text-secondary",
			children: [
				/* @__PURE__ */ (0, $.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.current_path,
					className: "min-w-0 truncate",
					children: Ie(e.current_path)
				}),
				/* @__PURE__ */ (0, $.jsx)("span", {
					"aria-hidden": !0,
					children: "→"
				}),
				/* @__PURE__ */ (0, $.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.target_path,
					className: "min-w-0 truncate text-text-primary",
					children: Ie(e.target_path)
				})
			]
		}, e.current_path))
	}), e.truncated || e.rows.length > Sn ? /* @__PURE__ */ (0, $.jsx)("p", {
		className: "text-caption-1-regular text-text-secondary",
		children: X("cleanup:organize.planTruncated")
	}) : null] });
}
function wn({ toast: e, failure: t }) {
	let n = Z({
		queryKey: I,
		queryFn: ({ signal: e }) => at(e)
	}).data, r = n?.locations ?? [], [a, o] = (0, Q.useState)(""), s = r.some((e) => e.location === a) ? a : r[0]?.location ?? "", c = n?.templates?.[s], [l, u] = (0, Q.useState)(null), d = l?.location === s ? l : {
		location: s,
		file: c?.file ?? "",
		dir: c?.dir ?? ""
	}, p = (e) => {
		u({
			...d,
			...e
		}), M.reset();
	}, [m, h] = (0, Q.useState)({
		location: "",
		path: ""
	}), g = m.location === s ? m.path : "", y = (0, Q.useRef)({
		location: s,
		path: g
	});
	y.current = {
		location: s,
		path: g
	};
	let [x, S] = (0, Q.useState)(null), w = (0, Q.useRef)(null), T = (0, Q.useRef)(null), ee = (0, Q.useRef)(null), E = Z({
		queryKey: [
			"organize-example",
			d.file,
			d.dir
		],
		queryFn: ({ signal: e }) => ot(d.file, d.dir, e),
		enabled: !!n
	}), [D, te] = (0, Q.useState)("file"), k = (0, Q.useRef)(!1), A = (0, Q.useRef)(null);
	(0, Q.useLayoutEffect)(() => {
		let e = A.current;
		if (!e) return;
		A.current = null;
		let t = (e.field === "file" ? w : T).current;
		t?.focus(), t?.setSelectionRange(e.caret, e.caret);
	});
	let j = () => ({
		location: s,
		path: g.trim(),
		file_template: d.file.trim(),
		dir_template: d.dir.trim()
	}), M = Zt({
		mutationFn: Ot,
		onError: (e) => {
			let t = /整理路径/.test(G(e)) ? "path" : f.test(G(e)) ? "dir" : "file";
			S(t), (t === "path" ? ee : t === "dir" ? T : w).current?.focus();
		}
	}), N = Zt({
		mutationFn: ({ initial: e }) => Tt(e),
		onSuccess: (e, t) => {
			e.path && t.location === y.current.location && t.path === y.current.path && (h({
				location: t.location,
				path: e.path
			}), S(null), M.reset(), ee.current?.focus());
		}
	}), P = Yt({
		queryKey: I,
		queryFn: ({ signal: e }) => at(e),
		start: Wt,
		jobOf: (e) => e,
		withJob: $t,
		onStarted: () => M.reset(),
		onFinish: (n) => {
			if (J.invalidateQueries({
				queryKey: I,
				exact: !0
			}), n.status !== "complete") return;
			let { text: r, failed: i } = Ct(n);
			i ? t(X("cleanup:tools.organize"), Error(X("cleanup:organize.rowsFailed", { count: i }))) : e(r.replace(/。$/, ""));
		}
	}), ae = P.running || P.start.isPending, oe = P.query.error, se = JSON.stringify(M.variables) === JSON.stringify(j()), ce = se ? M.data : void 0, le = Number(ce?.counts?.change || 0), ue = O[s] || s, de = (e) => {
		p(e), S(null), M.reset();
	}, R = (e) => {
		let t = (D === "file" ? w : T).current, n = d[D], r = k.current ? t?.selectionStart ?? n.length : n.length, i = k.current ? t?.selectionEnd ?? r : r, a = `{${e}}`;
		A.current = {
			field: D,
			caret: r + a.length
		}, de({ [D]: n.slice(0, r) + a + n.slice(i) });
	}, fe = () => {
		M.isPending || ae || !s || (P.dismiss(), P.start.reset(), S(null), M.mutate(j()));
	}, pe = () => {
		let e = M.variables;
		e && ce && le && He({
			title: X("cleanup:tools.organize"),
			body: bn(ue, e.path),
			confirmLabel: X("cleanup:tools.organize"),
			onConfirm: async () => {
				await P.start.mutateAsync({
					kind: "apply",
					request: e
				}), Nt({
					...n?.templates ?? {},
					[e.location]: {
						file: e.file_template,
						dir: e.dir_template
					}
				});
			}
		});
	}, me = () => void He({
		title: X("cleanup:organize.rollbackTitle"),
		body: xn,
		confirmLabel: X("cleanup:organize.rollbackConfirm"),
		onConfirm: () => P.start.mutateAsync({ kind: "rollback" })
	}), z = null, he = !!le && !ae && !P.outcome && !oe, B = P.job, V = P.outcome;
	if (oe) z = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": "cleanup.organize.statusUnavailable",
			children: X("cleanup:organize.statusUnavailable")
		}),
		action: /* @__PURE__ */ (0, $.jsx)(i, {
			size: "small",
			variant: "secondary",
			disabled: P.query.isFetching,
			onClick: () => void P.query.refetch(),
			children: X("cleanup:shared.retry")
		}),
		children: G(oe)
	});
	else if (B?.status === "running") {
		let e = q(B) || Vt(B) || X("cleanup:organize.running");
		z = /* @__PURE__ */ (0, $.jsx)(H, {
			embedded: !0,
			kind: U("organize", B.stage_code),
			label: e,
			value: Math.min(B.checked || 0, B.total || 0),
			total: B.total
		});
	} else if (V?.status === "failed") z = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:organize.incomplete"),
		children: q(V, "error") || X("cleanup:shared.checkTaskLogFiles")
	});
	else if (V) {
		let { text: e, failed: t } = Ct(V);
		z = /* @__PURE__ */ (0, $.jsx)(F, {
			tone: t ? "warning" : "success",
			title: X(t ? "cleanup:shared.partiallyCompleted" : "cleanup:organize.result"),
			children: e
		});
	} else P.start.isError ? z = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:organize.failed"),
		children: G(P.start.error)
	}) : M.isPending ? z = /* @__PURE__ */ (0, $.jsx)(H, {
		embedded: !0,
		kind: U("organize", "organize.checkingPlan"),
		label: X("cleanup:organize.checkingPlan")
	}) : M.isError && se ? z = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:organize.previewFailed"),
		children: G(M.error)
	}) : ce && (z = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(F, {
		tone: "neutral",
		title: X("cleanup:organize.previewResult"),
		children: Dt(ce)
	}), le ? /* @__PURE__ */ (0, $.jsx)(Cn, { plan: ce }) : null] }));
	return /* @__PURE__ */ (0, $.jsxs)(_, {
		layout: "stack",
		id: "organize",
		labelledBy: "cleanup-organize-title",
		attributes: { "data-cleanup-organize": "" },
		footer: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			n?.last_batch ? /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "secondary",
				disabled: !!oe,
				...W(ae),
				onClick: me,
				children: X("cleanup:organize.rollbackLastBatch")
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(i, {
				variant: he ? "secondary" : "primary",
				disabled: !r.length || ae || !!oe,
				...W(M.isPending),
				onClick: fe,
				children: X("cleanup:organize.preview")
			}),
			he ? /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "primary",
				onClick: pe,
				children: X("cleanup:organize.apply")
			}) : null
		] }),
		children: [
			/* @__PURE__ */ (0, $.jsx)(v, {
				id: "cleanup-organize-title",
				gap: "medium",
				children: X("cleanup:organize.title")
			}),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-regular text-text-secondary",
				children: L
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "mt-3 flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						"data-organize-scope": !0,
						className: "flex min-w-0 flex-wrap items-start gap-2",
						children: [r.length ? /* @__PURE__ */ (0, $.jsx)(ve, {
							"aria-label": X("cleanup:organize.storageLabel"),
							prefix: X("cleanup:organize.storagePrefix"),
							className: "w-fit min-w-25",
							selectedKey: s || null,
							onSelectionChange: (e) => {
								e !== null && (o(String(e)), h({
									location: String(e),
									path: ""
								}), S(null), M.reset(), N.reset(), k.current = !1);
							},
							children: r.map((e) => /* @__PURE__ */ (0, $.jsxs)(ye, {
								id: e.location,
								textValue: O[e.location] || e.location,
								children: [/* @__PURE__ */ (0, $.jsx)(Se, { mark: ne[e.location] || "database" }), O[e.location] || e.location]
							}, e.location))
						}) : null, /* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 basis-64 flex-1 items-start gap-2",
							children: [/* @__PURE__ */ (0, $.jsx)(C, {
								"aria-label": X("cleanup:organize.pathLabel"),
								className: "min-w-0 flex-1",
								placeholder: X("cleanup:organize.pathPlaceholder"),
								name: "organize-path",
								autoComplete: "off",
								spellCheck: "false",
								value: g,
								ref: ee,
								isInvalid: x === "path",
								onChange: (e) => {
									h({
										location: s,
										path: e
									}), S(null), M.reset(), N.reset();
								}
							}), /* @__PURE__ */ (0, $.jsx)(b, {
								icon: an,
								"aria-label": X("cleanup:organize.choosePath"),
								...W(N.isPending),
								onClick: () => N.mutate({
									initial: g || r.find((e) => e.location === s)?.roots[0] || "",
									location: s,
									path: g
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: ie
					}),
					N.isError ? /* @__PURE__ */ (0, $.jsxs)(F, {
						tone: "error",
						title: X("cleanup:organize.pickerFailed"),
						children: [G(N.error), X("cleanup:organize.pickerFallback")]
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(C, {
						label: X("cleanup:organize.fileTemplate"),
						placeholder: "{code}[ {title}]",
						value: d.file,
						ref: w,
						spellCheck: "false",
						isInvalid: x === "file",
						onFocus: () => {
							te("file"), k.current = !0;
						},
						onChange: (e) => de({ file: e })
					}),
					/* @__PURE__ */ (0, $.jsx)(C, {
						label: X("cleanup:organize.dirTemplate"),
						placeholder: X("cleanup:organize.dirTemplatePlaceholder"),
						value: d.dir,
						ref: T,
						spellCheck: "false",
						isInvalid: x === "dir",
						onFocus: () => {
							te("dir"), k.current = !0;
						},
						onChange: (e) => de({ dir: e })
					}),
					n?.presets?.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-col gap-2",
						role: "group",
						"aria-label": X("cleanup:organize.applyPreset"),
						children: [/* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-caption-1-medium text-text-secondary",
							children: X("cleanup:organize.applyPreset")
						}), /* @__PURE__ */ (0, $.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: n.presets.map((e) => {
								let t = Ve(e, "label");
								return /* @__PURE__ */ (0, $.jsx)(i, {
									variant: "secondary",
									size: "small",
									title: e.example || t,
									className: "max-w-full [&>span]:min-w-0 [&>span]:shrink",
									onClick: () => {
										de({
											file: e.file,
											dir: e.dir
										}), k.current = !1;
									},
									children: /* @__PURE__ */ (0, $.jsx)("span", {
										className: "truncate",
										children: t
									})
								}, e.id || e.label);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, $.jsxs)("p", {
						"aria-live": "polite",
						"aria-busy": E.isFetching,
						"data-organize-example": "",
						className: "text-caption-1-regular text-text-secondary",
						children: [X("cleanup:organize.examplePath"), /* @__PURE__ */ (0, $.jsx)("code", {
							className: "wrap-anywhere",
							children: E.data?.example || E.data?.error || (E.isError ? G(E.error) : X("cleanup:organize.previewLoading"))
						})]
					}),
					n?.placeholders?.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-col gap-2",
						role: "group",
						"aria-label": X("cleanup:organize.insertParameter"),
						children: [/* @__PURE__ */ (0, $.jsxs)("p", {
							className: "text-caption-1-regular text-text-secondary",
							"aria-live": "polite",
							children: [/* @__PURE__ */ (0, $.jsx)("strong", {
								className: "text-caption-1-semibold text-text-primary",
								children: X("cleanup:organize.insertParameter")
							}), X("cleanup:organize.insertTarget", { target: X(D === "file" ? "cleanup:organize.fileTemplate" : "cleanup:organize.dirTemplate") })]
						}), /* @__PURE__ */ (0, $.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: n.placeholders.map((e) => {
								let t = zt(`labels.organizeTemplates.placeholder.${e.key}`, e.label);
								return /* @__PURE__ */ (0, $.jsx)(i, {
									variant: "ghost",
									size: "small",
									"aria-label": `${t} {${e.key}}`,
									onClick: () => R(e.key),
									children: /* @__PURE__ */ (0, $.jsxs)("span", {
										className: "inline-flex flex-wrap items-center gap-x-1.5",
										children: [/* @__PURE__ */ (0, $.jsx)("code", { children: `{${e.key}}` }), /* @__PURE__ */ (0, $.jsx)("span", {
											className: "text-text-secondary",
											children: t
										})]
									})
								}, e.key);
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular leading-4.5 text-text-secondary",
						children: re
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"aria-live": "polite",
				className: "mt-3 flex flex-col gap-2 empty:hidden",
				children: z
			})
		]
	});
}
// src/react/data-cleanup/orphan-records-card.tsx
var Tn = Y("play"), En = Object.fromEntries([
	...fe,
	["rating", X("catalog:shared.rating")],
	["play_count", X("catalog:catalogList.plays")],
	["last_played", X("catalog:catalogList.lastWatched")],
	["o_count", X("catalog:catalogList.climaxCount")]
]), Dn = () => J.invalidateQueries({
	queryKey: ae,
	exact: !0
});
function On(e, t) {
	return He({
		title: X("cleanup:orphans.deleteRecord"),
		holdToConfirm: !0,
		body: Mt(e.records) ? X("cleanup:orphans.deleteBodyWithActivity", {
			name: e.name,
			records: Mt(e.records)
		}) : X("cleanup:orphans.deleteBody", { name: e.name }),
		confirmLabel: X("cleanup:orphans.deleteRecord"),
		danger: !0,
		onConfirm: t
	});
}
async function kn(e, t) {
	t((await jt(e.id)).blocked.length ? X("cleanup:orphans.fileRestored", { name: e.name }) : X("cleanup:orphans.recordDeleted", { name: e.name })), Dn();
}
function An({ item: e, toast: t }) {
	let [n, r] = (0, Q.useState)(e.candidates[0]?.id ?? null), a = Zt({
		mutationFn: () => Fe(e.id, Number(n)),
		onSuccess: () => {
			let r = e.candidates.find((e) => e.id === n);
			t(X("cleanup:orphans.attached", {
				name: e.name,
				target: r?.name ?? X("cleanup:orphans.selectedFile")
			})), Dn();
		},
		onError: (e) => t(G(e))
	}), o = Zt({ mutationFn: () => kn(e, t) }), s = () => {
		On(e, () => o.mutateAsync());
	}, c = a.isPending || o.isPending;
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, $.jsx)(i, {
				variant: "secondary",
				size: "small",
				...W(c),
				onClick: s,
				children: X("cleanup:orphans.deleteRecord")
			}),
			e.candidates.length ? /* @__PURE__ */ (0, $.jsx)(ve, {
				"data-orphan-target": "",
				"aria-label": X("cleanup:orphans.targetLabel", { name: e.name }),
				prefix: X("cleanup:orphans.targetPrefix"),
				className: "w-52",
				selectedKey: n,
				onSelectionChange: (e) => {
					e !== null && r(Number(e));
				},
				children: e.candidates.map((e) => /* @__PURE__ */ (0, $.jsx)(ye, {
					id: e.id,
					textValue: Le(e),
					children: Le(e)
				}, e.id))
			}) : null,
			e.candidates.length ? /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "primary",
				size: "small",
				disabled: n === null,
				...W(c),
				onClick: () => a.mutate(),
				children: X("cleanup:orphans.moveActivity")
			}) : null
		]
	});
}
function jn({ item: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 items-center gap-3",
		children: [/* @__PURE__ */ (0, $.jsxs)("span", {
			className: "relative inline-grid aspect-16/10 w-24 flex-none place-items-center max-cleanup-tight:hidden overflow-hidden rounded-lg border border-separator-border bg-media-placeholder text-text-tertiary",
			children: [/* @__PURE__ */ (0, $.jsx)(Tn, {
				"aria-hidden": !0,
				className: "size-5"
			}), e.has_thumb ? /* @__PURE__ */ (0, $.jsx)(x, {
				src: `/thumb?id=${e.id}&c=4`,
				alt: "",
				loading: "lazy",
				className: "absolute inset-0 size-full object-contain"
			}) : null]
		}), /* @__PURE__ */ (0, $.jsxs)("span", {
			className: "flex min-w-0 flex-1 flex-col gap-0.5",
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				title: e.name,
				className: "truncate text-body-regular text-text-primary",
				children: e.name
			}), /* @__PURE__ */ (0, $.jsxs)("small", {
				className: "flex min-w-0 items-center gap-1.5 text-caption-1-regular text-text-secondary",
				children: [
					e.code ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "shrink-0",
						children: e.code
					}) : null,
					e.code && e.location ? /* @__PURE__ */ (0, $.jsx)("span", {
						"aria-hidden": "true",
						children: "·"
					}) : null,
					e.location ? /* @__PURE__ */ (0, $.jsx)(xe, {
						source: e.location,
						label: O[e.location] || e.location
					}) : null
				]
			})]
		})]
	});
}
function Mn({ toast: e }) {
	let [t, n] = (0, Q.useState)([]), r = Z({
		queryKey: ae,
		queryFn: ({ signal: e }) => st(e)
	}), i = r.data?.items ?? [], a = { receipt: e }, o = (t) => {
		let n = [{
			id: "delete",
			label: X("cleanup:orphans.deleteRecord"),
			icon: h,
			danger: !0,
			run: () => {
				On(t, () => kn(t, e));
			}
		}];
		return t.candidates.length && n.unshift({
			id: "target",
			label: X("cleanup:orphans.targetLabel", { name: t.name }),
			icon: yt,
			run: (e) => {
				e.querySelector("[data-orphan-target] button")?.click();
			}
		}), n;
	}, s = (e) => {
		let t = null;
		return {
			key: "purge",
			label: X("cleanup:orphans.deleteSelectedCount", { count: e }),
			reversal: "irreversible",
			danger: !0,
			holdToConfirm: !0,
			confirm: (e) => ({
				title: X("cleanup:orphans.deleteSelectedTitle"),
				danger: !0,
				body: X("cleanup:orphans.deleteSelectedBody", { count: e.length }),
				items: e.map((e) => e.name)
			}),
			run: async (e) => {
				t = await jt(e.map((e) => e.id));
			},
			receipt: () => t ? X("cleanup:orphans.purged", { count: t.purged }) + (t.blocked.length ? X("cleanup:orphans.purgedBlocked", { count: t.blocked.length }) : "") : ""
		};
	}, c = [
		{
			id: "item",
			label: X("cleanup:shared.video"),
			width: 480,
			min: 320,
			value: (e) => e.name,
			render: (e) => /* @__PURE__ */ (0, $.jsx)(jn, { item: e })
		},
		{
			id: "records",
			label: X("cleanup:orphans.columnActivity"),
			width: 176,
			min: 144,
			value: (e) => Mt(e.records),
			filter: {
				values: (e) => Object.keys(e.records).filter((t) => e.records[t]),
				option: (e) => ({ label: En[e] || e })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)("span", {
				className: "block min-w-0 whitespace-normal wrap-anywhere",
				children: Mt(e.records) || X("cleanup:shared.none")
			})
		},
		{
			id: "target",
			label: X("cleanup:shared.actions"),
			width: i.some((e) => e.candidates.length) ? 360 : 128,
			min: 128,
			value: (e) => e.candidates.length,
			render: (t) => /* @__PURE__ */ (0, $.jsx)(An, {
				item: t,
				toast: e
			})
		}
	];
	return /* @__PURE__ */ (0, $.jsx)("section", {
		id: "orphan-records",
		"aria-labelledby": "orphan-records-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: r.isError ? /* @__PURE__ */ (0, $.jsxs)(_, {
			layout: "stack",
			labelledBy: "orphan-records-title",
			children: [/* @__PURE__ */ (0, $.jsx)(v, {
				id: "orphan-records-title",
				children: X("cleanup:tools.orphanRecords")
			}), /* @__PURE__ */ (0, $.jsx)(R, {
				titleKey: "cleanup:orphans.loadFailed",
				query: r
			})]
		}) : /* @__PURE__ */ (0, $.jsx)(m, {
			preferenceId: "orphan-records",
			label: X("cleanup:orphans.tableLabel"),
			items: i,
			columns: c,
			contextOperations: o,
			title: X("cleanup:tools.orphanRecords"),
			titleId: "orphan-records-title",
			unit: X("cleanup:orphans.unit"),
			description: oe,
			rowId: (e) => String(e.id),
			rowLabel: (e) => e.name,
			searchText: (e) => [
				e.name,
				e.code,
				...e.candidates.map((e) => e.name)
			].join(" "),
			selected: t,
			onSelected: n,
			actions: (e) => [{
				items: e,
				host: a,
				action: s(e.length),
				done: () => {
					n([]), Dn();
				}
			}]
		})
	});
}
// src/react/data-cleanup/performer-delete-card.tsx
function Nn({ person: e }) {
	let t = Ke("performer", e.k, e.entity_id);
	return /* @__PURE__ */ (0, $.jsxs)("a", {
		href: Je("performer", e.k, e.entity_id),
		title: t,
		className: "flex min-w-0 items-center gap-3 text-text-primary",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			"aria-hidden": !0,
			className: Ue("relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium", T),
			dangerouslySetInnerHTML: { __html: `<span>${Ye(mt(t))}</span>` + qe({
				kind: "performer",
				id: e.entity_id,
				hasImage: e.has_image,
				version: e.image_version,
				focus: e.avatar_focus,
				thumb: !0
			}) }
		}), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "min-w-0 wrap-anywhere",
			children: t
		})]
	});
}
function Pn(e, t, n) {
	let r = (e) => e.slice(0, 5).join(X("cleanup:shared.listSeparator")), i = e.length > 5 ? X("cleanup:performerDelete.moreNames", {
		names: r(e),
		total: e.length
	}) : r(e), a = t.length > 5 ? X("cleanup:performerDelete.moreExamples", {
		examples: r(t),
		total: t.length
	}) : r(t);
	return [
		X("cleanup:performerDelete.bodyScope", {
			names: i,
			count: n.total,
			size: K(n.bytes)
		}),
		X("cleanup:performerDelete.bodyWarning"),
		...n.shared ? [X("cleanup:performerDelete.sharedFiles", { count: n.shared })] : [],
		X("cleanup:performerDelete.bodyExamples", { examples: a })
	].join(X("cleanup:shared.sentenceGap"));
}
function Fn({ toast: e }) {
	Xt();
	let n = Z({
		queryKey: se,
		queryFn: ({ signal: e }) => Xe(e)
	}), [r, a] = (0, Q.useState)([]), [o, s] = (0, Q.useState)(""), [c, l] = (0, Q.useState)(null), [u, f] = (0, Q.useState)(""), p = {
		receipt: e,
		failure: (e) => f(G(e))
	}, g = (0, Q.useMemo)(() => [
		{
			id: "name",
			label: X("cleanup:shared.actress"),
			width: 280,
			min: 160,
			value: (e) => e.k,
			filter: {
				values: (e) => e.k,
				option: (e, t) => ({
					label: Ke("performer", e, t?.entity_id),
					searchTerms: t?.aliases,
					leading: t && /* @__PURE__ */ (0, $.jsx)(d, { person: {
						...t,
						id: t.entity_id,
						name: e
					} })
				})
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)(Nn, { person: e })
		},
		{
			id: "works",
			label: X("cleanup:shared.videos"),
			width: 104,
			min: 80,
			value: (e) => e.n,
			filter: {
				range: "count",
				value: (e) => e.n
			},
			render: (e) => X("cleanup:performerDelete.videoCount", { count: e.n })
		},
		{
			id: "files",
			label: X("cleanup:shared.files"),
			width: 104,
			min: 80,
			value: (e) => e.file_count,
			filter: {
				range: "count",
				value: (e) => e.file_count
			},
			render: (e) => X("cleanup:performerDelete.fileCount", { count: e.file_count })
		},
		{
			id: "bytes",
			label: X("cleanup:performerDelete.columnSize"),
			width: 136,
			min: 104,
			value: (e) => e.bytes,
			filter: {
				range: "size",
				value: (e) => e.bytes
			},
			render: (e) => K(e.bytes)
		}
	], []), y = o.toLocaleLowerCase(), b = (n.data?.items || []).filter((e) => !y || [
		e.k,
		Ke("performer", e.k, e.entity_id),
		...e.aliases
	].some((e) => e.toLocaleLowerCase().includes(y))), x = () => {
		let e = null, t = null;
		return {
			key: "performer-delete",
			label: X("cleanup:performerDelete.deleteSelected"),
			reversal: "irreversible",
			danger: !0,
			holdToConfirm: !0,
			confirm: async (t) => {
				f("");
				let n = await Ze(t.map((e) => e.entity_id));
				if (!n.total) throw Error(X("cleanup:performerDelete.nothingToDelete"));
				e = n;
				let r = n.performers.map((e) => Ke("performer", e.name, e.id)), i = [...new Set(n.items.map((e) => e.code || e.name || `#${e.id}`))];
				return {
					title: X("cleanup:performerDelete.confirmTitle"),
					confirmLabel: X("cleanup:performerDelete.confirm"),
					danger: !0,
					body: Pn(r, i, n)
				};
			},
			run: async () => {
				t = await Ge(e), l(t), await Promise.all([J.invalidateQueries({
					queryKey: se,
					exact: !0
				}), J.invalidateQueries({
					queryKey: we,
					exact: !0
				})]);
			},
			receipt: () => t ? X("cleanup:performerDelete.purged", { count: t.purged }) + (t.blocked.length ? X("cleanup:performerDelete.doneBlocked", { count: t.blocked.length }) : "") : ""
		};
	}, C = c ? [
		...c.blocked.map((e) => ({
			path: e.path,
			reason: zt(e.reason_code ?? "", e.reason, e.reason_params)
		})),
		...c.cleanup_pending,
		...c.cache_blocked.map((e) => ({
			path: e.name,
			reason: e.reason
		}))
	] : [];
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "batch-delete",
		className: "flex min-w-0 scroll-mt-20 flex-col gap-3",
		"aria-label": X("cleanup:tools.bulkDelete"),
		children: [
			n.isPending ? /* @__PURE__ */ (0, $.jsx)("div", { dangerouslySetInnerHTML: { __html: Be("batch-delete") } }) : n.isError ? /* @__PURE__ */ (0, $.jsxs)(_, {
				layout: "stack",
				labelledBy: "batch-delete-title",
				children: [/* @__PURE__ */ (0, $.jsx)(v, {
					id: "batch-delete-title",
					children: X("cleanup:tools.bulkDelete")
				}), /* @__PURE__ */ (0, $.jsx)(F, {
					tone: "error",
					title: X("cleanup:performerDelete.loadFailed"),
					action: /* @__PURE__ */ (0, $.jsx)(i, {
						variant: "secondary",
						size: "small",
						onClick: () => void n.refetch(),
						children: X("cleanup:shared.retry")
					}),
					children: G(n.error)
				})]
			}) : /* @__PURE__ */ (0, $.jsx)(m, {
				preferenceId: "performer-delete",
				label: X("cleanup:performerDelete.tableLabel"),
				title: X("cleanup:tools.bulkDelete"),
				titleId: "batch-delete-title",
				unit: X("cleanup:performerDelete.unit"),
				description: t,
				items: b,
				columns: g,
				rowId: (e) => String(e.entity_id),
				rowLabel: (e) => Ke("performer", e.k, e.entity_id),
				selected: r,
				onSelected: a,
				toolbarActions: /* @__PURE__ */ (0, $.jsx)(S, {
					label: X("cleanup:performerDelete.search"),
					value: o,
					onQuery: (e) => {
						s(e), a([]);
					}
				}),
				actions: (e, t) => [{
					action: x(),
					items: e,
					host: p,
					done: t,
					rowAction: {
						label: X("cleanup:performerDelete.deleteVideosForRow"),
						icon: h
					}
				}]
			}),
			u ? /* @__PURE__ */ (0, $.jsx)(F, {
				tone: "error",
				title: X("cleanup:performerDelete.planFailed"),
				children: u
			}) : null,
			c ? /* @__PURE__ */ (0, $.jsx)(F, {
				tone: C.length ? "warning" : "info",
				title: X("cleanup:performerDelete.purged", { count: c.purged }),
				extra: C.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					className: "flex flex-col gap-2 text-body-2-regular wrap-anywhere",
					children: C.slice(0, 5).map((e, t) => /* @__PURE__ */ (0, $.jsx)("p", { children: X("shell:format.withNote", {
						text: e.path,
						note: e.reason
					}) }, t))
				}) : null,
				children: C.length ? X("cleanup:performerDelete.partialFailure", {
					count: c.blocked.length,
					quarantined: c.cleanup_pending.length,
					cacheFiles: c.cache_blocked.length
				}) : X("cleanup:performerDelete.done")
			}) : null
		]
	});
}
// src/react/data-cleanup/resource-sync-card.tsx
var In = Y("git-compare"), Ln = Y("rotate-cw"), Rn = X("cleanup:resourceSync.cleanUpDead"), zn = "px-6 py-3", Bn = "inline-grid w-full grid-flow-col auto-cols-fr gap-4 max-plain-stat-pair:grid-flow-row max-plain-stat-pair:grid-cols-2 max-plain-stat-single:grid-cols-1", Vn = (e) => Number(e || 0).toLocaleString();
function Hn({ scan: e, partial: t = !1 }) {
	let n = e.cache ?? {
		files: 0,
		bytes: 0
	};
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
		className: Bn,
		children: (e.sources ?? []).map((e) => {
			let t = e.online ? "cleanup:resourceSync.online" : "cleanup:resourceSync.offline";
			return /* @__PURE__ */ (0, $.jsxs)(rn, {
				label: ge[e.location] || X("cleanup:resourceSync.storageFallback"),
				icon: () => /* @__PURE__ */ (0, $.jsx)(Se, { mark: ne[e.location] ?? "database" }),
				figure: e.online ? X("cleanup:resourceSync.missingCount", { count: Number(e.missing || 0) }) : "—",
				meta: e.online ? Bt(e) : X("cleanup:resourceSync.skipped", { summary: Bt(e) }),
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "absolute end-4 top-4",
					children: /* @__PURE__ */ (0, $.jsx)(on, {
						online: e.online,
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": t.replace(":", "."),
							children: X(t)
						})
					})
				}), e.online && e.unreadable > 0 && /* @__PURE__ */ (0, $.jsx)("div", {
					"data-snapshot-status": "",
					children: /* @__PURE__ */ (0, $.jsxs)(Ce, {
						tone: "warning",
						children: [
							Vn(e.unreadable),
							" ",
							X("cleanup:resourceSync.unreadableDirs")
						]
					})
				})]
			}, e.location);
		})
	}), !t && /* @__PURE__ */ (0, $.jsxs)("div", {
		className: Bn,
		children: [
			/* @__PURE__ */ (0, $.jsx)(rn, {
				icon: j,
				accent: 0,
				label: X("cleanup:resourceSync.toPurge"),
				figure: X("cleanup:resourceSync.purgeCount", { count: Number(At(e) || 0) }),
				meta: X("cleanup:resourceSync.purgeHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(rn, {
				icon: De,
				accent: 1,
				label: X("cleanup:resourceSync.toVanish"),
				figure: X("cleanup:resourceSync.vanishCount", { count: Number(e.vanish || 0) }),
				meta: X("cleanup:resourceSync.vanishHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(rn, {
				icon: _t,
				accent: 2,
				label: X("cleanup:resourceSync.emptyDirs"),
				figure: X("cleanup:resourceSync.emptyDirCount", { count: Number(e.empty || 0) }),
				meta: X("cleanup:resourceSync.emptyDirsHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(rn, {
				icon: Oe,
				accent: 3,
				label: X("cleanup:resourceSync.cache"),
				figure: X("cleanup:resourceSync.cacheCount", { count: Number(n.files || 0) }),
				meta: n.files ? K(n.bytes) : ""
			})
		]
	})] });
}
function Un({ toast: t, writeAccess: n }) {
	let r = Yt({
		queryKey: z,
		queryFn: ({ signal: e }) => ut(e),
		start: Gt,
		onFinish: (e) => {
			if (J.invalidateQueries({
				queryKey: we,
				exact: !0
			}), J.invalidateQueries({
				queryKey: he,
				exact: !0
			}), e.status !== "complete") return;
			let { done: n, left: r } = Me(e);
			r ? t(X("cleanup:resourceSync.applyLeftovers", {
				done: Vn(n),
				count: Number(r || 0)
			}), { warning: !0 }) : t(X("cleanup:resourceSync.cleaned"));
		}
	}), o = Yt({
		queryKey: he,
		queryFn: ({ signal: e }) => dt(e),
		start: Kt,
		onStarted: () => r.dismiss()
	}), s = o.start.isPending ? void 0 : o.job, c = o.running || o.start.isPending, l = r.running || r.start.isPending, u = !!o.job && !!r.job, d = u && n?.readOnly === !1, f = s?.status === "complete" || s?.status === "failed", p = X(c ? "cleanup:resourceSync.scanning" : f ? "cleanup:resourceSync.scanAgain" : "cleanup:resourceSync.checkFiles"), m = (e) => void He({
		holdToConfirm: !0,
		title: Rn,
		body: je(e),
		confirmLabel: Rn,
		danger: !0,
		onConfirm: () => r.start.mutateAsync(e.scan_id || "")
	}), h = o.start.isPending || o.start.isError ? null : r.outcome, g = (e) => {
		let t = Me(e).left > 0;
		return /* @__PURE__ */ (0, $.jsx)(F, {
			tone: t ? "warning" : "success",
			title: X(t ? "cleanup:shared.partiallyCompleted" : "cleanup:resourceSync.cleanupResult"),
			children: Pe(e, K)
		});
	}, y = null, b = null;
	if (h?.status === "failed") b = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:resourceSync.cleanupIncomplete"),
		action: /* @__PURE__ */ (0, $.jsx)(a, {
			href: "/tasks",
			size: "small",
			variant: "secondary",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "shell.routeTitle.tasks",
				children: X("shell:routeTitle.tasks")
			})
		}),
		children: q(h, "error") || X("cleanup:shared.checkTaskLogFiles")
	});
	else if (h) b = g(h);
	else if (r.running) y = /* @__PURE__ */ (0, $.jsx)(H, {
		embedded: !0,
		kind: U("resource-apply"),
		label: q(r.job) || X("cleanup:resourceSync.applying")
	});
	else if (o.start.isError) b = /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:resourceSync.scanFailed"),
		children: G(o.start.error)
	});
	else if (o.query.isError && s) b = /* @__PURE__ */ (0, $.jsx)(R, {
		titleKey: "cleanup:resourceSync.scanStatusUnavailable",
		query: o.query,
		className: zn
	});
	else if (s?.status === "running") {
		let t = Rt(s);
		y = /* @__PURE__ */ (0, $.jsx)(H, {
			embedded: !0,
			kind: U("resource-scan"),
			label: t,
			labelContent: s.total_sources ? /* @__PURE__ */ (0, $.jsx)(e, { value: t }) : t,
			value: s.completed_sources,
			total: s.total_sources
		}), s.sources?.length && (b = /* @__PURE__ */ (0, $.jsx)(Hn, {
			scan: s,
			partial: !0
		}));
	} else if (s?.status === "failed") b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [s.sources?.length ? /* @__PURE__ */ (0, $.jsx)(Hn, {
		scan: s,
		partial: !0
	}) : null, /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:resourceSync.scanFailed"),
		children: q(s, "error") || X("cleanup:resourceSync.backgroundScanFailed")
	})] });
	else if (s?.status === "complete" && s.applied) b = r.job?.status === "complete" ? g(r.job) : /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "neutral",
		title: X("cleanup:resourceSync.cleanupResult"),
		children: X("cleanup:resourceSync.alreadyCleaned")
	});
	else if (s?.status === "complete") {
		let e = ht(s);
		b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Hn, { scan: s }), e ? /* @__PURE__ */ (0, $.jsx)(F, {
			tone: "neutral",
			title: X("cleanup:resourceSync.toClean"),
			action: /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "secondary",
				disabled: !d,
				...W(l),
				onClick: () => {
					d && m(s);
				},
				children: l ? X("cleanup:resourceSync.applyingButton") : Rn
			}),
			children: Ne(s)
		}) : /* @__PURE__ */ (0, $.jsx)("p", {
			className: "mr-auto text-body-regular text-notification-success-foreground",
			children: X("cleanup:resourceSync.nothingToClean")
		})] });
	}
	return r.start.isError && !h && (b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [b, /* @__PURE__ */ (0, $.jsx)(F, {
		tone: "error",
		title: X("cleanup:resourceSync.cleanupFailed"),
		children: G(r.start.error)
	})] })), /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "resource-sync",
		"aria-labelledby": "resource-sync-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: [
			n?.readOnly ? /* @__PURE__ */ (0, $.jsx)(F, {
				tone: "warning",
				action: n.writerUrl ? /* @__PURE__ */ (0, $.jsx)(a, {
					variant: "secondary",
					size: "small",
					href: n.writerUrl,
					children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": "cleanup.resourceSync.goToPrimary",
						children: X("cleanup:resourceSync.goToPrimary")
					})
				}) : void 0,
				children: n.readOnlyMessage
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(_, {
				layout: "split",
				labelledBy: "resource-sync-title",
				footer: /* @__PURE__ */ (0, $.jsx)(i, {
					"data-resource-scan": !0,
					leadingIcon: f && !c ? Ln : In,
					disabled: !u,
					...W(c),
					onClick: () => {
						u && !c && o.start.mutate();
					},
					children: p
				}),
				children: [
					/* @__PURE__ */ (0, $.jsx)(v, {
						id: "resource-sync-title",
						gap: "small",
						children: X("cleanup:tools.resourceSync")
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "max-w-190 text-body-2-regular leading-5 text-text-secondary",
						children: B
					}),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						"aria-live": "polite",
						className: "mt-4 flex flex-col gap-2 empty:hidden",
						children: [o.query.isPending || r.query.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
							role: "status",
							"aria-label": X("cleanup:resourceSync.statusLoading"),
							"data-skeleton": "",
							className: "skeleton-sheen h-6 rounded-md"
						}) : null, y]
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-4 empty:hidden",
				children: [
					!o.job && o.query.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
						titleKey: "cleanup:resourceSync.scanStatusUnavailable",
						query: o.query,
						className: zn
					}) : null,
					r.query.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
						titleKey: "cleanup:resourceSync.applyStatusUnavailable",
						query: r.query,
						className: zn
					}) : null,
					b
				]
			})
		]
	});
}
// src/react/data-cleanup/data-cleanup-tool-page.tsx
function Wn({ toast: e, writeAccess: t }) {
	let n = Z({
		queryKey: P,
		queryFn: ({ signal: e }) => it(e)
	});
	return n.isError ? /* @__PURE__ */ (0, $.jsx)(R, {
		titleKey: "cleanup:resourceSync.storageLoadFailed",
		query: n
	}) : n.isPending ? /* @__PURE__ */ (0, $.jsx)("p", {
		role: "status",
		children: X("cleanup:resourceSync.storageLoading")
	}) : gt(n.data) ? /* @__PURE__ */ (0, $.jsx)(Un, {
		toast: e,
		writeAccess: t
	}) : /* @__PURE__ */ (0, $.jsxs)(_, {
		layout: "stack",
		label: X("cleanup:tools.resourceSync"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(v, { children: X("cleanup:tools.resourceSync") }),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-regular text-text-secondary",
				children: X("cleanup:resourceSync.noDirectories")
			}),
			/* @__PURE__ */ (0, $.jsx)("a", {
				href: "/settings/library",
				className: "text-body-medium text-accent-600 underline",
				children: X("cleanup:resourceSync.setUpLibrary")
			})
		]
	});
}
function Gn({ tool: e, toast: t, failure: n, writeAccess: r }) {
	let i = (e) => t(e), a;
	switch (e) {
		case "organize":
			a = /* @__PURE__ */ (0, $.jsx)(wn, {
				toast: i,
				failure: n
			});
			break;
		case "resource-sync":
			a = /* @__PURE__ */ (0, $.jsx)(Wn, {
				toast: t,
				writeAccess: r
			});
			break;
		case "orphan-records":
			a = /* @__PURE__ */ (0, $.jsx)(Mn, { toast: i });
			break;
		case "media-repair":
			a = /* @__PURE__ */ (0, $.jsx)(dn, { toast: i });
			break;
		case "links":
			a = /* @__PURE__ */ (0, $.jsx)(yn, {});
			break;
		case "batch-delete": a = /* @__PURE__ */ (0, $.jsx)(Fn, { toast: i });
	}
	return /* @__PURE__ */ (0, $.jsx)(tn, { children: a });
}
// src/react/data-cleanup/data-cleanup-page.tsx
function Kn(e, t) {
	return e.data === void 0 ? e.isError ? {
		figure: X("cleanup:overview.loadFailed"),
		state: "error"
	} : {
		figure: X("cleanup:overview.loading"),
		state: "loading"
	} : t(e.data);
}
function qn({ section: e, label: t, icon: n, value: r, open: i }) {
	return /* @__PURE__ */ (0, $.jsx)("button", {
		type: "button",
		className: Et({ interactive: !0 }),
		"data-cleanup-go": e,
		"data-entry-state": r.state,
		"aria-busy": r.state === "loading" || void 0,
		onClick: () => i(e),
		children: /* @__PURE__ */ (0, $.jsx)(le, {
			label: t,
			icon: n,
			figure: r.figure,
			meta: r.meta
		})
	});
}
function Jn({ tool: e, navigate: t }) {
	let n = Y(e.icon);
	return /* @__PURE__ */ (0, $.jsx)(cn, {
		label: e.title,
		icon: n,
		summary: e.description,
		attributes: { "data-cleanup-tool": e.key },
		onOpen: () => t(e.path + location.search)
	});
}
var Yn = Y("square-check-big"), Xn = Y("sparkles"), Zn = Y("file-stack"), Qn = Y("file-archive"), $n = Y("trash"), er = () => {
	for (let e of [
		V,
		de,
		p,
		w
	]) J.invalidateQueries({
		queryKey: e,
		exact: !0
	});
};
function tr({ toast: e, open: t, navigate: n }) {
	let r = Z({
		queryKey: V,
		queryFn: ({ signal: e }) => ft(e)
	}), i = Z({
		queryKey: de,
		queryFn: ({ signal: e }) => ct(e)
	}), a = Z({
		queryKey: p,
		queryFn: ({ signal: e }) => Qe(e)
	}), o = Z({
		queryKey: w,
		queryFn: ({ signal: e }) => $e(e)
	}), u = Z({
		queryKey: we,
		queryFn: ({ signal: e }) => pt(e)
	});
	return (0, Q.useEffect)(() => {
		let e = c[location.hash];
		e && wt.replace(e + location.search);
	}, []), /* @__PURE__ */ (0, $.jsxs)(tn, { children: [
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-pending",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(_e, {
				id: "cleanup-pending",
				children: X("cleanup:overview.needsAttention")
			}), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: ce,
				children: [
					/* @__PURE__ */ (0, $.jsx)(qn, {
						section: "review",
						label: X("cleanup:overview.review"),
						icon: Yn,
						open: t,
						value: Kn(r, It)
					}),
					/* @__PURE__ */ (0, $.jsx)(qn, {
						section: "duplicates",
						label: X("cleanup:overview.duplicates"),
						icon: Zn,
						open: t,
						value: Kn(a, (e) => Number(e.total || 0) ? {
							figure: X("cleanup:overview.duplicateGroups", {
								count: Number(e.total),
								files: Number(e.files || 0).toLocaleString()
							}),
							meta: X("cleanup:overview.reclaimable", { size: K(e.reclaimable || 0) })
						} : { figure: X("cleanup:overview.noDuplicates") })
					}),
					/* @__PURE__ */ (0, $.jsx)(qn, {
						section: "ads",
						label: X("cleanup:overview.junkFiles"),
						icon: Qn,
						open: t,
						value: Kn(o, (e) => ({
							figure: X("cleanup:overview.junkUndecided", { count: Number(e.pending_total || 0) }),
							meta: vt(e)
						}))
					}),
					/* @__PURE__ */ (0, $.jsx)(qn, {
						section: "quality",
						label: X("cleanup:overview.hdUpgrades"),
						icon: Xn,
						open: t,
						value: Kn(i, (e) => ({ figure: X("cleanup:overview.upgradesPending", { count: Number(e.total || 0) }) }))
					}),
					/* @__PURE__ */ (0, $.jsx)(qn, {
						section: "trash",
						label: X("cleanup:overview.trash"),
						icon: $n,
						open: t,
						value: Kn(u, (e) => ({
							figure: X("cleanup:overview.trashCount", { count: Number(e.total || 0) }),
							meta: e.total ? X("cleanup:overview.trashSize", { size: K(e.bytes || 0) }) : X("cleanup:overview.trashEmptyHint")
						}))
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, $.jsx)("div", {
			id: "libraryProcessing",
			className: "scroll-mt-20",
			children: /* @__PURE__ */ (0, $.jsx)(A, {
				toast: (t) => e(t),
				onComplete: er
			})
		}),
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-maintenance",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(_e, {
				id: "cleanup-maintenance",
				children: X("cleanup:overview.maintenanceSection")
			}), /* @__PURE__ */ (0, $.jsx)("div", {
				className: s,
				children: l.filter((e) => e.key !== "batch-delete").map((e) => /* @__PURE__ */ (0, $.jsx)(Jn, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		}),
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-deletion",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(_e, {
				id: "cleanup-deletion",
				children: X("cleanup:overview.deletionSection")
			}), /* @__PURE__ */ (0, $.jsx)("div", {
				className: s,
				children: l.filter((e) => e.key === "batch-delete").map((e) => /* @__PURE__ */ (0, $.jsx)(Jn, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		})
	] });
}
export { tr as DataCleanupPage, Gn as DataCleanupToolPage };

//# debugId=abdb8a7f-aab7-4f4e-a2a1-786202d71fa5