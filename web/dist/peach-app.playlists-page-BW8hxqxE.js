(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "acf47bfa-da85-46fc-90b9-c42a4c9c0355", e._sentryDebugIdIdentifier = "sentry-dbid-acf47bfa-da85-46fc-90b9-c42a4c9c0355");
	} catch {}
})();
import { $542a13ca2fa5b484$export$5b6b19405a83ff9d as e, Button as t, EmptyFocusButton as n, EmptyState as r, IndexSearch as i, Input as a, MENU_ITEM as o, MENU_ITEM_INTERACTIVE as s, MENU_POPOVER_SURFACE as c, MenuDialog as l, MixCard as u, ModalFrame as d, ModalHeader as f, ObjectOrderDialog as p, PLAYLISTS_KEY as m, RetryNote as h, __toESM as g, busyProps as _, confirmModal as v, createPlaylist as y, cx as b, deletePlaylist as x, errorMessage as S, fetchPlaylist as C, fetchPlaylists as w, keepPlaylist as T, posterUrl as E, recreatePlaylist as D, refreshPlaylists as O, renamePlaylist as k, reorderPlaylist as A, require_jsx_runtime as j, require_react as M, resumeAssetId as N, spriteGlyph as P, t as F, useMutation as I, useQuery as L } from "./peach-app.js";
// src/react/playlists/playlists-page.tsx
var R = /* @__PURE__ */ g(M(), 1), z = j(), B = P("ellipsis"), V = P("pencil"), H = P("trash"), U = P("playlist"), W = b(o, s, "text-body-2-medium"), G = F("catalog:playlistsPage.nameRequired"), K = (e) => async () => {
	try {
		await e();
	} finally {
		O();
	}
};
function q({ toast: e }) {
	let [n, r] = (0, R.useState)(""), [i, o] = (0, R.useState)(""), s = I({
		mutationFn: (e) => y(e),
		onSuccess: (t) => {
			r(""), o(""), O(), e(F("catalog:playlistsPage.created"), { undo: K(() => x(t.playlist.id)) });
		},
		onError: (e) => o(S(e) || F("catalog:playlistsPage.createFailed"))
	});
	return /* @__PURE__ */ (0, z.jsxs)("form", {
		"data-playlist-create": "",
		"aria-label": F("catalog:playlistsPage.create"),
		onSubmit: (e) => {
			e.preventDefault(), s.isPending || (n.trim() ? s.mutate(n) : o(G));
		},
		className: "flex flex-wrap items-end gap-2",
		children: [/* @__PURE__ */ (0, z.jsx)("div", {
			className: "min-w-50 max-w-80 flex-1 basis-50 max-board-narrow:min-w-0 max-board-narrow:max-w-none",
			children: /* @__PURE__ */ (0, z.jsx)(a, {
				label: F("catalog:playlistsPage.newPlaylistLabel"),
				placeholder: F("catalog:playlistsPage.enterName"),
				maxLength: 80,
				value: n,
				onChange: (e) => {
					r(e), o("");
				},
				validationBehavior: "aria",
				isInvalid: !!i,
				hint: i || void 0
			})
		}), /* @__PURE__ */ (0, z.jsx)(t, {
			type: "submit",
			..._(s.isPending),
			children: F("catalog:playlistsPage.createButton")
		})]
	});
}
function J({ target: e, close: n, toast: r }) {
	let [i, o] = (0, R.useState)(""), [s, c] = (0, R.useState)(""), l = (0, R.useRef)(null);
	(0, R.useEffect)(() => {
		if (!e) return;
		o(e.name), c("");
		let t = requestAnimationFrame(() => {
			l.current?.focus(), l.current?.select();
		});
		return () => cancelAnimationFrame(t);
	}, [e]);
	let u = I({
		mutationFn: ({ row: e, value: t }) => k(e.id, t),
		onSuccess: (e, { row: t }) => {
			n(), O(), r(F("catalog:playlistsPage.renamed"), { undo: K(() => k(t.id, t.name)) });
		},
		onError: (e) => c(S(e))
	});
	return /* @__PURE__ */ (0, z.jsx)(d, {
		isOpen: !!e,
		onOpenChange: (e) => {
			e || n();
		},
		width: "form",
		children: /* @__PURE__ */ (0, z.jsxs)("form", {
			"data-playlist-rename": "",
			onSubmit: (t) => {
				if (t.preventDefault(), !e || u.isPending) return;
				let n = i.trim();
				n ? u.mutate({
					row: e,
					value: n
				}) : c(G);
			},
			className: "flex min-h-0 flex-col",
			children: [
				/* @__PURE__ */ (0, z.jsx)(f, {
					title: F("catalog:playlistsPage.editName"),
					onClose: n
				}),
				/* @__PURE__ */ (0, z.jsx)("div", {
					"data-modal-body": "footer",
					"data-modal-content": "",
					className: "overflow-y-auto",
					children: /* @__PURE__ */ (0, z.jsx)(a, {
						ref: l,
						label: F("catalog:catalogList.sortName"),
						placeholder: F("catalog:playlistsPage.enterName"),
						maxLength: 80,
						value: i,
						onChange: (e) => {
							o(e), c("");
						},
						validationBehavior: "aria",
						isInvalid: !!s,
						hint: s || void 0
					})
				}),
				/* @__PURE__ */ (0, z.jsxs)("footer", {
					"data-modal-footer": "actions",
					children: [/* @__PURE__ */ (0, z.jsx)(t, {
						variant: "secondary",
						onClick: n,
						children: F("catalog:shared.cancel")
					}), /* @__PURE__ */ (0, z.jsx)(t, {
						type: "submit",
						..._(u.isPending),
						children: F("catalog:playlistsPage.saveName")
					})]
				})
			]
		})
	});
}
function Y({ name: t, onRename: n, onDelete: r, onSort: i }) {
	let a = (0, R.useRef)(null), [o, s] = (0, R.useState)(!1), u = (e) => {
		s(!1), e();
	};
	return /* @__PURE__ */ (0, z.jsxs)(z.Fragment, { children: [/* @__PURE__ */ (0, z.jsx)("button", {
		ref: a,
		type: "button",
		title: F("catalog:playlistsPage.moreActions"),
		"aria-label": F("catalog:playlistsPage.menuLabel", { name: t }),
		"aria-haspopup": "dialog",
		"aria-expanded": o,
		"data-playlist-menu": "",
		onClick: () => s(!0),
		className: "flex size-7.5 flex-none cursor-pointer items-center justify-center rounded-2lg text-foreground-icon-secondary outline-none transition-colors hover:bg-background-primary-hover hover:text-foreground-icon-primary aria-expanded:bg-background-primary-hover aria-expanded:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
		children: /* @__PURE__ */ (0, z.jsx)(B, {
			"aria-hidden": !0,
			className: "size-4.5"
		})
	}), /* @__PURE__ */ (0, z.jsx)(e, {
		triggerRef: a,
		isOpen: o,
		onOpenChange: s,
		placement: "bottom end",
		offset: 4,
		className: c,
		children: /* @__PURE__ */ (0, z.jsxs)(l, {
			"aria-label": F("catalog:playlistsPage.menuLabel", { name: t }),
			className: "flex w-37.5 flex-col gap-0.5 outline-none",
			children: [
				/* @__PURE__ */ (0, z.jsxs)("button", {
					type: "button",
					className: W,
					onClick: () => u(n),
					children: [/* @__PURE__ */ (0, z.jsx)(V, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					}), F("catalog:playlistsPage.editName")]
				}),
				/* @__PURE__ */ (0, z.jsxs)("button", {
					type: "button",
					className: W,
					onClick: () => u(i),
					children: [/* @__PURE__ */ (0, z.jsx)(U, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					}), F("catalog:playlistOrder.reorder")]
				}),
				/* @__PURE__ */ (0, z.jsxs)("button", {
					type: "button",
					className: W,
					onClick: () => u(r),
					children: [/* @__PURE__ */ (0, z.jsx)(H, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					}), F("catalog:playlistsPage.delete")]
				})
			]
		})
	})] });
}
function X({ openPlaylist: e, openEntity: a, canFlip: o, toast: s, revision: c }) {
	let l = L({
		queryKey: m,
		queryFn: ({ signal: e }) => w(e)
	}), [d, f] = (0, R.useState)(null), [p, g] = (0, R.useState)(null), _ = (0, R.useRef)(c);
	(0, R.useEffect)(() => {
		_.current !== c && (_.current = c, O());
	}, [c]);
	let y = l.data, b = y?.items ?? [], [C, k] = (0, R.useState)(""), A = C ? b.filter((e) => e.name.toLocaleLowerCase().includes(C.toLocaleLowerCase())) : b, j = (e) => {
		v({
			title: F("catalog:playlistsPage.delete"),
			body: F("catalog:playlistsPage.deleteConfirmBody"),
			confirmLabel: F("catalog:playlistsPage.delete"),
			danger: !0,
			holdToConfirm: !0,
			onConfirm: async () => {
				let t = await T(e.id);
				await x(e.id), O(), s(F("catalog:playlistsPage.deleted"), t ? { undo: K(() => D(t)) } : void 0);
			}
		});
	};
	return /* @__PURE__ */ (0, z.jsxs)("div", {
		className: "w-full pt-1 pb-10.5",
		children: [
			/* @__PURE__ */ (0, z.jsxs)("header", {
				className: "mb-4 flex items-start justify-between gap-4.5 max-board-narrow:flex-col max-board-narrow:items-stretch",
				children: [/* @__PURE__ */ (0, z.jsxs)("div", { children: [/* @__PURE__ */ (0, z.jsx)("h2", {
					className: "mb-1 text-display-4-medium! text-text-primary",
					children: F("catalog:shared.playlists")
				}), /* @__PURE__ */ (0, z.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: F("catalog:playlistsPage.description")
				})] }), /* @__PURE__ */ (0, z.jsx)(q, { toast: s })]
			}),
			/* @__PURE__ */ (0, z.jsx)("div", {
				className: "mx-auto w-full max-w-board",
				children: y ? b.length ? /* @__PURE__ */ (0, z.jsxs)(z.Fragment, { children: [
					/* @__PURE__ */ (0, z.jsx)("div", {
						className: "mb-4 flex",
						children: /* @__PURE__ */ (0, z.jsx)(i, {
							label: F("catalog:playlistsPage.search"),
							value: C,
							onQuery: k
						})
					}),
					A.length ? null : /* @__PURE__ */ (0, z.jsx)(r, {
						size: "compact",
						icon: U,
						title: F("catalog:playlistsPage.noMatches"),
						actions: /* @__PURE__ */ (0, z.jsx)(t, {
							size: "small",
							onClick: () => k(""),
							children: F("catalog:shared.clearFilters")
						}),
						children: null
					}),
					/* @__PURE__ */ (0, z.jsx)("div", {
						"data-playlist-grid": "",
						className: "card-grid-cover gap-4.5",
						children: A.map((t) => {
							let n = N(t), r = t.name.trim() || F("catalog:playlistsPage.untitled"), i = () => f(t), s = () => g(t), c = () => j(t), l = [
								{
									id: "rename",
									label: F("catalog:playlistsPage.editName"),
									icon: V,
									run: i
								},
								{
									id: "sort",
									label: F("catalog:playlistOrder.reorder"),
									icon: U,
									run: s
								},
								{
									id: "delete",
									label: F("catalog:playlistsPage.delete"),
									icon: H,
									danger: !0,
									run: c
								}
							];
							return n && l.unshift({
								id: "open",
								label: F("catalog:playlistsPage.open", { name: r }),
								icon: P("play"),
								run: () => e(t.id, n)
							}), /* @__PURE__ */ (0, z.jsx)(u, {
								"data-playlist-card": String(t.id),
								name: r,
								caption: t.source_kind === "mix" ? F("catalog:playlistsPage.savedFromMix") : F("catalog:playlistsPage.manual"),
								count: t.item_count,
								poster: t.preview_asset_id ? E(t.preview_asset_id) : null,
								flipImages: async () => (t.preview_ids || []).map(E),
								canFlip: o,
								faces: t.faces || [],
								onOpenEntity: a,
								...n ? { onOpen: () => e(t.id, n) } : {},
								openLabel: F("catalog:playlistsPage.open", { name: r }),
								contextOperations: l,
								menu: /* @__PURE__ */ (0, z.jsx)(Y, {
									name: r,
									onRename: i,
									onDelete: c,
									onSort: s
								})
							}, t.id);
						})
					})
				] }) : /* @__PURE__ */ (0, z.jsx)(r, {
					icon: U,
					title: F("catalog:playlistsPage.emptyTitle"),
					actions: /* @__PURE__ */ (0, z.jsx)(n, {
						target: "[data-playlist-create] input",
						children: F("catalog:playlistsPage.create")
					}),
					children: F("catalog:playlistsPage.emptyHint")
				}) : l.isError ? /* @__PURE__ */ (0, z.jsx)(h, {
					message: S(l.error) || F("catalog:playlistsPage.loadFailed"),
					onRetry: () => void l.refetch()
				}) : null
			}),
			/* @__PURE__ */ (0, z.jsx)(J, {
				target: d,
				close: () => f(null),
				toast: s
			}),
			p ? /* @__PURE__ */ (0, z.jsx)(Z, {
				row: p,
				close: () => g(null),
				toast: s
			}, p.id) : null
		]
	});
}
function Z({ row: e, close: t, toast: n }) {
	let r = L({
		queryKey: ["playlist-order", e.id],
		queryFn: ({ signal: t }) => C(e.id, t),
		staleTime: 0,
		refetchOnWindowFocus: !1,
		refetchOnReconnect: !1
	}), i = r.data;
	return /* @__PURE__ */ (0, z.jsx)(p, {
		dropOnRow: !0,
		title: F("catalog:playlistOrder.dialogTitle", { name: e.name }),
		close: t,
		pending: r.isFetching || r.isPending,
		loadFailure: r.isError ? /* @__PURE__ */ (0, z.jsx)(h, {
			message: S(r.error),
			onRetry: () => void r.refetch()
		}) : null,
		items: (i?.items || []).map((e) => ({
			id: String(e.id),
			name: e.title || e.name || F("catalog:playlistOrder.fallbackName", { id: e.id })
		})),
		save: async (t) => {
			i && (await A(e.id, t.map(Number)), O(), n(F("catalog:playlistOrder.saved"), { undo: K(() => A(e.id, i.items.map((e) => e.id))) }));
		}
	});
}
export { X as PlaylistsPage };

//# debugId=acf47bfa-da85-46fc-90b9-c42a4c9c0355