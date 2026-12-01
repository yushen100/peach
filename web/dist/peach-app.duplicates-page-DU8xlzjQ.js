(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "800ca6c1-57f8-4401-b9cb-c8cfb8b2e5c7", e._sentryDebugIdIdentifier = "sentry-dbid-800ca6c1-57f8-4401-b9cb-c8cfb8b2e5c7");
	} catch {}
})();
import { Button as e, Checkbox as t, DUPLICATES_KEY as n, EmptyState as r, FilterActionButton as i, FilterGlassRows as a, FilterSearch as o, Gg as ee, H7 as te, ImageWithFallback as s, JZ as c, KEEP_LABELS as l, KEPT_DUPLICATES_KEY as u, LOC as d, M6 as ne, MEDIA_SOURCES_KEY as f, MEDIA_SOURCE_ICONS as p, Note as m, QueryErrorNote as h, SelectAllButton as g, SelectionDock as re, SortKeys as ie, SourceLabel as ae, SourceMark as _, TRASH_KEY as oe, __toESM as se, batchOperate as v, bulkCloudPreferences as ce, busyProps as le, cardClass as y, cloudLocations as ue, confirmModal as de, coverUrl as b, duplicateVictims as x, duplicatesSkeleton as fe, enterPageSelection as S, errorMessage as pe, exitPageSelection as me, fetchDuplicates as he, fetchKeptDuplicates as ge, fetchMediaSources as _e, fmtDur as ve, fmtSize as C, groupKey as w, keepGroup as ye, keepGroups as T, mixedCloudPreferences as be, queryClient as xe, qx as Se, require_jsx_runtime as E, require_react as D, runBulkAction as Ce, spriteGlyph as O, t as k, useMutation as we, usePageSelection as Te, useQuery as A, useQueueSort as Ee, useRectangleSelection as De, useWorkContextMenu as Oe, victimBytes as j } from "./peach-app.js";
import { ComparisonText as M } from "./peach-app.comparison-text-CyF--PA8.js";
// src/react/components/filename-comparison.tsx
var N = /* @__PURE__ */ se(D(), 1), P = E();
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
var I = O("play"), L = O("file-stack"), ke = y({
	padding: "none",
	radius: "surface",
	className: "mb-6 overflow-hidden dark:bg-background-primary-default"
}), R = "inline-flex h-6 items-center rounded-sm px-1.5 text-caption-1-regular", z = "rounded-sm px-2 py-0.5 text-caption-1-regular leading-5", B = "font-mono text-caption-1-regular leading-5 text-text-secondary", V = () => {
	xe.invalidateQueries({ queryKey: n }), xe.invalidateQueries({
		queryKey: oe,
		exact: !0
	});
}, H = (e) => e.reduce((e, t) => e + t.files.length, 0);
function U(e, t) {
	let n = [];
	return {
		key: `keep-${e}`,
		label: t,
		reversal: "undo",
		danger: e === "all",
		holdToConfirm: !0,
		confirm: (t) => {
			let n = x(t, e);
			return {
				title: k("cleanup:duplicates.moveToTrash"),
				danger: e === "all",
				body: k("cleanup:duplicates.trashBody", {
					count: n.length,
					groups: t.length,
					keep: l[e] ?? l.largest,
					size: C(j(t, n))
				})
			};
		},
		run: async (t) => (n = x(t, e), await v(n, "dispose"), V(), async () => {
			await v(n, "restore"), V();
		}),
		receipt: () => k("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
var Ae = (e) => ({
	key: "keep-all",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: k("cleanup:duplicates.markKeepAll"),
		body: k("cleanup:duplicates.keepAllBody", {
			count: e.length,
			files: H(e)
		}),
		recovery: k("cleanup:duplicates.keepAllRecovery")
	}),
	run: async (e) => (await T(e, !0), V(), async () => {
		await T(e, !1), V();
	}),
	receipt: (e) => k("cleanup:duplicates.keptGroups", { count: e.length })
}), je = (e) => ({
	key: "unkeep",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: k("cleanup:duplicates.unkeep"),
		body: k("cleanup:duplicates.unkeepBody", { count: e.length })
	}),
	run: async (e) => (await T(e, !1), V(), async () => {
		await T(e, !0), V();
	}),
	receipt: (e) => k("cleanup:duplicates.unkeptGroups", { count: e.length })
});
function Me(e) {
	return e.identical ? /* @__PURE__ */ (0, P.jsx)("span", {
		className: `${z} text-(--keep)`,
		children: k("cleanup:duplicates.sha1Match")
	}) : /* @__PURE__ */ (0, P.jsx)("span", {
		className: `${z} text-text-secondary`,
		children: e.evidence === "same_code_short_copy" ? k("cleanup:duplicates.sameCodeShorter") : k("cleanup:duplicates.byDuration")
	});
}
function Ne({ file: n, reference: r, openItem: i, selected: a, onSelect: o, onKeep: c, onTrash: l, busy: u }) {
	let f = Oe(), m = () => i(n.id), h = [{
		id: "open",
		label: k("catalog:mediaActions.open"),
		icon: ee,
		run: m
	}];
	o && h.push({
		id: "select",
		label: k(a ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: te,
		run: () => o(!a)
	}), c && h.push({
		id: "keep",
		label: k("cleanup:duplicates.keepThisFile"),
		icon: Se,
		disabled: u,
		run: c
	}), l && h.push({
		id: "trash",
		label: k("cleanup:duplicates.moveToTrash"),
		icon: ne,
		danger: !0,
		disabled: u,
		run: l
	});
	let g = {
		key: n.id,
		operations: h
	}, re = d[n.location] || n.location || n.drive, ie = `/thumb?id=${n.id}&c=4`;
	return /* @__PURE__ */ (0, P.jsxs)("div", {
		"data-duplicate-file": n.id,
		"data-rectangle-key": n.id,
		className: "duplicate-row items-center gap-3 border-t border-separator-border px-5 py-4 max-compact:p-4",
		onContextMenu: (e) => f.onContextMenu(e, g),
		onKeyDown: (e) => f.onKeyDown(e, g),
		children: [
			f.menu,
			/* @__PURE__ */ (0, P.jsxs)("button", {
				type: "button",
				onClick: m,
				"aria-label": k("cleanup:duplicates.previewFile", { name: n.name }),
				className: "relative row-span-2 inline-grid aspect-16/10 w-full cursor-pointer place-items-center overflow-hidden rounded-2lg bg-media-placeholder text-text-secondary",
				children: [/* @__PURE__ */ (0, P.jsx)(I, {
					"aria-hidden": !0,
					className: "size-6"
				}), /* @__PURE__ */ (0, P.jsx)(s, {
					src: n.has_cover ? b(n, 2) : ie,
					alt: "",
					loading: "lazy",
					fallbacks: n.has_cover ? [ie] : void 0,
					className: "absolute inset-0 size-full object-contain"
				})]
			}),
			/* @__PURE__ */ (0, P.jsxs)("span", {
				className: "flex min-w-0 items-start gap-2 max-duplicate-narrow:col-start-2 max-duplicate-narrow:-col-end-1",
				children: [o ? /* @__PURE__ */ (0, P.jsx)(t, {
					slot: null,
					"aria-label": k("cleanup:duplicates.selectFile", { name: n.name }),
					isSelected: a,
					onChange: o
				}) : null, /* @__PURE__ */ (0, P.jsxs)("span", {
					className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1",
					children: [
						/* @__PURE__ */ (0, P.jsx)(F, {
							value: n.name,
							reference: r?.name,
							onOpen: m
						}),
						n.is_largest || n.is_longest || n.is_new ? /* @__PURE__ */ (0, P.jsxs)("span", {
							className: "flex max-w-full flex-wrap gap-1",
							children: [
								n.is_new ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: `${R} not-italic bg-background-primary-hover text-text-primary`,
									children: k("cleanup:duplicates.newCopy")
								}) : null,
								n.is_largest ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: `${R} not-italic bg-background-primary-hover text-text-secondary`,
									children: k("cleanup:duplicates.largest")
								}) : null,
								n.is_longest ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: `${R} not-italic bg-(--keep)/22 text-(--keep)`,
									children: k("cleanup:duplicates.longest")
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
							"aria-label": k("cleanup:duplicates.keepNamedFile", { name: n.name }),
							children: /* @__PURE__ */ (0, P.jsx)("span", {
								className: "text-caption-1-regular",
								"data-copy-key": "cleanup.duplicates.keepThisFile",
								children: k("cleanup:duplicates.keepThisFile")
							})
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, P.jsxs)("span", {
				className: `${B} flex min-w-0 items-center gap-1.5`,
				children: [/* @__PURE__ */ (0, P.jsx)(_, { mark: p[n.location] || "database" }), /* @__PURE__ */ (0, P.jsx)("span", {
					title: re,
					className: "min-w-0 truncate",
					children: re
				})]
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: B,
				children: C(n.size || 0)
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: B,
				children: ve(n.duration)
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: `${B} col-start-2 -col-end-1 min-w-0 pt-0.5 wrap-anywhere max-duplicate-narrow:col-span-full`,
				children: /* @__PURE__ */ (0, P.jsx)(M, {
					value: n.path ?? "",
					reference: r?.path ?? void 0
				})
			})
		]
	});
}
function Pe({ children: e, commit: t, selecting: n }) {
	let r = De(t, {
		selecting: n,
		items: "[data-duplicate-file][data-rectangle-key]"
	});
	return /* @__PURE__ */ (0, P.jsx)("div", {
		...r,
		children: e
	});
}
function W({ openItem: ee, toast: s, failure: p }) {
	let _ = Oe(), [oe, se] = (0, N.useState)("pending"), [y, b] = (0, N.useState)(""), ve = A({
		queryKey: y ? [...n, y] : n,
		queryFn: ({ signal: e }) => he(e, y),
		placeholderData: (e) => e
	}), T = A({
		queryKey: y ? [...u, y] : u,
		queryFn: ({ signal: e }) => ge(e, y),
		enabled: oe === "kept",
		placeholderData: (e) => e
	}), xe = A({
		queryKey: f,
		queryFn: ({ signal: e }) => _e(e)
	}), [E, D] = (0, N.useState)(""), [O, M] = (0, N.useState)(/* @__PURE__ */ new Set()), [F, I] = (0, N.useState)(/* @__PURE__ */ new Set()), R = Te(() => {
		M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set());
	}), B = De(E ? void 0 : (e, t) => M((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e])), {
		selecting: R,
		items: "[data-duplicate-group-tools][data-rectangle-key]"
	}), H = {
		receipt: s,
		failure: (e) => p(k("cleanup:duplicates.bulkFailed"), e)
	}, W = we({
		mutationFn: (e) => v(e, "dispose"),
		onSuccess: (e, t) => {
			I((e) => new Set([...e].filter((e) => !t.includes(e)))), V(), s(k("cleanup:duplicates.movedToTrash", { count: t.length }), { undo: async () => {
				try {
					await v(t, "restore");
				} catch (e) {
					p(k("cleanup:duplicates.undoTrash"), e);
				} finally {
					V();
				}
			} });
		},
		onSettled: () => D("")
	}), Fe = we({
		mutationFn: ({ group: e, on: t }) => ye(e.files.map((e) => e.id), t),
		onSuccess: (e, { group: t, on: n }) => {
			V(), s(k(n ? "cleanup:duplicates.keptAll" : "cleanup:duplicates.unkeptOne", { code: t.code }), { undo: async () => {
				try {
					await ye(t.files.map((e) => e.id), !n);
				} catch (e) {
					p(k("cleanup:duplicates.undoKeepAll"), e);
				} finally {
					V();
				}
			} });
		},
		onError: (e) => p(k("cleanup:duplicates.markKeepAll"), e),
		onSettled: () => D("")
	}), Ie = Ee("duplicates", { size: (e) => Number(e.reclaimable || 0) }), G = oe === "kept", K = G ? T : ve, q = K.data;
	if (!q) return K.isPending ? /* @__PURE__ */ (0, P.jsx)("div", {
		role: "status",
		"aria-label": k("shell:spinner.loading"),
		"aria-busy": "true",
		children: /* @__PURE__ */ (0, P.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: fe() }
		})
	}) : /* @__PURE__ */ (0, P.jsx)("div", {
		className: "mx-auto w-full max-w-board",
		children: /* @__PURE__ */ (0, P.jsx)(h, {
			titleKey: "cleanup:duplicates.loadFailed",
			query: K
		})
	});
	let J = Ie.sort(q.groups ?? []), Le = Number(ve.data?.kept ?? q.kept ?? 0), Y = ue(xe.data), X = J.filter((e) => O.has(w(e))), Re = (e) => {
		M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set()), se(e);
	}, ze = (e, t) => {
		t && S(), M((n) => {
			let r = new Set(n);
			return t ? r.add(w(e)) : r.delete(w(e)), r;
		});
	}, Z = (e, t) => {
		E || (D(t), Ce(e, J, H).catch(H.failure).finally(() => D("")));
	}, Q = ({ groups: e, keep: t, key: n }) => {
		if (W.isPending) return;
		let r = x(e, t);
		r.length && de({
			title: k("cleanup:duplicates.moveToTrash"),
			body: k("cleanup:duplicates.trashBody", {
				count: r.length,
				groups: e.length,
				keep: l[t] ?? l.largest,
				size: C(j(e, r))
			}) + k("shell:bulkAction.canUndo"),
			confirmLabel: k("cleanup:duplicates.moveToTrash"),
			danger: t === "all",
			holdToConfirm: !0,
			onConfirm: () => (D(n), W.mutateAsync(r))
		});
	}, Be = (e, t) => {
		t && S(), I((n) => {
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, Ve = (e, t, { files: n = F, keeper: r } = {}) => {
		if (E) return;
		let i = e.files.filter((e) => r ? e.id !== r.id : n.has(e.id)).map((e) => e.id);
		if (!i.length) return;
		let a = {
			count: i.length,
			size: C(j([e], i))
		}, o = r ? k("cleanup:duplicates.keepThisFileBody", {
			...a,
			name: r.name
		}) : k("cleanup:duplicates.selectedTrashBody", {
			...a,
			remaining: e.files.length - i.length
		});
		de({
			title: k(r ? "cleanup:duplicates.keepThisFile" : "cleanup:duplicates.moveToTrash"),
			body: o + k("shell:bulkAction.canUndo"),
			confirmLabel: k("cleanup:duplicates.moveToTrash"),
			danger: i.length === e.files.length,
			holdToConfirm: !0,
			onConfirm: () => (D(t), W.mutateAsync(i))
		});
	}, $ = (e) => le(E === e && (W.isPending || Fe.isPending)), He = (e, t, n) => {
		Fe.isPending || W.isPending || (D(t), Fe.mutate({
			group: e,
			on: n
		}));
	}, Ue = /* @__PURE__ */ (0, P.jsx)(g, {
		label: k("cleanup:duplicates.selectPage"),
		picked: X.length,
		total: J.length,
		onChange: (e) => {
			e && S(), M(e ? new Set(J.map(w)) : /* @__PURE__ */ new Set());
		}
	}), We = G ? [je(k("cleanup:duplicates.unkeep"))] : [
		U("largest", k("cleanup:duplicates.keepLargest")),
		U("longest", k("cleanup:duplicates.keepLongest")),
		...ce(X, Y).map((e) => U(e, k("cleanup:duplicates.keepStorage", { storage: d[e] || e }))),
		Ae(k("cleanup:duplicates.keepAll")),
		U("all", k("cleanup:duplicates.trashGroup"))
	];
	return /* @__PURE__ */ (0, P.jsxs)("div", {
		className: "mx-auto w-full max-w-board pb-10.5",
		children: [
			_.menu,
			K.error ? /* @__PURE__ */ (0, P.jsx)(h, {
				titleKey: "cleanup:duplicates.loadFailed",
				query: K
			}) : null,
			/* @__PURE__ */ (0, P.jsx)(a, {
				label: k(G ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				topLabel: k(G ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": "",
					"data-duplicates-frame": ""
				},
				bottomClassName: "min-h-12",
				top: G ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					J.length ? /* @__PURE__ */ (0, P.jsx)(i, {
						busy: E === "all:unkeep",
						onPress: () => Z(je(k("cleanup:duplicates.allUnkeep")), "all:unkeep"),
						children: k("cleanup:duplicates.allUnkeep")
					}) : null,
					/* @__PURE__ */ (0, P.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, P.jsx)(i, {
						onPress: () => Re("pending"),
						children: k("cleanup:duplicates.backToPending")
					})
				] }) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					J.length ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
						/* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === "all:largest",
							onPress: () => Z(U("largest", ""), "all:largest"),
							children: k("cleanup:duplicates.allKeepLargest")
						}),
						/* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === "all:longest",
							onPress: () => Z(U("longest", ""), "all:longest"),
							children: k("cleanup:duplicates.allKeepLongest")
						}),
						ce(J, Y).map((e) => /* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === `all:${e}`,
							onPress: () => Z(U(e, ""), `all:${e}`),
							children: /* @__PURE__ */ (0, P.jsx)(ae, {
								source: e,
								label: k("cleanup:duplicates.allPreferStorage", { storage: d[e] || e })
							})
						}, e)),
						/* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === "all:keep",
							onPress: () => Z(Ae(""), "all:keep"),
							children: k("cleanup:duplicates.allKeepAll")
						})
					] }) : null,
					/* @__PURE__ */ (0, P.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, P.jsx)(i, {
						onPress: () => Re("kept"),
						children: k("cleanup:duplicates.viewKept", { count: Le })
					})
				] }),
				bottom: /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [/* @__PURE__ */ (0, P.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, P.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								k(G ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.summaryLabel"),
								" · ",
								k("cleanup:duplicates.groupCount", { count: Number(q.total || 0) }),
								" · ",
								G ? k("cleanup:duplicates.keptDetail", { count: Number(q.files || 0) }) : k("cleanup:duplicates.summaryDetail", {
									count: Number(q.files || 0),
									size: C(q.reclaimable)
								})
							]
						}),
						/* @__PURE__ */ (0, P.jsx)(o, {
							label: k("cleanup:duplicates.search"),
							value: y,
							onQuery: (e) => {
								b(e), M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set());
							}
						}),
						J.length ? Ue : null
					]
				}), /* @__PURE__ */ (0, P.jsx)("span", {
					"data-entity-sorts": "",
					children: /* @__PURE__ */ (0, P.jsx)(ie, {
						sorts: Ie.sorts,
						onSort: Ie.onSort
					})
				})] })
			}),
			/* @__PURE__ */ (0, P.jsx)(re, {
				label: k("cleanup:duplicates.dockLabel"),
				visible: X.length > 0,
				count: k("cleanup:duplicates.selectedGroups", { count: X.length }),
				actions: We.map((e) => ({
					action: e,
					items: X,
					host: H,
					done: () => M(/* @__PURE__ */ new Set())
				})),
				children: /* @__PURE__ */ (0, P.jsx)(e, {
					variant: "ghost",
					size: "small",
					onClick: me,
					children: k("cleanup:duplicates.clearSelection")
				})
			}),
			W.isError ? /* @__PURE__ */ (0, P.jsx)("div", {
				className: "mb-5",
				children: /* @__PURE__ */ (0, P.jsx)(m, {
					tone: "error",
					title: k("cleanup:duplicates.trashFailed"),
					children: pe(W.error)
				})
			}) : null,
			J.length ? /* @__PURE__ */ (0, P.jsx)("div", {
				"data-rectangle-gutter": "",
				className: "flow-root",
				...B,
				children: J.map((n, r) => {
					let i = [n], a = (e) => `${r}:${e}`, o = O.has(w(n)), s = () => {
						let e = [{
							id: "select",
							label: o ? k("catalog:mediaActions.deselect") : k("cleanup:duplicates.selectGroup", { code: n.code }),
							icon: te,
							run: () => ze(n, !o)
						}, {
							id: "keep",
							label: k(G ? "cleanup:duplicates.unkeep" : "cleanup:duplicates.keepAll"),
							icon: G ? c : Se,
							disabled: !!E,
							run: () => He(n, a("keep"), !G)
						}];
						if (!G) {
							let t = [
								["largest", k("cleanup:duplicates.keepLargest")],
								["longest", k("cleanup:duplicates.keepLongest")],
								...be(n.files, Y).map((e) => [e, k("cleanup:duplicates.keepStorage", { storage: d[e] || e })]),
								["all", k("cleanup:duplicates.trashGroup")]
							];
							for (let [n, r] of t) e.push({
								id: n,
								label: r,
								icon: n === "all" ? ne : Se,
								danger: n === "all",
								disabled: !!E,
								run: () => Q({
									groups: i,
									keep: n,
									key: a(n)
								})
							});
						}
						return {
							key: w(n),
							operations: e
						};
					};
					return /* @__PURE__ */ (0, P.jsxs)("section", {
						"aria-label": n.code,
						className: ke,
						"data-board-selected": O.has(w(n)) || void 0,
						children: [/* @__PURE__ */ (0, P.jsxs)("div", {
							"data-duplicate-group-tools": "",
							"data-rectangle-key": w(n),
							className: "flex flex-wrap items-center gap-3 bg-background-tertiary-default p-5 max-compact:p-4 dark:bg-background-secondary-default",
							onContextMenu: (e) => _.onContextMenu(e, s()),
							onKeyDown: (e) => {
								(e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && _.onKeyDown(e, s());
							},
							children: [
								/* @__PURE__ */ (0, P.jsx)(t, {
									slot: null,
									"aria-label": k("cleanup:duplicates.selectGroup", { code: n.code }),
									isSelected: O.has(w(n)),
									onChange: (e) => ze(n, e)
								}),
								/* @__PURE__ */ (0, P.jsx)("b", {
									className: "text-title-2-medium text-text-primary",
									children: n.code
								}),
								/* @__PURE__ */ (0, P.jsx)("span", {
									className: "font-mono text-caption-1-regular leading-5 text-text-primary",
									children: k("cleanup:duplicates.groupDetail", {
										count: Number(n.count || 0),
										size: C(n.reclaimable)
									})
								}),
								Me(n),
								n.new_files ? /* @__PURE__ */ (0, P.jsx)("span", {
									className: `${z} text-text-primary`,
									children: k("cleanup:duplicates.newFiles", { count: n.new_files })
								}) : null,
								n.cross_drive ? /* @__PURE__ */ (0, P.jsx)("span", {
									className: `${z} text-text-secondary`,
									children: k("cleanup:duplicates.crossDrive", { drives: n.drives.join(" ") })
								}) : null,
								/* @__PURE__ */ (0, P.jsx)("span", {
									className: "ml-auto flex flex-wrap gap-2 max-compact:ml-0 max-compact:w-full",
									children: G ? /* @__PURE__ */ (0, P.jsx)(e, {
										variant: "secondary",
										size: "small",
										...$(a("unkeep")),
										onClick: () => He(n, a("unkeep"), !1),
										children: k("cleanup:duplicates.unkeep")
									}) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...$(a("files")),
											disabled: E !== "" || !n.files.some((e) => F.has(e.id)),
											onClick: () => Ve(n, a("files")),
											children: k("cleanup:duplicates.trashSelectedFiles", { count: n.files.filter((e) => F.has(e.id)).length })
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...$(a("largest")),
											onClick: () => Q({
												groups: i,
												keep: "largest",
												key: a("largest")
											}),
											children: k("cleanup:duplicates.keepLargest")
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...$(a("longest")),
											onClick: () => Q({
												groups: i,
												keep: "longest",
												key: a("longest")
											}),
											children: k("cleanup:duplicates.keepLongest")
										}),
										be(n.files, Y).map((t) => /* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...$(a(t)),
											onClick: () => Q({
												groups: i,
												keep: t,
												key: a(t)
											}),
											children: /* @__PURE__ */ (0, P.jsx)(ae, {
												source: t,
												label: k("cleanup:duplicates.keepStorage", { storage: d[t] || t })
											})
										}, t)),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...$(a("keep")),
											onClick: () => He(n, a("keep"), !0),
											children: k("cleanup:duplicates.keepAll")
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...$(a("all")),
											onClick: () => Q({
												groups: i,
												keep: "all",
												key: a("all")
											}),
											children: k("cleanup:duplicates.trashGroup")
										})
									] })
								})
							]
						}), /* @__PURE__ */ (0, P.jsx)(Pe, {
							selecting: R,
							commit: !E && !G ? (e, t) => I((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
							children: n.files.map((e) => /* @__PURE__ */ (0, P.jsx)(Ne, {
								file: e,
								reference: n.files.find((t) => t.id !== e.id),
								openItem: ee,
								selected: F.has(e.id),
								onSelect: G ? void 0 : (t) => Be(e.id, t),
								busy: !!E,
								onKeep: G || n.files.length < 2 ? void 0 : () => Ve(n, a("keep-file"), { keeper: e }),
								onTrash: G ? void 0 : () => Ve(n, a("files"), { files: /* @__PURE__ */ new Set([e.id]) })
							}, e.id))
						})]
					}, w(n));
				})
			}) : y ? /* @__PURE__ */ (0, P.jsx)(r, {
				icon: L,
				title: k("cleanup:duplicates.noMatches"),
				actions: /* @__PURE__ */ (0, P.jsx)(e, {
					size: "small",
					onClick: () => b(""),
					children: k("catalog:shared.clearFilters")
				}),
				children: null
			}) : G ? /* @__PURE__ */ (0, P.jsx)(r, {
				icon: L,
				title: k("cleanup:duplicates.keptEmptyTitle"),
				children: k("cleanup:duplicates.keptEmptyBody")
			}) : /* @__PURE__ */ (0, P.jsx)(r, {
				icon: L,
				title: k("cleanup:duplicates.emptyTitle"),
				children: k("cleanup:duplicates.emptyBody")
			}),
			J.length > 0 && q.total > J.length ? /* @__PURE__ */ (0, P.jsx)("p", {
				className: "text-center text-caption-1-regular text-text-secondary",
				children: k("cleanup:duplicates.topGroups", {
					shown: J.length.toLocaleString(),
					count: Number(q.total)
				})
			}) : null
		]
	});
}
export { W as DuplicatesPage };

//# debugId=800ca6c1-57f8-4401-b9cb-c8cfb8b2e5c7