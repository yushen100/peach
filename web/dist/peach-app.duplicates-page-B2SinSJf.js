(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "401fd2a1-0f1c-4510-8422-100272dcf384", e._sentryDebugIdIdentifier = "sentry-dbid-401fd2a1-0f1c-4510-8422-100272dcf384");
	} catch {}
})();
import { Button as e, Checkbox as t, DUPLICATES_KEY as n, DeleteIcon as r, EmptyState as i, FilterActionButton as a, FilterGlassRows as o, FilterSearch as s, ImageWithFallback as ee, JZ as c, KEEP_LABELS as l, KEPT_DUPLICATES_KEY as u, LOC as d, MEDIA_SOURCES_KEY as f, MEDIA_SOURCE_ICONS as p, Note as m, OpenDetailsIcon as h, QueryErrorNote as g, SelectAllButton as te, SelectItemsIcon as ne, SelectionDock as re, SortKeys as _, SourceLabel as ie, SourceMark as v, TRASH_KEY as y, __toESM as ae, batchOperate as b, bulkCloudPreferences as oe, busyProps as se, cardClass as x, cloudLocations as ce, confirmModal as le, coverUrl as ue, cx as S, duplicateVictims as de, duplicatesSkeleton as fe, enterPageSelection as pe, errorMessage as me, exitPageSelection as he, fetchDuplicates as ge, fetchKeptDuplicates as _e, fetchMediaSources as ve, fmtDur as C, fmtSize as w, groupKey as T, keepGroup as ye, keepGroups as E, mixedCloudPreferences as be, queryClient as xe, qx as Se, require_jsx_runtime as D, require_react as O, runBulkAction as Ce, spriteGlyph as k, t as A, useMutation as we, usePageSelection as Te, useQuery as j, useQueueSort as Ee, useRectangleSelection as De, useWorkContextMenu as Oe, victimBytes as ke } from "./peach-app.js";
import { ComparisonText as M } from "./peach-app.comparison-text-CyF--PA8.js";
// src/react/components/filename-comparison.tsx
var N = /* @__PURE__ */ ae(O(), 1), P = D();
function F({ value: e, reference: t, onOpen: n }) {
	return /* @__PURE__ */ (0, P.jsx)("button", {
		type: "button",
		onClick: n,
		title: e,
		"aria-label": e,
		"data-duplicate-filename": "",
		onCopy: (t) => {
			t.clipboardData.setData("text/plain", e), t.preventDefault();
		},
		className: "min-w-0 cursor-pointer rounded-lg wrap-anywhere text-left text-body-regular underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring",
		children: /* @__PURE__ */ (0, P.jsx)(M, {
			value: e,
			reference: t
		})
	});
}
// src/react/duplicates/duplicates-page.tsx
var I = k("play"), Ae = k("file-stack"), je = x({
	padding: "none",
	radius: "surface",
	className: "mb-6 overflow-hidden dark:bg-background-primary-default"
}), L = "inline-flex h-6 items-center rounded-sm px-1.5 text-caption-1-regular", R = "rounded-sm px-2 py-0.5 text-caption-1-regular leading-5", z = "font-mono text-caption-1-regular leading-5 text-text-secondary", B = () => {
	xe.invalidateQueries({ queryKey: n }), xe.invalidateQueries({
		queryKey: y,
		exact: !0
	});
}, V = (e) => e.reduce((e, t) => e + t.files.length, 0);
function H(e, t) {
	let n = [];
	return {
		key: `keep-${e}`,
		label: t,
		reversal: "undo",
		danger: e === "all",
		holdToConfirm: !0,
		confirm: (t) => {
			let n = de(t, e);
			return {
				title: A("cleanup:duplicates.moveToTrash"),
				danger: e === "all",
				body: A("cleanup:duplicates.trashBody", {
					count: n.length,
					groups: t.length,
					keep: l[e] ?? l.largest,
					size: w(ke(t, n))
				})
			};
		},
		run: async (t) => (n = de(t, e), await b(n, "dispose"), B(), async () => {
			await b(n, "restore"), B();
		}),
		receipt: () => A("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
var Me = (e) => ({
	key: "keep-all",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: A("cleanup:duplicates.markKeepAll"),
		body: A("cleanup:duplicates.keepAllBody", {
			count: e.length,
			files: V(e)
		}),
		recovery: A("cleanup:duplicates.keepAllRecovery")
	}),
	run: async (e) => (await E(e, !0), B(), async () => {
		await E(e, !1), B();
	}),
	receipt: (e) => A("cleanup:duplicates.keptGroups", { count: e.length })
}), Ne = (e) => ({
	key: "unkeep",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: A("cleanup:duplicates.unkeep"),
		body: A("cleanup:duplicates.unkeepBody", { count: e.length })
	}),
	run: async (e) => (await E(e, !1), B(), async () => {
		await E(e, !0), B();
	}),
	receipt: (e) => A("cleanup:duplicates.unkeptGroups", { count: e.length })
});
function Pe(e) {
	return e.identical ? /* @__PURE__ */ (0, P.jsx)("span", {
		className: S(R, "text-(--keep)"),
		children: A("cleanup:duplicates.sha1Match")
	}) : /* @__PURE__ */ (0, P.jsx)("span", {
		className: S(R, "text-text-secondary"),
		children: e.evidence === "same_code_short_copy" ? A("cleanup:duplicates.sameCodeShorter") : A("cleanup:duplicates.byDuration")
	});
}
function Fe({ file: n, reference: i, openItem: a, selected: o, onSelect: s, onKeep: c, onTrash: l, busy: u }) {
	let f = Oe(), m = () => a(n.id), g = [{
		id: "open",
		label: A("catalog:mediaActions.open"),
		icon: h,
		run: m
	}];
	s && g.push({
		id: "select",
		label: A(o ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: ne,
		run: () => s(!o)
	}), c && g.push({
		id: "keep",
		label: A("cleanup:duplicates.keepThisFile"),
		icon: Se,
		disabled: u,
		run: c
	}), l && g.push({
		id: "trash",
		label: A("cleanup:duplicates.moveToTrash"),
		icon: r,
		danger: !0,
		disabled: u,
		run: l
	});
	let te = {
		key: n.id,
		operations: g
	}, re = d[n.location] || n.location || n.drive, _ = `/thumb?id=${n.id}&c=4`;
	return /* @__PURE__ */ (0, P.jsxs)("div", {
		"data-duplicate-file": n.id,
		"data-rectangle-key": n.id,
		className: "duplicate-row items-center gap-3 border-t border-separator-border px-5 py-4 max-compact:p-4",
		onContextMenu: (e) => f.onContextMenu(e, te),
		onKeyDown: (e) => f.onKeyDown(e, te),
		children: [
			f.menu,
			/* @__PURE__ */ (0, P.jsxs)("button", {
				type: "button",
				onClick: m,
				"aria-label": A("cleanup:duplicates.previewFile", { name: n.name }),
				className: "relative row-span-2 inline-grid aspect-16/10 w-full cursor-pointer place-items-center overflow-hidden rounded-2lg bg-media-placeholder text-text-secondary",
				children: [/* @__PURE__ */ (0, P.jsx)(I, {
					"aria-hidden": !0,
					className: "size-6"
				}), /* @__PURE__ */ (0, P.jsx)(ee, {
					src: n.has_cover ? ue(n, 2) : _,
					alt: "",
					loading: "lazy",
					fallbacks: n.has_cover ? [_] : void 0,
					className: "absolute inset-0 size-full object-contain"
				})]
			}),
			/* @__PURE__ */ (0, P.jsxs)("span", {
				className: "flex min-w-0 items-start gap-2 max-duplicate-narrow:col-start-2 max-duplicate-narrow:-col-end-1",
				children: [s ? /* @__PURE__ */ (0, P.jsx)(t, {
					slot: null,
					"aria-label": A("cleanup:duplicates.selectFile", { name: n.name }),
					isSelected: o,
					onChange: s
				}) : null, /* @__PURE__ */ (0, P.jsxs)("span", {
					className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1",
					children: [
						/* @__PURE__ */ (0, P.jsx)(F, {
							value: n.name,
							reference: i?.name,
							onOpen: m
						}),
						n.is_largest || n.is_longest || n.is_new ? /* @__PURE__ */ (0, P.jsxs)("span", {
							className: "flex max-w-full flex-wrap gap-1",
							children: [
								n.is_new ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: S(L, "not-italic bg-background-primary-hover text-text-primary"),
									children: A("cleanup:duplicates.newCopy")
								}) : null,
								n.is_largest ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: S(L, "not-italic bg-background-primary-hover text-text-secondary"),
									children: A("cleanup:duplicates.largest")
								}) : null,
								n.is_longest ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: S(L, "not-italic bg-(--keep)/22 text-(--keep)"),
									children: A("cleanup:duplicates.longest")
								}) : null
							]
						}) : null,
						c ? /* @__PURE__ */ (0, P.jsx)(e, {
							size: "xs",
							variant: "secondary",
							className: "shrink-0",
							"data-duplicate-keep-file": "",
							"data-copy-interact": "",
							disabled: u,
							onClick: c,
							"aria-label": A("cleanup:duplicates.keepNamedFile", { name: n.name }),
							children: /* @__PURE__ */ (0, P.jsx)("span", {
								className: "text-caption-1-regular",
								"data-copy-key": "cleanup.duplicates.keepThisFile",
								children: A("cleanup:duplicates.keepThisFile")
							})
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, P.jsxs)("span", {
				className: `${z} flex min-w-0 items-center gap-1.5`,
				children: [/* @__PURE__ */ (0, P.jsx)(v, { mark: p[n.location] || "database" }), /* @__PURE__ */ (0, P.jsx)("span", {
					title: re,
					className: "min-w-0 truncate",
					children: re
				})]
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: z,
				children: w(n.size || 0)
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: z,
				children: C(n.duration)
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: `${z} col-start-2 -col-end-1 min-w-0 pt-0.5 wrap-anywhere max-duplicate-narrow:col-span-full`,
				children: /* @__PURE__ */ (0, P.jsx)(M, {
					value: n.path ?? "",
					reference: i?.path ?? void 0
				})
			})
		]
	});
}
function Ie({ children: e, commit: t, selecting: n }) {
	let r = De(t, {
		selecting: n,
		items: "[data-duplicate-file][data-rectangle-key]"
	});
	return /* @__PURE__ */ (0, P.jsx)("div", {
		...r,
		children: e
	});
}
function U({ openItem: ee, toast: p, failure: h }) {
	let v = Oe(), [y, ae] = (0, N.useState)("pending"), [x, ue] = (0, N.useState)(""), C = j({
		queryKey: x ? [...n, x] : n,
		queryFn: ({ signal: e }) => ge(e, x),
		placeholderData: (e) => e
	}), E = j({
		queryKey: x ? [...u, x] : u,
		queryFn: ({ signal: e }) => _e(e, x),
		enabled: y === "kept",
		placeholderData: (e) => e
	}), xe = j({
		queryKey: f,
		queryFn: ({ signal: e }) => ve(e)
	}), [D, O] = (0, N.useState)(""), [k, M] = (0, N.useState)(/* @__PURE__ */ new Set()), [F, I] = (0, N.useState)(/* @__PURE__ */ new Set()), L = Te(() => {
		M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set());
	}), z = De(D ? void 0 : (e, t) => M((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e])), {
		selecting: L,
		items: "[data-duplicate-group-tools][data-rectangle-key]"
	}), V = {
		receipt: p,
		failure: (e) => h(A("cleanup:duplicates.bulkFailed"), e)
	}, U = we({
		mutationFn: (e) => b(e, "dispose"),
		onSuccess: (e, t) => {
			I((e) => new Set([...e].filter((e) => !t.includes(e)))), B(), p(A("cleanup:duplicates.movedToTrash", { count: t.length }), { undo: async () => {
				try {
					await b(t, "restore");
				} catch (e) {
					h(A("cleanup:duplicates.undoTrash"), e);
				} finally {
					B();
				}
			} });
		},
		onSettled: () => O("")
	}), Le = we({
		mutationFn: ({ group: e, on: t }) => ye(e.files.map((e) => e.id), t),
		onSuccess: (e, { group: t, on: n }) => {
			B(), p(A(n ? "cleanup:duplicates.keptAll" : "cleanup:duplicates.unkeptOne", { code: t.code }), { undo: async () => {
				try {
					await ye(t.files.map((e) => e.id), !n);
				} catch (e) {
					h(A("cleanup:duplicates.undoKeepAll"), e);
				} finally {
					B();
				}
			} });
		},
		onError: (e) => h(A("cleanup:duplicates.markKeepAll"), e),
		onSettled: () => O("")
	}), Re = Ee("duplicates", { size: (e) => Number(e.reclaimable || 0) }), W = y === "kept", G = W ? E : C, K = G.data;
	if (!K) return G.isPending ? /* @__PURE__ */ (0, P.jsx)("div", {
		role: "status",
		"aria-label": A("shell:spinner.loading"),
		"aria-busy": "true",
		children: /* @__PURE__ */ (0, P.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: fe(y) }
		})
	}) : /* @__PURE__ */ (0, P.jsx)("div", {
		className: "mx-auto w-full max-w-board",
		children: /* @__PURE__ */ (0, P.jsx)(g, {
			titleKey: "cleanup:duplicates.loadFailed",
			query: G
		})
	});
	let q = Re.sort(K.groups ?? []), ze = Number(C.data?.kept ?? K.kept ?? 0), J = ce(xe.data), Y = q.filter((e) => k.has(T(e))), Be = (e) => {
		M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set()), ae(e);
	}, Ve = (e, t) => {
		t && pe(), M((n) => {
			let r = new Set(n);
			return t ? r.add(T(e)) : r.delete(T(e)), r;
		});
	}, X = (e, t) => {
		D || (O(t), Ce(e, q, V).catch(V.failure).finally(() => O("")));
	}, Z = ({ groups: e, keep: t, key: n }) => {
		if (U.isPending) return;
		let r = de(e, t);
		r.length && le({
			title: A("cleanup:duplicates.moveToTrash"),
			body: A("cleanup:duplicates.trashBody", {
				count: r.length,
				groups: e.length,
				keep: l[t] ?? l.largest,
				size: w(ke(e, r))
			}) + A("shell:bulkAction.canUndo"),
			confirmLabel: A("cleanup:duplicates.moveToTrash"),
			danger: t === "all",
			holdToConfirm: !0,
			onConfirm: () => (O(n), U.mutateAsync(r))
		});
	}, He = (e, t) => {
		t && pe(), I((n) => {
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, Ue = (e, t, { files: n = F, keeper: r } = {}) => {
		if (D) return;
		let i = e.files.filter((e) => r ? e.id !== r.id : n.has(e.id)).map((e) => e.id);
		if (!i.length) return;
		let a = {
			count: i.length,
			size: w(ke([e], i))
		}, o = r ? A("cleanup:duplicates.keepThisFileBody", {
			...a,
			name: r.name
		}) : A("cleanup:duplicates.selectedTrashBody", {
			...a,
			remaining: e.files.length - i.length
		});
		le({
			title: A(r ? "cleanup:duplicates.keepThisFile" : "cleanup:duplicates.moveToTrash"),
			body: o + A("shell:bulkAction.canUndo"),
			confirmLabel: A("cleanup:duplicates.moveToTrash"),
			danger: i.length === e.files.length,
			holdToConfirm: !0,
			onConfirm: () => (O(t), U.mutateAsync(i))
		});
	}, Q = (e) => se(D === e && (U.isPending || Le.isPending)), $ = (e, t, n) => {
		Le.isPending || U.isPending || (O(t), Le.mutate({
			group: e,
			on: n
		}));
	}, We = /* @__PURE__ */ (0, P.jsx)(te, {
		label: A("cleanup:duplicates.selectPage"),
		picked: Y.length,
		total: q.length,
		onChange: (e) => {
			e && pe(), M(e ? new Set(q.map(T)) : /* @__PURE__ */ new Set());
		}
	}), Ge = W ? [Ne(A("cleanup:duplicates.unkeep"))] : [
		H("largest", A("cleanup:duplicates.keepLargest")),
		H("longest", A("cleanup:duplicates.keepLongest")),
		...oe(Y, J).map((e) => H(e, A("cleanup:duplicates.keepStorage", { storage: d[e] || e }))),
		Me(A("cleanup:duplicates.keepAll")),
		H("all", A("cleanup:duplicates.trashGroup"))
	];
	return /* @__PURE__ */ (0, P.jsxs)("div", {
		className: "mx-auto w-full max-w-board pb-10.5",
		children: [
			v.menu,
			G.error ? /* @__PURE__ */ (0, P.jsx)(g, {
				titleKey: "cleanup:duplicates.loadFailed",
				query: G
			}) : null,
			/* @__PURE__ */ (0, P.jsx)(o, {
				label: A(W ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				topLabel: A(W ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": "",
					"data-duplicates-frame": ""
				},
				bottomClassName: "min-h-12",
				top: W ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					q.length ? /* @__PURE__ */ (0, P.jsx)(a, {
						busy: D === "all:unkeep",
						onPress: () => X(Ne(A("cleanup:duplicates.allUnkeep")), "all:unkeep"),
						children: A("cleanup:duplicates.allUnkeep")
					}) : null,
					/* @__PURE__ */ (0, P.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, P.jsx)(a, {
						onPress: () => Be("pending"),
						children: A("cleanup:duplicates.backToPending")
					})
				] }) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					q.length ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
						/* @__PURE__ */ (0, P.jsx)(a, {
							busy: D === "all:largest",
							onPress: () => X(H("largest", ""), "all:largest"),
							children: A("cleanup:duplicates.allKeepLargest")
						}),
						/* @__PURE__ */ (0, P.jsx)(a, {
							busy: D === "all:longest",
							onPress: () => X(H("longest", ""), "all:longest"),
							children: A("cleanup:duplicates.allKeepLongest")
						}),
						oe(q, J).map((e) => /* @__PURE__ */ (0, P.jsx)(a, {
							busy: D === `all:${e}`,
							onPress: () => X(H(e, ""), `all:${e}`),
							children: /* @__PURE__ */ (0, P.jsx)(ie, {
								source: e,
								label: A("cleanup:duplicates.allPreferStorage", { storage: d[e] || e })
							})
						}, e)),
						/* @__PURE__ */ (0, P.jsx)(a, {
							busy: D === "all:keep",
							onPress: () => X(Me(""), "all:keep"),
							children: A("cleanup:duplicates.allKeepAll")
						})
					] }) : null,
					/* @__PURE__ */ (0, P.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, P.jsx)(a, {
						onPress: () => Be("kept"),
						children: A("cleanup:duplicates.viewKept", { count: ze })
					})
				] }),
				bottom: /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [/* @__PURE__ */ (0, P.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, P.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								A(W ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.summaryLabel"),
								" · ",
								A("cleanup:duplicates.groupCount", { count: Number(K.total || 0) }),
								" · ",
								W ? A("cleanup:duplicates.keptDetail", { count: Number(K.files || 0) }) : A("cleanup:duplicates.summaryDetail", {
									count: Number(K.files || 0),
									size: w(K.reclaimable)
								})
							]
						}),
						/* @__PURE__ */ (0, P.jsx)(s, {
							label: A("cleanup:duplicates.search"),
							value: x,
							onQuery: (e) => {
								ue(e), M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set());
							}
						}),
						q.length ? We : null
					]
				}), /* @__PURE__ */ (0, P.jsx)("span", {
					"data-entity-sorts": "",
					children: /* @__PURE__ */ (0, P.jsx)(_, {
						sorts: Re.sorts,
						onSort: Re.onSort
					})
				})] })
			}),
			/* @__PURE__ */ (0, P.jsx)(re, {
				label: A("cleanup:duplicates.dockLabel"),
				visible: Y.length > 0,
				count: A("cleanup:duplicates.selectedGroups", { count: Y.length }),
				actions: Ge.map((e) => ({
					action: e,
					items: Y,
					host: V,
					done: () => M(/* @__PURE__ */ new Set())
				})),
				children: /* @__PURE__ */ (0, P.jsx)(e, {
					variant: "ghost",
					size: "small",
					onClick: he,
					children: A("cleanup:duplicates.clearSelection")
				})
			}),
			U.isError ? /* @__PURE__ */ (0, P.jsx)("div", {
				className: "mb-5",
				children: /* @__PURE__ */ (0, P.jsx)(m, {
					tone: "error",
					title: A("cleanup:duplicates.trashFailed"),
					children: me(U.error)
				})
			}) : null,
			q.length ? /* @__PURE__ */ (0, P.jsx)("div", {
				"data-rectangle-gutter": "",
				className: "flow-root",
				...z,
				children: q.map((n, i) => {
					let a = [n], o = (e) => `${i}:${e}`, s = k.has(T(n)), l = () => {
						let e = [{
							id: "select",
							label: s ? A("catalog:mediaActions.deselect") : A("cleanup:duplicates.selectGroup", { code: n.code }),
							icon: ne,
							run: () => Ve(n, !s)
						}, {
							id: "keep",
							label: A(W ? "cleanup:duplicates.unkeep" : "cleanup:duplicates.keepAll"),
							icon: W ? c : Se,
							disabled: !!D,
							run: () => $(n, o("keep"), !W)
						}];
						if (!W) {
							let t = [
								["largest", A("cleanup:duplicates.keepLargest")],
								["longest", A("cleanup:duplicates.keepLongest")],
								...be(n.files, J).map((e) => [e, A("cleanup:duplicates.keepStorage", { storage: d[e] || e })]),
								["all", A("cleanup:duplicates.trashGroup")]
							];
							for (let [n, i] of t) e.push({
								id: n,
								label: i,
								icon: n === "all" ? r : Se,
								danger: n === "all",
								disabled: !!D,
								run: () => Z({
									groups: a,
									keep: n,
									key: o(n)
								})
							});
						}
						return {
							key: T(n),
							operations: e
						};
					};
					return /* @__PURE__ */ (0, P.jsxs)("section", {
						"aria-label": n.code,
						className: je,
						"data-board-selected": k.has(T(n)) || void 0,
						children: [/* @__PURE__ */ (0, P.jsxs)("div", {
							"data-duplicate-group-tools": "",
							"data-rectangle-key": T(n),
							className: "flex flex-wrap items-center gap-3 bg-background-tertiary-default p-5 max-compact:p-4 dark:bg-background-secondary-default",
							onContextMenu: (e) => v.onContextMenu(e, l()),
							onKeyDown: (e) => {
								(e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && v.onKeyDown(e, l());
							},
							children: [
								/* @__PURE__ */ (0, P.jsx)(t, {
									slot: null,
									"aria-label": A("cleanup:duplicates.selectGroup", { code: n.code }),
									isSelected: k.has(T(n)),
									onChange: (e) => Ve(n, e)
								}),
								/* @__PURE__ */ (0, P.jsx)("b", {
									className: "text-title-2-medium text-text-primary",
									children: n.code
								}),
								/* @__PURE__ */ (0, P.jsx)("span", {
									className: "font-mono text-caption-1-regular leading-5 text-text-primary",
									children: A("cleanup:duplicates.groupDetail", {
										count: Number(n.count || 0),
										size: w(n.reclaimable)
									})
								}),
								Pe(n),
								n.new_files ? /* @__PURE__ */ (0, P.jsx)("span", {
									className: S(R, "text-text-primary"),
									children: A("cleanup:duplicates.newFiles", { count: n.new_files })
								}) : null,
								n.cross_drive ? /* @__PURE__ */ (0, P.jsx)("span", {
									className: S(R, "text-text-secondary"),
									children: A("cleanup:duplicates.crossDrive", { drives: n.drives.join(" ") })
								}) : null,
								/* @__PURE__ */ (0, P.jsx)("span", {
									className: "ml-auto flex flex-wrap gap-2 max-compact:ml-0 max-compact:w-full",
									children: W ? /* @__PURE__ */ (0, P.jsx)(e, {
										variant: "secondary",
										size: "small",
										...Q(o("unkeep")),
										onClick: () => $(n, o("unkeep"), !1),
										children: A("cleanup:duplicates.unkeep")
									}) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("files")),
											disabled: D !== "" || !n.files.some((e) => F.has(e.id)),
											onClick: () => Ue(n, o("files")),
											children: A("cleanup:duplicates.trashSelectedFiles", { count: n.files.filter((e) => F.has(e.id)).length })
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("largest")),
											onClick: () => Z({
												groups: a,
												keep: "largest",
												key: o("largest")
											}),
											children: A("cleanup:duplicates.keepLargest")
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("longest")),
											onClick: () => Z({
												groups: a,
												keep: "longest",
												key: o("longest")
											}),
											children: A("cleanup:duplicates.keepLongest")
										}),
										be(n.files, J).map((t) => /* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o(t)),
											onClick: () => Z({
												groups: a,
												keep: t,
												key: o(t)
											}),
											children: /* @__PURE__ */ (0, P.jsx)(ie, {
												source: t,
												label: A("cleanup:duplicates.keepStorage", { storage: d[t] || t })
											})
										}, t)),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("keep")),
											onClick: () => $(n, o("keep"), !0),
											children: A("cleanup:duplicates.keepAll")
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("all")),
											onClick: () => Z({
												groups: a,
												keep: "all",
												key: o("all")
											}),
											children: A("cleanup:duplicates.trashGroup")
										})
									] })
								})
							]
						}), /* @__PURE__ */ (0, P.jsx)(Ie, {
							selecting: L,
							commit: !D && !W ? (e, t) => I((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
							children: n.files.map((e) => /* @__PURE__ */ (0, P.jsx)(Fe, {
								file: e,
								reference: n.files.find((t) => t.id !== e.id),
								openItem: ee,
								selected: F.has(e.id),
								onSelect: W ? void 0 : (t) => He(e.id, t),
								busy: !!D,
								onKeep: W || n.files.length < 2 ? void 0 : () => Ue(n, o("keep-file"), { keeper: e }),
								onTrash: W ? void 0 : () => Ue(n, o("files"), { files: /* @__PURE__ */ new Set([e.id]) })
							}, e.id))
						})]
					}, T(n));
				})
			}) : x ? /* @__PURE__ */ (0, P.jsx)(i, {
				icon: Ae,
				title: A("cleanup:duplicates.noMatches"),
				actions: /* @__PURE__ */ (0, P.jsx)(e, {
					size: "small",
					onClick: () => ue(""),
					children: A("catalog:shared.clearFilters")
				}),
				children: null
			}) : W ? /* @__PURE__ */ (0, P.jsx)(i, {
				icon: Ae,
				title: A("cleanup:duplicates.keptEmptyTitle")
			}) : /* @__PURE__ */ (0, P.jsx)(i, {
				icon: Ae,
				title: A("cleanup:duplicates.emptyTitle"),
				children: A("cleanup:duplicates.emptyBody")
			}),
			q.length > 0 && K.total > q.length ? /* @__PURE__ */ (0, P.jsx)("p", {
				className: "text-center text-caption-1-regular text-text-secondary",
				children: A("cleanup:duplicates.topGroups", {
					shown: q.length.toLocaleString(),
					count: Number(K.total)
				})
			}) : null
		]
	});
}
export { U as DuplicatesPage };

//# debugId=401fd2a1-0f1c-4510-8422-100272dcf384