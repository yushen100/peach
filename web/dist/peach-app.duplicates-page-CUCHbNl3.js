(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "831f5b05-d22b-4f5a-9330-ffdf3ba49996", e._sentryDebugIdIdentifier = "sentry-dbid-831f5b05-d22b-4f5a-9330-ffdf3ba49996");
	} catch {}
})();
import { Button as e, Checkbox as t, DUPLICATES_KEY as n, EmptyState as r, FilterActionButton as i, FilterGlassRows as a, FilterSearch as o, Gg as ee, H7 as te, ImageWithFallback as s, JZ as c, KEEP_LABELS as l, KEPT_DUPLICATES_KEY as u, LOC as d, M6 as ne, MEDIA_SOURCES_KEY as f, MEDIA_SOURCE_ICONS as p, Note as m, QueryErrorNote as h, SelectAllButton as g, SelectionDock as re, SortKeys as ie, SourceLabel as ae, SourceMark as _, TRASH_KEY as v, __toESM as oe, batchOperate as y, bulkCloudPreferences as se, busyProps as ce, cardClass as b, cloudLocations as le, confirmModal as ue, coverUrl as de, duplicateVictims as x, duplicatesSkeleton as fe, enterPageSelection as S, errorMessage as pe, exitPageSelection as me, fetchDuplicates as he, fetchKeptDuplicates as ge, fetchMediaSources as _e, fmtDur as ve, fmtSize as C, groupKey as w, keepGroup as ye, keepGroups as T, mixedCloudPreferences as be, queryClient as xe, qx as Se, require_jsx_runtime as E, require_react as D, runBulkAction as Ce, spriteGlyph as O, t as k, useMutation as we, usePageSelection as Te, useQuery as A, useQueueSort as Ee, useRectangleSelection as De, useWorkContextMenu as Oe, victimBytes as j } from "./peach-app.js";
import { ComparisonText as M } from "./peach-app.comparison-text-CyF--PA8.js";
// src/react/components/filename-comparison.tsx
var N = /* @__PURE__ */ oe(D(), 1), P = E();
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
var I = O("play"), ke = O("file-stack"), Ae = b({
	padding: "none",
	radius: "surface",
	className: "mb-6 overflow-hidden dark:bg-background-primary-default"
}), L = "inline-flex h-6 items-center rounded-sm px-1.5 text-caption-1-regular", R = "rounded-sm px-2 py-0.5 text-caption-1-regular leading-5", z = "font-mono text-caption-1-regular leading-5 text-text-secondary", B = () => {
	xe.invalidateQueries({ queryKey: n }), xe.invalidateQueries({
		queryKey: v,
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
		run: async (t) => (n = x(t, e), await y(n, "dispose"), B(), async () => {
			await y(n, "restore"), B();
		}),
		receipt: () => k("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
var je = (e) => ({
	key: "keep-all",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: k("cleanup:duplicates.markKeepAll"),
		body: k("cleanup:duplicates.keepAllBody", {
			count: e.length,
			files: V(e)
		}),
		recovery: k("cleanup:duplicates.keepAllRecovery")
	}),
	run: async (e) => (await T(e, !0), B(), async () => {
		await T(e, !1), B();
	}),
	receipt: (e) => k("cleanup:duplicates.keptGroups", { count: e.length })
}), Me = (e) => ({
	key: "unkeep",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: k("cleanup:duplicates.unkeep"),
		body: k("cleanup:duplicates.unkeepBody", { count: e.length })
	}),
	run: async (e) => (await T(e, !1), B(), async () => {
		await T(e, !0), B();
	}),
	receipt: (e) => k("cleanup:duplicates.unkeptGroups", { count: e.length })
});
function Ne(e) {
	return e.identical ? /* @__PURE__ */ (0, P.jsx)("span", {
		className: `${R} text-(--keep)`,
		children: k("cleanup:duplicates.sha1Match")
	}) : /* @__PURE__ */ (0, P.jsx)("span", {
		className: `${R} text-text-secondary`,
		children: e.evidence === "same_code_short_copy" ? k("cleanup:duplicates.sameCodeShorter") : k("cleanup:duplicates.byDuration")
	});
}
function Pe({ file: n, reference: r, openItem: i, selected: a, onSelect: o, onKeep: c, onTrash: l, busy: u }) {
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
					src: n.has_cover ? de(n, 2) : ie,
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
									className: `${L} not-italic bg-background-primary-hover text-text-primary`,
									children: k("cleanup:duplicates.newCopy")
								}) : null,
								n.is_largest ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: `${L} not-italic bg-background-primary-hover text-text-secondary`,
									children: k("cleanup:duplicates.largest")
								}) : null,
								n.is_longest ? /* @__PURE__ */ (0, P.jsx)("i", {
									className: `${L} not-italic bg-(--keep)/22 text-(--keep)`,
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
				className: `${z} flex min-w-0 items-center gap-1.5`,
				children: [/* @__PURE__ */ (0, P.jsx)(_, { mark: p[n.location] || "database" }), /* @__PURE__ */ (0, P.jsx)("span", {
					title: re,
					className: "min-w-0 truncate",
					children: re
				})]
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: z,
				children: C(n.size || 0)
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: z,
				children: ve(n.duration)
			}),
			/* @__PURE__ */ (0, P.jsx)("span", {
				className: `${z} col-start-2 -col-end-1 min-w-0 pt-0.5 wrap-anywhere max-duplicate-narrow:col-span-full`,
				children: /* @__PURE__ */ (0, P.jsx)(M, {
					value: n.path ?? "",
					reference: r?.path ?? void 0
				})
			})
		]
	});
}
function Fe({ children: e, commit: t, selecting: n }) {
	let r = De(t, {
		selecting: n,
		items: "[data-duplicate-file][data-rectangle-key]"
	});
	return /* @__PURE__ */ (0, P.jsx)("div", {
		...r,
		children: e
	});
}
function U({ openItem: ee, toast: s, failure: p }) {
	let _ = Oe(), [v, oe] = (0, N.useState)("pending"), [b, de] = (0, N.useState)(""), ve = A({
		queryKey: b ? [...n, b] : n,
		queryFn: ({ signal: e }) => he(e, b),
		placeholderData: (e) => e
	}), T = A({
		queryKey: b ? [...u, b] : u,
		queryFn: ({ signal: e }) => ge(e, b),
		enabled: v === "kept",
		placeholderData: (e) => e
	}), xe = A({
		queryKey: f,
		queryFn: ({ signal: e }) => _e(e)
	}), [E, D] = (0, N.useState)(""), [O, M] = (0, N.useState)(/* @__PURE__ */ new Set()), [F, I] = (0, N.useState)(/* @__PURE__ */ new Set()), L = Te(() => {
		M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set());
	}), z = De(E ? void 0 : (e, t) => M((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e])), {
		selecting: L,
		items: "[data-duplicate-group-tools][data-rectangle-key]"
	}), V = {
		receipt: s,
		failure: (e) => p(k("cleanup:duplicates.bulkFailed"), e)
	}, U = we({
		mutationFn: (e) => y(e, "dispose"),
		onSuccess: (e, t) => {
			I((e) => new Set([...e].filter((e) => !t.includes(e)))), B(), s(k("cleanup:duplicates.movedToTrash", { count: t.length }), { undo: async () => {
				try {
					await y(t, "restore");
				} catch (e) {
					p(k("cleanup:duplicates.undoTrash"), e);
				} finally {
					B();
				}
			} });
		},
		onSettled: () => D("")
	}), Ie = we({
		mutationFn: ({ group: e, on: t }) => ye(e.files.map((e) => e.id), t),
		onSuccess: (e, { group: t, on: n }) => {
			B(), s(k(n ? "cleanup:duplicates.keptAll" : "cleanup:duplicates.unkeptOne", { code: t.code }), { undo: async () => {
				try {
					await ye(t.files.map((e) => e.id), !n);
				} catch (e) {
					p(k("cleanup:duplicates.undoKeepAll"), e);
				} finally {
					B();
				}
			} });
		},
		onError: (e) => p(k("cleanup:duplicates.markKeepAll"), e),
		onSettled: () => D("")
	}), Le = Ee("duplicates", { size: (e) => Number(e.reclaimable || 0) }), W = v === "kept", G = W ? T : ve, K = G.data;
	if (!K) return G.isPending ? /* @__PURE__ */ (0, P.jsx)("div", {
		role: "status",
		"aria-label": k("shell:spinner.loading"),
		"aria-busy": "true",
		children: /* @__PURE__ */ (0, P.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: fe(v) }
		})
	}) : /* @__PURE__ */ (0, P.jsx)("div", {
		className: "mx-auto w-full max-w-board",
		children: /* @__PURE__ */ (0, P.jsx)(h, {
			titleKey: "cleanup:duplicates.loadFailed",
			query: G
		})
	});
	let q = Le.sort(K.groups ?? []), Re = Number(ve.data?.kept ?? K.kept ?? 0), J = le(xe.data), Y = q.filter((e) => O.has(w(e))), ze = (e) => {
		M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set()), oe(e);
	}, Be = (e, t) => {
		t && S(), M((n) => {
			let r = new Set(n);
			return t ? r.add(w(e)) : r.delete(w(e)), r;
		});
	}, X = (e, t) => {
		E || (D(t), Ce(e, q, V).catch(V.failure).finally(() => D("")));
	}, Z = ({ groups: e, keep: t, key: n }) => {
		if (U.isPending) return;
		let r = x(e, t);
		r.length && ue({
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
			onConfirm: () => (D(n), U.mutateAsync(r))
		});
	}, Ve = (e, t) => {
		t && S(), I((n) => {
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, He = (e, t, { files: n = F, keeper: r } = {}) => {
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
		ue({
			title: k(r ? "cleanup:duplicates.keepThisFile" : "cleanup:duplicates.moveToTrash"),
			body: o + k("shell:bulkAction.canUndo"),
			confirmLabel: k("cleanup:duplicates.moveToTrash"),
			danger: i.length === e.files.length,
			holdToConfirm: !0,
			onConfirm: () => (D(t), U.mutateAsync(i))
		});
	}, Q = (e) => ce(E === e && (U.isPending || Ie.isPending)), $ = (e, t, n) => {
		Ie.isPending || U.isPending || (D(t), Ie.mutate({
			group: e,
			on: n
		}));
	}, Ue = /* @__PURE__ */ (0, P.jsx)(g, {
		label: k("cleanup:duplicates.selectPage"),
		picked: Y.length,
		total: q.length,
		onChange: (e) => {
			e && S(), M(e ? new Set(q.map(w)) : /* @__PURE__ */ new Set());
		}
	}), We = W ? [Me(k("cleanup:duplicates.unkeep"))] : [
		H("largest", k("cleanup:duplicates.keepLargest")),
		H("longest", k("cleanup:duplicates.keepLongest")),
		...se(Y, J).map((e) => H(e, k("cleanup:duplicates.keepStorage", { storage: d[e] || e }))),
		je(k("cleanup:duplicates.keepAll")),
		H("all", k("cleanup:duplicates.trashGroup"))
	];
	return /* @__PURE__ */ (0, P.jsxs)("div", {
		className: "mx-auto w-full max-w-board pb-10.5",
		children: [
			_.menu,
			G.error ? /* @__PURE__ */ (0, P.jsx)(h, {
				titleKey: "cleanup:duplicates.loadFailed",
				query: G
			}) : null,
			/* @__PURE__ */ (0, P.jsx)(a, {
				label: k(W ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				topLabel: k(W ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": "",
					"data-duplicates-frame": ""
				},
				bottomClassName: "min-h-12",
				top: W ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					q.length ? /* @__PURE__ */ (0, P.jsx)(i, {
						busy: E === "all:unkeep",
						onPress: () => X(Me(k("cleanup:duplicates.allUnkeep")), "all:unkeep"),
						children: k("cleanup:duplicates.allUnkeep")
					}) : null,
					/* @__PURE__ */ (0, P.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, P.jsx)(i, {
						onPress: () => ze("pending"),
						children: k("cleanup:duplicates.backToPending")
					})
				] }) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
					q.length ? /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
						/* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === "all:largest",
							onPress: () => X(H("largest", ""), "all:largest"),
							children: k("cleanup:duplicates.allKeepLargest")
						}),
						/* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === "all:longest",
							onPress: () => X(H("longest", ""), "all:longest"),
							children: k("cleanup:duplicates.allKeepLongest")
						}),
						se(q, J).map((e) => /* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === `all:${e}`,
							onPress: () => X(H(e, ""), `all:${e}`),
							children: /* @__PURE__ */ (0, P.jsx)(ae, {
								source: e,
								label: k("cleanup:duplicates.allPreferStorage", { storage: d[e] || e })
							})
						}, e)),
						/* @__PURE__ */ (0, P.jsx)(i, {
							busy: E === "all:keep",
							onPress: () => X(je(""), "all:keep"),
							children: k("cleanup:duplicates.allKeepAll")
						})
					] }) : null,
					/* @__PURE__ */ (0, P.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, P.jsx)(i, {
						onPress: () => ze("kept"),
						children: k("cleanup:duplicates.viewKept", { count: Re })
					})
				] }),
				bottom: /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [/* @__PURE__ */ (0, P.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, P.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								k(W ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.summaryLabel"),
								" · ",
								k("cleanup:duplicates.groupCount", { count: Number(K.total || 0) }),
								" · ",
								W ? k("cleanup:duplicates.keptDetail", { count: Number(K.files || 0) }) : k("cleanup:duplicates.summaryDetail", {
									count: Number(K.files || 0),
									size: C(K.reclaimable)
								})
							]
						}),
						/* @__PURE__ */ (0, P.jsx)(o, {
							label: k("cleanup:duplicates.search"),
							value: b,
							onQuery: (e) => {
								de(e), M(/* @__PURE__ */ new Set()), I(/* @__PURE__ */ new Set());
							}
						}),
						q.length ? Ue : null
					]
				}), /* @__PURE__ */ (0, P.jsx)("span", {
					"data-entity-sorts": "",
					children: /* @__PURE__ */ (0, P.jsx)(ie, {
						sorts: Le.sorts,
						onSort: Le.onSort
					})
				})] })
			}),
			/* @__PURE__ */ (0, P.jsx)(re, {
				label: k("cleanup:duplicates.dockLabel"),
				visible: Y.length > 0,
				count: k("cleanup:duplicates.selectedGroups", { count: Y.length }),
				actions: We.map((e) => ({
					action: e,
					items: Y,
					host: V,
					done: () => M(/* @__PURE__ */ new Set())
				})),
				children: /* @__PURE__ */ (0, P.jsx)(e, {
					variant: "ghost",
					size: "small",
					onClick: me,
					children: k("cleanup:duplicates.clearSelection")
				})
			}),
			U.isError ? /* @__PURE__ */ (0, P.jsx)("div", {
				className: "mb-5",
				children: /* @__PURE__ */ (0, P.jsx)(m, {
					tone: "error",
					title: k("cleanup:duplicates.trashFailed"),
					children: pe(U.error)
				})
			}) : null,
			q.length ? /* @__PURE__ */ (0, P.jsx)("div", {
				"data-rectangle-gutter": "",
				className: "flow-root",
				...z,
				children: q.map((n, r) => {
					let i = [n], a = (e) => `${r}:${e}`, o = O.has(w(n)), s = () => {
						let e = [{
							id: "select",
							label: o ? k("catalog:mediaActions.deselect") : k("cleanup:duplicates.selectGroup", { code: n.code }),
							icon: te,
							run: () => Be(n, !o)
						}, {
							id: "keep",
							label: k(W ? "cleanup:duplicates.unkeep" : "cleanup:duplicates.keepAll"),
							icon: W ? c : Se,
							disabled: !!E,
							run: () => $(n, a("keep"), !W)
						}];
						if (!W) {
							let t = [
								["largest", k("cleanup:duplicates.keepLargest")],
								["longest", k("cleanup:duplicates.keepLongest")],
								...be(n.files, J).map((e) => [e, k("cleanup:duplicates.keepStorage", { storage: d[e] || e })]),
								["all", k("cleanup:duplicates.trashGroup")]
							];
							for (let [n, r] of t) e.push({
								id: n,
								label: r,
								icon: n === "all" ? ne : Se,
								danger: n === "all",
								disabled: !!E,
								run: () => Z({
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
						className: Ae,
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
									onChange: (e) => Be(n, e)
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
								Ne(n),
								n.new_files ? /* @__PURE__ */ (0, P.jsx)("span", {
									className: `${R} text-text-primary`,
									children: k("cleanup:duplicates.newFiles", { count: n.new_files })
								}) : null,
								n.cross_drive ? /* @__PURE__ */ (0, P.jsx)("span", {
									className: `${R} text-text-secondary`,
									children: k("cleanup:duplicates.crossDrive", { drives: n.drives.join(" ") })
								}) : null,
								/* @__PURE__ */ (0, P.jsx)("span", {
									className: "ml-auto flex flex-wrap gap-2 max-compact:ml-0 max-compact:w-full",
									children: W ? /* @__PURE__ */ (0, P.jsx)(e, {
										variant: "secondary",
										size: "small",
										...Q(a("unkeep")),
										onClick: () => $(n, a("unkeep"), !1),
										children: k("cleanup:duplicates.unkeep")
									}) : /* @__PURE__ */ (0, P.jsxs)(P.Fragment, { children: [
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(a("files")),
											disabled: E !== "" || !n.files.some((e) => F.has(e.id)),
											onClick: () => He(n, a("files")),
											children: k("cleanup:duplicates.trashSelectedFiles", { count: n.files.filter((e) => F.has(e.id)).length })
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(a("largest")),
											onClick: () => Z({
												groups: i,
												keep: "largest",
												key: a("largest")
											}),
											children: k("cleanup:duplicates.keepLargest")
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(a("longest")),
											onClick: () => Z({
												groups: i,
												keep: "longest",
												key: a("longest")
											}),
											children: k("cleanup:duplicates.keepLongest")
										}),
										be(n.files, J).map((t) => /* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(a(t)),
											onClick: () => Z({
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
											...Q(a("keep")),
											onClick: () => $(n, a("keep"), !0),
											children: k("cleanup:duplicates.keepAll")
										}),
										/* @__PURE__ */ (0, P.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(a("all")),
											onClick: () => Z({
												groups: i,
												keep: "all",
												key: a("all")
											}),
											children: k("cleanup:duplicates.trashGroup")
										})
									] })
								})
							]
						}), /* @__PURE__ */ (0, P.jsx)(Fe, {
							selecting: L,
							commit: !E && !W ? (e, t) => I((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
							children: n.files.map((e) => /* @__PURE__ */ (0, P.jsx)(Pe, {
								file: e,
								reference: n.files.find((t) => t.id !== e.id),
								openItem: ee,
								selected: F.has(e.id),
								onSelect: W ? void 0 : (t) => Ve(e.id, t),
								busy: !!E,
								onKeep: W || n.files.length < 2 ? void 0 : () => He(n, a("keep-file"), { keeper: e }),
								onTrash: W ? void 0 : () => He(n, a("files"), { files: /* @__PURE__ */ new Set([e.id]) })
							}, e.id))
						})]
					}, w(n));
				})
			}) : b ? /* @__PURE__ */ (0, P.jsx)(r, {
				icon: ke,
				title: k("cleanup:duplicates.noMatches"),
				actions: /* @__PURE__ */ (0, P.jsx)(e, {
					size: "small",
					onClick: () => de(""),
					children: k("catalog:shared.clearFilters")
				}),
				children: null
			}) : W ? /* @__PURE__ */ (0, P.jsx)(r, {
				icon: ke,
				title: k("cleanup:duplicates.keptEmptyTitle"),
				children: k("cleanup:duplicates.keptEmptyBody")
			}) : /* @__PURE__ */ (0, P.jsx)(r, {
				icon: ke,
				title: k("cleanup:duplicates.emptyTitle"),
				children: k("cleanup:duplicates.emptyBody")
			}),
			q.length > 0 && K.total > q.length ? /* @__PURE__ */ (0, P.jsx)("p", {
				className: "text-center text-caption-1-regular text-text-secondary",
				children: k("cleanup:duplicates.topGroups", {
					shown: q.length.toLocaleString(),
					count: Number(K.total)
				})
			}) : null
		]
	});
}
export { U as DuplicatesPage };

//# debugId=831f5b05-d22b-4f5a-9330-ffdf3ba49996