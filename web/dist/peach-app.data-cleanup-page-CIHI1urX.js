(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "83ae791d-9d87-482b-bd08-ae1dfdf7cf6e", e._sentryDebugIdIdentifier = "sentry-dbid-83ae791d-9d87-482b-bd08-ae1dfdf7cf6e");
	} catch {}
})();
import { AnimatedNumber as e, BATCH_DELETE_TEXT as t, BC as n, BoardTabs as r, Button as i, ButtonLink as a, CLEANUP_ENTRY as o, CLEANUP_ENTRY_GRID as s, CLEANUP_HASH_REDIRECTS as c, CLEANUP_TOOLS as l, Chip as u, ColumnFilterAvatar as d, DIRECTORY_TEMPLATE_ERROR as f, DUPLICATES_KEY as p, DataTable as m, DeleteIcon as h, EmptyState as g, Fieldset as _, FieldsetTitle as v, IDLE_REPAIR as y, IconButton as b, ImageWithFallback as x, IndexSearch as S, Input as C, JUNK_KEY as w, LEGACY_AVATAR_IMG as T, LINKS_KEY as ee, LINK_CHECK_KEY as E, LINK_KINDS as D, LINK_PRUNE_KEY as te, LOC as O, LibraryLabel as k, LibraryProcessingCard as A, M6 as ne, MEDIA_REPAIR_KEY as j, MEDIA_REPAIR_URL as M, MEDIA_SOURCES_KEY as N, MEDIA_SOURCE_ICONS as re, Note as P, ORGANIZE_KEY as F, ORGANIZE_PARAMETER_HINT as ie, ORGANIZE_SCOPE_HINT as ae, ORGANIZE_TEXT as I, ORPHAN_RECORDS_KEY as L, ORPHAN_RECORDS_TEXT as R, PERFORMER_DELETE_KEY as oe, PLAIN_STAT_STRIP as z, PlainStat as se, Progress as ce, QUALITY_GOALS_KEY as B, QueryErrorNote as V, RECORD_LABELS as le, REPAIR_CARD_TEXT as ue, REPAIR_LIBRARIES_KEY as de, RESOURCE_APPLY_KEY as H, RESOURCE_SCAN_KEY as fe, RESOURCE_SYNC_TEXT as U, REVIEW_COUNTS_KEY as W, SOURCE_LABELS as pe, SectionHeading as me, Select as he, SelectItem as ge, SiteMark as _e, SourceLabel as ve, SourceMark as ye, StatusLabel as be, TRASH_KEY as xe, TabCount as Se, TaskProgress as Ce, Wt as we, Yt as Te, _8 as Ee, __toESM as De, activityKind as Oe, apiSend as ke, applyConfirmText as Ae, applyLeftovers as je, applyPlanText as Me, applyText as Ne, attachOrphan as Pe, baseName as Fe, busyProps as G, candidateText as Ie, cardClass as Le, checkLine as Re, cleanupToolSkeletonHtml as ze, codedText as Be, confirmModal as Ve, cx as He, dZ as Ue, deletePerformerVideos as We, entityDisplayName as Ge, entityFaceImg as Ke, entityPath as qe, errorMessage as K, esc as Je, fetchDeletePerformers as Ye, fetchDeletePlan as Xe, fetchDuplicates as Ze, fetchJunkSummary as Qe, fetchLinkCheck as $e, fetchLinkPrune as et, fetchLinkStats as tt, fetchMediaRepair as nt, fetchMediaSources as rt, fetchOrganize as it, fetchOrganizeExample as at, fetchOrphanRecords as ot, fetchQualityGoals as st, fetchRepairLibraries as ct, fetchResourceApply as lt, fetchResourceScan as ut, fetchReviewCounts as dt, fetchTrashSummary as ft, firstGrapheme as pt, fmtSize as mt, hasChanges as ht, hasResourceRoots as gt, hs as _t, jobText as q, junkBreakdown as vt, ks as yt, linkLabel as bt, m7 as xt, missingToolText as St, organizeOutcome as Ct, peachHistory$1 as wt, pickOrganizeFolder as Tt, plainStatClass as Et, planSummary as Dt, previewOrganize as Ot, pruneText as kt, purgeCount as At, purgeOrphan as jt, queryClient as J, recordsText as Mt, rememberTemplates as Nt, require_jsx_runtime as Pt, require_react as Ft, reviewSummary as It, runBulkAction as Lt, scanLine as Rt, serverLabel as zt, sourceMeta as Bt, spriteGlyph as Y, stageText as Vt, startLinkCheck as Ht, startLinkPrune as Ut, startOrganize as Wt, startResourceApply as Gt, startResourceScan as Kt, statusLine as qt, t as X, useAction as Jt, useBackgroundJob as Yt, useEntityNames as Xt, useMutation as Zt, useOrderedLibraries as Qt, useQuery as Z, withOrganizeJob as $t, writeClipboardText as en, xm as tn } from "./peach-app.js";
import { Page as nn } from "./peach-app.page-QAncjzM1.js";
import { ErrorExcerpt as rn } from "./peach-app.error-excerpt-Ugft6I5o.js";
import { SnapshotStat as an } from "./peach-app.snapshot-stat-BAMk35Rf.js";
import { FolderSearchIcon as on } from "./peach-app.folder-rows-DnYZvEtf.js";
import { ConnectionStatus as sn } from "./peach-app.connection-status-C8hVIgjG.js";
// src/react/data-cleanup/cleanup-entry-card.tsx
var Q = /* @__PURE__ */ De(Ft(), 1), $ = Pt(), cn = Y("chevron-right");
function ln({ label: e, icon: t, summary: n, detail: r, state: i, attributes: a, onOpen: s }) {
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
						className: He(o.summary, i === "error" && "text-text-error-primary"),
						children: n
					}),
					r ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: o.detail,
						children: r
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(cn, {
				"aria-hidden": !0,
				className: o.arrow
			})
		]
	});
}
// src/react/media-repair/media-repair-card.tsx
var un = (e) => re[e] || e, dn = (e) => J.setQueryData(j, e);
function fn({ toast: e = () => {} }) {
	let t = Yt({
		queryKey: j,
		queryFn: ({ signal: e }) => nt(e),
		start: (e) => ke(M, {
			library: e,
			restart: !0
		}),
		onFinish: (t) => {
			t.status === "complete" && !t.failed && !t.missing_tool && e(t.repaired ? X("cleanup:mediaRepair.repaired", { count: t.repaired }) : X("cleanup:mediaRepair.nothingToRepair"));
		}
	}), n = Z({
		queryKey: de,
		queryFn: ({ signal: e }) => ct(e)
	}), [r, a] = (0, Q.useState)(""), o = Jt(), s = t.job ?? y, c = Qt(n.data ?? [], (e) => e.id), l = s.status === "running", u = c.find((e) => e.id === (l ? s.library : r)) ?? c.find((e) => e.id === s.library) ?? c[0], d = () => {
		u && Ve({
			title: X("cleanup:mediaRepair.confirmTitle", { name: u.name }),
			body: [X("cleanup:mediaRepair.body"), ...u.metered ? [X("cleanup:mediaRepair.meteredWarning")] : []].join(X("cleanup:shared.sentenceGap")),
			confirmLabel: X("cleanup:mediaRepair.confirm"),
			onConfirm: async () => {
				await t.start.mutateAsync(u.id);
			}
		});
	}, f = () => void o.run("stop", (e) => ke(M, { stop: !0 }, "POST", e), dn), p = t.outcome, m = qt(l ? s : p ?? y), h = o.error || q(p, "error") || (t.query.error ? X("cleanup:mediaRepair.statusUnavailable") : "");
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, $.jsx)(_, {
			layout: "split",
			label: X("cleanup:tools.mediaRepair"),
			footer: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(he, {
				"aria-label": X("cleanup:mediaRepair.library"),
				prefix: X("cleanup:mediaRepair.library"),
				className: "w-48",
				selectedKey: u?.id ?? null,
				isDisabled: l || !c.length,
				"aria-busy": n.isPending || void 0,
				onSelectionChange: (e) => {
					e !== null && a(String(e));
				},
				children: c.map((e) => /* @__PURE__ */ (0, $.jsx)(ge, {
					id: e.id,
					textValue: e.name,
					children: /* @__PURE__ */ (0, $.jsx)(k, { library: {
						id: e.id,
						name: e.name,
						icon: un(e.icon)
					} })
				}, e.id))
			}), l ? /* @__PURE__ */ (0, $.jsx)(i, {
				onClick: f,
				...G(o.busy === "stop"),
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
						children: ue
					}),
					l && s.total ? /* @__PURE__ */ (0, $.jsx)(ce, {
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
				p?.status === "complete" && p.missing_tool ? /* @__PURE__ */ (0, $.jsx)(P, {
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
				n.isError ? /* @__PURE__ */ (0, $.jsx)(V, {
					titleKey: "cleanup:mediaRepair.librariesUnavailable",
					query: n
				}) : null,
				h ? /* @__PURE__ */ (0, $.jsx)(P, {
					tone: "error",
					children: h
				}) : null
			]
		})]
	});
}
// src/react/data-cleanup/link-check-icon.tsx
function pn({ className: e }) {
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
var mn = Y("rotate-cw"), hn = X("cleanup:links.goneHint"), gn = X("cleanup:links.unclearHint"), _n = X("cleanup:links.pruneHint"), vn = (e) => Number(e || 0).toLocaleString();
function yn({ title: e, items: t, hint: r, picked: i, onPick: a, actions: o, controls: s, retry: c, retrying: l, footer: u, confirmed: f = !1 }) {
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
				href: e.entity_id && e.entity_kind ? qe(e.entity_kind, e.entity, e.entity_id) : void 0,
				"data-link-identity": "",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					"data-link-avatar": "",
					className: `relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-primary ${T}`,
					"aria-hidden": !0,
					dangerouslySetInnerHTML: { __html: `<span>${Je(pt(e.entity))}</span>` + Ke({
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
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(_e, { linkId: t.id }) })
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
				children: [/^(?:HTTP\s+)?[1-5]\d{2}$/.test(e.note.trim()) ? /* @__PURE__ */ (0, $.jsx)(be, {
					tone: f || /^(?:HTTP\s+)?5\d{2}$/.test(e.note.trim()) ? "error" : "warning",
					"data-link-code": "",
					children: e.note.trim()
				}) : /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col items-start gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)(be, {
						tone: f ? "error" : "warning",
						children: X(f ? "cleanup:links.dead" : "cleanup:links.inconclusive")
					}), /* @__PURE__ */ (0, $.jsx)(rn, {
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
				option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, $.jsx)(_e, { linkId: t.id }) })
			},
			render: (e) => /* @__PURE__ */ (0, $.jsxs)("a", {
				href: e.url,
				target: "_blank",
				rel: "noopener noreferrer",
				title: e.url,
				"data-link-address": "",
				className: "flex min-w-0 items-center gap-1 text-text-secondary hover:text-text-primary",
				children: [
					/* @__PURE__ */ (0, $.jsx)(_e, { linkId: e.id }),
					/* @__PURE__ */ (0, $.jsx)("span", {
						"data-middle-truncate": !0,
						"data-external-link-label": "",
						className: "min-w-0 truncate",
						children: e.url
					}),
					/* @__PURE__ */ (0, $.jsx)(we, {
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
				run: () => en(e.url)
			}, ...c ? [{
				id: "retry",
				label: X("manage:shared.retryNow"),
				icon: Ue,
				disabled: l,
				run: () => c(e.id)
			}] : []],
			actions: (e) => o?.(e) ?? [],
			controls: () => s
		})
	});
}
function bn() {
	let t = Z({
		queryKey: ee,
		queryFn: ({ signal: e }) => tt(e)
	}), [n, o] = (0, Q.useState)(null), [s, c] = (0, Q.useState)([]), [l, d] = (0, Q.useState)([]), f = Yt({
		queryKey: te,
		queryFn: ({ signal: e }) => et(e),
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
		queryFn: ({ signal: e }) => $e(e),
		start: Ht,
		onStarted: () => {
			f.dismiss(), c([]), d([]);
		}
	}), m = p.job, _ = m?.check_id ?? "";
	(0, Q.useEffect)(() => {
		c([]), d([]), o(null);
	}, [_]);
	let v = p.running || p.start.isPending, y = f.running || f.start.isPending, b = f.running ? f.job : void 0, x = !!p.job && !!f.job, S = m?.status === "complete", C = m?.gone ?? [], w = m?.unclear ?? [], T = n ?? (C.length ? "gone" : "unclear"), O = S ? w : [], k = O.filter((e) => s.includes(e.id)).map((e) => e.id), A = t.data, ne = (A?.top_hosts ?? []).slice(0, 3), j = (e) => {
		!x || v || y || e && !e.length || p.start.mutate(e ? {
			retry: e,
			checkId: _
		} : {});
	}, M = (e, t = !1) => ({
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
	}), N = { receipt: () => {} }, re = () => {
		x && !v && !y && C.length && Lt(M(X("cleanup:links.deleteDead"), !0), C, N);
	}, F = y || f.start.isError ? null : f.outcome, ie = p.start.error ?? f.start.error, ae = null, I = null;
	if (F?.status === "failed") I = /* @__PURE__ */ (0, $.jsx)(P, {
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
		children: q(F, "error") || X("cleanup:links.checkTaskLog")
	});
	else if (F && !C.length && !w.length) I = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "success",
		title: X("cleanup:links.pruneDone"),
		children: kt(F)
	});
	else if (ie) I = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:links.checkFailed"),
		children: K(ie)
	});
	else if (p.query.isError) I = /* @__PURE__ */ (0, $.jsx)(V, {
		titleKey: "cleanup:links.checkStatusFailed",
		query: p.query
	});
	else if (m?.status === "failed") I = /* @__PURE__ */ (0, $.jsx)(P, {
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
		let t = Re(m);
		ae = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [m.status === "running" ? /* @__PURE__ */ (0, $.jsx)(Ce, {
			embedded: !0,
			kind: Oe("link-check"),
			label: t,
			labelContent: m.total ? /* @__PURE__ */ (0, $.jsx)(e, { value: t }) : t,
			value: Math.min(m.checked || 0, m.total || 0),
			total: m.total
		}) : null, y ? /* @__PURE__ */ (0, $.jsx)(Ce, {
			embedded: !0,
			kind: Oe("link-prune"),
			label: q(b) || X("cleanup:links.pruning"),
			value: b?.checked,
			total: b?.total
		}) : null] });
		let n = X("cleanup:links.retrySelected", { count: k.length });
		I = S || C.length || w.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-3",
			children: [F?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(P, {
				tone: "success",
				title: X("cleanup:links.pruneDone"),
				children: kt(F)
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
						badge: /* @__PURE__ */ (0, $.jsx)(Se, { value: C.length })
					}, {
						value: "unclear",
						label: X("cleanup:links.unreached"),
						badge: /* @__PURE__ */ (0, $.jsx)(Se, { value: w.length })
					}]
				}),
				/* @__PURE__ */ (0, $.jsx)("div", {
					role: "tabpanel",
					id: "link-results-panel-gone",
					"aria-labelledby": "link-results-tab-gone",
					hidden: T !== "gone",
					children: T === "gone" && (C.length ? /* @__PURE__ */ (0, $.jsx)(yn, {
						title: X("cleanup:links.dead"),
						items: C,
						hint: hn,
						picked: l,
						onPick: d,
						confirmed: !0,
						footer: S && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
							className: "mr-auto min-w-0 text-caption-1-regular text-text-secondary",
							children: _n
						}), /* @__PURE__ */ (0, $.jsx)(i, {
							variant: "secondary",
							disabled: !x || v,
							...G(y),
							onClick: re,
							children: X("cleanup:links.deleteDeadCount", { count: C.length })
						})] }),
						actions: (e) => [{
							action: M(X("cleanup:links.deleteSelected", { count: e.length })),
							items: e,
							host: N,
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
					children: T === "unclear" && (w.length ? /* @__PURE__ */ (0, $.jsx)(yn, {
						title: X("cleanup:links.unreached"),
						items: w,
						hint: gn,
						picked: s,
						onPick: c,
						retry: S ? (e) => j([e]) : void 0,
						retrying: !x || v || y,
						footer: O.length > 0 && /* @__PURE__ */ (0, $.jsx)(i, {
							variant: "primary",
							leadingIcon: mn,
							disabled: !x || y,
							...G(v),
							onClick: () => j(O.map((e) => e.id)),
							children: X("cleanup:links.retryAll", { count: O.length })
						}),
						controls: O.length > 0 && /* @__PURE__ */ (0, $.jsx)(i, {
							variant: "secondary",
							leadingIcon: mn,
							disabled: !x || y || !k.length,
							...G(v),
							onClick: () => j(k),
							children: n
						})
					}) : /* @__PURE__ */ (0, $.jsx)(g, {
						size: "compact",
						icon: xt,
						title: X("cleanup:links.noRetry"),
						children: null
					}))
				})
			] }) : S && !F ? /* @__PURE__ */ (0, $.jsx)(g, {
				size: "compact",
				icon: m.total ? xt : tn,
				title: m.total ? X("cleanup:links.checkClear") : X("cleanup:links.nothingChecked"),
				children: m.total ? Re(m) : null
			}) : null]
		}) : null;
	}
	return !I && m?.status === "idle" && A && (I = /* @__PURE__ */ (0, $.jsx)(g, {
		size: "compact",
		icon: tn,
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
					leadingIcon: pn,
					disabled: !x || y || A?.total === 0,
					...G(v),
					onClick: () => j(),
					children: X(v ? "cleanup:links.checking" : S ? "cleanup:links.checkAgain" : "cleanup:links.checkLinks")
				})]
			}),
			f.query.isError && /* @__PURE__ */ (0, $.jsx)(V, {
				titleKey: "cleanup:links.pruneStatusFailed",
				query: f.query
			}),
			t.isError ? /* @__PURE__ */ (0, $.jsx)(V, {
				titleKey: "cleanup:links.statsLoadFailed",
				query: t
			}) : A && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-3 md:flex-row",
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "min-w-0 md:w-1/4 md:min-w-46 md:shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(an, {
						icon: tn,
						label: X("cleanup:links.totalLinks"),
						figure: vn(A.total),
						meta: X("cleanup:links.entitySpread", { count: A.entities })
					})
				}), (Object.keys(A.by_kind).length > 0 || ne.length > 0) && /* @__PURE__ */ (0, $.jsxs)("div", {
					className: Le({ className: "flex min-w-0 flex-1 flex-col justify-center gap-3" }),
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
								children: vn(t)
							})]
						}, e))
					})] }), ne.length > 0 && /* @__PURE__ */ (0, $.jsxs)("section", { children: [/* @__PURE__ */ (0, $.jsx)("h3", {
						"data-copy-key": "cleanup.links.topSites",
						className: "mb-2 text-body-2-medium text-text-secondary",
						children: X("cleanup:links.topSites")
					}), /* @__PURE__ */ (0, $.jsx)("ul", {
						className: "flex min-w-0 flex-wrap gap-x-5 gap-y-2",
						children: ne.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("li", {
							"data-top-host": "",
							className: "inline-flex min-w-0 max-w-full items-center gap-1.5",
							children: [/* @__PURE__ */ (0, $.jsxs)("a", {
								href: `https://${e}`,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-primary",
								children: [
									/* @__PURE__ */ (0, $.jsx)(_e, { linkId: A.top_host_link_ids?.[e] }),
									/* @__PURE__ */ (0, $.jsx)("span", {
										className: "min-w-0 wrap-anywhere",
										children: e
									}),
									/* @__PURE__ */ (0, $.jsx)(we, {
										"aria-hidden": !0,
										className: "size-(--icon-inline) shrink-0"
									})
								]
							}), /* @__PURE__ */ (0, $.jsx)(u, {
								variant: "caption",
								color: "neutral",
								children: /* @__PURE__ */ (0, $.jsx)("span", {
									className: "tabular-nums",
									children: vn(t)
								})
							})]
						}, e))
					})] })]
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-3 empty:hidden",
				children: ae
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: "min-w-0 empty:hidden",
				children: I
			})
		]
	});
}
// src/react/data-cleanup/organize-card.tsx
var xn = (e, t) => t ? X("cleanup:organize.applyBodyPath", {
	name: e,
	path: t
}) : X("cleanup:organize.applyBodyAll", { name: e }), Sn = X("cleanup:organize.rollbackBody"), Cn = 8;
function wn({ plan: e }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ol", {
		className: "mt-2 flex min-w-0 flex-col gap-1",
		children: e.rows.slice(0, Cn).map((e) => /* @__PURE__ */ (0, $.jsxs)("li", {
			className: "flex min-w-0 items-center gap-2 text-caption-1-regular text-text-secondary",
			children: [
				/* @__PURE__ */ (0, $.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.current_path,
					className: "min-w-0 truncate",
					children: Fe(e.current_path)
				}),
				/* @__PURE__ */ (0, $.jsx)("span", {
					"aria-hidden": !0,
					children: "→"
				}),
				/* @__PURE__ */ (0, $.jsx)("span", {
					"data-middle-truncate": !0,
					title: e.target_path,
					className: "min-w-0 truncate text-text-primary",
					children: Fe(e.target_path)
				})
			]
		}, e.current_path))
	}), e.truncated || e.rows.length > Cn ? /* @__PURE__ */ (0, $.jsx)("p", {
		className: "text-caption-1-regular text-text-secondary",
		children: X("cleanup:organize.planTruncated")
	}) : null] });
}
function Tn({ toast: e, failure: t }) {
	let n = Z({
		queryKey: F,
		queryFn: ({ signal: e }) => it(e)
	}).data, r = n?.locations ?? [], [a, o] = (0, Q.useState)(""), s = r.some((e) => e.location === a) ? a : r[0]?.location ?? "", c = n?.templates?.[s], [l, u] = (0, Q.useState)(null), d = l?.location === s ? l : {
		location: s,
		file: c?.file ?? "",
		dir: c?.dir ?? ""
	}, p = (e) => {
		u({
			...d,
			...e
		}), j.reset();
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
		queryFn: ({ signal: e }) => at(d.file, d.dir, e),
		enabled: !!n
	}), [D, te] = (0, Q.useState)("file"), k = (0, Q.useRef)(!1), A = (0, Q.useRef)(null);
	(0, Q.useLayoutEffect)(() => {
		let e = A.current;
		if (!e) return;
		A.current = null;
		let t = (e.field === "file" ? w : T).current;
		t?.focus(), t?.setSelectionRange(e.caret, e.caret);
	});
	let ne = () => ({
		location: s,
		path: g.trim(),
		file_template: d.file.trim(),
		dir_template: d.dir.trim()
	}), j = Zt({
		mutationFn: Ot,
		onError: (e) => {
			let t = /整理路径/.test(K(e)) ? "path" : f.test(K(e)) ? "dir" : "file";
			S(t), (t === "path" ? ee : t === "dir" ? T : w).current?.focus();
		}
	}), M = Zt({
		mutationFn: ({ initial: e }) => Tt(e),
		onSuccess: (e, t) => {
			e.path && t.location === y.current.location && t.path === y.current.path && (h({
				location: t.location,
				path: e.path
			}), S(null), j.reset(), ee.current?.focus());
		}
	}), N = Yt({
		queryKey: F,
		queryFn: ({ signal: e }) => it(e),
		start: Wt,
		jobOf: (e) => e,
		withJob: $t,
		onStarted: () => j.reset(),
		onFinish: (n) => {
			if (J.invalidateQueries({
				queryKey: F,
				exact: !0
			}), n.status !== "complete") return;
			let { text: r, failed: i } = Ct(n);
			i ? t(X("cleanup:tools.organize"), Error(X("cleanup:organize.rowsFailed", { count: i }))) : e(r.replace(/。$/, ""));
		}
	}), L = N.running || N.start.isPending, R = N.query.error, oe = JSON.stringify(j.variables) === JSON.stringify(ne()), z = oe ? j.data : void 0, se = Number(z?.counts?.change || 0), ce = O[s] || s, B = (e) => {
		p(e), S(null), j.reset();
	}, V = (e) => {
		let t = (D === "file" ? w : T).current, n = d[D], r = k.current ? t?.selectionStart ?? n.length : n.length, i = k.current ? t?.selectionEnd ?? r : r, a = `{${e}}`;
		A.current = {
			field: D,
			caret: r + a.length
		}, B({ [D]: n.slice(0, r) + a + n.slice(i) });
	}, le = () => {
		j.isPending || L || !s || (N.dismiss(), N.start.reset(), S(null), j.mutate(ne()));
	}, ue = () => {
		let e = j.variables;
		e && z && se && Ve({
			title: X("cleanup:tools.organize"),
			body: xn(ce, e.path),
			confirmLabel: X("cleanup:tools.organize"),
			onConfirm: async () => {
				await N.start.mutateAsync({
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
	}, de = () => void Ve({
		title: X("cleanup:organize.rollbackTitle"),
		body: Sn,
		confirmLabel: X("cleanup:organize.rollbackConfirm"),
		onConfirm: () => N.start.mutateAsync({ kind: "rollback" })
	}), H = null, fe = !!se && !L && !N.outcome && !R, U = N.job, W = N.outcome;
	if (R) H = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": "cleanup.organize.statusUnavailable",
			children: X("cleanup:organize.statusUnavailable")
		}),
		action: /* @__PURE__ */ (0, $.jsx)(i, {
			size: "small",
			variant: "secondary",
			disabled: N.query.isFetching,
			onClick: () => void N.query.refetch(),
			children: X("cleanup:shared.retry")
		}),
		children: K(R)
	});
	else if (U?.status === "running") {
		let e = q(U) || Vt(U) || X("cleanup:organize.running");
		H = /* @__PURE__ */ (0, $.jsx)(Ce, {
			embedded: !0,
			kind: Oe("organize", U.stage_code),
			label: e,
			value: Math.min(U.checked || 0, U.total || 0),
			total: U.total
		});
	} else if (W?.status === "failed") H = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:organize.incomplete"),
		children: q(W, "error") || X("cleanup:shared.checkTaskLogFiles")
	});
	else if (W) {
		let { text: e, failed: t } = Ct(W);
		H = /* @__PURE__ */ (0, $.jsx)(P, {
			tone: t ? "warning" : "success",
			title: X(t ? "cleanup:shared.partiallyCompleted" : "cleanup:organize.result"),
			children: e
		});
	} else N.start.isError ? H = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:organize.failed"),
		children: K(N.start.error)
	}) : j.isPending ? H = /* @__PURE__ */ (0, $.jsx)(Ce, {
		embedded: !0,
		kind: Oe("organize", "organize.checkingPlan"),
		label: X("cleanup:organize.checkingPlan")
	}) : j.isError && oe ? H = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:organize.previewFailed"),
		children: K(j.error)
	}) : z && (H = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(P, {
		tone: "neutral",
		title: X("cleanup:organize.previewResult"),
		children: Dt(z)
	}), se ? /* @__PURE__ */ (0, $.jsx)(wn, { plan: z }) : null] }));
	return /* @__PURE__ */ (0, $.jsxs)(_, {
		layout: "stack",
		id: "organize",
		labelledBy: "cleanup-organize-title",
		attributes: { "data-cleanup-organize": "" },
		footer: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			n?.last_batch ? /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "secondary",
				disabled: !!R,
				...G(L),
				onClick: de,
				children: X("cleanup:organize.rollbackLastBatch")
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(i, {
				variant: fe ? "secondary" : "primary",
				disabled: !r.length || L || !!R,
				...G(j.isPending),
				onClick: le,
				children: X("cleanup:organize.preview")
			}),
			fe ? /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "primary",
				onClick: ue,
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
				children: I
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "mt-3 flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						"data-organize-scope": !0,
						className: "flex min-w-0 flex-wrap items-start gap-2",
						children: [r.length ? /* @__PURE__ */ (0, $.jsx)(he, {
							"aria-label": X("cleanup:organize.storageLabel"),
							prefix: X("cleanup:organize.storagePrefix"),
							className: "w-fit min-w-25",
							selectedKey: s || null,
							onSelectionChange: (e) => {
								e !== null && (o(String(e)), h({
									location: String(e),
									path: ""
								}), S(null), j.reset(), M.reset(), k.current = !1);
							},
							children: r.map((e) => /* @__PURE__ */ (0, $.jsxs)(ge, {
								id: e.location,
								textValue: O[e.location] || e.location,
								children: [/* @__PURE__ */ (0, $.jsx)(ye, { mark: re[e.location] || "database" }), O[e.location] || e.location]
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
									}), S(null), j.reset(), M.reset();
								}
							}), /* @__PURE__ */ (0, $.jsx)(b, {
								icon: on,
								"aria-label": X("cleanup:organize.choosePath"),
								...G(M.isPending),
								onClick: () => M.mutate({
									initial: g || r.find((e) => e.location === s)?.roots[0] || "",
									location: s,
									path: g
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: ae
					}),
					M.isError ? /* @__PURE__ */ (0, $.jsxs)(P, {
						tone: "error",
						title: X("cleanup:organize.pickerFailed"),
						children: [K(M.error), X("cleanup:organize.pickerFallback")]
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
						onChange: (e) => B({ file: e })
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
						onChange: (e) => B({ dir: e })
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
								let t = Be(e, "label");
								return /* @__PURE__ */ (0, $.jsx)(i, {
									variant: "secondary",
									size: "small",
									title: e.example || t,
									className: "max-w-full [&>span]:min-w-0 [&>span]:shrink",
									onClick: () => {
										B({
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
							children: E.data?.example || E.data?.error || (E.isError ? K(E.error) : X("cleanup:organize.previewLoading"))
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
									onClick: () => V(e.key),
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
						children: ie
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"aria-live": "polite",
				className: "mt-3 flex flex-col gap-2 empty:hidden",
				children: H
			})
		]
	});
}
// src/react/data-cleanup/orphan-records-card.tsx
var En = Y("play"), Dn = Object.fromEntries([
	...le,
	["rating", X("catalog:shared.rating")],
	["play_count", X("catalog:catalogList.plays")],
	["last_played", X("catalog:catalogList.lastWatched")],
	["o_count", X("catalog:catalogList.climaxCount")]
]), On = () => J.invalidateQueries({
	queryKey: L,
	exact: !0
});
function kn(e, t) {
	return Ve({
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
async function An(e, t) {
	t((await jt(e.id)).blocked.length ? X("cleanup:orphans.fileRestored", { name: e.name }) : X("cleanup:orphans.recordDeleted", { name: e.name })), On();
}
function jn({ item: e, toast: t }) {
	let [n, r] = (0, Q.useState)(e.candidates[0]?.id ?? null), a = Zt({
		mutationFn: () => Pe(e.id, Number(n)),
		onSuccess: () => {
			let r = e.candidates.find((e) => e.id === n);
			t(X("cleanup:orphans.attached", {
				name: e.name,
				target: r?.name ?? X("cleanup:orphans.selectedFile")
			})), On();
		},
		onError: (e) => t(K(e))
	}), o = Zt({ mutationFn: () => An(e, t) }), s = () => {
		kn(e, () => o.mutateAsync());
	}, c = a.isPending || o.isPending;
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, $.jsx)(i, {
				variant: "secondary",
				size: "small",
				...G(c),
				onClick: s,
				children: X("cleanup:orphans.deleteRecord")
			}),
			e.candidates.length ? /* @__PURE__ */ (0, $.jsx)(he, {
				"data-orphan-target": "",
				"aria-label": X("cleanup:orphans.targetLabel", { name: e.name }),
				prefix: X("cleanup:orphans.targetPrefix"),
				className: "w-52",
				selectedKey: n,
				onSelectionChange: (e) => {
					e !== null && r(Number(e));
				},
				children: e.candidates.map((e) => /* @__PURE__ */ (0, $.jsx)(ge, {
					id: e.id,
					textValue: Ie(e),
					children: Ie(e)
				}, e.id))
			}) : null,
			e.candidates.length ? /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "primary",
				size: "small",
				disabled: n === null,
				...G(c),
				onClick: () => a.mutate(),
				children: X("cleanup:orphans.moveActivity")
			}) : null
		]
	});
}
function Mn({ item: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 items-center gap-3",
		children: [/* @__PURE__ */ (0, $.jsxs)("span", {
			className: "relative inline-grid aspect-16/10 w-24 flex-none place-items-center max-cleanup-tight:hidden overflow-hidden rounded-lg border border-separator-border bg-media-placeholder text-text-tertiary",
			children: [/* @__PURE__ */ (0, $.jsx)(En, {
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
					e.location ? /* @__PURE__ */ (0, $.jsx)(ve, {
						source: e.location,
						label: O[e.location] || e.location
					}) : null
				]
			})]
		})]
	});
}
function Nn({ toast: e }) {
	let [t, n] = (0, Q.useState)([]), r = Z({
		queryKey: L,
		queryFn: ({ signal: e }) => ot(e)
	}), i = r.data?.items ?? [], a = { receipt: e }, o = (t) => {
		let n = [{
			id: "delete",
			label: X("cleanup:orphans.deleteRecord"),
			icon: h,
			danger: !0,
			run: () => {
				kn(t, () => An(t, e));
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
			render: (e) => /* @__PURE__ */ (0, $.jsx)(Mn, { item: e })
		},
		{
			id: "records",
			label: X("cleanup:orphans.columnActivity"),
			width: 176,
			min: 144,
			value: (e) => Mt(e.records),
			filter: {
				values: (e) => Object.keys(e.records).filter((t) => e.records[t]),
				option: (e) => ({ label: Dn[e] || e })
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
			render: (t) => /* @__PURE__ */ (0, $.jsx)(jn, {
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
			}), /* @__PURE__ */ (0, $.jsx)(V, {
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
			description: R,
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
					n([]), On();
				}
			}]
		})
	});
}
// src/react/data-cleanup/performer-delete-card.tsx
function Pn({ person: e }) {
	let t = Ge("performer", e.k, e.entity_id);
	return /* @__PURE__ */ (0, $.jsxs)("a", {
		href: qe("performer", e.k, e.entity_id),
		title: t,
		className: "flex min-w-0 items-center gap-3 text-text-primary",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			"aria-hidden": !0,
			className: He("relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium", T),
			dangerouslySetInnerHTML: { __html: `<span>${Je(pt(t))}</span>` + Ke({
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
function Fn(e, t, n) {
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
			size: mt(n.bytes)
		}),
		X("cleanup:performerDelete.bodyWarning"),
		...n.shared ? [X("cleanup:performerDelete.sharedFiles", { count: n.shared })] : [],
		X("cleanup:performerDelete.bodyExamples", { examples: a })
	].join(X("cleanup:shared.sentenceGap"));
}
function In({ toast: e }) {
	Xt();
	let n = Z({
		queryKey: oe,
		queryFn: ({ signal: e }) => Ye(e)
	}), [r, a] = (0, Q.useState)([]), [o, s] = (0, Q.useState)(""), [c, l] = (0, Q.useState)(null), [u, f] = (0, Q.useState)(""), p = {
		receipt: e,
		failure: (e) => f(K(e))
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
					label: Ge("performer", e, t?.entity_id),
					searchTerms: t?.aliases,
					leading: t && /* @__PURE__ */ (0, $.jsx)(d, { person: {
						...t,
						id: t.entity_id,
						name: e
					} })
				})
			},
			render: (e) => /* @__PURE__ */ (0, $.jsx)(Pn, { person: e })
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
			render: (e) => mt(e.bytes)
		}
	], []), y = o.toLocaleLowerCase(), b = (n.data?.items || []).filter((e) => !y || [
		e.k,
		Ge("performer", e.k, e.entity_id),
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
				let n = await Xe(t.map((e) => e.entity_id));
				if (!n.total) throw Error(X("cleanup:performerDelete.nothingToDelete"));
				e = n;
				let r = n.performers.map((e) => Ge("performer", e.name, e.id)), i = [...new Set(n.items.map((e) => e.code || e.name || `#${e.id}`))];
				return {
					title: X("cleanup:performerDelete.confirmTitle"),
					confirmLabel: X("cleanup:performerDelete.confirm"),
					danger: !0,
					body: Fn(r, i, n)
				};
			},
			run: async () => {
				t = await We(e), l(t), await Promise.all([J.invalidateQueries({
					queryKey: oe,
					exact: !0
				}), J.invalidateQueries({
					queryKey: xe,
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
			n.isPending ? /* @__PURE__ */ (0, $.jsx)("div", { dangerouslySetInnerHTML: { __html: ze("batch-delete") } }) : n.isError ? /* @__PURE__ */ (0, $.jsxs)(_, {
				layout: "stack",
				labelledBy: "batch-delete-title",
				children: [/* @__PURE__ */ (0, $.jsx)(v, {
					id: "batch-delete-title",
					children: X("cleanup:tools.bulkDelete")
				}), /* @__PURE__ */ (0, $.jsx)(P, {
					tone: "error",
					title: X("cleanup:performerDelete.loadFailed"),
					action: /* @__PURE__ */ (0, $.jsx)(i, {
						variant: "secondary",
						size: "small",
						onClick: () => void n.refetch(),
						children: X("cleanup:shared.retry")
					}),
					children: K(n.error)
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
				rowLabel: (e) => Ge("performer", e.k, e.entity_id),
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
			u ? /* @__PURE__ */ (0, $.jsx)(P, {
				tone: "error",
				title: X("cleanup:performerDelete.planFailed"),
				children: u
			}) : null,
			c ? /* @__PURE__ */ (0, $.jsx)(P, {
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
var Ln = Y("git-compare"), Rn = Y("rotate-cw"), zn = X("cleanup:resourceSync.cleanUpDead"), Bn = "px-6 py-3", Vn = "inline-grid w-full grid-flow-col auto-cols-fr gap-4 max-plain-stat-pair:grid-flow-row max-plain-stat-pair:grid-cols-2 max-plain-stat-single:grid-cols-1", Hn = (e) => Number(e || 0).toLocaleString();
function Un({ scan: e, partial: t = !1 }) {
	let n = e.cache ?? {
		files: 0,
		bytes: 0
	};
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
		className: Vn,
		children: (e.sources ?? []).map((e) => {
			let t = e.online ? "cleanup:resourceSync.online" : "cleanup:resourceSync.offline";
			return /* @__PURE__ */ (0, $.jsxs)(an, {
				label: pe[e.location] || X("cleanup:resourceSync.storageFallback"),
				icon: () => /* @__PURE__ */ (0, $.jsx)(ye, { mark: re[e.location] ?? "database" }),
				figure: e.online ? X("cleanup:resourceSync.missingCount", { count: Number(e.missing || 0) }) : "—",
				meta: e.online ? Bt(e) : X("cleanup:resourceSync.skipped", { summary: Bt(e) }),
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "absolute end-4 top-4",
					children: /* @__PURE__ */ (0, $.jsx)(sn, {
						online: e.online,
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": t.replace(":", "."),
							children: X(t)
						})
					})
				}), e.online && e.unreadable > 0 && /* @__PURE__ */ (0, $.jsx)("div", {
					"data-snapshot-status": "",
					children: /* @__PURE__ */ (0, $.jsxs)(be, {
						tone: "warning",
						children: [
							Hn(e.unreadable),
							" ",
							X("cleanup:resourceSync.unreadableDirs")
						]
					})
				})]
			}, e.location);
		})
	}), !t && /* @__PURE__ */ (0, $.jsxs)("div", {
		className: Vn,
		children: [
			/* @__PURE__ */ (0, $.jsx)(an, {
				icon: ne,
				accent: 0,
				label: X("cleanup:resourceSync.toPurge"),
				figure: X("cleanup:resourceSync.purgeCount", { count: Number(At(e) || 0) }),
				meta: X("cleanup:resourceSync.purgeHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(an, {
				icon: Te,
				accent: 1,
				label: X("cleanup:resourceSync.toVanish"),
				figure: X("cleanup:resourceSync.vanishCount", { count: Number(e.vanish || 0) }),
				meta: X("cleanup:resourceSync.vanishHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(an, {
				icon: _t,
				accent: 2,
				label: X("cleanup:resourceSync.emptyDirs"),
				figure: X("cleanup:resourceSync.emptyDirCount", { count: Number(e.empty || 0) }),
				meta: X("cleanup:resourceSync.emptyDirsHint")
			}),
			/* @__PURE__ */ (0, $.jsx)(an, {
				icon: Ee,
				accent: 3,
				label: X("cleanup:resourceSync.cache"),
				figure: X("cleanup:resourceSync.cacheCount", { count: Number(n.files || 0) }),
				meta: n.files ? mt(n.bytes) : ""
			})
		]
	})] });
}
function Wn({ toast: t, writeAccess: n }) {
	let r = Yt({
		queryKey: H,
		queryFn: ({ signal: e }) => lt(e),
		start: Gt,
		onFinish: (e) => {
			if (J.invalidateQueries({
				queryKey: xe,
				exact: !0
			}), J.invalidateQueries({
				queryKey: fe,
				exact: !0
			}), e.status !== "complete") return;
			let { done: n, left: r } = je(e);
			r ? t(X("cleanup:resourceSync.applyLeftovers", {
				done: Hn(n),
				count: Number(r || 0)
			}), { warning: !0 }) : t(X("cleanup:resourceSync.cleaned"));
		}
	}), o = Yt({
		queryKey: fe,
		queryFn: ({ signal: e }) => ut(e),
		start: Kt,
		onStarted: () => r.dismiss()
	}), s = o.start.isPending ? void 0 : o.job, c = o.running || o.start.isPending, l = r.running || r.start.isPending, u = !!o.job && !!r.job, d = u && n?.readOnly === !1, f = s?.status === "complete" || s?.status === "failed", p = X(c ? "cleanup:resourceSync.scanning" : f ? "cleanup:resourceSync.scanAgain" : "cleanup:resourceSync.checkFiles"), m = (e) => void Ve({
		holdToConfirm: !0,
		title: zn,
		body: Ae(e),
		confirmLabel: zn,
		danger: !0,
		onConfirm: () => r.start.mutateAsync(e.scan_id || "")
	}), h = o.start.isPending || o.start.isError ? null : r.outcome, g = (e) => {
		let t = je(e).left > 0;
		return /* @__PURE__ */ (0, $.jsx)(P, {
			tone: t ? "warning" : "success",
			title: X(t ? "cleanup:shared.partiallyCompleted" : "cleanup:resourceSync.cleanupResult"),
			children: Ne(e, mt)
		});
	}, y = null, b = null;
	if (h?.status === "failed") b = /* @__PURE__ */ (0, $.jsx)(P, {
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
	else if (r.running) y = /* @__PURE__ */ (0, $.jsx)(Ce, {
		embedded: !0,
		kind: Oe("resource-apply"),
		label: q(r.job) || X("cleanup:resourceSync.applying")
	});
	else if (o.start.isError) b = /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:resourceSync.scanFailed"),
		children: K(o.start.error)
	});
	else if (o.query.isError && s) b = /* @__PURE__ */ (0, $.jsx)(V, {
		titleKey: "cleanup:resourceSync.scanStatusUnavailable",
		query: o.query,
		className: Bn
	});
	else if (s?.status === "running") {
		let t = Rt(s);
		y = /* @__PURE__ */ (0, $.jsx)(Ce, {
			embedded: !0,
			kind: Oe("resource-scan"),
			label: t,
			labelContent: s.total_sources ? /* @__PURE__ */ (0, $.jsx)(e, { value: t }) : t,
			value: s.completed_sources,
			total: s.total_sources
		}), s.sources?.length && (b = /* @__PURE__ */ (0, $.jsx)(Un, {
			scan: s,
			partial: !0
		}));
	} else if (s?.status === "failed") b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [s.sources?.length ? /* @__PURE__ */ (0, $.jsx)(Un, {
		scan: s,
		partial: !0
	}) : null, /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:resourceSync.scanFailed"),
		children: q(s, "error") || X("cleanup:resourceSync.backgroundScanFailed")
	})] });
	else if (s?.status === "complete" && s.applied) b = r.job?.status === "complete" ? g(r.job) : /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "neutral",
		title: X("cleanup:resourceSync.cleanupResult"),
		children: X("cleanup:resourceSync.alreadyCleaned")
	});
	else if (s?.status === "complete") {
		let e = ht(s);
		b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Un, { scan: s }), e ? /* @__PURE__ */ (0, $.jsx)(P, {
			tone: "neutral",
			title: X("cleanup:resourceSync.toClean"),
			action: /* @__PURE__ */ (0, $.jsx)(i, {
				variant: "secondary",
				disabled: !d,
				...G(l),
				onClick: () => {
					d && m(s);
				},
				children: l ? X("cleanup:resourceSync.applyingButton") : zn
			}),
			children: Me(s)
		}) : /* @__PURE__ */ (0, $.jsx)("p", {
			className: "mr-auto text-body-regular text-notification-success-foreground",
			children: X("cleanup:resourceSync.nothingToClean")
		})] });
	}
	return r.start.isError && !h && (b = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [b, /* @__PURE__ */ (0, $.jsx)(P, {
		tone: "error",
		title: X("cleanup:resourceSync.cleanupFailed"),
		children: K(r.start.error)
	})] })), /* @__PURE__ */ (0, $.jsxs)("section", {
		id: "resource-sync",
		"aria-labelledby": "resource-sync-title",
		className: "flex scroll-mt-20 flex-col gap-4",
		children: [
			n?.readOnly ? /* @__PURE__ */ (0, $.jsx)(P, {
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
					leadingIcon: f && !c ? Rn : Ln,
					disabled: !u,
					...G(c),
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
						children: U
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
					!o.job && o.query.isError ? /* @__PURE__ */ (0, $.jsx)(V, {
						titleKey: "cleanup:resourceSync.scanStatusUnavailable",
						query: o.query,
						className: Bn
					}) : null,
					r.query.isError ? /* @__PURE__ */ (0, $.jsx)(V, {
						titleKey: "cleanup:resourceSync.applyStatusUnavailable",
						query: r.query,
						className: Bn
					}) : null,
					b
				]
			})
		]
	});
}
// src/react/data-cleanup/data-cleanup-tool-page.tsx
function Gn({ toast: e, writeAccess: t }) {
	let n = Z({
		queryKey: N,
		queryFn: ({ signal: e }) => rt(e)
	});
	return n.isError ? /* @__PURE__ */ (0, $.jsx)(V, {
		titleKey: "cleanup:resourceSync.storageLoadFailed",
		query: n
	}) : n.isPending ? /* @__PURE__ */ (0, $.jsx)("p", {
		role: "status",
		children: X("cleanup:resourceSync.storageLoading")
	}) : gt(n.data) ? /* @__PURE__ */ (0, $.jsx)(Wn, {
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
function Kn({ tool: e, toast: t, failure: n, writeAccess: r }) {
	let i = (e) => t(e), a;
	switch (e) {
		case "organize":
			a = /* @__PURE__ */ (0, $.jsx)(Tn, {
				toast: i,
				failure: n
			});
			break;
		case "resource-sync":
			a = /* @__PURE__ */ (0, $.jsx)(Gn, {
				toast: t,
				writeAccess: r
			});
			break;
		case "orphan-records":
			a = /* @__PURE__ */ (0, $.jsx)(Nn, { toast: i });
			break;
		case "media-repair":
			a = /* @__PURE__ */ (0, $.jsx)(fn, { toast: i });
			break;
		case "links":
			a = /* @__PURE__ */ (0, $.jsx)(bn, {});
			break;
		case "batch-delete": a = /* @__PURE__ */ (0, $.jsx)(In, { toast: i });
	}
	return /* @__PURE__ */ (0, $.jsx)(nn, { children: a });
}
// src/react/data-cleanup/data-cleanup-page.tsx
function qn(e, t) {
	return e.data === void 0 ? e.isError ? {
		figure: X("cleanup:overview.loadFailed"),
		state: "error"
	} : {
		figure: X("cleanup:overview.loading"),
		state: "loading"
	} : t(e.data);
}
function Jn({ section: e, label: t, icon: n, value: r, open: i }) {
	return /* @__PURE__ */ (0, $.jsx)("button", {
		type: "button",
		className: Et({ interactive: !0 }),
		"data-cleanup-go": e,
		"data-entry-state": r.state,
		"aria-busy": r.state === "loading" || void 0,
		onClick: () => i(e),
		children: /* @__PURE__ */ (0, $.jsx)(se, {
			label: t,
			icon: n,
			figure: r.figure,
			meta: r.meta
		})
	});
}
function Yn({ tool: e, navigate: t }) {
	let n = Y(e.icon);
	return /* @__PURE__ */ (0, $.jsx)(ln, {
		label: e.title,
		icon: n,
		summary: e.description,
		attributes: { "data-cleanup-tool": e.key },
		onOpen: () => t(e.path + location.search)
	});
}
var Xn = Y("square-check-big"), Zn = Y("sparkles"), Qn = Y("file-stack"), $n = Y("file-archive"), er = Y("trash"), tr = () => {
	for (let e of [
		W,
		B,
		p,
		w
	]) J.invalidateQueries({
		queryKey: e,
		exact: !0
	});
};
function nr({ toast: e, open: t, navigate: n }) {
	let r = Z({
		queryKey: W,
		queryFn: ({ signal: e }) => dt(e)
	}), i = Z({
		queryKey: B,
		queryFn: ({ signal: e }) => st(e)
	}), a = Z({
		queryKey: p,
		queryFn: ({ signal: e }) => Ze(e)
	}), o = Z({
		queryKey: w,
		queryFn: ({ signal: e }) => Qe(e)
	}), u = Z({
		queryKey: xe,
		queryFn: ({ signal: e }) => ft(e)
	});
	return (0, Q.useEffect)(() => {
		let e = c[location.hash];
		e && wt.replace(e + location.search);
	}, []), /* @__PURE__ */ (0, $.jsxs)(nn, { children: [
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-pending",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(me, {
				id: "cleanup-pending",
				children: X("cleanup:overview.needsAttention")
			}), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: z,
				children: [
					/* @__PURE__ */ (0, $.jsx)(Jn, {
						section: "review",
						label: X("cleanup:overview.review"),
						icon: Xn,
						open: t,
						value: qn(r, It)
					}),
					/* @__PURE__ */ (0, $.jsx)(Jn, {
						section: "duplicates",
						label: X("cleanup:overview.duplicates"),
						icon: Qn,
						open: t,
						value: qn(a, (e) => Number(e.total || 0) ? {
							figure: X("cleanup:overview.duplicateGroups", {
								count: Number(e.total),
								files: Number(e.files || 0).toLocaleString()
							}),
							meta: X("cleanup:overview.reclaimable", { size: mt(e.reclaimable || 0) })
						} : { figure: X("cleanup:overview.noDuplicates") })
					}),
					/* @__PURE__ */ (0, $.jsx)(Jn, {
						section: "ads",
						label: X("cleanup:overview.junkFiles"),
						icon: $n,
						open: t,
						value: qn(o, (e) => ({
							figure: X("cleanup:overview.junkUndecided", { count: Number(e.pending_total || 0) }),
							meta: vt(e)
						}))
					}),
					/* @__PURE__ */ (0, $.jsx)(Jn, {
						section: "quality",
						label: X("cleanup:overview.hdUpgrades"),
						icon: Zn,
						open: t,
						value: qn(i, (e) => ({ figure: X("cleanup:overview.upgradesPending", { count: Number(e.total || 0) }) }))
					}),
					/* @__PURE__ */ (0, $.jsx)(Jn, {
						section: "trash",
						label: X("cleanup:overview.trash"),
						icon: er,
						open: t,
						value: qn(u, (e) => ({
							figure: X("cleanup:overview.trashCount", { count: Number(e.total || 0) }),
							meta: e.total ? X("cleanup:overview.trashSize", { size: mt(e.bytes || 0) }) : X("cleanup:overview.trashEmptyHint")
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
				onComplete: tr
			})
		}),
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-maintenance",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(me, {
				id: "cleanup-maintenance",
				children: X("cleanup:overview.maintenanceSection")
			}), /* @__PURE__ */ (0, $.jsx)("div", {
				className: s,
				children: l.filter((e) => e.key !== "batch-delete").map((e) => /* @__PURE__ */ (0, $.jsx)(Yn, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		}),
		/* @__PURE__ */ (0, $.jsxs)("section", {
			"aria-labelledby": "cleanup-deletion",
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(me, {
				id: "cleanup-deletion",
				children: X("cleanup:overview.deletionSection")
			}), /* @__PURE__ */ (0, $.jsx)("div", {
				className: s,
				children: l.filter((e) => e.key === "batch-delete").map((e) => /* @__PURE__ */ (0, $.jsx)(Yn, {
					tool: e,
					navigate: n
				}, e.key))
			})]
		})
	] });
}
export { nr as DataCleanupPage, Kn as DataCleanupToolPage };

//# debugId=83ae791d-9d87-482b-bd08-ae1dfdf7cf6e