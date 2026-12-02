(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "f22cb53f-0a37-41c7-8775-265606f9b558", e._sentryDebugIdIdentifier = "sentry-dbid-f22cb53f-0a37-41c7-8775-265606f9b558");
	} catch {}
})();
import { $76d00c5a4edb230a$export$76ccd210b9029917 as e, $76d00c5a4edb230a$export$816b5d811295e6bc as t, $76d00c5a4edb230a$export$b59bdbef9ce70de2 as n, $76d00c5a4edb230a$export$f6f0c3fe4ec306ea as r, $76d00c5a4edb230a$export$f850895b287ef28e as i, $ea3928288112382f$export$439d29a4e110a164 as a, $l as o, ActionSpinner as s, Button as c, ButtonLink as l, Bx as u, COLUMN_SORT as d, Checkbox as f, ChevronSortDown as p, Chip as m, CollapseChevron as h, CollapseRegion as g, ColumnFilterAvatar as _, ColumnFilterChips as v, Ct as y, DataTableFooter as b, DataTableFrame as x, DataTableSort as S, DeleteIcon as C, EmptyFocusButton as w, EmptyState as ee, ErrorText as te, ExternalLink as T, FEEDS_KEY as ne, FEED_SOURCE_CARD as E, FEED_SOURCE_COLUMNS as re, FEED_SOURCE_COLUMN_LABELS as D, FEED_SOURCE_FOOTER as O, FEED_SOURCE_TABLE as k, FOLLOW_CHECK_KEY as A, FOLLOW_CHECK_TASK as ie, FOLLOW_CREDENTIALS_KEY$1 as j, FOLLOW_MANAGE_KEY as M, FOLLOW_MANAGE_NAV as N, FOLLOW_RESOLVE_KEY as P, FieldLabel as F, FollowSearch as ae, Gg as oe, Help as I, IndexSearch as se, Input as ce, LAYOUTS as le, LEGACY_AVATAR_IMG as L, LinkButton as ue, ModalFrame as de, ModalHeader as fe, Note as R, OV as pe, P7 as z, QueryErrorNote as me, SORT_DEFAULT_DIR as he, SORT_OPTIONS as ge, STAT_STRIP_SIX as B, Select as _e, SelectItem as ve, SelectItemsIcon as V, SelectionDock as ye, SelectionPopover as be, SiteIcon as H, SiteLabel as xe, SortDirectionIcon as U, SortableBoardTabs as W, Switch as Se, Table as Ce, TableColumnControls as we, TableColumnResizer as Te, TableSelectionHeader as Ee, TableToolbar as De, TaskProgress as Oe, Un as ke, Wt as G, Xf as Ae, __toESM as je, activityKind as Me, addAlias as Ne, addSource as Pe, apiGet as Fe, authorGroups as Ie, authorName as Le, avatarInner as Re, busyProps as K, cardClass as ze, checkEvidenceGap as Be, checkFailures as Ve, checkFeeds as He, checkReceipt as Ue, checkSummary as We, checkedText as Ge, clickedBlank as Ke, codedText as qe, columnOrderingFeature as Je, columnVisibilityFeature as Ye, confirmModal as Xe, createColumnHelper as Ze, createPaginatedRowModel as Qe, createSortedRowModel as q, credentialDone as $e, dZ as et, dropSources as tt, du as nt, enterPageSelection as rt, errorHeadline as it, errorMessage as J, exitPageSelection as at, feedIntervalText as ot, feedSourcesSkeleton as st, fetchCheckJob as ct, fetchCredentials as Y, fetchFeeds as lt, fetchFollow as ut, fetchResolveJob as dt, fetchSuggestions as ft, flexRender as pt, followFeedPages as mt, followListSurfaceSkeleton as ht, groupByAuthor as gt, isBroken as _t, isLayout as vt, jobText as yt, joinList as bt, keepSelected as xt, localTime as St, lookupFeedActor as Ct, mapLimit as wt, markAllPending as Tt, pageSizeOf as Et, pageWindow as Dt, patchSource as Ot, queryClient as kt, quoted as At, reloadFollowManage as jt, removeAlias as Mt, removeFeed as Nt, removeSource as Pt, renameAliasGroup as Ft, require_jsx_runtime as It, require_react as Lt, resolveFollowSort as Rt, rowPaginationFeature as zt, rowSelectionFeature as Bt, rowSelectionOperation as Vt, rowSortingFeature as Ht, runBulkAction as Ut, selectionState as Wt, serverLabel as Gt, setFeedEnabled as Kt, setSourceEnabled as qt, sortLabel as Jt, startCheck as Yt, startResolve as Xt, statusText as Zt, suggestFeedActors as Qt, t as X, tableFeatures as $t, tableRows as en, th as tn, toggleGroup as nn, unmarkItems as rn, useAction as an, useBackgroundJob as on, useMutation as sn, usePageSelection as cn, useQuery as ln, useRectangleSelection as un, useRememberedPageSize as dn, useRememberedPagination as fn, useRowWorkContext as pn, useTable as mn, useTableFilters as hn, useTablePreferences as gn, useTableSelection as _n, useWorkContextMenu as vn, utcDate as yn } from "./peach-app.js";
import { Page as bn } from "./peach-app.page-QAncjzM1.js";
import { AuthorAvatar as xn, ErrorLine as Sn, FeedPageAlias as Cn, SourceIcon as wn, SourceLink as Tn, StatusBadge as En } from "./peach-app.source-view-CqeSCcU2.js";
// src/react/follow-manage/search-results.tsx
var Z = /* @__PURE__ */ je(Lt(), 1), Q = It(), Dn = $t({ rowSelectionFeature: Bt }), On = Ze(), kn = On.columns([
	On.display({
		id: "select",
		cell: ({ row: e }) => /* @__PURE__ */ (0, Q.jsx)(f, {
			"data-table-selection": "",
			slot: null,
			"aria-label": X("follow:shared.selectNamed", { name: `${e.original.providerLabel} · ${e.original.selectionName ?? e.original.name}` }),
			isSelected: e.getIsSelected(),
			isDisabled: !e.getCanSelect(),
			onChange: (t) => e.toggleSelected(t)
		})
	}),
	On.display({
		id: "name",
		header: () => X("follow:searchResults.name"),
		cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Q.jsxs)("div", {
			className: "flex min-w-0 items-center gap-2",
			children: [/* @__PURE__ */ (0, Q.jsx)(_, {
				size: "medium",
				person: {
					...e.portrait,
					name: e.name,
					source_avatar_url: e.avatar ?? void 0
				}
			}), /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-0.5",
				children: [/* @__PURE__ */ (0, Q.jsx)("span", {
					className: "text-body-medium wrap-anywhere text-text-primary",
					children: e.name
				}), e.details ? /* @__PURE__ */ (0, Q.jsx)("div", {
					className: "text-caption-1-regular wrap-anywhere text-text-secondary",
					children: e.details
				}) : null]
			})]
		})
	}),
	On.display({
		id: "provider",
		header: () => X("follow:searchResults.source"),
		cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Q.jsxs)("span", {
			className: "inline-flex items-center gap-1.5 whitespace-nowrap",
			children: [e.provider === "javdb" || e.provider === "dmm" ? /* @__PURE__ */ (0, Q.jsx)(H, { site: e.provider }) : /* @__PURE__ */ (0, Q.jsx)(wn, { provider: e.provider }), e.providerLabel]
		})
	}),
	On.display({
		id: "address",
		header: () => X("follow:searchResults.address"),
		cell: ({ row: { original: { url: e } } }) => /* @__PURE__ */ (0, Q.jsx)(ue, {
			href: e,
			target: "_blank",
			rel: "noopener noreferrer",
			size: "small",
			trailingIcon: G,
			title: e,
			"aria-label": e,
			className: "min-w-0 justify-start [&>span]:min-w-0",
			children: /* @__PURE__ */ (0, Q.jsx)("span", {
				"data-middle-truncate": "",
				"data-external-link-label": "",
				className: "block truncate",
				children: e.replace(/^https?:\/\//, "")
			})
		})
	})
]);
function An({ label: a, items: o, onPick: s }) {
	let [c, l] = (0, Z.useState)(""), u = c.trim().normalize("NFKC").toLocaleLowerCase(), d = u ? o.filter((e) => [
		e.name,
		e.selectionName,
		e.providerLabel,
		e.url
	].join(" ").normalize("NFKC").toLocaleLowerCase().includes(u)) : o, f = Object.fromEntries(o.filter((e) => e.picked).map((e) => [e.id, !0])), p = mn({
		features: Dn,
		data: d,
		columns: kn,
		getRowId: (e) => e.id,
		state: { rowSelection: f },
		enableRowSelection: (e) => e.original.selectable !== !1,
		onRowSelectionChange: (e) => {
			let t = typeof e == "function" ? e(f) : e;
			for (let e of d) {
				let n = !!t[e.id];
				e.selectable !== !1 && n !== !!f[e.id] && s?.(e.id, n);
			}
		}
	}), m = d.some((e) => e.selectable !== !1);
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		"data-table-surface": "",
		children: [/* @__PURE__ */ (0, Q.jsx)(De, {
			responsive: !0,
			label: X("shell:dataTable.toolbar", { label: a }),
			heading: a,
			search: /* @__PURE__ */ (0, Q.jsx)(se, {
				fullWidth: !0,
				label: X("shell:dataTable.searchIn", { label: a }),
				value: c,
				onQuery: l
			}),
			children: null
		}), /* @__PURE__ */ (0, Q.jsx)(x, {
			follow: !0,
			onRowClick: s ? (e) => p.getRow(e).toggleSelected() : void 0,
			onRectangle: s && m ? (e, t) => p.setRowSelection({
				...t ? f : {},
				...Object.fromEntries(e.map((e) => [e, !0]))
			}) : void 0,
			children: /* @__PURE__ */ (0, Q.jsxs)(Ce, {
				"aria-label": a,
				className: "min-w-144 table-fixed",
				children: [/* @__PURE__ */ (0, Q.jsx)(i, { children: p.getHeaderGroups()[0].headers.filter((e) => s || e.id !== "select").map((e) => /* @__PURE__ */ (0, Q.jsx)(t, {
					id: e.id,
					isRowHeader: e.id === "name",
					className: e.id === "select" ? "w-12" : e.id === "provider" ? "w-36" : e.id === "address" ? "w-52" : void 0,
					children: e.id === "select" ? /* @__PURE__ */ (0, Q.jsx)(Ee, {
						table: p,
						label: X("shell:dataTable.selectAll", { label: a }),
						disabled: !m
					}) : /* @__PURE__ */ (0, Q.jsx)("span", {
						className: "text-body-2-medium",
						children: pt(e.column.columnDef.header, e.getContext())
					})
				}, e.id)) }), /* @__PURE__ */ (0, Q.jsx)(e, {
					renderEmptyState: () => X("shell:dataTable.noMatch"),
					children: p.getRowModel().rows.map((e) => /* @__PURE__ */ (0, Q.jsx)(n, {
						id: e.id,
						"data-board-selected": e.getIsSelected() || void 0,
						"data-rectangle-disabled": !e.getCanSelect() || void 0,
						children: e.getAllCells().filter((e) => s || e.column.id !== "select").map((e) => /* @__PURE__ */ (0, Q.jsx)(r, { children: pt(e.column.columnDef.cell, e.getContext()) }, e.id))
					}, e.id))
				})]
			})
		})]
	});
}
// src/react/follow-manage/add-source.tsx
var jn = X("follow:addCreatorSource.placeholder"), Mn = X("follow:addCreatorSource.title"), Nn = X("follow:addCreatorSource.searchingByName"), Pn = X("follow:addCreatorSource.recognizing"), Fn = X("follow:addCreatorSource.noSourceFound"), In = "/settings/subscriptions", Ln = (e, t) => `${e}:${t.url}`;
async function Rn(e, t) {
	let { groups: n } = await ft(e, t);
	return n.flatMap((e) => e.items.map((t) => ({
		value: t.value,
		matched: Gt(t.matched_code ?? "", t.matched || ""),
		n: t.n,
		group: Gt(e.label_code ?? "", e.label),
		portrait: e.kind === "tag" ? void 0 : { source_avatar_url: t.avatar_url ?? void 0 }
	})));
}
function zn({ credentials: e, hidden: t, onHidden: n }) {
	let r = (e.providers || []).filter((e) => e.followable), i = r.filter((e) => !t.has(e.provider)).length, a = i === r.length ? X("follow:addCreatorSource.allSources") : X("follow:addCreatorSource.shownSources", {
		shown: i,
		count: r.length
	});
	return /* @__PURE__ */ (0, Q.jsx)(be, {
		label: X("follow:addCreatorSource.sourceFilter"),
		triggerLabel: a,
		leadingIcon: o,
		empty: X("follow:addCreatorSource.noSources"),
		items: r.map((e) => ({
			id: e.provider,
			selected: !t.has(e.provider),
			label: /* @__PURE__ */ (0, Q.jsxs)("span", {
				className: "flex min-w-0 items-center gap-1.5",
				children: [/* @__PURE__ */ (0, Q.jsx)(wn, { provider: e.provider }), e.provider_label]
			})
		})),
		onChange: (e, r) => {
			let i = new Set(t);
			r ? i.delete(e) : i.add(e), n(i);
		},
		actions: [
			{
				label: X("follow:shared.selectAll"),
				disabled: !r.length,
				onPress: () => n(/* @__PURE__ */ new Set())
			},
			{
				label: X("follow:shared.selectNone"),
				disabled: !r.length,
				onPress: () => n(new Set(r.map((e) => e.provider)))
			},
			{
				label: X("follow:addCreatorSource.credentialSettings"),
				href: In
			}
		]
	});
}
function Bn({ row: e, at: t, hidden: n, unpicked: r, onPick: i }) {
	if (e.kind === "error") return /* @__PURE__ */ (0, Q.jsx)(R, {
		tone: "error",
		title: e.line,
		children: yt(e, "error") || X("follow:addCreatorSource.searchFailed")
	});
	let a = (e.candidates || []).filter((e) => !n.has(e.provider)), o = (e.external_searches || []).filter((e) => !n.has(e.provider)), s = Object.entries(e.failures || {}), c = s.filter(([e]) => !n.has(e) && !o.some((t) => t.provider === e)), l = e.candidates?.length || e.external_searches?.length || s.length, u = (t, n) => Gt(e.failure_codes?.[t]?.code ?? "", n, e.failure_codes?.[t]?.params);
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [
			/* @__PURE__ */ (0, Q.jsx)("b", {
				hidden: a.length > 0,
				className: "text-body-medium text-text-primary",
				children: e.line
			}),
			a.length ? /* @__PURE__ */ (0, Q.jsx)(An, {
				label: e.line,
				items: a.map((e) => {
					let n = Ln(t, e);
					return {
						id: n,
						name: qe(e, "label"),
						provider: e.provider,
						providerLabel: e.provider_label,
						url: e.url,
						avatar: e.avatar_url,
						selectable: !e.known,
						picked: !e.known && !r.has(n),
						details: e.known ? X("follow:addCreatorSource.alreadyFollowing") : qe(e, "evidence")
					};
				}),
				onPick: i
			}) : null,
			!a.length && !o.length && !c.length ? /* @__PURE__ */ (0, Q.jsx)(I, { children: l ? X("follow:searchResults.hiddenByFilter") : Fn }) : null,
			o.map((t) => {
				let n = e.failures?.[t.provider];
				return /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, Q.jsx)(I, { children: n ? u(t.provider, n) : qe(t, "evidence") }), /* @__PURE__ */ (0, Q.jsx)(T, {
						href: t.url,
						children: X("follow:shared.labeled", {
							label: qe(t, "label"),
							value: t.query
						})
					})]
				}, t.url);
			}),
			c.map(([e, t]) => /* @__PURE__ */ (0, Q.jsx)(I, { children: X("follow:shared.labeled", {
				label: e,
				value: u(e, t)
			}) }, e))
		]
	});
}
function Vn({ data: e, credentials: t, readOnly: n, toast: r }) {
	let [i, a] = (0, Z.useState)(""), [o, s] = (0, Z.useState)(""), [l, u] = (0, Z.useState)(/* @__PURE__ */ new Set()), [d, f] = (0, Z.useState)(/* @__PURE__ */ new Set()), [p, m] = (0, Z.useState)(""), [h, g] = (0, Z.useState)(0), { job: _, running: v, outcome: y, start: b, dismiss: x } = on({
		queryKey: P,
		queryFn: ({ signal: e }) => dt(e),
		start: (e) => Xt([e]),
		onStarted: () => f(/* @__PURE__ */ new Set()),
		onError: (e) => m(J(e)),
		onFinish: (e) => {
			e.status === "failed" && m(yt(e, "error") || X("follow:addCreatorSource.searchFailed"));
		}
	}), S = (e) => {
		n || v || b.isPending || (m(""), s(e), a(e), b.mutate(e));
	}, C = y?.results || [], w = C.flatMap((e, t) => (e.candidates || []).filter((e) => !e.known && !l.has(e.provider)).map((e) => ({
		candidate: e,
		key: Ln(t, e)
	})).filter((e) => !d.has(e.key))), ee = sn({
		mutationFn: async (e) => {
			let t = [], n = [];
			g(0);
			for (let r of e) {
				try {
					let e = await Pe(r.candidate);
					n.push(e.source);
				} catch (e) {
					t.push(X("follow:shared.labeled", {
						label: r.candidate.label,
						value: J(e)
					}));
				}
				g((e) => e + 1);
			}
			if (n.length) try {
				await Yt(n);
			} catch (e) {
				t.push(J(e));
			}
			return {
				failures: t,
				sources: n
			};
		},
		onSuccess: (e) => {
			jt(), e.failures.length ? m(bt(e.failures)) : (m(""), x(), r(X("follow:addCreatorSource.sourcesAdded", { count: e.sources.length })));
		},
		onError: (e) => m(J(e))
	}), te = e.suggestions || [], T = !o.includes("/");
	return /* @__PURE__ */ (0, Q.jsxs)("section", {
		"aria-label": Mn,
		className: ze({
			padding: "none",
			className: "flex flex-col gap-4 px-6 py-5 max-sm:px-4"
		}),
		children: [
			/* @__PURE__ */ (0, Q.jsx)("h3", {
				className: "text-title-2-medium text-text-primary",
				children: Mn
			}),
			/* @__PURE__ */ (0, Q.jsx)(ae, {
				label: X("follow:addCreatorSource.inputLabel"),
				placeholder: jn,
				suggestionsLabel: X("follow:addCreatorSource.suggestions"),
				value: i,
				setValue: a,
				search: S,
				kind: "creator",
				suggest: Rn,
				readOnly: n,
				busy: v || b.isPending,
				actions: /* @__PURE__ */ (0, Q.jsx)(zn, {
					credentials: t,
					hidden: l,
					onHidden: u
				})
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-3 empty:hidden",
				children: [v || b.isPending ? /* @__PURE__ */ (0, Q.jsx)(Oe, {
					embedded: !0,
					kind: Me("follow-resolve"),
					label: yt(_) || (_?.total ? X("follow:addCreatorSource.searchProgress", {
						checked: _.checked || 0,
						count: _.total
					}) : T ? Nn : Pn),
					value: _?.checked,
					total: _?.total
				}) : null, p ? /* @__PURE__ */ (0, Q.jsx)(R, {
					tone: "error",
					title: X("follow:addJavFeed.notCompleted"),
					children: p
				}) : null]
			}),
			C.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, Q.jsx)(F, { children: X("follow:addCreatorSource.results") }),
					C.map((e, t) => /* @__PURE__ */ (0, Q.jsx)(Bn, {
						row: e,
						at: t,
						hidden: l,
						unpicked: d,
						onPick: (e, t) => f((n) => {
							let r = new Set(n);
							return t ? r.delete(e) : r.add(e), r;
						})
					}, `${e.line}-${t}`)),
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "secondary",
								size: "small",
								onClick: () => x(),
								children: X("follow:shared.close")
							}),
							/* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "primary",
								size: "small",
								disabled: n || !w.length,
								...K(ee.isPending),
								onClick: () => ee.mutate(w),
								children: X("follow:addCreatorSource.addSelected", { count: w.length })
							}),
							ee.isPending ? /* @__PURE__ */ (0, Q.jsx)("span", {
								role: "status",
								className: "text-body-2-regular text-text-secondary",
								children: X("follow:addCreatorSource.addingProgress", {
									added: h,
									count: w.length
								})
							}) : null
						]
					})
				]
			}) : null,
			te.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, Q.jsx)("span", {
					className: "text-body-2-regular text-text-secondary",
					children: X("follow:addCreatorSource.suggested")
				}), te.map((e) => /* @__PURE__ */ (0, Q.jsx)(c, {
					variant: "secondary",
					size: "small",
					disabled: n,
					title: e.origin ? X("follow:addCreatorSource.historyVisitsFrom", {
						count: e.visits,
						origin: e.origin
					}) : X("follow:addCreatorSource.historyVisits", { count: e.visits }),
					onClick: () => S(e.name),
					children: e.name
				}, e.name))]
			}) : null
		]
	});
}
// src/react/follow-manage/add-feed.tsx
var Hn = X("follow:addJavFeed.placeholder"), Un = X("follow:addJavFeed.title");
function Wn(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let { owner: e } of t) e && n.set(e.id, e.name);
	if (n.size > 1) return {
		text: X("follow:addJavFeed.cardsSplitAcrossPeople", { names: bt([...n.values()]) }),
		blocked: !0
	};
	let [r] = n.values();
	return r ? {
		text: X("follow:addJavFeed.willAddUnder", { name: r }),
		blocked: !1
	} : e.known ? {
		text: X("follow:addJavFeed.willAddUnderKnown", { name: e.known.name }),
		blocked: !1
	} : {
		text: X("follow:addJavFeed.willCreate", { name: e.q }),
		blocked: !1
	};
}
async function Gn(e, t) {
	let n = new URLSearchParams({
		q: e,
		kind: "performer",
		limit: "8"
	}), { groups: r } = await Fe(`/api/suggest?${n}`, t);
	return r.flatMap((e) => e.items.map((e) => ({
		group: X("follow:addJavFeed.librarySuggestions"),
		value: e.value,
		matched: e.matched,
		portrait: {
			...e,
			id: e.entity_id
		}
	})));
}
async function Kn(e, t) {
	let { items: n } = await Qt(e, t);
	return n.map((e) => ({
		group: X("follow:addJavFeed.onlineSuggestions"),
		value: e.name,
		matched: e.provider,
		portrait: {
			source_avatar_url: e.avatar_url,
			name: e.name
		}
	}));
}
function qn({ name: e, names: t, record: n, subscription: r }) {
	let i = t.filter((t) => t !== e), a = X(r === "enabled" ? "follow:addJavFeed.sourceSubscribed" : r === "paused" ? "follow:shared.paused" : "follow:addJavFeed.sourceNotSubscribed");
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-2 gap-y-1",
		children: [
			i.length ? /* @__PURE__ */ (0, Q.jsx)(Cn, { name: bt(i) }) : null,
			n ? /* @__PURE__ */ (0, Q.jsx)(m, {
				variant: "caption",
				color: "neutral",
				children: n
			}) : null,
			/* @__PURE__ */ (0, Q.jsx)(m, {
				variant: "caption",
				color: r === "enabled" ? "lime" : "neutral",
				children: a
			})
		]
	});
}
function Jn(e, t) {
	let n = e.known, r = new Map((n?.sources || []).map((e) => [e.url, e])), i = [], a = [], o = [...e.candidates.map((e) => ({
		...e,
		provider: "javdb",
		providerLabel: "JavDB"
	})), ...(e.dmm_candidates ?? []).map((e) => ({
		...e,
		provider: "dmm",
		providerLabel: "DMM",
		record: ""
	}))];
	for (let e of o) {
		let o = `${e.provider}:${e.id}`, s = e.held_by?.name || e.names[0] || e.id, c = e.names.length ? e.names : r.get(e.url)?.names || [];
		(r.delete(e.url) || n && e.held_by?.id === n.id ? i : a).push({
			id: o,
			sourceId: e.id,
			owner: e.held_by ?? void 0,
			name: s,
			selectionName: [c[0] || s, e.record].filter(Boolean).join(" · "),
			provider: e.provider,
			providerLabel: e.providerLabel,
			url: e.url,
			avatar: e.avatar_url,
			portrait: e.portrait ?? void 0,
			selectable: e.subscription !== "enabled",
			picked: e.subscription === "enabled" || t.has(o),
			details: /* @__PURE__ */ (0, Q.jsx)(qn, {
				name: s,
				names: c,
				record: e.record,
				subscription: e.subscription
			})
		});
	}
	if (n) for (let e of r.values()) {
		let r = `${e.provider}:${e.id}`;
		i.push({
			...e,
			id: r,
			sourceId: e.id,
			owner: n,
			name: n.name,
			selectionName: e.names[0] || e.id,
			portrait: n.portrait,
			providerLabel: e.provider === "dmm" ? "DMM" : "JavDB",
			selectable: e.subscription !== "enabled",
			picked: e.subscription === "enabled" || t.has(r),
			details: /* @__PURE__ */ (0, Q.jsx)(qn, {
				name: n.name,
				names: e.names,
				subscription: e.subscription
			})
		});
	}
	return [...i, ...a];
}
function Yn({ readOnly: e, toast: t, onAdded: n, initialName: r = "" }) {
	let [i, a] = (0, Z.useState)(r), [o, l] = (0, Z.useState)(null), [u, d] = (0, Z.useState)(/* @__PURE__ */ new Set()), f = an(), p = (0, Z.useRef)(null), m = (0, Z.useRef)(""), h = (e) => {
		l(null), d(/* @__PURE__ */ new Set()), f.run("lookup", (t) => Ct(e, t), (e) => {
			l(e);
			let t = new Set(e.suggested), n = e.known?.sources.filter((e) => e.provider === "javdb") ?? [];
			d(new Set(e.candidates.filter((r) => r.subscription !== "enabled" && t.has(r.id) && (!n.length || r.held_by?.id === e.known?.id || n.some((e) => e.url === r.url))).map((e) => `javdb:${e.id}`)));
		});
	}, g = () => {
		l(null), d(/* @__PURE__ */ new Set()), f.setError("");
	};
	(0, Z.useEffect)(() => {
		r && m.current !== r && (m.current = r, p.current?.scrollIntoView({ block: "start" }), a(r), h(r));
	}, [r]);
	let _ = () => {
		if (!o || !b || b.blocked) return;
		let e = y.filter((e) => e.provider === "javdb").map((e) => e.sourceId), r = y.filter((e) => e.provider === "dmm").map((e) => e.sourceId);
		f.run("follow", (t) => mt(o.q, e, r, o.dmm_selection, t), (e) => {
			t(e.created ? X("follow:addJavFeed.createdAndSubscribed", { name: e.entity_name }) : X("follow:addJavFeed.subscribed", { name: e.entity_name })), a(""), g(), n();
		});
	}, v = o ? Jn(o, u) : [], y = v.filter((e) => e.selectable && e.picked), b = o && y.length ? Wn(o, y) : null, x = v.some((e) => e.selectable), S = f.busy === "follow";
	return /* @__PURE__ */ (0, Q.jsxs)("section", {
		id: "add-jav-subscription",
		ref: p,
		"aria-label": Un,
		className: ze({
			padding: "none",
			className: "flex scroll-mt-24 flex-col gap-4 px-6 py-5 max-sm:px-4"
		}),
		children: [
			/* @__PURE__ */ (0, Q.jsx)("h3", {
				className: "text-title-2-medium text-text-primary",
				children: /* @__PURE__ */ (0, Q.jsx)("span", {
					"data-copy-key": "follow.addJavFeed.title",
					children: Un
				})
			}),
			/* @__PURE__ */ (0, Q.jsx)(ae, {
				label: X("follow:addJavFeed.actressName"),
				placeholder: Hn,
				suggestionsLabel: X("follow:addJavFeed.suggestions"),
				value: i,
				setValue: a,
				search: h,
				kind: "performer",
				suggest: Gn,
				suggestOnline: Kn,
				readOnly: e,
				busy: !!f.busy,
				lookup: { pending: f.busy === "lookup" }
			}),
			f.busy === "lookup" ? /* @__PURE__ */ (0, Q.jsx)(I, {
				role: "status",
				children: X("follow:addJavFeed.searching")
			}) : null,
			f.error ? /* @__PURE__ */ (0, Q.jsx)(R, {
				tone: "error",
				title: X("follow:addJavFeed.notCompleted"),
				children: f.error
			}) : null,
			o ? /* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [
					o.unavailable ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "warning",
						title: X("follow:addJavFeed.javdbSearchFailed"),
						children: Gt(o.unavailable_code ?? "", o.unavailable, o.unavailable_params)
					}) : null,
					o.dmm_unavailable ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "warning",
						title: X("follow:addJavFeed.dmmSearchFailed"),
						children: Gt(o.dmm_unavailable.error_code ?? "", o.dmm_unavailable.error, o.dmm_unavailable.error_params)
					}) : null,
					v.length ? /* @__PURE__ */ (0, Q.jsx)(Q.Fragment, { children: /* @__PURE__ */ (0, Q.jsx)(An, {
						label: X("follow:addJavFeed.searchResults"),
						items: S ? v.map((e) => ({
							...e,
							selectable: !1
						})) : v,
						onPick: (e, t) => d((n) => {
							let r = new Set(n);
							return t ? r.add(e) : r.delete(e), r;
						})
					}) }) : !o.unavailable && !o.dmm_unavailable ? /* @__PURE__ */ (0, Q.jsx)(I, { children: X("follow:addJavFeed.noMatch") }) : null,
					x ? /* @__PURE__ */ (0, Q.jsx)(I, {
						role: "status",
						children: b?.text ?? X("follow:addJavFeed.pickCardsHint")
					}) : null,
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							disabled: S,
							onClick: g,
							children: X("follow:shared.close")
						}), x ? /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "primary",
							size: "small",
							disabled: e || !b || b.blocked,
							leadingIcon: S ? s : void 0,
							...K(S),
							onClick: _,
							children: X("follow:addJavFeed.subscribePicked", { count: y.length })
						}) : null]
					})
				]
			}) : null
		]
	});
}
// src/react/follow-manage/alias-rename-dialog.tsx
function Xn({ group: e, close: t, receipt: n }) {
	return /* @__PURE__ */ (0, Q.jsx)(de, {
		isOpen: !!e,
		onOpenChange: (e) => {
			e || t();
		},
		width: "form",
		label: X("follow:creatorAliases.rename"),
		children: e ? /* @__PURE__ */ (0, Q.jsx)(Zn, {
			group: e,
			close: t,
			receipt: n
		}, e.canonical_key) : null
	});
}
function Zn({ group: e, close: t, receipt: n }) {
	let [r, i] = (0, Z.useState)(e.canonical_name), a = an();
	return /* @__PURE__ */ (0, Q.jsxs)("form", {
		onSubmit: (i) => {
			i.preventDefault(), r.trim() && r.trim() !== e.canonical_name && a.run("rename", (t) => Ft(e.canonical_key, r.trim(), t), () => {
				jt(), n(X("follow:creatorAliases.renamed", { name: r.trim() })), t();
			});
		},
		className: "flex min-h-0 flex-col",
		children: [
			/* @__PURE__ */ (0, Q.jsx)(fe, {
				title: X("follow:creatorAliases.rename"),
				onClose: t
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				"data-modal-body": "footer",
				"data-modal-content": "",
				className: "flex flex-col gap-4 overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, Q.jsxs)("p", {
						className: "text-body-2-regular wrap-anywhere text-text-secondary",
						children: [X("follow:creatorAliases.currentName"), e.canonical_name]
					}),
					/* @__PURE__ */ (0, Q.jsx)(ce, {
						"aria-label": X("follow:creatorAliases.displayName"),
						autoFocus: !0,
						value: r,
						onChange: i
					}),
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [/* @__PURE__ */ (0, Q.jsx)(F, { children: X("follow:creatorAliases.chooseExisting") }), /* @__PURE__ */ (0, Q.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: e.aliases.map((e) => /* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "secondary",
								size: "small",
								onClick: () => i(e.name),
								children: e.name
							}, e.key))
						})]
					}),
					/* @__PURE__ */ (0, Q.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: X("follow:creatorAliases.renameHint")
					}),
					a.error ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "error",
						children: a.error
					}) : null
				]
			}),
			/* @__PURE__ */ (0, Q.jsxs)("footer", {
				"data-modal-footer": "actions",
				children: [/* @__PURE__ */ (0, Q.jsx)(c, {
					variant: "secondary",
					onClick: t,
					children: X("follow:shared.cancel")
				}), /* @__PURE__ */ (0, Q.jsx)(c, {
					type: "submit",
					variant: "primary",
					disabled: !r.trim() || r.trim() === e.canonical_name,
					...K(!!a.busy),
					children: X("follow:creatorAliases.rename")
				})]
			})
		]
	});
}
// src/react/follow-manage/alias-manager.tsx
var Qn = (e) => X("follow:creatorAliases.removeBody", { alias: e }), $n = $t({
	rowSelectionFeature: Bt,
	rowSortingFeature: Ht,
	rowPaginationFeature: zt,
	columnVisibilityFeature: Ye,
	columnOrderingFeature: Je,
	sortedRowModel: q(),
	paginatedRowModel: Qe()
}), er = $n, tr = {
	id: "select",
	label: X("follow:shared.select"),
	width: 48,
	min: 48,
	max: 48,
	required: !0
}, nr = {
	id: "canonical",
	label: X("follow:creatorAliases.displayName"),
	width: 280,
	min: 240,
	required: !0,
	flex: !0
}, rr = [
	tr,
	nr,
	{
		id: "alias",
		label: X("follow:creatorAliases.platformAlias"),
		width: 240
	},
	{
		id: "evidence",
		label: X("follow:creatorAliases.evidence"),
		width: 320
	},
	{
		id: "actions",
		label: X("follow:shared.actions"),
		width: 112
	}
], ir = [
	tr,
	nr,
	{
		id: "aliases",
		label: X("follow:creatorAliases.platformAlias"),
		width: 400
	},
	{
		id: "actions",
		label: X("follow:shared.actions"),
		width: 184,
		min: 168
	}
], ar = (e) => e.alias;
function or(e, t, n) {
	let r = n ? `name:${n}` : "", i = r && e.find((e) => e.author_key === r) || e.find((e) => e.author_name === t || e.entity_name === t);
	return i ? e.filter((e) => e.author_key === i.author_key) : [];
}
function sr({ sources: e, name: t, canonicalKey: n }) {
	return /* @__PURE__ */ (0, Q.jsxs)("span", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, Q.jsx)(xn, {
			group: or(e, t, n),
			name: t
		}), /* @__PURE__ */ (0, Q.jsx)("b", {
			className: "text-body-medium",
			children: t
		})]
	});
}
function cr({ groups: a, suggestions: o, sources: s = [], readOnly: l, toast: u }) {
	let d = gn("alias-suggestions", rr), m = gn("alias-saved", ir), [h, g] = (0, Z.useState)(null), [_, v] = (0, Z.useState)({}), [T, ne] = (0, Z.useState)({}), E = cn(() => {
		v({}), ne({});
	});
	(0, Z.useEffect)(() => {
		(Object.values(_).some(Boolean) || Object.values(T).some(Boolean)) && rt();
	}, [_, T]);
	let re = _n(() => v({})), D = _n(() => ne({})), [O, k] = (0, Z.useState)([]), [A, ie] = (0, Z.useState)([]), [j, M] = fn("alias-suggestions"), [N, P] = fn("alias-saved"), ae = (0, Z.useRef)(null), oe = (0, Z.useRef)(null), [I, le] = (0, Z.useState)(""), [L, ue] = (0, Z.useState)(""), de = I.trim().toLocaleLowerCase(), fe = L.trim().toLocaleLowerCase(), R = hn(de ? o.filter((e) => [e.canonical, e.alias].some((e) => e.toLocaleLowerCase().includes(de))) : o, {
		canonical: {
			values: (e) => e.canonical,
			option: (e) => ({ leading: () => /* @__PURE__ */ (0, Q.jsx)(xn, {
				group: or(s, e),
				name: e,
				small: !0
			}) })
		},
		alias: {
			values: (e) => e.alias,
			option: (e, t) => ({ leading: () => /* @__PURE__ */ (0, Q.jsx)(xn, {
				group: or(s, t?.canonical ?? e),
				name: e,
				small: !0
			}) })
		},
		evidence: { values: (e) => Gt(e.evidence_code ?? "", e.evidence, e.evidence_params) }
	}, () => M((e) => ({
		...e,
		pageIndex: 0
	}))), pe = hn(fe ? a.filter((e) => [e.canonical_name, ...e.aliases.map((e) => e.name)].some((e) => e.toLocaleLowerCase().includes(fe))) : a, {
		canonical: {
			values: (e) => e.canonical_name,
			option: (e, t) => ({ leading: () => /* @__PURE__ */ (0, Q.jsx)(xn, {
				group: or(s, e, t?.canonical_key),
				name: e,
				small: !0
			}) })
		},
		aliases: {
			values: (e) => e.aliases.map((e) => e.name),
			option: (e, t) => ({ leading: () => /* @__PURE__ */ (0, Q.jsx)(xn, {
				group: or(s, t?.canonical_name ?? e, t?.canonical_key),
				name: e,
				small: !0
			}) })
		}
	}, () => P((e) => ({
		...e,
		pageIndex: 0
	}))), me = {
		...j,
		pageIndex: Math.min(j.pageIndex, Math.max(0, Math.ceil(R.items.length / j.pageSize) - 1))
	}, he = {
		...N,
		pageIndex: Math.min(N.pageIndex, Math.max(0, Math.ceil(pe.items.length / N.pageSize) - 1))
	}, [ge, B] = (0, Z.useState)(""), [_e, ve] = (0, Z.useState)(""), [V, be] = (0, Z.useState)(""), H = sn({
		mutationFn: async (e) => {
			let t = 0;
			for (let n of e) {
				try {
					await Ne(n.canonical, n.alias);
				} catch (n) {
					throw t && jt(), Error(X("follow:creatorAliases.mergePartialError", {
						error: J(n),
						count: e.length - t
					}));
				}
				t += 1;
			}
			return {
				done: t,
				items: e
			};
		},
		onSuccess: () => {
			B(""), v({}), jt();
		},
		onError: (e) => B(J(e))
	}), xe = sn({
		mutationFn: (e) => Ne(e.canonical, e.alias),
		onSuccess: () => {
			B(""), ve(""), be(""), jt(), u(X("follow:creatorAliases.saved"));
		},
		onError: (e) => B(J(e))
	}), U = sn({
		mutationFn: async (e) => {
			let t = typeof e == "string" ? [e] : e, n = 0;
			try {
				for (let e of t) await Mt(e), n += 1;
			} catch (e) {
				throw Error(X("follow:creatorAliases.removePartialError", {
					error: J(e),
					removed: n,
					count: t.length - n
				}));
			} finally {
				jt();
			}
		},
		onSuccess: (e, t) => {
			B(""), ne({}), typeof t == "string" && u(X("follow:creatorAliases.removed"));
		},
		onError: (e) => B(J(e))
	}), W = {
		receipt: u,
		failure: (e) => B(J(e))
	}, Se = (e, t) => ({
		key: e ? "merge-all" : "merge",
		reversal: "undo",
		label: X(e ? "follow:creatorAliases.mergeAllCount" : "follow:creatorAliases.mergeSelectedCount", { count: t }),
		confirm: (t) => ({
			title: X(e ? "follow:creatorAliases.mergeAllTitle" : "follow:creatorAliases.mergeSelectedTitle"),
			body: X("follow:creatorAliases.mergeBody", {
				count: t.length,
				pairs: bt(t.map((e) => X("follow:creatorAliases.mergePair", {
					alias: At(e.alias),
					canonical: At(e.canonical)
				})))
			}),
			confirmLabel: X(e ? "follow:creatorAliases.mergeAllConfirm" : "follow:creatorAliases.mergeSelectedConfirm")
		}),
		run: async (e) => {
			let { done: t } = await H.mutateAsync([...e]);
			return async () => {
				for (let n of e.slice(0, t)) await Mt(n.alias);
				await jt();
			};
		},
		receipt: (e) => X("follow:creatorAliases.merged", { count: e.length })
	}), De = (e, t) => {
		e.length && Ut(Se(t, e.length), e, W).catch(W.failure);
	}, Oe = {
		key: "remove",
		reversal: "undo",
		label: X("follow:creatorAliases.removeSelectedCount", { count: 0 }),
		confirm: (e) => ({
			title: X("follow:creatorAliases.removeSelectedTitle"),
			body: X("follow:creatorAliases.removeSelectedBody", { count: e.length }),
			items: e.map((e) => e.name),
			confirmLabel: X("follow:creatorAliases.removeSelectedConfirm")
		}),
		run: async (e) => (await U.mutateAsync(e.map((e) => e.name)), async () => {
			for (let t of e) await Ne(t.canonical, t.name);
			await jt();
		}),
		receipt: () => X("follow:creatorAliases.removed")
	}, ke = (e) => void Xe({
		title: X("follow:creatorAliases.removeTitle"),
		body: Qn(e),
		confirmLabel: X("follow:creatorAliases.removeTitle"),
		onConfirm: () => U.mutateAsync(e)
	}), G = (0, Z.useRef)({
		sources: s,
		readOnly: l,
		merging: H.isPending,
		removing: U.isPending,
		merge: De,
		remove: ke,
		rename: g
	});
	G.current = {
		sources: s,
		readOnly: l,
		merging: H.isPending,
		removing: U.isPending,
		merge: De,
		remove: ke,
		rename: g
	};
	let je = (0, Z.useMemo)(() => {
		let e = Ze();
		return e.columns([
			e.display({
				id: "select",
				header: (e) => /* @__PURE__ */ (0, Q.jsx)(Ee, {
					table: e.table,
					label: X("follow:creatorAliases.selectAllPending")
				}),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(f, {
					"data-table-selection": "",
					slot: null,
					isSelected: e.row.getIsSelected(),
					"aria-label": X("follow:creatorAliases.selectPendingRow", {
						alias: e.row.original.alias,
						name: e.row.original.canonical
					}),
					onChange: (t) => e.row.toggleSelected(t)
				})
			}),
			e.accessor("canonical", {
				header: X("follow:creatorAliases.displayName"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(sr, {
					sources: G.current.sources,
					name: e.getValue()
				})
			}),
			e.accessor("alias", {
				header: X("follow:creatorAliases.platformAlias"),
				cell: (e) => e.getValue()
			}),
			e.accessor((e) => Gt(e.evidence_code ?? "", e.evidence, e.evidence_params), {
				id: "evidence",
				header: X("follow:creatorAliases.evidence"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "text-body-2-regular text-text-secondary",
					children: e.getValue()
				})
			}),
			e.display({
				id: "actions",
				header: X("follow:shared.actions"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(c, {
					variant: "secondary",
					size: "small",
					disabled: G.current.readOnly,
					...K(G.current.merging),
					onClick: () => G.current.merge([e.row.original], !1),
					children: X("follow:shared.merge")
				})
			})
		]);
	}, []), Me = (0, Z.useMemo)(() => {
		let e = Ze();
		return e.columns([
			e.display({
				id: "select",
				header: ({ table: e }) => /* @__PURE__ */ (0, Q.jsx)(Ee, {
					table: e,
					label: X("follow:creatorAliases.selectAllSaved")
				}),
				cell: ({ row: e }) => /* @__PURE__ */ (0, Q.jsx)(f, {
					"data-table-selection": "",
					slot: null,
					"aria-label": X("follow:creatorAliases.selectSavedRow", { name: e.original.canonical_name }),
					isSelected: e.getIsSelected(),
					onChange: (t) => e.toggleSelected(t)
				})
			}),
			e.accessor("canonical_name", {
				id: "canonical",
				header: X("follow:creatorAliases.displayName"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(sr, {
					sources: G.current.sources,
					name: e.getValue(),
					canonicalKey: e.row.original.canonical_key
				})
			}),
			e.accessor("aliases", {
				header: X("follow:creatorAliases.platformAlias"),
				sortFn: (e, t) => e.original.aliases.map((e) => e.name).join(" ").localeCompare(t.original.aliases.map((e) => e.name).join(" "), "zh-CN"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "flex flex-wrap items-center gap-1.5",
					children: e.getValue().map((e) => /* @__PURE__ */ (0, Q.jsxs)("span", {
						className: "inline-flex items-center gap-1 rounded-md bg-background-secondary-default px-1.5 py-1 text-caption-1-medium text-text-secondary",
						children: [e.name, /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "ghost",
							size: "xs",
							iconOnly: !0,
							leadingIcon: z,
							"aria-label": X("follow:creatorAliases.removeAliasNamed", { name: e.name }),
							disabled: G.current.readOnly,
							...K(G.current.removing),
							onClick: () => G.current.remove(e.name)
						})]
					}, e.key))
				})
			}),
			e.display({
				id: "actions",
				header: X("follow:shared.actions"),
				cell: ({ row: e }) => /* @__PURE__ */ (0, Q.jsx)(c, {
					variant: "secondary",
					size: "small",
					disabled: G.current.readOnly,
					"aria-label": X("follow:creatorAliases.renameRowLabel", { name: e.original.canonical_name }),
					onClick: () => G.current.rename(e.original),
					children: X("follow:creatorAliases.rename")
				})
			})
		]);
	}, []), Pe = mn({
		features: $n,
		data: R.items,
		columns: je,
		getRowId: ar,
		state: {
			rowSelection: _,
			sorting: O,
			pagination: me,
			columnOrder: d.columnOrder,
			columnVisibility: d.visibility
		},
		onColumnVisibilityChange: d.change,
		onRowSelectionChange: (e) => {
			re(), v(e);
		},
		onSortingChange: (e) => {
			k(e), M((e) => ({
				...e,
				pageIndex: 0
			}));
		},
		onPaginationChange: M,
		enableRowSelection: !0
	}), Fe = mn({
		features: er,
		data: pe.items,
		columns: Me,
		getRowId: (e) => e.canonical_key,
		state: {
			rowSelection: T,
			sorting: A,
			pagination: he,
			columnOrder: m.columnOrder,
			columnVisibility: m.visibility
		},
		onColumnVisibilityChange: m.change,
		onRowSelectionChange: (e) => {
			D(), ne(e);
		},
		enableRowSelection: !0,
		onSortingChange: (e) => {
			ie(e), P((e) => ({
				...e,
				pageIndex: 0
			}));
		},
		onPaginationChange: P
	}), Ie = o.filter((e) => _[ar(e)]), Le = a.filter((e) => T[e.canonical_key]).flatMap((e) => e.aliases.map((t) => ({
		name: t.name,
		canonical: e.canonical_name
	}))), Re = pn((e) => o.find((t) => ar(t) === e), (e) => {
		let t = Pe.getRow(ar(e));
		return [Vt(t.getIsSelected(), () => t.toggleSelected()), {
			id: "merge",
			label: X("follow:shared.merge"),
			icon: tn,
			disabled: l || H.isPending,
			run: () => De([e], !1)
		}];
	}), Be = pn((e) => a.find((t) => t.canonical_key === e), (e) => {
		let t = Fe.getRow(e.canonical_key), n = e.aliases.map((t) => ({
			name: t.name,
			canonical: e.canonical_name
		}));
		return [
			{
				id: "rename",
				label: X("follow:creatorAliases.rename"),
				icon: y,
				disabled: l,
				run: () => g(e)
			},
			Vt(t.getIsSelected(), () => t.toggleSelected()),
			{
				id: "remove",
				label: X("follow:creatorAliases.removeRowAliases", { count: n.length }),
				icon: C,
				danger: !0,
				disabled: l || U.isPending || !n.length,
				run: async () => {
					await Ut(Oe, n, W);
				}
			}
		];
	}), Ve = K(H.isPending);
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		className: ze({
			padding: "none",
			className: "flex flex-col gap-4 px-6 py-5 max-sm:px-4"
		}),
		children: [
			/* @__PURE__ */ (0, Q.jsx)("h3", {
				className: "text-title-2-medium text-text-primary",
				children: X("follow:creatorAliases.title")
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, Q.jsx)(F, { children: X("follow:creatorAliases.addManually") }), /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2",
					children: [
						/* @__PURE__ */ (0, Q.jsx)(ce, {
							"aria-label": X("follow:creatorAliases.displayName"),
							placeholder: X("follow:creatorAliases.displayNamePlaceholder"),
							value: _e,
							onChange: ve,
							isDisabled: l,
							className: "w-56"
						}),
						/* @__PURE__ */ (0, Q.jsx)(ce, {
							"aria-label": X("follow:creatorAliases.platformAlias"),
							placeholder: X("follow:creatorAliases.platformAlias"),
							value: V,
							onChange: be,
							isDisabled: l,
							className: "w-56"
						}),
						/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "primary",
							disabled: l || !_e.trim() || !V.trim(),
							...K(xe.isPending),
							onClick: () => xe.mutate({
								canonical: _e.trim(),
								alias: V.trim()
							}),
							children: X("follow:creatorAliases.saveAlias")
						})
					]
				})]
			}),
			ge ? /* @__PURE__ */ (0, Q.jsx)(te, { children: ge }) : null,
			o.length ? /* @__PURE__ */ (0, Q.jsxs)("div", {
				"data-table-surface": "",
				className: "flex flex-col gap-2",
				onKeyDown: Re.onKeyDown,
				children: [
					Re.menu,
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						"data-responsive-toolbar": "",
						children: [
							/* @__PURE__ */ (0, Q.jsxs)("div", {
								"data-toolbar-heading": "",
								children: [/* @__PURE__ */ (0, Q.jsx)(F, { children: X("follow:creatorAliases.pending") }), /* @__PURE__ */ (0, Q.jsx)("span", {
									className: "text-body-2-regular text-text-secondary",
									children: X("follow:creatorAliases.groupCount", { count: R.items.length })
								})]
							}),
							/* @__PURE__ */ (0, Q.jsx)("div", {
								"data-toolbar-search": "",
								children: /* @__PURE__ */ (0, Q.jsx)(se, {
									fullWidth: !0,
									label: X("shell:dataTable.searchIn", { label: X("follow:creatorAliases.pendingTable") }),
									value: I,
									onQuery: (e) => {
										le(e), M((e) => ({
											...e,
											pageIndex: 0
										}));
									}
								})
							}),
							/* @__PURE__ */ (0, Q.jsxs)("div", {
								"data-toolbar-actions": "",
								children: [
									/* @__PURE__ */ (0, Q.jsx)(c, {
										variant: "primary",
										size: "small",
										disabled: l || !R.items.length,
										...Ve,
										onClick: () => De(R.items, !0),
										children: X("follow:creatorAliases.mergeAllCount", { count: R.items.length })
									}),
									/* @__PURE__ */ (0, Q.jsx)(S, {
										label: X("follow:creatorAliases.pendingTable"),
										sorting: O,
										options: [
											{
												id: "canonical",
												label: X("follow:creatorAliases.displayName")
											},
											{
												id: "alias",
												label: X("follow:creatorAliases.platformAlias")
											},
											{
												id: "evidence",
												label: X("follow:creatorAliases.evidence")
											}
										],
										onChange: (e) => {
											k(e), M((e) => ({
												...e,
												pageIndex: 0
											}));
										}
									}),
									/* @__PURE__ */ (0, Q.jsx)(we, {
										preferences: d,
										label: X("follow:creatorAliases.pendingTable")
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, Q.jsx)(ye, {
						label: X("follow:creatorAliases.pendingBulkActions"),
						visible: Ie.length > 0,
						count: X("follow:creatorAliases.groupsSelected", { count: Ie.length }),
						actions: [{
							action: Se(!1, Ie.length),
							items: Ie,
							host: W,
							disabled: l || H.isPending
						}],
						children: /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "ghost",
							size: "small",
							onClick: at,
							children: X("follow:shared.clearSelection")
						})
					}),
					/* @__PURE__ */ (0, Q.jsx)(x, {
						ref: ae,
						follow: !0,
						preferences: d,
						onRowClick: (e) => Pe.getRow(e)?.toggleSelected(),
						rectangleSelecting: E,
						onRectangle: H.isPending ? void 0 : (e, t) => Pe.setRowSelection({
							...t ? _ : {},
							...Object.fromEntries(e.map((e) => [e, !0]))
						}),
						children: /* @__PURE__ */ (0, Q.jsxs)(Ce, {
							"aria-label": X("follow:creatorAliases.pendingTable"),
							sortDescriptor: O[0] ? {
								column: O[0].id,
								direction: O[0].desc ? "descending" : "ascending"
							} : void 0,
							onSortChange: (e) => Pe.getColumn(String(e.column))?.toggleSorting(e.direction === "descending"),
							children: [/* @__PURE__ */ (0, Q.jsxs)(i, { children: [Pe.getHeaderGroups()[0].headers.map((e) => /* @__PURE__ */ (0, Q.jsx)(t, {
								id: e.id,
								isRowHeader: e.column.id === "canonical",
								allowsSorting: e.column.getCanSort(),
								...d.columnProps(e.id),
								children: ({ sortDirection: t }) => /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsxs)("span", {
									className: "flex items-center gap-0.5",
									children: [R.header(e.id, String(e.column.columnDef.header)) ?? pt(e.column.columnDef.header, e.getContext()), e.column.getCanSort() ? /* @__PURE__ */ (0, Q.jsx)("span", {
										"data-sort-indicator": !0,
										"data-direction": t || void 0,
										children: /* @__PURE__ */ (0, Q.jsx)(p, {})
									}) : null]
								}), /* @__PURE__ */ (0, Q.jsx)(Te, {
									preferences: d,
									id: e.id
								})] })
							}, e.id)), /* @__PURE__ */ (0, Q.jsx)(t, {
								id: "remaining-space",
								"aria-label": X("follow:shared.rowSpacer"),
								"data-table-space": "",
								width: d.spaceWidth,
								minWidth: 0
							})] }), /* @__PURE__ */ (0, Q.jsx)(e, {
								renderEmptyState: () => X("shell:dataTable.empty"),
								children: Pe.getRowModel().rows.map((e) => /* @__PURE__ */ (0, Q.jsxs)(n, {
									id: e.id,
									"data-board-selected": e.getIsSelected() || void 0,
									"data-work-context-row": e.id,
									onContextMenu: (t) => Re.onContextMenu?.(t, e.original, e.id),
									children: [e.getVisibleCells().map((e) => /* @__PURE__ */ (0, Q.jsx)(r, { children: pt(e.column.columnDef.cell, e.getContext()) }, e.id)), /* @__PURE__ */ (0, Q.jsx)(r, { "data-table-space": "" })]
								}, e.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, Q.jsx)(b, {
						label: X("follow:creatorAliases.pendingTable"),
						unit: X("follow:creatorAliases.groupUnit"),
						total: R.items.length,
						pagination: me,
						onChange: M,
						scrollTarget: ae
					})
				]
			}) : null,
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				"data-table-surface": "",
				className: "flex flex-col gap-2",
				onKeyDown: Be.onKeyDown,
				children: [
					Be.menu,
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						"data-responsive-toolbar": "",
						children: [
							/* @__PURE__ */ (0, Q.jsxs)("div", {
								"data-toolbar-heading": "",
								children: [/* @__PURE__ */ (0, Q.jsx)(F, { children: X("follow:creatorAliases.savedAliases") }), /* @__PURE__ */ (0, Q.jsx)("span", {
									className: "text-body-2-regular text-text-secondary",
									children: X("follow:creatorAliases.groupCount", { count: pe.items.length })
								})]
							}),
							/* @__PURE__ */ (0, Q.jsx)("div", {
								"data-toolbar-search": "",
								children: /* @__PURE__ */ (0, Q.jsx)(se, {
									fullWidth: !0,
									label: X("shell:dataTable.searchIn", { label: X("follow:creatorAliases.saved") }),
									value: L,
									onQuery: (e) => {
										ue(e), P((e) => ({
											...e,
											pageIndex: 0
										}));
									}
								})
							}),
							/* @__PURE__ */ (0, Q.jsxs)("div", {
								"data-toolbar-actions": "",
								children: [/* @__PURE__ */ (0, Q.jsx)(S, {
									label: X("follow:creatorAliases.saved"),
									sorting: A,
									options: [{
										id: "canonical",
										label: X("follow:creatorAliases.displayName")
									}, {
										id: "aliases",
										label: X("follow:creatorAliases.platformAlias")
									}],
									onChange: (e) => {
										ie(e), P((e) => ({
											...e,
											pageIndex: 0
										}));
									}
								}), /* @__PURE__ */ (0, Q.jsx)(we, {
									preferences: m,
									label: X("follow:creatorAliases.saved")
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, Q.jsx)(ye, {
						label: X("follow:creatorAliases.savedBulkActions"),
						visible: Le.length > 0,
						count: X("follow:creatorAliases.aliasesSelected", { count: Le.length }),
						actions: [{
							action: {
								...Oe,
								label: X("follow:creatorAliases.removeSelectedCount", { count: Le.length })
							},
							items: Le,
							host: W,
							disabled: l || U.isPending
						}],
						children: /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "ghost",
							size: "small",
							onClick: at,
							children: X("follow:shared.clearSelection")
						})
					}),
					a.length ? /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsx)(x, {
						ref: oe,
						follow: !0,
						preferences: m,
						onRowClick: (e) => Fe.getRow(e)?.toggleSelected(),
						rectangleSelecting: E,
						onRectangle: U.isPending ? void 0 : (e, t) => Fe.setRowSelection({
							...t ? T : {},
							...Object.fromEntries(e.map((e) => [e, !0]))
						}),
						children: /* @__PURE__ */ (0, Q.jsxs)(Ce, {
							"aria-label": X("follow:creatorAliases.saved"),
							sortDescriptor: A[0] ? {
								column: A[0].id,
								direction: A[0].desc ? "descending" : "ascending"
							} : void 0,
							onSortChange: (e) => Fe.getColumn(String(e.column))?.toggleSorting(e.direction === "descending"),
							children: [/* @__PURE__ */ (0, Q.jsxs)(i, { children: [Fe.getHeaderGroups()[0].headers.map((e) => /* @__PURE__ */ (0, Q.jsx)(t, {
								id: e.id,
								isRowHeader: e.column.id === "canonical",
								allowsSorting: e.column.getCanSort(),
								...m.columnProps(e.id),
								children: ({ sortDirection: t }) => /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsxs)("span", {
									className: "flex items-center gap-0.5",
									children: [pe.header(e.id, String(e.column.columnDef.header)) ?? pt(e.column.columnDef.header, e.getContext()), e.column.getCanSort() ? /* @__PURE__ */ (0, Q.jsx)("span", {
										"data-sort-indicator": !0,
										"data-direction": t || void 0,
										children: /* @__PURE__ */ (0, Q.jsx)(p, {})
									}) : null]
								}), /* @__PURE__ */ (0, Q.jsx)(Te, {
									preferences: m,
									id: e.id
								})] })
							}, e.id)), /* @__PURE__ */ (0, Q.jsx)(t, {
								id: "remaining-space",
								"aria-label": X("follow:shared.rowSpacer"),
								"data-table-space": "",
								width: m.spaceWidth,
								minWidth: 0
							})] }), /* @__PURE__ */ (0, Q.jsx)(e, {
								renderEmptyState: () => X("shell:dataTable.empty"),
								children: Fe.getRowModel().rows.map((e) => /* @__PURE__ */ (0, Q.jsxs)(n, {
									id: e.id,
									"data-board-selected": e.getIsSelected() || void 0,
									"data-work-context-row": e.id,
									onContextMenu: (t) => Be.onContextMenu?.(t, e.original, e.id),
									children: [e.getVisibleCells().map((e) => /* @__PURE__ */ (0, Q.jsx)(r, { children: pt(e.column.columnDef.cell, e.getContext()) }, e.id)), /* @__PURE__ */ (0, Q.jsx)(r, { "data-table-space": "" })]
								}, e.id))
							})]
						})
					}), /* @__PURE__ */ (0, Q.jsx)(b, {
						label: X("follow:creatorAliases.saved"),
						unit: X("follow:creatorAliases.groupUnit"),
						total: pe.items.length,
						pagination: he,
						onChange: P,
						scrollTarget: oe
					})] }) : /* @__PURE__ */ (0, Q.jsx)(ee, {
						size: "compact",
						icon: Ae,
						title: X("follow:creatorAliases.emptyTitle"),
						actions: l ? void 0 : /* @__PURE__ */ (0, Q.jsx)(w, {
							target: `input[aria-label="${X("follow:creatorAliases.displayName")}"]`,
							children: X("follow:creatorAliases.addAlias")
						}),
						children: X("follow:creatorAliases.emptyBody")
					})
				]
			}),
			/* @__PURE__ */ (0, Q.jsx)(Xn, {
				group: h,
				close: () => g(null),
				receipt: u
			})
		]
	});
}
// src/react/follow-manage/feed-sources.tsx
var lr = $t({
	rowPaginationFeature: zt,
	rowSelectionFeature: Bt,
	rowSortingFeature: Ht,
	columnVisibilityFeature: Ye,
	columnOrderingFeature: Je,
	sortedRowModel: q(),
	paginatedRowModel: Qe()
}), ur = () => kt.invalidateQueries({
	queryKey: ne,
	exact: !0
}), $ = (e) => e.name || e.url, dr = (e) => e.kind.startsWith("javdb") ? "javdb" : e.kind.startsWith("dmm") ? "dmm" : fr(e.url);
function fr(e) {
	try {
		return new URL(e).hostname.replace(/^www\./, "");
	} catch {
		return e;
	}
}
function pr({ source: e }) {
	return e.enabled ? e.last_error ? /* @__PURE__ */ (0, Q.jsx)(m, {
		variant: "caption",
		color: "rose",
		children: X("follow:feedSources.fetchFailed")
	}) : e.last_fetched_at ? /* @__PURE__ */ (0, Q.jsx)(m, {
		variant: "caption",
		color: "lime",
		children: X("follow:shared.ok")
	}) : /* @__PURE__ */ (0, Q.jsx)(m, {
		variant: "caption",
		color: "gray",
		children: X("follow:feedSources.notChecked")
	}) : /* @__PURE__ */ (0, Q.jsx)(m, {
		variant: "caption",
		color: "gray",
		children: X("follow:shared.paused")
	});
}
function mr({ source: e }) {
	let t = e.entity_id ? {
		id: e.entity_id,
		has_image: !!e.has_image,
		image_version: e.image_version,
		avatar_focus: e.avatar_focus
	} : null;
	return /* @__PURE__ */ (0, Q.jsx)("span", {
		"aria-hidden": !0,
		className: `relative inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-semibold text-text-secondary ${L}`,
		dangerouslySetInnerHTML: { __html: Re($(e), t, null, "performer") }
	});
}
var hr = (e, t) => e.entity_id !== null && t.has(e.entity_id) && e.page_name && e.page_name !== e.name ? e.page_name : "";
function gr(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
	for (let { entity_id: r } of e) r !== null && (t.has(r) ? n.add(r) : t.add(r));
	return n;
}
function _r(e, t) {
	let n = e.length === 1 ? e[0] : null;
	return Xe({
		title: n ? X("follow:feedSources.removeOne") : X("follow:feedSources.removeMany", { count: e.length }),
		body: n ? X("follow:feedSources.removeOneBody", { name: $(n) }) : X("follow:feedSources.removeManyBody"),
		confirmLabel: X(n ? "follow:feedSources.removeOne" : "follow:feedSources.removeSelected"),
		danger: !0,
		holdToConfirm: !0,
		onConfirm: t
	});
}
function vr({ readOnly: a, toast: o, selection: s }) {
	let l = ln({
		queryKey: ne,
		queryFn: ({ signal: e }) => lt(e)
	}), u = an(), d = gn(k, re), m = l.data, h = (0, Z.useMemo)(() => m?.sources ?? [], [m]), [g, v] = (0, Z.useState)(/* @__PURE__ */ new Set()), y = s?.ids ?? g, w = s?.onChange ?? v, [ee, T] = (0, Z.useState)(1), [A, ie] = dn(k), [j, M] = (0, Z.useState)([]), [N, P] = (0, Z.useState)(""), F = (0, Z.useMemo)(() => {
		let e = N.toLocaleLowerCase();
		return e ? h.filter((t) => [
			$(t),
			t.name,
			t.page_name || "",
			t.entity_name || "",
			t.url
		].join(" ").toLocaleLowerCase().includes(e)) : h;
	}, [h, N]), ae = hn(F, {
		name: {
			values: $,
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(_, { person: {
				...t,
				id: t.entity_id,
				name: e
			} }) })
		},
		kind: {
			values: (e) => qe(e, "kind_label"),
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(H, { site: dr(t) }) })
		},
		origin: {
			values: (e) => fr(e.url),
			option: (e, t) => ({ leading: /* @__PURE__ */ (0, Q.jsx)(H, { site: t ? dr(t) : e }) })
		},
		status: { values: (e) => e.enabled ? e.last_error ? X("follow:feedSources.fetchFailed") : e.last_fetched_at ? X("follow:shared.ok") : X("follow:feedSources.notChecked") : X("follow:shared.paused") },
		interval: { values: (e) => ot(e.interval_minutes) },
		fetched: {
			range: "timestamp",
			value: (e) => e.last_fetched_at ? yn(e.last_fetched_at).getTime() / 1e3 : null
		},
		fresh: {
			range: "count",
			value: (e) => e.last_new_count
		}
	}, () => T(1)), I = Dt(ae.items.length, A, ee);
	(0, Z.useEffect)(() => {
		T((e) => Math.min(e, I.pages));
	}, [I.pages]), (0, Z.useEffect)(() => {
		w((e) => {
			let t = new Set(h.map((e) => e.id)), n = new Set([...e].filter((e) => t.has(e)));
			return n.size === e.size ? e : n;
		});
	}, [h, w]);
	let ce = sn({
		mutationFn: async (e) => {
			let t = await wt(e.ids, 4, async (t) => {
				e.action === "remove" ? await Nt(t) : await Kt(t, e.action === "enabled");
			});
			return {
				...e,
				results: t
			};
		},
		onSuccess: (e) => {
			let t = e.results.filter((e) => !e.ok);
			if (w(/* @__PURE__ */ new Set()), ur(), t.length) {
				let e = t[0];
				u.setError(X("follow:feedSources.writeFailed", {
					count: t.length,
					error: e.ok ? "" : J(e.error)
				}));
			}
		},
		onError: (e) => u.setError(J(e))
	}), le = {
		receipt: o,
		failure: (e) => u.setError(J(e))
	}, L = (e) => ({
		key: e ? "enable" : "pause",
		label: X(e ? "follow:shared.enable" : "follow:shared.pause"),
		reversal: "undo",
		confirm: (t) => ({
			title: X(e ? "follow:feedSources.enableMany" : "follow:feedSources.pauseMany"),
			body: X(e ? "follow:feedSources.enableManyBody" : "follow:feedSources.pauseManyBody", { count: t.length })
		}),
		run: async (t) => {
			let n = t.filter((t) => t.enabled !== e), { results: r } = await ce.mutateAsync({
				ids: n.map((e) => e.id),
				action: e ? "enabled" : "paused"
			}), i = n.filter((e, t) => r[t]?.ok);
			return async () => {
				await wt(i.map((e) => e.id), 4, (t) => Kt(t, !e)), await ur();
			};
		},
		receipt: (t) => X(e ? "follow:feedSources.enabledMany" : "follow:feedSources.pausedMany", { count: t.length })
	}), ue = {
		key: "remove",
		label: X("follow:shared.remove"),
		reversal: "irreversible",
		danger: !0,
		holdToConfirm: !0,
		confirm: (e) => ({
			title: X("follow:feedSources.removeMany", { count: e.length }),
			danger: !0,
			body: X("follow:feedSources.removeManyBody"),
			confirmLabel: X("follow:feedSources.removeSelected")
		}),
		run: async (e) => {
			await ce.mutateAsync({
				ids: e.map((e) => e.id),
				action: "remove"
			});
		},
		receipt: (e) => X("follow:feedSources.removedMany", { count: e.length })
	}, de = (0, Z.useMemo)(() => gr(h), [h]), fe = (0, Z.useRef)(null), z = (0, Z.useRef)({
		readOnly: a,
		shared: de,
		busy: null,
		toggle: () => {},
		fetch: () => {},
		remove: () => {}
	});
	z.current = {
		readOnly: a,
		shared: de,
		busy: u.busy,
		toggle: (e, t) => void u.run(`enabled-${e.id}`, (n) => Kt(e.id, t, n), () => void ur()),
		fetch: (e) => void u.run(`check-${e.id}`, (t) => He(t, [e.id]), () => void ur()),
		remove: (e) => void _r([e], async () => {
			await Nt(e.id), o(X("follow:feedSources.removedOne", { name: $(e) })), ur();
		})
	};
	let he = (0, Z.useMemo)(() => {
		let e = Ze(), t = (e) => () => D[e] || e;
		return e.columns([
			e.display({
				id: "select",
				header: (e) => /* @__PURE__ */ (0, Q.jsx)(Ee, {
					table: e.table,
					label: X("follow:feedSources.selectPage"),
					page: !0
				}),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(f, {
					"data-table-selection": "",
					slot: null,
					isSelected: e.row.getIsSelected(),
					onChange: (t) => e.row.toggleSelected(t),
					"aria-label": X("follow:shared.selectNamed", { name: $(e.row.original) })
				})
			}),
			e.accessor($, {
				id: "name",
				header: t("name"),
				cell: (e) => {
					let t = hr(e.row.original, z.current.shared);
					return /* @__PURE__ */ (0, Q.jsxs)("span", {
						className: "flex items-center gap-2 whitespace-nowrap text-body-medium text-text-primary",
						children: [
							/* @__PURE__ */ (0, Q.jsx)(mr, { source: e.row.original }),
							e.getValue(),
							t ? /* @__PURE__ */ (0, Q.jsx)(Cn, { name: t }) : null
						]
					});
				}
			}),
			e.accessor((e) => qe(e, "kind_label"), {
				id: "kind",
				header: t("kind"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "whitespace-nowrap",
					children: e.getValue()
				})
			}),
			e.accessor((e) => e.url, {
				id: "origin",
				header: t("origin"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsxs)("a", {
					href: e.getValue(),
					target: "_blank",
					rel: "noopener noreferrer",
					title: X("follow:followDetail.viewOnSite"),
					className: "max-w-full text-text-primary underline-offset-2 hover:underline",
					children: [/* @__PURE__ */ (0, Q.jsx)(xe, {
						site: dr(e.row.original),
						label: fr(e.getValue())
					}), /* @__PURE__ */ (0, Q.jsx)(G, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					})]
				})
			}),
			e.accessor((e) => e.last_error ? X("follow:feedSources.fetchFailed") : e.enabled ? X("follow:shared.enabled") : X("follow:shared.paused"), {
				id: "status",
				header: t("status"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(pr, { source: e.row.original })
			}),
			e.accessor((e) => e.interval_minutes, {
				id: "interval",
				header: t("interval"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "whitespace-nowrap",
					children: ot(e.getValue())
				})
			}),
			e.accessor((e) => e.last_fetched_at && Date.parse(e.last_fetched_at) || 0, {
				id: "fetched",
				header: t("fetched"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "whitespace-nowrap tabular-nums",
					children: e.row.original.last_fetched_at ? St(e.row.original.last_fetched_at) : X("follow:feedSources.neverFetched")
				})
			}),
			e.accessor((e) => e.last_new_count, {
				id: "fresh",
				header: t("fresh"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)("span", {
					className: "whitespace-nowrap tabular-nums",
					children: X("follow:feedSources.itemCount", { count: e.getValue() })
				})
			}),
			e.display({
				id: "actions",
				header: t("actions"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, Q.jsx)(Se, {
							"aria-label": X("follow:shared.enableNamed", { name: $(e.row.original) }),
							isSelected: e.row.original.enabled,
							isDisabled: z.current.readOnly,
							onChange: (t) => z.current.toggle(e.row.original, t)
						}),
						/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: et,
							"aria-label": X("follow:feedSources.fetchNamed", { name: $(e.row.original) }),
							disabled: z.current.readOnly,
							...K(z.current.busy === `check-${e.row.original.id}`),
							onClick: () => z.current.fetch(e.row.original)
						}),
						/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: C,
							"aria-label": X("follow:shared.removeNamed", { name: $(e.row.original) }),
							disabled: z.current.readOnly,
							onClick: () => z.current.remove(e.row.original)
						})
					]
				})
			})
		]);
	}, []), ge = (0, Z.useMemo)(() => Object.fromEntries([...y].map((e) => [String(e), !0])), [y]), B = mn({
		features: lr,
		data: ae.items,
		columns: he,
		getRowId: (e) => String(e.id),
		state: {
			rowSelection: ge,
			sorting: j,
			pagination: {
				pageIndex: I.page - 1,
				pageSize: A
			},
			columnOrder: d.columnOrder,
			columnVisibility: d.visibility
		},
		onColumnVisibilityChange: d.change,
		onSortingChange: (e) => {
			M(e), T(1);
		},
		enableRowSelection: !0,
		onRowSelectionChange: (e) => {
			let t = typeof e == "function" ? e(ge) : e, n = new Set(Object.entries(t).filter(([, e]) => e).map(([e]) => Number(e)));
			n.size && s?.onActivate(), w(n);
		}
	}), _e = () => void u.run("check", (e) => He(e), () => void ur()), ve = (e) => {
		s?.onActivate(), w((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), n;
		});
	}, be = h.filter((e) => y.has(e.id)), U = h.filter((e) => e.last_error), W = pn((e) => h.find((t) => String(t.id) === e), (e) => {
		let t = [{
			id: "select",
			label: X(y.has(e.id) ? "follow:shared.clearSelection" : "follow:shared.selectNamed", { name: $(e) }),
			icon: V,
			run: () => ve(e.id)
		}];
		return e.url && t.unshift({
			id: "open",
			label: X("follow:sourceView.openSource"),
			icon: G,
			run: () => {
				window.open(e.url, "_blank", "noopener,noreferrer");
			}
		}), a || t.push({
			id: "fetch",
			label: X("follow:feedSources.fetchNamed", { name: $(e) }),
			icon: et,
			disabled: !!u.busy,
			run: () => z.current.fetch(e)
		}, {
			id: "enabled",
			label: X(e.enabled ? "follow:shared.pause" : "follow:shared.enable"),
			icon: e.enabled ? pe : oe,
			disabled: !!u.busy,
			run: () => z.current.toggle(e, !e.enabled)
		}, {
			id: "remove",
			label: X("follow:shared.removeNamed", { name: $(e) }),
			icon: C,
			danger: !0,
			run: () => z.current.remove(e)
		}), t;
	});
	return m ? /* @__PURE__ */ (0, Q.jsx)("div", {
		className: "flex flex-col gap-3",
		children: /* @__PURE__ */ (0, Q.jsxs)("section", {
			"data-table-surface": "",
			"aria-label": X("follow:feedSources.listLabel"),
			className: ze({
				padding: "none",
				className: E
			}),
			onKeyDown: W.onKeyDown,
			children: [
				W.menu,
				/* @__PURE__ */ (0, Q.jsxs)("div", {
					"data-responsive-toolbar": "",
					children: [
						/* @__PURE__ */ (0, Q.jsxs)("div", {
							"data-toolbar-heading": "",
							children: [/* @__PURE__ */ (0, Q.jsx)("h3", {
								className: "text-title-2-medium text-text-primary",
								children: X("follow:feedSources.title")
							}), /* @__PURE__ */ (0, Q.jsx)("span", {
								className: "text-body-2-regular text-text-secondary",
								children: X("follow:feedSources.summary", {
									count: h.length,
									unread: Number(m.unread) || 0
								})
							})]
						}),
						/* @__PURE__ */ (0, Q.jsx)("div", {
							"data-toolbar-search": "",
							children: /* @__PURE__ */ (0, Q.jsx)(se, {
								fullWidth: !0,
								label: X("follow:feedSources.search"),
								value: N,
								onQuery: (e) => {
									P(e), T(1);
								}
							})
						}),
						/* @__PURE__ */ (0, Q.jsxs)("div", {
							"data-toolbar-actions": "",
							children: [
								/* @__PURE__ */ (0, Q.jsx)(c, {
									onClick: _e,
									disabled: a,
									...K(u.busy === "check"),
									children: X("follow:feedSources.fetchNow")
								}),
								/* @__PURE__ */ (0, Q.jsx)(we, {
									preferences: d,
									label: X("follow:feedSources.title")
								}),
								/* @__PURE__ */ (0, Q.jsx)(S, {
									label: X("follow:feedSources.title"),
									sorting: j,
									onChange: (e) => {
										M(e), T(1);
									},
									options: [
										"name",
										"kind",
										"origin",
										"status",
										"interval",
										"fetched",
										"fresh"
									].map((e) => ({
										id: e,
										label: D[e]
									}))
								})
							]
						})
					]
				}),
				U.length || u.error ? /* @__PURE__ */ (0, Q.jsxs)("div", {
					className: "flex flex-col gap-3",
					children: [U.length ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "error",
						title: X("follow:feedSources.failedTitle", { count: U.length }),
						extra: /* @__PURE__ */ (0, Q.jsx)("ul", {
							className: "flex flex-col gap-0.5 text-body-2-regular",
							children: U.map((e) => /* @__PURE__ */ (0, Q.jsx)("li", {
								className: "min-w-0 truncate",
								title: qe(e, "last_error"),
								children: X("follow:shared.labeled", {
									label: $(e),
									value: it(qe(e, "last_error")) || X("follow:shared.noReason")
								})
							}, e.id))
						}),
						children: X("follow:feedSources.failedBody")
					}) : null, u.error ? /* @__PURE__ */ (0, Q.jsx)(te, { children: u.error }) : null]
				}) : null,
				/* @__PURE__ */ (0, Q.jsx)(ye, {
					visible: be.length > 0,
					label: X("follow:feedSources.bulkActions"),
					count: X("follow:feedSources.selectedCount", { count: be.length }),
					actions: [
						L(!0),
						L(!1),
						ue
					].map((e) => ({
						action: e,
						items: be,
						host: le,
						disabled: a || ce.isPending
					})),
					children: /* @__PURE__ */ (0, Q.jsx)(c, {
						variant: "ghost",
						size: "small",
						onClick: at,
						children: X("follow:shared.clearSelection")
					})
				}),
				h.length ? /* @__PURE__ */ (0, Q.jsx)(x, {
					ref: fe,
					follow: !0,
					preferences: d,
					onRowClick: (e) => ve(Number(e)),
					rectangleSelecting: y.size > 0,
					onRectangle: ce.isPending ? void 0 : (e, t) => B.setRowSelection({
						...t ? ge : {},
						...Object.fromEntries(e.map((e) => [e, !0]))
					}),
					children: /* @__PURE__ */ (0, Q.jsxs)(Ce, {
						"aria-label": X("follow:feedSources.title"),
						sortDescriptor: j[0] ? {
							column: j[0].id,
							direction: j[0].desc ? "descending" : "ascending"
						} : void 0,
						onSortChange: (e) => B.getColumn(String(e.column))?.toggleSorting(e.direction === "descending"),
						children: [/* @__PURE__ */ (0, Q.jsxs)(i, { children: [B.getHeaderGroups()[0].headers.map((e) => {
							let n = pt(e.column.columnDef.header, e.getContext());
							return /* @__PURE__ */ (0, Q.jsx)(t, {
								id: e.id,
								isRowHeader: e.column.id === "name",
								allowsSorting: e.column.getCanSort(),
								...d.columnProps(e.id),
								children: ({ sortDirection: t }) => /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [/* @__PURE__ */ (0, Q.jsxs)("span", {
									className: "flex items-center gap-0.5",
									children: [ae.header(e.id, D[e.id] || e.id) ?? n, e.column.getCanSort() ? /* @__PURE__ */ (0, Q.jsx)("span", {
										"data-sort-indicator": !0,
										"data-direction": t || void 0,
										children: /* @__PURE__ */ (0, Q.jsx)(p, {})
									}) : null]
								}), /* @__PURE__ */ (0, Q.jsx)(Te, {
									preferences: d,
									id: e.id
								})] })
							}, e.id);
						}), /* @__PURE__ */ (0, Q.jsx)(t, {
							id: "remaining-space",
							"aria-label": X("follow:shared.rowSpacer"),
							"data-table-space": "",
							width: d.spaceWidth,
							minWidth: 0
						})] }), /* @__PURE__ */ (0, Q.jsx)(e, {
							renderEmptyState: () => X("shell:dataTable.empty"),
							children: B.getRowModel().rows.map((e) => /* @__PURE__ */ (0, Q.jsxs)(n, {
								id: e.id,
								"data-follow-selected": e.getIsSelected() || void 0,
								"data-work-context-row": e.id,
								onContextMenu: (t) => W.onContextMenu?.(t, e.original, e.id),
								children: [e.getVisibleCells().map((e) => /* @__PURE__ */ (0, Q.jsx)(r, { children: pt(e.column.columnDef.cell, e.getContext()) }, e.id)), /* @__PURE__ */ (0, Q.jsx)(r, { "data-table-space": "" })]
							}, e.id))
						})]
					})
				}) : null,
				h.length ? /* @__PURE__ */ (0, Q.jsx)(b, {
					label: X("follow:feedSources.footerLabel"),
					total: I.total,
					unit: X("follow:feedSources.unit"),
					pagination: {
						pageIndex: I.page - 1,
						pageSize: A
					},
					scrollTarget: fe,
					onChange: (e) => {
						ie(e.pageSize), T(e.pageIndex + 1);
					}
				}) : null,
				/* @__PURE__ */ (0, Q.jsx)("footer", {
					className: O,
					children: /* @__PURE__ */ (0, Q.jsx)("span", {
						role: "status",
						className: "mr-auto text-body-2-regular text-text-secondary",
						children: X("follow:feedSources.footerSummary", {
							unread: Number(m.unread) || 0,
							enabled: h.filter((e) => e.enabled).length,
							total: h.length
						})
					})
				})
			]
		})
	}) : l.error ? /* @__PURE__ */ (0, Q.jsx)(me, {
		titleKey: "follow:feedSources.loadFailed",
		query: l
	}) : /* @__PURE__ */ (0, Q.jsx)("div", {
		role: "status",
		"aria-label": X("follow:feedSources.loading"),
		"data-skeleton": "",
		children: /* @__PURE__ */ (0, Q.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: st() }
		})
	});
}
// src/react/follow-manage/source-list.tsx
var yr = $t({
	rowPaginationFeature: zt,
	rowSelectionFeature: Bt,
	rowSortingFeature: Ht,
	columnVisibilityFeature: Ye,
	columnOrderingFeature: Je,
	paginatedRowModel: Qe()
}), br = Object.fromEntries(Object.entries(d).map(([e, t]) => [t, e])), xr = 740;
function Sr() {
	let [e, t] = (0, Z.useState)(!1), n = (0, Z.useRef)(null), r = (0, Z.useCallback)((e) => {
		if (n.current?.disconnect(), !e) {
			n.current = null;
			return;
		}
		let r = new ResizeObserver(() => t(e.clientWidth < xr));
		r.observe(e), n.current = r, t(e.clientWidth < xr);
	}, []);
	return (0, Z.useEffect)(() => () => n.current?.disconnect(), []), [r, e];
}
var Cr = {
	select: X("follow:shared.select"),
	author: X("follow:shared.creator"),
	source: X("follow:followFeed.filterKindSource"),
	provider: X("follow:shared.site"),
	status: X("follow:shared.status"),
	checked: X("follow:sourceList.colLastChecked"),
	actions: X("follow:shared.actions")
}, wr = Object.entries(Cr).map(([e, t]) => ({
	id: e,
	label: t,
	width: e === "select" ? 48 : e === "source" ? 320 : e === "author" ? 240 : e === "actions" ? 208 : 184,
	min: e === "select" ? 48 : e === "actions" ? 200 : e === "source" ? 320 : 112,
	max: e === "select" ? 48 : e === "source" ? 2e3 : 800,
	flex: e === "source",
	required: e === "select" || e === "source"
})), Tr = "timestamp", Er = Object.entries(Cr).map(([e, t]) => ({
	id: e,
	label: t,
	range: e === "checked" ? Tr : void 0
}));
function Dr(e, t, n, r) {
	let i = [{
		id: "select",
		label: X(t ? "follow:shared.clearSelection" : "follow:shared.selectNamed", { name: e.label }),
		icon: V,
		run: () => n(!t)
	}];
	return e.url && i.unshift({
		id: "open",
		label: X("follow:sourceView.openSource"),
		icon: G,
		run: () => {
			window.open(e.url, "_blank", "noopener,noreferrer");
		}
	}), r.readOnly || i.push({
		id: "check",
		label: X("follow:sourceList.checkNamed", { name: e.label }),
		icon: et,
		disabled: !e.enabled || r.busy,
		run: () => r.check([e.id])
	}, {
		id: "enabled",
		label: X(e.enabled ? "follow:shared.pause" : "follow:shared.enable"),
		icon: e.enabled ? pe : oe,
		run: () => r.toggle(e, !e.enabled)
	}, {
		id: "remove",
		label: X("follow:sourceList.unfollow"),
		icon: C,
		danger: !0,
		run: () => r.remove(e)
	}), i;
}
function Or({ source: e, selected: t, onToggle: n, handlers: r }) {
	let i = vn(), o = () => ({
		key: e.id,
		operations: Dr(e, t, n, r)
	});
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		"data-selected": t || void 0,
		"data-follow-source-row": "",
		"data-rectangle-key": e.id,
		className: "flex min-h-16 flex-wrap items-center gap-3 px-2 py-3 last:rounded-b-lg max-sm:gap-x-2",
		onContextMenu: (e) => i.onContextMenu(e, o()),
		onKeyDown: (e) => {
			(e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && i.onKeyDown(e, o());
		},
		onClick: (e) => {
			Ke(e, e.currentTarget) && n(!t);
		},
		children: [
			i.menu,
			/* @__PURE__ */ (0, Q.jsx)(f, {
				isSelected: t,
				onChange: n,
				"aria-label": X("follow:shared.selectNamed", { name: e.label })
			}),
			/* @__PURE__ */ (0, Q.jsxs)("span", {
				className: "flex min-w-0 grow basis-0 items-center gap-1.5",
				children: [/* @__PURE__ */ (0, Q.jsx)("span", {
					"data-follow-source-site": "",
					className: "flex shrink-0 items-center text-body-medium",
					children: /* @__PURE__ */ (0, Q.jsx)(wn, { provider: e.provider })
				}), /* @__PURE__ */ (0, Q.jsx)(Tn, { source: e })]
			}),
			/* @__PURE__ */ (0, Q.jsx)(a, { children: e.provider_label }),
			/* @__PURE__ */ (0, Q.jsx)(En, { source: e }),
			e.last_error ? /* @__PURE__ */ (0, Q.jsxs)("span", {
				"data-follow-source-error": "",
				className: "flex min-w-0 basis-full gap-3 max-sm:gap-x-2 sm:order-last",
				children: [/* @__PURE__ */ (0, Q.jsx)("span", {
					"aria-hidden": !0,
					className: "w-4 shrink-0"
				}), /* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex min-w-0 grow gap-1.5",
					children: [/* @__PURE__ */ (0, Q.jsx)("span", {
						"aria-hidden": !0,
						className: "w-(--icon-inline) shrink-0 text-body-medium"
					}), /* @__PURE__ */ (0, Q.jsx)("span", {
						className: "min-w-0 grow",
						children: /* @__PURE__ */ (0, Q.jsx)(Sn, { text: qe(e, "last_error") })
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, Q.jsxs)("span", {
				"data-follow-source-controls": "",
				className: "flex w-max max-w-full flex-none flex-wrap items-center gap-1.5 max-sm:w-full",
				children: [
					/* @__PURE__ */ (0, Q.jsx)("span", {
						className: "shrink-0 text-body-2-regular whitespace-nowrap text-text-secondary max-sm:mr-auto max-sm:text-caption-1-regular",
						children: Ge(e)
					}),
					/* @__PURE__ */ (0, Q.jsx)(Se, {
						"aria-label": X("follow:shared.enableNamed", { name: e.label }),
						isSelected: e.enabled,
						isDisabled: r.readOnly,
						onChange: (t) => r.toggle(e, t)
					}),
					/* @__PURE__ */ (0, Q.jsxs)("span", {
						className: "flex shrink-0 items-center gap-1",
						children: [/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: et,
							"aria-label": X("follow:sourceList.checkNamed", { name: e.label }),
							disabled: !e.enabled || r.readOnly,
							...K(r.busy),
							onClick: () => r.check([e.id])
						}), /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: C,
							"aria-label": X("follow:shared.removeNamed", { name: e.label }),
							disabled: r.readOnly,
							onClick: () => r.remove(e)
						})]
					})
				]
			})
		]
	});
}
function kr({ group: e, name: t, open: n, selected: r, handlers: i, onOpen: o, onToggleGroup: s, onToggle: l }) {
	let u = e.map((e) => e.id), d = e.filter((e) => e.enabled).map((e) => e.id), f = e.filter(_t).length, p = bt([...new Set(e.map((e) => e.provider_label || e.provider))]), m = `follow-author-${e[0].id}`, _ = Wt(r, u);
	return /* @__PURE__ */ (0, Q.jsxs)("section", {
		"aria-label": X("follow:sourceList.groupLabel", { name: t }),
		className: ze({
			variant: "raised",
			padding: "none",
			className: "flex flex-col overflow-hidden p-2"
		}),
		children: [/* @__PURE__ */ (0, Q.jsxs)("div", {
			"data-follow-author-header": !0,
			"data-open": n || void 0,
			className: "flex flex-wrap items-center gap-3 px-2 py-2.5",
			children: [
				/* @__PURE__ */ (0, Q.jsx)(xn, {
					group: e,
					name: t
				}),
				/* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex min-w-0 grow basis-0 flex-col gap-1",
					children: [/* @__PURE__ */ (0, Q.jsx)("b", {
						className: "min-w-0 text-body-medium wrap-anywhere text-text-primary",
						children: t
					}), /* @__PURE__ */ (0, Q.jsxs)("span", {
						"data-follow-author-sites": "",
						className: "flex min-w-0 flex-wrap items-center gap-1 text-body-2-regular",
						title: p,
						children: [
							e.map((e) => /* @__PURE__ */ (0, Q.jsx)(wn, { provider: e.provider }, e.id)),
							/* @__PURE__ */ (0, Q.jsx)(a, { children: X("follow:sourceList.providers", { providers: p }) }),
							f ? /* @__PURE__ */ (0, Q.jsx)("span", {
								className: "ml-1 shrink-0 text-text-error-primary",
								children: X("follow:shared.failedCount", { count: f })
							}) : null
						]
					})]
				}),
				/* @__PURE__ */ (0, Q.jsxs)("span", {
					"data-follow-author-controls": "",
					className: "flex flex-none items-center gap-2 max-sm:w-full max-sm:justify-end",
					children: [/* @__PURE__ */ (0, Q.jsx)(c, {
						variant: "secondary",
						size: "small",
						iconOnly: !0,
						leadingIcon: et,
						"aria-label": X("follow:sourceList.checkGroup", { name: t }),
						disabled: !d.length || i.readOnly,
						...K(i.busy),
						onClick: () => i.check(d)
					}), /* @__PURE__ */ (0, Q.jsxs)("span", {
						className: "flex flex-none items-center gap-2",
						children: [/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							leadingIcon: V,
							"aria-pressed": _.all ? "true" : _.some ? "mixed" : "false",
							"aria-label": X(_.all ? "follow:sourceList.deselectGroup" : "follow:sourceList.selectGroup", { name: t }),
							onClick: () => s(!_.all),
							children: _.all ? X("follow:shared.deselectAll") : X("follow:shared.selectAll")
						}), /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							"aria-expanded": n,
							"aria-controls": m,
							leadingIcon: h,
							"aria-label": X(n ? "follow:sourceList.collapseGroup" : "follow:sourceList.expandGroup", { name: t }),
							onClick: () => o(!n),
							children: X(n ? "follow:shared.collapse" : "follow:shared.expand")
						})]
					})]
				})
			]
		}), /* @__PURE__ */ (0, Q.jsx)(g, {
			id: m,
			open: n,
			"data-source-divider": !0,
			children: e.map((e) => /* @__PURE__ */ (0, Q.jsx)(Or, {
				source: e,
				handlers: i,
				selected: r.has(e.id),
				onToggle: (t) => l(e.id, t)
			}, e.id))
		})]
	});
}
function Ar(a) {
	let { data: o, sort: s, dir: l, page: m, layout: g, pageSize: _, selected: y, readOnly: S, onSort: w, onPage: te, onLayout: T, onPageSize: ne, onSelected: E, toast: re, openFollow: D } = a, O = (e, t) => E(/* @__PURE__ */ new Set([...t ? y : [], ...e.map(Number)])), k = un(O, {
		selecting: a.selecting,
		start: "[data-source-divider]"
	}), j = o.sources, M = (0, Z.useMemo)(() => o.author_aliases || [], [o.author_aliases]), N = o.counts || {}, [P, F] = (0, Z.useState)(/* @__PURE__ */ new Set()), ae = (0, Z.useRef)(null), [oe, I] = Sr(), [ce, L] = (0, Z.useState)(""), ue = (0, Z.useMemo)(() => Ie(j, s, l, M), [
		j,
		s,
		l,
		M
	]), de = (0, Z.useMemo)(() => en(ue, s, l, M), [
		ue,
		s,
		l,
		M
	]), [fe, pe] = (0, Z.useState)(""), z = (0, Z.useMemo)(() => {
		let e = fe.toLocaleLowerCase();
		return e ? de.filter((t) => [
			t.author,
			t.source.label,
			t.source.provider_label,
			t.source.url || ""
		].join(" ").toLocaleLowerCase().includes(e)) : de;
	}, [de, fe]), me = hn(z, {
		author: {
			values: (e) => e.author,
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(xn, {
				group: t.group,
				name: e,
				small: !0
			}) })
		},
		source: {
			values: (e) => e.source.label,
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(wn, { provider: t.source.provider }) })
		},
		provider: {
			values: (e) => e.source.provider_label,
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Q.jsx)(wn, { provider: t.source.provider }) })
		},
		status: { values: (e) => Zt(e.source) },
		checked: {
			range: Tr,
			value: (e) => e.source.last_checked_at ? yn(e.source.last_checked_at).getTime() / 1e3 : null
		}
	}, () => te(1)), B = (0, Z.useMemo)(() => {
		let e = new Set(me.items.map((e) => e.source.id));
		return ue.flatMap((t) => {
			let n = t.filter((t) => e.has(t.id));
			return n.length ? [{
				key: String(t[0].author_key || t[0].id),
				name: Le(t, M),
				sources: n
			}] : [];
		});
	}, [
		M,
		me.items,
		ue
	]), { job: V, running: be, outcome: H, start: xe } = on({
		queryKey: A,
		taskKey: ie,
		queryFn: ({ signal: e }) => ct(e),
		start: (e) => Yt(e),
		onError: (e) => L(J(e)),
		onFinish: (e) => {
			jt(), re(e.status === "failed" ? yt(e, "error") || X("follow:followCheck.checkFailed") : Ue(e));
		}
	}), W = (e) => {
		be || xe.isPending || (L(""), xe.mutate(e));
	}, De = (e, t) => E(nn(y, [e], t)), G = (e, t) => E(nn(y, e, t)), Ae = sn({
		mutationFn: (e) => Pt(e),
		onSuccess: (e, t) => {
			tt([t]), E(nn(y, [t], !1)), re(X("follow:sourceList.unfollowed"));
		},
		onError: (e) => L(J(e))
	}), je = sn({
		mutationFn: (e) => qt(e.id, e.enabled),
		onSuccess: (e, t) => {
			Ot(t.id, { enabled: t.enabled }), L("");
		},
		onError: (e) => L(J(e))
	}), Ne = (e) => void Xe({
		title: X("follow:sourceList.unfollow"),
		body: X("follow:sourceList.unfollowBody"),
		confirmLabel: X("follow:sourceList.unfollow"),
		danger: !0,
		holdToConfirm: !0,
		onConfirm: () => Ae.mutateAsync(e.id)
	}), Pe = sn({
		mutationFn: async (e) => {
			let t = await wt(e.ids, 4, async (t) => {
				e.action === "remove" ? await Pt(t) : await qt(t, e.action === "enabled");
			});
			return {
				...e,
				done: e.ids.filter((e, n) => t[n]?.ok),
				results: t
			};
		},
		onSuccess: (e) => {
			if (e.action === "remove") tt(e.done);
			else for (let t of e.done) Ot(t, { enabled: e.action === "enabled" });
			E(nn(y, e.done, !1));
			let t = e.results.filter((e) => !e.ok);
			t.length ? L(X("follow:sourceList.bulkPartialFail", {
				failed: t.length,
				total: e.ids.length,
				error: J(t[0]?.error)
			})) : L("");
		},
		onError: (e) => L(J(e))
	}), Fe = sn({
		mutationFn: Tt,
		onSuccess: (e) => {
			jt(), e.failed ? L(X("follow:sourceList.bulkMarkFailed", {
				failed: e.failed,
				total: e.total,
				error: J(e.error)
			})) : L("");
		},
		onError: (e) => L(J(e))
	}), Re = {
		receipt: re,
		failure: (e) => L(J(e))
	}, He = (e) => ({
		key: e ? "enable" : "pause",
		label: X(e ? "follow:shared.enable" : "follow:shared.pause"),
		reversal: "undo",
		confirm: (t) => ({
			title: X(e ? "follow:sourceList.enableMany" : "follow:sourceList.pauseMany"),
			body: X(e ? "follow:sourceList.enableManyBody" : "follow:sourceList.pauseManyBody", { count: t.length })
		}),
		run: async (t) => {
			let n = t.filter((t) => j.find((e) => e.id === t)?.enabled !== e), { done: r } = await Pe.mutateAsync({
				ids: n,
				action: e ? "enabled" : "paused"
			});
			return async () => {
				await wt(r, 4, (t) => qt(t, !e));
				for (let t of r) Ot(t, { enabled: !e });
			};
		},
		receipt: (t) => X(e ? "follow:sourceList.bulkEnabled" : "follow:sourceList.bulkPaused", { count: t.length })
	}), Ke = {
		key: "delete",
		label: X("follow:shared.delete"),
		reversal: "irreversible",
		danger: !0,
		holdToConfirm: !0,
		confirm: (e) => ({
			title: X("follow:sourceList.deleteManyTitle", { count: e.length }),
			danger: !0,
			body: X("follow:sourceList.deleteManyBody"),
			confirmLabel: X("follow:sourceList.deleteSelected")
		}),
		run: async (e) => {
			await Pe.mutateAsync({
				ids: [...e],
				action: "remove"
			});
		},
		receipt: (e) => X("follow:sourceList.bulkDeleted", { count: e.length })
	}, Je = (e) => {
		let t = [];
		return {
			key: `mark-${e}`,
			label: X(e === "seen" ? "follow:sourceList.markAllWatched" : "follow:sourceList.ignoreAll"),
			reversal: "undo",
			confirm: ([t]) => e === "seen" ? {
				title: X("follow:followDetail.markSeen"),
				body: X("follow:sourceList.markWatchedBody", { count: t })
			} : {
				title: X("follow:sourceList.markIgnored"),
				body: X("follow:sourceList.markIgnoredBody", { count: t }),
				recovery: X("shell:batchFollow.ignoreRecovery")
			},
			run: async () => (t = (await Fe.mutateAsync(e)).marked, async () => {
				await rn(t), await jt();
			}),
			receipt: () => X("follow:sourceList.bulkMarked", { count: t.length })
		};
	}, Ye = (e, t) => je.mutate({
		id: e.id,
		enabled: t
	}), Qe = (0, Z.useRef)({
		check: W,
		toggle: Ye,
		remove: Ne,
		busy: !1,
		readOnly: S
	});
	Qe.current = {
		check: W,
		toggle: Ye,
		remove: Ne,
		busy: be || xe.isPending,
		readOnly: S
	};
	let q = Qe.current, $e = pn((e) => j.find((t) => String(t.id) === e), (e) => Dr(e, y.has(e.id), (t) => De(e.id, t), q)), rt = (0, Z.useMemo)(() => {
		let e = Ze(), t = (e) => () => Cr[e] || e;
		return e.columns([
			e.display({
				id: "select",
				header: (e) => /* @__PURE__ */ (0, Q.jsx)(Ee, {
					table: e.table,
					label: X("follow:sourceList.selectPage"),
					page: !0
				}),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(f, {
					"data-table-selection": "",
					slot: null,
					isSelected: e.row.getIsSelected(),
					onChange: (t) => e.row.toggleSelected(t),
					"aria-label": X("follow:shared.selectNamed", { name: e.row.original.source.label })
				})
			}),
			e.accessor((e) => e.author, {
				id: "author",
				header: t("author"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex min-w-0 items-center gap-2",
					children: [/* @__PURE__ */ (0, Q.jsx)(xn, {
						group: e.row.original.group,
						name: e.row.original.author
					}), /* @__PURE__ */ (0, Q.jsx)("span", {
						className: "min-w-0 break-words",
						children: e.row.original.author
					})]
				})
			}),
			e.accessor((e) => e.source.label, {
				id: "source",
				header: t("source"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex min-w-0 flex-col gap-0.5",
					children: [/* @__PURE__ */ (0, Q.jsx)(Tn, { source: e.row.original.source }), e.row.original.source.last_error ? /* @__PURE__ */ (0, Q.jsx)(Sn, { text: qe(e.row.original.source, "last_error") }) : null]
				})
			}),
			e.accessor((e) => e.source.provider_label, {
				id: "provider",
				header: t("provider"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, Q.jsx)(wn, { provider: e.row.original.source.provider }), e.row.original.source.provider_label]
				})
			}),
			e.display({
				id: "status",
				header: t("status"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsx)(En, { source: e.row.original.source })
			}),
			e.accessor((e) => e.source.last_checked_at || "", {
				id: "checked",
				header: t("checked"),
				cell: (e) => Ge(e.row.original.source)
			}),
			e.display({
				id: "actions",
				header: t("actions"),
				cell: (e) => /* @__PURE__ */ (0, Q.jsxs)("span", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, Q.jsx)(Se, {
							"aria-label": X("follow:shared.enableNamed", { name: e.row.original.source.label }),
							isSelected: e.row.original.source.enabled,
							isDisabled: q.readOnly,
							onChange: (t) => Qe.current.toggle(e.row.original.source, t)
						}),
						/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: et,
							"aria-label": X("follow:sourceList.checkNamed", { name: e.row.original.source.label }),
							disabled: !e.row.original.source.enabled || q.readOnly,
							...K(q.busy),
							onClick: () => Qe.current.check([e.row.original.source.id])
						}),
						/* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: C,
							"aria-label": X("follow:shared.removeNamed", { name: e.row.original.source.label }),
							disabled: q.readOnly,
							onClick: () => Qe.current.remove(e.row.original.source)
						})
					]
				})
			})
		]);
	}, [q]), ot = (0, Z.useMemo)(() => {
		let e = br[s];
		return e ? [{
			id: e,
			desc: l === "desc"
		}] : [];
	}, [s, l]), st = (0, Z.useMemo)(() => Object.fromEntries([...y].map((e) => [String(e), !0])), [y]), Y = g === "table", lt = gn("follow-sources", wr), ut = Dt(Y ? me.items.length : B.length, _, m), dt = mn({
		features: yr,
		data: me.items,
		columns: rt,
		getRowId: (e) => String(e.source.id),
		state: {
			sorting: ot,
			rowSelection: st,
			pagination: {
				pageIndex: ut.page - 1,
				pageSize: _
			},
			columnOrder: lt.columnOrder,
			columnVisibility: lt.visibility
		},
		onColumnVisibilityChange: lt.change,
		manualSorting: !0,
		enableRowSelection: !0,
		onSortingChange: (e) => {
			let t = (typeof e == "function" ? e(ot) : e)[0];
			if (!t) return;
			let n = d[t.id];
			n && w(n, t.desc ? "desc" : "asc");
		},
		onRowSelectionChange: (e) => {
			let t = typeof e == "function" ? e(st) : e;
			E(new Set(Object.entries(t).filter(([, e]) => e).map(([e]) => Number(e))));
		},
		onPaginationChange: (e) => {
			let t = {
				pageIndex: ut.page - 1,
				pageSize: _
			}, n = typeof e == "function" ? e(t) : e;
			n.pageSize === _ ? n.pageIndex !== t.pageIndex && te(n.pageIndex + 1) : ne(n.pageSize);
		}
	}), ft = dt.getRowModel().rows, mt = Y ? ft.map((e) => e.original.source.id) : B.slice(ut.start, ut.end).flatMap(({ sources: e }) => e.map((e) => e.id)), ht = Wt(y, mt), gt = [...y], _t = Ve(H), vt = j.filter((e) => e.enabled && (e.last_status === "error" || e.last_status === "unauthorized")).map((e) => e.id), bt = Be(H), xt = B.length > 0 && B.every(({ key: e }) => P.has(e));
	return /* @__PURE__ */ (0, Q.jsxs)("div", {
		"data-table-surface": Y || void 0,
		className: ze({
			padding: "none",
			className: "flex flex-col gap-4 px-6 py-5 max-sm:px-4"
		}),
		onKeyDown: $e.onKeyDown,
		children: [
			$e.menu,
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				ref: oe,
				"data-follow-toolbar": "",
				"data-responsive-toolbar": "",
				children: [
					/* @__PURE__ */ (0, Q.jsxs)("span", {
						"data-follow-toolbar-heading": "",
						"data-toolbar-heading": "",
						children: [/* @__PURE__ */ (0, Q.jsx)("h3", {
							className: "text-title-2-medium text-text-primary",
							children: X("follow:followManageNav.list")
						}), /* @__PURE__ */ (0, Q.jsx)("span", {
							className: "text-body-2-regular text-text-secondary",
							children: N.new ? X("follow:sourceList.sourceCountUnseen", {
								count: j.length,
								unseen: Number(N.new) || 0
							}) : X("follow:sourceList.sourceCount", { count: j.length })
						})]
					}),
					/* @__PURE__ */ (0, Q.jsx)("div", {
						"data-toolbar-search": "",
						children: /* @__PURE__ */ (0, Q.jsx)(se, {
							fullWidth: !0,
							label: X("follow:sourceList.search"),
							value: fe,
							onQuery: (e) => {
								pe(e), te(1);
							}
						})
					}),
					/* @__PURE__ */ (0, Q.jsxs)("div", {
						"data-follow-toolbar-actions": "",
						"data-toolbar-actions": "",
						children: [
							vt.length ? /* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "secondary",
								disabled: S,
								...K(q.busy),
								onClick: () => W(vt),
								children: X("follow:sourceList.checkFailed")
							}) : null,
							/* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "primary",
								leadingIcon: et,
								disabled: S,
								"aria-label": X("follow:sourceList.checkAll"),
								iconOnly: I,
								...K(q.busy),
								onClick: () => W([]),
								children: X("follow:sourceList.checkAll")
							}),
							/* @__PURE__ */ (0, Q.jsxs)("span", {
								"data-follow-toolbar-controls": "",
								className: "contents",
								children: [
									/* @__PURE__ */ (0, Q.jsxs)("span", {
										"data-button-group": !0,
										role: "group",
										"aria-label": X("follow:sourceList.layout"),
										children: [/* @__PURE__ */ (0, Q.jsx)(c, {
											variant: "ghost",
											iconOnly: !0,
											leadingIcon: ke,
											"aria-label": le[0][1],
											"aria-pressed": !Y,
											onClick: () => T("default")
										}), /* @__PURE__ */ (0, Q.jsx)(c, {
											variant: "ghost",
											iconOnly: !0,
											leadingIcon: nt,
											"aria-label": le[1][1],
											"aria-pressed": Y,
											onClick: () => T("table")
										})]
									}),
									Y ? /* @__PURE__ */ (0, Q.jsx)(we, {
										preferences: lt,
										label: X("follow:sourceList.tableLabel")
									}) : null,
									/* @__PURE__ */ (0, Q.jsxs)("span", {
										className: "flex flex-none items-center gap-2",
										children: [/* @__PURE__ */ (0, Q.jsx)(_e, {
											"aria-label": X("follow:sourceList.sortLabel"),
											prefix: X("follow:shared.sort"),
											selectedKey: s,
											onSelectionChange: (e) => {
												if (e === null) return;
												let t = String(e);
												w(t, he[t]);
											},
											children: ge.map(([e, t]) => /* @__PURE__ */ (0, Q.jsx)(ve, {
												id: e,
												children: t
											}, e))
										}), /* @__PURE__ */ (0, Q.jsx)(c, {
											variant: "secondary",
											iconOnly: !0,
											leadingIcon: U,
											"data-icon-state": l === "asc" ? "a" : "b",
											"aria-label": Jt(s, l),
											onClick: () => w(s, l === "asc" ? "desc" : "asc")
										})]
									}),
									Y ? null : /* @__PURE__ */ (0, Q.jsx)(c, {
										variant: "secondary",
										iconOnly: I,
										leadingIcon: h,
										"aria-expanded": !xt,
										"aria-label": X(xt ? "follow:shared.expandAll" : "follow:shared.collapseAll"),
										onClick: () => F(xt ? /* @__PURE__ */ new Set() : new Set(B.map(({ key: e }) => e))),
										children: X(xt ? "follow:shared.expandAll" : "follow:shared.collapseAll")
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, Q.jsxs)("div", {
				"aria-live": "polite",
				className: "flex flex-col gap-3 empty:hidden",
				children: [
					be ? /* @__PURE__ */ (0, Q.jsx)(Oe, {
						embedded: !0,
						kind: V?.older ? Me("feed-scrape") : Me("follow-check"),
						label: yt(V) || (V?.total ? X(V.older ? "follow:sourceList.backfillProgress" : "follow:sourceList.checkProgress", {
							checked: V.checked || 0,
							count: V.total
						}) : X("follow:sourceList.preparingCheck")),
						value: V?.checked,
						total: V?.total
					}) : null,
					ce ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "error",
						title: X("follow:shared.actionFailed"),
						children: ce
					}) : null,
					!be && H?.results?.length ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "neutral",
						title: X("follow:followFeed.checkResults"),
						children: We(H)
					}) : null,
					_t.length ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "error",
						title: X("follow:sourceList.failedTitle", { count: _t.length }),
						extra: /* @__PURE__ */ (0, Q.jsx)("ul", {
							className: "flex flex-col gap-0.5 text-body-2-regular",
							children: _t.map((e, t) => /* @__PURE__ */ (0, Q.jsx)("li", { children: X("follow:shared.labeled", {
								label: `${e.provider_label || e.provider || ""} ${e.author || e.label || e.ref || ""}`.trim(),
								value: it(e.error || "") || X("follow:shared.noReason")
							}) }, `${e.provider || ""}-${e.ref || t}`))
						}),
						children: X("follow:sourceList.failedBody")
					}) : null,
					bt ? /* @__PURE__ */ (0, Q.jsx)(R, {
						tone: "warning",
						children: X("follow:sourceList.evidenceGap", { error: bt })
					}) : null
				]
			}),
			/* @__PURE__ */ (0, Q.jsx)(ye, {
				label: X("follow:sourceList.bulkActions"),
				visible: gt.length > 0,
				count: X("follow:sourceList.selectedCount", { count: gt.length }),
				actions: [
					He(!0),
					He(!1),
					Ke
				].map((e) => ({
					action: e,
					items: gt,
					host: Re,
					disabled: S || Pe.isPending
				})),
				leading: /* @__PURE__ */ (0, Q.jsx)(c, {
					variant: "secondary",
					size: "small",
					disabled: S,
					...K(q.busy),
					onClick: () => W(gt),
					children: X("follow:sourceList.checkSelected")
				}),
				children: /* @__PURE__ */ (0, Q.jsx)(c, {
					variant: "ghost",
					size: "small",
					onClick: at,
					children: X("follow:shared.clearSelection")
				})
			}),
			Y ? /* @__PURE__ */ (0, Q.jsx)(x, {
				ref: ae,
				follow: !0,
				preferences: lt,
				onRowClick: (e) => De(Number(e), !y.has(Number(e))),
				rectangleSelecting: a.selecting,
				onRectangle: O,
				children: /* @__PURE__ */ (0, Q.jsxs)(Ce, {
					"aria-label": X("follow:sourceList.tableLabel"),
					sortDescriptor: ot[0] ? {
						column: ot[0].id,
						direction: ot[0].desc ? "descending" : "ascending"
					} : void 0,
					onSortChange: (e) => dt.setSorting([{
						id: String(e.column),
						desc: e.direction === "descending"
					}]),
					children: [/* @__PURE__ */ (0, Q.jsxs)(i, { children: [dt.getHeaderGroups()[0].headers.map((e) => {
						let n = e.column.id in d, r = pt(e.column.columnDef.header, e.getContext());
						return /* @__PURE__ */ (0, Q.jsx)(t, {
							id: e.id,
							allowsSorting: n,
							isRowHeader: e.column.id === "source",
							...lt.columnProps(e.id),
							children: ({ sortDirection: t }) => /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [e.id === "select" ? r : n ? /* @__PURE__ */ (0, Q.jsxs)("span", {
								className: "flex items-center gap-0.5",
								children: [me.header(e.id, Cr[e.id] || e.id) ?? r, /* @__PURE__ */ (0, Q.jsx)("span", {
									"data-sort-indicator": !0,
									"data-direction": t || void 0,
									children: /* @__PURE__ */ (0, Q.jsx)(p, {})
								})]
							}) : me.header(e.id, Cr[e.id] || e.id) ?? r, /* @__PURE__ */ (0, Q.jsx)(Te, {
								preferences: lt,
								id: e.id
							})] })
						}, e.id);
					}), /* @__PURE__ */ (0, Q.jsx)(t, {
						id: "remaining-space",
						"aria-label": X("follow:shared.rowSpacer"),
						"data-table-space": "",
						width: lt.spaceWidth,
						minWidth: 0
					})] }), /* @__PURE__ */ (0, Q.jsx)(e, {
						renderEmptyState: () => X("follow:sourceList.pageEmpty"),
						children: ft.map((e) => /* @__PURE__ */ (0, Q.jsxs)(n, {
							id: e.id,
							"data-follow-selected": e.getIsSelected() || void 0,
							"data-work-context-row": e.original.source.id,
							onContextMenu: (t) => $e.onContextMenu?.(t, e.original.source, String(e.original.source.id)),
							children: [e.getVisibleCells().map((e) => /* @__PURE__ */ (0, Q.jsx)(r, { children: pt(e.column.columnDef.cell, e.getContext()) }, e.id)), /* @__PURE__ */ (0, Q.jsx)(r, { "data-table-space": "" })]
						}, e.id))
					})]
				})
			}) : /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [
				/* @__PURE__ */ (0, Q.jsx)(v, {
					filters: me.values,
					columns: Er,
					onRemove: me.clear,
					valueLabel: (e, t) => t || X("cleanup:shared.none")
				}),
				mt.length ? /* @__PURE__ */ (0, Q.jsx)(f, {
					isSelected: ht.all,
					isIndeterminate: ht.some,
					onChange: (e) => G(mt, e),
					"aria-label": X("follow:sourceList.selectPage"),
					children: X("follow:sourceList.selectPageShort")
				}) : null,
				B.length ? null : /* @__PURE__ */ (0, Q.jsx)(ee, {
					icon: u,
					title: X("follow:sourceList.pageEmpty"),
					children: null
				}),
				/* @__PURE__ */ (0, Q.jsx)("div", {
					"data-rectangle-gutter": B.length ? "" : void 0,
					className: "flex flex-col gap-3",
					...k,
					children: B.slice(ut.start, ut.end).map(({ key: e, name: t, sources: n }) => /* @__PURE__ */ (0, Q.jsx)(kr, {
						group: n,
						name: t,
						handlers: q,
						selected: y,
						open: !P.has(e),
						onOpen: (t) => {
							let n = new Set(P);
							t ? n.delete(e) : n.add(e), F(n);
						},
						onToggleGroup: (e) => G(n.map((e) => e.id), e),
						onToggle: De
					}, e))
				})
			] }),
			/* @__PURE__ */ (0, Q.jsx)(b, {
				label: X("follow:followManageNav.list"),
				total: ut.total,
				pagination: {
					pageIndex: ut.page - 1,
					pageSize: _
				},
				scrollTarget: Y ? ae : void 0,
				unit: X(Y ? "follow:followOverview.sourceUnit" : "follow:sourceList.creatorUnit"),
				pageUnit: X(Y ? "follow:followOverview.itemUnit" : "follow:followOverview.creatorUnit"),
				onChange: (e) => {
					e.pageSize === _ ? dt.setPageIndex(e.pageIndex) : dt.setPageSize(e.pageSize);
				}
			}),
			N.new ? /* @__PURE__ */ (0, Q.jsxs)("div", {
				"data-follow-summary": "",
				className: "-mx-6 -mb-5 flex flex-wrap items-center gap-2 border-t border-separator-border rounded-b-2xl bg-card-footer px-6 py-4 max-sm:-mx-4 max-sm:px-4",
				children: [
					/* @__PURE__ */ (0, Q.jsx)("span", {
						className: "mr-auto text-body-2-regular text-text-secondary",
						children: X("follow:sourceList.markSummary", {
							unwatched: Number(N.new) || 0,
							watched: Number(N.seen) || 0,
							saved: Number(N.saved) || 0,
							ignored: Number(N.ignored) || 0
						})
					}),
					/* @__PURE__ */ (0, Q.jsx)(c, {
						variant: "secondary",
						size: "small",
						onClick: D,
						children: X("follow:sourceList.seeUpdates")
					}),
					["seen", "ignored"].map((e) => {
						let t = Je(e);
						return /* @__PURE__ */ (0, Q.jsx)(c, {
							variant: "secondary",
							size: "small",
							disabled: S,
							...K(Fe.isPending),
							onClick: () => void Ut(t, [Number(N.new) || 0], Re).catch(Re.failure),
							children: t.label
						}, e);
					})
				]
			}) : null
		]
	});
}
// node_modules/skullet/dist/index.mjs
var jr = "skullet-reveal", Mr = "skullet-pane", Nr = "skullet-loading", Pr = "skullet-ghost", Fr = "skullet-snapshot", Ir = "skullet-layer", Lr = "skullet-rect", Rr = "skullet-bar", zr = "skullet-inactive", Br = "skullet-exiting", Vr = "skullet-covered", Hr = "skullet-own", Ur = "skullet-ignore", Wr = "skullet-block", Gr = Symbol.for("skullet.ghost"), Kr = Symbol.for("skullet.uncover"), qr = "skullet-status", Jr = "skullet-xray", Yr = "skullet-debug", Xr = "var(--skullet-base, rgb(128 128 128 / 0.2))", Zr = "var(--skullet-highlight, rgb(255 255 255 / 0.12))", Qr = 320, $r = 280, ei = 1e4, ti = {
	shimmer: {
		slow: 4e3,
		fast: 2e3
	},
	pulse: {
		slow: 2400,
		fast: 1200
	}
}, ni = [
	"a",
	"b",
	"code",
	"dd",
	"dt",
	"em",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"i",
	"label",
	"li",
	"p",
	"small",
	"span",
	"strong",
	"td",
	"th",
	"time"
], ri = [
	"audio",
	"canvas",
	"embed",
	"iframe",
	"img",
	"input",
	"object",
	"picture",
	"select",
	"svg",
	"textarea",
	"video"
], ii = ri.join(", "), ai = `
[${jr}] {
  position: relative;
}

skullet-reveal {
  display: block;
}

skullet-reveal[loading]:not(:defined) {
  visibility: hidden;
}

[${Mr}] {
  display: block;
}

[${Nr}] {
  position: relative;
  -webkit-user-select: none;
  user-select: none;
  pointer-events: none;
}

[${zr}] {
  display: none !important;
}

[${Ir}] {
  position: absolute;
  inset: 0;
  overflow: visible;
}

[${Rr}] {
  display: block;
  background-color: ${Xr};
  background-repeat: no-repeat;
}

/* Containers keep their surface; what they hold is drawn by bones, measured before the first paint */
@scope ([${Nr}]) to ([${Hr}], [${Ir}]) {
  :scope,
  :scope * {
    color: transparent !important;
    -webkit-text-fill-color: transparent !important;
    text-shadow: none !important;
    text-decoration-color: transparent !important;
  }

  :scope ::placeholder {
    color: transparent !important;
  }

  /* A line to measure in empty text; content only, never a size, or a dot-sized span would grow round it */
  :scope :is(${ni.join(", ")}):empty:not(svg *)::before {
    content: "000000";
  }

  /* Leaves are drawn by bones, so their own paint never shows; visibility, as measuring reads it */
  :scope :is(:not(:has(*)), ${ii}, [${Vr}], [${Wr}]):not(svg *) {
    visibility: hidden !important;
  }

  /* No script to measure: a bar struck through each line of text instead */
  @media (scripting: none) {
    :scope :not(:has(*)):not(svg *) {
      visibility: visible !important;
    }

    :scope,
    :scope * {
      text-decoration: line-through ${Xr} !important;
      text-decoration-thickness: 0.72em !important;
      text-decoration-skip-ink: none !important;
    }

    :scope :is(${ii}, [${Wr}]):not(svg *) {
      visibility: visible !important;
      background: ${Xr} !important;
    }

    :scope svg * {
      fill: transparent !important;
      stroke: transparent !important;
    }

    :scope :is(img, video) {
      object-position: -100vw 0;
    }
  }
}

/* Read by screen readers in the skeleton's place, never seen */
[${qr}] {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Debug x-ray: the ghost shown through its bones, to see what was measured */
[${Jr}] [${Nr}] [${Pr}],
[${Jr}] [${Nr}] [${Pr}] *:not(svg *) {
  visibility: visible !important;
  color: rgb(255 0 80 / 0.7) !important;
  -webkit-text-fill-color: rgb(255 0 80 / 0.7) !important;
}

/* Lets addStyles see a stylesheet already on the page, from styles.css or a server render */
:root {
  --skullet: 1;
}`, oi = null, si = 0, ci;
function li() {
	si++, !oi && (ci ??= !!getComputedStyle(document.documentElement).getPropertyValue("--skullet"), !ci && (oi = document.createElement("style"), oi.dataset.skullet = "true", oi.textContent = ai, document.head.appendChild(oi)));
}
function ui() {
	si--, !(si > 0 || !oi) && (oi.remove(), oi = null);
}
var di = "\"use strict\";(()=>{var B=\"skullet-ghost\";var D=\"skullet-layer\",L=\"skullet-rect\";var R=\"skullet-covered\",$=\"skullet-own\",v=\"skullet-ignore\",H=\"skullet-block\",I=Symbol.for(\"skullet.ghost\"),G=Symbol.for(\"skullet.uncover\"),P=\"skullet.boot\";var W=\"var(--skullet-base, rgb(128 128 128 / 0.2))\",z=\"var(--skullet-highlight, rgb(255 255 255 / 0.12))\";var F={shimmer:{slow:4e3,fast:2e3},pulse:{slow:2400,fast:1200}},X=[\"a\",\"b\",\"code\",\"dd\",\"dt\",\"em\",\"h1\",\"h2\",\"h3\",\"h4\",\"h5\",\"h6\",\"i\",\"label\",\"li\",\"p\",\"small\",\"span\",\"strong\",\"td\",\"th\",\"time\"],U=[\"audio\",\"canvas\",\"embed\",\"iframe\",\"img\",\"input\",\"object\",\"picture\",\"select\",\"svg\",\"textarea\",\"video\"];var gt,V=()=>gt??(gt=/jsdom/.test(navigator.userAgent)?null:document.createElement(\"canvas\").getContext(\"2d\"));var J=(t,n)=>t?{left:Math.max(t.left,n.left),right:Math.min(t.right,n.right),top:Math.max(t.top,n.top),bottom:Math.min(t.bottom,n.bottom)}:n,A=t=>[[t.left,t.top],[t.right,t.top],[t.right,t.bottom],[t.left,t.bottom]],k=(t,n)=>Math.abs(t[0]-n[0])<1&&Math.abs(t[1]-n[1])<1;function Q(t,n){let e=Math.min(n.right-n.left,n.bottom-n.top),o=r=>r.endsWith(\"%\")?parseFloat(r)/100*e:parseFloat(r)||0;return[o(t.borderTopLeftRadius),o(t.borderTopRightRadius),o(t.borderBottomRightRadius),o(t.borderBottomLeftRadius)]}function bt(t,n,e){let o=J(t,n),r=Q(e,n),c=t?A(t):[],a=A(n),l=A(o).map((f,T)=>k(f,a[T])?r[T]:t&&k(f,c[T])?t.corners[T]:0),{left:s,right:i,top:u,bottom:h}=o;return{left:s,right:i,top:u,bottom:h,corners:l}}function Tt(t,n,e,o){if(!t)return e;let r=A(t),c=A(n).map((l,s)=>t.corners[s]>0&&k(l,r[s]));if(!c.some(Boolean))return e;let a=Q(o,n);return c.map((l,s)=>l?Math.max(a[s],t.corners[s]):a[s]).map(l=>`${l}px`).join(\" \")}var j=(t,n)=>{let e=J(n,t);return e.right-e.left>=2&&e.bottom-e.top>=2?e:null},q={top:\"ascender\",bottom:\"descender\"},C=new Map,tt=t=>[...t.getClientRects?.()??[]];function St(t){let n=`${t.fontStyle} ${t.fontWeight} ${t.fontSize} ${t.fontFamily}`;if(C.has(n))return C.get(n);let e=V(),o=null;if(e){e.font=n;let r=e.measureText(\"H\"),c=a=>e.measureText(a).actualBoundingBoxAscent;o={ascent:r.fontBoundingBoxAscent,descent:r.fontBoundingBoxDescent,ascender:c(\"bdfhkl\"),capHeight:r.actualBoundingBoxAscent,xHeight:c(\"xz\"),descender:e.measureText(\"gjpqy\").actualBoundingBoxDescent}}return C.set(n,o),o}var Y={ascender:\"ascender\",\"cap-height\":\"capHeight\",\"x-height\":\"xHeight\"},K=(t,n,e,o)=>{let r=t.getPropertyValue(n).trim();return e.includes(r)?r:o};function xt(t,n,e){let o=St(n);if(!o){let s=Math.min(e*.72,t.bottom-t.top),i=(t.top+t.bottom)/2;return{barTop:i-s/2,barBottom:i+s/2}}let r=K(n,\"--skullet-text-top\",Object.keys(Y),q.top),c=K(n,\"--skullet-text-bottom\",[\"baseline\",\"descender\"],q.bottom),a=o.ascent+o.descent,l=t.top+(t.bottom-t.top-a)/2+o.ascent;return{barTop:l-o[Y[r]],barBottom:l+(c===\"descender\"?o.descender:0)}}var Et=new Set(U),Rt=new Set(X),et=.4,At=/[,/]\\s*0\\)$/,y=(t,n)=>t!==\"\"&&t!==n,yt=[\"Top\",\"Right\",\"Bottom\",\"Left\"],Mt=t=>yt.every(n=>y(t[`border${n}Style`],\"none\")&&y(t[`border${n}Width`],\"0px\")),Ct=t=>{let[n=0,e=0,o=0,r=0]=(t.replace(/rgba?\\([^)]*\\)|#\\w+/g,\"\").match(/-?[\\d.]+px/g)??[]).map(parseFloat);return t.includes(\"inset\")&&!o&&!r&&n===0!=(e===0)&&Math.abs(n+e)<=2},kt=t=>y(t,\"none\")&&!t.split(/,(?![^(]*\\))/).every(Ct),Ot=t=>y(t.backgroundColor,\"transparent\")&&!At.test(t.backgroundColor)||y(t.backgroundImage,\"none\")||kt(t.boxShadow)||Mt(t),ot=t=>Et.has(t.localName),nt=t=>Rt.has(t.localName)&&!t.firstElementChild&&!t.textContent?.trim(),wt=t=>{let n=document.createTreeWalker(t,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),e=document.createRange(),o=[],r=0;for(;n.nextNode();){let i=n.currentNode;if(i.nodeType===Node.TEXT_NODE){let u=i.parentElement;if(!i.textContent?.trim()||!u)continue;r++;let h=u.getBoundingClientRect();if(h.width<=1||h.height<=1)continue;e.selectNodeContents(i),o.push(tt(e).filter(f=>f.width||f.height))}else nt(i)&&(r++,o.push([...i.getClientRects()]))}if(!o.some(i=>i.length))return r;let c=(parseFloat(getComputedStyle(t).fontSize)||16)*et,a=(i,u)=>Math.min(i.bottom,u.bottom)-Math.max(i.top,u.top)>=Math.min(i.height,u.height)/2&&Math.max(i.left,u.left)-Math.min(i.right,u.right)<=c,l=o.map((i,u)=>u),s=i=>l[i]===i?i:l[i]=s(l[i]);for(let i=0;i<o.length;i++)for(let u=i+1;u<o.length;u++)o[i].some(h=>o[u].some(f=>a(h,f)))&&(l[s(u)]=s(i));return new Set(o.map((i,u)=>s(u))).size},Nt=(t,n)=>t.hasAttribute(H)||ot(t)||Ot(n)&&wt(t)<=1;function _t(t,n){if(parseFloat(n.borderRadius)||!t.parentElement)return n.borderRadius||\"0px\";let e=t.parentElement,o=getComputedStyle(e),r=t.getBoundingClientRect(),c=e.getBoundingClientRect();return Math.abs(r.width-c.width)<1&&Math.abs(r.height-c.height)<1&&o.overflow!==\"visible\"?o.borderRadius:n.borderRadius||\"0px\"}function Z(t){t.sort((e,o)=>e.left-o.left);let n=[];for(let e of t){let o=n.find(r=>{let c=Math.min(r.bottom,e.bottom)-Math.max(r.top,e.top),a=Math.min(r.bottom-r.top,e.bottom-e.top),l=e.left-r.right;return c>=a/2&&l<=Math.max(r.fontSize,e.fontSize)*et});o?(o.left=Math.min(o.left,e.left),o.right=Math.max(o.right,e.right),o.top=Math.min(o.top,e.top),o.bottom=Math.max(o.bottom,e.bottom),o.fontSize=Math.max(o.fontSize,e.fontSize),o.barTop=Math.min(o.barTop,e.barTop),o.barBottom=Math.max(o.barBottom,e.barBottom)):n.push({...e})}return n.map(e=>{let o=e.barBottom-e.barTop;return{x:e.left,y:e.barTop,width:e.right-e.left,height:o,radius:e.radius||`${Math.round(o/3)}px`}})}function rt(t,n,{mark:e=!0,onCovered:o}={}){let r=n.getBoundingClientRect(),c=n.offsetWidth?r.width/n.offsetWidth:1,a=n.offsetHeight?r.height/n.offsetHeight:1,l=m=>({left:(m.left-r.left)/c,right:(m.right-r.left)/c,top:(m.top-r.top)/a,bottom:(m.bottom-r.top)/a}),s=[],i=[],u=new Set,h=document.createRange(),f=(m,g,b)=>{let d=j(m,b);if(!d)return;let p=parseFloat(g.fontSize)||16,M=l(d);i.push({...M,fontSize:p,...xt(M,g,p),radius:g.getPropertyValue(\"--skullet-radius\").trim()})},T=(m,g)=>{let b=m.data.search(/\\S/);if(b<0||!m.parentElement)return;h.setStart(m,b),h.setEnd(m,m.data.trimEnd().length);let d=getComputedStyle(m.parentElement);for(let p of tt(h))f(p,d,g)},_=(m,g)=>{for(let b of m.childNodes){if(b.nodeType===Node.TEXT_NODE){T(b,g);continue}if(b.nodeType!==Node.ELEMENT_NODE)continue;let d=b;if(d.hasAttribute(v)||d.hasAttribute($))continue;let p=getComputedStyle(d);if(p.display===\"none\")continue;if(Nt(d,p)){let E=j(d.getBoundingClientRect(),g);if(E){let S=l(E);s.push({x:S.left,y:S.top,width:S.right-S.left,height:S.bottom-S.top,radius:Tt(g,E,_t(d,p),p)})}ot(d)||u.add(d);continue}if(nt(d)){for(let E of d.getClientRects())f(E,p,g);continue}let M=p.overflowX!==\"visible\"||p.overflowY!==\"visible\";_(d,M?bt(g,d.getBoundingClientRect(),p):g)}};if(_(t,null),o?.(u),!e)return[...s,...Z(i)];for(let m of t.querySelectorAll(`[${R}]`))u.has(m)||m.removeAttribute(R);for(let m of u)m.hasAttribute(R)||m.setAttribute(R,\"\");return[...s,...Z(i)]}var Bt=t=>typeof matchMedia<\"u\"&&matchMedia(t).matches,Dt=()=>typeof Element<\"u\"&&typeof Element.prototype.animate==\"function\",st=()=>!Dt()||Bt(\"(prefers-reduced-motion: reduce)\");var it=t=>t.getAnimations?.()??[];var Lt=.7,$t=1280,at=320,vt=2.5,Ht=.45,It=[\"shimmer\",\"group-shimmer\",\"pulse\",\"none\"];function lt(t){let n=getComputedStyle(t),e=(c,a,l)=>{let s=n.getPropertyValue(c).trim();return a.includes(s)?s:l},o=e(\"--skullet-animation\",It,\"shimmer\"),r=e(\"--skullet-speed\",[\"slow\",\"fast\"],\"slow\");return{animation:o,duration:F[o===\"pulse\"?\"pulse\":\"shimmer\"][r]}}var w=20,Gt=Math.sin(w*Math.PI/180),ut=Math.cos(w*Math.PI/180),Pt=Gt/ut;var Wt=`${90+w}deg`,O=.85,x=12,ct=t=>(1-Math.cos(Math.PI*t))/2;function zt(t){let n=t*vt,e=(r,c)=>`color-mix(in srgb, ${z} ${(c*100).toFixed(1)}%, transparent) ${(r*t).toFixed(2)}px`,o=[];for(let r=0;r<=x;r++)o.push(e(r/x*O,ct(r/x)));for(let r=1;r<=x;r++)o.push(e(O+r/x*(1-O),ct(1-r/x)));return{width:n/ut,image:`repeating-linear-gradient(${Wt}, ${o.join(\", \")}, transparent ${n.toFixed(2)}px)`}}function Ft(t,n,e=lt(t)){for(let f of it(t))f.cancel();if(t.style.backgroundImage=\"\",t.style.backgroundRepeat=\"\",st()||typeof t.animate!=\"function\"||e.animation===\"none\")return;let o={duration:e.duration,iterations:1/0};if(e.animation===\"pulse\"){t.animate([{opacity:1,easing:\"ease-in-out\"},{opacity:Ht,easing:\"ease-in-out\"},{opacity:1}],o).startTime=0;return}let r=t.getBoundingClientRect(),c=r.left+scrollX,a=e.animation===\"group-shimmer\"?n??{left:c,top:r.top,width:r.width,height:r.height}:{left:0,top:0,width:document.documentElement.clientWidth||innerWidth,height:innerHeight},l=Math.min(Math.max(a.width*.4,80),at),{width:s,image:i}=zt(l),u=c-a.left+(r.top-a.top)*Pt,h=e.duration*Lt/($t+at);t.style.backgroundImage=i,t.style.backgroundSize=`${s}px 100%`,t.style.backgroundRepeat=\"repeat-x\",t.animate([{backgroundPosition:`${-u}px 0`},{backgroundPosition:`${s-u}px 0`}],{duration:s*h,iterations:1/0}).startTime=0}var Xt=t=>t.shadowRoot??t.attachShadow({mode:\"open\"});function mt(t,n){let e=Xt(t),o=t.getBoundingClientRect(),r={left:o.left+scrollX,top:o.top,width:o.width,height:o.height},c=lt(t);for(n.forEach((a,l)=>{let s=e.children[l];s||(s=document.createElement(\"div\"),s.setAttribute(L,\"\"),s.style.cssText=`position:absolute;display:block;pointer-events:none;background-color:${W};background-repeat:no-repeat`,e.append(s)),Object.assign(s.style,{left:`${a.x}px`,top:`${a.y}px`,width:`${a.width}px`,height:`${a.height}px`,borderRadius:a.radius});let i=`${Math.round(r.left+a.x)}|${Math.round(a.y)}|${Math.round(a.height)}|${Math.round(r.left)}|${Math.round(r.width)}|${Math.round(r.height)}|${document.documentElement.clientWidth}|${c.animation}|${c.duration}`;s.dataset.motion!==i&&(s.dataset.motion=i,Ft(s,r,c))});e.children.length>n.length;)e.lastElementChild.remove()}var pt=t=>t.parentElement?`${pt(t.parentElement)} > :nth-child(${[...t.parentElement.children].indexOf(t)+1})`:\":root\";function N(t){let n=t?.previousElementSibling,e=n?.querySelector(`:scope > [${B}]`),o=n?.querySelector(`:scope > [${D}]`);if(!n||!e||!o)return;let r=typeof CSSStyleSheet==\"function\"&&\"replaceSync\"in CSSStyleSheet.prototype?new CSSStyleSheet:null;r&&(document.adoptedStyleSheets=[...document.adoptedStyleSheets,r],n[G]=()=>{document.adoptedStyleSheets=document.adoptedStyleSheets.filter(s=>s!==r)});let c=s=>r?.replaceSync(s.size?`${[...s].map(pt).join(\", \")} { visibility: hidden !important; }`:\"\"),a=()=>{if(!o.isConnected||n[I])return l.disconnect();e.getClientRects().length&&mt(o,rt(e,o,{mark:!1,onCovered:c}))},l=new ResizeObserver(a);l.observe(n),document.fonts?.ready.then(a)}var ht=self,ft=Symbol.for(P),dt=ht[ft];ht[ft]=N;Array.isArray(dt)&&dt.forEach(N);N(document.currentScript);})();", fi = {
	light: {
		base: "rgb(0 0 0 / 0.07)",
		highlight: "rgb(255 255 255 / 0.6)"
	},
	dark: {
		base: "rgb(255 255 255 / 0.08)",
		highlight: "rgb(255 255 255 / 0.1)"
	}
};
({ ...fi });
function pi(e = {}, t = null) {
	let n = {}, r = t && (e[t] ?? fi[t]);
	return r && (n["--skullet-base"] = r.base, n["--skullet-highlight"] = r.highlight), e.radius && (n["--skullet-radius"] = e.radius), e.animation && (n["--skullet-animation"] = e.animation), e.speed && (n["--skullet-speed"] = e.speed), e.text?.top && (n["--skullet-text-top"] = e.text.top), e.text?.bottom && (n["--skullet-text-bottom"] = e.text.bottom), n;
}
var mi = (e) => Object.entries(e).map(([e, t]) => `${e}: ${t};`).join(" ");
function hi({ theme: e = {}, mode: t, text: n, selector: r = ":root" }) {
	let i = {
		...e,
		text: {
			...e.text,
			...n
		}
	}, a = t ?? (e.light || e.dark ? "system" : null), o = pi(i, a === "dark" ? "dark" : a ? "light" : null), s = [];
	if (Object.keys(o).length && s.push(`${r} { ${mi(o)} }`), a === "system") {
		let t = pi({ dark: e.dark }, "dark");
		s.push(`@media (prefers-color-scheme: dark) { ${r} { ${mi(t)} } }`);
	}
	return s.join("\n");
}
var gi = /* @__PURE__ */ new Map(), _i, vi = null, yi = 0;
function bi() {
	try {
		return new URLSearchParams(location.search).has("skullet-debug") || localStorage.getItem("skullet:debug") === "1";
	} catch {
		return !1;
	}
}
var xi = () => _i ??= typeof window < "u" && bi(), Si = (e) => xi() || !!e?.closest(`[${Yr}]`);
function Ci(e) {
	_i = e, e ? Oi() : ki();
}
function wi(e, t) {
	!e || !Si(e) || (gi.set(e, {
		state: "loading",
		source: t
	}), Ei());
}
function Ti(e, t) {
	!e || !Si(e) || (gi.set(e, {
		...gi.get(e),
		state: "shown",
		moved: t
	}), Ei());
}
function Ei() {
	Oi(), cancelAnimationFrame(yi), ji();
}
var Di = "\n:host { all: initial; }\n.box { position: fixed; box-sizing: border-box; border: 1px dashed; border-radius: 4px; }\n.label {\n  position: absolute; left: -1px; bottom: 100%; margin-bottom: 2px;\n  padding: 1px 6px; border-radius: 4px; white-space: nowrap;\n  font: 500 11px/16px ui-monospace, SFMono-Regular, Menlo, monospace; color: #fff;\n}\n.loading { border-color: #3b82f6; } .loading .label { background: #3b82f6; }\n.still { border-color: #22c55e; } .still .label { background: #16a34a; }\n.moved { border-color: #ef4444; border-style: solid; } .moved .label { background: #dc2626; }\n.panel {\n  position: fixed; right: 12px; bottom: 12px; display: flex; gap: 8px; align-items: center;\n  padding: 6px 10px; border-radius: 8px; background: #111; color: #fff; pointer-events: auto;\n  font: 500 12px/16px ui-sans-serif, system-ui, sans-serif; box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);\n}\n.panel label { display: flex; gap: 4px; align-items: center; cursor: pointer; }\n";
function Oi() {
	if (typeof document > "u") return;
	if (!vi?.isConnected) {
		vi = document.createElement("div"), vi.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
		let e = vi.attachShadow({ mode: "open" });
		e.innerHTML = `<style>${Di}</style><div class="boxes"></div>`, document.body.append(vi);
	}
	let e = vi.shadowRoot;
	if (_i && !e.querySelector(".panel")) {
		let t = document.createElement("div");
		t.className = "panel", t.innerHTML = "skullet debug <label><input type=\"checkbox\" class=\"xray\"> x-ray</label>", t.querySelector(".xray").addEventListener("change", (e) => {
			document.documentElement.toggleAttribute(Jr, e.target.checked);
		}), e.append(t);
	}
	yi ||= requestAnimationFrame(ji);
}
function ki() {
	vi?.shadowRoot?.querySelector(".panel")?.remove(), document.documentElement.removeAttribute(Jr), ![...gi.keys()].some((e) => Si(e)) && (cancelAnimationFrame(yi), yi = 0, vi?.remove(), vi = null);
}
var Ai = ({ state: e, source: t, moved: n }) => {
	let r = t ? ` \xB7 ${t}` : "";
	return e === "loading" ? {
		kind: "loading",
		text: `skeleton${r}`
	} : !n || n.width === 0 && n.height === 0 ? {
		kind: "still",
		text: `\u2713 no movement${r}`
	} : {
		kind: "moved",
		text: `\u2717 moved ${n.width}\xD7${n.height}px${r}`
	};
};
function ji() {
	if (yi = 0, !vi?.shadowRoot) return;
	let e = vi.shadowRoot.querySelector(".boxes");
	for (let e of gi.keys()) e.isConnected && Si(e) || gi.delete(e);
	let t = [...gi];
	for (; e.children.length > t.length;) e.lastElementChild.remove();
	t.forEach(([t, n], r) => {
		let i = e.children[r];
		i || (i = e.appendChild(document.createElement("div")), i.innerHTML = "<span class=\"label\"></span>");
		let a = t.getBoundingClientRect(), { kind: o, text: s } = Ai(n);
		i.className = `box ${o}`, Object.assign(i.style, {
			left: `${a.left - 2}px`,
			top: `${a.top - 2}px`,
			width: `${a.width + 4}px`,
			height: `${a.height + 4}px`
		}), i.firstElementChild.textContent = s;
	}), (_i || gi.size) && (yi = requestAnimationFrame(ji));
}
var Mi, Ni = () => Mi ??= /jsdom/.test(navigator.userAgent) ? null : document.createElement("canvas").getContext("2d"), Pi = (e, t) => e ? {
	left: Math.max(e.left, t.left),
	right: Math.min(e.right, t.right),
	top: Math.max(e.top, t.top),
	bottom: Math.min(e.bottom, t.bottom)
} : t, Fi = (e) => [
	[e.left, e.top],
	[e.right, e.top],
	[e.right, e.bottom],
	[e.left, e.bottom]
], Ii = (e, t) => Math.abs(e[0] - t[0]) < 1 && Math.abs(e[1] - t[1]) < 1;
function Li(e, t) {
	let n = Math.min(t.right - t.left, t.bottom - t.top), r = (e) => e.endsWith("%") ? parseFloat(e) / 100 * n : parseFloat(e) || 0;
	return [
		r(e.borderTopLeftRadius),
		r(e.borderTopRightRadius),
		r(e.borderBottomRightRadius),
		r(e.borderBottomLeftRadius)
	];
}
function Ri(e, t, n) {
	let r = Pi(e, t), i = Li(n, t), a = e ? Fi(e) : [], o = Fi(t), s = Fi(r).map((t, n) => Ii(t, o[n]) ? i[n] : e && Ii(t, a[n]) ? e.corners[n] : 0), { left: c, right: l, top: u, bottom: d } = r;
	return {
		left: c,
		right: l,
		top: u,
		bottom: d,
		corners: s
	};
}
function zi(e, t, n, r) {
	if (!e) return n;
	let i = Fi(e), a = Fi(t).map((t, n) => e.corners[n] > 0 && Ii(t, i[n]));
	if (!a.some(Boolean)) return n;
	let o = Li(r, t);
	return a.map((t, n) => t ? Math.max(o[n], e.corners[n]) : o[n]).map((e) => `${e}px`).join(" ");
}
var Bi = (e, t) => {
	let n = Pi(t, e);
	return n.right - n.left >= 2 && n.bottom - n.top >= 2 ? n : null;
}, Vi = {
	top: "ascender",
	bottom: "descender"
}, Hi = /* @__PURE__ */ new Map(), Ui = (e) => [...e.getClientRects?.() ?? []];
function Wi(e) {
	let t = `${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`;
	if (Hi.has(t)) return Hi.get(t);
	let n = Ni(), r = null;
	if (n) {
		n.font = t;
		let e = n.measureText("H"), i = (e) => n.measureText(e).actualBoundingBoxAscent;
		r = {
			ascent: e.fontBoundingBoxAscent,
			descent: e.fontBoundingBoxDescent,
			ascender: i("bdfhkl"),
			capHeight: e.actualBoundingBoxAscent,
			xHeight: i("xz"),
			descender: n.measureText("gjpqy").actualBoundingBoxDescent
		};
	}
	return Hi.set(t, r), r;
}
var Gi = {
	ascender: "ascender",
	"cap-height": "capHeight",
	"x-height": "xHeight"
}, Ki = (e, t, n, r) => {
	let i = e.getPropertyValue(t).trim();
	return n.includes(i) ? i : r;
};
function qi(e, t, n) {
	let r = Wi(t);
	if (!r) {
		let t = Math.min(n * .72, e.bottom - e.top), r = (e.top + e.bottom) / 2;
		return {
			barTop: r - t / 2,
			barBottom: r + t / 2
		};
	}
	let i = Ki(t, "--skullet-text-top", Object.keys(Gi), Vi.top), a = Ki(t, "--skullet-text-bottom", ["baseline", "descender"], Vi.bottom), o = r.ascent + r.descent, s = e.top + (e.bottom - e.top - o) / 2 + r.ascent;
	return {
		barTop: s - r[Gi[i]],
		barBottom: s + (a === "descender" ? r.descender : 0)
	};
}
var Ji = new Set(ri), Yi = new Set(ni), Xi = .4, Zi = /[,/]\s*0\)$/, Qi = (e, t) => e !== "" && e !== t, $i = [
	"Top",
	"Right",
	"Bottom",
	"Left"
], ea = (e) => $i.every((t) => Qi(e[`border${t}Style`], "none") && Qi(e[`border${t}Width`], "0px")), ta = (e) => {
	let [t = 0, n = 0, r = 0, i = 0] = (e.replace(/rgba?\([^)]*\)|#\w+/g, "").match(/-?[\d.]+px/g) ?? []).map(parseFloat);
	return e.includes("inset") && !r && !i && t === 0 != (n === 0) && Math.abs(t + n) <= 2;
}, na = (e) => Qi(e, "none") && !e.split(/,(?![^(]*\))/).every(ta), ra = (e) => Qi(e.backgroundColor, "transparent") && !Zi.test(e.backgroundColor) || Qi(e.backgroundImage, "none") || na(e.boxShadow) || ea(e), ia = (e) => Ji.has(e.localName), aa = (e) => Yi.has(e.localName) && !e.firstElementChild && !e.textContent?.trim(), oa = (e) => {
	let t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n = document.createRange(), r = [], i = 0;
	for (; t.nextNode();) {
		let e = t.currentNode;
		if (e.nodeType === Node.TEXT_NODE) {
			let t = e.parentElement;
			if (!e.textContent?.trim() || !t) continue;
			i++;
			let a = t.getBoundingClientRect();
			if (a.width <= 1 || a.height <= 1) continue;
			n.selectNodeContents(e), r.push(Ui(n).filter((e) => e.width || e.height));
		} else aa(e) && (i++, r.push([...e.getClientRects()]));
	}
	if (!r.some((e) => e.length)) return i;
	let a = (parseFloat(getComputedStyle(e).fontSize) || 16) * Xi, o = (e, t) => Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top) >= Math.min(e.height, t.height) / 2 && Math.max(e.left, t.left) - Math.min(e.right, t.right) <= a, s = r.map((e, t) => t), c = (e) => s[e] === e ? e : s[e] = c(s[e]);
	for (let e = 0; e < r.length; e++) for (let t = e + 1; t < r.length; t++) r[e].some((e) => r[t].some((t) => o(e, t))) && (s[c(t)] = c(e));
	return new Set(r.map((e, t) => c(t))).size;
}, sa = (e, t) => e.hasAttribute(Wr) || ia(e) || ra(t) && oa(e) <= 1;
function ca(e, t) {
	if (parseFloat(t.borderRadius) || !e.parentElement) return t.borderRadius || "0px";
	let n = e.parentElement, r = getComputedStyle(n), i = e.getBoundingClientRect(), a = n.getBoundingClientRect();
	return Math.abs(i.width - a.width) < 1 && Math.abs(i.height - a.height) < 1 && r.overflow !== "visible" ? r.borderRadius : t.borderRadius || "0px";
}
function la(e) {
	e.sort((e, t) => e.left - t.left);
	let t = [];
	for (let n of e) {
		let e = t.find((e) => {
			let t = Math.min(e.bottom, n.bottom) - Math.max(e.top, n.top), r = Math.min(e.bottom - e.top, n.bottom - n.top), i = n.left - e.right;
			return t >= r / 2 && i <= Math.max(e.fontSize, n.fontSize) * Xi;
		});
		e ? (e.left = Math.min(e.left, n.left), e.right = Math.max(e.right, n.right), e.top = Math.min(e.top, n.top), e.bottom = Math.max(e.bottom, n.bottom), e.fontSize = Math.max(e.fontSize, n.fontSize), e.barTop = Math.min(e.barTop, n.barTop), e.barBottom = Math.max(e.barBottom, n.barBottom)) : t.push({ ...n });
	}
	return t.map((e) => {
		let t = e.barBottom - e.barTop;
		return {
			x: e.left,
			y: e.barTop,
			width: e.right - e.left,
			height: t,
			radius: e.radius || `${Math.round(t / 3)}px`
		};
	});
}
function ua(e, t, { mark: n = !0, onCovered: r } = {}) {
	let i = t.getBoundingClientRect(), a = t.offsetWidth ? i.width / t.offsetWidth : 1, o = t.offsetHeight ? i.height / t.offsetHeight : 1, s = (e) => ({
		left: (e.left - i.left) / a,
		right: (e.right - i.left) / a,
		top: (e.top - i.top) / o,
		bottom: (e.bottom - i.top) / o
	}), c = [], l = [], u = /* @__PURE__ */ new Set(), d = document.createRange(), f = (e, t, n) => {
		let r = Bi(e, n);
		if (!r) return;
		let i = parseFloat(t.fontSize) || 16, a = s(r);
		l.push({
			...a,
			fontSize: i,
			...qi(a, t, i),
			radius: t.getPropertyValue("--skullet-radius").trim()
		});
	}, p = (e, t) => {
		let n = e.data.search(/\S/);
		if (n < 0 || !e.parentElement) return;
		d.setStart(e, n), d.setEnd(e, e.data.trimEnd().length);
		let r = getComputedStyle(e.parentElement);
		for (let e of Ui(d)) f(e, r, t);
	}, m = (e, t) => {
		for (let n of e.childNodes) {
			if (n.nodeType === Node.TEXT_NODE) {
				p(n, t);
				continue;
			}
			if (n.nodeType !== Node.ELEMENT_NODE) continue;
			let e = n;
			if (e.hasAttribute(Ur) || e.hasAttribute(Hr)) continue;
			let r = getComputedStyle(e);
			if (r.display === "none") continue;
			if (sa(e, r)) {
				let n = Bi(e.getBoundingClientRect(), t);
				if (n) {
					let i = s(n);
					c.push({
						x: i.left,
						y: i.top,
						width: i.right - i.left,
						height: i.bottom - i.top,
						radius: zi(t, n, ca(e, r), r)
					});
				}
				ia(e) || u.add(e);
				continue;
			}
			if (aa(e)) {
				for (let n of e.getClientRects()) f(n, r, t);
				continue;
			}
			let i = r.overflowX !== "visible" || r.overflowY !== "visible";
			m(e, i ? Ri(t, e.getBoundingClientRect(), r) : t);
		}
	};
	if (m(e, null), r?.(u), !n) return [...c, ...la(l)];
	for (let t of e.querySelectorAll(`[${Vr}]`)) u.has(t) || t.removeAttribute(Vr);
	for (let e of u) e.hasAttribute(Vr) || e.setAttribute(Vr, "");
	return [...c, ...la(l)];
}
var da = (e) => typeof matchMedia < "u" && matchMedia(e).matches, fa = () => typeof Element < "u" && typeof Element.prototype.animate == "function", pa = () => !fa() || da("(prefers-reduced-motion: reduce)"), ma = () => da("(prefers-reduced-transparency: reduce)"), ha = (e) => e.getAnimations?.() ?? [], ga = .7, _a = 1280, va = 320, ya = 2.5, ba = .45, xa = [
	"shimmer",
	"group-shimmer",
	"pulse",
	"none"
];
function Sa(e) {
	let t = getComputedStyle(e), n = (e, n, r) => {
		let i = t.getPropertyValue(e).trim();
		return n.includes(i) ? i : r;
	}, r = n("--skullet-animation", xa, "shimmer"), i = n("--skullet-speed", ["slow", "fast"], "slow");
	return {
		animation: r,
		duration: ti[r === "pulse" ? "pulse" : "shimmer"][i]
	};
}
var Ca = 20, wa = Math.sin(Ca * Math.PI / 180), Ta = Math.cos(Ca * Math.PI / 180), Ea = wa / Ta, Da = Ta, Oa = `${90 + Ca}deg`, ka = .85, Aa = 12, ja = (e) => (1 - Math.cos(Math.PI * e)) / 2;
function Ma(e) {
	let t = e * ya, n = (t, n) => `color-mix(in srgb, ${Zr} ${(n * 100).toFixed(1)}%, transparent) ${(t * e).toFixed(2)}px`, r = [];
	for (let e = 0; e <= Aa; e++) r.push(n(e / Aa * ka, ja(e / Aa)));
	for (let e = 1; e <= Aa; e++) r.push(n(ka + e / Aa * (1 - ka), ja(1 - e / Aa)));
	return {
		width: t / Ta,
		image: `repeating-linear-gradient(${Oa}, ${r.join(", ")}, transparent ${t.toFixed(2)}px)`
	};
}
function Na(e, t, n = Sa(e)) {
	for (let t of ha(e)) t.cancel();
	if (e.style.backgroundImage = "", e.style.backgroundRepeat = "", pa() || typeof e.animate != "function" || n.animation === "none") return;
	let r = {
		duration: n.duration,
		iterations: 1 / 0
	};
	if (n.animation === "pulse") {
		e.animate([
			{
				opacity: 1,
				easing: "ease-in-out"
			},
			{
				opacity: ba,
				easing: "ease-in-out"
			},
			{ opacity: 1 }
		], r).startTime = 0;
		return;
	}
	let i = e.getBoundingClientRect(), a = i.left + scrollX, o = n.animation === "group-shimmer" ? t ?? {
		left: a,
		top: i.top,
		width: i.width,
		height: i.height
	} : {
		left: 0,
		top: 0,
		width: document.documentElement.clientWidth || innerWidth
	}, { width: s, image: c } = Ma(Math.min(Math.max(o.width * .4, 80), va)), l = a - o.left + (i.top - o.top) * Ea, u = n.duration * ga / (_a + va);
	e.style.backgroundImage = c, e.style.backgroundSize = `${s}px 100%`, e.style.backgroundRepeat = "repeat-x", e.animate([{ backgroundPosition: `${-l}px 0` }, { backgroundPosition: `${s - l}px 0` }], {
		duration: s * u,
		iterations: 1 / 0
	}).startTime = 0;
}
function Pa(e) {
	if (pa()) return null;
	let t = Sa(e);
	return t.animation !== "shimmer" && t.animation !== "group-shimmer" ? null : t.duration * ga / (_a + va);
}
var Fa = (e) => e.shadowRoot ?? e.attachShadow({ mode: "open" }), Ia = (e) => e.shadowRoot ? [...e.shadowRoot.children] : [];
function La(e, t) {
	let n = Fa(e), r = e.getBoundingClientRect(), i = {
		left: r.left + scrollX,
		top: r.top,
		width: r.width,
		height: r.height
	}, a = Sa(e);
	for (t.forEach((e, t) => {
		let r = n.children[t];
		r || (r = document.createElement("div"), r.setAttribute(Lr, ""), r.style.cssText = `position:absolute;display:block;pointer-events:none;background-color:${Xr};background-repeat:no-repeat`, n.append(r)), Object.assign(r.style, {
			left: `${e.x}px`,
			top: `${e.y}px`,
			width: `${e.width}px`,
			height: `${e.height}px`,
			borderRadius: e.radius
		});
		let o = `${Math.round(i.left + e.x)}|${Math.round(e.y)}|${Math.round(e.height)}|${Math.round(i.left)}|${Math.round(i.width)}|${Math.round(i.height)}|${document.documentElement.clientWidth}|${a.animation}|${a.duration}`;
		r.dataset.motion !== o && (r.dataset.motion = o, Na(r, i, a));
	}); n.children.length > t.length;) n.lastElementChild.remove();
}
var Ra = 150, za = 120, Ba = 72, Va = 3, Ha = 60, Ua = 150, Wa = 400, Ga = 1.5, Ka = 1e3, qa = 1e3, Ja = /* @__PURE__ */ new Set([
	"filter",
	"transform",
	"translate",
	"scale",
	"rotate",
	"clipPath",
	"easing",
	"composite"
]), Ya = -1 / 0, Xa = !1;
function Za() {
	if (!(Xa || typeof addEventListener > "u")) {
		Xa = !0;
		for (let e of [
			"wheel",
			"touchmove",
			"keydown"
		]) addEventListener(e, () => Ya = performance.now(), {
			passive: !0,
			capture: !0
		});
	}
}
var Qa = /* @__PURE__ */ new WeakMap();
function $a(e, { served: t, refetch: n }) {
	Za();
	let r = Qa.get(e)?.since ?? performance.now();
	Qa.set(e, {
		since: t ? -1 / 0 : r,
		refetch: n
	});
}
function eo(e) {
	let t = [], n = (e) => {
		for (let r of e.children) {
			let e = [...r.childNodes].some((e) => e.nodeType === Node.TEXT_NODE && e.textContent?.trim());
			!r.firstElementChild || e || r.localName === "svg" ? t.push(r) : n(r);
		}
	};
	return n(e), t;
}
function to(e, t) {
	for (let n = e; n && n !== t; n = n.parentElement) {
		let e = n.parentElement;
		if (!e) break;
		if ([...e.children].filter((e) => e.localName === n.localName && e.className === n.className).length >= 3) return n;
	}
	return e;
}
var no = (e, t) => {
	let n = t.left + t.width / 2, r = t.top + t.height / 2;
	return n >= e.left && n <= e.right && r >= e.top && r <= e.bottom;
};
function ro(e) {
	let { left: t, top: n, right: r, bottom: i } = e.getBoundingClientRect();
	for (let a of e.querySelectorAll(`:scope > [${Br}]`)) {
		let e = a.getBoundingClientRect();
		t = Math.min(t, e.left), n = Math.min(n, e.top), r = Math.max(r, e.right), i = Math.max(i, e.bottom);
	}
	return new DOMRect(t, n, r - t, i - n);
}
var io = (e, t) => Math.min(Math.max(e, 0), t), ao = -1 / 0;
function oo(e, t, n, r, i) {
	let a = performance.now();
	a - ao > Ua && (ao = a);
	let o = a - ao, s = t.getBoundingClientRect(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = (e) => parseFloat(getComputedStyle(e).fontSize) || 16;
	for (let t of eo(e)) {
		let n = to(t, e), r = c.get(n);
		r || (r = {
			rect: n.getBoundingClientRect(),
			size: 0
		}, c.set(n, r));
		let i = u(t);
		r.size = Math.max(r.size, i), l.set(t, {
			unit: r,
			size: i
		});
	}
	let d = (e) => {
		let t = n(e);
		return t === null ? null : io(t, Ka) + Math.max(r.delay ?? 0, 0);
	};
	return {
		kind: "sequence",
		duration: i,
		enter: r.enter,
		pieceDelay: (e) => {
			let t = l.get(e);
			return t ? d({
				rect: e.getBoundingClientRect(),
				unit: t.unit.rect,
				secondary: t.size < t.unit.size,
				reveal: s,
				late: o
			}) : null;
		},
		boneDelay: (e) => {
			let t = [...c.values()].find((t) => no(t.rect, e));
			return d({
				rect: e,
				unit: t?.rect ?? null,
				secondary: !!t && e.height < t.size * .8,
				reveal: s,
				late: o
			});
		}
	};
}
function so(e, t) {
	if (!e) return;
	let n = {};
	for (let [r, i] of Object.entries(e)) Ja.has(r) ? n[r] = i : r !== "opacity" && t(r);
	return n;
}
function co(e, t, n, r = () => {}) {
	let i = Qa.get(t);
	Qa.delete(t);
	let a = n;
	for (; a.choose;) {
		let { choose: n, ...r } = a;
		a = {
			...r,
			...n({
				content: e,
				reveal: t,
				waited: i ? performance.now() - i.since : 1 / 0,
				input: performance.now() - Ya < Wa,
				refetch: !!i?.refetch,
				height: e.getBoundingClientRect().height,
				pieces: eo(e).length
			})
		};
	}
	let o = io(a.duration ?? 200, qa);
	if (a = {
		...a,
		delay: Math.min(a.delay ?? 0, Ka)
	}, !o) return { kind: "instant" };
	let s = so(a.enter, r);
	if (a.wipe) {
		let e = ro(t);
		if (e.width * e.height <= innerWidth * innerHeight * Ga) return {
			kind: "wipe",
			wipe: a.wipe,
			start: performance.now() + (a.delay ?? 0),
			duration: o,
			reveal: e,
			enter: s
		};
	} else if (typeof a.order == "function") return oo(e, t, a.order, {
		...a,
		enter: s
	}, o);
	return {
		kind: "together",
		delay: Math.max(a.delay ?? 0, 0),
		duration: o,
		enter: s
	};
}
var lo = ({ rect: e, reveal: t }) => {
	let n = (e.top - t.top) / Math.max(t.height, 1), r = (e.left - t.left) / Math.max(t.width, 1);
	return io(n * .8 + r * .2, 1) * Qr;
}, uo = (e) => e.bottom > 0 && e.top < innerHeight, fo = ({ rect: e, unit: t, secondary: n, late: r }) => {
	if (!t) return uo(e) ? 0 : null;
	if (!uo(t)) return null;
	let i = io(t.top / innerHeight, 1) * Qr;
	return Math.max(i - r, 0) + (n ? Ha : 0);
}, po = { duration: 0 }, mo = { order: "together" }, ho = { order: lo }, go = (e) => e.input || e.waited < Ra ? po : e.refetch ? {
	order: "together",
	duration: za
} : null, _o = (e) => e.height < Ba || e.pieces <= Va ? mo : { order: fo }, vo = {
	hold: Ra,
	choose: (e) => go(e) ?? _o(e)
}, yo = new Set(ri), bo = "script, noscript, template, base, meta, link", xo = /* @__PURE__ */ new Set([
	"iframe",
	"object",
	"embed"
]), So = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"sizes",
	"poster",
	"data",
	"srcdoc",
	"action",
	"formaction",
	"value",
	"alt",
	Vr
]), Co = (e) => e.replace(/[A-Z]/g, "X").replace(/[a-z]/g, "x").replace(/\d/g, "0");
function wo(e, t) {
	let n = Co(t.data);
	t.data = n;
	let r = e.parentElement, i = Ni();
	if (!r || !i || !n.trim()) return;
	let a = getComputedStyle(r);
	i.font = `${a.fontStyle} ${a.fontWeight} ${a.fontSize} ${a.fontFamily}`;
	let o = (e) => {
		let t = e.replace(/\s+/g, " ");
		return a.textTransform === "uppercase" ? t.toUpperCase() : a.textTransform === "lowercase" ? t.toLowerCase() : t;
	}, s = (i.measureText(o(e.data)).width - i.measureText(o(n)).width) / o(n).length;
	if (Math.abs(s) < .01) return;
	let c = document.createElement("span");
	c.style.letterSpacing = `${(parseFloat(a.letterSpacing) || 0) + s}px`, t.replaceWith(c), c.append(t);
}
function To(e) {
	for (let t of e.querySelectorAll(bo)) t.remove();
	for (let t of e.querySelectorAll("*")) if (xo.has(t.localName)) {
		let e = document.createElement("span");
		e.style.cssText = t.getAttribute("style") ?? "", e.style.display ||= "inline-block", t.replaceWith(e);
	} else {
		for (let { name: e, value: n } of [...t.attributes]) {
			let r = e.toLowerCase();
			(r.startsWith("on") || So.has(r) || r.endsWith("href") && /^\s*javascript:/i.test(n)) && t.removeAttribute(e);
		}
		t.localName === "img" && t.setAttribute("alt", "");
	}
	for (let t of e.querySelectorAll("video source, picture source")) t.remove();
}
function Eo(e, t) {
	let n = e.cloneNode(!0), r = NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, i = document.createTreeWalker(e, r), a = document.createTreeWalker(n, r), o = [], s = [];
	for (; i.nextNode() && a.nextNode();) {
		let e = i.currentNode, n = a.currentNode;
		e.nodeType === Node.TEXT_NODE ? t && o.push([e, n]) : (yo.has(e.localName) || xo.has(e.localName)) && s.push([e, n]);
	}
	for (let [e, t] of s) {
		let n = e.getBoundingClientRect();
		t.style.boxSizing = "border-box", t.style.width = `${n.width}px`, n.width && n.height ? (t.style.maxWidth = "100%", t.style.height = "auto", t.style.aspectRatio = `${n.width} / ${n.height}`) : t.style.height = `${n.height}px`;
	}
	for (let [e, t] of o) wo(e, t);
	return To(n), n.innerHTML;
}
function Do(e) {
	let t = document.createElement("template");
	return t.innerHTML = e, To(t.content), t.content;
}
var Oo = (e, t) => [...e.children].map((e) => {
	let n = [...e.classList].sort().join("."), r = t > 1 && e.firstElementChild ? `(${Oo(e, t - 1)})` : "";
	return `${e.localName}${n ? `.${n}` : ""}${r}`;
}).join(","), ko = (e) => {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = t * 33 ^ e.charCodeAt(n);
	return (t >>> 0).toString(36);
};
function Ao(e) {
	let t = Oo(e, 2);
	return t ? `${location.pathname}|${ko(t)}` : null;
}
var jo = !1;
try {
	jo = !1;
} catch {
	jo = !1;
}
var Mo = jo, No = /* @__PURE__ */ new Set();
function Po(e, t) {
	!Mo || No.has(e) || (No.add(e), console.warn(`[skullet] ${t}`));
}
var Fo = /^(https?:|\/|data:|blob:)/;
function Io(e) {
	return typeof e == "string" ? Fo.test(e) ? "" : Co(e) : Array.isArray(e) ? e.map(Io) : e instanceof Date ? e : e && typeof e == "object" ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, Io(t)])) : e;
}
var Lo = "skullet:shapes", Ro = 2, zo = 50, Bo = 2e4, Vo = /* @__PURE__ */ new Map(), Ho = /* @__PURE__ */ new Map();
function Uo(e, t) {
	return Ho.has(e) || Ho.set(e, /* @__PURE__ */ new Set()), Ho.get(e).add(t), () => Ho.get(e)?.delete(t);
}
function Wo(e) {
	for (let t of Ho.get(e) ?? []) t();
}
function Go() {
	try {
		let e = JSON.parse(localStorage.getItem(Lo) ?? "null");
		return e?.v === Ro ? e.shapes : {};
	} catch {
		return {};
	}
}
function Ko(e) {
	try {
		localStorage.setItem(Lo, JSON.stringify({
			v: Ro,
			shapes: e
		}));
	} catch {}
}
function qo(e, t) {
	Vo.set(e, Eo(t, !1));
	let n = Eo(t, !0);
	if (n.length > Bo) return;
	let r = Go();
	delete r[e], r[e] = n;
	let i = Object.keys(r);
	for (let e of i.slice(0, i.length - zo)) delete r[e];
	Ko(r);
}
function Jo(e) {
	return Vo.get(e) ?? Go()[e] ?? null;
}
var Yo = [
	100,
	90,
	60
].map((e) => `<div ${Wr} style="width:${e}%;height:0.75em;margin:0.5em 0;border-radius:0.25em"></div>`).join(""), Xo = new WeakSet(typeof document > "u" ? [] : document.querySelectorAll(`[${Nr}]`)), Zo = /* @__PURE__ */ new WeakMap();
function Qo(e) {
	if (!e) return;
	let t = Zo.get(e);
	return Zo.delete(e), t;
}
function $o(e, t) {
	for (let n of e.children) if (n.hasAttribute(t)) return n;
	let n = document.createElement("div");
	return n.setAttribute(t, ""), e.append(n), n;
}
var es = (e) => !!e.firstElementChild || !!e.textContent?.trim(), ts = class {
	constructor(e, t = {}) {
		this.root = e, this.options = t, li(), e[Gr] = !0, e.setAttribute(Nr, ""), e.setAttribute("aria-hidden", "true"), e.inert = !0, this.ghost = $o(e, Pr), this.snapshot = $o(e, Fr), this.layer = $o(e, Ir), this.hadContent = es(this.ghost);
		let n = e.closest(`[${jr}]`);
		n && $a(n, {
			served: Xo.has(e),
			refetch: !!t.refetch && this.hadContent
		}), this.choose(), this.measure(), e[Kr]?.(), this.mutations = new MutationObserver(this.schedule), this.mutations.observe(this.ghost, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0
		}), this.resize = typeof ResizeObserver > "u" ? null : new ResizeObserver(this.schedule), this.resize?.observe(e), e.addEventListener("load", this.schedule, !0), addEventListener("resize", this.schedule), document.fonts?.ready.then(this.schedule);
	}
	root;
	options;
	ghost;
	snapshot;
	layer;
	source = null;
	hadContent = !1;
	frame = 0;
	mutations;
	resize;
	schedule = () => {
		this.root.closest(`[${Br}]`) || (cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(() => {
			let e = es(this.ghost);
			e !== this.hadContent && (this.hadContent = e, this.choose()), this.measure();
		}));
	};
	choose() {
		let e = "fallback", t = null, n = this.options.exact || Xo.has(this.root), r = !!this.ghost.querySelector(`[${Hr}]`);
		if ((n || r) && this.hadContent) e = "ghost";
		else {
			let n = this.options.id ?? Ao(this.ghost);
			n && (Wo(n), t = Jo(n)), t ? e = "recall" : this.hadContent && (e = "ghost");
		}
		e !== this.source && (e === "recall" && t ? this.snapshot.replaceChildren(Do(t)) : e === "fallback" ? (this.snapshot.innerHTML = Yo, Po(`fallback:${this.options.id}`, `Nothing to draw a skeleton from${this.options.id ? ` for "${this.options.id}"` : ""}. Pass \`sample\` data, or an \`id\` so its shape is remembered after the first load. For a lone placeholder box, use \`SkeletonBox\`.`)) : this.snapshot.replaceChildren()), this.ghost.toggleAttribute(zr, e !== "ghost"), this.snapshot.toggleAttribute(zr, e === "ghost"), this.source = e, wi(this.root.closest(`[${jr}]`), e === "recall" ? "remembered shape" : e === "fallback" ? "fallback" : this.options.exact ? "data" : Xo.has(this.root) ? "server render" : "sample");
	}
	measure() {
		let e = this.source === "ghost" ? this.ghost : this.snapshot;
		La(this.layer, ua(e, this.layer));
		let t = this.root.closest(`[${jr}]`);
		t && Zo.set(t, {
			width: this.root.offsetWidth,
			height: this.root.offsetHeight,
			guessed: !(this.options.exact && this.source === "ghost"),
			images: [...e.querySelectorAll("img")].map((e) => e.getBoundingClientRect().height)
		});
	}
	destroy() {
		cancelAnimationFrame(this.frame), this.mutations.disconnect(), this.resize?.disconnect(), this.root.removeEventListener("load", this.schedule, !0), removeEventListener("resize", this.schedule), ui();
	}
}, ns = 250, rs = class {
	constructor(e, t = {}) {
		this.element = e, this.options = t, this.key = t.id ?? Ao(e), this.untrack = this.key ? Uo(this.key, () => this.save()) : () => {}, (Mo || Si(e)) && this.check(), this.save(), this.mutations = new MutationObserver(this.schedule), this.mutations.observe(e, {
			childList: !0,
			subtree: !0,
			characterData: !0
		}), this.resize = typeof ResizeObserver > "u" ? null : new ResizeObserver(this.schedule), this.resize?.observe(e), e.addEventListener("load", this.schedule, !0);
	}
	element;
	options;
	key;
	timer;
	mutations;
	resize;
	untrack;
	schedule = () => {
		clearTimeout(this.timer), this.timer = setTimeout(() => this.save(), ns);
	};
	save() {
		clearTimeout(this.timer), this.key && this.element.isConnected && this.element.offsetHeight && qo(this.key, this.element);
	}
	check() {
		let { data: e, id: t, rendered: n, sample: r } = this.options, i = t ? `<Skeleton id="${t}">` : "<Skeleton>", a = this.element.closest(`[${jr}]`), o = Qo(a);
		if (!o) return;
		o.guessed && n && !r && e != null && Po(`sample:${this.key}`, `${i} has no \`sample\`, so a first load guesses its shape${t ? "" : " and it can't be remembered"}. Pass this to make it exact:
  sample={${JSON.stringify(Io(e))}}`);
		let s = [...this.element.querySelectorAll("img")].filter((e) => !e.complete);
		Promise.all(s.map((e) => new Promise((t) => {
			e.addEventListener("load", t, { once: !0 }), e.addEventListener("error", t, { once: !0 });
		}))).then(() => {
			if (!this.element.isConnected) return;
			let e = this.element.offsetWidth, t = this.element.offsetHeight;
			if (Ti(a, {
				width: e - o.width,
				height: t - o.height
			}), Math.abs(e - o.width) <= 1 && Math.abs(t - o.height) <= 1) return;
			let r = [...this.element.querySelectorAll("img")].filter((e, t) => (o.images[t] ?? 0) < 1 && e.getBoundingClientRect().height >= 1).map((e) => e.currentSrc.split("/").pop() || "an image");
			r.length ? Po(`unsized:${this.key}`, `${i}'s skeleton had no room for ${r.length === 1 ? "an image" : `${r.length} images`} (${r.slice(0, 3).join(", ")}${r.length > 3 ? ", …" : ""}), so the layout jumped when they loaded. Give each \`width\` and \`height\` attributes, or an \`aspect-ratio\`, so its space is known before it loads.`) : Po(`jump:${this.key}`, o.guessed ? `${i}'s skeleton was ${o.width}\xD7${o.height}px but its content is ${e}\xD7${t}px, so the layout jumped on reveal. ${n ? "Pass `sample` data shaped like the real thing" : "Pass an `id` so its shape is remembered"}, and give images a size.` : `${i}'s skeleton was drawn from the data on screen (${o.width}\xD7${o.height}px), but the new data is ${e}\xD7${t}px, so the layout jumped on reveal. When new data adds to what's shown \u2014 another page of a list \u2014 give the addition a reveal of its own.`);
		});
	}
	destroy() {
		this.save(), clearTimeout(this.timer), this.mutations.disconnect(), this.resize?.disconnect(), this.element.removeEventListener("load", this.schedule, !0), this.untrack();
	}
}, is = () => {}, as = (e) => {
	if (e.loading !== "lazy") return !1;
	let t = e.getBoundingClientRect();
	return t.bottom < -innerHeight || t.top > innerHeight * 2;
}, os = (e) => [...e.querySelectorAll("img")].filter((e) => !e.complete && !as(e));
function ss(e) {
	let t = e.complete ? Promise.resolve() : new Promise((t) => {
		e.addEventListener("load", () => t(), { once: !0 }), e.addEventListener("error", () => t(), { once: !0 });
	});
	return Promise.race([t.then(() => e.decode?.()).then(is, is), new Promise((e) => setTimeout(e, ei))]);
}
var cs = 360, ls = 2, us = 600, ds = 40, fs = ds / Da, ps = 320, ms = 120, hs = .45, gs = (e) => e.left + e.top * Ea, _s = (e) => e.width + e.height * Ea, vs = (e, t) => gs(t) - fs + (_s(t) + 2 * fs) * e, ys = {
	start: -1 / 0,
	origin: 0,
	speed: 1
};
function bs(e) {
	let t = e.querySelector(`:scope > [${Br}] [${Ir}]`), n = t && Pa(t);
	if (!n) return null;
	let r = ro(e);
	if (r.width * r.height > innerWidth * innerHeight * Ga) return null;
	let i = gs(r), a = i + _s(r), o = performance.now(), s = o - ys.start;
	s <= Ua && (i - ys.origin) / ys.speed >= s && (a - ys.origin) / ys.speed - s <= us || (ys = {
		start: o,
		origin: i,
		speed: Math.max(ls / n, (a - i) / cs)
	});
	let { start: c, origin: l, speed: u } = ys;
	return {
		delay: (i - fs - l) / u - (o - c),
		duration: (a - i + 2 * fs) / u
	};
}
var xs = (e) => (t, { rect: n, reveal: r }) => {
	let i = (vs(t, r) - gs(n)) * Da;
	return `linear-gradient(${Oa}, ${Array.from({ length: Aa + 1 }, (t, n) => {
		let r = e ? 1 - ja(n / Aa) : ja(n / Aa), a = -ds + 2 * ds * n / Aa;
		return `rgb(0 0 0 / ${r.toFixed(3)}) ${(i + a).toFixed(2)}px`;
	}).join(", ")})`;
}, Ss = "http://www.w3.org/2000/svg", Cs = null, ws = 0;
function Ts() {
	return Cs?.isConnected || (Cs = document.createElementNS(Ss, "svg"), Cs.setAttribute("aria-hidden", "true"), Cs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden", document.body.append(Cs)), Cs;
}
var Es = (e, t) => {
	let n = document.createElementNS(Ss, e);
	for (let [e, r] of Object.entries(t)) n.setAttribute(e, String(r));
	return n;
}, Ds = {
	mask: xs(!0),
	out: xs(!1),
	effect: (e, { rect: t, reveal: n, progress: r }) => {
		if (ma()) return;
		let i = gs(t), a = _s(t), o = ps / 2 / Da, s = () => vs(r(), n) - i - ms / Da;
		if (s() - o > a) return;
		let c = 2 * o + t.height * Ea, l = c / 2, u = t.height / 2, d = ps / 2 * Da, f = ps / 2 * Ea * Da, p = document.createElement("canvas");
		p.width = Math.ceil(c), p.height = Math.ceil(t.height);
		let m = p.getContext("2d");
		if (!m) return;
		let h = m.createLinearGradient(l - d, u - f, l + d, u + f);
		for (let e = 0; e <= Aa; e++) {
			let t = e / Aa;
			h.addColorStop(t, `rgb(255 255 255 / ${ja(1 - Math.abs(t * 2 - 1)).toFixed(3)})`);
		}
		m.fillStyle = h, m.fillRect(0, 0, p.width, p.height);
		let g = `skullet-gloss-${++ws}`, _ = Es("filter", {
			id: g,
			"color-interpolation-filters": "sRGB",
			primitiveUnits: "objectBoundingBox"
		}), v = Es("feComponentTransfer", {
			in: "SourceGraphic",
			result: "lit"
		});
		for (let e of [
			"R",
			"G",
			"B"
		]) v.append(Es(`feFunc${e}`, {
			type: "linear",
			slope: 1 - hs,
			intercept: hs
		}));
		let y = Es("feImage", {
			href: p.toDataURL(),
			y: 0,
			width: c / t.width,
			height: 1,
			preserveAspectRatio: "none",
			result: "band"
		});
		_.append(v, y, Es("feComposite", {
			in: "lit",
			in2: "band",
			operator: "in",
			result: "shine"
		}), Es("feComposite", {
			in: "shine",
			in2: "SourceGraphic",
			operator: "over"
		})), Ts().append(_), e.style.filter = `url(#${g})`;
		let b = () => {
			let n = s();
			n - o > a || !e.isConnected ? (e.style.filter.includes(g) && (e.style.filter = ""), _.remove()) : (y.setAttribute("x", ((n - l - u * Ea) / t.width).toFixed(4)), requestAnimationFrame(b));
		};
		b();
	}
}, Os = {
	together: mo,
	sequence: ho,
	smart: vo,
	sweep: {
		hold: Ra,
		choose: (e) => {
			let t = go(e);
			if (t) return t;
			let n = bs(e.reveal);
			return n ? {
				wipe: Ds,
				...n
			} : _o(e);
		}
	}
}, ks = (e = "smart") => typeof e == "string" ? Os[e] : e, As = () => {}, js = (e) => e.finished.then(As, As), Ms = /* @__PURE__ */ new WeakMap();
function Ns(e, t = 0, n = 200, r = 0, i) {
	return pa() ? Promise.resolve() : js(e.animate([{
		...i,
		opacity: r
	}, { opacity: 1 }], {
		duration: n,
		delay: t,
		easing: "ease",
		fill: "backwards"
	}));
}
var Ps = (e) => !!e.querySelector(`[${Ir}], [${Pr}], :scope > [${Hr}]`), Fs = (e, t) => Math.abs(e.left - t.left) < 2 && Math.abs(e.top - t.top) < 2 && Math.abs(e.width - t.width) < 2 && Math.abs(e.height - t.height) < 2, Is = /* @__PURE__ */ new WeakMap();
function Ls(e) {
	for (let t of Is.get(e) ?? []) t.remove();
	Is.delete(e);
}
function Rs(e, t) {
	let n = os(e), r = [...t.children].some((t) => t !== e && t.hasAttribute("skullet-pane") && Ps(t));
	if (n.length && r) {
		for (let e of n) e.style.opacity = "0";
		queueMicrotask(() => {
			if (!e.isConnected) return;
			let r = t.getBoundingClientRect(), i = [...t.querySelectorAll(`:scope > [${Br}] [${Ir}]`)].flatMap(Ia), a = Is.get(t) ?? /* @__PURE__ */ new Set();
			Is.set(t, a);
			for (let e of n) {
				let n = e.getBoundingClientRect(), o = i.find((e) => Fs(e.getBoundingClientRect(), n)), s = o?.getBoundingClientRect() ?? n, c = document.createElement("div");
				c.setAttribute(Lr, ""), Object.assign(c.style, {
					position: "absolute",
					left: `${s.left - r.left - t.clientLeft}px`,
					top: `${s.top - r.top - t.clientTop}px`,
					width: `${s.width}px`,
					height: `${s.height}px`,
					borderRadius: o?.style.borderRadius || getComputedStyle(e).borderRadius,
					backgroundColor: Xr,
					backgroundRepeat: "no-repeat",
					pointerEvents: "none"
				}), t.append(c), a.add(c), o && (o.style.visibility = "hidden"), Na(c), ss(e).then(() => {
					if (a.has(c)) {
						if (a.delete(c), e.style.opacity = "", Ns(e), pa()) return c.remove();
						js(c.animate([{ opacity: 1 }, { opacity: 0 }], {
							duration: 200,
							easing: "ease",
							fill: "forwards"
						})).then(() => c.remove());
					}
				});
			}
		});
	}
}
function zs(e, t) {
	return pa() ? Promise.resolve() : Promise.all(eo(e).map((e) => {
		let n = t.pieceDelay(e);
		if (n !== null) return Ns(e, n, t.duration, 0, t.enter);
	})).then(As);
}
function Bs(e) {
	for (let t of e.querySelectorAll(`:scope > [${Br}]`)) {
		for (let e of ha(t)) e.finish();
		t.style.opacity = "0";
	}
}
function Vs(e) {
	let t = 0;
	for (let n of e.querySelectorAll(`:scope > [${Br}]`)) if (!Ps(n)) {
		t = Math.max(t, parseFloat(getComputedStyle(n).opacity) || 0);
		for (let e of ha(n)) e.finish();
		n.style.opacity = "0";
	}
	return t;
}
function Hs(e, t = "smart", { initial: n = !1 } = {}) {
	let r = Us.get(e);
	return r || (r = Ws(e, t, n), Us.set(e, r)), r;
}
var Us = /* @__PURE__ */ new WeakMap();
function Ws(e, t, n) {
	let r = e.parentElement, i = ks(t);
	if (Ps(e)) {
		r && Ls(r);
		let t = Math.max(i.hold ?? 0, 0);
		return t ? (r && Ms.set(r, {
			kind: "skeleton",
			hold: t
		}), n ? Promise.resolve() : Ns(e, t)) : (r && Ms.delete(r), n ? Promise.resolve() : Ns(e));
	}
	if (n || !r) return Promise.resolve();
	let a = Vs(r);
	if (a > .01) {
		let t = 200 * (1 - a);
		return Ms.set(r, {
			kind: "together",
			delay: 0,
			duration: t
		}), Ns(e, 0, t, a);
	}
	Rs(e, r);
	let o = co(e, r, i, (e) => Po(`enter:${e}`, `\`enter\` can't set \`${e}\`: only properties that change nothing's layout animate, so the reveal never moves the page.`));
	return Ms.set(r, o), o.kind === "instant" ? (Bs(r), Promise.resolve()) : o.kind === "sequence" ? zs(e, o) : o.kind === "wipe" ? rc(e, o, !0) : Ns(e, o.delay, o.duration, 0, o.enter);
}
function Gs(e) {
	let t = e.getBoundingClientRect(), n = e.offsetParent ?? document.documentElement, r = n.getBoundingClientRect();
	return {
		top: t.top - r.top - n.clientTop,
		left: t.left - r.left - n.clientLeft,
		width: t.width,
		height: t.height
	};
}
function Ks(e, t = Gs(e)) {
	return Object.assign(e.style, {
		position: "absolute",
		top: `${t.top}px`,
		left: `${t.left}px`,
		width: `${t.width}px`,
		height: `${t.height}px`,
		margin: "0",
		boxSizing: "border-box",
		pointerEvents: "none"
	}), e.inert = !0, e.setAttribute(Br, ""), t;
}
var qs = /* @__PURE__ */ new WeakMap();
function Js(e, t) {
	let n = e.querySelector(`:scope > [${Mr}]:not([${Br}])`);
	if (!n) return;
	let r = qs.get(e), i = e.getBoundingClientRect().height;
	r?.animation.cancel();
	let a = e.getBoundingClientRect().height, o = r ? i : a - n.getBoundingClientRect().height + t.height;
	if (Math.abs(o - a) < .5) {
		r && Ys(e, r);
		return;
	}
	let { overflow: s, boxSizing: c } = r ?? e.style;
	Object.assign(e.style, {
		overflow: "clip",
		boxSizing: "border-box"
	});
	let l = e.animate([{ height: `${o}px` }, { height: `${a}px` }], {
		duration: $r,
		easing: "cubic-bezier(0.2, 0, 0, 1)"
	}), u = {
		animation: l,
		overflow: s,
		boxSizing: c
	};
	qs.set(e, u), js(l).then(() => {
		qs.get(e) === u && Ys(e, u);
	});
}
function Ys(e, { overflow: t, boxSizing: n }) {
	qs.delete(e), Object.assign(e.style, {
		overflow: t,
		boxSizing: n
	});
}
function Xs(e, t) {
	let n = parseFloat(getComputedStyle(e).opacity), r = Number.isNaN(n) ? 1 : n;
	for (let t of ha(e)) t.cancel();
	nc(e), e.style.filter = "";
	let i = e.parentElement;
	i && !Ps(e) && Ls(i);
	let a = Ks(e, t), o = (t, n) => fa() ? js(e.animate([{ opacity: r }, { opacity: 0 }], {
		duration: n * r,
		delay: t,
		easing: "ease",
		fill: "forwards"
	})) : (e.style.opacity = "0", Promise.resolve());
	return Promise.resolve().then(() => {
		let t = i && Ms.get(i), n = pa() || t?.kind === "instant";
		if (i && !n && Js(i, a), t?.kind === "skeleton") return o(t.hold, 200);
		if (n) e.style.opacity = "0";
		else return t?.kind === "sequence" && Ps(e) ? Zs(e, t) : t?.kind === "wipe" && Ps(e) ? rc(e, t, !1) : t?.kind === "together" ? o(t.delay, t.duration) : o(0, 200);
	});
}
function Zs(e, t) {
	for (let t of e.querySelectorAll(`[${Pr}], [${Fr}]`)) t.style.visibility = "hidden";
	let n = [...e.querySelectorAll(`[${Pr}] [${Hr}]`)].filter((e) => !e.parentElement?.closest(`[${Hr}]`));
	for (let e of n) e.style.visibility = "visible";
	let r = [...[...e.querySelectorAll(`[${Ir}]`)].flatMap(Ia), ...n];
	return Promise.all(r.map((e) => {
		let n = e.getBoundingClientRect(), r = (n) => js(e.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: t.duration,
			delay: n,
			easing: "ease",
			fill: "forwards"
		})), i = t.boneDelay(n);
		if (i === null) e.style.opacity = "0";
		else return r(i);
	})).then(As);
}
var Qs = 100, $s = /* @__PURE__ */ new WeakMap();
function ec(e, t) {
	e.style.setProperty("mask-image", t), e.style.setProperty("-webkit-mask-image", t);
}
function tc(e, t) {
	ec(e, `linear-gradient(#000 0 0), ${t}`), e.style.setProperty("-webkit-mask-composite", "xor"), e.style.setProperty("mask-composite", "exclude");
}
function nc(e) {
	$s.get(e)?.();
	for (let t of [
		"mask-image",
		"-webkit-mask-image",
		"mask-composite",
		"-webkit-mask-composite"
	]) e.style.removeProperty(t);
}
function rc(e, t, n) {
	let r = {
		rect: e.getBoundingClientRect(),
		reveal: t.reveal
	}, { mask: i, out: a } = t.wipe, o = (t) => {
		n ? ec(e, i(t, r)) : a ? ec(e, a(t, r)) : tc(e, i(t, r));
	}, s = () => (performance.now() - t.start) / t.duration;
	return s() >= 1 ? (n || (e.style.opacity = "0"), Promise.resolve()) : (n && (t.wipe.effect?.(e, {
		...r,
		progress: s
	}), t.enter && e.animate([t.enter, {}], {
		duration: t.duration,
		delay: Math.max(t.start - performance.now(), 0),
		easing: "ease",
		fill: "backwards"
	})), new Promise((n) => {
		let r = 0, i = performance.now(), a = 0, c = () => {
			let e = performance.now();
			if (e - i > Qs && (t.stalled = !0), i = e, t.stalled) return l(a);
			a = Math.min(Math.max(s(), 0), 1), o(a), a < 1 ? r = requestAnimationFrame(c) : l(null);
		}, l = (t = null) => {
			cancelAnimationFrame(r), clearTimeout(u), $s.delete(e), n(t);
		}, u = setTimeout(() => l(null), Math.max(t.start + t.duration - performance.now(), 0) + Qs);
		$s.set(e, l), c();
	}).then((t) => {
		if (nc(e), t === null) {
			n || (e.style.opacity = "0");
			return;
		}
		let r = 200 * (1 - t);
		return n ? Ns(e, 0, r, t) : js(e.animate([{ opacity: 1 - t }, { opacity: 0 }], {
			duration: r,
			easing: "ease",
			fill: "forwards"
		})).then(() => {
			e.style.opacity = "0";
		});
	}));
}
// node_modules/skullet/dist/react/index.mjs
var ic = Z.createContext({}), ac = Z.createContext(null), oc = () => Z.useContext(ic), sc = () => Z.useContext(ac), cc = () => oc().reveal;
function lc({ children: e, ...t }) {
	let { debug: n, theme: r, mode: i, text: a, nonce: o } = t, s = hi({
		theme: r,
		mode: i,
		text: a
	}), [c] = Z.useState(() => ({ sent: !1 }));
	return Z.useEffect(() => {
		n !== void 0 && Ci(n);
	}, [n]), (0, Q.jsx)(ic.Provider, {
		value: t,
		children: (0, Q.jsxs)(ac.Provider, {
			value: c,
			children: [s && (0, Q.jsx)("style", {
				nonce: o,
				children: s
			}), e]
		})
	});
}
var uc = typeof window > "u" ? Z.useEffect : Z.useLayoutEffect, dc = () => Z.useInsertionEffect(() => (li(), ui), []), fc = Number("19.3.1".split(".")[0]) >= 19, pc = () => {
	let { nonce: e } = oc();
	return fc ? (0, Q.jsx)("style", {
		href: "skullet",
		precedence: "medium",
		nonce: e,
		children: ai
	}) : null;
}, mc = fc ? { inert: !0 } : { inert: "" }, hc = (e) => Z.Children.map(e, (e) => {
	if (!Z.isValidElement(e)) return e;
	let t = e.type.Skeleton;
	return t ? (0, Q.jsx)("span", {
		[Hr]: "",
		children: (0, Q.jsx)(t, { ...e.props })
	}) : e.props.children && typeof e.props.children != "function" ? Z.cloneElement(e, void 0, hc(e.props.children)) : e;
}), gc = () => () => {}, _c = () => Z.useSyncExternalStore(gc, () => !1, () => !0), vc = ({ children: e, id: t, exact: n, refetch: r, label: i }) => {
	let a = Z.useRef(null), { nonce: o } = oc(), s = sc(), c = _c(), l = di;
	return c && s && (s.sent && (l = "(s=>{let k=Symbol.for(\"skullet.boot\"),b=self[k];typeof b==\"function\"?b(s):(self[k]=b||[]).push(s)})(document.currentScript)"), s.sent = !0), uc(() => {
		if (!a.current) return;
		let e = new ts(a.current, {
			id: t,
			exact: n,
			refetch: r
		});
		return () => e.destroy();
	}, [
		t,
		n,
		r
	]), (0, Q.jsxs)(Q.Fragment, { children: [
		i && (0, Q.jsx)("span", {
			"skullet-status": "",
			children: i
		}),
		(0, Q.jsxs)("div", {
			ref: a,
			[Nr]: "",
			"aria-hidden": !0,
			...mc,
			children: [
				(0, Q.jsx)("div", {
					[Pr]: "",
					children: hc(e)
				}),
				(0, Q.jsx)("div", { [Fr]: "" }),
				(0, Q.jsx)("div", { [Ir]: "" })
			]
		}),
		c && (0, Q.jsx)("script", {
			nonce: o,
			suppressHydrationWarning: !0,
			dangerouslySetInnerHTML: { __html: l }
		})
	] });
}, yc = ({ children: e, id: t, registry: n, enter: r, exiting: i, onExited: a, memory: o, onEntered: s }) => {
	let c = Z.useRef(null), l = cc();
	return uc(() => {
		if (!c.current) return;
		let e = {
			element: c.current,
			memory: null
		};
		return n.set(t, e), Hs(c.current, l, { initial: !r }).then(s), o && (e.memory = new rs(c.current, o)), () => {
			e.memory?.destroy(), n.delete(t);
		};
	}, []), uc(() => {
		!i || !c.current || Xs(c.current, n.get(t)?.box).then(a);
	}, [i]), (0, Q.jsx)("div", {
		ref: c,
		[Mr]: "",
		children: e
	});
}, bc = class extends Z.Component {
	getSnapshotBeforeUpdate(e) {
		for (let t of this.props.exiting) {
			if (e.exiting.includes(t)) continue;
			let n = this.props.registry.get(t);
			n && (n.memory?.save(), n.box = Gs(n.element));
		}
		return null;
	}
	componentDidUpdate() {}
	render() {
		return this.props.children;
	}
};
function xc(e) {
	let { id: t, label: n, skeleton: r, empty: i, emptyMessage: a, error: o, className: s, style: c } = e;
	dc();
	let l = typeof e.children == "function" ? e.children : null, u = l ? e.data : void 0, d = l ? e.sample : void 0, f = l ? null : e.children, p = Z.useRef(null);
	uc(() => {
		u != null && (p.current = {
			id: t,
			data: u
		});
	});
	let m = (e) => l ? e == null ? null : l(e) : f, h = !!e.loading || !!l && u == null && !o && !i, g, _, v;
	if (h) {
		let e = p.current, i = u ?? (e && e.id === t ? e.data : null);
		g = "skeleton", _ = r ? (0, Q.jsx)("div", {
			[Hr]: "",
			"aria-hidden": !0,
			children: r
		}) : (0, Q.jsx)(vc, {
			id: t,
			exact: i != null,
			refetch: u != null,
			label: n,
			children: m(i ?? d)
		});
	} else o ? (g = "error", _ = o) : i ? (g = "empty", _ = a ?? m(u)) : (g = "content", _ = m(u), v = {
		id: t,
		data: u,
		rendered: !!l,
		sample: d !== void 0
	});
	let [y, b] = Z.useState({
		id: 0,
		key: g
	}), [x, S] = Z.useState([]), C = Z.useRef(/* @__PURE__ */ new Map()).current, w = Z.useRef(_);
	if (uc(() => {
		w.current = _;
	}), y.key !== g) {
		let e = {
			id: y.id,
			node: w.current
		};
		S((t) => t.some((t) => t.id === e.id) ? t : [...t, e]), b({
			id: y.id + 1,
			key: g,
			from: y.key
		});
	}
	let ee = Z.useRef(e.onReveal);
	uc(() => {
		ee.current = e.onReveal;
	});
	let te = y.key === "content" && y.from === "skeleton" ? () => ee.current?.() : void 0, T = (e) => S((t) => t.filter((t) => t.id !== e)), ne = [...x.map((e) => (0, Q.jsx)(yc, {
		id: e.id,
		registry: C,
		enter: !1,
		exiting: !0,
		onExited: () => T(e.id),
		children: e.node
	}, e.id)), (0, Q.jsx)(yc, {
		id: y.id,
		registry: C,
		enter: y.id > 0,
		exiting: !1,
		onExited: () => {},
		memory: v,
		onEntered: te,
		children: _
	}, y.id)];
	return (0, Q.jsxs)("div", {
		[jr]: "",
		"aria-busy": g === "skeleton" || void 0,
		className: s,
		style: c,
		children: [(0, Q.jsx)(pc, {}), (0, Q.jsx)(bc, {
			exiting: x.map((e) => e.id),
			registry: C,
			children: ne
		})]
	});
}
// src/react/follow-manage/measured-reading.tsx
var Sc = {
	creators: [X("follow:followOverview.creators"), X("follow:followOverview.creatorUnit")],
	enabled: [X("follow:followOverview.enabledSources"), ""],
	failed: [X("follow:followCheck.checkFailed"), X("follow:followOverview.sourceUnit")],
	updates: [X("follow:followOverview.unwatchedUpdates"), X("follow:followOverview.itemUnit")],
	subscriptions: [X("follow:feedSources.footerLabel"), X("follow:followOverview.actressUnit")],
	releases: [X("follow:followOverview.unwatchedReleases"), X("follow:followOverview.itemUnit")]
}, Cc = {
	duration: 0,
	delay: 0,
	hold: 150
}, wc;
function Tc() {
	return wc || (wc = new CSSStyleSheet(), wc.replaceSync("\n      @keyframes peach-skeleton-sweep { to { transform: translateX(-50%); } }\n      [skullet-rect] { overflow: hidden; }\n      [skullet-rect]::after {\n        content: ''; position: absolute; inset: 0; right: -200%; border-radius: inherit;\n        background: linear-gradient(to right, var(--skullet-base), var(--skullet-highlight) 50%, var(--skullet-base));\n        background-size: 50% 100%; animation: peach-skeleton-sweep 1.5s ease-in-out infinite reverse;\n      }\n      @media (prefers-reduced-motion: reduce) { [skullet-rect]::after { animation: none; } }\n    ")), wc;
}
function Ec({ figure: e, unit: t }) {
	return /* @__PURE__ */ (0, Q.jsxs)("b", {
		"data-follow-reading": "",
		className: `flex min-w-0 flex-wrap items-baseline gap-x-1 tabular-nums text-text-primary ${e >= 1e6 ? "text-headline-medium" : e >= 1e5 ? "text-title-3-medium" : "text-title-1-medium"}`,
		children: [/* @__PURE__ */ (0, Q.jsx)("span", { children: e.toLocaleString() }), /* @__PURE__ */ (0, Q.jsx)("small", {
			className: "whitespace-nowrap text-body-2-regular text-text-secondary",
			children: ` ${t}`
		})]
	});
}
function Dc({ field: e, figure: t, total: n, failed: r = !1 }) {
	let [i, a] = Sc[e], o = (0, Z.useRef)(null);
	return (0, Z.useLayoutEffect)(() => {
		let e = [...o.current.querySelectorAll("[skullet-layer]")].map((e) => e.shadowRoot).filter((e) => !!e);
		if (!e.length) return;
		let t = Tc();
		for (let n of e) n.adoptedStyleSheets = [...n.adoptedStyleSheets, t];
		return () => {
			for (let n of e) n.adoptedStyleSheets = n.adoptedStyleSheets.filter((e) => e !== t);
		};
	}, [t, r]), /* @__PURE__ */ (0, Q.jsxs)("div", {
		ref: o,
		"data-measured-reading": e,
		className: ze({
			padding: "none",
			className: "flex flex-col justify-between gap-3 px-6 py-5 max-sm:gap-2 max-sm:p-4"
		}),
		children: [/* @__PURE__ */ (0, Q.jsx)("span", {
			className: "text-body-medium text-text-secondary",
			children: i
		}), t === void 0 && r ? /* @__PURE__ */ (0, Q.jsx)("b", {
			"data-follow-reading": "",
			className: "text-title-1-medium text-text-primary",
			children: X("follow:shared.notFound")
		}) : /* @__PURE__ */ (0, Q.jsx)(lc, {
			reveal: Cc,
			children: /* @__PURE__ */ (0, Q.jsx)(xc, {
				id: `peach:follow-reading:v1:${e}`,
				data: t,
				sample: 12345,
				label: X("follow:followOverview.loading", { term: i }),
				children: (t) => /* @__PURE__ */ (0, Q.jsx)(Ec, {
					figure: t,
					unit: e === "enabled" ? `/ ${n ?? 0}` : a
				})
			})
		})]
	});
}
// src/react/follow-manage/follow-manage-page.tsx
var Oc = (e) => N.some(([t]) => t === e);
function kc(e) {
	let { route: t, savePreference: n, toast: r, openFollow: i, readOnly: a, readOnlyMessage: o, writerUrl: s } = e, [d, f] = (0, Z.useState)(Oc(e.tab) ? e.tab : "list"), [p, m] = (0, Z.useState)(Math.max(1, Math.floor(e.page) || 1)), [h, g] = (0, Z.useState)(() => Rt(e.sort, e.dir).sort), [_, v] = (0, Z.useState)(() => Rt(e.sort, e.dir).dir), [y, b] = (0, Z.useState)(vt(e.layout) ? e.layout : "default"), [x, S] = (0, Z.useState)(Et(e.pageSize)), [C, w] = (0, Z.useState)(/* @__PURE__ */ new Set()), [te, E] = (0, Z.useState)(/* @__PURE__ */ new Set()), re = cn(() => {
		w(/* @__PURE__ */ new Set()), E(/* @__PURE__ */ new Set());
	});
	(0, Z.useEffect)(() => {
		(C.size || te.size) && rt();
	}, [C, te]);
	let D = ln({
		queryKey: M,
		queryFn: ({ signal: e }) => ut(e)
	}), O = ln({
		queryKey: j,
		queryFn: ({ signal: e }) => Y(e)
	}), k = ln({
		queryKey: ne,
		queryFn: ({ signal: e }) => lt(e)
	}), A = D.data || { sources: [] }, ie = O.data || {
		root: "",
		providers: []
	}, P = A.sources;
	(0, Z.useEffect)(() => {
		w((e) => {
			let t = xt(e, P);
			return t.size === e.size ? e : t;
		});
	}, [P]);
	let F = (e) => {
		let n = e.sort ?? h, r = e.dir ?? _;
		t({
			tab: e.tab ?? d,
			page: e.page ?? p,
			sort: n === "checked" ? "" : n,
			dir: r === he[n] ? "" : r
		});
	}, ae = gt(P), oe = P.filter(_t).length, I = P.filter((e) => e.enabled).length, se = (ie.providers || []).filter((e) => e.requirement === "required" && !$e(e)).length, ce = new Set((k.data?.sources || []).map((e) => e.entity_id ?? `source-${e.id}`)).size, le = !(!D.data || !k.data || P.length || ce);
	return /* @__PURE__ */ (0, Q.jsxs)(bn, { children: [
		a ? /* @__PURE__ */ (0, Q.jsx)(R, {
			tone: "warning",
			title: X("follow:followManagePage.readOnly"),
			extra: s ? /* @__PURE__ */ (0, Q.jsx)("p", {
				className: "text-body-2-regular",
				children: /* @__PURE__ */ (0, Q.jsx)(T, {
					href: s,
					children: X("follow:followManagePage.goToPrimary")
				})
			}) : void 0,
			children: o
		}) : null,
		/* @__PURE__ */ (0, Q.jsxs)("div", {
			className: B,
			"aria-label": X("follow:followManagePage.overview"),
			children: [
				/* @__PURE__ */ (0, Q.jsx)(Dc, {
					field: "creators",
					figure: D.data ? ae.length : void 0,
					failed: D.isError
				}),
				/* @__PURE__ */ (0, Q.jsx)(Dc, {
					field: "enabled",
					figure: D.data ? I : void 0,
					total: P.length,
					failed: D.isError
				}),
				/* @__PURE__ */ (0, Q.jsx)(Dc, {
					field: "failed",
					figure: D.data ? oe : void 0,
					failed: D.isError
				}),
				/* @__PURE__ */ (0, Q.jsx)(Dc, {
					field: "updates",
					figure: D.data ? A.counts?.new || 0 : void 0,
					failed: D.isError
				}),
				/* @__PURE__ */ (0, Q.jsx)(Dc, {
					field: "subscriptions",
					figure: k.data ? ce : void 0,
					failed: k.isError
				}),
				/* @__PURE__ */ (0, Q.jsx)(Dc, {
					field: "releases",
					figure: k.data ? k.data.unread || 0 : void 0,
					failed: k.isError
				})
			]
		}),
		/* @__PURE__ */ (0, Q.jsxs)("div", {
			className: "flex flex-col gap-6",
			children: [
				/* @__PURE__ */ (0, Q.jsx)("div", {
					"data-section-nav": !0,
					children: /* @__PURE__ */ (0, Q.jsx)(W, {
						group: "follow",
						label: X("follow:followManagePage.sectionTabs"),
						value: d,
						panelPrefix: "follow",
						sectionItems: !0,
						tabs: N.map(([e, t]) => ({
							value: e,
							label: t
						})),
						className: "",
						itemClassName: "cursor-pointer whitespace-nowrap",
						onChange: (e) => {
							w(/* @__PURE__ */ new Set()), E(/* @__PURE__ */ new Set()), f(e), F({ tab: e });
						}
					})
				}),
				d === "list" ? /* @__PURE__ */ (0, Q.jsxs)("div", {
					role: "tabpanel",
					id: "follow-panel-list",
					"aria-labelledby": "follow-tab-list",
					className: "flex flex-col gap-4",
					children: [
						le ? /* @__PURE__ */ (0, Q.jsx)(ee, {
							icon: u,
							title: X("follow:sourceList.empty"),
							actions: a ? void 0 : /* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "primary",
								size: "small",
								onClick: () => {
									f("add"), F({ tab: "add" });
								},
								children: X("follow:followFeed.addFollow")
							}),
							children: X("follow:followManagePage.emptyBody")
						}) : null,
						!le && (ce > 0 || k.isError) ? /* @__PURE__ */ (0, Q.jsx)(vr, {
							readOnly: a,
							toast: r,
							selection: {
								ids: te,
								onChange: E,
								onActivate: () => w(/* @__PURE__ */ new Set())
							}
						}) : null,
						D.data ? P.length > 0 && /* @__PURE__ */ (0, Q.jsx)(Ar, {
							data: A,
							sort: h,
							dir: _,
							page: p,
							layout: y,
							pageSize: x,
							selected: C,
							selecting: re,
							readOnly: a,
							toast: r,
							openFollow: i,
							onSort: (e, t) => {
								g(e), v(t), m(1), F({
									sort: e,
									dir: t,
									page: 1
								});
							},
							onPage: (e) => {
								m(e), F({ page: e });
							},
							onSelected: (e) => {
								w(e), E(/* @__PURE__ */ new Set());
							},
							onLayout: (e) => {
								b(e), m(1), n({ layout: e }), F({ page: 1 });
							},
							onPageSize: (e) => {
								S(e), m(1), n({ pageSize: e }), F({ page: 1 });
							}
						}) : D.isError ? /* @__PURE__ */ (0, Q.jsx)(R, {
							tone: "error",
							title: X("follow:followManagePage.listFailed"),
							action: /* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "secondary",
								size: "small",
								onClick: () => void D.refetch(),
								children: X("catalog:shared.retryNow")
							}),
							children: J(D.error)
						}) : /* @__PURE__ */ (0, Q.jsx)("div", {
							role: "status",
							"aria-label": X("follow:followManagePage.listLoading"),
							"data-skeleton": "",
							children: /* @__PURE__ */ (0, Q.jsx)("div", {
								"aria-hidden": "true",
								inert: !0,
								dangerouslySetInnerHTML: { __html: ht({
									followLayout: y,
									followSort: h,
									followDir: _,
									followPageSize: x
								}) }
							})
						})
					]
				}) : null,
				d === "add" ? /* @__PURE__ */ (0, Q.jsxs)("div", {
					role: "tabpanel",
					id: "follow-panel-add",
					"aria-labelledby": "follow-tab-add",
					className: "flex flex-col gap-8",
					children: [
						O.data && D.data ? /* @__PURE__ */ (0, Q.jsx)(Vn, {
							data: A,
							credentials: ie,
							readOnly: a,
							toast: r
						}) : O.isError || D.isError ? /* @__PURE__ */ (0, Q.jsxs)(Q.Fragment, { children: [O.isError ? /* @__PURE__ */ (0, Q.jsx)(R, {
							tone: "error",
							title: X("follow:followManagePage.credentialsFailed"),
							action: /* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "secondary",
								size: "small",
								onClick: () => void O.refetch(),
								children: X("catalog:shared.retryNow")
							}),
							children: J(O.error)
						}) : null, D.isError ? /* @__PURE__ */ (0, Q.jsx)(R, {
							tone: "error",
							title: X("follow:followManagePage.listFailed"),
							action: /* @__PURE__ */ (0, Q.jsx)(c, {
								variant: "secondary",
								size: "small",
								onClick: () => void D.refetch(),
								children: X("catalog:shared.retryNow")
							}),
							children: J(D.error)
						}) : null] }) : /* @__PURE__ */ (0, Q.jsx)("div", {
							role: "status",
							"aria-label": X("follow:followManagePage.credentialsLoading"),
							"data-skeleton": "",
							className: "skeleton-sheen h-32 rounded-lg"
						}),
						/* @__PURE__ */ (0, Q.jsx)(Yn, {
							readOnly: a,
							toast: r,
							initialName: new URLSearchParams(location.search).get("performer") || "",
							onAdded: () => {
								k.refetch(), f("list"), F({ tab: "list" });
							}
						}),
						D.data ? /* @__PURE__ */ (0, Q.jsx)(cr, {
							groups: A.author_aliases || [],
							readOnly: a,
							toast: r,
							suggestions: A.alias_suggestions || [],
							sources: A.sources
						}) : null
					]
				}) : null
			]
		}),
		/* @__PURE__ */ (0, Q.jsx)("div", { children: /* @__PURE__ */ (0, Q.jsx)(l, {
			variant: "secondary",
			href: "/settings/subscriptions",
			children: se ? X("follow:followManagePage.feedSettingsPending", { count: se }) : X("follow:followManagePage.feedSettings")
		}) })
	] });
}
export { kc as FollowManagePage };

//# debugId=f22cb53f-0a37-41c7-8775-265606f9b558