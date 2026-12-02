(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "3d08e1a6-f0b5-49c6-9bf1-2c9b779c8bd8", e._sentryDebugIdIdentifier = "sentry-dbid-3d08e1a6-f0b5-49c6-9bf1-2c9b779c8bd8");
	} catch {}
})();
import { Button as e, CardTags as t, CatalogViewToggle as n, CloudDownloadDialog as r, EmptyState as i, FilterGlassRows as a, FilterSearch as o, Icon as s, IndexSearch as c, LOC as l, ListLibrary as u, OA as d, OpenDetailsIcon as f, QUALITY_GOALS_KEY as p, QueryErrorNote as m, QueueFilterChips as h, QueueIdentity as g, QueuePicture as _, QueueTable as v, SelectAllButton as y, SelectItemsIcon as b, SelectionDock as x, SortKeys as ee, __toESM as S, enterPageSelection as C, exitPageSelection as te, fetchQualityGoals as ne, fmtDur as w, fmtSize as T, hasSelectionModifier as E, joinList as re, previewUrl as D, providerIcon as ie, pv as O, qualityGoalsSkeleton as ae, require_jsx_runtime as k, require_react as A, t as j, useCatalogView as oe, useDense as M, useLibraryTints as N, usePageSelection as se, useQuery as ce, useQueueSort as le, useRectangleSelection as ue, useWorkContextMenu as P } from "./peach-app.js";
import { Page as F } from "./peach-app.page-QAncjzM1.js";
import { JavBatchResources as de } from "./peach-app.jav-batch-resources-2d6V89l9.js";
// src/react/quality-goals/quality-goals-page.tsx
var I = /* @__PURE__ */ S(A(), 1), L = k(), R = (e) => (e || "").split(/\s*\/\s*/).map((e) => e.trim()).filter(Boolean);
function z(e, t) {
	return {
		code: e.code,
		title: t,
		origin: `asset:${e.id}`,
		searchReason: e.reason || "",
		duration: e.duration,
		cover: D(e)
	};
}
function B(e, t, n, r, i) {
	let a = [{
		id: "open",
		label: j("manage:hdUpgrades.viewEditions"),
		icon: f,
		run: n
	}, {
		id: "select",
		label: j(t ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: b,
		run: i
	}];
	return e.code && a.splice(1, 0, {
		id: "search",
		label: j("manage:resourceSearch.searchTorrents"),
		icon: O,
		run: r
	}), a;
}
function fe({ item: n, openItem: r, searchResources: i, javTitleHtml: a, javDisplayName: o, srcBadge: c, picked: d, onPick: f, selecting: p }) {
	let m = P(), h = M(), [g, _] = (0, I.useState)(!1), v = () => r(n.id), y = o(n), b = () => i(z(n, y)), x = {
		key: n.id,
		operations: B(n, d, v, b, () => f(!d))
	}, ee = N(), S = n.library_id && ee.get(n.library_id)?.color ? n.library_id : void 0;
	return /* @__PURE__ */ (0, L.jsxs)("article", {
		"data-media-card": "",
		"data-jav-card": "",
		"data-queue-card": "",
		"data-goal-id": n.id,
		"data-rectangle-key": n.id,
		"data-library": S,
		"data-selected": d ? "" : void 0,
		onContextMenu: (e) => m.onContextMenu(e, x),
		onKeyDown: (e) => m.onKeyDown(e, x),
		onClickCapture: (e) => {
			e.target.closest("[data-work-context-menu]") || (p || E(e)) && (e.preventDefault(), e.stopPropagation(), f(!d));
		},
		children: [
			m.menu,
			/* @__PURE__ */ (0, L.jsxs)("button", {
				type: "button",
				"data-media-pic": "",
				onClick: v,
				"aria-label": j("manage:hdUpgrades.openVideo", { title: y }),
				style: { "--card-ratio": "1.7777777777777777" },
				children: [
					g ? /* @__PURE__ */ (0, L.jsx)("span", {
						"data-media-nopic": "",
						children: j("manage:hdUpgrades.noPreview")
					}) : /* @__PURE__ */ (0, L.jsx)("span", {
						"data-media-art": "thumb",
						children: /* @__PURE__ */ (0, L.jsx)("img", {
							className: "absolute inset-0 size-full object-contain",
							src: D(n),
							alt: "",
							loading: "lazy",
							"data-goal-cover": "",
							onError: () => _(!0)
						})
					}),
					/* @__PURE__ */ (0, L.jsx)("span", {
						"data-media-badge": "",
						dangerouslySetInnerHTML: { __html: c(n.location, n.cost) }
					}),
					Number(n.duration) > 0 ? /* @__PURE__ */ (0, L.jsx)("span", {
						"data-media-duration": "",
						children: w(n.duration)
					}) : null,
					/* @__PURE__ */ (0, L.jsx)("span", {
						"data-media-check": "",
						children: /* @__PURE__ */ (0, L.jsx)(s, { name: "check" })
					})
				]
			}),
			/* @__PURE__ */ (0, L.jsx)("div", {
				"data-media-meta": "",
				children: /* @__PURE__ */ (0, L.jsxs)("div", {
					"data-media-text": "",
					children: [
						/* @__PURE__ */ (0, L.jsx)("button", {
							type: "button",
							"data-media-title": "",
							onClick: v,
							title: y,
							dangerouslySetInnerHTML: { __html: a(n) }
						}),
						/* @__PURE__ */ (0, L.jsxs)("div", {
							"data-media-byline": "",
							children: [/* @__PURE__ */ (0, L.jsx)("span", {
								"data-media-who": "",
								children: n.library_id ? /* @__PURE__ */ (0, L.jsx)(u, { item: n }) : l[n.location] ?? n.location
							}), /* @__PURE__ */ (0, L.jsx)("span", {
								"data-media-facts": "",
								children: /* @__PURE__ */ (0, L.jsxs)("span", {
									"data-media-size": "",
									children: [/* @__PURE__ */ (0, L.jsx)(s, { name: "hard-drive" }), Number(n.size) > 0 ? T(Number(n.size)) : j("manage:hdUpgrades.unknownSize")]
								})
							})]
						}),
						/* @__PURE__ */ (0, L.jsx)(t, {
							tags: R(n.reason),
							label: (e) => e,
							readOnly: !0,
							title: n.reason || void 0
						})
					]
				})
			}),
			/* @__PURE__ */ (0, L.jsxs)("div", {
				"data-jav-actions": "",
				className: "flex flex-wrap gap-2",
				children: [n.code ? /* @__PURE__ */ (0, L.jsx)(e, {
					variant: "secondary",
					size: h ? "small" : "medium",
					onClick: b,
					children: j("manage:resourceSearch.searchTorrents")
				}) : null, /* @__PURE__ */ (0, L.jsx)(e, {
					variant: "secondary",
					size: h ? "small" : "medium",
					onClick: v,
					children: j("manage:hdUpgrades.viewEditions")
				})]
			})
		]
	});
}
function V({ toast: t, ...s }) {
	let [f, b] = (0, I.useState)(null), [S, E] = (0, I.useState)(/* @__PURE__ */ new Map()), O = se(() => E(/* @__PURE__ */ new Map())), [k, A] = (0, I.useState)(null), M = oe(), [N, P] = (0, I.useState)({}), V = JSON.stringify(N), H = V !== "{}", [U, pe] = (0, I.useState)(""), W = (e) => {
		pe(e), E(/* @__PURE__ */ new Map());
	}, G = ce({
		queryKey: H || U ? [
			...p,
			V,
			U
		] : p,
		queryFn: ({ signal: e }) => ne(e, H ? N : void 0, U),
		placeholderData: (e) => e
	}), K = le("quality-goals", {
		size: (e) => Number(e.size || 0),
		dur: (e) => Number(e.duration || 0),
		new: (e) => e.id
	}), q = G.data, J = K.sort(q?.items || []), Y = (e, t) => {
		e.length && C();
		let n = new Set(e);
		E((e) => new Map([...t ? e : [], ...J.filter((e) => n.has(e.id)).map((e) => [e.id, e])]));
	}, me = ue(!G.isFetching && !G.isError ? (e, t) => Y(e.map(Number), t) : void 0, { selecting: O });
	if (G.isPending) return /* @__PURE__ */ (0, L.jsx)(F, { children: /* @__PURE__ */ (0, L.jsx)("div", {
		inert: !0,
		dangerouslySetInnerHTML: { __html: ae(j("shell:spinner.loading")) }
	}) });
	if (!q) return /* @__PURE__ */ (0, L.jsx)(F, { children: /* @__PURE__ */ (0, L.jsx)(m, {
		titleKey: "manage:hdUpgrades.loadFailed",
		query: G
	}) });
	if (!J.length && M !== "list" && !H && !U) return /* @__PURE__ */ (0, L.jsx)(F, { children: /* @__PURE__ */ (0, L.jsx)(i, {
		icon: d,
		title: j("manage:hdUpgrades.emptyTitle"),
		children: j("manage:hdUpgrades.emptyBody")
	}) });
	let X = [...S.values()], Z = X.filter((e) => e.code), Q = (e) => {
		G.isFetching || G.isError || (e && C(), E((t) => {
			let n = new Map(t);
			for (let t of J) e ? n.set(t.id, t) : n.delete(t.id);
			return n;
		}));
	}, $ = (e, t) => {
		t && C(), E((n) => {
			let r = new Map(n), i = J.find((t) => t.id === e);
			return t && i ? r.set(e, i) : r.delete(e), r;
		});
	};
	return /* @__PURE__ */ (0, L.jsxs)("div", {
		"data-quality-goals": "",
		className: "mx-auto w-full max-w-board",
		children: [
			/* @__PURE__ */ (0, L.jsx)(a, {
				label: j("manage:hdUpgrades.summaryLabel"),
				topLabel: j("manage:hdUpgrades.summaryLabel"),
				top: null,
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": ""
				},
				bottomClassName: "min-h-12",
				bottom: /* @__PURE__ */ (0, L.jsxs)(L.Fragment, { children: [/* @__PURE__ */ (0, L.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, L.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								j("manage:hdUpgrades.summaryLabel"),
								" · ",
								j("manage:hdUpgrades.videoCount", { count: Number(q.total || 0) })
							]
						}),
						M === "cards" && /* @__PURE__ */ (0, L.jsx)(o, {
							label: j("manage:hdUpgrades.search"),
							value: U,
							onQuery: W
						}),
						/* @__PURE__ */ (0, L.jsx)(y, {
							label: j("manage:hdUpgrades.selectAll"),
							picked: J.filter((e) => S.has(e.id)).length,
							total: J.length,
							onChange: Q
						})
					]
				}), /* @__PURE__ */ (0, L.jsxs)("span", {
					"data-entity-sorts": "",
					children: [/* @__PURE__ */ (0, L.jsx)(n, {}), /* @__PURE__ */ (0, L.jsx)(ee, {
						sorts: K.sorts,
						onSort: K.onSort
					})]
				})] })
			}),
			M === "cards" && H ? /* @__PURE__ */ (0, L.jsx)("div", {
				className: "mb-4",
				children: /* @__PURE__ */ (0, L.jsx)(h, {
					table: "quality-goals",
					filters: N,
					onChange: P,
					valueLabel: (e, t) => e === "source" ? l[t] ?? t : t
				})
			}) : null,
			M === "list" ? /* @__PURE__ */ (0, L.jsx)(v, {
				table: "quality-goals",
				search: /* @__PURE__ */ (0, L.jsx)(c, {
					fullWidth: !0,
					label: j("manage:hdUpgrades.search"),
					value: U,
					onQuery: W
				}),
				label: j("manage:hdUpgrades.summaryLabel"),
				items: J,
				selected: new Set(S.keys()),
				selecting: O,
				contextOperations: (e) => B(e, S.has(e.id), () => s.openItem(e.id), () => b(z(e, s.javDisplayName(e))), () => $(e.id, !S.has(e.id))),
				busy: G.isFetching,
				filters: {
					values: N,
					facets: q.column_facets ?? {},
					onChange: P
				},
				filterColumns: {
					size: {
						range: "size",
						value: (e) => e.size
					},
					dur: {
						range: "duration",
						value: (e) => e.duration || null
					},
					source: {
						values: (e) => e.location,
						option: (e) => {
							let t = ie(e);
							return {
								label: l[e] || e,
								leading: /* @__PURE__ */ (0, L.jsx)(t, {})
							};
						}
					},
					reason: {
						values: (e) => R(e.reason),
						option: (e) => ({ label: e === "none" ? j("cleanup:shared.none") : e })
					}
				},
				sort: {
					options: K.sorts.map(({ key: e, label: t }) => ({
						id: e,
						label: t
					})),
					sorting: K.sorting,
					onChange: K.setSorting
				},
				rowLabel: (e) => j("manage:hdUpgrades.selectVideo", { title: s.javDisplayName(e) }),
				onPick: (e, t) => $(e.id, t),
				onPickAll: Q,
				onRectangle: Y,
				cells: {
					name: (e) => /* @__PURE__ */ (0, L.jsx)(g, {
						name: s.javDisplayName(e),
						onOpen: () => s.openItem(e.id),
						picture: /* @__PURE__ */ (0, L.jsx)(_, {
							src: D(e),
							glyph: "film"
						})
					}),
					library: (e) => /* @__PURE__ */ (0, L.jsx)(u, { item: e }),
					source: (e) => /* @__PURE__ */ (0, L.jsxs)("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, L.jsx)("span", {
							className: "contents",
							dangerouslySetInnerHTML: { __html: s.srcBadge(e.location, e.cost) }
						}), l[e.location] ?? e.location]
					}),
					dur: (e) => w(e.duration) || "—",
					size: (e) => Number(e.size) > 0 ? T(Number(e.size)) : "—",
					reason: (e) => e.reason || "—",
					actions: (t) => /* @__PURE__ */ (0, L.jsxs)("span", {
						className: "flex gap-2",
						children: [t.code ? /* @__PURE__ */ (0, L.jsx)(e, {
							variant: "secondary",
							size: "small",
							onClick: () => b(z(t, s.javDisplayName(t))),
							children: j("manage:resourceSearch.searchTorrents")
						}) : null, /* @__PURE__ */ (0, L.jsx)(e, {
							variant: "secondary",
							size: "small",
							onClick: () => s.openItem(t.id),
							children: j("manage:hdUpgrades.viewEditions")
						})]
					})
				}
			}) : J.length ? /* @__PURE__ */ (0, L.jsx)("div", {
				"data-media-grid": "",
				"data-select-mode": O ? "" : void 0,
				...me,
				children: J.map((e) => /* @__PURE__ */ (0, L.jsx)(fe, {
					item: e,
					...s,
					searchResources: b,
					picked: S.has(e.id),
					onPick: (t) => $(e.id, t),
					selecting: O
				}, e.id))
			}) : /* @__PURE__ */ (0, L.jsx)(i, {
				icon: d,
				title: j("shell:dataTable.empty"),
				children: null
			}),
			/* @__PURE__ */ (0, L.jsxs)(x, {
				visible: X.length > 0,
				label: j("manage:hdUpgrades.dockLabel"),
				count: j("manage:hdUpgrades.selectedCount", { count: X.length }),
				actions: [],
				children: [/* @__PURE__ */ (0, L.jsx)(e, {
					size: "small",
					variant: "secondary",
					disabled: !Z.length,
					onClick: () => A(Z.map((e) => ({
						id: e.id,
						code: e.code,
						title: s.javDisplayName(e),
						studio: e.studio,
						release_date: e.release_date,
						performers: e.performers?.length ? re(e.performers) : void 0,
						cover: e.has_cover || e.has_thumb ? D(e) : void 0
					}))),
					children: j("manage:resourceSearch.searchTorrents")
				}), /* @__PURE__ */ (0, L.jsx)(e, {
					size: "small",
					variant: "ghost",
					onClick: te,
					children: j("manage:hdUpgrades.clearSelection")
				})]
			}),
			/* @__PURE__ */ (0, L.jsx)(de, {
				items: k,
				close: () => A(null),
				readOnly: !1,
				receipt: t
			}),
			G.isError ? /* @__PURE__ */ (0, L.jsx)(m, {
				titleKey: "manage:hdUpgrades.loadFailed",
				query: G
			}) : null,
			Number(q.total || 0) > J.length ? /* @__PURE__ */ (0, L.jsx)("p", {
				className: "mt-6 text-center text-caption-1-regular text-text-secondary",
				children: j("manage:hdUpgrades.showingFirst", {
					shown: J.length.toLocaleString(),
					count: Number(q.total)
				})
			}) : null,
			/* @__PURE__ */ (0, L.jsx)(r, {
				prefill: f,
				close: () => b(null),
				receipt: t
			})
		]
	});
}
export { V as QualityGoalsPage };

//# debugId=3d08e1a6-f0b5-49c6-9bf1-2c9b779c8bd8