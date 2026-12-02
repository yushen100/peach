(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "8ad9b5ea-7f36-4b73-877e-4574c6e5f7e3", e._sentryDebugIdIdentifier = "sentry-dbid-8ad9b5ea-7f36-4b73-877e-4574c6e5f7e3");
	} catch {}
})();
import { $390e54f620492c70$export$f680877a34711e37 as e, $4fcfe18fac72dabd$export$2de4954e8ae13b9f as t, $4fcfe18fac72dabd$export$746d02f47f4d381 as n, $7230ffa83bc0c2cf$export$2881499e37b75b9a as r, $7230ffa83bc0c2cf$export$29f1550f4b0d4415 as i, $7230ffa83bc0c2cf$export$4d86445c2cf5e3 as a, $7230ffa83bc0c2cf$export$df3a06d6289f983e as o, $72abaeab4d80592f$export$9fc1347d4195ccb3 as s, $8e9d2fae0ecb9001$export$457c3d6518dd4c6f as c, $8f5a2122b0992be3$export$630ff653c5ada6a9 as l, $8f5a2122b0992be3$export$b9b3dfddab17db27 as u, $b3526bc71400be8d$export$d39e1813b3bdd0e1 as d, $bbaa08b3cd72f041$export$9d1611c77c2fe928 as f, $c7eafbbe1ea5834e$export$535bd6ca7f90a273 as p, $d1116acdf220c2da$export$13f3202a3e5ddd5 as m, $d1116acdf220c2da$export$35a3bebf7ef2d934 as h, $d1116acdf220c2da$export$4c014de7c8940b4c as g, $e969f22b6713ca4a$export$ae780daf29e6d456 as _, $f11fb0bcf1b2687a$export$61c6a8c84e605fb6 as v, $fcc7165e876206c6$export$45fda7c47f93fd48 as y, $fcc7165e876206c6$export$6d3443f2c48bfc20 as b, Bc as x, Chip as S, Gd as C, Od as w, Pa as ee, SF as te, TemplateCopyProvider as ne, __toESM as T, a2 as E, c3 as re, cx as D, p1 as ie, pZ as ae, q9 as oe, require_jsx_runtime as se, require_react as ce, require_react_dom as le, sortCx as O, t as ue, uc as de, useDirection as fe, useTemplateCopy as k, ya as A } from "./peach-app.js";
// node_modules/react-aria/dist/private/overlays/useModal.mjs
var j = /* @__PURE__ */ T(ce(), 1), M = /* @__PURE__ */ T(le(), 1), N = /*#__PURE__*/ j.createContext(null);
function P(e) {
	let { children: t } = e, n = (0, j.useContext)(N), [r, i] = (0, j.useState)(0), a = (0, j.useMemo)(() => ({
		parent: n,
		modalCount: r,
		addModal() {
			i((e) => e + 1), n && n.addModal();
		},
		removeModal() {
			i((e) => e - 1), n && n.removeModal();
		}
	}), [n, r]);
	return /*#__PURE__*/ j.createElement(N.Provider, { value: a }, t);
}
function F() {
	let e = (0, j.useContext)(N);
	return { modalProviderProps: { "aria-hidden": e && e.modalCount > 0 ? !0 : void 0 } };
}
function I(e) {
	let { modalProviderProps: t } = F();
	return /*#__PURE__*/ j.createElement("div", {
		"data-overlay-container": !0,
		...e,
		...t
	});
}
function L(e) {
	return /*#__PURE__*/ j.createElement(P, null, /*#__PURE__*/ j.createElement(I, e));
}
function R(e) {
	let t = p(), { portalContainer: n = t ? null : document.body, ...r } = e, { getContainer: i } = s();
	if (!e.portalContainer && i && (n = i()), j.useEffect(() => {
		if (n?.closest("[data-overlay-container]")) throw Error("An OverlayContainer must not be inside another container. Please change the portalContainer prop.");
	}, [n]), !n) return null;
	let a = /*#__PURE__*/ j.createElement(L, r);
	return /*#__PURE__*/ M.createPortal(a, n);
}
// node_modules/react-aria/dist/private/tooltip/useTooltip.mjs
function z(e, t) {
	let n = c(e, { labelable: !0 }), { hoverProps: r } = _({
		onHoverStart: () => t?.open(!0),
		onHoverEnd: () => t?.close()
	});
	return { tooltipProps: f(n, r, { role: "tooltip" }) };
}
// node_modules/react-aria/dist/private/tooltip/useTooltipTrigger.mjs
function B(t, n, r) {
	let { isDisabled: i, trigger: a, shouldCloseOnPress: o = !0 } = t, s = e(), c = (0, j.useRef)(!1), d = (0, j.useRef)(!1), p = () => {
		(c.current || d.current) && n.open(d.current);
	}, m = (e) => {
		!c.current && !d.current && n.close(e);
	};
	(0, j.useEffect)(() => {
		let e = (e) => {
			r && r.current && e.key === "Escape" && (e.stopPropagation(), n.close(!0));
		};
		if (n.isOpen) return document.addEventListener("keydown", e, !0), () => {
			document.removeEventListener("keydown", e, !0);
		};
	}, [r, n]);
	let h = () => {
		a !== "focus" && (l() === "pointer" ? c.current = !0 : c.current = !1, p());
	}, v = () => {
		a !== "focus" && (d.current = !1, c.current = !1, m());
	}, y = () => {
		o && (d.current = !1, c.current = !1, m(!0));
	}, b = () => {
		u() && (d.current = !0, p());
	}, x = () => {
		d.current = !1, c.current = !1, m(!0);
	}, { hoverProps: S } = _({
		isDisabled: i,
		onHoverStart: h,
		onHoverEnd: v
	}), { focusableProps: C } = g({
		isDisabled: i,
		onFocus: b,
		onBlur: x
	}, r);
	return {
		triggerProps: {
			"aria-describedby": n.isOpen ? s : void 0,
			...f(C, S, {
				onPointerDown: y,
				onKeyDown: y
			}),
			tabIndex: void 0
		},
		tooltipProps: { id: s }
	};
}
// node_modules/react-stately/dist/private/tooltip/useTooltipTriggerState.mjs
var V = 1500, H = 500, U = {}, pe = 0, W = !1, G = null, K = null;
function q(e = {}) {
	let { delay: t = V, closeDelay: n = H } = e, { isOpen: r, open: i, close: a } = v(e), [o, s] = (0, j.useState)(!1), c = (0, j.useMemo)(() => `${++pe}`, []), l = (0, j.useRef)(null), u = (0, j.useRef)(a), d = () => {
		U[c] = m;
	}, f = () => {
		for (let e in U) e !== c && (U[e](!0, !0), delete U[e]);
	}, p = (e) => {
		l.current && clearTimeout(l.current), l.current = null, f(), d(), s(!!e), W = !0, i(), G &&= (clearTimeout(G), null), K &&= (clearTimeout(K), null);
	}, m = (e, t) => {
		s(!!t), e || n <= 0 ? (l.current && clearTimeout(l.current), l.current = null, u.current()) : l.current ||= setTimeout(() => {
			l.current = null, u.current();
		}, n), G &&= (clearTimeout(G), null), W && (K && clearTimeout(K), K = setTimeout(() => {
			delete U[c], K = null, W = !1;
		}, Math.max(H, n)));
	}, h = () => {
		f(), d(), !r && !W ? (G && clearTimeout(G), G = setTimeout(() => {
			G = null, W = !0, p(!1);
		}, t)) : r || p(!0);
	};
	return (0, j.useEffect)(() => {
		u.current = a;
	}, [a]), (0, j.useEffect)(() => () => {
		l.current && clearTimeout(l.current), U[c] && delete U[c];
	}, [c]), {
		isOpen: r,
		shouldSkipAnimation: o,
		open: (e) => {
			!e && t > 0 && !l.current ? h() : p(W);
		},
		close: m
	};
}
// node_modules/react-aria-components/dist/private/Tooltip.mjs
var J = /*#__PURE__*/ (0, j.createContext)(null), Y = /*#__PURE__*/ (0, j.createContext)(null);
function me(e) {
	let t = q(e), n = (0, j.useRef)(null), { triggerProps: i, tooltipProps: a } = B(e, t, n);
	return /*#__PURE__*/ j.createElement(r, { values: [[J, t], [Y, {
		...a,
		triggerRef: n
	}]] }, /*#__PURE__*/ j.createElement(m, {
		...i,
		ref: n
	}, e.children));
}
var he = /*#__PURE__*/ (0, j.forwardRef)(function({ UNSTABLE_portalContainer: e, ...t }, n) {
	[t, n] = i(t, n, Y);
	let r = (0, j.useContext)(J), a = q(t), o = t.isOpen != null || t.defaultOpen != null || !r ? a : r, s = y(n, o.isOpen), c = t.isExiting || !o.shouldSkipAnimation && s || !1;
	return !o.isOpen && !c ? null : /*#__PURE__*/ j.createElement(R, { portalContainer: e }, /*#__PURE__*/ j.createElement(ge, {
		...t,
		tooltipRef: n,
		isExiting: c
	}));
});
function ge(e) {
	let n = (0, j.useContext)(J), r = (0, j.useRef)(null), { overlayProps: i, arrowProps: s, placement: l, triggerAnchorPoint: u } = d({
		placement: e.placement || "top",
		targetRef: e.triggerRef,
		overlayRef: e.tooltipRef,
		arrowRef: r,
		offset: e.offset,
		crossOffset: e.crossOffset,
		isOpen: n.isOpen,
		arrowBoundaryOffset: e.arrowBoundaryOffset,
		shouldFlip: e.shouldFlip,
		containerPadding: e.containerPadding,
		onClose: () => n.close(!0)
	}), p = b(e.tooltipRef, !!l), m = e.isEntering || !n.shouldSkipAnimation && p || !1, h = a({
		...e,
		defaultClassName: "react-aria-Tooltip",
		values: {
			placement: l,
			isEntering: m,
			isExiting: e.isExiting,
			state: n
		}
	});
	e = f(e, i);
	let { tooltipProps: g } = z(e, n), _ = c(e, { global: !0 });
	return /*#__PURE__*/ j.createElement(o.div, {
		...f(_, h, g),
		ref: e.tooltipRef,
		style: {
			...i.style,
			"--trigger-anchor-point": u ? `${u.x}px ${u.y}px` : void 0,
			...h.style
		},
		"data-placement": l ?? void 0,
		"data-entering": m || void 0,
		"data-exiting": e.isExiting || void 0
	}, /*#__PURE__*/ j.createElement(t.Provider, { value: {
		...s,
		placement: l,
		ref: r
	} }, h.children));
}
// src/react/boardui/components/base/tooltip/tooltip.tsx
var X = se(), _e = O({
	sm: "px-2.5 py-1.5 text-caption-1-medium",
	md: "px-3 py-2 text-body-medium rounded-2lg"
}), Z = O({
	top: {
		width: 12,
		height: 7,
		path: "M0 0 L6 6 L12 0",
		shadow: "0 1.5px 1px"
	},
	bottom: {
		width: 12,
		height: 7,
		path: "M0 7 L6 1 L12 7",
		shadow: "0 -1.5px 1px"
	},
	left: {
		width: 7,
		height: 12,
		path: "M0 0 L6 6 L0 12",
		shadow: "0 1.5px 1px"
	},
	right: {
		width: 7,
		height: 12,
		path: "M7 0 L1 6 L7 12",
		shadow: "0 1.5px 1px"
	}
});
function ve({ children: e, className: t, size: r = "sm", showArrow: i = !0, offset: a = 10, ...o }) {
	let s = fe();
	return /* @__PURE__ */ (0, X.jsxs)(he, {
		dir: s,
		offset: a,
		...o,
		className: (e) => D("pointer-events-none z-120 max-w-[240px] select-none rounded-lg border border-border-button-default bg-background-primary-default text-text-primary shadow-dropdown", _e[r], "transition duration-200 ease-out", "data-[entering]:scale-90 data-[entering]:opacity-0 data-[entering]:blur-[4px]", "data-[exiting]:scale-90 data-[exiting]:opacity-0 data-[exiting]:blur-[4px]", typeof t == "function" ? t(e) : t),
		children: [i && /* @__PURE__ */ (0, X.jsx)(n, { children: ({ placement: e }) => {
			let t = Z[e] ?? Z.top;
			return /* @__PURE__ */ (0, X.jsx)("svg", {
				width: t.width,
				height: t.height,
				viewBox: `0 0 ${t.width} ${t.height}`,
				className: "block overflow-visible fill-background-primary-default stroke-border-button-default",
				style: { filter: `drop-shadow(${t.shadow} rgb(0 0 0 / 0.05))` },
				children: /* @__PURE__ */ (0, X.jsx)("path", { d: t.path })
			});
		} }), e]
	});
}
function ye({ delay: e = 0, closeDelay: t = 0, ...n }) {
	return /* @__PURE__ */ (0, X.jsx)(me, {
		delay: e,
		closeDelay: t,
		...n
	});
}
// src/react/boardui/components/application/dashboard/stat-cards.tsx
var be = [
	{
		icon: x,
		label: "Customers",
		value: "14,592",
		delta: "+5.3%",
		deltaColor: "lime"
	},
	{
		icon: te,
		label: "Unit sold",
		value: "385",
		delta: "-2.1%",
		deltaColor: "rose"
	},
	{
		icon: w,
		label: "Orders",
		value: "1,394",
		delta: "0.00%",
		deltaColor: "neutral"
	},
	{
		icon: oe,
		label: "Support tickets",
		value: "708",
		delta: "+12.8%",
		deltaColor: "lime"
	}
], xe = [
	{
		icon: re,
		label: "Total revenue",
		value: "$152,313.92",
		delta: "16%",
		deltaColor: "lime",
		tone: "blue",
		hint: "Gross revenue across every channel this month, before refunds. The change is against the same days last month."
	},
	{
		icon: C,
		label: "Total orders",
		value: "25,162",
		delta: "20%",
		deltaColor: "lime",
		tone: "orange",
		hint: "Checkouts completed this month, repeat purchases included. The change is against the same days last month."
	},
	{
		icon: de,
		label: "New customers",
		value: "3,847",
		delta: "8.1%",
		deltaColor: "lime",
		tone: "purple",
		hint: "People who bought for the first time this month. The change is against the same days last month."
	},
	{
		icon: ae,
		label: "Refunds",
		value: "$4,209.44",
		delta: "2.4%",
		deltaColor: "rose",
		tone: "pink",
		hint: "Value of orders refunded this month. Down is good here, so the change reads in red when refunds rise."
	}
], Q = {
	blue: "from-blue-500 to-blue-600",
	orange: "from-orange-400 to-orange-500",
	purple: "from-purple-500 to-purple-600",
	pink: "from-pink-500 to-pink-600",
	sky: "from-sky-400 to-sky-500",
	emerald: "from-emerald-500 to-emerald-600"
}, Se = {
	lime: {
		icon: E,
		className: "text-status-lime-text",
		pill: "bg-status-lime-background"
	},
	rose: {
		icon: ie,
		className: "text-status-rose-text",
		pill: "bg-status-rose-background"
	},
	neutral: {
		icon: ee,
		className: "text-text-secondary",
		pill: "bg-background-secondary-default"
	}
};
function Ce({ delta: e, deltaColor: t }) {
	let n = k(), { icon: r, className: i, pill: a } = Se[t];
	return n(/* @__PURE__ */ (0, X.jsxs)("span", {
		className: D("flex shrink-0 items-center gap-1 rounded-full py-0.5 pe-2 ps-1", a),
		children: [/* @__PURE__ */ (0, X.jsx)(r, {
			className: D("size-4 shrink-0", i),
			"aria-hidden": !0
		}), /* @__PURE__ */ (0, X.jsx)("span", {
			className: D("text-body-medium whitespace-nowrap tabular-nums", i),
			children: e
		})]
	}));
}
function we({ label: e, hint: t }) {
	let n = k(), [r, i] = (0, j.useState)(!1);
	return n(/* @__PURE__ */ (0, X.jsxs)(ye, {
		delay: 200,
		isOpen: r,
		onOpenChange: i,
		children: [/* @__PURE__ */ (0, X.jsx)(h, { children: /* @__PURE__ */ (0, X.jsx)("button", {
			type: "button",
			"aria-label": `About ${e}`,
			onClick: () => i((e) => !e),
			className: "flex shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-secondary outline-none transition-colors duration-150 ease hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
			children: /* @__PURE__ */ (0, X.jsx)(A, {
				className: "size-5",
				"aria-hidden": !0
			})
		}) }), /* @__PURE__ */ (0, X.jsx)(ve, {
			size: "md",
			children: t
		})]
	}));
}
function Te({ stat: e }) {
	return k()(/* @__PURE__ */ (0, X.jsxs)("section", {
		className: "flex h-[132px] min-w-0 flex-col items-start justify-between rounded-2xl bg-background-secondary-default p-4",
		children: [/* @__PURE__ */ (0, X.jsx)("span", {
			className: "flex items-center rounded-md bg-stat-card-icon-background p-1.5",
			children: /* @__PURE__ */ (0, X.jsx)(e.icon, {
				className: "size-5 shrink-0 text-foreground-icon-primary",
				"aria-hidden": !0
			})
		}), /* @__PURE__ */ (0, X.jsxs)("div", {
			className: "flex w-full flex-col gap-0.5",
			children: [/* @__PURE__ */ (0, X.jsx)("p", {
				className: "w-full text-body-medium text-text-secondary",
				children: e.label
			}), /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex w-full flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-title-1-medium whitespace-nowrap text-text-primary",
					children: e.value
				}), /* @__PURE__ */ (0, X.jsx)(S, {
					variant: "bold",
					color: e.deltaColor,
					children: e.delta
				})]
			})]
		})]
	}));
}
function Ee({ stat: e }) {
	return k()(/* @__PURE__ */ (0, X.jsxs)("section", {
		className: "flex min-w-0 flex-col rounded-2xl bg-background-secondary-default p-2",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex w-full items-start justify-between gap-2.5 p-2",
				children: [/* @__PURE__ */ (0, X.jsx)("span", {
					className: D("flex size-10 shrink-0 items-center justify-center rounded-2lg bg-linear-to-b", Q[e.tone ?? "blue"]),
					children: /* @__PURE__ */ (0, X.jsx)(e.icon, {
						className: "size-5 shrink-0 text-white",
						"aria-hidden": !0
					})
				}), e.hint && /* @__PURE__ */ (0, X.jsx)(we, {
					label: e.label,
					hint: e.hint
				})]
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex flex-col gap-0.5 px-2 pt-2.5 pb-3.5",
				children: [/* @__PURE__ */ (0, X.jsx)("p", {
					className: "truncate text-body-medium text-text-secondary",
					children: e.label
				}), /* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-display-4-medium whitespace-nowrap text-text-primary tabular-nums",
					children: e.value
				})]
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "mt-auto flex w-full items-center justify-between gap-2 rounded-2lg bg-background-inner-default py-1.5 pe-1.5 ps-2.5 shadow-card",
				children: [/* @__PURE__ */ (0, X.jsx)("p", {
					className: "truncate text-body-regular text-text-secondary",
					children: e.caption ?? "From last month"
				}), /* @__PURE__ */ (0, X.jsx)(Ce, {
					delta: e.delta,
					deltaColor: e.deltaColor
				})]
			})
		]
	}));
}
function De({ variant: e = "plain", stats: t, count: n, columns: r = 4, className: i } = {}) {
	let a = k(), o = t ?? (e === "footer" ? xe : be);
	return a(/* @__PURE__ */ (0, X.jsx)("div", {
		className: D("grid w-full gap-4", r === 1 ? "grid-cols-1" : e === "footer" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2", r === 4 && (e === "footer" ? "xl:grid-cols-4" : "lg:grid-cols-4"), i),
		children: o.slice(0, n ?? o.length).map((t) => e === "footer" ? /* @__PURE__ */ (0, X.jsx)(Ee, { stat: t }, t.label) : /* @__PURE__ */ (0, X.jsx)(Te, { stat: t }, t.label))
	}));
}
// src/react/components/snapshot-stat.tsx
var $ = [
	"blue",
	"purple",
	"emerald",
	"orange"
];
function Oe({ label: e, icon: t, figure: n, meta: r = "", hint: i, accent: a = 0, children: o }) {
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		"data-snapshot-stat": "",
		"data-has-caption": !!r || void 0,
		children: [/* @__PURE__ */ (0, X.jsx)(ne, {
			translate: (t) => t === `About ${e}` ? ue("shell:snapshotStat.about", { label: e }) : t,
			children: /* @__PURE__ */ (0, X.jsx)(De, {
				variant: "footer",
				columns: 1,
				className: "inline-grid h-full min-w-0",
				stats: [{
					icon: t,
					label: e,
					value: n,
					caption: r,
					hint: i,
					tone: $[a % $.length],
					delta: "",
					deltaColor: "neutral"
				}]
			})
		}), o]
	});
}
export { Oe as SnapshotStat };

//# debugId=8ad9b5ea-7f36-4b73-877e-4574c6e5f7e3