(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "900ed079-d58d-4f32-af90-997b777a0242", e._sentryDebugIdIdentifier = "sentry-dbid-900ed079-d58d-4f32-af90-997b777a0242");
	} catch {}
})();
import { $2ec61d1d4f780267$export$a8a3e93435678ff9 as e, $43a3b93638fe5db9$export$b04be29aa201d4f5 as t, $49319ee1285aa241$export$2ce376c2cc3355c8 as n, $49319ee1285aa241$export$4b1545b4f2016d26 as r, $49319ee1285aa241$export$d9b273488cd8ce6f as i, $53e61d82d8b8611d$export$8b251419efc915eb as a, $542a13ca2fa5b484$export$5b6b19405a83ff9d as o, $806e559d0c2c64a0$export$105594979f116971 as s, $806e559d0c2c64a0$export$2c1b491743890dec as c, $806e559d0c2c64a0$export$472062a354075cee as l, $b4f18e3395fe64d7$export$3d96ec278d3efce4 as u, $b4f18e3395fe64d7$export$3e41faf802a29e71 as d, $b4f18e3395fe64d7$export$b2539bed5023c21c as f, $b4f18e3395fe64d7$export$e51a686c67fdaa2d as p, $e28ab3efe3e87743$export$1ff3c3f08ae963c0 as m, $ea3928288112382f$export$439d29a4e110a164 as h, $f2ff30fde7b014be$export$3ddf2d174ce01153 as g, $fe21c36db05242bb$export$a98f0dcb43a68a25 as _, $fe21c36db05242bb$export$d7b12c4107be0d61 as v, ACCOUNT_DASHBOARDS as y, AIProviderLogo as b, AI_ASSET_TASKS as x, AI_CONNECTIONS_KEY as S, AI_CONNECTIONS_URL as C, ApiError as w, BC as T, Button as E, ButtonLink as D, CATALOG_ANY_FIELDS as O, CUSTOM_TASKS_URL as k, CUSTOM_TASK_EDITOR_URL as ee, Checkbox as te, Chip as A, ColumnFilterAvatar as j, DUPLICATES_KEY as ne, DUPLICATES_URL as re, DURATION_TAGS as M, Disclosure as ie, ES as ae, Ea as N, EffortFlow as oe, ErrorText as se, ExternalLink as ce, Fl as le, HN as ue, Help as de, INTERFACE_LANGUAGES as fe, INTERFACE_LANGUAGE_CHOICES as P, Icon$1 as F, IconButton as I, Input as pe, InputBase as me, ItemEditDialog as he, JZ as ge, K1 as _e, LibraryAIPanel as ve, LibraryLabel as ye, LinkButton as be, M6 as xe, MEDIA_SOURCE_ICONS as Se, MENU_ITEM as Ce, MENU_ITEMS_CONTAINER as we, MENU_ITEM_INTERACTIVE as Te, MENU_POPOVER_SURFACE as Ee, MENU_POPOVER_WIDTH as De, MenuChevron as L, MenuDialog as Oe, ModalFrame as ke, ModalHeader as R, NR as z, Note as Ae, Ov as B, P7 as je, Pf as Me, QueryErrorNote as Ne, R5 as Pe, RB as Fe, RadioDot as Ie, Rt as Le, SegmentedControl as Re, SegmentedControlItem as ze, Select$1 as Be, SelectItem$1 as Ve, SourceMark as He, Switch as Ue, TableDateBound as We, Textarea as Ge, UB as Ke, Wt as qe, Xt as Je, Yt as Ye, __commonJSMin as Xe, __exportAll as Ze, __toESM as Qe, aiConnectionModelOptions as $e, aiMethodLabel as et, aiModelLabel as tt, aiProviderId as nt, aiSearchModelsKey as rt, allowedSetting as it, apiGet as at, apiSend as ot, appSettingsStore as st, applySavedItem as ct, b1 as lt, busyProps as ut, c4 as dt, cardClass as ft, cc as pt, composingKey as mt, copyTextToClipboard as ht, coverUrl as gt, cx as V, detailPosterUrl as _t, e0 as vt, encodeFile as yt, entityDisplayName as bt, errorMessage as xt, f2 as St, fetchItem as Ct, groupAIProviders as wt, h2 as Tt, hN as Et, i2 as Dt, iE as Ot, interfaceLanguage as kt, isAIConnectionUnconfigured as At, itemKey as jt, l5 as Mt, lc as Nt, mM as Pt, matchesAIModel as Ft, modelIsVisible as It, motion as Lt, o2 as Rt, onLibraries as zt, outsideTableDateBound as Bt, p as Vt, preferredAIConnection as Ht, publishedLibraries as Ut, pv as Wt, readAIModelVisibility as Gt, remoteCoverUrl as Kt, require_jsx_runtime as qt, require_react as Jt, s7 as Yt, t as H, t3 as Xt, tagLabel as Zt, toast as Qt, uo as $t, useAIConnectionModels as en, useAIModelVisibility as tn, useAccountUsage as nn, useAction as rn, useCustomTasks as an, useEntityNames as on, useOverlayScrollbar as sn, useQueries as cn, useQuery as ln, useQueryClient as un, useReducedMotion as dn, validRange as fn, visibleAIModels as pn, writeColumnFilters as mn } from "./peach-app.js";
import { CodeBlock as hn } from "./peach-app.code-block-xC__8-Lk.js";
// src/react/boardui/components/foundations/template-copy/template-copy.tsx
var U = /* @__PURE__ */ Qe(Jt(), 1), W = qt(), gn = (0, U.createContext)(null);
(0, U.createContext)(null);
var _n = /* @__PURE__ */ new Set([
	"children",
	"title",
	"subtitle",
	"description",
	"label",
	"textValue",
	"placeholder",
	"alt",
	"aria-label",
	"aria-description",
	"metricLabel",
	"emptyMessage",
	"caption",
	"heading",
	"text",
	"content",
	"renderValue"
]), vn = /* @__PURE__ */ new Set([
	"items",
	"options",
	"tabs",
	"columns",
	"series",
	"ranges",
	"stats",
	"data",
	"nodes",
	"bar",
	"line"
]), yn = /* @__PURE__ */ new Set([
	"label",
	"title",
	"description",
	"subtitle",
	"header",
	"role",
	"joined"
]), bn = /* @__PURE__ */ new Set([
	"children",
	"cell",
	"header",
	"formatter",
	"tickFormatter",
	"labelFormatter",
	"renderItem",
	"node",
	"link",
	"tick",
	"label",
	"content",
	"renderValue"
]);
function xn(e, t) {
	function n(e, r = !1) {
		if (typeof e == "string") return r ? e : t(e);
		if (Array.isArray(e)) {
			let t = e.map((e) => n(e, r));
			return t.every((t, n) => t === e[n]) ? e : t;
		}
		if ((0, U.isValidElement)(e)) {
			if (typeof e.type == "string" && [
				"pre",
				"code",
				"kbd",
				"script",
				"style"
			].includes(e.type)) return e;
			let t = {};
			for (let [r, i] of Object.entries(e.props)) _n.has(r) ? t[r] = bn.has(r) && typeof i == "function" ? (...e) => n(i(...e)) : n(i) : vn.has(r) ? t[r] = n(i, !0) : bn.has(r) && typeof i == "function" && (t[r] = (...e) => n(i(...e)));
			return Object.entries(t).some(([t, n]) => n !== e.props[t]) ? (0, U.cloneElement)(e, t) : e;
		}
		if (r && e && typeof e == "object" && Object.getPrototypeOf(e) === Object.prototype) {
			let t = { ...e };
			for (let [e, r] of Object.entries(t)) bn.has(e) && typeof r == "function" ? t[e] = (...e) => n(r(...e)) : yn.has(e) ? t[e] = n(r) : r && typeof r == "object" && (t[e] = n(r, !0));
			return Object.entries(t).some(([t, n]) => n !== e[t]) ? t : e;
		}
		return e;
	}
	return n(e);
}
function Sn() {
	let e = (0, U.useContext)(gn);
	return (0, U.useMemo)(() => (t) => e?.render ? e.render(t) : e ? xn(t, e.translate) : t, [e]);
}
// src/react/boardui/components/application/composer-loader/composer-loader.tsx
var Cn = [
	"#5eead4",
	"#46baec",
	"#e633a4",
	"#00faa7"
];
function wn(e) {
	return [
		parseInt(e.slice(1, 3), 16),
		parseInt(e.slice(3, 5), 16),
		parseInt(e.slice(5, 7), 16)
	];
}
function Tn({ children: e, active: t = !0, colors: n = Cn, speed: r = 4.5, intensity: i = .7, bloom: a = 16, bloomStrength: o = .3, arc: s = 120, reverse: c = !1, radius: l, line: u = 2.5, bloomOnly: d = !1, surface: f = !0, taper: p = 0, blend: m, offset: h = 0, className: g }) {
	let _ = Sn(), v = `bui-cl-${(0, U.useId)().replace(/[^a-zA-Z0-9]/g, "")}`, y = (0, U.useRef)(null), [b, x] = (0, U.useState)({
		w: 640,
		h: 52
	});
	(0, U.useEffect)(() => {
		let e = y.current;
		if (!e) return;
		let t = new ResizeObserver(() => x({
			w: Math.max(1, e.clientWidth),
			h: Math.max(1, e.clientHeight)
		}));
		return t.observe(e), () => t.disconnect();
	}, []);
	let [S, C, w, T] = n, E = `rgb(${wn(C).map((e, t) => Math.round((e + wn(w)[t]) / 2)).join(",")})`, D = s / 360 * 100, O = l ?? b.h / 2, k = l ?? 9999, ee = c ? "reverse" : "normal", te = Math.min(O, b.w / 2, b.h / 2), A = Math.max(1, 2 * (b.w + b.h) - 8 * te + 2 * Math.PI * te), j = (e) => e * 100 / A, ne = (e, t) => (c ? j(t) : e - D + j(t)) - h * 100, re = p > 0 ? Math.max(.5, u * .8) : .5, M = (e, t, n, i, a) => {
		let o = p > 0 ? 14 : 1;
		return Array.from({ length: o }, (s, c) => {
			let l = i * (1 - p * c / o), u = ne(i, a) - (i - l) / 2;
			return /* @__PURE__ */ (0, W.jsx)("rect", {
				x: 0,
				y: 0,
				width: b.w,
				height: b.h,
				rx: O,
				pathLength: 100,
				fill: "none",
				stroke: `url(#${v})`,
				strokeWidth: e,
				strokeLinecap: "round",
				strokeDasharray: `${l} ${100 - l}`,
				className: "bui-composer-loader-rect",
				filter: t > 0 ? `url(#${v}-b${String(t).replace(".", "_")})` : void 0,
				style: {
					opacity: n / o,
					animation: `bui-composer-loader-dash ${r}s linear ${u * r / 100}s infinite ${ee}`
				}
			}, c);
		});
	};
	return _(/* @__PURE__ */ (0, W.jsxs)("div", {
		className: V("relative", g),
		children: [
			f && /* @__PURE__ */ (0, W.jsx)("span", {
				"aria-hidden": !0,
				className: "absolute inset-0 bg-background-primary-default shadow-xs",
				style: { borderRadius: k }
			}),
			/* @__PURE__ */ (0, W.jsx)("span", {
				ref: y,
				"aria-hidden": !0,
				className: "pointer-events-none absolute inset-0 overflow-hidden",
				style: {
					borderRadius: k,
					opacity: +!!t,
					transition: "opacity 450ms ease",
					mixBlendMode: m
				},
				children: /* @__PURE__ */ (0, W.jsxs)("svg", {
					width: "100%",
					height: "100%",
					viewBox: `0 0 ${b.w} ${b.h}`,
					preserveAspectRatio: "none",
					style: { opacity: i },
					children: [
						/* @__PURE__ */ (0, W.jsxs)("defs", { children: [/* @__PURE__ */ (0, W.jsxs)("linearGradient", {
							id: v,
							x1: "0",
							y1: "0",
							x2: "1",
							y2: "0",
							children: [
								/* @__PURE__ */ (0, W.jsx)("stop", {
									offset: "0%",
									stopColor: S
								}),
								/* @__PURE__ */ (0, W.jsx)("stop", {
									offset: "30%",
									stopColor: C
								}),
								/* @__PURE__ */ (0, W.jsx)("stop", {
									offset: "50%",
									stopColor: E
								}),
								/* @__PURE__ */ (0, W.jsx)("stop", {
									offset: "70%",
									stopColor: w
								}),
								/* @__PURE__ */ (0, W.jsx)("stop", {
									offset: "100%",
									stopColor: T
								})
							]
						}), [
							14,
							6,
							re
						].map((e) => /* @__PURE__ */ (0, W.jsx)("filter", {
							id: `${v}-b${String(e).replace(".", "_")}`,
							x: "-50%",
							y: "-50%",
							width: "200%",
							height: "200%",
							children: /* @__PURE__ */ (0, W.jsx)("feGaussianBlur", { stdDeviation: e })
						}, e))] }),
						a > 0 && M(a * 2, 14, o, D * .9, a + 16),
						!d && M(u * 3.2, 6, .8, D * .95, 10),
						!d && M(u, re, 1, D, 0)
					]
				})
			}),
			/* @__PURE__ */ (0, W.jsx)("div", {
				className: "relative",
				children: e
			})
		]
	}));
}
// src/react/search/assistant-profile.ts
var En = [
	"moon",
	"cloud",
	"leaf",
	"blob",
	"diamond",
	"orb",
	"peach",
	"shield",
	"square",
	"star",
	"hexagon",
	"drop"
], Dn = [
	"calm",
	"happy",
	"puzzled",
	"curious",
	"wink",
	"relieved",
	"focused",
	"sleepy",
	"worried",
	"surprised",
	"excited",
	"cheerful",
	"relaxed",
	"playful"
], On = [
	"neutral",
	"blue",
	"teal",
	"purple",
	"pink",
	"red",
	"orange",
	"cyan",
	"lime",
	"green",
	"rainbow"
], kn = {
	shape: "orb",
	expression: "calm",
	color: "neutral"
};
function An(e) {
	return e.shape === kn.shape && e.expression === kn.expression && e.color === kn.color;
}
function jn(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e, t) => typeof e == "string" ? e.slice(0, t) : "";
	return {
		name: n(t.name, 40),
		tag: n(t.tag, 40),
		description: n(t.description, 240),
		shape: it(t.shape, En, kn.shape),
		expression: it(t.expression, Dn, kn.expression),
		color: it(t.color, On, kn.color),
		language: it(t.language, P, "auto"),
		notify: t.notify === !0
	};
}
var Mn = (e) => e.language === "auto" ? kt : e.language, Nn = "(prefers-reduced-motion: reduce)", Pn = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", Fn = "cubic-bezier(.23, 1, .32, 1)", In = "cubic-bezier(.77, 0, .175, 1)", Ln = "translate(0, 0) rotate(0deg) scale(1)", Rn = [
	{
		transform: Ln,
		easing: Fn
	},
	{
		transform: "translateY(-8px) scale(.96, 1.07)",
		offset: .42,
		easing: In
	},
	{
		transform: "translateY(2px) scale(1.07, .94)",
		offset: .76,
		easing: Fn
	},
	{ transform: Ln }
], zn = [
	{
		transform: Ln,
		easing: Fn
	},
	{
		transform: "translate(6px, -2px) rotate(27deg) scale(1.06, .96)",
		offset: .32
	},
	{
		transform: "translate(6px, -2px) rotate(27deg) scale(1.06, .96)",
		offset: .63,
		easing: In
	},
	{
		transform: "translateX(-2px) rotate(-6deg)",
		offset: .86,
		easing: Fn
	},
	{ transform: Ln }
], Bn = [
	{
		id: "peach-mascot-roll",
		duration: 640,
		frames: [
			{
				transform: Ln,
				easing: Fn
			},
			{
				transform: "translate(-8px, 3px) rotate(-18deg) scale(1.11, .86)",
				offset: .18,
				easing: In
			},
			{
				transform: "translate(14px, -8px) rotate(170deg) scale(.94, 1.04)",
				offset: .55,
				easing: In
			},
			{
				transform: "translate(0, 3px) rotate(360deg) scale(1.12, .86)",
				offset: .82,
				easing: Fn
			},
			{ transform: "translate(0, 0) rotate(360deg) scale(1)" }
		]
	},
	{
		id: "peach-mascot-hop",
		duration: 540,
		frames: [
			{
				transform: Ln,
				easing: Fn
			},
			{
				transform: "translateY(4px) scale(1.12, .84)",
				offset: .18,
				easing: Fn
			},
			{
				transform: "translateY(-17px) scale(.9, 1.13)",
				offset: .43,
				easing: In
			},
			{
				transform: "translateY(3px) scale(1.12, .85)",
				offset: .71,
				easing: Fn
			},
			{
				transform: "translateY(-3px) scale(.98, 1.04)",
				offset: .86,
				easing: Fn
			},
			{ transform: Ln }
		]
	},
	{
		id: "peach-mascot-wobble",
		duration: 570,
		frames: [
			{
				transform: Ln,
				easing: Fn
			},
			{
				transform: "translateX(-7px) rotate(-21deg)",
				offset: .24,
				easing: In
			},
			{
				transform: "translateX(6px) rotate(17deg)",
				offset: .51,
				easing: In
			},
			{
				transform: "translateX(-3px) rotate(-8deg)",
				offset: .74,
				easing: Fn
			},
			{ transform: Ln }
		]
	},
	{
		id: "peach-mascot-squish",
		duration: 450,
		frames: [
			{
				transform: Ln,
				easing: Fn
			},
			{
				transform: "translateY(7px) scale(1.23, .72)",
				offset: .28,
				easing: Fn
			},
			{
				transform: "translateY(-4px) scale(.91, 1.13)",
				offset: .58,
				easing: Fn
			},
			{
				transform: "translateY(1px) scale(1.04, .97)",
				offset: .8,
				easing: Fn
			},
			{ transform: Ln }
		]
	}
], Vn = {
	orb: "M32 6C47 6 58 17 58 32S47 58 32 58 6 47 6 32 17 6 32 6Z",
	peach: "M32 17C23 8 9 12 7 25 4 38 15 49 27 56c4 2 6 2 10 0 12-7 23-18 20-31-2-13-16-17-25-8Z",
	shield: "M29 9c2-2 4-2 6 0 7 5 14 7 19 8 3 1 4 3 4 7-1 13-3 21-14 28-10 7-13 8-17 5C12 49 7 40 6 26c0-4 1-7 4-8 8-2 13-5 19-9Z",
	square: "M22 8c4 0 16-1 21 0 10 1 15 6 15 17v15c0 12-5 16-17 17l-17 1C12 58 7 52 7 41V24C7 14 12 9 22 8Z",
	cloud: "M16 53C3 53 2 35 12 31c1-7 6-12 12-12 6-10 19-9 24 1 8 1 12 7 11 13 8 8 3 19-8 20Z",
	diamond: "M25 10c4-5 9-6 14 0l15 15c5 5 6 9 0 15L39 55c-5 5-10 4-14 0L10 40c-5-5-5-10 0-15Z",
	leaf: "M48 10c6-3 8 0 8 6 0 13-1 26-14 35-10 7-27 7-33-5-6-11 0-22 11-28 8-4 20-4 28-8Z",
	blob: "M14 14C25 5 45 6 54 16c8 10 2 19 2 26 0 10-9 15-21 14C21 57 8 50 6 36 4 26 7 20 14 14Z",
	star: "M28 10c2-6 6-6 9 0l5 10 11 2c7 1 8 5 3 10l-8 8 2 10c1 6-3 8-8 5l-10-5-11 5c-5 3-8 1-7-5l2-11-8-8c-5-5-3-9 3-10l11-2Z",
	hexagon: "M25 9c5-3 9-3 14 0l13 8c5 3 7 7 7 13v7c0 6-2 9-7 12l-13 8c-5 3-9 3-14 0l-13-8c-5-3-7-6-7-12v-8c0-6 3-9 7-12Z",
	drop: "M26 11c4-6 9-6 13 1 5 8 18 17 18 31 0 11-11 16-24 16C19 59 8 52 8 41 8 28 20 20 26 11Z",
	moon: "M44 9c5 1 7 4 4 8-6 8-7 17-2 25 3 4 6 6 9 8 3 3 0 6-5 7-11 4-26 2-35-6C5 43 4 29 12 19 19 10 33 6 44 9Z"
}, Hn = {
	calm: "M24 29v6m16-6v6",
	happy: "M21 34q3-6 6 0m10 0q3-6 6 0",
	curious: "M24 29v6m16-5v3m-3-9 6-2",
	wink: "M24 29v6m12-2 7-2",
	focused: "M24 29v5m16-5v5m-19-9 6 2m10 0 6-2",
	sleepy: "M21 34h6m10 0h6",
	surprised: "M24 31v1m16-1v1m-10 8q2 3 4 0",
	cheerful: "M21 33q3-5 6 0m10 0q3-5 6 0m-14 6q3 4 6 0",
	puzzled: "M25 29v6m14-3v2m-4-11 6 1m-11 18h4",
	relieved: "M20 31q4 4 8 0m8 0q4 4 8 0m-15 8q3 3 6 0",
	excited: "M21 33q3-7 7 0m8 0q4-7 7 0m-13 6v2m4-2v2",
	worried: "M24 31v4m16-4v4m-19-11 6-3m10 0 6 3m-14 16q3-3 6 0",
	relaxed: "M21 32l6 1m10 0 6-1m-14 7q3 2 6 0",
	playful: "M23 27v8m14-4q3-4 7 0m-15 7q4 5 8-1"
};
function Un({ look: e, svgRef: t, eyes: n, lids: r, animated: i, showExpression: a = !0 }) {
	let o = (0, U.useId)(), s = e.color === "rainbow";
	return /* @__PURE__ */ (0, W.jsxs)("svg", {
		ref: t,
		"data-ai-assistant-mascot-body": "",
		"data-ai-avatar-color": e.color,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			s ? /* @__PURE__ */ (0, W.jsx)("defs", { children: /* @__PURE__ */ (0, W.jsxs)("linearGradient", {
				id: o,
				x2: "1",
				y2: "1",
				children: [
					/* @__PURE__ */ (0, W.jsx)("stop", { stopColor: "var(--color-chart-4)" }),
					/* @__PURE__ */ (0, W.jsx)("stop", {
						stopColor: "var(--color-chart-5)",
						offset: ".5"
					}),
					/* @__PURE__ */ (0, W.jsx)("stop", {
						stopColor: "var(--color-chart-3)",
						offset: "1"
					})
				]
			}) }) : null,
			/* @__PURE__ */ (0, W.jsx)("path", {
				"data-ai-assistant-mascot-shell": "",
				d: Vn[e.shape],
				fill: s ? `url(#${o})` : "var(--assistant-avatar-fill)"
			}),
			a ? /* @__PURE__ */ (0, W.jsx)("g", {
				ref: n,
				"data-ai-assistant-mascot-gaze": "",
				children: /* @__PURE__ */ (0, W.jsx)("g", {
					ref: r,
					"data-ai-assistant-mascot-lids": "",
					"data-ai-avatar-blink": i || void 0,
					children: /* @__PURE__ */ (0, W.jsx)("path", {
						d: Hn[e.expression],
						fill: "none"
					})
				})
			}) : null
		]
	});
}
function Wn({ label: e, look: t = kn, large: n = !1 }) {
	let r = (0, U.useRef)(null), i = (0, U.useRef)(null), a = (0, U.useRef)(null), o = (0, U.useRef)(null), s = (0, U.useRef)(null), c = (0, U.useRef)(null), l = (0, U.useRef)(null), u = (0, U.useRef)(0), d = (0, U.useRef)(-1e400);
	(0, U.useEffect)(() => {
		let e = r.current, t = i.current, n = a.current, o = s.current;
		if (!e || !t || !n || !o) return;
		let f = matchMedia(Pn), p = matchMedia(Nn), m = 0, h = 0, g = 0, _ = () => {
			cancelAnimationFrame(m), m = 0, n.style.translate = "";
		}, v = (t) => {
			t.pointerType !== "touch" && f.matches && (d.current = performance.now(), h = t.clientX, g = t.clientY, m ||= requestAnimationFrame(() => {
				m = 0;
				let { left: t, top: r, width: i, height: a } = e.getBoundingClientRect(), o = h - t - i / 2, s = g - r - a / 2, c = Math.max(110, Math.hypot(o, s));
				n.style.translate = `${4.8 * o / c}px ${3.8 * s / c}px`;
			}));
		}, y = () => {
			c.current?.cancel(), l.current?.cancel(), o.getAnimations().forEach((e) => e.cancel());
		}, b = (e, n, r) => {
			p.matches || document.hidden || c.current?.playState === "running" || (l.current = t.animate(e, {
				id: n,
				duration: r,
				easing: In
			}));
		}, x = window.setTimeout(() => {
			u.current === 0 && b(Rn, "peach-mascot-greeting", 850);
		}, 550), S = window.setInterval(() => {
			performance.now() - d.current >= 3500 && b(zn, "peach-mascot-idle", 1350);
		}, 11e3);
		return document.addEventListener("pointermove", v, { passive: !0 }), document.documentElement.addEventListener("pointerleave", _), window.addEventListener("blur", _), f.addEventListener("change", _), p.addEventListener("change", y), () => {
			_(), y(), clearTimeout(x), clearInterval(S), document.removeEventListener("pointermove", v), document.documentElement.removeEventListener("pointerleave", _), window.removeEventListener("blur", _), f.removeEventListener("change", _), p.removeEventListener("change", y);
		};
	}, []);
	function f() {
		d.current = performance.now();
		let e = i.current;
		if (!e || !o.current || c.current?.playState === "running") return;
		if (matchMedia(Nn).matches) {
			c.current = o.current.animate([
				{ opacity: 1 },
				{ opacity: .25 },
				{ opacity: 1 }
			], 140);
			return;
		}
		let { id: t, duration: n, frames: r } = Bn[u.current];
		u.current = (u.current + 1) % Bn.length;
		let a = getComputedStyle(e).transform;
		l.current?.cancel(), c.current = e.animate([{
			...r[0],
			transform: a
		}, ...r.slice(1)], {
			id: t,
			duration: n
		}), t === "peach-mascot-hop" && s.current?.animate([
			{
				opacity: 0,
				transform: "scale(.9)"
			},
			{
				opacity: .65,
				transform: "scale(1)",
				offset: .26
			},
			{
				opacity: 0,
				transform: "scale(1.55)"
			}
		], {
			delay: 130,
			duration: 390,
			easing: Fn
		});
	}
	return /* @__PURE__ */ (0, W.jsxs)("button", {
		ref: r,
		type: "button",
		"data-ai-assistant-mascot": "",
		"data-ai-avatar-large": n || void 0,
		"aria-label": e,
		"data-copy-interact": "",
		onClick: f,
		children: [/* @__PURE__ */ (0, W.jsx)("svg", {
			"data-ai-assistant-mascot-ripple": "",
			viewBox: "0 0 64 64",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, W.jsx)("circle", {
				ref: s,
				cx: "32",
				cy: "34",
				r: "25"
			})
		}), /* @__PURE__ */ (0, W.jsx)(Un, {
			look: t,
			svgRef: i,
			eyes: a,
			lids: o,
			animated: !0
		})]
	});
}
// src/react/search/assistant-results.tsx
function Gn(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter((e) => {
		let n = e.is_jav && e.code?.trim().toUpperCase(), r = n ? "release:" + n : e.edition_group?.key ? "edition:" + e.edition_group.key : e.part_group?.key ? "part:" + e.part_group.key : "asset:" + e.id;
		return !t.has(r) && (t.add(r), !0);
	});
}
function Kn({ items: e, error: t }) {
	return {
		error: t,
		items: e.map((e) => ({
			id: e.id,
			code: e.code,
			display_code: e.display_code,
			title: e.display_title || e.title || e.catalog_title || e.original_title || e.name,
			studio: e.studio,
			release_date: e.release_date,
			tags: e.tags?.slice(0, 5),
			performer_refs: qn(e).slice(0, 3).map((e) => ({
				id: e.id,
				name: e.name,
				has_image: e.has_image,
				image_version: e.image_version,
				has_avatar: e.has_avatar,
				rep: e.rep,
				avatar_focus: e.avatar_focus
			})),
			performer_total: e.performer_total ?? qn(e).length,
			has_cover: e.has_cover,
			cover_key: e.cover_key,
			cover_version: e.cover_version,
			has_local_poster: e.has_local_poster,
			has_thumb: e.has_thumb
		}))
	};
}
function qn(e) {
	let t = e.performer_entities?.length ? e.performer_entities : e.performer_refs;
	if (t?.length) return t;
	let n = Array.isArray(e.performers) ? e.performers : (e.performers || "").split(/[,，、;/]/);
	return [...new Set(n.map((e) => e.trim()).filter(Boolean))].map((e) => ({ name: e }));
}
var Jn = (e) => e.display_title || e.title || e.catalog_title || e.original_title || e.name || e.display_code || e.code || "";
function Yn(e, t, n) {
	return e.demoCover || (e.has_cover ? gt(e, 2) : t === "library" && e.id && (e.has_local_poster || e.has_thumb) ? _t({
		...e,
		id: e.id
	}, void 0) : !n && t === "external" && (e.has_remote_cover || e.cover_url) ? Kt(e) : "");
}
function Xn({ item: e }) {
	let t = Yn(e, "library", !0), n = qn(e).slice(0, 2);
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsxs)("span", {
		className: "relative inline-grid aspect-4/3 w-12 shrink-0 place-items-center overflow-hidden rounded-md bg-background-tertiary-default text-foreground-icon-tertiary",
		children: [/* @__PURE__ */ (0, W.jsx)(N, {
			className: "size-4",
			"aria-hidden": !0
		}), t ? /* @__PURE__ */ (0, W.jsx)("img", {
			src: t,
			alt: "",
			className: "absolute inset-0 size-full object-cover",
			onError: (e) => {
				e.currentTarget.hidden = !0;
			}
		}) : null]
	}), /* @__PURE__ */ (0, W.jsxs)("span", {
		className: "flex min-w-0 flex-1 flex-col gap-1",
		children: [/* @__PURE__ */ (0, W.jsxs)("span", {
			className: "truncate",
			children: [/* @__PURE__ */ (0, W.jsx)("span", {
				className: "mr-1.5",
				children: e.display_code || e.code
			}), Jn(e)]
		}), n.length ? /* @__PURE__ */ (0, W.jsx)("span", {
			className: "flex min-w-0 gap-2 text-caption-1-regular text-text-secondary",
			children: n.map((e) => /* @__PURE__ */ (0, W.jsxs)("span", {
				className: "flex min-w-0 items-center gap-1",
				children: [/* @__PURE__ */ (0, W.jsx)(j, { person: e }), /* @__PURE__ */ (0, W.jsx)("span", {
					className: "truncate",
					children: bt("performer", e.name, e.id)
				})]
			}, e.id || e.name))
		}) : null]
	})] });
}
function Zn({ item: e, source: t, localOnly: n, actions: r }) {
	let i = e.display_code || e.code, a = Jn(e), o = e.demoSource ?? (t === "library" ? "/assets/" + e.id : "/works/" + encodeURIComponent(e.code || "")), s = Yn(e, t, n), c = qn(e), l = c.slice(0, 3), u = Math.max(c.length, e.performer_total || 0) - l.length;
	return /* @__PURE__ */ (0, W.jsxs)("article", {
		"data-ai-search-work": "",
		className: ft({
			variant: "outlined",
			radius: "plain",
			padding: "none"
		}),
		children: [/* @__PURE__ */ (0, W.jsxs)("a", {
			href: o,
			"aria-label": a,
			target: e.demoSource ? "_blank" : void 0,
			rel: e.demoSource ? "noreferrer" : void 0,
			"data-work-card-link": "",
			className: "group flex min-w-0 items-start gap-3 rounded-2xl p-3 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring sm:gap-4",
			children: [/* @__PURE__ */ (0, W.jsxs)("span", {
				className: V("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-lg bg-background-tertiary-default text-foreground-icon-tertiary", e.demoCover ? "aspect-3/4 w-14 sm:w-20" : "aspect-4/3 w-20 sm:w-28"),
				children: [/* @__PURE__ */ (0, W.jsx)(N, {
					"aria-hidden": "true",
					className: "size-5"
				}), s ? /* @__PURE__ */ (0, W.jsx)("img", {
					src: s,
					loading: n ? "eager" : "lazy",
					decoding: "async",
					alt: H("catalog:libraryAssistant.cover", { title: a }),
					className: "absolute inset-0 size-full object-cover",
					onError: (e) => {
						e.currentTarget.hidden = !0;
					}
				}) : null]
			}), /* @__PURE__ */ (0, W.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col gap-1.5",
				children: [
					/* @__PURE__ */ (0, W.jsxs)("div", {
						className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption-1-medium text-text-secondary",
						children: [
							i ? /* @__PURE__ */ (0, W.jsx)("span", { children: i }) : null,
							e.release_date ? /* @__PURE__ */ (0, W.jsx)("time", {
								dateTime: e.release_date,
								children: e.release_date
							}) : null,
							e.studio ? /* @__PURE__ */ (0, W.jsx)("span", {
								className: "max-w-full truncate",
								children: e.studio
							}) : null
						]
					}),
					/* @__PURE__ */ (0, W.jsxs)("span", {
						className: "flex min-w-0 items-start gap-2 text-body-medium text-text-primary",
						children: [/* @__PURE__ */ (0, W.jsx)("span", {
							"data-ai-search-work-title": "",
							className: "line-clamp-2 flex-1 wrap-anywhere group-hover:underline group-focus-visible:underline",
							title: a,
							children: a
						}), /* @__PURE__ */ (0, W.jsx)(Rt, {
							"aria-hidden": "true",
							className: "mt-0.5 size-4 shrink-0 text-foreground-icon-secondary"
						})]
					}),
					l.length ? /* @__PURE__ */ (0, W.jsxs)("ul", {
						className: "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1",
						children: [l.map((t) => /* @__PURE__ */ (0, W.jsxs)("li", {
							"data-ai-search-person": "",
							className: "flex min-w-0 items-center gap-1.5 text-caption-1-medium text-text-secondary",
							children: [/* @__PURE__ */ (0, W.jsx)(j, { person: {
								...t,
								source_avatar: !n && t.source_avatar,
								avatar_code: e.code
							} }), /* @__PURE__ */ (0, W.jsx)("span", {
								className: "min-w-0 truncate",
								children: bt("performer", t.name, t.id)
							})]
						}, t.id || t.name)), u > 0 ? /* @__PURE__ */ (0, W.jsxs)("li", {
							className: "text-caption-1-regular text-text-secondary",
							children: ["+", u]
						}) : null]
					}) : null,
					e.tags?.length ? /* @__PURE__ */ (0, W.jsx)("ul", {
						className: "flex min-w-0 flex-wrap gap-1",
						"data-ai-search-tags": "",
						children: e.tags.slice(0, 5).map((e) => /* @__PURE__ */ (0, W.jsx)("li", {
							className: "max-w-full rounded-md px-1.5 py-0.5 text-caption-1-regular text-text-primary wrap-anywhere",
							children: e
						}, e))
					}) : null
				]
			})]
		}), r ? /* @__PURE__ */ (0, W.jsx)("div", {
			className: "flex min-w-0 justify-end px-2.5 pb-2.5 sm:px-3 sm:pb-3",
			children: r
		}) : null]
	});
}
function Qn({ result: e, source: t, localOnly: n = !1, historical: r = !1, actions: i, title: a, retry: o, retrying: s = !1 }) {
	on();
	let c = a ?? G(n && t === "external" ? "cachedExternal" : "scopes." + t), l = t === "library" ? "librarySearchFailed" : "externalSearchFailed";
	return /* @__PURE__ */ (0, W.jsxs)("section", {
		"aria-label": c,
		"data-ai-search-source": r ? void 0 : t,
		className: "flex min-w-0 flex-col gap-2.5",
		"data-ai-search-reveal": "",
		children: [/* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, W.jsx)("h2", {
				className: "text-body-medium! text-text-primary",
				children: c
			}), e.items.length ? /* @__PURE__ */ (0, W.jsx)("span", {
				className: "text-caption-1-regular text-text-secondary",
				children: H("catalog:libraryAssistant.resultCount", { count: e.items.length })
			}) : null]
		}), e.error ? /* @__PURE__ */ (0, W.jsx)(Ae, {
			tone: "error",
			title: /* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": "catalog.libraryAssistant." + l,
				children: G(l)
			}),
			action: o ? /* @__PURE__ */ (0, W.jsx)(E, {
				size: "small",
				...ut(s),
				onClick: o,
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "shell.shared.retry",
					children: H("shell:shared.retry")
				})
			}) : void 0,
			children: e.error
		}) : e.items.length ? /* @__PURE__ */ (0, W.jsx)("ul", {
			className: "flex min-w-0 flex-col gap-2.5",
			children: e.items.map((e, r) => /* @__PURE__ */ (0, W.jsx)("li", {
				"data-ai-search-reveal": "",
				"data-ai-search-reveal-order": r === 1 ? "second" : r === 2 ? "third" : void 0,
				children: /* @__PURE__ */ (0, W.jsx)(Zn, {
					item: e,
					source: t,
					localOnly: n,
					actions: i?.(e)
				})
			}, e.id ?? e.code))
		}) : /* @__PURE__ */ (0, W.jsx)(de, { children: G(n && t === "external" ? "cachedExternalEmpty" : "empty") })]
	});
}
function $n({ source: e }) {
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"aria-hidden": "true",
		"data-ai-search-results-loading": e,
		"data-ai-search-source": e,
		"data-ai-search-reveal": "",
		className: ft({
			variant: "outlined",
			radius: "plain",
			padding: "none",
			className: "flex items-start gap-3 p-3"
		}),
		children: [/* @__PURE__ */ (0, W.jsx)("span", { className: "skeleton-sheen aspect-4/3 w-20 shrink-0 rounded-lg sm:w-28" }), /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col gap-2",
			children: [
				/* @__PURE__ */ (0, W.jsx)("span", { className: "skeleton-sheen h-3 w-16 rounded-md" }),
				/* @__PURE__ */ (0, W.jsx)("span", { className: "skeleton-sheen h-5 w-3/4 rounded-md" }),
				/* @__PURE__ */ (0, W.jsx)("span", { className: "skeleton-sheen h-4 w-2/5 rounded-md" })
			]
		})]
	});
}
// src/react/search/assistant-suggest.tsx
function er({ value: e, onChange: t, label: n, placeholder: r, kind: i, composer: a, disabled: o, workLibrary: s, onWorkPick: c, suggestions: l = !0, onCommit: u, choices: d, selected: f = [], autoFocus: p }) {
	let m = (0, U.useId)(), h = sn(), [g, _] = (0, U.useState)(!1), [v, y] = (0, U.useState)(!1), [b, x] = (0, U.useState)(null), [S, C] = (0, U.useState)(""), [w, T] = (0, U.useState)(!1), E = e.trim();
	(0, U.useEffect)(() => {
		let e = window.setTimeout(() => C(E), 160);
		return () => window.clearTimeout(e);
	}, [E]);
	let D = l && g && !o && !v && !w && !!E && E === S, O = s !== void 0, k = ln({
		queryKey: [
			"assistant-suggest",
			i,
			S
		],
		queryFn: ({ signal: e }) => at("/api/suggest?" + new URLSearchParams({
			q: S,
			limit: "8",
			...i ? { kind: i === "work" ? "asset" : i } : {}
		}), e),
		enabled: D && !O && !d,
		staleTime: 3e4
	}), ee = ln({
		queryKey: [
			"assistant-work-suggest",
			s,
			S
		],
		queryFn: ({ signal: e }) => at("/api/items?" + new URLSearchParams({
			q: S,
			sort: "new",
			limit: "24",
			count: "0",
			...s ? { library: s } : {}
		}), e),
		enabled: D && O,
		staleTime: 3e4
	}), te = d?.filter((e) => !f.includes(e.value) && `${e.label} ${e.value}`.toLocaleLowerCase().includes(E.toLocaleLowerCase())).slice(0, 8), A = (k.data?.groups ?? []).flatMap((e) => e.items.map((t) => ({
		kind: e.kind,
		item: t
	}))).filter(({ item: e }) => !f.includes(e.value)).slice(0, 8), ne = Gn(ee.data?.items ?? []).slice(0, 6), re = te?.length ?? (O ? ne.length : A.length), M = (d ? g && !o && !v && !w : D) && re > 0, ie = b ?? (u && M && E && !f.includes(E) ? 0 : null), ae = (e) => {
		let n = ne[e], r = te?.[e]?.value ?? (O ? n?.code || n && Jn(n) : A[e]?.item.value);
		r !== void 0 && (u ? u(r, !0) : t(r)), O && n && c?.(n), x(null), T(!0);
	}, N = (e) => {
		if (v || mt(e.nativeEvent)) e.key === "Enter" && e.preventDefault();
		else if (M && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
			e.preventDefault();
			let t = e.key === "ArrowUp" ? -1 : 1, n = ((ie ?? (t < 0 ? 0 : -1)) + t + re) % re;
			x(n), document.getElementById(m + "-" + n)?.scrollIntoView({ block: "nearest" });
		} else M && ie !== null && e.key === "Enter" ? (e.preventDefault(), ae(ie)) : u && e.key === "Enter" ? (e.preventDefault(), E && u(E)) : M && e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), T(!0), x(null));
	}, oe = a ? "input" : me;
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-search-suggest": "",
		"data-ai-search-suggest-composer": a || void 0,
		className: V(O && "relative"),
		children: [/* @__PURE__ */ (0, W.jsx)(oe, {
			type: "text",
			...l && {
				role: "combobox",
				"aria-autocomplete": "list",
				"aria-expanded": M,
				"aria-controls": M ? m : void 0,
				"aria-activedescendant": M && ie !== null ? m + "-" + ie : void 0
			},
			"aria-label": n,
			placeholder: r,
			autoFocus: p,
			"data-ai-search-input": a ? "" : void 0,
			...a ? {
				"data-ai-search-suggest-input": "",
				className: "text-body-regular text-text-primary"
			} : { fieldClassName: O ? "h-9" : void 0 },
			value: e,
			readOnly: o,
			autoComplete: "off",
			maxLength: a ? 500 : i === "tag" ? 180 : 100,
			onFocus: () => {
				_(!0), T(!1);
			},
			onBlur: () => {
				_(!1), x(null);
			},
			onCompositionStart: () => y(!0),
			onCompositionEnd: () => y(!1),
			onPaste: (e) => {
				let t = e.clipboardData.getData("text");
				u && /[,，]/.test(t) && (e.preventDefault(), u(t));
			},
			onKeyDown: N,
			onChange: (e) => {
				t(e.currentTarget.value), x(null), T(!1);
			}
		}), M ? /* @__PURE__ */ (0, W.jsx)("ul", {
			ref: h,
			id: m,
			role: "listbox",
			"aria-label": n,
			"data-ai-search-suggestions": "",
			className: V(O && "absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-auto rounded-xl border border-border-button-default bg-background-primary-default p-1 shadow-dropdown"),
			children: te ? te.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
				id: m + "-" + t,
				role: "option",
				"aria-selected": ie === t,
				className: "cursor-pointer px-2 py-1.5 text-body-2-medium text-text-primary aria-selected:bg-dropdown-item-hover-background",
				onMouseDown: (e) => e.preventDefault(),
				onClick: () => ae(t),
				children: e.label
			}, e.value)) : O ? ne.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
				id: m + "-" + t,
				role: "option",
				"aria-selected": b === t,
				className: "flex min-w-0 cursor-pointer items-center gap-2 rounded-lg p-2 text-body-2-medium text-text-primary hover:bg-dropdown-item-hover-background aria-selected:bg-dropdown-item-hover-background",
				onMouseDown: (e) => e.preventDefault(),
				onClick: () => ae(t),
				children: /* @__PURE__ */ (0, W.jsx)(Xn, { item: e })
			}, e.id)) : A.map(({ kind: e, item: t }, n) => {
				let r = e === "performer" || e === "creator" || e === "studio" || e === "agency";
				return /* @__PURE__ */ (0, W.jsxs)("li", {
					id: m + "-" + n,
					role: "option",
					"aria-selected": ie === n,
					className: "flex min-w-0 cursor-pointer items-center gap-2 px-2 py-1.5 text-body-2-medium text-text-primary aria-selected:bg-dropdown-item-hover-background",
					onMouseDown: (e) => e.preventDefault(),
					onClick: () => ae(n),
					children: [
						r ? /* @__PURE__ */ (0, W.jsx)(j, {
							kind: e,
							person: {
								name: t.value,
								id: t.entity_id,
								has_image: !!t.has_image,
								has_avatar: !!t.has_avatar,
								image_version: t.image_version,
								logo_version: t.logo_version,
								avatar_focus: t.avatar_focus,
								rep: t.rep
							},
							logo: t.has_logo ? t.value : void 0
						}) : null,
						/* @__PURE__ */ (0, W.jsx)("span", {
							className: "min-w-0 flex-1 truncate",
							children: t.value
						}),
						t.matched && t.matched !== t.value ? /* @__PURE__ */ (0, W.jsx)("span", {
							className: "truncate text-caption-1-regular text-text-secondary",
							children: t.matched
						}) : null
					]
				}, e + ":" + (t.id ?? t.entity_id ?? t.value));
			})
		}) : null]
	});
}
// src/react/search/assistant-workspace.tsx
var G = (e) => H("catalog:libraryAssistant." + e), tr = "w-fit rounded-2xl bg-background-primary-default p-3 text-body-regular wrap-anywhere text-text-primary shadow-card";
function nr({ focusKey: e, resultKey: t, active: n, edgeAligned: r, compose: i, history: a, children: o, onBack: s, backDisabled: c, backLabel: l = G("backToAssistant"), headerAction: u }) {
	let d = sn(), f = sn(), p = (0, U.useRef)(null), m = (0, U.useRef)(null), [h, g] = (0, U.useState)(!1), [_, v] = (0, U.useState)(!0), y = (0, U.useId)(), b = G(_ ? "closeHistory" : "openHistory");
	return (0, U.useLayoutEffect)(() => {
		let e = p.current;
		if (!e) return;
		let t = () => {
			e.style.setProperty("--ai-workspace-top", `${Math.max(0, e.getBoundingClientRect().top + window.scrollY)}px`);
		};
		t(), window.addEventListener("resize", t);
		let n = new ResizeObserver(t);
		for (let e of document.querySelectorAll(".top, [data-network-banner]")) n.observe(e);
		return () => {
			window.removeEventListener("resize", t), n.disconnect();
		};
	}, []), (0, U.useEffect)(() => {
		if (!h || !p.current) return;
		let e = new ResizeObserver(() => {
			m.current?.getClientRects().length || g(!1);
		});
		return e.observe(p.current), () => e.disconnect();
	}, [h]), (0, U.useEffect)(() => {
		let e = d.current, t = e?.querySelector("[data-ai-search-current]");
		e && (e.scrollTop = t ? t.getBoundingClientRect().top - e.getBoundingClientRect().top + e.scrollTop - 12 : 0);
	}, [e, d]), (0, U.useEffect)(() => {
		let e = d.current, n = t.split(",").at(-1), r = n === "library" || n === "external" ? e?.querySelector(`[data-ai-search-source="${n}"]`) : null;
		t && e && r && (e.scrollTop += r.getBoundingClientRect().top - e.getBoundingClientRect().top - 12);
	}, [t, d]), /* @__PURE__ */ (0, W.jsxs)("div", {
		ref: p,
		className: "@container w-full min-w-0",
		"data-ai-search-workspace": "",
		children: [/* @__PURE__ */ (0, W.jsxs)("div", {
			"data-ai-search-layout": "",
			children: [/* @__PURE__ */ (0, W.jsxs)("section", {
				"data-ai-search-pane": "",
				"data-ai-search-edge": r || void 0,
				className: "rounded-3xl",
				children: [
					/* @__PURE__ */ (0, W.jsxs)("header", {
						className: "flex min-h-14 min-w-0 shrink-0 items-center justify-between gap-3 px-4 py-2.5 sm:px-5",
						children: [/* @__PURE__ */ (0, W.jsxs)("div", {
							className: "flex min-w-0 items-center gap-2",
							children: [s ? /* @__PURE__ */ (0, W.jsx)(I, {
								icon: _e,
								size: "small",
								"data-ai-button": "round",
								"aria-label": l,
								title: l,
								disabled: c,
								onClick: s
							}) : null, /* @__PURE__ */ (0, W.jsx)("h1", {
								className: "truncate text-headline-medium text-text-primary",
								"data-copy-key": "catalog.libraryAssistant.title",
								children: G("title")
							})]
						}), /* @__PURE__ */ (0, W.jsxs)("div", {
							className: "flex shrink-0 items-center gap-2",
							children: [
								u,
								/* @__PURE__ */ (0, W.jsx)(E, {
									ref: m,
									size: "small",
									variant: "secondary",
									iconOnly: !0,
									leadingIcon: ae,
									"data-ai-button": "round",
									"data-ai-history-trigger": "drawer",
									"aria-haspopup": "dialog",
									"aria-expanded": h,
									"aria-label": G("openHistory"),
									title: G("openHistory"),
									onClick: () => g(!0)
								}),
								/* @__PURE__ */ (0, W.jsx)(E, {
									size: "small",
									variant: "secondary",
									iconOnly: !0,
									leadingIcon: ae,
									"data-ai-button": "round",
									"data-ai-history-trigger": "rail",
									"aria-controls": y,
									"aria-expanded": _,
									"aria-label": b,
									title: b,
									onClick: () => v((e) => !e)
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, W.jsx)("div", {
						ref: d,
						"data-ai-search-scroll": "",
						"data-ai-search-transcript": "",
						children: /* @__PURE__ */ (0, W.jsx)("div", {
							"data-ai-search-content": "",
							"data-ai-search-active": n || void 0,
							className: V("flex flex-col gap-4 py-4", !n && "min-h-full justify-center"),
							children: o
						})
					}),
					i ? /* @__PURE__ */ (0, W.jsx)("div", {
						"data-ai-search-content": "",
						"data-ai-search-compose": "",
						children: i
					}) : null
				]
			}), /* @__PURE__ */ (0, W.jsx)("aside", {
				ref: f,
				id: y,
				hidden: !_,
				"aria-label": G("history"),
				"data-ai-search-rail": "",
				className: "rounded-3xl",
				children: a()
			})]
		}), /* @__PURE__ */ (0, W.jsxs)(ke, {
			width: "form",
			side: "right",
			isOpen: h,
			onOpenChange: g,
			fitVisualViewport: !0,
			children: [/* @__PURE__ */ (0, W.jsx)(R, {
				title: G("history"),
				onClose: () => g(!1)
			}), /* @__PURE__ */ (0, W.jsx)("div", {
				"data-modal-body": "",
				"data-modal-content": "",
				className: "min-w-0 overflow-y-auto",
				children: a(() => g(!1))
			})]
		})]
	});
}
function rr({ query: e, setQuery: t, busy: n, stop: r, submit: i, conditions: a, model: o, status: s, loading: c, canSubmit: l, fixedTask: u, demo: d = !1, attachment: f }) {
	let p = G(u ? "steps.fixedTask" : "sendSearch"), m = G(u ? "fixedTaskInput" : "prompt"), h = f?.preview;
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "relative flex min-w-0 flex-col gap-1.5",
		...f?.dropTarget,
		"data-ai-attachment-target": f ? "" : void 0,
		"data-dragging": f?.dragging || void 0,
		children: [/* @__PURE__ */ (0, W.jsx)("div", {
			"data-ai-search-composer-motion": c ? "active" : "idle",
			children: /* @__PURE__ */ (0, W.jsx)(Tn, {
				active: c,
				radius: h ? 24 : void 0,
				children: /* @__PURE__ */ (0, W.jsxs)("form", {
					"aria-busy": c,
					"data-ai-search-composer": "",
					"data-has-attachment": !!h || void 0,
					className: V("relative flex min-w-0 flex-col border border-transparent focus-within:border-border-focus-ring", h ? "rounded-3xl" : "rounded-full"),
					onPaste: f?.onPaste,
					onSubmit: (e) => {
						e.preventDefault(), !n && !d && l && i();
					},
					children: [
						f?.fileInput,
						h ? /* @__PURE__ */ (0, W.jsx)("div", {
							"data-ai-composer-attachments": "",
							className: "flex min-w-0 px-2 pt-2",
							children: h
						}) : null,
						/* @__PURE__ */ (0, W.jsxs)("div", {
							"data-ai-composer-row": "",
							className: "flex min-w-0 items-center gap-2",
							children: [
								a,
								/* @__PURE__ */ (0, W.jsx)(er, {
									label: m,
									placeholder: m,
									value: e,
									onChange: t,
									disabled: n || d,
									composer: !0,
									suggestions: !u
								}),
								o,
								n || c ? /* @__PURE__ */ (0, W.jsx)(E, {
									type: "button",
									iconOnly: !0,
									variant: "secondary",
									leadingIcon: Et,
									"data-ai-composer-send": "",
									"data-ai-composer-stop": "",
									className: "shrink-0",
									"aria-label": G("stop"),
									title: G("stop"),
									onClick: r
								}) : /* @__PURE__ */ (0, W.jsx)(E, {
									type: "submit",
									iconOnly: !0,
									leadingIcon: Tt,
									"data-ai-composer-send": "",
									disabled: d || !l,
									className: "shrink-0",
									"aria-label": p,
									title: p
								})
							]
						}),
						f?.dragging ? /* @__PURE__ */ (0, W.jsx)("div", {
							"data-ai-attachment-drop-hint": "",
							role: "status",
							className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center border border-dashed border-border-focus-ring bg-background-primary-default/90 px-3 text-center text-body-medium text-text-primary",
							children: /* @__PURE__ */ (0, W.jsx)("span", {
								"data-copy-key": "catalog.libraryAssistant.attachment.drop",
								children: G("attachment.drop")
							})
						}) : null
					]
				})
			})
		}), /* @__PURE__ */ (0, W.jsx)(ir, { children: s })]
	});
}
function ir({ children: e }) {
	return /* @__PURE__ */ (0, W.jsx)("footer", {
		className: "flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2",
		children: e
	});
}
function ar({ demoCases: e, profile: t }) {
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 flex-col items-center gap-4 text-center",
		children: [
			/* @__PURE__ */ (0, W.jsx)(Wn, {
				label: G("playMascot"),
				look: t
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-1.5",
				children: [
					/* @__PURE__ */ (0, W.jsx)("h2", {
						className: "text-title-1-medium text-text-primary",
						"data-copy-key": "catalog.libraryAssistant.welcome",
						children: G("welcome")
					}),
					t.name.trim() || t.tag.trim() ? /* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-body-medium text-text-primary wrap-anywhere",
						children: [t.name.trim(), t.tag.trim()].filter(Boolean).join(" · ")
					}) : null,
					/* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-body-regular text-text-secondary wrap-anywhere",
						"data-copy-key": t.description.trim() ? void 0 : "catalog.libraryAssistant.description",
						children: t.description.trim() || G("description")
					})
				]
			}),
			e
		]
	});
}
// src/react/boardui/components/application/agent-thinking/agent-thinking.tsx
var or = {
	subtle: "var(--color-text-tertiary)",
	default: "var(--color-text-secondary)",
	primary: "var(--color-text-primary)",
	accent: "var(--color-blue-500)"
}, sr = {
	wave: "default",
	spin: "default",
	stars: "subtle",
	infinity: "default"
}, cr = 3, lr = 4, ur = 2, dr = 80, fr = 220, pr = .3, mr = .12, hr = 1 / 8, gr = [
	.55,
	.3,
	.15,
	.85,
	.55,
	.3,
	1,
	.85,
	.55
];
function _r(e, t, n) {
	return e === "wave" ? (t + n) / 4 * (cr / 4) : (Math.atan2(n - 1, t - 1) / (2 * Math.PI) + 1) % 1;
}
function vr(e, t) {
	return Array.from({ length: 9 }, (n, r) => {
		let i = (t - _r(e, r % cr, Math.floor(r / cr)) + 1) % 1;
		return mr + .88 * Math.max(0, 1 - i / pr) ** 1.5;
	});
}
function yr({ variant: e }) {
	let t = Sn(), [n, r] = (0, U.useState)(gr);
	return (0, U.useEffect)(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let t = 0, n = window.setInterval(() => {
			t = (t + hr) % 1, r(vr(e, t));
		}, dr);
		return () => window.clearInterval(n);
	}, [e]), t(/* @__PURE__ */ (0, W.jsx)("span", {
		"aria-hidden": !0,
		className: "grid shrink-0",
		style: {
			gridTemplateColumns: `repeat(${cr}, ${lr}px)`,
			gap: ur
		},
		children: n.map((e, t) => /* @__PURE__ */ (0, W.jsx)("span", {
			className: "rounded-[1px] bg-current",
			style: {
				width: lr,
				height: lr,
				opacity: e,
				transition: `opacity ${fr}ms ease`
			}
		}, t))
	}));
}
var br = 1.4, xr = 14, Sr = 5, Cr = [
	{
		x: 50,
		y: 46,
		scale: 1
	},
	{
		x: 18,
		y: 22,
		scale: .55
	},
	{
		x: 82,
		y: 26,
		scale: .45
	},
	{
		x: 78,
		y: 76,
		scale: .55
	},
	{
		x: 22,
		y: 78,
		scale: .4
	}
], wr = "M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z";
function Tr() {
	let e = Sn(), t = xr * 1.5;
	return e(/* @__PURE__ */ (0, W.jsx)("span", {
		"aria-hidden": !0,
		className: "bui-agent-thinking-stars relative block shrink-0",
		style: {
			width: t,
			height: t
		},
		children: Cr.slice(0, Sr).map((e, t) => {
			let n = xr * e.scale;
			return /* @__PURE__ */ (0, W.jsx)("svg", {
				viewBox: "0 0 24 24",
				className: "bui-agent-thinking-star absolute",
				style: {
					width: n,
					height: n,
					left: `${e.x}%`,
					top: `${e.y}%`,
					marginLeft: -n / 2,
					marginTop: -n / 2,
					animationDuration: `${br}s`,
					animationDelay: `${t * br * .7 / Sr}s`
				},
				children: /* @__PURE__ */ (0, W.jsx)("path", {
					d: wr,
					fill: "currentColor"
				})
			}, t);
		})
	}));
}
var Er = 32, Dr = 11, Or = 2.75, kr = 1.2, Ar = "M28 14C33 5 47 5 47 14C47 23 33 23 28 14C23 5 9 5 9 14C9 23 23 23 28 14Z";
function jr() {
	return Sn()(/* @__PURE__ */ (0, W.jsxs)("svg", {
		"aria-hidden": !0,
		viewBox: "0 0 56 28",
		className: "shrink-0",
		style: {
			width: Er,
			height: Er / 2,
			margin: "0 -4px"
		},
		children: [/* @__PURE__ */ (0, W.jsx)("path", {
			d: Ar,
			fill: "none",
			stroke: "currentColor",
			strokeWidth: Or,
			opacity: .15
		}), /* @__PURE__ */ (0, W.jsx)("path", {
			d: Ar,
			pathLength: 100,
			fill: "none",
			stroke: "currentColor",
			strokeWidth: Or,
			strokeLinecap: "round",
			strokeDasharray: `${Dr} 89`,
			className: "bui-agent-thinking-comet",
			style: { animationDuration: `${kr}s` }
		})]
	}));
}
function Mr() {
	let e = Sn(), [t, n] = (0, U.useState)(0);
	return (0, U.useEffect)(() => {
		let e = performance.now(), t = window.setInterval(() => n((performance.now() - e) / 1e3), 100);
		return () => window.clearInterval(t);
	}, []), e(/* @__PURE__ */ (0, W.jsxs)("span", {
		className: "font-mono text-caption-1-regular text-text-tertiary tabular-nums",
		children: [t.toFixed(1), "s"]
	}));
}
function Nr({ variant: e = "wave", label: t = "Thinking", tone: n, shimmer: r = !0, showTimer: i = !0, className: a }) {
	let o = Sn(), s = or[n ?? sr[e]];
	return o(/* @__PURE__ */ (0, W.jsxs)("div", {
		role: "status",
		className: V("flex items-center gap-2.5", a),
		style: {
			color: s,
			"--bui-agent-thinking-tone": s
		},
		children: [
			(e === "wave" || e === "spin") && /* @__PURE__ */ (0, W.jsx)(yr, { variant: e }),
			e === "stars" && /* @__PURE__ */ (0, W.jsx)(Tr, {}),
			e === "infinity" && /* @__PURE__ */ (0, W.jsx)(jr, {}),
			/* @__PURE__ */ (0, W.jsx)("span", {
				"aria-label": t,
				className: V("text-body-medium", r && "bui-agent-thinking-label"),
				children: t
			}),
			i && /* @__PURE__ */ (0, W.jsx)(Mr, {})
		]
	}));
}
// src/react/boardui/components/application/agent-log/agent-log.tsx
var Pr = [
	.22,
	1,
	.36,
	1
], Fr = "--bui-reveal-fade", Ir = `linear-gradient(to bottom, #000 calc(100% - var(${Fr}, 0px)), transparent calc(100% + 1px))`, Lr = {
	WebkitMaskImage: Ir,
	maskImage: Ir
}, Rr = {
	opacity: 0,
	height: 0,
	y: 4,
	filter: "blur(6px)",
	[Fr]: "22px"
}, zr = {
	opacity: 1,
	height: "auto",
	y: 0,
	filter: "blur(0px)",
	[Fr]: "0px"
}, Br = {
	height: {
		duration: .38,
		ease: Pr
	},
	opacity: {
		duration: .42,
		ease: Pr
	},
	filter: {
		duration: .42,
		ease: Pr
	},
	y: {
		duration: .42,
		ease: Pr
	},
	[Fr]: {
		duration: .44,
		ease: Pr
	}
};
function Vr(e) {
	let [t, n] = (0, U.useState)(!e);
	return {
		style: t ? Lr : void 0,
		onAnimationComplete: () => n(!1)
	};
}
var Hr = 14, Ur = 12, Wr = `M0.5 0 V8 Q0.5 ${Hr} 6.5 ${Hr} H11.5`, Gr = {
	duration: .12,
	ease: "linear",
	delay: 0
}, Kr = (e) => ({
	duration: .14,
	ease: "linear",
	delay: e ? 0 : .12
});
function qr({ first: e, last: t, reduce: n }) {
	return /* @__PURE__ */ (0, W.jsxs)("span", {
		"aria-hidden": !0,
		className: "pointer-events-none absolute inset-y-0 start-0 w-3 text-foreground-icon-quaternary",
		children: [/* @__PURE__ */ (0, W.jsx)("svg", {
			width: Ur,
			height: 15,
			viewBox: `0 0 ${Ur} 15`,
			fill: "none",
			className: "absolute top-0 start-0 rtl:-scale-x-100",
			children: /* @__PURE__ */ (0, W.jsx)(Lt.path, {
				d: Wr,
				stroke: "currentColor",
				strokeWidth: "1",
				initial: !n && { pathLength: 0 },
				animate: { pathLength: 1 },
				transition: Kr(e)
			})
		}), !t && /* @__PURE__ */ (0, W.jsx)(Lt.span, {
			className: "absolute start-0 w-px origin-top bg-current",
			style: {
				top: 8,
				bottom: 0
			},
			initial: !n && { scaleY: 0 },
			animate: { scaleY: 1 },
			transition: Gr
		})]
	});
}
function Jr() {
	return dn() ?? !1;
}
function Yr({ first: e, last: t, reduce: n, className: r, children: i }) {
	let a = Vr(n);
	return /* @__PURE__ */ (0, W.jsxs)(Lt.li, {
		initial: !n && Rr,
		animate: zr,
		transition: Br,
		...a,
		className: V("relative overflow-hidden ps-4", r),
		children: [/* @__PURE__ */ (0, W.jsx)(qr, {
			first: e,
			last: t,
			reduce: n
		}), i]
	});
}
// ../resources/assistant-demo-covers/idpc032.webp?inline
var Xr = "data:image/webp;base64,UklGRpxlAABXRUJQVlA4IJBlAAAQNwGdASoLAW0BPl0okEYjoiGhKJQMMHALiUAXOmVqlnBLoPKQ5j8ho0f+bsN+D/8Hmse1d9X/t+t3+wejV0gPNx+4fq2+nT+1+ox/c/8Z65XrO/4z1SP2z9Zr1lf8D+WmHGedTxV/H/lP5r/k/z/+g/uf+g/6f+R+QH7o/4PBD1r/5/Qr+Z/hP99/iv3c/OD5W/7HiH8kf9H7nfkR/Lv6t/t/Tt/H7lzf/9z6Efv393/6P+h/Kf9Zvce/1/TD9P/yvsDfzn+x/8r/DfvX/l/nb/o+SX+Q/6nsG/0r/I/+X/N/kx9OH+R/8v9t+Y/vU+rv/b/q/gR/n/98/7frz+yz95v//7qf7bf+4T8eXS6KDiWjLRyKK0yXvHvF26p3mgxrc1dJNAeAMWIOY2Jt03mZ/X1Kd+wpk7yymYUBBydwDJJZhFgB6UuVHyqhVuFFD2vSYMtV/Ui8K8YiCQF0cjFFqQKnluu7JjXQ+q15Sosx0f5l/uykxO5RH9aa89v8RSCrlYeTeVHMvrmdeoZHhPwzUrPsqJZ0OnXoY4tAaevv4aZx+6bh8xBtdwL68T5hUJ5aii9gurLLrf4neriYLRegM8vp2jcrogZ6m1EBbZEYTSCmRURXz4vJFO8QukaxHkWsSFVbgoatxKpYTc74cyKl/nf4AXcN3UEiixYXx9b8GwtY9zPTeNWr+qmJNubaNlRriqo1LPmHHZ0mN1qvw9E5A0wnGoSBK9KqfveuHyq11oB5W8yVAXCQ72GwEsMBqSiVCR/nHhi7SwfH4LMc3n3NvB6ZwW2QD5VV+q+Z8mrspKAS23k5avHm8z4JmtzFseRpoiBhjwRnzdf75Mm+h75Wh+xdziKH9zm3/O43raIEWdlreDFeMCkgObLm3W6j9PTfOP7xyRMt2QJi/qG9bJuR6Du4u6GkzMOw+95nxZ9fggN7aE1EIoCtPeEl/qy2pwiJ70ucpF7mub2BM2fPsXyJWWkH9EVHJD2qJ7VAI99A2DTH+0vKwe8x0syOaYj/WzeEOOLuF1Je/hNdG+jDFvO47FkCVm/nwka4WJKD9ce0Jxlwg7/l0wrOybsodxWaflPkiFrazCKi5nuCIBMNo/leB6SUvUQPD5vogDW5C2qyz+oWm9JABmXMNnYz2gIMNBsyfGXR7gx1K5GOYy/m/OJZgh723m3Aecz61/KJz8c9oE9t0E+RuBa61lV1fYKiMQa0nrPUb8xKPQBnglMt0VI6kQq4b6hQoSKQp+RbTCyardh+QJyStbnyNQ6voX9oLyW/L8oZuIzy9UzRtE27j+tQHbgPbNUbQEhlJnL8p35N96VlP6L6YfBd4e07W4MIzxHdsABGFlOz3D8sVv2KI/6+/w29anFFTy9ArymW9CiaGXnTnDEitSumFmuVM2hwKkTIlQktV/uE7wDFkqOaKgPvgnNAKQNeSGTosvz9aCIUs6QDPhaKk8gxn70LrofoJpVOZXEezbsY9/Xxo+9nOGCTz86r0MR1gf6kaYodiLMa+5hstcZABmWWnhV66qGAVMib+ynsSxPwTwU3N60/xTXV4k9L2VKf8Ddg2YsbnUGjJWUpTZX/dRB1kAAv+Ks+vUYMAoE37MjGH++A40MILUnTBqvSWSGjsPAZfe2nRps476ZyNoEnEt6RSUjhGeaSrMetCqYtpqTjAdsMb9d6lMgs2C16uv39pqDd1qeOADZ4zSTSOYLK2zk7civMboG/8ZGn+r3+ETmtlWuFZblbevnsQx2m0k1CIka12VLSs51oAO4MugSqXhF/9ofRgqb6HYR22viNc/Q/FbOIAtfmuqf1R+X9midsJDfOMyFhjKlXcfKfG6tuYWAJG6x3iLwvB8s743XFLOEuFIcHJV0yQvVGanSnXiV02hT0Zu0tA5puDmX4c0EOsKNaqhJtN8m9v0R+7dYcMNGH8ya98GZJC+Av7EB+2f6S/3+ARycZis4Qq7X8pFD6g6fNX6FSPbz3Rjk/VyHPRpjuPB6bdi+CpDb2Ij46e5w74FTR81cl91gLuD78+Npdonr9RQvaxhvARdeDpQuxM/pMEbEZrZ7JL34x5pHxd6QyY/ruKg5K9hYYX0H+PIq2kA+mUWTVac1dCDQxmZiZdhW9xHZt0wKdYNHngUuQ04FG1H6nOgyoV6eeAJE5BbWLDb27z6ZyCDWn27mMpnbkQDjHngAsZPeQ3CgP4FOgzs9WD3SjkRSBjy7oREqXnOXgX5XAq+MRMDycUPzJg8kX1SOfiVLOLUMw1Ykic45b24ee+QeY0pAbuF5q0w+4miQ2CLyBpa+r8+1FWpi94C6UBiVKYLBduPAsThtACB2ikTdvhcUAKR7RSwL8m0IO3Zc1N2kpVJOxZehHr55vJAeTSUBEqy8tSUttZAsolwprsBJESoAVFotOAS9V6ID8y/nuvI59pZy7xNuK26nhg9gDfty+m/o88VEV2J/zv4g3B9dWjrwu7ZxxlEAldTAj2Abn+oG79hznENbm7XncQsybRnihzj8hSI5CXproJLg9soFyqWQWluKBVzWfS7LpMHM6dSTPfqn1AOynnw3/jfiRt6fwBEgz/6SZQz9sdfcBWJgKfik8XSVFyk09NxJ0ArxgGf2Up2nb0AJgohvWD8lj0zKGPieTeJLxz++HJTUw/8F7W94urFvSU8q+ZugV+ksGOmfSq9FkxnNik4LMQoDhN9rdJC2/Eev0lmv0KY+K+rWBbbisydbaUCgbWE8y37ql2xwKgpd8ik8+NBh6E9rdG6sUp37X79LbemI2c1rRwRjXDwpvZpNBfEgog3+2i7q168xEavw0Y1cvxJ8a230Nh+5mcP7Kf48MyAuq6pOGxBxoF76+2Kwx2wJsn9OPnSEXnAE39qeiwW9CjSAdHXI1hwAU/623URsyROgezcusnZyEXXl/s0y1rLk+ntzhvD4guhTgCQ409JrjZLfeBM4lT2NEDlRfb13uQK3hQNByAgjE7PXlqD8HpzWhxdTLIphq0WG04wSJMINub7IhG3BYhnywNn9EM2bT6L5yDz/2UbyGUPq06Rg+W5ix2NdH4mo2dEkvEIPyZtDyQDymoXiMztJIRerAHJ6cWNs0sw0P3pcgjbFkpkxcyizvpn5zgz1PM8uua+HR0NDFO69EDTUH1Rq/Ee7GhO7vWiyqyJGYcKQYTILzkdNlxa+n4nkwreTih2UCa7YYmKyi0u5SqS6oym13GkZE80e9DdwRt0Qiwj8kx70b9meDSNRdiG/U3PWunHqjIZNjwjMP53/Lf8A1LZsM1UO8hnVBgfp0uJQ2wzJq+G/kSeOAH+rkahq2AMWJj2RalsQX0rUDvqOAAPsXefTNCDt4/43hcsXF7RoND0FiRkdnMhCERQo7Ui/VA/PeeYmfw/usMOnLULLqUsCf/6EUc+O/V3PfpyX/2S8++MVk8UVq8TDRB//26/WCfVX/Yb8lsv/8m591/Kouyd6bzj+7LynXPdXskoRLsGwqMIimMM/StTUvYCfz0rSksrkL7WH5qtsPoDezBUyA1b9d3m6cmGu1unjTs7Nd/USDdfDJHqt2LYf9YnYHvM2KH7lp9hpwYDpOr5kPn0/eVGNec+u5WDNilWr6VfWoZ/ACe/TEbjXHzqAB1TehGHVMzVma1ULgw6lL8UDGSu1lffnlRiUOUZgS1ATIvhVk4OMq1aIz5xKdME+vY3mf57cCOgLz1NXfdnJE1DJa2hqfYQ59redEPt3HBv2NWSpDMDI9p5UFYBNIBD2PoJPLFW/bCdqg/nff/dWKzrMF+OOzY4iZHoQGT288sUH/Gl7C8DVLlX7pFR1KvjgNKyv2zbVDade7XP39oSNg1VxOxmAxms64f1h5wrAZxxWcSsZbiZ8ALLT/NxhY3Jq0oXafMppV0J6Q7EW3FcQC+qpt/cegeAfJRkMJtIqDpasM/77cDNCELaaul+5/n/Ycxr1VrmaPyEMHRaSb5BkzPQISDGUdSJAOeojBqGrGPlG30Hx0NCvYB+/wJMDZdiyaZteJ15H4P+uLWQKfCw83eVXqOKRLQb9AdhlPqfLgE1Bj+EwpSJT2OLNmqRrff6E8betUlW/m8kf+kGy8t628tCEyHKtMRosf2FXEKOBQwmXSngSWwc546hslOFWGkaxS0gyOp3dWyY6YP8vFWGNgcIlIfj3sR9LMcHhfaoEHpgFXasFpdSrAkHdp8QWdaco4+KbGvLs3iwxSEBtLRr58GToOS5zWSvfG7RZ9vlkM3KgbS8QH4AzAhXga6Gb8GU8G8nWXlD0JlsoxEMrKmJhpRkrY0wcy5tEoxpweGlFoqmUw7mSOkJb/GUkHVAHqbt8NVS48pCr/jYURZE2wtexAHNe3A2MceK6hjR4Q+W5l2NB48t5N0E1FGFKKwlwwTDuJnpax16T/tu8IuOT/exHUH8n5fQXViuaf0cbWHt96uE9RBXM8tKDYTCpmbxDdovihF3gWa83zPAoSluPiVgTYHZX8izG0lvGFwAd0qB3cWiMFEO5t7BUeKpCRnyCF0+nSFDlt1J/qnDG75etk3IiW7aJo19otRcxvZNOadJi3ZPHOWSo4Gv3QHlH4Z2vyrUSNz8pyLL7/EHvxUATvSpFPFz/u/cYsBB4dEhUCrgdBU/m/WgC3LFs8wFt1wU7p49+pNOcqob7vuvZKehBKEPw3CLZUylIPfZzhTexEZwRxOoeuDE4ZQOO7iYeyVjgj6a/0G25JGx39rkY/XLS/M4VfrGr7Xe4N+DfPca+FERmAnvh/J/Ki96JmHuE7Oagk8DNnY6Ygy6WP87ijoEioLMbBicRmg8X7mzn6Tw7W8tlNCSPewemibRY7oQaWZM6/y3rzsUFciiTYpeXvKSIOP1T5w9xTG4SjfAo/v74lV3hsvhEjkvN6vaKfEH6ZbMdkRId90KZlYMZI+PpRh92zRaUcupK8NxLCrZIMlvVO1Vdj6jj8DesQU9FiKRdWsExU4o5zn0o5Kkhw9emSJHljtBRsEWN7T4Pzc2vIPmUwTmAse3ON5+MCiSJfqMqE/sdk7P8JVDq3eUoUV9R+wEHB4O/3EtaOYknTEvQOGT8eyOTGkd0YF9NGdX7PbCKzcCE6Yhb0gVGd85yxxvVTV41L1JcPkyPFfwyx/tlTc3wnwUfnvfG/bV7csda/0LN9vJ/Rp+Ym345rj9aiE4YKxBknZsv5g5M4/va6gldiGyG7A/AUB1KbSWq/waNGp7y7TtSmsqjx/TUQpBr5sA3fIeUTo8D+IVwQCuJ9+JTX5/4dh3m59NQ04iID44KVrS80V9I2zKhanFeG7MVDOrnfm3Axb7OSJfPCvGwZSQJHDXdVFe421eH/Q6ltBFRXhgzaodmlPXwn3MvoiJoI7j6lWFzARw7OjtSmFV1zisLo0JnB/fcKMuf/o/VeQBtsgE0xv95XvRiQN7R6/FMWSh3uSJ5nJsXLiPLsbxL8aSn8rnoz+hyGxAWfOXcaE0fkGM/eRe2OWFC00wCDDkpNmZvtDaYv8IKNgAFPi2XD7o/NEhJLFcc1ji+hr04iom7qQJb9FG2bsJ8UKr4EW0Zki5lrCCshGNac78Vy4KuMB5Y4noctmUpeBtm4ZIpLHubItVb+H1g4lPQl28UfmeMEbkJ3fZPMmlCb7zt6xkCxXcCoPSWJmiObyzr4PHL6ZM8fp4/zwFcavSf2HUpb+nluerEr129aY23v1XQHu7MWPu2YzTtIkcz6yRwIyzs8RrG5+DDgdyDTH2VlU4rRm7bJj3T1d2FDk5aY/t0YjID43W/09fpKK14g610AnwPaPKm9gJk0gax+ev6WOyVOQCzQiZGv5xV7TK/i1+oYCEqsqOYPnramnC5/D88ZdYHS9cttIY3U/lVztR8NkMA+bfDqCnuMUsXmDX4CO83f8P4pQRXVjqeUQzNKRaO30qlPT97Mr+tCf1XKTjWbwAepuelPPeTB+yJ/G/VJcSzXw936BKZxlz0psyOFuwLy2IQW9JRVaOqUnNJ9QuZ0u/qczV8UmlE+jrhGd81f8IB1qA02vlVqtrCds90r4w5A0EE69xhk7O6/clEptX0wYBFoMr7UYCejOv+v6o8EG1LDn3dcW2stp2C8toWkw9ScSQO8W8Ai4RO/Ddhdo1H78Yt1q4L3Uj6gu+0jmxQPH6pfezsb5vhCsoCHzLpbTbuzbOFloCQsX3fey8et5cZMRnbAgZue6tZLmyw2ixMxoAq7mg8flxM+5BQkfHq5WaIIRYnfCPCgc/i1vT0EABvJ1UpJGeCK5qqqRTkwVBXeaEvvO295YyY8MYP/F0FHJ5r1CSFm7aH+d/xtmpK/1WX0Rvz/ESSTO484bGpNG5RnkaLcaC/tyhgV5T/tZ7fFuaC9WcODQGUBKknERIOH3Uh6woZr43fTlCqd2HWTaS3Xcjc9qlYierMIAiAlj/YDpuEsrCE5TN7EF/fNrhUL1Q8ueLykSSTo2SRK/SD62fM7s2Zqe+6JpSPtPFZy/vRD2jvFtmRWYYFVwOyXd/f2OQGVNkU/Ca5Sn8d0WZzzyj2GJMG6noup6q5xMe+YGv4+ymtippsJWG/65OgNFtdZYNQvbqR41qOkFDs+7l7mh14AhCLTjQiuPmv0CsnX6L+E5C2EEFd8FpyKk6WJm+pLzE8nW0n7WlTNHCK2SOixt7JfFi37gGz89pfly9H9ByGEHVJcLBl5b5X4FsQjCaykqiCfwIBgBxrkjaBVkrLYJH5aDb7p6KB4oioQ14sixg/I9RSa8LBAuD/C/fBeMucjXqix+pTND9O1/TKF4IpU7toJypK+7hohGaXTyX6Hjv2CmOqMMIdxHXG3c9n5IJMAT1jdJD+742sxJYE+vVMYPN1NQy+Z6kA9iy/7ycGGm84zL49cB+9WSJB/tqlkgKbevlGYD9+PLY7/6UCwqSjEyfXNZydKd5h+AYkPR8+ccNTl6r9O4TUC3GSPfap2XxS3IMyZCj3GRcARei34REcBu0kU44o8vmOIiDH+oDBulusDRTm4JwWvkWLU/p8eLhv9y9K8TY+p7BnHID+Wk/d0Pwdz0QiSf4AxD0Bf+mlWGK9TsfnrPBUtwTBOiBkyfcwosEsIiU/acGIIqp9qu8P1MR6/7woMdoJHy+eh1jRt+um0ZnDRBlucjB30PI3+ADVVgETLNcdZGQp9aJdTEx2qgDAuKCsfE1iwCD8S6A5eb2r+97LR9GKvDmjP5EnaevuMDupBQR6iDqCQVrIlHsa8cf7JcspSIXt+JfI/24DaPNMMrq3etgLEhYckqlmOKGddyk2EwXRIJ2AnEnf6y8ueQ2M+xN9/6Cv0xRfmFtmkHpZ3qjJz7tC1Cp1LKpOKLmvVxLJ+oY3zhA9wDGaYx5e1mTIvC4BprXybCYT9y8ySv3ROhBCeW0XbxvfjVGT2rj8r99HIuAFknZOT3fRl3kjm/qXxF1cgBWJz+Qbttzt+dr1VIyrkTW3Ad5NkP/COzRokc3U+tJq5dIElziyhGMhB3+aTb8FFvxLvKeOC3Gyl10uxnSIie6KTh2H6533zzdb8DpFOytnLGtqc9LiQnm90+boDdPDxHR8y7BEB2QkAOCmXYNAE47UbksuEtTeFms95e++1/oLoufIkjbT2sgaeTLEnJvTl/FoMXXqns+Fk0M1eK7nJNPW3fNm+vNVhieswmnQ9J3PclzKXPLs4rm6WGt5IIldYkRrhqJ8GphGp5UQD2iwQOmYF2IxVmpGiYi8tzCpxaJpsd34ux6DZHyRGYNxi72nCCpzZycTaV2AGXLojjH+nheBY2tuK0bG9ET5YzCNe6VUXUN/Nuw/bAxMXtBLPX3i6QsuyXnNh0n32zduqBGIWhzxztakV/LOvaFsEEHyozYF9M/JqvZLjZKJ9rrDJ40yasHI9bO2vySfWK2C1Jqq+6EFyqFCwT/rcLmyUH5SXfEuxu7RQrHjCPJdhjRyQckTte1BFvc2Qzr+y8xc3bqkb4HydUgX+GEb66z96KghqTCMr2RZjvPjEfQKMtjpHjtfhDxB7UZ6FpN1fTnw6DAVYdHU9Y4Tfg5oViSYRICjutlhuFE2ui2pJAEscI8wq1YJhLRrCeQIlM9gS9MGtUyvNjhqyMDq3F8WTUQ0YnnlCQSLqc3/RduLHpeL5lAKLw/EOjT2GYQ6/bFerH5DQAft3o7gtbCszLdjug7gBLNEkjXPggsM4wA6lqqHxwEwj8RXH+DuqrHQJoZQdDya483kKCOYq2m95rLR6u3j0Mil3SnFJL0VgeRZezbcsAhxvqJ2IjuFOAjWsOiRLnG7+iSYh/yosw2DgvT4i9r4pQq7AWc5uhrCv5jOtrUJEOABeJUCTYXol0kGzEdz82/JxZyM5CaxjUlUCLd4IrkxaoF09CnJmAMZ8tRuXH0JKIqN3lKaNlbqNzppI04kvFUUyATwjsZPWFkEIe8aS0mCu7CUvG33WbL5OwC7irRduB00AkYsHRrLT/5E9MSXQ0HZ0FhVaZKRn6IxwTIi08pUDzUg6+EN/LiMVfPPx1uKuGLI16sTQ2acx1kl5pHnadfdD90H+g1vnxtGvYMaad6j65jeoP5a0xIHEgR5Sd1OjKyUsfxn2z8yMelwSLvSE0/Nx55CqIzyYEF1JJ4zMaPtwJDjGwCrpkRLBBECUxviBD8ju9OtwY1L49ncKjR4JXaXpxfdTjhV1voKq8drS/rG378fBvEbawtIReC7NUGQjyOYGkBgzSV0m6CwayA0dFbBET0MLrQJeZ+uLVI0oblgFI3QzM7OL6C/x8cCgIxelrcSZxpHQrR8SaNwgaQS0ZpxgsDzn08ENtkIzeL2r4ABVSSmufvo+2uhnu8sjZDC5nYejqqU6+0TcPxKaN011ssJH7Y4enEqBnR6q0DWC2VtvfbM+n6/lVviIDATTqMq5qyIkmsER3TejHcpgFJn3d3XDPebb86kVX4XMdtTQn3X2NQCK1Q/2iWEQxK4Mym2iP/6yMP/4oXNIjXBRnoF0SXJvviCVjkJsY97LZgOc58g4/YKT3Bjl98AvQDrnbQE8xbG6/iMQj6dJGutQJ+rfQ78lgO6sJ1BTwpurcm1bOfBZ7g7PmGmCPTJhz6oc2+fKdO8dUtdd2pMqSHaU6tbuUSpipxMD5lYFv7V5STXro8w09hiPkDNPuWdqV1hJFoFuNTP5fittTCK5t3LxfF1gSCtPWdL7N+hSH8rWw4hyQPE2ekN/XhtOokZwy/o8+rOy0Pr+Dggr6Mga7PXniuqiOIZY0cPe+P0qx/uhhrDXwq8nmlEgI6EUTTskZpSlOvhXXneJL10+W698oYskwlbpDYbT6KixMQPV94fQUrp+f6ut3PFhFj1DqMW/Z+Er1Wuwy5NpjpTzAok2Jy27KIVn8fVP9xKmyx9Yf+mNFvPTnOAzzvnKlZYeVdUV0frUUOJ94imOXUKiywqsfqN0GDr8LZS3vJB5Xuo9dxUbLWFqP7ZOjy5YLLLdXC+j21HqPGU0RMqrFrPkeA84hedLUva6J1AueG6jys0mg4fru0j2NCb2oyob9p0OP3/nw2bFx9bCqI4XdH5clCXPFHP1Khvj7Lok8vGsgpJLemokiwD36MT4YsBytbA7tL18dj6dNj0a9vqb/QI16lIHkE3/3/BTEGZXRs7UZW0pPQtTLqeeQECwXbJfhPPUjnAbn6gVWHxIFbQVtIaMj/p+mmP/LJ1skPe/cTuoahVX+c+az/U9v5lr7/W9kLfoY0QyxKkaf6K+YjtW+yFPAzNRNagIl19jaDwp9bgADEQ1iV9JwsxvIl4JgyjDcmMdZan6rAYNxBbDLZpWl22jNoP5DxsAEXdfQmizX8ikD+18dz8gAEaAs7Q6CgO03jBgAvcCSUI5/pton/GU5EHEchuTb3eGHCZbQ1TBUSC6aAe4mGxXAWfF9wgx2poiPJ3SeHhUxlbHa/rpLQzeyvAY79WKWNlp1VvZrtG2mgm8fki8kF/XiRzKsJ7jpRFr1R0DSc1tvPBptKFsoXFx8KEv0qWOoMaJUwAnP9FiFRvqMU7T6M/xWZSpNxkdiqmn2tDrOVQoIp2d+B5GA39PU5E0WXxQe/hXtKr4LsfRX6keHlcQ6qZS1CJ/o4RjA2UzqKl9J6sZO7vCj781qZ7hW9gzD97PUMG1jXR9fjhwQj2frnueloVnEvdeSAD2HqTddp2Vdoq9z7v/4nyJocEPL9CstVEjZdloXRGQ5aKZ7B4V9y/8Oa83gEHTEpTHaur/wxx1KCdxs8dZ49EiT9DWIT3qELBq/yLffl14F4BLG9Un/hMHKOp0AhsTXhu1DRJWLGDuMRntNFoAOEgNXi1R8JrTe0Bph/TuTTrUBNicbTdeQ7eoFDpzKTTgsccki52hecuRwsTsX5YYsndQTR9oKstBKf/bUwd/RPKMJirkLYQLp2ZenAuhvtPpWGWIYljszoGFrXcIzaFcxWqYkIEbgBuuvzbIQys0g7tRCTFnGtUw9MYHt9ElLn18Bwi7jgnj3ytzMJeSz3ZLtJY7sFPXewqzGZOyOvo0r07ME+fY+AvRTI7HGarbq6HNbzKNZCxIx2tgEoymYxZA9xjRKftvdtUYjcjzHkM6ZEERd4Y0oj8aRgwwfrRNCzpRoRdQBtCFLRaGzWZckv4iiKF5g0YQ85VHeC16sRW/YDEuQvZEUyxw7fXt8ju8Lvu/g2+u2tR8PyhkvZs94cAMamMGgxBI9VjVEwAqaOgJrcyxLGH+sZfWpgxZ7ED4jUrY+7jDuMkLrqj8mrIrEkS1EamhtsUbIKdqqoHchlMaNAe1XxqsMedVp6ctRNOuw6FCd+sY5bC1lFqw1q3IduwkhF8gAR3c0zHYR9QiHDO7z3/tIFd2cAhc7qD/mg2PVwdmiASv+NRkyG2qKKItVBmfWQ0XK2oI4TlL2JjeezpLi38OthAqM8mp7HAHigubMimXdbscSsWGgN/jZ3KvfnGQMYQkmwYbPU+sDDU21OFnA9t5OI1VgCFb463VeqZiXASWw4wdEJiEXbivtZmjILp/LMkAhyCRvYnZWk+aHiOfyF7t89XfK2qOziw2kQBDo2AAX/gk/ZBpcCHU5Ie1Wgbrg/Sm8R9Qz18aXPoia6XDLxEYUX5Xig6MDQstCOJ5iMsC7iX/hZjuMnmMntS5ILvKtNykNOpbOzfquBMvxya6XzkkLhdF+pvdEAbvJJ1+jTpfuHQ7AHu+KAN6HovtHg0+mohjY+i4XzXE2SvTWQS3MeJTN1IPXIBdgoVXa7Kot71a18yBWebFrSOomkxFzl7i7VNhL3tS3w26dVO+G/rYZTVE2NaClu6aLlISGiuQBt6ky8LVaj11nSEmkdr/wA0XhEfY2+TXhqzvpFckUe4gRNO5yI262zRYmF7V1BrerULg/On2FtEcQ1JOdP6C7kZIoI00XoOWWBm2XvyruGHyckxQcva4crtzo/+qxL1d0GrZzRFdagb1hKZMMMObMQebOsf32oXdwVO1MiLSCxtGI4sQxoaf7ExZX6kcbvYzDUYE9lCkoIKA3l8ye2SomIv2sNjwzIhGWIxf+U34KopTc6s74i7v6XiUjAOgIsQdzX5prIBmq9ke+MDmx2RVE1rWlxB+nV/TQUwL+26yiOY/W60j9XTxYGiMYbnwr9LlAeZ3N8/uarCRLSjID7Fni1el5HSdjXeQMpNVsmV3eRMtnLegauVVPBlamMJpYzZEvVx/777dy6tWdQpagSk0UJe1WPwIr4YU/QIWLk9H2wT1frfBuDebiNHrx3AKhZMz0yLL5+Qfi18apCycOrNjnrVpul+cXDk7af13jpqozdV+rhbwmBDVBUpsJ1eMebTaGSpuTiD2pBjmI7mCFa226+CIhUjIkTtnewXm5FeYOiUj0uM9CNHq7YRZzie2XUJA+Tlwf1wziF0b5HAqge8OAmxebeHoE7IS7gRpnnuKKEycbu4LyQHolipCJ9Eysf8BrAdRkZ6glb9HdaMnCMYmto/L2Yd4TrsBGWwudUIOuPxerBiJAe3/rhFj6yOP6/aJfZm/Zk7zy1ygOojPoF6Jvl6T79hPk0jgfofGUZ51ynXZOWUfwy/XUBupkc8t8/vuoXNthL76rk6oObrBgOs2PGpzi6Vt5ZYrQZ/DRme96oQvFcif3SL4ghTERmAqoIqtNEhsnerfHsJUSwdLHkqSDcsg2PySWC4bnS3yKKWBQ5AjO5H+drcbsHzXC3UIDEeIEQjyCFRI4skGZ4rx0PzZ9sZIFOyQRZbh1iiX81Pnf8ExTOD/E8icyvIPso0JlmWSj/JYOjPAJTWvT1byA3Gm4L9Ll/8l24QRULf0u8hZJQmNYfvlQkJkpqh+8eu8DT+i+JMVHYsvNuOAwFJSirrE2CQa0uhJZImtMWUJH1Sq2g2RavU3e5NHddk6jKmeXApV/NDTZHh65eczY/ZNxibNorS99OZqnBXm+7cwQV4Jex+TVS5jcCwiBriXqWSglrrVKgeeH+FTHed5DvvzpZGSpUOghNbSJa2rjhhVdtvx7VxyJxVJDbtXiov7zMR0Ke4x1AHuGAHeAu6f/O5zJJ5OJvjFdmrZIXF4R6lB0MBjFUzhNKoelBrZO+e5fbdxc3z/IOx1blqiP7DgjZep9pQjTTuZIbakcKdZ3q9Db/j5Z0BJbJxZA52PvA2EBCLra5hsQnc4/sFQ9WsrhWGmgV1Vji2bvpHYcbwbUjWOvjjBjrbWemHM2fHPl2LQC9NTs/hpEDFEbLbDTdPVPWV5aM3YlH6C2stzVXQeFQQfBMPt45T/Qx6E1hey1K6HOw6qeJ7VxNs52/urf68vEhdVgblIQeXB7wGdsLLMh+/c+kluczB73soK4BcvI6wAl4Y1Gpcv17VYrsBWeOCbN0tr1a+1XDI++C78h/QmCj+jKE7cElW9mqiYSiXkQf2zeuAoiQhhktPkCrAdmCLIUO/O3nWY27QIB3OP40jFGEFIUyBznuVwvhuxtv+0c1AVqd+RD/Q73qOq6kIvvKbF4kENxaR7TVhH/o8QM8NuHC14i9rzbz3F46Uy4ny9lxVuByE/oE9WKx3cmr3odwWoeWJ2RfbRcaQuY6YR48JOBXfN0r4M7iU7NV+XuMJXLN/9zn/3CSimq7SUSnhYDe4sLfZm5Tj8wd1TDjD0Zg6X5NCqoMz8aXjGryMmRI43WnsytVMMRVdpf57gMELzl7jqtRU6pwp3td/GQqG4Er8Apnb8yF+Kz4tCGbGrgV+Uv44KVjGyL3vFzTce8S51y6qdQ0DrAHsRvkBaSPEkQ+YXNN2AJZQSc0eF67TCvMKgJIOHupXBPc9IbNcPYlyzGwrXORbzWiDri6VFBMKPMyaAxj8WdeaH1TVMoJykD7md4uzbaYJb3qQWfIbr8I/5PzAY5mF9LHKr3r0miAHFIImbl5nHCu3MuNrs13pKBUfx3v5JEHYzxDcaTEamyHum9uXHTvRgffYckXmAj/eWRtSR88NGrkuCZhWWTdvSjCHsSMghH7R4eZGibXSFNFvDJATWAwxhrUb9tIAVqRU9d5MKneOrHQhA9UYq2AXZaS/Iwd7hYGnHtZpx5pQU9Z7AYTfEQgVAly4Lh1E2jr9aqgFvWys6KlZfyeEFJw5WzH/dLmojo0LHdXBks3eAmkuJg24i9/sDP8VS0cezDv2lkCpuPgvtmxNrcoesKsT+yF+iZjr0J3DCaP/gygo3t/yi2FV2W3eOE9WUhDRWEjqzEBRw8Q/Ti3HiZdGry6LpAtfgaThgRwmtyk9PbComVT8nUR/4RHpUWYFmHuIo8Stez/71VIaO7e8kU2JOE6CGnhjzcXxRv9q2XPxBmwLUOCRQyE5wQksegDSfUyepPSm+W/3p5xtP8d7+ULN7MLhlwig2upOp1wnKvut1ceD9nEHVUl8psneWV9e0DPmd8ZCUcpaX+Af8FWkdgZq1JYmSpmUfDMYpdz1vzdHslilBLhp7eSP1v1TMhnT+M4OXcoJdgeYAxPDlQFoUoQcjRkd9LMdIKpg9mcVIwvOdJXP4c6NHyJdqMK5LfCUy0bnKlqpvxB4Ao5TGDYjcufsnQyfESdad5N57cnznmUWoRIikLq3j48dnRkSEz99q2CoZWtPhLKqdVOJefPQv1YELjYrEgGhIVgsynhWsI+SWwh6OUrRFuHNMDHVxIUwploAL/+TVb2ptQPmYdRyD83bt95liJesqCn4DX4nG9IFQM/zysISpj4oMxa09geL+eLHeLvb3hrflFcelxOhSWuLoUPzKD0c1a3QtVtlLjybcBH7JMcV2yllx3f6lJVbO2K+XXliUVrVLgxOQBXoGUIaYSTnGdhUPUXk6BoAGmUKbxML8+nWtRlp24+JjUjp89nq/9h+p4JrbpFG28xx2WB0EdEmg8fHCcwmEM5CV+/v11Bh4TgEAAslWFVdxFJumyyYroeHAdidDeo8mVwlvjs9G788tZUhNQA7F+btYI//yAsqCQvnkrqLaPImwx2zkUbLFV63BpGfv7hqVOiWDPNbXLxQAyU6cACAsUgaX0lOFWrvwkEEtMYKfS3las3TDRGpQUsf1uoTtKx1g1nsrpsuZUuYuwDiQ+QIqDtrYpC22ioJAuyWW3oA7VsSw54BCBszm8NB56e0RwPGYErPJWmbmpSHxd6OKk/6e9Gv7LPP7Cnryt3WzESMdjOGS4fJjqxUQsk2/KpKbvDEmncAdob29IXsuBo5+5n4WqL4lXwDLoHd2M3DXo9f8FRNPx/DXwKYcqGA89FJJ8Kj+PABuHm+jdpGKFOsHP4UGMtDX2eNJroemlrHvAoUVg4a8iN5G5+dma7QMKE4tR6IWxYk+Ijl6hrA5FQXNmKS784Q+U4Ycim2WR5CUsy9FiVnOaZnLFGft4RCPuyesX3hgg82N3S9BjkbjWWl2H7K1zJC3D4eNHfDTyk9Tpk24VeOkjGW7wbmnKjUYPtu4XiYtWve3dyvQJbrC2/zLK7JbTxLyWfr5aAL4BLJYxrp/S25u4pqVfNy/Uc+6089H7gx3isNKdJ466I1PCfWyh8jXg63iPZsSiHC7tIYzQnO6ggsWSsCIyeMfjB6hiJfUeb6lp5MJo8yAw+Q17AD7QKb6PO7/Is8Fa1b0368lfSX5c0QtEyV4QpNbdIYxxcnBSH+CsRZGnwgeSvbuZvFyrt54pS63ytFG08DLXnbeckDWKL60j50R+koIOKopwVWpdSTreXJBMfUizhXM0AB8cm9rqQw3/NGphi8EIOZyBXSFgp9OIeeZP0Ufkwi3CGFV1e3q9cNI35qF4Qd7K4sOpr6E9UCCzOvOhUwz7xcn1BiLcWSANt3DN+UhVGK3jFbLwZWDxF4rcbaVLP2zHc0uq3+p/qQbHw1RZzq2plNzfpNUPM+vP9DbjbD4GbsK0Jden843n9guiBRjdVcnMW87LHZed2HZcefWwBziQ6FakWyLrhgPtq2y+SsQMonoaPCPQuQ5TJBlXZ6gBj98NWuwlG6pEJC8vHzI8EMMSbn/sU7Dtlt3yzuxK1mHWb+BheTD2o01GKBZBdGKdfllN9LQIyu8XUJHOvagtkhzBCgbL7c07EngPR8oGd9iBho9I6Qmm4JnOmJfrxdFrn/VyFhQz3LcD7GQyIQ+LtAfaIQYUB+LX0AeYLBSMQTDByBu6+1HCbScdGlNhHDGuh1gNOT5bl0nk3ExqUVvK90yy9AfGI73blSgkHOiObOarzGnRqrf0o9Euo4nzIdC09aXPPZCL/OmvtCPLUTqPHHBaNCVlj1JZT4L5MvUKXAlAHA3gsaPJPgLC1Gg0eSCepgGBt/mve1icG06uGxkwOjQX2cCIwZz427DlPt8yHZ56zgm44Og84FaS0jQkC3DXKl2UNRVKaO14XmwSDmpYR3rMycNvNSqWLq4mfDBquruQxziRkKNbBqRzeext/4OZdo4KoSUKovvhJvD+ywn/3dtBqXaEoevBLqMPfq2YrZc3fkNdzYzqULE/6qfWyLWUFtI17ZbZpRWFwbSuy7M4WmgF2ieBbzl1FehrrNlscaa6OOIKTYiW2vDYsbD891+GLQFdOevY1OKBT1L/0XrkMeLv7xFs61WKHosmhA66mlAJx//XjX2CK5WhzodQjMEMFO0oftgokBhY9zIuRYJ3LqSUb7CoR5X7/o37CRUzJKlB9lBrtFxSzwVyrXC48FGpFfZ+0thsFXcHKIKu/V3P7oXMtkewx8h0WuEHs1kutvf3hEBYARmJ8WkIdpxDIlyFO37Xk/E4DBJWOcVDmLxEth15HDy8k66H+WXkKckpR7GA8ihcEWFKkpzZMqdtWTp1zFV8ATNlnUX2dyY0kMNjKXu7BBYU0uamzH8GxfjlbYIDsnJMlBtk0jhRXwiahSoL922bBBX27qoFnju0V0rN5g/k+RNLk48ew4poIQbpNgI+8Z2BCN1wwn60kJtKQ9TNX44ohX8PN+Dnrw5cNLwnrPrYvRsFY7TY6UlVQwNO3B34MvlnC1pFADi7LKRNYcFe71T/9ku/QNNB9YJxfZ+s6KQxgvbLxPyXlIBSxmiXD9l7diol0bgASieKQySS/AaeM/6lpgqgZPNk5XtOuGUKTOrxT4kWJ8hhHMIrSTGHbRpiaSP7VZqewDV1hFwV/HtjXKsnEWhClLYMoVn2bNREV9hfGuUR4lakZEmoRCXjo/JmR4GpP9pVAFRoZXRX66cwzQj/tzBD+ApVcVFozN3r5l2Zx3moasqcXufkMhhDjpelB82zMKlPvekGee3Ur9zKQI6XtXsVFUZ7byONjwQlUduD4FYY6oAcXoNqtu/8Qu9EMXGp39jAdSq9Q9lCL9U/GZl4KSHo8s8cv6+6uyN1UG9zCW1V1UPoovEXTAYgrrRpUpymcKnmCKNEtdL9I8uVAuLK6F2ZpMJpyQV41Sr4gfx0PqW5xzYwqocYdzPDy6nlcL2Sl2GYIzjgXxExoCFiqWCrQiplpmgB4zOsqOAUPqjRBSbXx5Rno7epsOp/bo7r/owIgpzfnnkI2SxakCIJjNLE5QiGPgsM1NBAbiS3JFbrwU6+ydXyLsqYxKWKmJ5le95ayvAEVnE9/rUZ3F9XOxpBJniHvosFySPrsf4OPkaHJE4aZNWoA82w8IxyBaPow0Rk0MEf8D6bH/psQQZuho7G/znSiZB4w5KNSWDkThAfFNOWFFrSiC2f+oIyKD6YGTXeGOyI2JpEGfosB6ek3ZeplAwHptfVNCFcDmN6dJ++p/mO0BES/RCDEuMNgwMYN9gZw8JM/iJL7QEa9Sgwjc1n4IJsAEAgdDLpFDSZk1iB3Y7MtBGQ48SftTcGgTe2hpzFBh0bnInjYs4WxOaU3tslexj/ZU0ntEg5VkeVi8aVpI6t5oHvtLlBM6jWEBRQd/at+U2zKzRltq1RDeDkHDB5zZbfiq6txKetL7cVv6gpYZqSob2VZrHHdsL6TR1orkfFt4xATAcX2nxnKzQJ6gjM9B5f6ib/uMF4yxlpk9lYEmxPneGDBZAivqAIW4q5eoygZByhP5iTXTOHsYSN1ATyBnOC3/vyw170oNoUiXdia3zbR6rogAHfruG0nd0KcSrTfm5vmQ0KPm0o2oxExubAZzIFN1r36JurLPYnaZPCQVHnUtK9VdBpPMpxvq6ALllDzolrf5h274a9M51rlYZjib34TcLlBLjDvRpXJtCfv/ht5/lUOPW8nAFVGluMu/JDhT51TMltzbF5Up6+SgJMOMcj02w7DZxR5HQa+DcHJimqZJXHDYjFjUgpQ1iyWSifT8M85fbrL2UQPO5vqJsnhf+fx25lB1s2ts+gCYnVpA+vWl6oJjA40LtTWsgcS9uqpcVEupGy0+vhcugqe3utHGHJ5icxJ6fUgH3BKyLfVAchFiC0FACEp7fNJI+iZlwuhhQvzU0WkHuaiVTMyidIeouD2aYVtl+tkvhUdA1gmJ0BovQNQliIivNhImz7P/muxivTJmvZJir/3TNPqhRc2TqUp8oTmX3SC3xbHV+JetkDsm1VHbt6qVchrF2CbSMVPyN198/HfOuHq3bOK7bwMtRNVaX3ogE/AtRRJ6ubZAKg9EMdLCxqPqal5GV05wmGdjNIUEuww+J7OY7OpGs4RvNWYHehRsFbTVbZy59IVkLDs4Tmb9Ql6CtrHsBSyxfszhPtfdp8Lu9GAPAqjKhz+UVr1YRlhudQXjVmS2vn/7Kh40E1aaouqv+1Wb6GiZE3EKD7cyFA2zmeY3086oxBmRev+U01cdqgC1FBmYP7/JDQV6jWoqd1CXm7J17iiMFBhw/lO2DWuDeWBlNL/Mgu+LqgNjJltVOWqyPrj4mYkkos+zKXNkp57JyKEJ1mlsLo4GbWXBVvnz6Kt6BtNoGu9cICfklrg55k6Qj8RgB0abdzE0Xy5kTE4IppPKEKMxauLJAgEewBTNDJw1l21o1ag0b89lo7SL9LyEcX27ymRCOeogYDzD9VpmucKRMvqN+FzZI5j7PdBB65Q2Vf/7yaWq1e5UIQ4Ig0Go0re6Tc58KyUJyP+BKGfby3HMuFu/Aa8iof5Yg82xBnBYEbtzHycvnqat4jWppjjqppNa4ZN15TNREQY9DaQ9X2hGLQdPCDtm5Tv7aCoD6eCIX6YPweASo5CgoP8S7smLCanxYiSa/yuyyJJS2imPVl7Q2Iw2KEsBsqVjt4G65CRpPmCG1x/BFMKra3q6KaF/bC5z6G+r/SB4yFTVh09HhmuzzPY2wd6BiWciTo97v/AkNKivhR2cydUbmcayY6pXmnMg6gXC75nGJZc4Vngj31oujxYj0sPt7YXPb+QvPjFFWLJaVd8UbzQR2Z/cErcYI41o0pkvJu08eGeANSQVc5GtyQz93Tmco7t6ymk/rh6VCaO164IC+dWDrfwJbF4zpQ8tbyXMucQPJ2BHj7xahMZxmPWmyznxO7+ysJdFnNsZDJ4l2Wrnu3KnXZnzRaORhTXuEhlrH+a4ny2t9DtbsUSqpR9UJsrxi6+Sqj/PMlHKGLpAK/dczLo8nFi4B+MMFeFMgrA0K0bFIk2WyL9pGnFExnpsZiGY/vIWh8PCgoQ6Etw/gT6gEZLos7Cat68KDgcW62+7qk8q+eT7j7VopDO3HFGifWf/RqZ6Y1mVFAjMBX9WtNLOh31lIakv9Q84+GotPv8GJZQpfQOEvWNA0Fi/LdESecJBOAM8NRAA0k7hkG23+ynl7c1hfqJ+HOxRvqEQYlSNEWeZiDsvdwRHZvarNPPf4nXsCh1jz46hI9InGJ3RyflRw2sTppvw5SejJPbOgCVs3XLjEADWlRG4cbVCznOYleBzRuaEqb6P4Vj8cyUw9JJJrNHxi+hvSrFzoFMtc12l/Sw6kJtMod7/yuKGHbfnMNRm1s81iPVtc2ZBt576SwmB0DuhiJ4M0N8AJdoRjCJXXjAyvghDVNijPlsQRR5+llw08E02Eja9gA2CQl7k26StJ+K8LIUtsHxxC01ts9PmgSqOQuNOU0R0+2ocorrDJUiL5CYjpsKLj9ZETyu+maitXOQ+QU7DrCBbci8wolVwUgK2yaM74rUjFNc3I+JXH1MHT9M8fCRBASQl0OBjZk/bNEmP2hmGKa1fak52AT+3wkbi7/xGe5tnOXOQnBRPAqHqhl4zYZ0KXCrr7nb5qjUlq0ZTwZIDLOAcYQ5tpHHS27LG5VopXHRPMSOKJ2EVCUpViDUreyz0PlGRitOUjZwA19rjiylY0hYJFiflKsHBHSmDIMyJg5oOh3Fdjb68nAgAafzvgnnL26X233TKExLVWuuN24l8S3OBkWuKqhAaEiKv+dWeHzkt+e0XNZH2FvWt0SJawYeZ9rIz03vMfB47u6qxXfbBix/rX3z4w45hpxxEWathBWtVqiWqaArcfs7FOAwIv329/pIOtJTmUUhQhZCCmtPKaIPhNKjZzw643d7yMJhy+4SA5iXovtD+dzSIWNqgOdG5beKGePbTetTD2zJJVgPpLMLe1SrkzPds35JBvitVdbt6P2SBze5kgnqAdDka2m4Rza5ZwHTaIE0RYh/+yaNAq331oVg6Z6HYgP49es3OmDNfv9IXqwGs18cqjXrMwvhzMZSjmW3V9nBNZuca0Pqq/0DDeEYUr/AFFpA2O09JTyoTcrtoQFOfz6hWDc8OFi3Oc4VotS7dZrE7RXhdRWUdDydrI80FVw9/IPWOw+R3gYV96+74GZbq0dY06+JdOZgZnUTIHdGlYjZT3K/2VbDZRUZeNUuGiYKoIiQJ565CfbDmGQc0cUHz3vhWRodCiIaI1kxGFWTml7zeDQ6GsPEIotgPNMlG1lzP0SrUZbwD6T/btZ20vIwi4nBMaMDJpN/V8P9aIdpqECOKEQ2DBzqAczhc2wftpXIUBMK1f3VX1u+D0phtnR5GyHbCLKqoq74v4sHG09BZxFXTiyn6dndxwdL1gv93/LKMl4EQQvV9UvvsKNSkWt4joo+aBVpxgEX6HKsSxCkFZwTzdMI6ZI8Im7Fx1d7L1ohCNkfgQBfywRkBuDL+XfYG8WvAGL4Wr+FYyniu+KtdqFt3OUdcBwPVOYSmQUeZm4i4H/0yYyn2UdPnOy7DXblD1toBZrRoAnUYuKdodVNgNn5hlnsBV5knnLy08xJdpbQvgcV+WI8GTpAijGm4MNZYEjnXfJhsYr+DTcIRMG4gPUd4oa/j2WQqCrxqWha1RvPD/zbJ9ZIkYHlIoWSL9+QVGv4pZ+GIL4OkCBPx68bc2JaptF/9QfXXoHAWXEQ246/RQQgui/bI3Op+SJ9pphgbsBH5y9mnPxmkJDFpV8Xnbs80QmFDRoTVn269ZuiADn6Sk5dHjxWje8Nv71GTqXAKWTMUuUG/5fRqmdO3+cDVaRt3pQDRW+iNITZEyf0PG7X3pr9bjKvBk6wZpqCV2ar/b9+vYGq3DjsSBUYDBC9IGK5tNm9LhDhdYCq2wOmpdeZOBqZ5q7CL9U/9tvw9SAYz/WO+UsKaDtJKwNaqqNRXPzJbHCZ/ELr3T9IhSP+wy5n/3mgu2Kak23An2AtS7g3JGBY5gwemZRnAeLC/7On4+QhnZSQGfwJo7r54I8cL+yr9TMHPcgoHH/IXs2WOcIHm4A7RkWIbjDeeJtAo0SyAxsiEReNnzdnOuU0HFWd4zlyOHYJ9kTPRsKKwM7IX61dprXgwMhBYCJ+DBQCRGB/uE9OQoti/YeP7MULVi4XY/QKeHfWCvoVp6LxZ9ErPP5w/YvguoulRVdlTNVH4kccUcHARSsOybbmNe1ZZofWl0fOwPtzxOEbKLN7HI4BJYUr3yVspvcL7ljrKQ5YM+hIgfkP2cgVTXfHFl9lVrq4V0GPAgag/nu9GQT8kAqL8pKVCjYBaQuC4UBDADBqxR76nPVwFdR3P0n9FhquLIlpnLpNUDTqKmo1M0aTs3Iu+LNVN5xkD+MouANaCDArRt5+7zBeihNvN54Bw7Oqwph/qAXxo9LXm0C44qAF7qGn20V99MQA2HOvLHsAEKxvrE+q15GPlS18aEQEu8N+22sXiH+jzhPHhIgQ57bzzm/UTWcEMLXvN1tBzp6K0nCmPEn0BnLSgJhBUEwUECSzASZQ8odnl70kawFQi1oKyNuVATiZUg3jmCKXbj0L358F19nJRwZe70C/YXJlJn9eAKmGEDMwNbOR/s6aMxrrilcuA0sF5we5EUYCxJ7ynbtdBBOfEXhYCKLyfcZuL0ABspbhFOOBX5xKkKuxXtVqUMHaoV8kaCzOPwaltC5glp4smK8C08gvHu15cGfKFpoykxezWTmnJxdotY6sW8Vyb6JRSO3TEZ1QacoboXWVX0N1VW0eegP5RBs/mbD01OaKfuVfcm61TZgw9CwoKwVb9FunAMULheNCbpt0Zl6oPTPLWAPPw9C5PwBPRWu+YMdeXya/y4So1vUsvHSGRfQhowcFZYFisZdJt5+UoJ9HmUQfl5ufYBerGyUZe+nPXwgmyHN41G/DzrlKJjMBUQq+xL5H23Z08VvWHQ4YL4K8J3he9BbxdeMstXrzlBtUefpApsH5fv5NujQnHgNHTmrzplUMGyCi75kSl6Ci0BcM9MMJZ4LiS7fRU3fsRpLWJlc8chrpIxIvRHm1TxdOgEcRqi1TzjR/vlOUkKHGYnRP2/JO7EWkKDc3xSNF/ZGwVdF8N/MAOu9yjy0JGVRRgkQJMYC3RGtPZyKfybn1QPovFY2ZYeFIHGz8PEnQ0CJg1sXZUMY6K0L7W6L30aHr4pLeO6NFKYO2QvtEL7cXaWLVBBSImr8I7UWEyV/jXkMHlMzh4y3cHi85Ti3q/7jgVUopv4I00SitS3WCmi6pUe5MhVKqo2xZ6+q5zR/ELERbibV7nPWsdP2lMQB/rMYIuLGMwpQ1B1GOuX1ZApIlNfY758i32Hu0u2pf2P3/0+hxOb3ya3wqo4pLWbKHhyxJhRoi2flkMj2uIDY9I5lDEfJmQOdooUA8I2k/UhXEnhEZV3me58GxFUrZMfxpjvxmwS94c4zEg4hQJxNtQbGvo9IcnovnbItkhXgaPNMINlAMcoSDOLoGyWiLi4su2W3XwNJiD+yqf7qGyDXc2J/DSopqZKK5zZgb9VB3Sz9ZtEcA99LE/ulLhbS9ZTvnP9Y8Cl9rIrQKn/Q06vmSW7HlgKJChqclYC63f+zIaDqLfDRnvTiipgSb/11F05bYkpK4PD3Xju2Q3h0e59Ov0uoIOCEr4OYLbzkieodGG2W15gpxDNvKl4M/yMyV//FUZJi7lScu8eI1teNYYDpgqMqav84DihnSsA4wiAun562FRN3wCgbSoB1cu2T1IxpiRYEpC4F6KZ/NpZ+SBFA51vUJrsC/r/FLqLNthD3nN92UKBJMRu9VA8pQow6y7+t7NDwE0RoIInWdSkp7mOf3OX1HFxLmbZ0mfOnHSdRE+qQMSN0zcdXPtmprEiHWRGBmkhZYtsxgb9tdnYxIzfhyAdGEK2bFqbF6pDkMJRahDtriWuzUsp0lT78YUUQfod/S2kUnn7S5k5gHuVeP2o6SHGw22t29HYAa67FGUW+keKDBCfF6IvvK/zVSFAwfnSAaktAgaOlQ++IAz62kI8V4+H9ls1LgbDfNfxQUjChkGLreoZip4XC77sUe06Zp2wyW5DUmkaJfbuUeUW8WOyvE6pVRGn/eXYMratodyGaEygj1kY3KQ71h2AJaI631cUnMWG2SXrmFCfWhxLvuld9VJu3QI7xxP2r6JyDa9Pjmqt8/AT0TzeL60PQ8wb8G13Rkc/6TgyupoBPM3mEcUv5ayNhmw67H5yVJMuNrB7xwp6h9QwXIDT3QS4QE2fFNjioBIeIKC6iwMi+rZHukfQYyu3VxOTX0xD/mVh+IDrtyrYCG4iMuHOA/GPCz0zFfIz0eliABLnUzmDlEqorGFBdqKu42xbYkVSjTqqcGQXPZouC/vRDhmzDp744KR8BhK1q+MGy0VvUDVQ4k4Gr3cCtglaUjzzRlumf16AClfRzlovOme1SCmjtU2rIdt2O5WVBjTkj1VY2lkzAsA+9FAK5A53tj5mhdVQuCXdzz0dr2DwO84+VoWPcCXQfipQxFK92Fsa2HAd9a5AAepbMwMNzmMmVoNCyrsydT2E6fesM+0zKb/ups+XQMDKyfKUM4FjNIHt9gtiFubM6x5YPl9vcKCoRBD4DzTdEyMGTBjrdu7IARLLrUHGcJ/vYeForL6jofJyvUq5AWP1QCvvFCT0Z90VC2MhXaBdDcdjSvYKTV210SJVis1qMCyLKCmJp2tA02GvPpKqT7ZB37B3LHsb0DpNW8g+CuXWnUav6+7LsDDVZyNPhV+8knCzYQCXEqIrA/trtJI0VbRPduSD9Pt5MaXFlQ/mF5kh5NVCkPVbO6yZURtZwRVGnX2YUKTDrp1hgM+Nf8RAO+/0i73yTY3oyEGl17R1fLQA2OnioMEOhEPUbypC9XUEXykoMs40LG7NzV+frqNIVAEW+RXF5sMDVfxCaVe1fkJLmAEGppRv/LmKZWlC/AZJkMYA7X79hsXaLTeV8zJi7aLciqftkvY5lEc4hvFWA/bib9X4J5sVGYI9RibHn/27Xzi1kDL1GpIQ7Mrv6Jew+QXAzx/gOSqocL9GfROtlsXvIqoenL3+qRGv4meunsZfvqcwayNM6lroVxS2kT/TsKRNevN6Kp4rgaKz6/s3hNzazp1cBdHJBtlsLKWJHp7zDU/pVhPERZfgU57K2G5E16TJshGVfExXZ9rdZTVPJn8u72ZvscSqt3oRxlIhvaIy9MwyiF92LXKfCDFVBDnSgyq1tmUNE+Jb/JYTNSYtizzjz+pjeym3wfBGc5BSrmHpbRkqd0PIu/K/xPP/nT5sa8nZQpYxC5FASKSyJhmURym01GebSU89tjavb6QSppJ+lLeyAQF/QTFfosZLjK8TFZ7mlu1l6PCX12GZXUZuT4Pn3RZkARGYUAKsfHotpuIOgTOThuS/acwEYlAZmRkpgr5ii3n184RMMYubt6PJNdaVTchAAmC6FuK8qnFCjdESJVIxhAYGH1CI5E35GFQI8VT+KlZJPHp0VIxonDaFPQO9m28PpwaS5SewsW4ege6h8s67AbB81xLHYTfNIPOvbMaZaI0PRrufjvKB/lqJxS0P827hbbRFoJ9TC2vUa9hfW2vA3CVSpIulkd9SPHvnzEFq9n7xVbmweLPeqSngFBG7hc+7dweb4m3jV1QT6EoWAKwFdrW/Nj4CYgWDC/U77ZgAXr58luH3Dw4FvnrAY6E+g1lU9XO7H+vxbJOaniRqCkwFYnNQunbzMViYTvYwugdxO0rVvAuoPrfTaU0pKJ4C5qJcthUlKkrlPv7IWe0VyZ/MViSUwKVCaEj2NqZsFrGeKKT66/SZbmaib9V9sed1LtB1Fbs9vExvuCwsPULPGvgFWu1crOCsXtlcmjNyXdJ7qdBdZb1lNh+Suxc+LWVUQJCFeklyR5pre+tA16c83R37T687Qwy9SZYpwwGJhzgs4WdejywsRj+/k4ijsbMGm8e5JU8H8gsc0X56+T0d3kn7GdTXDHyRAPn9n67dwAfuX38OQd07UCRsu3KM30/TV7c+U04sOmrPYuticMwDvU3Jbi3/lZLbAjH9livkGgpUMCQNaAXy6wK41NKMCXQrfaEhDXvCiOh/po9EV8kMCaHmu8yEsGBVQneOX+18+X3G4EEaKEm3u3SYrT7npyjM8OiZpNb998E4fL1mT6qBTL3xKgwrd08UP/jyEsH8k/TCybTvIAVvhdyeX920WHfLt1YIewjN4S1NgPRSfjDeoX0U72sLGMuwBHYlzAV64Qv9boWzZ3Kp37haS5e1/cHS2ojN23+c5a6t7uFvO2yMRNdvJFY3Y/jUywSaH0vUE3tmih4GMArmPK+Jp9QaO9iIX3bFQtOjJdRwXaTl2jfdsVpsQ49Lh4uDtPuTfiZwi6tuo2uvYbKV0gYd07deISRI1UbVW5dHHLscMR5aoRqekgHYWG32QFBMEDKnxF6QnxsTxQX8oPQPOSnbrruNstYzDq2ygvN+ROsh/1WLrL4tJkjYYOsZ2Rohib8BRUFLaLitasFRocVMRJsdlCC67FI/kld89BIkvdwI8Hw0N1de9+deoLQJ7TrFt8ztYcF9WKJEHOG7Ii5+BAD3GD3htxpHM6+yw0x1IlKf9PJVsf3YxGSt3lSR/NJ2YbOXdljlsT1FWkdap/YtGhvYQsEtmjBMnwf6/HsbE/WwpL6a2U/hRNjlpLTPsPNueYT25L3gfoP01W89xHVNYlP+DKBrqpvg4Fau99tJrelMW35dabR8fISpzOFZgS069JwgyGMZY7/ihLzRSwE9JKYzc9tQlWFPpa2dQD7ewsIoT+OiT/tBVsJKfzAIU3Xgfp5aZs5wYSMg8XrBE/kvyqc0ocCjqFe9cZpY8ghlhj3d1iiSxxO/0oKq+SwSd9qv0aUMgELm7lwjuk30St4HrArjwo0ieQV7jTwPugnw+Q2Is+yW1HuS2JpbSaGYqT7Yh5eCUWmr8B1RpqtsTapb4IcwCqyhJU+Bh30kxbsnB9/45nnxn1NdJphZMktf6RbjtQXasCly1ob2xCcC/7eAq/LTiq+DtVxzGNxA2dJtq0bn/ULEW23ZwxbGtfV627o5jiFPUmtmBrHxrOulaoQyip/eRxypH48eEzoi86lBBEJLlNh+CmSBZcCpDID7bGGPRC1tQTkrIHaNvQhNfPSvE2iX8o9uHwyFmjrG4jvQimt27psoKA85WD3wm97g+4hjSk7mEapof8+Xo2h6VVMZM86XJhQWr3QoHVLKJHC3rbYGR5Zsw879+u7b11ZdVGJugWjwHvUDVK9YLd73n/49HzELnXslKopQdI/Za5QA2ejpSziMY/2eo5YhIOSEBHxlQ7JfxNB3owGG1c60/egmDEz12tJY7N4Y74RbxUMEjsDJbn1qZMpzFC8hJCaORdEa78iYpa0htj1U4y+5qsU5ZdZkQsmMJyTr24l4aG6iFdnWqtE4eVOlxrnAxWcAStTsOTs0wBK35L/z/LFx33G0tjREtwyyPDMjxkGXxNA0cMUlSrj50LwZ+3fI6osWu84k/8bUDmzIhZK/ASpa3JjK3hLAxQl72omcVf3hrjNvQ5dk2EneDrGkvUQiCQ93UxunhHJfnKsiw4L+iQtnLbGuZmMVLW/ybOeMEbDRvNFC87Pj6gsS4aa6c3UiG3KshdnYlV6sZ5uziW3F5i5izThEGkiesoScNUcrp4jU6UhWcol23kcQiBJMMMVp8FuqEsGaGqSxI0FU4uo/9z6pXCX853ljk6OEncEKleCP2h79Ei6tJwNCwHH/rAjE379aCUkEvGm+gWSw0OziPcnMlrryjSqDgmDPBS53dVtU4Y8oSkN/mMs+4RvBe41zBA9f2IlC+w9isN6spyWlnVuEFr+sajo5utA8nHY7EMenqtQg6e78tO7WmszTHIMhxAbflCjXRaFugj3tUF5qo8/XuTEUH8ZZdBKmc6Xk9sgjb3Nw84tEeB/9wy0UIFALogegB5QaFtKj8JQPONu+1fyNYfrN8Ckf6BD0o7FNEOXZ65cf4WdFWqcDHmZq22iMSFhSW5W4WU62RzBLAWiap5d5F98r5pqimxKGXqJ1cfRq3Vx8oxk4JzDKK2nLpCcy4sWt6po0LguLY5Nf4QVtqmZcsxhW+mDD+b096tMo4pseMr+0J69ZPTEdYRAc7wayRUhAsbhQDmZut+ZJKnz48h2ThlQ7mntyCf7571dfzKPQGoj2BdQVLBMt/FMH6hLcGw9/pxmjqSnE/OIR5MsxT5EuAgq0e7aKnzRMHv9YitgPex+HSYSHmoxcn1oNv3jBgxXbFR+W3lYYjQVWlOOfz1Na8cevM+CveR7pjXpEygtGoaCXBAQ8tTtlIM8NVpn4X540lGoF6Xh/o3XP7QUDGKOB0mlFiLpfF1qTKrBn3EL3MFxEAhCdkMygPG7lEwmSTW3p/CLEMVbxvrT+21EAEnZN0HliDbp+a6xbKd1ICMI5537J2Th+L1rZzwSh3P91wwo2V2tGVNFH7VNVYec8Z6AGFVMkWUzWKmRVSI2a6tMBHjdQSdyLHPa9ikxN8J8sRP9j9HpHKA0cDeTHaOcxCQe3XKlfiB/oRcP2LzVtKUsmQfYCmC+Ycv8fW9XZ4Kzz14RFejSmDUZfLpMSEBlccoYiLnpAnr6Z1OCNxiG6GzYOlgrNR7WhXSTC5tNPdbkOcwP28AVXv4h/3k7CZYuHiA7ahcY2QLeUPZfgtAgJU7OUQ36enAIDv3hDkaz7sj1K/ow4rFiZiHX+4ZatezwYYHhfLvtI4Pm9ArJUe/LQLFGPbJHcb+0NmglfHFWlTwJ8HGST0CBd+Xobqyh2JPc7gMY4yDG9SOFNu1JKf+DgHPnoMdhbLYvv/BR+GPhyJR2T6Mm3xtoo+7TDsqXgQYtTw43bz/tSX9LFHq3QSOUgI/gZcl5IQXudtcU5m2pIdIsEKDThlzhVySm4hFR1Ma0FDG7gSAKOyPNtAAGFm+iVFD388adfNsbhpzZkoEgaAu7EgGj9N1zwt7UKCQ4IaEq57+dcIZlXKnxQmzCbk37gXJ5wVIQ21lUJSbHStEXzxc9/YSsRTnLN7HyYla+p/ROvL6HNCO7bczhSlebpC4l3PpTulYgvdwaoxWCA6gx252me2vgdmcEwWX1mIBniArWvqlyoN6244l0B4qn5MRaEPGcZtxbWpilEX6RTZ18idaBuY/Oo+kApTkeQ7zXV2VHuv5U4Rei9Z0H9TP+dr1kvRStfawdluUkPZ7mBrG7qYWfejYockzFvQv7Xj4pMztlmnN8FbFKWby4A7Hd97SWVyGUe+w9NNcSXVjzulp7iIAyZnL7YfwmVG9rQfyOjMHxvBC9T20kHlqjX6if/ux1iK9LfB8853Gmby0pNDQtmxO80o0oU9QM7nlJ+obxt5MqA08JRP7L+CWFoKhfyFKfmJMB3iqIA3OxMpvETReH+Cv9ecJldEVxgou5pqHex0ah9aM1OPOPdkbvV4lxPAjyAXP6vwewS0gJIgtGw5vyp13gNC5j6RT3hU4FZP9+a6FwqV+UMDGRRn/slzaUC/UkRlVyWBIEvyuAlIClOBeg9o4yE7zSBtlXI897Bh5gDCAIjv3rnpqQSoUkJyKqB6pHJeLHlW5JOCfph09hex6HqZsR6mrddSPFbDVsruqLwOJ/7le7NS46MUrvowko6noKgLFwY5Ge6q7IiqWPuQy8iIzps39el6dwiD2trKiMipHMcpvfrh/PA6NCMfmE6oRa5qym1An3crFMhB4GJsjJiO/tAADUewPdB6DcLsMRPC/iEN0TJf6j9hxejP1PGVIavqQNHeKpqASPxDGy3e3o96d5VAGHjhTqRZPO+FC7A1W8d/d7ymhO96FYvfJRdFdylNx/TherHxdOQhLaI88hsBSZL0NTm1R18Rkt7Cu/9JHe2vmDktQlQZg/Y6+9/6QEpYkQkCCmd7b74F+uMdBCpU6VY+KB9EzkcxSre7O6OpOl2IcwXsqpi8YanHfb4P49UB7qlTGVNPJ/shO/depWq03FNN14C+PheaGb0a1uIIKLUXnbu0ixsr1vOw9oaZ43tklp10P3fP1J0BCuiIgYSVZ8OPfCw/QrNC+Nl4N755jrutQH7mwy1Y8wM0gQHyet1mXdiIgRSWTATznSNukeZhdItqjY2QypitzOIYmS3Ae1sNQjA1lcmewBpaBxF6EgELzTtAyNawV/iHjykdsvFG8pkXlJ8RrrSmilmEcs9MZYKoxrwLDoFhv+t2lQ64V0m9JGE42OZwkNvcolWv/wajY28vZkABJ5exp4RJ44fX4+hiOowJ8O84otWHhamjE1fGA1u8r+tFjmD6o43fuQepWy3CEsuKRRtOWCx94JgKJxpLnqHYp9IEuYf9ZfhJ7Fi6pbd1RbXWnBHkTwrWIt82rLBHEuvz3bYEHV3zdA0+e7jQe5v3vFcoz4Jm41KtWyNMRCxqeSicD7xMoJDkKStkWWiHKVJhK3us/jtXHMtgvCpXj5TkwF3drJdVuEJnuC8WrIAxBHclqUVNEecmSUNEaJQwBgrpX+Tw+LFBT33OZ1GjJPWRbWL/EhX6bkt/1ArqUh+nCuPJg8R3i63uzz8mlbnPskxAaPQP7mDIsd2VxzBXNrwSJ1o3lzCNMUp5hqgW1gsfKWJgRyHCwZEglthS8O6NKw5LrFtAwg9DwlgXW7j+YJ2flOy6cDYNtQI66IZZuP47Woj7BKxLx9uJYt2QD38CFNjYHf03AnrPKVGenpc+jKN6w88/Xb2PiB4YenMSkjCQxDVgRovB6ptIOisW+d1Sgx6Y4wt5UPfX0ih/JCxBzlQGv3Rn9lQaFZUUbnt4gOPH5jovdepK+lcPIiFq483syTW61Bd9f7fStZBGc64PNPm+jp6kD28C8LAwyGUjWbveWi2LKgF4XQudkizxAx4lrWJfyUeVfVoXCrVONaOJmy/Lh50AnvGJa+bsdZjXkoTWPwXfDXqPYnbRLr4Xky4BvbF1/OLmRFcXhyUsHlEOmLVYbW293N4M7da1XtoGmdlz/1UqE50x5II5EHQFMw4VhCKER3EHBgz8SLcBKHjlhfx8BtnOOz7jFJPzcm0FY7WICiv54FtkfpOXZSPFoPjLInyE86UjtLLwgAG4YJci5G+h+ARYsfg4b8ioTXIaxrj7t2XpR28CgQN8pkp0jko+dxHO3eICaa1QMhY3+geXDCGPneahBFcWT3fTZmz6P0b6KKTj8dc+FWNmWYPMGXKlAEHYjr3T8QezIDGgh4unlGkEg6A2ATYMQX/Nlsi8FmganQwZtph1hJ3HW0XRvRxKrgppG2NvygC7DtgwXAcBpay6zB915nZP2IqpmE3pCotzVPP8xqriZnmrWMf4cWocbbkQwPj1r2unNUFYCqek98SO/aQhdswzWijzJaE7b+qPes5E3C8Yp62t9dq6C52zmiSuYND1haAV89ewGZtROBAf2zjj9IidPOCdFYO//uKLSUTjsCiItRzu7niMezpAO1p3CBashl5gluQ6C3KTtiucQi4KIUD23NNVYWmwNuBiR0t9Fl0/7FCYJoPgJKpqz31vXB36sUN8Ni0RLbPfG++GMSzQdsQJqWbqZ4hupPkH6m6Vni1JhkcjeC0FiJpXhxgA2ccz69b+kW4KFU5W0thxdMrnddRHU0iZFIkzZ0NGGAQvDZDfv81twrgnBWYd3X1itLDHUmbw6qHguN63DEBdrlequbUj/v27Pu6MkRXxvUqMO+OVxRgN5s3bdCiLAClvujLOh0o8QAmwulWkw3e/0K3cbyiCvfHAXEmm/30Geh4RyN6z+2r1KZJ2E+Hmk9xOSoreTzlY78kFdflBuVVdTCSJL1Mdok9QpuWcsrhMcKeAcA4dbxHM8IDyIa/YZ5a/vXyqyRayDqg3cCI1RL2oWvJ1jE7sm3E7FLj8Gxw6tAFus+fXnaGQR4GgIuespg+5kOcNk0zQvmX8L6h3wSOQIZCm8ec9aGsnpcp6NKycNLYJ0lOxrtm9MPJu5sDlgu3SpHTD/VdNHMnXbTkx/wVbC97AABhYchCmFuFlpU+M7fWdxZKFftVP8x7w1/G8Yp4G0QQbAX3PMec5SEe/UQP+kvk3CZRqfhQEd65X+i4CHHmjT3Pnnt3BfveueomdFQRl/39//4gtytzb/tmcAEGdVIrq8nzZajdPjrVsyjYYSX4lgvO1pBlSkVUckzmAR1bVPQIxATgPnOttKuoo9i2qXFoPu2qF1x1LLGC//e8XeTVnbO3kkOnRbSTILOi4S8GpeHj5moPUKvJZNq+qku4H3d5IqPSm8LlskAP4WpLliVflgW17Ebm7HfoPOPDtOAAVRIX5lZE2cN5rwbS2fQiWzxm5FDDbC486FkEsBH8KnGXgLu4xkLo2ZNshlIXZQvmiKe8myKFSUxdXIGITPGpnu3DU2snJozB2RHB8mwFgHmGEkZcfi0YPelWur+jysN/zzarCFF4tlYPFGKFsk1Crh5zlKtu99G2XC0giACjxvca14koSjittOON9Ss+tY5WMtzINGsGw3V9lwIoxJJNOJtbJOl6qWJPbdZixA2vsTDnDXO9+B4i74Yrfbwyh/a9tXjTIzCAap7IOlettscPy51ppP9C0z0ifEwBQ7Y0rvo0/BfuqC76WqDitsPy2NJ6C/rsPGBN8KmerK6rGhgbgbU2YQ5VtuUwWf4ZkU5VMLY2Kv6MRFKxkyUMzPX/+CSS7ogbzbQMybs1morwLrj+tgxN6QtXIs44bqs1hw2hBfdcHC9m+xQdVt2ZV/jYi3kuMHVb2XSx1yLM83EYRO5aGdIs/YqQKsEXbaxLYgJH5ObVXIXXHyMd8ZdDj5s3PepmgSKw7DYYlZsdp5eI9LdlN0x1CvU34Fwx/1H21gI5tkQFPeiCSnPHdUGlaH/YJ4w8MPMgAs1o/T8vOGyFtLR6t3nnPEJCdlPAu3MJ+fN2M4YvHsSia31+nxnrLRg0GI46M1zebFSyelC1YUa5zQv3cf6jR/zCsoGModlt7HFE4rfV+ATxjQ9hWr9+/50R/J0F+X5pXLx+OKUlnUgvWpxx/zDXU+iiUGPZRLF8HKgZCzWEI7Q/8HPAx6xC6L0rHpS0RAqPLKRGf3WfDmh3+AJU3bQL1j0/l/no5o3hwL/Y50JrnIfiwvR8ete/xmSVKPihu2yxRnuGUT9mWM5RLtzty+mg2HyR7fR8EAYzCn4vXoFAz5xGE4pmh8HLhOY0WP7rgR/GeV95DbjfD5URHNJZaouVCxJ5HQHF2yIGC8UxfXBW+GokcAWJAJKlkbsO7iYbNeiVrTJwIXpuB5pQhLT0q4qwWPQfKzSaIglNKG2YK+MAeV7a07hL+35e0HyCcqL6KoIHLZYvSZfQMzEXOhz9cAKt64yHpJFNyevWBIkYcjttETTB7LW7j4YBjnvB+pIKU6O/+cuPgQPAdBYL3+8YrfwB68M6gjxS5+TfOF0IgoQf8dzZF0LAGCDTfTvN6ggMLuQgU45WTWCHga5lrwMsKlcBVW+an9LLnJDODq1CzIOLimO6S80uvSHpJr1hHmcgJki9d/z7dmYwe/M73/xRecvDQEtCnRiMPTgZnzJaOMAecBRv5K6pVwQT30uqm8nP6LYxaeRJOBjitz2iYaPZlVNAWOeQ1nM6tSUNa4OLWkzCDNTDWqm17u8PlHB4dzw0HbbX3mc6MzdlwKwAodtRshBYsVhRhDi9BW2xLiENpsVkyfkLNT6JLL4cBSc6y+i3hJi5WCExFzv6t4IzJMgue+dzjM6lHoLBzeIS4XUAkxmHjDpXSPcHHw/rYfAS9wPG0enXLY0lLbDKE2e8sUoT0oE3EcdbxwWPRmauGB0lU70tr4pPBXGqlW036EFMZWCNZI1V4geVJMyIN+Vr3DpadfbB3uQE85FgVGa0CyZr+a+cmuNY8h54j60BPCBpluNP7jtx1PY4pvSNkKGgEVJs3+Qh9QObBn/0h1+FHOwYqd8+KU6dKOvOcRpl+wqKgtJFJWAWMLfj9Ekxb2Glz8X8lTa+QzT4aZv9Btl3hO4MEjQiYSSHR15Z+CdJKLIa/Bgh90voBHxDDEdrF4l0nzElYGvHiiP7GRyGDNSkkp3xcCBNWgMtZdnrYmvxJ8bHXhAxNmq0HVIx7H+W/mWdqueO91bXnIA4xc45jlQfYo3dpZv048WwFq5VEDXxsBwW4K0yM59vnuZPjIIp6wRplIkAl6Aunu0UDfqHKuFwl03nIp4+1BiUe/j7HbxD105dFU9o+cy/1A81y/Drm/AHyQhDuV7APgk2ipIYps7f774Zjo7E6DjGyY8smg9k4vhVbqxAOiF8l84wqDNxRXM285KiYSgwmJucxK3Mhjs5rXk9yI2HGJMdz2Fy+FgeWjQFCBpq1gwScI5BI/V1WZVWUJBk4NoiDUF8OlHynXOn+8zZEJP76eRcEQtzAIapVPaylz4Iuq8q+oP05RG1syhI6tdQoxmNcgSQ/4HVLktG5B1kdMi2rNyS8SOTiC5WBvnil/sNnVNsB07xdSxcOLJlKFB2E0Ezv3VKhoVYzwruAjFiiRbomCeJFkJRBpeIIcQZsct5+NzNM6hLZc4/8wC1BDKfk1bRQDH+27PoLJvUWPM/pwiW6/iEpbjjzcdc6dwMueKgkr2GEQbamJJsjHUNfTs/Wn2KYVDartGZqQOI75oLPLPu+K8BsfAXCs0vOvIiAAR9k3aSjJIVeCpeCBda+MEVpNmwbuAitoglJqQosnSZ5FYNTPlEMyll4nfILmwDRm0SqjjaAV9GiR0vBDHOUfRj/z8bv4GYiLKz3L6+hIay+Cn4kUXVKvThCiiLaUGiVN6pCeWw1r05RIzp6wyYyo8gyPBxfZM5pLZP/i3hbliLeNRXhLM/bDNdr9N3uYr3XdxttRcn8aTmKqZIzgJcZs35vmIaSeqxJMrlsGS+JSq4Q06X1li2AN/3nOLmDoS859x+QtVc3+6RQRw0qd8uZ2W1+FiWa/DFWuxofRAS3DokbnMJUemxhE6uaPLfzk1g1ofVpfnc9zlRJcYxgLyPfzUp1pWZMaKoMHWYECM7fGGrJd5OxMpTG26vjJmkcvxERZ0GM/8xqp2X31N302CmviQmBD2Z7qzFw01ISw5dLVJ5d/FIJfKehzgvCBRYB/gebctqwAqb7bicJy8OPpgxO6ZW2WijftoHj3dvGhIpqwj2Dr1ps0AMiq7eKKZAyauSI6WG1JRmQkF+hP/1OX/BLmPf6fUnjbS6tpWZThEs2QeIiWqw0MwRQojoJ6oDRbHuqpkuutdKXZaLheK/aSaxykd3XRw4KvdrnXetlQyBwrNCbmokiaKT7S8AzQsc40cwcXuK9t0mA9kbFu8iKIf3+/VA7KWybZxlkB7haeTHBY0NcwXGg0/1quTVwBhklF17WrJ87TUgaAUqBYlEdVzItvKbY3//+oPguTRYSYU+AA06tTM8HMzz3nejVZNG6T8rsrs8DKmu/c++dDoo0OOsOu555adgrDAUy8v/9QYWitDASTJmYrRYk6NnNjl6CglwhuQHfknM6e2V/RZiyImWCsfmgcgQ7ECgTdFWhDV3uv/ZjdcbBLSDVwrwYVepHGGtr2+YDsKNDpBEOmbkeSCt+cQ9w8C8rVbegFe5axKJDaG65j23OO4Q1OD1dztYfnhUknBm7NlOUsUh6cAAAA==", Zr = "data:image/webp;base64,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", Qr = "data:image/webp;base64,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", $r = "IDEA POCKET", ei = "https://ideapocket.com", ti = ei + "/search/list?countup=0&keyword=IPZZ690", ni = H("catalog:libraryAssistant.demoDebutTag");
function ri(e, t, n, r, i) {
	return {
		code: e,
		title: t,
		performers: [n],
		release_date: r,
		studio: $r,
		demoCover: i,
		demoSource: ei + "/works/detail/" + e.replace("-", ""),
		tags: ["FIRST IMPRESSION", ni]
	};
}
var ii = {
	"IPZZ-690": ri("IPZZ-690", "FIRST IMPRESSION 184 178cm脚長色白の本物海外モデルボディ 世界で活躍した北欧ハーフ美女 天音ミシェル 来日AVデビュー！！", "天音ミシェル", "2025-08-12", Zr),
	"IPZZ-893": ri("IPZZ-893", "FIRST IMPRESSION 193 天性の愛らしさと洗練された気品 元芸能人お姉さん AV DEBUT", "白石るな", "2026-07-14", Qr),
	"IDPC-032": ri("IDPC-032", "FIRST IMPRESSION 197 ライヴとグラビアに青春を捧げてきた正統派アイドル 元芸能人が大大大緊張、決意のAV出演ソロデビュー", "橘春花", "2026-11-10", Xr)
}, ai = "北欧ノルウェー生まれ・178㎝脚長色白の本物海外モデルが衝撃の来日AVデビュー！", oi = [{
	work: ii["IPZZ-893"],
	unwatched: !0,
	marked: !1,
	translated: ["en"]
}, {
	work: ii["IPZZ-690"],
	unwatched: !1,
	marked: !0,
	translated: ["zh-CN"]
}], si = (e) => e.name.trim() || G("help.assistant");
function ci({ profile: e, children: t, text: n, conversation: r = !1, pending: i = !1 }) {
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		role: "group",
		"aria-label": si(e),
		"data-ai-reply-group": "",
		"data-ai-chat-response": r || void 0,
		className: V("flex min-w-0 flex-col", r ? "w-fit items-start gap-1" : "gap-2"),
		children: [t, i ? null : /* @__PURE__ */ (0, W.jsx)(li, {
			profile: e,
			text: n?.trim() ? n : void 0
		})]
	});
}
function li({ profile: e, text: t }) {
	let [n, r] = (0, U.useState)(), i = async () => {
		t && r(await ht(t) ? "replyCopied" : "copyFailed");
	};
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-response-identity": "",
		className: "flex min-h-7 w-full min-w-0 items-center gap-1.5 ps-2 pe-1 text-caption-1-medium text-text-secondary",
		children: [
			/* @__PURE__ */ (0, W.jsx)("span", {
				"data-ai-help-avatar": "",
				className: "inline-flex size-5 shrink-0 items-center justify-center",
				children: An(e) ? /* @__PURE__ */ (0, W.jsx)("span", {
					className: "flex [&>svg]:size-4 [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-2",
					children: /* @__PURE__ */ (0, W.jsx)(F, { name: "bot-orb" })
				}) : /* @__PURE__ */ (0, W.jsx)(Un, { look: e })
			}),
			/* @__PURE__ */ (0, W.jsx)("span", {
				className: "truncate",
				"data-copy-key": e.name.trim() ? void 0 : "catalog.libraryAssistant.help.assistant",
				children: si(e)
			}),
			e.tag.trim() ? /* @__PURE__ */ (0, W.jsx)("span", {
				className: "truncate rounded-md bg-background-primary-default px-1.5 py-0.5",
				children: e.tag.trim()
			}) : null,
			/* @__PURE__ */ (0, W.jsx)(h, { children: /* @__PURE__ */ (0, W.jsx)("span", {
				role: "status",
				children: n ? G("profile." + n) : ""
			}) }),
			t ? /* @__PURE__ */ (0, W.jsx)(E, {
				type: "button",
				size: "xs",
				variant: "secondary",
				iconOnly: !0,
				"data-ai-copy-reply": "",
				className: "ms-auto shrink-0",
				leadingIcon: n === "replyCopied" ? Yt : T,
				"aria-label": G("profile.copyReply"),
				title: G("profile." + (n ?? "copyReply")),
				onBlur: () => r(void 0),
				onClick: () => void i()
			}) : null
		]
	});
}
// src/react/search/assistant-progress.tsx
var ui = {
	interpret: "wave",
	fixedTask: "wave",
	help: "spin",
	library: "spin",
	external: "infinity"
};
function di({ steps: e, demo: t = !1 }) {
	let n = Jr(), [r, i] = (0, U.useState)();
	if (!e.some((e) => e.state !== "waiting")) return null;
	let a = e.some((e) => e.state === "running"), o = e.filter((e) => e.state === "done").length, s = e.filter((e) => e.state === "waiting" || e.state === "running").length;
	return /* @__PURE__ */ (0, W.jsx)("div", {
		"data-ai-search-trace": "",
		className: ft({
			variant: "outlined",
			radius: "default",
			padding: "none",
			className: "w-full max-w-md px-3 py-2.5"
		}),
		children: /* @__PURE__ */ (0, W.jsx)(ie, {
			isOpen: r ?? a,
			onOpenChange: i,
			summary: /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)("span", {
				className: "min-w-0 flex-1",
				"data-copy-key": "catalog.libraryAssistant.process",
				children: G("process")
			}), /* @__PURE__ */ (0, W.jsx)("span", {
				className: "shrink-0 rounded-full bg-background-secondary-default px-2 text-caption-1-medium tabular-nums",
				children: a ? H("catalog:libraryAssistant.stepsRemaining", { count: s }) : H("catalog:libraryAssistant.stepsCompleted", {
					count: o,
					total: e.length
				})
			})] }),
			children: /* @__PURE__ */ (0, W.jsx)("ol", {
				className: "min-w-0",
				"aria-label": G("process"),
				children: e.map(({ key: r, state: i }, a) => {
					let o = i === "done" ? Yt : i === "stopped" ? ue : i === "failed" ? Le : null, s = t && r === "library" ? "demoSearchLibrary" : t && r === "external" ? "checkingCache" : "steps." + r;
					return /* @__PURE__ */ (0, W.jsx)(Yr, {
						first: a === 0,
						last: a === e.length - 1,
						reduce: n,
						children: /* @__PURE__ */ (0, W.jsx)("div", {
							"data-search-step": r,
							"data-search-state": i,
							className: V("flex min-h-8 min-w-0 items-center gap-2 rounded-full px-2 py-1", i === "running" && "bg-background-secondary-default"),
							children: i === "running" ? /* @__PURE__ */ (0, W.jsx)("div", {
								className: "min-w-0",
								"data-ai-search-thinking": ui[r],
								"data-copy-key": "catalog.libraryAssistant." + s,
								children: /* @__PURE__ */ (0, W.jsx)(Nr, {
									variant: ui[r],
									label: G(s)
								})
							}) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
								o ? /* @__PURE__ */ (0, W.jsx)(o, {
									className: V("size-4 shrink-0", i === "done" ? "text-notification-success-foreground" : i === "failed" ? "text-text-error-primary" : "text-text-secondary"),
									"aria-hidden": !0
								}) : /* @__PURE__ */ (0, W.jsx)("span", {
									"aria-hidden": !0,
									className: "mx-0.5 size-3 shrink-0 rounded-full border border-dashed border-border-button-default"
								}),
								/* @__PURE__ */ (0, W.jsx)("span", {
									className: "min-w-0 flex-1 text-body-2-regular text-text-primary",
									"data-copy-key": "catalog.libraryAssistant." + s,
									children: G(s)
								}),
								/* @__PURE__ */ (0, W.jsx)("span", {
									className: "shrink-0 text-caption-1-regular text-text-secondary",
									children: G("stepStates." + i)
								})
							] })
						})
					}, r);
				})
			})
		})
	});
}
var fi = {
	combined: {
		matches: () => !0,
		external: !0
	},
	unwatched: {
		matches: (e) => e.unwatched,
		external: !1
	},
	marked: {
		matches: (e) => e.marked,
		external: !1
	},
	translation: {
		matches: (e) => !e.translated.includes(kt),
		external: !1
	}
};
function pi({ choose: e, children: t }) {
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		role: "group",
		"aria-label": G("demoCases"),
		className: "flex w-full flex-wrap justify-center gap-2",
		children: [Object.keys(fi).map((t) => {
			let n = "demos." + t + ".prompt";
			return /* @__PURE__ */ (0, W.jsx)(E, {
				size: "small",
				variant: "secondary",
				"data-copy-interact": "",
				"data-ai-button": "example",
				className: "min-w-0 max-w-full text-left [&>span]:min-w-0 [&>span]:shrink",
				onClick: (n) => {
					n.altKey || e(t);
				},
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					className: "whitespace-normal wrap-anywhere",
					"data-copy-key": "catalog.libraryAssistant." + n,
					children: G(n)
				})
			}, t);
		}), t]
	});
}
function mi(e, t, n) {
	let r = ["interpret", "library"];
	fi[e].external && r.push("external");
	let i = t === "done" ? r.length : r.indexOf(t);
	return r.map((e, t) => ({
		key: e,
		state: t < i ? "done" : t > i ? "waiting" : n ? "stopped" : "running"
	}));
}
function hi(e) {
	let [t, n] = (0, U.useState)("interpret"), [r, i] = (0, U.useState)(!1), [a, o] = (0, U.useState)(0);
	(0, U.useEffect)(() => {
		if (!e || t === "done" || r) return;
		let i = t === "interpret" ? "library" : t === "library" && fi[e].external ? "external" : "done", a = window.setTimeout(() => n(i), {
			interpret: 2300,
			library: 2100,
			external: 2650
		}[t]);
		return () => window.clearTimeout(a);
	}, [
		e,
		t,
		a,
		r
	]);
	let s = {};
	if (e && (t === "external" || t === "done")) {
		let n = oi.filter(fi[e].matches).map((e) => e.work);
		e === "translation" && n.sort((e, t) => t.release_date.localeCompare(e.release_date)), s.library = { items: n }, t === "done" && fi[e].external && (s.external = { items: [ii["IDPC-032"]] });
	}
	return {
		phase: t,
		results: s,
		run: a,
		stopped: r,
		stop: () => i(!0),
		restart: () => {
			n("interpret"), i(!1), o((e) => e + 1);
		}
	};
}
function gi({ id: e, simulation: t, profile: n }) {
	let { phase: r, results: i } = t, a = "demos." + e + ".prompt";
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
		/* @__PURE__ */ (0, W.jsx)("p", {
			className: V(tr, "ml-auto"),
			"data-ai-chat-question": "",
			"data-copy-key": "catalog.libraryAssistant." + a,
			"data-ai-search-reveal": "",
			children: G(a)
		}),
		/* @__PURE__ */ (0, W.jsx)("p", {
			className: "text-caption-1-regular text-text-secondary",
			"data-copy-key": "catalog.libraryAssistant.demoCatalogueStatus",
			children: G("demoCatalogueStatus")
		}),
		/* @__PURE__ */ (0, W.jsx)(di, {
			steps: mi(e, r, t.stopped),
			demo: !0
		}),
		i.library || i.external ? /* @__PURE__ */ (0, W.jsx)(ci, {
			profile: n,
			children: /* @__PURE__ */ (0, W.jsxs)("div", {
				"data-ai-search-results": "",
				className: "flex flex-col gap-4",
				children: [i.library ? /* @__PURE__ */ (0, W.jsx)(Qn, {
					result: i.library,
					source: "library",
					localOnly: !0,
					title: G("demoCollection")
				}) : null, i.external ? /* @__PURE__ */ (0, W.jsx)(Qn, {
					result: i.external,
					source: "external",
					localOnly: !0
				}) : null]
			})
		}) : null
	] });
}
// node_modules/comma-separated-tokens/index.js
function _i(e, t) {
	let n = t || {};
	return (e[e.length - 1] === "" ? [...e, ""] : e).join((n.padRight ? " " : "") + "," + (n.padLeft === !1 ? "" : " ")).trim();
}
// node_modules/estree-util-is-identifier-name/lib/index.js
var vi = /^[$_\p{ID_Start}][$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, yi = /^[$_\p{ID_Start}][-$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, bi = {};
function xi(e, t) {
	return ((t || bi).jsx ? yi : vi).test(e);
}
// node_modules/hast-util-whitespace/lib/index.js
var Si = /[ \t\n\f\r]/g;
function Ci(e) {
	return typeof e == "object" ? e.type === "text" && wi(e.value) : wi(e);
}
function wi(e) {
	return e.replace(Si, "") === "";
}
// node_modules/property-information/lib/util/schema.js
var Ti = class {
	constructor(e, t, n) {
		this.normal = t, this.property = e, n && (this.space = n);
	}
};
Ti.prototype.normal = {}, Ti.prototype.property = {}, Ti.prototype.space = void 0;
// node_modules/property-information/lib/util/merge.js
function Ei(e, t) {
	let n = {}, r = {};
	for (let t of e) Object.assign(n, t.property), Object.assign(r, t.normal);
	return new Ti(n, r, t);
}
// node_modules/property-information/lib/normalize.js
function Di(e) {
	return e.toLowerCase();
}
// node_modules/property-information/lib/util/info.js
var Oi = class {
	constructor(e, t) {
		this.attribute = t, this.property = e;
	}
};
Oi.prototype.attribute = "", Oi.prototype.booleanish = !1, Oi.prototype.boolean = !1, Oi.prototype.commaOrSpaceSeparated = !1, Oi.prototype.commaSeparated = !1, Oi.prototype.defined = !1, Oi.prototype.mustUseProperty = !1, Oi.prototype.number = !1, Oi.prototype.overloadedBoolean = !1, Oi.prototype.property = "", Oi.prototype.spaceSeparated = !1, Oi.prototype.space = void 0;
// node_modules/property-information/lib/util/types.js
var ki = /* @__PURE__ */ Ze({
	boolean: () => K,
	booleanish: () => q,
	commaOrSpaceSeparated: () => Ni,
	commaSeparated: () => Mi,
	number: () => J,
	overloadedBoolean: () => ji,
	spaceSeparated: () => Y
}), Ai = 0, K = Pi(), q = Pi(), ji = Pi(), J = Pi(), Y = Pi(), Mi = Pi(), Ni = Pi();
function Pi() {
	return 2 ** ++Ai;
}
// node_modules/property-information/lib/util/defined-info.js
var Fi = Object.keys(ki), Ii = class extends Oi {
	constructor(e, t, n, r) {
		let i = -1;
		if (super(e, t), Li(this, "space", r), typeof n == "number") for (; ++i < Fi.length;) {
			let e = Fi[i];
			Li(this, Fi[i], (n & ki[e]) === ki[e]);
		}
	}
};
Ii.prototype.defined = !0;
function Li(e, t, n) {
	n && (e[t] = n);
}
// node_modules/property-information/lib/util/create.js
function Ri(e) {
	let t = {}, n = {};
	for (let [r, i] of Object.entries(e.properties)) {
		let a = new Ii(r, e.transform(e.attributes || {}, r), i, e.space);
		e.mustUseProperty && e.mustUseProperty.includes(r) && (a.mustUseProperty = !0), t[r] = a, n[Di(r)] = r, n[Di(a.attribute)] = r;
	}
	return new Ti(t, n, e.space);
}
// node_modules/property-information/lib/aria.js
var zi = Ri({
	properties: {
		ariaActiveDescendant: null,
		ariaAtomic: q,
		ariaAutoComplete: null,
		ariaBusy: q,
		ariaChecked: q,
		ariaColCount: J,
		ariaColIndex: J,
		ariaColSpan: J,
		ariaControls: Y,
		ariaCurrent: null,
		ariaDescribedBy: Y,
		ariaDetails: null,
		ariaDisabled: q,
		ariaDropEffect: Y,
		ariaErrorMessage: null,
		ariaExpanded: q,
		ariaFlowTo: Y,
		ariaGrabbed: q,
		ariaHasPopup: null,
		ariaHidden: q,
		ariaInvalid: null,
		ariaKeyShortcuts: null,
		ariaLabel: null,
		ariaLabelledBy: Y,
		ariaLevel: J,
		ariaLive: null,
		ariaModal: q,
		ariaMultiLine: q,
		ariaMultiSelectable: q,
		ariaOrientation: null,
		ariaOwns: Y,
		ariaPlaceholder: null,
		ariaPosInSet: J,
		ariaPressed: q,
		ariaReadOnly: q,
		ariaRelevant: null,
		ariaRequired: q,
		ariaRoleDescription: Y,
		ariaRowCount: J,
		ariaRowIndex: J,
		ariaRowSpan: J,
		ariaSelected: q,
		ariaSetSize: J,
		ariaSort: null,
		ariaValueMax: J,
		ariaValueMin: J,
		ariaValueNow: J,
		ariaValueText: null,
		role: null
	},
	transform(e, t) {
		return t === "role" ? t : "aria-" + t.slice(4).toLowerCase();
	}
});
// node_modules/property-information/lib/util/case-sensitive-transform.js
function Bi(e, t) {
	return t in e ? e[t] : t;
}
// node_modules/property-information/lib/util/case-insensitive-transform.js
function Vi(e, t) {
	return Bi(e, t.toLowerCase());
}
// node_modules/property-information/lib/html.js
var Hi = Ri({
	attributes: {
		acceptcharset: "accept-charset",
		classname: "class",
		htmlfor: "for",
		httpequiv: "http-equiv"
	},
	mustUseProperty: [
		"checked",
		"multiple",
		"muted",
		"selected"
	],
	properties: {
		abbr: null,
		accept: Mi,
		acceptCharset: Y,
		accessKey: Y,
		action: null,
		allow: null,
		allowFullScreen: K,
		allowPaymentRequest: K,
		allowUserMedia: K,
		alpha: K,
		alt: null,
		as: null,
		async: K,
		autoCapitalize: null,
		autoComplete: Y,
		autoFocus: K,
		autoPlay: K,
		blocking: Y,
		capture: null,
		charSet: null,
		checked: K,
		cite: null,
		className: Y,
		closedBy: null,
		colorSpace: null,
		cols: J,
		colSpan: J,
		command: null,
		commandFor: null,
		content: null,
		contentEditable: q,
		controls: K,
		controlsList: Y,
		coords: J | Mi,
		crossOrigin: null,
		data: null,
		dateTime: null,
		decoding: null,
		default: K,
		defer: K,
		dir: null,
		dirName: null,
		disabled: K,
		download: ji,
		draggable: q,
		encType: null,
		enterKeyHint: null,
		fetchPriority: null,
		form: null,
		formAction: null,
		formEncType: null,
		formMethod: null,
		formNoValidate: K,
		formTarget: null,
		headers: Y,
		height: J,
		hidden: ji,
		high: J,
		href: null,
		hrefLang: null,
		htmlFor: Y,
		httpEquiv: Y,
		id: null,
		imageSizes: null,
		imageSrcSet: null,
		inert: K,
		inputMode: null,
		integrity: null,
		is: null,
		isMap: K,
		itemId: null,
		itemProp: Y,
		itemRef: Y,
		itemScope: K,
		itemType: Y,
		kind: null,
		label: null,
		lang: null,
		language: null,
		list: null,
		loading: null,
		loop: K,
		low: J,
		manifest: null,
		max: null,
		maxLength: J,
		media: null,
		method: null,
		min: null,
		minLength: J,
		multiple: K,
		muted: K,
		name: null,
		nonce: null,
		noModule: K,
		noValidate: K,
		onAbort: null,
		onAfterPrint: null,
		onAuxClick: null,
		onBeforeMatch: null,
		onBeforePrint: null,
		onBeforeToggle: null,
		onBeforeUnload: null,
		onBlur: null,
		onCancel: null,
		onCanPlay: null,
		onCanPlayThrough: null,
		onChange: null,
		onClick: null,
		onClose: null,
		onContextLost: null,
		onContextMenu: null,
		onContextRestored: null,
		onCopy: null,
		onCueChange: null,
		onCut: null,
		onDblClick: null,
		onDrag: null,
		onDragEnd: null,
		onDragEnter: null,
		onDragExit: null,
		onDragLeave: null,
		onDragOver: null,
		onDragStart: null,
		onDrop: null,
		onDurationChange: null,
		onEmptied: null,
		onEnded: null,
		onError: null,
		onFocus: null,
		onFormData: null,
		onHashChange: null,
		onInput: null,
		onInvalid: null,
		onKeyDown: null,
		onKeyPress: null,
		onKeyUp: null,
		onLanguageChange: null,
		onLoad: null,
		onLoadedData: null,
		onLoadedMetadata: null,
		onLoadEnd: null,
		onLoadStart: null,
		onMessage: null,
		onMessageError: null,
		onMouseDown: null,
		onMouseEnter: null,
		onMouseLeave: null,
		onMouseMove: null,
		onMouseOut: null,
		onMouseOver: null,
		onMouseUp: null,
		onOffline: null,
		onOnline: null,
		onPageHide: null,
		onPageShow: null,
		onPaste: null,
		onPause: null,
		onPlay: null,
		onPlaying: null,
		onPopState: null,
		onProgress: null,
		onRateChange: null,
		onRejectionHandled: null,
		onReset: null,
		onResize: null,
		onScroll: null,
		onScrollEnd: null,
		onSecurityPolicyViolation: null,
		onSeeked: null,
		onSeeking: null,
		onSelect: null,
		onSlotChange: null,
		onStalled: null,
		onStorage: null,
		onSubmit: null,
		onSuspend: null,
		onTimeUpdate: null,
		onToggle: null,
		onUnhandledRejection: null,
		onUnload: null,
		onVolumeChange: null,
		onWaiting: null,
		onWheel: null,
		open: K,
		optimum: J,
		pattern: null,
		ping: Y,
		placeholder: null,
		playsInline: K,
		popover: null,
		popoverTarget: null,
		popoverTargetAction: null,
		poster: null,
		preload: null,
		readOnly: K,
		referrerPolicy: null,
		rel: Y,
		required: K,
		reversed: K,
		rows: J,
		rowSpan: J,
		sandbox: Y,
		scope: null,
		scoped: K,
		seamless: K,
		selected: K,
		shadowRootClonable: K,
		shadowRootCustomElementRegistry: K,
		shadowRootDelegatesFocus: K,
		shadowRootMode: null,
		shadowRootSerializable: K,
		shape: null,
		size: J,
		sizes: null,
		slot: null,
		span: J,
		spellCheck: q,
		src: null,
		srcDoc: null,
		srcLang: null,
		srcSet: null,
		start: J,
		step: null,
		style: null,
		tabIndex: J,
		target: null,
		title: null,
		translate: null,
		type: null,
		typeMustMatch: K,
		useMap: null,
		value: q,
		width: J,
		wrap: null,
		writingSuggestions: null,
		align: null,
		aLink: null,
		archive: Y,
		axis: null,
		background: null,
		bgColor: null,
		border: J,
		borderColor: null,
		bottomMargin: J,
		cellPadding: null,
		cellSpacing: null,
		char: null,
		charOff: null,
		classId: null,
		clear: null,
		code: null,
		codeBase: null,
		codeType: null,
		color: null,
		compact: K,
		declare: K,
		event: null,
		face: null,
		frame: null,
		frameBorder: null,
		hSpace: J,
		leftMargin: J,
		link: null,
		longDesc: null,
		lowSrc: null,
		marginHeight: J,
		marginWidth: J,
		noResize: K,
		noHref: K,
		noShade: K,
		noWrap: K,
		object: null,
		profile: null,
		prompt: null,
		rev: null,
		rightMargin: J,
		rules: null,
		scheme: null,
		scrolling: q,
		standby: null,
		summary: null,
		text: null,
		topMargin: J,
		valueType: null,
		version: null,
		vAlign: null,
		vLink: null,
		vSpace: J,
		allowTransparency: null,
		autoCorrect: null,
		autoSave: null,
		credentialless: K,
		disablePictureInPicture: K,
		disableRemotePlayback: K,
		exportParts: Mi,
		part: Y,
		prefix: null,
		property: null,
		results: J,
		security: null,
		unselectable: null
	},
	space: "html",
	transform: Vi
}), Ui = Ri({
	attributes: {
		accentHeight: "accent-height",
		alignmentBaseline: "alignment-baseline",
		arabicForm: "arabic-form",
		baselineShift: "baseline-shift",
		capHeight: "cap-height",
		className: "class",
		clipPath: "clip-path",
		clipRule: "clip-rule",
		colorInterpolation: "color-interpolation",
		colorInterpolationFilters: "color-interpolation-filters",
		colorProfile: "color-profile",
		colorRendering: "color-rendering",
		crossOrigin: "crossorigin",
		dataType: "datatype",
		dominantBaseline: "dominant-baseline",
		enableBackground: "enable-background",
		fillOpacity: "fill-opacity",
		fillRule: "fill-rule",
		floodColor: "flood-color",
		floodOpacity: "flood-opacity",
		fontFamily: "font-family",
		fontSize: "font-size",
		fontSizeAdjust: "font-size-adjust",
		fontStretch: "font-stretch",
		fontStyle: "font-style",
		fontVariant: "font-variant",
		fontWeight: "font-weight",
		glyphName: "glyph-name",
		glyphOrientationHorizontal: "glyph-orientation-horizontal",
		glyphOrientationVertical: "glyph-orientation-vertical",
		hrefLang: "hreflang",
		horizAdvX: "horiz-adv-x",
		horizOriginX: "horiz-origin-x",
		horizOriginY: "horiz-origin-y",
		imageRendering: "image-rendering",
		letterSpacing: "letter-spacing",
		lightingColor: "lighting-color",
		markerEnd: "marker-end",
		markerMid: "marker-mid",
		markerStart: "marker-start",
		maskType: "mask-type",
		navDown: "nav-down",
		navDownLeft: "nav-down-left",
		navDownRight: "nav-down-right",
		navLeft: "nav-left",
		navNext: "nav-next",
		navPrev: "nav-prev",
		navRight: "nav-right",
		navUp: "nav-up",
		navUpLeft: "nav-up-left",
		navUpRight: "nav-up-right",
		onAbort: "onabort",
		onActivate: "onactivate",
		onAfterPrint: "onafterprint",
		onBeforePrint: "onbeforeprint",
		onBegin: "onbegin",
		onCancel: "oncancel",
		onCanPlay: "oncanplay",
		onCanPlayThrough: "oncanplaythrough",
		onChange: "onchange",
		onClick: "onclick",
		onClose: "onclose",
		onCopy: "oncopy",
		onCueChange: "oncuechange",
		onCut: "oncut",
		onDblClick: "ondblclick",
		onDrag: "ondrag",
		onDragEnd: "ondragend",
		onDragEnter: "ondragenter",
		onDragExit: "ondragexit",
		onDragLeave: "ondragleave",
		onDragOver: "ondragover",
		onDragStart: "ondragstart",
		onDrop: "ondrop",
		onDurationChange: "ondurationchange",
		onEmptied: "onemptied",
		onEnd: "onend",
		onEnded: "onended",
		onError: "onerror",
		onFocus: "onfocus",
		onFocusIn: "onfocusin",
		onFocusOut: "onfocusout",
		onHashChange: "onhashchange",
		onInput: "oninput",
		onInvalid: "oninvalid",
		onKeyDown: "onkeydown",
		onKeyPress: "onkeypress",
		onKeyUp: "onkeyup",
		onLoad: "onload",
		onLoadedData: "onloadeddata",
		onLoadedMetadata: "onloadedmetadata",
		onLoadStart: "onloadstart",
		onMessage: "onmessage",
		onMouseDown: "onmousedown",
		onMouseEnter: "onmouseenter",
		onMouseLeave: "onmouseleave",
		onMouseMove: "onmousemove",
		onMouseOut: "onmouseout",
		onMouseOver: "onmouseover",
		onMouseUp: "onmouseup",
		onMouseWheel: "onmousewheel",
		onOffline: "onoffline",
		onOnline: "ononline",
		onPageHide: "onpagehide",
		onPageShow: "onpageshow",
		onPaste: "onpaste",
		onPause: "onpause",
		onPlay: "onplay",
		onPlaying: "onplaying",
		onPopState: "onpopstate",
		onProgress: "onprogress",
		onRateChange: "onratechange",
		onRepeat: "onrepeat",
		onReset: "onreset",
		onResize: "onresize",
		onScroll: "onscroll",
		onSeeked: "onseeked",
		onSeeking: "onseeking",
		onSelect: "onselect",
		onShow: "onshow",
		onStalled: "onstalled",
		onStorage: "onstorage",
		onSubmit: "onsubmit",
		onSuspend: "onsuspend",
		onTimeUpdate: "ontimeupdate",
		onToggle: "ontoggle",
		onUnload: "onunload",
		onVolumeChange: "onvolumechange",
		onWaiting: "onwaiting",
		onZoom: "onzoom",
		overlinePosition: "overline-position",
		overlineThickness: "overline-thickness",
		paintOrder: "paint-order",
		panose1: "panose-1",
		pointerEvents: "pointer-events",
		referrerPolicy: "referrerpolicy",
		renderingIntent: "rendering-intent",
		shapeRendering: "shape-rendering",
		stopColor: "stop-color",
		stopOpacity: "stop-opacity",
		strikethroughPosition: "strikethrough-position",
		strikethroughThickness: "strikethrough-thickness",
		strokeDashArray: "stroke-dasharray",
		strokeDashOffset: "stroke-dashoffset",
		strokeLineCap: "stroke-linecap",
		strokeLineJoin: "stroke-linejoin",
		strokeMiterLimit: "stroke-miterlimit",
		strokeOpacity: "stroke-opacity",
		strokeWidth: "stroke-width",
		tabIndex: "tabindex",
		textAnchor: "text-anchor",
		textDecoration: "text-decoration",
		textRendering: "text-rendering",
		transformOrigin: "transform-origin",
		typeOf: "typeof",
		underlinePosition: "underline-position",
		underlineThickness: "underline-thickness",
		unicodeBidi: "unicode-bidi",
		unicodeRange: "unicode-range",
		unitsPerEm: "units-per-em",
		vAlphabetic: "v-alphabetic",
		vHanging: "v-hanging",
		vIdeographic: "v-ideographic",
		vMathematical: "v-mathematical",
		vectorEffect: "vector-effect",
		vertAdvY: "vert-adv-y",
		vertOriginX: "vert-origin-x",
		vertOriginY: "vert-origin-y",
		wordSpacing: "word-spacing",
		writingMode: "writing-mode",
		xHeight: "x-height",
		playbackOrder: "playbackorder",
		timelineBegin: "timelinebegin"
	},
	properties: {
		about: Ni,
		accentHeight: J,
		accumulate: null,
		additive: null,
		alignmentBaseline: null,
		alphabetic: J,
		amplitude: J,
		arabicForm: null,
		ascent: J,
		attributeName: null,
		attributeType: null,
		azimuth: J,
		bandwidth: null,
		baselineShift: null,
		baseFrequency: null,
		baseProfile: null,
		bbox: null,
		begin: null,
		bias: J,
		by: null,
		calcMode: null,
		capHeight: J,
		className: Y,
		clip: null,
		clipPath: null,
		clipPathUnits: null,
		clipRule: null,
		color: null,
		colorInterpolation: null,
		colorInterpolationFilters: null,
		colorProfile: null,
		colorRendering: null,
		content: null,
		contentScriptType: null,
		contentStyleType: null,
		crossOrigin: null,
		cursor: null,
		cx: null,
		cy: null,
		d: null,
		dataType: null,
		defaultAction: null,
		descent: J,
		diffuseConstant: J,
		direction: null,
		display: null,
		dur: null,
		divisor: J,
		dominantBaseline: null,
		download: K,
		dx: null,
		dy: null,
		edgeMode: null,
		editable: null,
		elevation: J,
		enableBackground: null,
		end: null,
		event: null,
		exponent: J,
		externalResourcesRequired: null,
		fill: null,
		fillOpacity: J,
		fillRule: null,
		filter: null,
		filterRes: null,
		filterUnits: null,
		floodColor: null,
		floodOpacity: null,
		focusable: null,
		focusHighlight: null,
		fontFamily: null,
		fontSize: null,
		fontSizeAdjust: null,
		fontStretch: null,
		fontStyle: null,
		fontVariant: null,
		fontWeight: null,
		format: null,
		fr: null,
		from: null,
		fx: null,
		fy: null,
		g1: Mi,
		g2: Mi,
		glyphName: Mi,
		glyphOrientationHorizontal: null,
		glyphOrientationVertical: null,
		glyphRef: null,
		gradientTransform: null,
		gradientUnits: null,
		handler: null,
		hanging: J,
		hatchContentUnits: null,
		hatchUnits: null,
		height: null,
		href: null,
		hrefLang: null,
		horizAdvX: J,
		horizOriginX: J,
		horizOriginY: J,
		id: null,
		ideographic: J,
		imageRendering: null,
		initialVisibility: null,
		in: null,
		in2: null,
		intercept: J,
		k: J,
		k1: J,
		k2: J,
		k3: J,
		k4: J,
		kernelMatrix: Ni,
		kernelUnitLength: null,
		keyPoints: null,
		keySplines: null,
		keyTimes: null,
		kerning: null,
		lang: null,
		lengthAdjust: null,
		letterSpacing: null,
		lightingColor: null,
		limitingConeAngle: J,
		local: null,
		markerEnd: null,
		markerMid: null,
		markerStart: null,
		markerHeight: null,
		markerUnits: null,
		markerWidth: null,
		mask: null,
		maskContentUnits: null,
		maskType: null,
		maskUnits: null,
		mathematical: null,
		max: null,
		media: null,
		mediaCharacterEncoding: null,
		mediaContentEncodings: null,
		mediaSize: J,
		mediaTime: null,
		method: null,
		min: null,
		mode: null,
		name: null,
		navDown: null,
		navDownLeft: null,
		navDownRight: null,
		navLeft: null,
		navNext: null,
		navPrev: null,
		navRight: null,
		navUp: null,
		navUpLeft: null,
		navUpRight: null,
		numOctaves: null,
		observer: null,
		offset: null,
		onAbort: null,
		onActivate: null,
		onAfterPrint: null,
		onBeforePrint: null,
		onBegin: null,
		onCancel: null,
		onCanPlay: null,
		onCanPlayThrough: null,
		onChange: null,
		onClick: null,
		onClose: null,
		onCopy: null,
		onCueChange: null,
		onCut: null,
		onDblClick: null,
		onDrag: null,
		onDragEnd: null,
		onDragEnter: null,
		onDragExit: null,
		onDragLeave: null,
		onDragOver: null,
		onDragStart: null,
		onDrop: null,
		onDurationChange: null,
		onEmptied: null,
		onEnd: null,
		onEnded: null,
		onError: null,
		onFocus: null,
		onFocusIn: null,
		onFocusOut: null,
		onHashChange: null,
		onInput: null,
		onInvalid: null,
		onKeyDown: null,
		onKeyPress: null,
		onKeyUp: null,
		onLoad: null,
		onLoadedData: null,
		onLoadedMetadata: null,
		onLoadStart: null,
		onMessage: null,
		onMouseDown: null,
		onMouseEnter: null,
		onMouseLeave: null,
		onMouseMove: null,
		onMouseOut: null,
		onMouseOver: null,
		onMouseUp: null,
		onMouseWheel: null,
		onOffline: null,
		onOnline: null,
		onPageHide: null,
		onPageShow: null,
		onPaste: null,
		onPause: null,
		onPlay: null,
		onPlaying: null,
		onPopState: null,
		onProgress: null,
		onRateChange: null,
		onRepeat: null,
		onReset: null,
		onResize: null,
		onScroll: null,
		onSeeked: null,
		onSeeking: null,
		onSelect: null,
		onShow: null,
		onStalled: null,
		onStorage: null,
		onSubmit: null,
		onSuspend: null,
		onTimeUpdate: null,
		onToggle: null,
		onUnload: null,
		onVolumeChange: null,
		onWaiting: null,
		onZoom: null,
		opacity: null,
		operator: null,
		order: null,
		orient: null,
		orientation: null,
		origin: null,
		overflow: null,
		overlay: null,
		overlinePosition: J,
		overlineThickness: J,
		paintOrder: null,
		panose1: null,
		path: null,
		pathLength: J,
		patternContentUnits: null,
		patternTransform: null,
		patternUnits: null,
		phase: null,
		ping: Y,
		pitch: null,
		playbackOrder: null,
		pointerEvents: null,
		points: null,
		pointsAtX: J,
		pointsAtY: J,
		pointsAtZ: J,
		preserveAlpha: null,
		preserveAspectRatio: null,
		primitiveUnits: null,
		propagate: null,
		property: Ni,
		r: null,
		radius: null,
		referrerPolicy: null,
		refX: null,
		refY: null,
		rel: Ni,
		rev: Ni,
		renderingIntent: null,
		repeatCount: null,
		repeatDur: null,
		requiredExtensions: Ni,
		requiredFeatures: Ni,
		requiredFonts: Ni,
		requiredFormats: Ni,
		resource: null,
		restart: null,
		result: null,
		rotate: null,
		rx: null,
		ry: null,
		scale: null,
		seed: null,
		shapeRendering: null,
		side: null,
		slope: null,
		snapshotTime: null,
		specularConstant: J,
		specularExponent: J,
		spreadMethod: null,
		spacing: null,
		startOffset: null,
		stdDeviation: null,
		stemh: null,
		stemv: null,
		stitchTiles: null,
		stopColor: null,
		stopOpacity: null,
		strikethroughPosition: J,
		strikethroughThickness: J,
		string: null,
		stroke: null,
		strokeDashArray: Ni,
		strokeDashOffset: null,
		strokeLineCap: null,
		strokeLineJoin: null,
		strokeMiterLimit: J,
		strokeOpacity: J,
		strokeWidth: null,
		style: null,
		surfaceScale: J,
		syncBehavior: null,
		syncBehaviorDefault: null,
		syncMaster: null,
		syncTolerance: null,
		syncToleranceDefault: null,
		systemLanguage: Ni,
		tabIndex: J,
		tableValues: null,
		target: null,
		targetX: J,
		targetY: J,
		textAnchor: null,
		textDecoration: null,
		textRendering: null,
		textLength: null,
		timelineBegin: null,
		title: null,
		transformBehavior: null,
		type: null,
		typeOf: Ni,
		to: null,
		transform: null,
		transformOrigin: null,
		u1: null,
		u2: null,
		underlinePosition: J,
		underlineThickness: J,
		unicode: null,
		unicodeBidi: null,
		unicodeRange: null,
		unitsPerEm: J,
		values: null,
		vAlphabetic: J,
		vMathematical: J,
		vectorEffect: null,
		vHanging: J,
		vIdeographic: J,
		version: null,
		vertAdvY: J,
		vertOriginX: J,
		vertOriginY: J,
		viewBox: null,
		viewTarget: null,
		visibility: null,
		width: null,
		widths: null,
		wordSpacing: null,
		writingMode: null,
		x: null,
		x1: null,
		x2: null,
		xChannelSelector: null,
		xHeight: J,
		y: null,
		y1: null,
		y2: null,
		yChannelSelector: null,
		z: null,
		zoomAndPan: null
	},
	space: "svg",
	transform: Bi
}), Wi = Ri({
	properties: {
		xLinkActuate: null,
		xLinkArcRole: null,
		xLinkHref: null,
		xLinkRole: null,
		xLinkShow: null,
		xLinkTitle: null,
		xLinkType: null
	},
	space: "xlink",
	transform(e, t) {
		return "xlink:" + t.slice(5).toLowerCase();
	}
}), Gi = Ri({
	attributes: { xmlnsxlink: "xmlns:xlink" },
	properties: {
		xmlnsXLink: null,
		xmlns: null
	},
	space: "xmlns",
	transform: Vi
}), Ki = Ri({
	properties: {
		xmlBase: null,
		xmlLang: null,
		xmlSpace: null
	},
	space: "xml",
	transform(e, t) {
		return "xml:" + t.slice(3).toLowerCase();
	}
}), qi = {
	classId: "classID",
	dataType: "datatype",
	itemId: "itemID",
	strokeDashArray: "strokeDasharray",
	strokeDashOffset: "strokeDashoffset",
	strokeLineCap: "strokeLinecap",
	strokeLineJoin: "strokeLinejoin",
	strokeMiterLimit: "strokeMiterlimit",
	typeOf: "typeof",
	xLinkActuate: "xlinkActuate",
	xLinkArcRole: "xlinkArcrole",
	xLinkHref: "xlinkHref",
	xLinkRole: "xlinkRole",
	xLinkShow: "xlinkShow",
	xLinkTitle: "xlinkTitle",
	xLinkType: "xlinkType",
	xmlnsXLink: "xmlnsXlink"
}, Ji = /[A-Z]/g, Yi = /-[a-z]/g, Xi = /^data[-\w.:]+$/i;
function Zi(e, t) {
	let n = Di(t), r = t, i = Oi;
	if (n in e.normal) return e.property[e.normal[n]];
	if (n.length > 4 && n.slice(0, 4) === "data" && Xi.test(t)) {
		if (t.charAt(4) === "-") {
			let e = t.slice(5).replace(Yi, $i);
			r = "data" + e.charAt(0).toUpperCase() + e.slice(1);
		} else {
			let e = t.slice(4);
			if (!Yi.test(e)) {
				let n = e.replace(Ji, Qi);
				n.charAt(0) !== "-" && (n = "-" + n), t = "data" + n;
			}
		}
		i = Ii;
	}
	return new i(r, t);
}
function Qi(e) {
	return "-" + e.toLowerCase();
}
function $i(e) {
	return e.charAt(1).toUpperCase();
}
// node_modules/property-information/index.js
var ea = Ei([
	zi,
	Hi,
	Wi,
	Gi,
	Ki
], "html"), ta = Ei([
	zi,
	Ui,
	Wi,
	Gi,
	Ki
], "svg");
// node_modules/space-separated-tokens/index.js
function na(e) {
	return e.join(" ").trim();
}
// node_modules/inline-style-parser/esm/index.mjs
var ra = /\/\*(?:[^*]|\*(?!\/))*\*\//g, ia = /\n/g, aa = /^\s*/, oa = /^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/, sa = /^:\s*/, ca = /^((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|url\((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|[^)]*)\)|[^};])+)/, la = /^[;\s]*/, ua = "\n", da = "/", fa = "*", pa = "", ma = "comment", ha = "declaration";
function ga(e, t) {
	if (typeof e != "string") throw TypeError("First argument must be a string");
	if (!e) return [];
	t ||= {};
	var n = 1, r = 1;
	function i(e) {
		var t = e.match(ia);
		t && (n += t.length);
		var i = e.lastIndexOf(ua);
		r = ~i ? e.length - i : r + e.length;
	}
	function a() {
		var e = {
			line: n,
			column: r
		};
		return function(t) {
			return t.position = new o(e), l(), t;
		};
	}
	function o(e) {
		this.start = e, this.end = {
			line: n,
			column: r
		}, this.source = t.source;
	}
	o.prototype.content = e;
	function s(i) {
		var a = /* @__PURE__ */ Error(t.source + ":" + n + ":" + r + ": " + i);
		if (a.reason = i, a.filename = t.source, a.line = n, a.column = r, a.source = e, !t.silent) throw a;
	}
	function c(t) {
		var n = t.exec(e);
		if (n) {
			var r = n[0];
			return i(r), e = e.slice(r.length), n;
		}
	}
	function l() {
		c(aa);
	}
	function u(e) {
		for (var t; t = d();) e.push(t);
		return e;
	}
	function d() {
		var t = a();
		if (da == e.charAt(0) && fa == e.charAt(1)) {
			for (var n = 2; pa != e.charAt(n) && (fa != e.charAt(n) || da != e.charAt(n + 1));) ++n;
			if (n += 2, pa === e.charAt(n - 1)) return s("End of comment missing");
			var o = e.slice(2, n - 2);
			return r += 2, i(o), e = e.slice(n), r += 2, t({
				type: ma,
				comment: o
			});
		}
	}
	function f() {
		var e = a(), t = c(oa);
		if (t) {
			if (d(), !c(sa)) return s("property missing ':'");
			var n = c(ca), r = e({
				type: ha,
				property: t[0].replace(ra, pa).trim(),
				value: n ? n[0].replace(ra, pa).trim() : pa
			});
			return c(la), r;
		}
	}
	function p() {
		var e = [];
		u(e);
		for (var t; t = f();) e.push(t), u(e);
		return e;
	}
	return l(), p();
}
// node_modules/style-to-object/esm/index.mjs
function _a(e, t) {
	let n = null;
	if (!e || typeof e != "string") return n;
	let r = ga(e), i = typeof t == "function";
	return r.forEach((e) => {
		if (e.type !== "declaration") return;
		let { property: r, value: a } = e;
		i ? t(r, a, e) : a && (n ??= {}, n[r] = a);
	}), n;
}
// node_modules/unist-util-position/lib/index.js
var va = ba("end"), ya = ba("start");
function ba(e) {
	return t;
	function t(t) {
		let n = t && t.position && t.position[e] || {};
		if (typeof n.line == "number" && n.line > 0 && typeof n.column == "number" && n.column > 0) return {
			line: n.line,
			column: n.column,
			offset: typeof n.offset == "number" && n.offset > -1 ? n.offset : void 0
		};
	}
}
function xa(e) {
	let t = ya(e), n = va(e);
	if (t && n) return {
		start: t,
		end: n
	};
}
// node_modules/unist-util-stringify-position/lib/index.js
function Sa(e) {
	return !e || typeof e != "object" ? "" : "position" in e || "type" in e ? wa(e.position) : "start" in e || "end" in e ? wa(e) : "line" in e || "column" in e ? Ca(e) : "";
}
function Ca(e) {
	return Ta(e && e.line) + ":" + Ta(e && e.column);
}
function wa(e) {
	return Ca(e && e.start) + "-" + Ca(e && e.end);
}
function Ta(e) {
	return e && typeof e == "number" ? e : 1;
}
// node_modules/vfile-message/lib/index.js
var Ea = class extends Error {
	constructor(e, t, n) {
		super(), typeof t == "string" && (n = t, t = void 0);
		let r = "", i = {}, a = !1;
		if (t && (i = "line" in t && "column" in t || "start" in t && "end" in t ? { place: t } : "type" in t ? {
			ancestors: [t],
			place: t.position
		} : { ...t }), typeof e == "string" ? r = e : !i.cause && e && (a = !0, r = e.message, i.cause = e), !i.ruleId && !i.source && typeof n == "string") {
			let e = n.indexOf(":");
			e === -1 ? i.ruleId = n : (i.source = n.slice(0, e), i.ruleId = n.slice(e + 1));
		}
		if (!i.place && i.ancestors) {
			let e = i.ancestors[i.ancestors.length - 1];
			e && (i.place = e.position);
		}
		let o = i.place && "start" in i.place ? i.place.start : i.place;
		this.ancestors = i.ancestors || void 0, this.cause = i.cause || void 0, this.column = o ? o.column : void 0, this.fatal = void 0, this.file = "", this.message = r, this.line = o ? o.line : void 0, this.name = Sa(i.place) || "1:1", this.place = i.place || void 0, this.reason = this.message, this.ruleId = i.ruleId || void 0, this.source = i.source || void 0, this.stack = a && i.cause && typeof i.cause.stack == "string" ? i.cause.stack : "", this.actual = void 0, this.expected = void 0, this.note = void 0, this.url = void 0;
	}
};
Object.defineProperties(Ea.prototype, {
	file: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	name: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	reason: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	message: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	stack: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	column: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	line: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	ancestors: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	cause: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	fatal: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	place: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	ruleId: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	source: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	}
});
// node_modules/hast-util-to-jsx-runtime/lib/index.js
var Da = {}.hasOwnProperty, Oa = /* @__PURE__ */ new Map(), ka = /[A-Z]/g, Aa = /-([a-z])/g, ja = /* @__PURE__ */ new Set([
	"table",
	"tbody",
	"thead",
	"tfoot",
	"tr"
]), Ma = /* @__PURE__ */ new Set(["td", "th"]), Na = "https://github.com/syntax-tree/hast-util-to-jsx-runtime";
function Pa(e, t) {
	if (!t || t.Fragment === void 0) throw TypeError("Expected `Fragment` in options");
	let n = t.filePath || void 0, r;
	if (t.development) {
		if (typeof t.jsxDEV != "function") throw TypeError("Expected `jsxDEV` in options when `development: true`");
		r = Ga(n, t.jsxDEV);
	} else {
		if (typeof t.jsx != "function") throw TypeError("Expected `jsx` in production options");
		if (typeof t.jsxs != "function") throw TypeError("Expected `jsxs` in production options");
		r = Wa(n, t.jsx, t.jsxs);
	}
	let i = {
		Fragment: t.Fragment,
		ancestors: [],
		components: t.components || {},
		create: r,
		elementAttributeNameCase: t.elementAttributeNameCase || "react",
		evaluater: t.createEvaluater ? t.createEvaluater() : void 0,
		filePath: n,
		ignoreInvalidStyle: t.ignoreInvalidStyle || !1,
		passKeys: t.passKeys !== !1,
		passNode: t.passNode || !1,
		schema: t.space === "svg" ? ta : ea,
		stylePropertyNameCase: t.stylePropertyNameCase || "dom",
		tableCellAlignToStyle: t.tableCellAlignToStyle !== !1
	}, a = Fa(i, e, void 0);
	return a && typeof a != "string" ? a : i.create(e, i.Fragment, { children: a || void 0 }, void 0);
}
function Fa(e, t, n) {
	if (t.type === "element") return Ia(e, t, n);
	if (t.type === "mdxFlowExpression" || t.type === "mdxTextExpression") return La(e, t);
	if (t.type === "mdxJsxFlowElement" || t.type === "mdxJsxTextElement") return za(e, t, n);
	if (t.type === "mdxjsEsm") return Ra(e, t);
	if (t.type === "root") return Ba(e, t, n);
	if (t.type === "text") return Va(e, t);
}
function Ia(e, t, n) {
	let r = e.schema, i = r;
	t.tagName.toLowerCase() === "svg" && r.space === "html" && (i = ta, e.schema = i), e.ancestors.push(t);
	let a = Za(e, t.tagName, !1), o = Ka(e, t), s = Ja(e, t);
	return ja.has(t.tagName) && (s = s.filter(function(e) {
		return typeof e != "string" || !Ci(e);
	})), Ha(e, o, a, t), Ua(o, s), e.ancestors.pop(), e.schema = r, e.create(t, a, o, n);
}
function La(e, t) {
	if (t.data && t.data.estree && e.evaluater) {
		let n = t.data.estree.body[0];
		return n.type, e.evaluater.evaluateExpression(n.expression);
	}
	Qa(e, t.position);
}
function Ra(e, t) {
	if (t.data && t.data.estree && e.evaluater) return e.evaluater.evaluateProgram(t.data.estree);
	Qa(e, t.position);
}
function za(e, t, n) {
	let r = e.schema, i = r;
	t.name === "svg" && r.space === "html" && (i = ta, e.schema = i), e.ancestors.push(t);
	let a = t.name === null ? e.Fragment : Za(e, t.name, !0), o = qa(e, t), s = Ja(e, t);
	return Ha(e, o, a, t), Ua(o, s), e.ancestors.pop(), e.schema = r, e.create(t, a, o, n);
}
function Ba(e, t, n) {
	let r = {};
	return Ua(r, Ja(e, t)), e.create(t, e.Fragment, r, n);
}
function Va(e, t) {
	return t.value;
}
function Ha(e, t, n, r) {
	typeof n != "string" && n !== e.Fragment && e.passNode && (t.node = r);
}
function Ua(e, t) {
	if (t.length > 0) {
		let n = t.length > 1 ? t : t[0];
		n && (e.children = n);
	}
}
function Wa(e, t, n) {
	return r;
	function r(e, r, i, a) {
		let o = Array.isArray(i.children) ? n : t;
		return a ? o(r, i, a) : o(r, i);
	}
}
function Ga(e, t) {
	return n;
	function n(n, r, i, a) {
		let o = Array.isArray(i.children), s = ya(n);
		return t(r, i, a, o, {
			columnNumber: s ? s.column - 1 : void 0,
			fileName: e,
			lineNumber: s ? s.line : void 0
		}, void 0);
	}
}
function Ka(e, t) {
	let n = {}, r, i;
	for (i in t.properties) if (i !== "children" && Da.call(t.properties, i)) {
		let a = Ya(e, i, t.properties[i]);
		if (a) {
			let [i, o] = a;
			e.tableCellAlignToStyle && i === "align" && typeof o == "string" && Ma.has(t.tagName) ? r = o : n[i] = o;
		}
	}
	if (r) {
		let t = n.style ||= {};
		t[e.stylePropertyNameCase === "css" ? "text-align" : "textAlign"] = r;
	}
	return n;
}
function qa(e, t) {
	let n = {};
	for (let r of t.attributes) if (r.type === "mdxJsxExpressionAttribute") {
		if (r.data && r.data.estree && e.evaluater) {
			let t = r.data.estree.body[0];
			t.type;
			let i = t.expression;
			i.type;
			let a = i.properties[0];
			a.type, Object.assign(n, e.evaluater.evaluateExpression(a.argument));
		} else Qa(e, t.position);
	} else {
		let { name: i } = r, a;
		if (r.value && typeof r.value == "object") {
			if (r.value.data && r.value.data.estree && e.evaluater) {
				let t = r.value.data.estree.body[0];
				t.type, a = e.evaluater.evaluateExpression(t.expression);
			} else Qa(e, t.position);
		} else a = r.value === null || r.value;
		n[i] = a;
	}
	return n;
}
function Ja(e, t) {
	let n = [], r = -1, i = e.passKeys ? /* @__PURE__ */ new Map() : Oa;
	for (; ++r < t.children.length;) {
		let a = t.children[r], o;
		if (e.passKeys) {
			let e = a.type === "element" ? a.tagName : a.type === "mdxJsxFlowElement" || a.type === "mdxJsxTextElement" ? a.name : void 0;
			if (e) {
				let t = i.get(e) || 0;
				o = e + "-" + t, i.set(e, t + 1);
			}
		}
		let s = Fa(e, a, o);
		s !== void 0 && n.push(s);
	}
	return n;
}
function Ya(e, t, n) {
	if (n == null || typeof n == "number" && Number.isNaN(n)) return;
	let r = Zi(e.schema, t);
	return Array.isArray(n) && (n = r.commaSeparated ? _i(n) : na(n)), r.property === "style" ? ["style", typeof n == "object" ? e.stylePropertyNameCase === "dom" ? n : $a(n) : Xa(e, String(n))] : [e.elementAttributeNameCase === "react" && r.space ? qi[r.property] || r.property : r.attribute, n];
}
function Xa(e, t) {
	let n = {};
	try {
		_a(t, function(t, r) {
			if (t && r) {
				let i = t;
				i.slice(0, 2) !== "--" && (i = i.toLowerCase(), e.stylePropertyNameCase === "dom" && (i.slice(0, 4) === "-ms-" && (i = i.slice(1)), i = i.replace(Aa, no))), n[i] = r;
			}
		});
	} catch (t) {
		if (e.ignoreInvalidStyle) return {};
		let n = t, r = new Ea("Cannot parse `style` attribute", {
			ancestors: e.ancestors,
			cause: n,
			ruleId: "style",
			source: "hast-util-to-jsx-runtime"
		});
		throw r.file = e.filePath || void 0, r.url = Na + "#cannot-parse-style-attribute", r;
	}
	return n;
}
function Za(e, t, n) {
	let r;
	if (!n) r = {
		type: "Literal",
		value: t
	};
	else if (t.includes(".")) {
		let e = t.split("."), n = -1, i;
		for (; ++n < e.length;) {
			let t = xi(e[n]) ? {
				type: "Identifier",
				name: e[n]
			} : {
				type: "Literal",
				value: e[n]
			};
			i = i ? {
				type: "MemberExpression",
				object: i,
				property: t,
				computed: !!(n && t.type === "Literal"),
				optional: !1
			} : t;
		}
		r = i;
	} else r = xi(t) && !/^[a-z]/.test(t) ? {
		type: "Identifier",
		name: t
	} : {
		type: "Literal",
		value: t
	};
	if (r.type === "Literal") {
		let t = r.value;
		return Da.call(e.components, t) ? e.components[t] : t;
	}
	if (e.evaluater) return e.evaluater.evaluateExpression(r);
	Qa(e);
}
function Qa(e, t) {
	let n = new Ea("Cannot handle MDX estrees without `createEvaluater`", {
		ancestors: e.ancestors,
		place: t,
		ruleId: "mdx-estree",
		source: "hast-util-to-jsx-runtime"
	});
	throw n.file = e.filePath || void 0, n.url = Na + "#cannot-handle-mdx-estrees-without-createevaluater", n;
}
function $a(e) {
	let t = {}, n;
	for (n in e) Da.call(e, n) && (t[eo(n)] = e[n]);
	return t;
}
function eo(e) {
	if (e.slice(0, 2) === "--") return e;
	let t = e.replace(ka, to);
	return t.slice(0, 3) === "ms-" && (t = "-" + t), t;
}
function to(e) {
	return "-" + e.toLowerCase();
}
function no(e, t) {
	return t.toUpperCase();
}
// node_modules/html-url-attributes/lib/index.js
var ro = {
	action: ["form"],
	cite: [
		"blockquote",
		"del",
		"ins",
		"q"
	],
	data: ["object"],
	formAction: ["button", "input"],
	href: [
		"a",
		"area",
		"base",
		"link"
	],
	icon: ["menuitem"],
	itemId: null,
	manifest: ["html"],
	ping: ["a", "area"],
	poster: ["video"],
	src: [
		"audio",
		"embed",
		"iframe",
		"img",
		"input",
		"script",
		"source",
		"track",
		"video"
	]
}, io = {};
function ao(e, t) {
	let n = t || io;
	return oo(e, typeof n.includeImageAlt != "boolean" || n.includeImageAlt, typeof n.includeHtml != "boolean" || n.includeHtml);
}
function oo(e, t, n) {
	if (co(e)) {
		if ("value" in e) return e.type === "html" && !n ? "" : e.value;
		if (t && "alt" in e && e.alt) return e.alt;
		if ("children" in e) return so(e.children, t, n);
	}
	return Array.isArray(e) ? so(e, t, n) : "";
}
function so(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) r[i] = oo(e[i], t, n);
	return r.join("");
}
function co(e) {
	return !!(e && typeof e == "object");
}
// node_modules/decode-named-character-reference/index.dom.js
var lo = document.createElement("i");
function uo(e) {
	let t = "&" + e + ";";
	lo.innerHTML = t;
	let n = lo.textContent;
	return n.charCodeAt(n.length - 1) === 59 && e !== "semi" ? !1 : n !== t && n;
}
// node_modules/micromark-util-chunked/index.js
function fo(e, t, n, r) {
	let i = e.length, a = 0, o;
	if (t = t < 0 ? -t > i ? 0 : i + t : t > i ? i : t, n = n > 0 ? n : 0, r.length < 1e4) o = Array.from(r), o.unshift(t, n), e.splice(...o);
	else for (n && e.splice(t, n); a < r.length;) o = r.slice(a, a + 1e4), o.unshift(t, 0), e.splice(...o), a += 1e4, t += 1e4;
}
function po(e, t) {
	return e.length > 0 ? (fo(e, e.length, 0, t), e) : t;
}
// node_modules/micromark-util-combine-extensions/index.js
var mo = {}.hasOwnProperty;
function ho(e) {
	let t = {}, n = -1;
	for (; ++n < e.length;) go(t, e[n]);
	return t;
}
function go(e, t) {
	let n;
	for (n in t) {
		let r = (mo.call(e, n) ? e[n] : void 0) || (e[n] = {}), i = t[n], a;
		if (i) for (a in i) {
			mo.call(r, a) || (r[a] = []);
			let e = i[a];
			_o(r[a], Array.isArray(e) ? e : e ? [e] : []);
		}
	}
}
function _o(e, t) {
	let n = -1, r = [];
	for (; ++n < t.length;) (t[n].add === "after" ? e : r).push(t[n]);
	fo(e, 0, 0, r);
}
// node_modules/micromark-util-decode-numeric-character-reference/index.js
function vo(e, t) {
	let n = Number.parseInt(e, t);
	return n < 9 || n === 11 || n > 13 && n < 32 || n > 126 && n < 160 || n > 55295 && n < 57344 || n > 64975 && n < 65008 || (n & 65535) == 65535 || (n & 65535) == 65534 || n > 1114111 ? "�" : String.fromCodePoint(n);
}
// node_modules/micromark-util-normalize-identifier/index.js
function yo(e) {
	return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
// node_modules/micromark-util-character/index.js
var bo = ko(/[A-Za-z]/), xo = ko(/[\dA-Za-z]/), So = ko(/[#-'*+\--9=?A-Z^-~]/);
function Co(e) {
	return e !== null && (e < 32 || e === 127);
}
var wo = ko(/\d/), To = ko(/[\dA-Fa-f]/), Eo = ko(/[!-/:-@[-`{-~]/);
function X(e) {
	return e !== null && e < -2;
}
function Z(e) {
	return e !== null && (e < 0 || e === 32);
}
function Q(e) {
	return e === -2 || e === -1 || e === 32;
}
var Do = ko(/\p{P}|\p{S}/u), Oo = ko(/\s/);
function ko(e) {
	return t;
	function t(t) {
		return t !== null && t > -1 && e.test(String.fromCharCode(t));
	}
}
// node_modules/micromark-util-sanitize-uri/index.js
function Ao(e) {
	let t = [], n = -1, r = 0, i = 0;
	for (; ++n < e.length;) {
		let a = e.charCodeAt(n), o = "";
		if (a === 37 && xo(e.charCodeAt(n + 1)) && xo(e.charCodeAt(n + 2))) i = 2;
		else if (a < 128) /[!#$&-;=?-Z_a-z~]/.test(String.fromCharCode(a)) || (o = String.fromCharCode(a));
		else if (a > 55295 && a < 57344) {
			let t = e.charCodeAt(n + 1);
			a < 56320 && t > 56319 && t < 57344 ? (o = String.fromCharCode(a, t), i = 1) : o = "�";
		} else o = String.fromCharCode(a);
		o &&= (t.push(e.slice(r, n), encodeURIComponent(o)), r = n + i + 1, ""), i &&= (n += i, 0);
	}
	return t.join("") + e.slice(r);
}
// node_modules/micromark-factory-space/index.js
function $(e, t, n, r) {
	let i = r ? r - 1 : 1e400, a = 0;
	return o;
	function o(r) {
		return Q(r) ? (e.enter(n), s(r)) : t(r);
	}
	function s(r) {
		return Q(r) && a++ < i ? (e.consume(r), s) : (e.exit(n), t(r));
	}
}
function jo(e, t, n, r, i, a) {
	let o = 0;
	return s;
	function s(t) {
		return a > 0 && Q(t) ? (e.enter(r), c(t)) : l(t);
	}
	function c(t) {
		return Q(t) && o < a ? (e.consume(t), o++, c) : (e.exit(r), l(t));
	}
	function l(e) {
		return o >= i ? t(e) : n(e);
	}
}
// node_modules/micromark/lib/initialize/content.js
var Mo = { tokenize: No };
function No(e) {
	let t = e.attempt(this.parser.constructs.contentInitial, r, i), n;
	return t;
	function r(n) {
		if (n === null) e.consume(n);
		else return e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), $(e, t, "linePrefix");
	}
	function i(t) {
		return e.enter("paragraph"), a(t);
	}
	function a(t) {
		let r = e.enter("chunkText", {
			contentType: "text",
			previous: n
		});
		return n && (n.next = r), n = r, o(t);
	}
	function o(t) {
		if (t === null) e.exit("chunkText"), e.exit("paragraph"), e.consume(t);
		else return X(t) ? (e.consume(t), e.exit("chunkText"), a) : (e.consume(t), o);
	}
}
// node_modules/micromark-util-edit-map/index.js
var Po = class {
	constructor() {
		this.index = /* @__PURE__ */ new Map(), this.map = [];
	}
	add(e, t, n) {
		Fo(this, e, t, n, !1);
	}
	addBefore(e, t, n) {
		Fo(this, e, t, n, !0);
	}
	consume(e) {
		if (this.map.sort(function(e, t) {
			return e[0] - t[0];
		}), this.map.length === 0) return;
		let t = this.map.length, n = [];
		for (; t > 0;) --t, n.push(e.slice(this.map[t][0] + this.map[t][1]), this.map[t][2]), e.length = this.map[t][0];
		n.push(e.slice()), e.length = 0;
		let r = n.pop();
		for (; r;) {
			for (let t of r) e.push(t);
			r = n.pop();
		}
		this.map.length = 0, this.index.clear();
	}
};
function Fo(e, t, n, r, i) {
	if (n === 0 && r.length === 0) return;
	let a = e.index.get(t);
	if (a) {
		a[1] += n, i ? (r.push(...a[2]), a[2] = r) : a[2].push(...r);
		return;
	}
	let o = [
		t,
		n,
		r
	];
	e.map.push(o), e.index.set(t, o);
}
// node_modules/micromark/lib/initialize/document.js
var Io = { tokenize: Ro }, Lo = { tokenize: zo };
function Ro(e) {
	let t = this, n = [], r = 0, i, a, o;
	return s;
	function s(i) {
		if (r < n.length) {
			let a = n[r];
			return t.containerState = a[1], e.attempt(a[0].continuation, c, l)(i);
		}
		return l(i);
	}
	function c(e) {
		if (r++, t.containerState._closeFlow) {
			t.containerState._closeFlow = void 0, i && v();
			let n = t.events.length, a = n, o;
			for (; a--;) if (t.events[a][0] === "exit" && t.events[a][1].type === "chunkFlow") {
				o = t.events[a][1].end;
				break;
			}
			_(r);
			let s = n;
			for (; s < t.events.length;) t.events[s][1].end = { ...o }, s++;
			let c = new Po();
			return c.add(a + 1, 0, t.events.slice(n)), c.add(n, s - n, []), c.consume(t.events), l(e);
		}
		return s(e);
	}
	function l(a) {
		if (r === n.length) {
			if (!i) return f(a);
			if (i.currentConstruct && i.currentConstruct.concrete) return m(a);
			t.interrupt = !(!i.currentConstruct || i._gfmTableDynamicInterruptHack);
		}
		return t.containerState = {}, e.check(Lo, u, d)(a);
	}
	function u(e) {
		return i && v(), _(r), f(e);
	}
	function d(e) {
		return t.parser.lazy[t.now().line] = r !== n.length, o = t.now().offset, m(e);
	}
	function f(n) {
		return t.containerState = {}, e.attempt(Lo, p, m)(n);
	}
	function p(e) {
		return r++, n.push([t.currentConstruct, t.containerState]), f(e);
	}
	function m(n) {
		if (n === null) i && v(), _(0), e.consume(n);
		else return i ||= t.parser.flow(t.now()), e.enter("chunkFlow", {
			_tokenizer: i,
			contentType: "flow",
			previous: a
		}), h(n);
	}
	function h(n) {
		if (n === null) g(e.exit("chunkFlow"), !0), _(0), e.consume(n);
		else return X(n) ? (e.consume(n), g(e.exit("chunkFlow")), r = 0, t.interrupt = void 0, s) : (e.consume(n), h);
	}
	function g(e, n) {
		let s = t.sliceStream(e);
		if (n && s.push(null), e.previous = a, a && (a.next = e), a = e, i.defineSkip(e.start), i.write(s), t.parser.lazy[e.start.line]) {
			let e = i.events.length;
			for (; e--;) if (i.events[e][1].start.offset < o && (!i.events[e][1].end || i.events[e][1].end.offset > o)) return;
			let n = t.events.length, a = n, s, c;
			for (; a--;) if (t.events[a][0] === "exit" && t.events[a][1].type === "chunkFlow") {
				if (s) {
					c = t.events[a][1].end;
					break;
				}
				s = !0;
			}
			for (_(r), e = n; e < t.events.length;) t.events[e][1].end = { ...c }, e++;
			let l = new Po();
			l.add(a + 1, 0, t.events.slice(n)), l.add(n, e - n, []), l.consume(t.events);
		}
	}
	function _(r) {
		let i = n.length;
		for (; i-- > r;) {
			let r = n[i];
			t.containerState = r[1], r[0].exit.call(t, e);
		}
		n.length = r;
	}
	function v() {
		i.write([null]), a = void 0, i = void 0, t.containerState._closeFlow = void 0;
	}
}
function zo(e, t, n) {
	return $(e, e.attempt(this.parser.constructs.document, t, n), "linePrefix", this.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
}
// node_modules/micromark-util-classify-character/index.js
function Bo(e) {
	if (e === null || Z(e) || Oo(e)) return 1;
	if (Do(e)) return 2;
}
// node_modules/micromark-util-resolve-all/index.js
function Vo(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) {
		let a = e[i].resolveAll;
		a && !r.includes(a) && (t = a(t, n), r.push(a));
	}
	return t;
}
// node_modules/micromark-core-commonmark/lib/attention.js
var Ho = {
	name: "attention",
	resolveAll: Uo,
	tokenize: Wo
};
function Uo(e, t) {
	let n = -1, r;
	for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "attentionSequence" && e[n][1]._close) {
		let i = n;
		for (; i--;) if (e[i][0] === "exit" && e[i][1].type === "attentionSequence" && e[i][1]._open && t.sliceSerialize(e[i][1]).charCodeAt(0) === t.sliceSerialize(e[n][1]).charCodeAt(0)) {
			if ((e[i][1]._close || e[n][1]._open) && (e[n][1].end.offset - e[n][1].start.offset) % 3 && !((e[i][1].end.offset - e[i][1].start.offset + e[n][1].end.offset - e[n][1].start.offset) % 3)) continue;
			let a = e[i][1].end.offset - e[i][1].start.offset > 1 && e[n][1].end.offset - e[n][1].start.offset > 1 ? 2 : 1, o = { ...e[i][1].end }, s = { ...e[n][1].start };
			Go(o, -a), Go(s, a);
			let c = {
				type: a > 1 ? "strongSequence" : "emphasisSequence",
				start: o,
				end: { ...e[i][1].end }
			}, l = {
				type: a > 1 ? "strongSequence" : "emphasisSequence",
				start: { ...e[n][1].start },
				end: s
			}, u = {
				type: a > 1 ? "strongText" : "emphasisText",
				start: { ...e[i][1].end },
				end: { ...e[n][1].start }
			}, d = {
				type: a > 1 ? "strong" : "emphasis",
				start: { ...c.start },
				end: { ...l.end }
			};
			e[i][1].end = { ...c.start }, e[n][1].start = { ...l.end }, r = [], e[i][1].end.offset - e[i][1].start.offset && (r = po(r, [[
				"enter",
				e[i][1],
				t
			], [
				"exit",
				e[i][1],
				t
			]])), r = po(r, [
				[
					"enter",
					d,
					t
				],
				[
					"enter",
					c,
					t
				],
				[
					"exit",
					c,
					t
				],
				[
					"enter",
					u,
					t
				]
			]), r = po(r, Vo(t.parser.constructs.insideSpan.null, e.slice(i + 1, n), t)), r = po(r, [
				[
					"exit",
					u,
					t
				],
				[
					"enter",
					l,
					t
				],
				[
					"exit",
					l,
					t
				],
				[
					"exit",
					d,
					t
				]
			]);
			let f = 0;
			e[n][1].end.offset - e[n][1].start.offset && (f = 2, r = po(r, [[
				"enter",
				e[n][1],
				t
			], [
				"exit",
				e[n][1],
				t
			]])), fo(e, i - 1, n - i + 3, r), n = i + r.length - f - 2;
			break;
		}
	}
	for (n = -1; ++n < e.length;) e[n][1].type === "attentionSequence" && (e[n][1].type = "data");
	return e;
}
function Wo(e, t) {
	let n = this.parser.constructs.attentionMarkers.null, r = this.previous, i = Bo(r), a;
	return o;
	function o(t) {
		return a = t, e.enter("attentionSequence"), s(t);
	}
	function s(o) {
		if (o === a) return e.consume(o), s;
		let c = e.exit("attentionSequence"), l = Bo(o), u = !l || l === 2 && i || n.includes(o) && o !== 42 && o !== 95, d = !i || i === 2 && l || n.includes(r) && r !== 42 && r !== 95;
		return c._open = !!(a === 42 ? u : u && (i || !d)), c._close = !!(a === 42 ? d : d && (l || !u)), t(o);
	}
}
function Go(e, t) {
	e.column += t, e.offset += t, e._bufferIndex += t;
}
// node_modules/micromark-core-commonmark/lib/autolink.js
var Ko = {
	name: "autolink",
	tokenize: qo
};
function qo(e, t, n) {
	let r = 0;
	return i;
	function i(t) {
		return e.enter("autolink"), e.enter("autolinkMarker"), e.consume(t), e.exit("autolinkMarker"), e.enter("autolinkProtocol"), a;
	}
	function a(t) {
		return bo(t) ? (e.consume(t), o) : t === 64 ? n(t) : l(t);
	}
	function o(e) {
		return e === 43 || e === 45 || e === 46 || xo(e) ? (r = 1, s(e)) : l(e);
	}
	function s(t) {
		return t === 58 ? (e.consume(t), r = 0, c) : (t === 43 || t === 45 || t === 46 || xo(t)) && r++ < 32 ? (e.consume(t), s) : (r = 0, l(t));
	}
	function c(r) {
		return r === 62 ? (e.exit("autolinkProtocol"), e.enter("autolinkMarker"), e.consume(r), e.exit("autolinkMarker"), e.exit("autolink"), t) : r === null || r === 32 || r === 60 || Co(r) ? n(r) : (e.consume(r), c);
	}
	function l(t) {
		return t === 64 ? (e.consume(t), u) : So(t) ? (e.consume(t), l) : n(t);
	}
	function u(e) {
		return xo(e) ? d(e) : n(e);
	}
	function d(n) {
		return n === 46 ? (e.consume(n), r = 0, u) : n === 62 ? (e.exit("autolinkProtocol").type = "autolinkEmail", e.enter("autolinkMarker"), e.consume(n), e.exit("autolinkMarker"), e.exit("autolink"), t) : f(n);
	}
	function f(t) {
		if ((t === 45 || xo(t)) && r++ < 63) {
			let n = t === 45 ? f : d;
			return e.consume(t), n;
		}
		return n(t);
	}
}
// node_modules/micromark-core-commonmark/lib/blank-line.js
var Jo = {
	partial: !0,
	tokenize: Yo
};
function Yo(e, t, n) {
	return r;
	function r(t) {
		return Q(t) ? $(e, i, "linePrefix")(t) : i(t);
	}
	function i(e) {
		return e === null || X(e) ? t(e) : n(e);
	}
}
// node_modules/micromark-core-commonmark/lib/block-quote.js
var Xo = {
	continuation: { tokenize: Qo },
	exit: $o,
	name: "blockQuote",
	tokenize: Zo
};
function Zo(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		if (t === 62) {
			let n = r.containerState;
			return n.open ||= (e.enter("blockQuote", { _container: !0 }), !0), e.enter("blockQuotePrefix"), e.enter("blockQuoteMarker"), e.consume(t), e.exit("blockQuoteMarker"), a;
		}
		return n(t);
	}
	function a(n) {
		return Q(n) ? (e.enter("blockQuotePrefixWhitespace"), e.consume(n), e.exit("blockQuotePrefixWhitespace"), e.exit("blockQuotePrefix"), t) : (e.exit("blockQuotePrefix"), t(n));
	}
}
function Qo(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return Q(t) ? $(e, a, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : a(t);
	}
	function a(r) {
		return e.attempt(Xo, t, n)(r);
	}
}
function $o(e) {
	e.exit("blockQuote");
}
// node_modules/micromark-core-commonmark/lib/character-escape.js
var es = {
	name: "characterEscape",
	tokenize: ts
};
function ts(e, t, n) {
	return r;
	function r(t) {
		return e.enter("characterEscape"), e.enter("escapeMarker"), e.consume(t), e.exit("escapeMarker"), i;
	}
	function i(r) {
		return Eo(r) ? (e.enter("characterEscapeValue"), e.consume(r), e.exit("characterEscapeValue"), e.exit("characterEscape"), t) : n(r);
	}
}
// node_modules/micromark-core-commonmark/lib/character-reference.js
var ns = {
	name: "characterReference",
	tokenize: rs
};
function rs(e, t, n) {
	let r = this, i = 0, a, o;
	return s;
	function s(t) {
		return e.enter("characterReference"), e.enter("characterReferenceMarker"), e.consume(t), e.exit("characterReferenceMarker"), c;
	}
	function c(t) {
		return t === 35 ? (e.enter("characterReferenceMarkerNumeric"), e.consume(t), e.exit("characterReferenceMarkerNumeric"), l) : (e.enter("characterReferenceValue"), a = 31, o = xo, u(t));
	}
	function l(t) {
		return t === 88 || t === 120 ? (e.enter("characterReferenceMarkerHexadecimal"), e.consume(t), e.exit("characterReferenceMarkerHexadecimal"), e.enter("characterReferenceValue"), a = 6, o = To, u) : (e.enter("characterReferenceValue"), a = 7, o = wo, u(t));
	}
	function u(s) {
		if (s === 59 && i) {
			let i = e.exit("characterReferenceValue");
			return o === xo && !uo(r.sliceSerialize(i)) ? n(s) : (e.enter("characterReferenceMarker"), e.consume(s), e.exit("characterReferenceMarker"), e.exit("characterReference"), t);
		}
		return o(s) && i++ < a ? (e.consume(s), u) : n(s);
	}
}
// node_modules/micromark-core-commonmark/lib/partial-non-lazy-continuation.js
var is = {
	partial: !0,
	tokenize: as
};
function as(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return t === null ? n(t) : (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), a);
	}
	function a(e) {
		return r.parser.lazy[r.now().line] ? n(e) : t(e);
	}
}
// node_modules/micromark-core-commonmark/lib/code-fenced.js
var os = {
	concrete: !0,
	name: "codeFenced",
	tokenize: ss
};
function ss(e, t, n) {
	let r = this, i = {
		partial: !0,
		tokenize: x
	}, a = 0, o = 0, s;
	return c;
	function c(e) {
		return l(e);
	}
	function l(t) {
		let n = r.events[r.events.length - 1];
		return a = n && n[1].type === "linePrefix" ? n[2].sliceSerialize(n[1], !0).length : 0, s = t, e.enter("codeFenced"), e.enter("codeFencedFence"), e.enter("codeFencedFenceSequence"), u(t);
	}
	function u(t) {
		return t === s ? (o++, e.consume(t), u) : o < 3 ? n(t) : (e.exit("codeFencedFenceSequence"), Q(t) ? $(e, d, "whitespace")(t) : d(t));
	}
	function d(n) {
		return n === null || X(n) ? (e.exit("codeFencedFence"), r.interrupt ? t(n) : e.check(is, h, b)(n)) : (e.enter("codeFencedFenceInfo"), e.enter("chunkString", { contentType: "string" }), f(n));
	}
	function f(t) {
		return t === null || X(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), d(t)) : Q(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), $(e, p, "whitespace")(t)) : t === 96 && t === s ? n(t) : (e.consume(t), f);
	}
	function p(t) {
		return t === null || X(t) ? d(t) : (e.enter("codeFencedFenceMeta"), e.enter("chunkString", { contentType: "string" }), m(t));
	}
	function m(t) {
		return t === null || X(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceMeta"), d(t)) : t === 96 && t === s ? n(t) : (e.consume(t), m);
	}
	function h(t) {
		return e.attempt(i, b, g)(t);
	}
	function g(t) {
		return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), _;
	}
	function _(t) {
		return a > 0 && Q(t) ? $(e, v, "linePrefix", a + 1)(t) : v(t);
	}
	function v(t) {
		return t === null || X(t) ? e.check(is, h, b)(t) : (e.enter("codeFlowValue"), y(t));
	}
	function y(t) {
		return t === null || X(t) ? (e.exit("codeFlowValue"), v(t)) : (e.consume(t), y);
	}
	function b(n) {
		return e.exit("codeFenced"), t(n);
	}
	function x(e, t, n) {
		let i = 0;
		return a;
		function a(t) {
			return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), c;
		}
		function c(t) {
			return e.enter("codeFencedFence"), Q(t) ? $(e, l, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : l(t);
		}
		function l(t) {
			return t === s ? (e.enter("codeFencedFenceSequence"), u(t)) : n(t);
		}
		function u(t) {
			return t === s ? (i++, e.consume(t), u) : i >= o ? (e.exit("codeFencedFenceSequence"), Q(t) ? $(e, d, "whitespace")(t) : d(t)) : n(t);
		}
		function d(r) {
			return r === null || X(r) ? (e.exit("codeFencedFence"), t(r)) : n(r);
		}
	}
}
// node_modules/micromark-core-commonmark/lib/code-indented.js
var cs = {
	name: "codeIndented",
	tokenize: us
}, ls = {
	partial: !0,
	tokenize: ds
};
function us(e, t, n) {
	return r;
	function r(t) {
		return e.enter("codeIndented"), jo(e, i, n, "linePrefix", 4, 4)(t);
	}
	function i(t) {
		return t === null ? o(t) : X(t) ? e.attempt(ls, i, o)(t) : (e.enter("codeFlowValue"), a(t));
	}
	function a(t) {
		return t === null || X(t) ? (e.exit("codeFlowValue"), i(t)) : (e.consume(t), a);
	}
	function o(n) {
		return e.exit("codeIndented"), t(n);
	}
}
function ds(e, t, n) {
	let r = this;
	return i;
	function i(o) {
		return r.parser.lazy[r.now().line] ? n(o) : X(o) ? (e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), i) : jo(e, t, a, "linePrefix", 4, 4)(o);
	}
	function a(e) {
		return X(e) ? i(e) : n(e);
	}
}
// node_modules/micromark-core-commonmark/lib/code-text.js
var fs = {
	name: "codeText",
	previous: ms,
	resolve: ps,
	tokenize: hs
};
function ps(e) {
	let t = e.length - 4, n = 3, r, i;
	if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
		for (r = n; ++r < t;) if (e[r][1].type === "codeTextData") {
			e[n][1].type = "codeTextPadding", e[t][1].type = "codeTextPadding", n += 2, t -= 2;
			break;
		}
	}
	for (r = n - 1, t++; ++r <= t;) i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "codeTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
	return e;
}
function ms(e) {
	return e !== 96 || this.events[this.events.length - 1][1].type === "characterEscape";
}
function hs(e, t, n) {
	let r = 0, i, a;
	return o;
	function o(t) {
		return e.enter("codeText"), e.enter("codeTextSequence"), s(t);
	}
	function s(t) {
		return t === 96 ? (e.consume(t), r++, s) : (e.exit("codeTextSequence"), c(t));
	}
	function c(t) {
		return t === null ? n(t) : t === 32 ? (e.enter("space"), e.consume(t), e.exit("space"), c) : t === 96 ? (a = e.enter("codeTextSequence"), i = 0, u(t)) : X(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), c) : (e.enter("codeTextData"), l(t));
	}
	function l(t) {
		return t === null || t === 32 || t === 96 || X(t) ? (e.exit("codeTextData"), c(t)) : (e.consume(t), l);
	}
	function u(n) {
		return n === 96 ? (e.consume(n), i++, u) : i === r ? (e.exit("codeTextSequence"), e.exit("codeText"), t(n)) : (a.type = "codeTextData", l(n));
	}
}
// node_modules/micromark-util-subtokenize/lib/splice-buffer.js
var gs = class {
	constructor(e) {
		this.left = e ? [...e] : [], this.right = [];
	}
	get(e) {
		if (e < 0 || e >= this.left.length + this.right.length) throw RangeError("Cannot access index `" + e + "` in a splice buffer of size `" + (this.left.length + this.right.length) + "`");
		return e < this.left.length ? this.left[e] : this.right[this.right.length - e + this.left.length - 1];
	}
	get length() {
		return this.left.length + this.right.length;
	}
	shift() {
		return this.setCursor(0), this.right.pop();
	}
	slice(e, t) {
		let n = t ?? 1e400;
		return n < this.left.length ? this.left.slice(e, n) : e > this.left.length ? this.right.slice(this.right.length - n + this.left.length, this.right.length - e + this.left.length).reverse() : this.left.slice(e).concat(this.right.slice(this.right.length - n + this.left.length).reverse());
	}
	splice(e, t, n) {
		let r = t || 0;
		this.setCursor(Math.trunc(e));
		let i = this.right.splice(this.right.length - r, 1e400);
		return n && _s(this.left, n), i.reverse();
	}
	pop() {
		return this.setCursor(1e400), this.left.pop();
	}
	push(e) {
		this.setCursor(1e400), this.left.push(e);
	}
	pushMany(e) {
		this.setCursor(1e400), _s(this.left, e);
	}
	unshift(e) {
		this.setCursor(0), this.right.push(e);
	}
	unshiftMany(e) {
		this.setCursor(0), _s(this.right, e.reverse());
	}
	setCursor(e) {
		if (!(e === this.left.length || e > this.left.length && this.right.length === 0 || e < 0 && this.left.length === 0)) {
			if (e < this.left.length) {
				let t = this.left.splice(e, 1e400);
				_s(this.right, t.reverse());
			} else {
				let t = this.right.splice(this.left.length + this.right.length - e, 1e400);
				_s(this.left, t.reverse());
			}
		}
	}
};
function _s(e, t) {
	let n = 0;
	if (t.length < 1e4) e.push(...t);
	else for (; n < t.length;) e.push(...t.slice(n, n + 1e4)), n += 1e4;
}
// node_modules/micromark-util-subtokenize/index.js
function vs(e) {
	let t = {}, n = -1, r, i, a, o, s, c, l, u = new gs(e);
	for (; ++n < u.length;) {
		for (; n in t;) n = t[n];
		if (r = u.get(n), n && r[1].type === "chunkFlow" && u.get(n - 1)[1].type === "listItemPrefix" && (c = r[1]._tokenizer.events, a = 0, a < c.length && c[a][1].type === "lineEndingBlank" && (a += 2), a < c.length && c[a][1].type === "content")) for (; ++a < c.length && c[a][1].type !== "content";) c[a][1].type === "chunkText" && (c[a][1]._isInFirstContentOfListItem = !0, a++);
		if (r[0] === "enter") r[1].contentType && (Object.assign(t, ys(u, n)), n = t[n], l = !0);
		else if (r[1]._container) {
			for (a = n, i = void 0; a--;) if (o = u.get(a), o[1].type === "lineEnding" || o[1].type === "lineEndingBlank") o[0] === "enter" && (i && (u.get(i)[1].type = "lineEndingBlank"), o[1].type = "lineEnding", i = a);
			else if (o[1].type !== "linePrefix" && o[1].type !== "listItemIndent") break;
			i && (r[1].end = { ...u.get(i)[1].start }, s = u.slice(i, n), s.unshift(r), u.splice(i, n - i + 1, s));
		}
	}
	return fo(e, 0, 1e400, u.slice(0)), !l;
}
function ys(e, t) {
	let n = e.get(t)[1], r = e.get(t)[2], i = t - 1, a = [], o = n._tokenizer;
	o || (o = r.parser[n.contentType](n.start), n._contentTypeTextTrailing && (o._contentTypeTextTrailing = !0));
	let s = o.events, c = [], l = {}, u, d, f = -1, p = n, m = 0, h = 0, g = [h];
	for (; p;) {
		for (; e.get(++i)[1] !== p;);
		a.push(i), p._tokenizer || (u = r.sliceStream(p), p.next || u.push(null), d && o.defineSkip(p.start), p._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = !0), o.write(u), p._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = void 0)), d = p, p = p.next;
	}
	for (p = n; ++f < s.length;) s[f][0] === "exit" && s[f - 1][0] === "enter" && s[f][1].type === s[f - 1][1].type && s[f][1].start.line !== s[f][1].end.line && (h = f + 1, g.push(h), p._tokenizer = void 0, p.previous = void 0, p = p.next);
	for (o.events = [], p ? (p._tokenizer = void 0, p.previous = void 0) : g.pop(), f = g.length; f--;) {
		let t = s.slice(g[f], g[f + 1]), n = a.pop();
		c.push([n, n + t.length - 1]), e.splice(n, 2, t);
	}
	for (c.reverse(), f = -1; ++f < c.length;) l[m + c[f][0]] = m + c[f][1], m += c[f][1] - c[f][0] - 1;
	return l;
}
// node_modules/micromark-core-commonmark/lib/content.js
var bs = {
	resolve: Ss,
	tokenize: Cs
}, xs = {
	partial: !0,
	tokenize: ws
};
function Ss(e) {
	return vs(e), e;
}
function Cs(e, t) {
	let n;
	return r;
	function r(t) {
		return e.enter("content"), n = e.enter("chunkContent", { contentType: "content" }), i(t);
	}
	function i(t) {
		return t === null ? a(t) : X(t) ? e.check(xs, o, a)(t) : (e.consume(t), i);
	}
	function a(n) {
		return e.exit("chunkContent"), e.exit("content"), t(n);
	}
	function o(t) {
		return e.consume(t), e.exit("chunkContent"), n.next = e.enter("chunkContent", {
			contentType: "content",
			previous: n
		}), n = n.next, i;
	}
}
function ws(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return e.exit("chunkContent"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), $(e, a, "linePrefix");
	}
	function a(i) {
		if (i === null || X(i)) return n(i);
		let a = r.events[r.events.length - 1];
		return !r.parser.constructs.disable.null.includes("codeIndented") && a && a[1].type === "linePrefix" && a[2].sliceSerialize(a[1], !0).length >= 4 ? t(i) : e.interrupt(r.parser.constructs.flow, n, t)(i);
	}
}
// node_modules/micromark-factory-destination/index.js
function Ts(e, t, n, r, i, a, o, s, c) {
	let l = c || 1e400, u = 0;
	return d;
	function d(t) {
		return t === 60 ? (e.enter(r), e.enter(i), e.enter(a), e.consume(t), e.exit(a), f) : t === null || t === 32 || t === 41 || Co(t) ? n(t) : (e.enter(r), e.enter(o), e.enter(s), e.enter("chunkString", { contentType: "string" }), h(t));
	}
	function f(n) {
		return n === 62 ? (e.enter(a), e.consume(n), e.exit(a), e.exit(i), e.exit(r), t) : (e.enter(s), e.enter("chunkString", { contentType: "string" }), p(n));
	}
	function p(t) {
		return t === 62 ? (e.exit("chunkString"), e.exit(s), f(t)) : t === null || t === 60 || X(t) ? n(t) : (e.consume(t), t === 92 ? m : p);
	}
	function m(t) {
		return t === 60 || t === 62 || t === 92 ? (e.consume(t), p) : p(t);
	}
	function h(i) {
		return !u && (i === null || i === 41 || Z(i)) ? (e.exit("chunkString"), e.exit(s), e.exit(o), e.exit(r), t(i)) : u < l && i === 40 ? (e.consume(i), u++, h) : i === 41 ? (e.consume(i), u--, h) : i === null || i === 32 || i === 40 || Co(i) ? n(i) : (e.consume(i), i === 92 ? g : h);
	}
	function g(t) {
		return t === 40 || t === 41 || t === 92 ? (e.consume(t), h) : h(t);
	}
}
// node_modules/micromark-factory-label/index.js
function Es(e, t, n, r, i, a) {
	let o = this, s = 0, c;
	return l;
	function l(t) {
		return e.enter(r), e.enter(i), e.consume(t), e.exit(i), e.enter(a), u;
	}
	function u(l) {
		return s > 999 || l === null || l === 91 || l === 93 && !c || 
		/* c8 ignore next 3 */
		l === 94 && !s && "_hiddenFootnoteSupport" in o.parser.constructs ? n(l) : l === 93 ? (e.exit(a), e.enter(i), e.consume(l), e.exit(i), e.exit(r), t) : X(l) ? (e.enter("lineEnding"), e.consume(l), e.exit("lineEnding"), u) : (e.enter("chunkString", { contentType: "string" }), d(l));
	}
	function d(t) {
		return t === null || t === 91 || t === 93 || X(t) || s++ > 999 ? (e.exit("chunkString"), u(t)) : (e.consume(t), c ||= !Q(t), t === 92 ? f : d);
	}
	function f(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), s++, d) : d(t);
	}
}
// node_modules/micromark-factory-title/index.js
function Ds(e, t, n, r, i, a) {
	let o;
	return s;
	function s(t) {
		return t === 34 || t === 39 || t === 40 ? (e.enter(r), e.enter(i), e.consume(t), e.exit(i), o = t === 40 ? 41 : t, c) : n(t);
	}
	function c(n) {
		return n === o ? (e.enter(i), e.consume(n), e.exit(i), e.exit(r), t) : (e.enter(a), l(n));
	}
	function l(t) {
		return t === o ? (e.exit(a), c(o)) : t === null ? n(t) : X(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), $(e, l, "linePrefix")) : (e.enter("chunkString", { contentType: "string" }), u(t));
	}
	function u(t) {
		return t === o || t === null || X(t) ? (e.exit("chunkString"), l(t)) : (e.consume(t), t === 92 ? d : u);
	}
	function d(t) {
		return t === o || t === 92 ? (e.consume(t), u) : u(t);
	}
}
// node_modules/micromark-factory-whitespace/index.js
function Os(e, t) {
	let n;
	return r;
	function r(i) {
		return X(i) ? (e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), n = !0, r) : Q(i) ? $(e, r, n ? "linePrefix" : "lineSuffix")(i) : t(i);
	}
}
// node_modules/micromark-core-commonmark/lib/definition.js
var ks = {
	name: "definition",
	tokenize: js
}, As = {
	partial: !0,
	tokenize: Ms
};
function js(e, t, n) {
	let r = this, i;
	return a;
	function a(t) {
		return e.enter("definition"), o(t);
	}
	function o(t) {
		return Es.call(r, e, s, n, "definitionLabel", "definitionLabelMarker", "definitionLabelString")(t);
	}
	function s(t) {
		return i = yo(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1)), t === 58 ? (e.enter("definitionMarker"), e.consume(t), e.exit("definitionMarker"), c) : n(t);
	}
	function c(t) {
		return Z(t) ? Os(e, l)(t) : l(t);
	}
	function l(t) {
		return Ts(e, u, n, "definitionDestination", "definitionDestinationLiteral", "definitionDestinationLiteralMarker", "definitionDestinationRaw", "definitionDestinationString")(t);
	}
	function u(t) {
		return e.attempt(As, d, d)(t);
	}
	function d(t) {
		return Q(t) ? $(e, f, "whitespace")(t) : f(t);
	}
	function f(a) {
		return a === null || X(a) ? (e.exit("definition"), r.parser.defined.push(i), t(a)) : n(a);
	}
}
function Ms(e, t, n) {
	return r;
	function r(t) {
		return Z(t) ? Os(e, i)(t) : n(t);
	}
	function i(t) {
		return Ds(e, a, n, "definitionTitle", "definitionTitleMarker", "definitionTitleString")(t);
	}
	function a(t) {
		return Q(t) ? $(e, o, "whitespace")(t) : o(t);
	}
	function o(e) {
		return e === null || X(e) ? t(e) : n(e);
	}
}
// node_modules/micromark-core-commonmark/lib/hard-break-escape.js
var Ns = {
	name: "hardBreakEscape",
	tokenize: Ps
};
function Ps(e, t, n) {
	return r;
	function r(t) {
		return e.enter("hardBreakEscape"), e.consume(t), i;
	}
	function i(r) {
		return X(r) ? (e.exit("hardBreakEscape"), t(r)) : n(r);
	}
}
// node_modules/micromark-core-commonmark/lib/heading-atx.js
var Fs = {
	name: "headingAtx",
	resolve: Is,
	tokenize: Ls
};
function Is(e, t) {
	let n = e.length - 2, r = 3;
	if (e[r][1].type === "whitespace" && (r += 2), n - 2 > r && e[n][1].type === "whitespace" && (n -= 2), e[n][1].type === "atxHeadingSequence" && (r === n - 1 || n - 4 > r && e[n - 2][1].type === "whitespace") && (n -= r + 1 === n ? 2 : 4), n > r) {
		let i = {
			type: "atxHeadingText",
			start: e[r][1].start,
			end: e[n][1].end
		}, a = {
			type: "chunkText",
			start: e[r][1].start,
			end: e[n][1].end,
			contentType: "text"
		};
		fo(e, r, n - r + 1, [
			[
				"enter",
				i,
				t
			],
			[
				"enter",
				a,
				t
			],
			[
				"exit",
				a,
				t
			],
			[
				"exit",
				i,
				t
			]
		]);
	}
	return e;
}
function Ls(e, t, n) {
	let r = 0;
	return i;
	function i(t) {
		return e.enter("atxHeading"), a(t);
	}
	function a(t) {
		return e.enter("atxHeadingSequence"), o(t);
	}
	function o(t) {
		return t === 35 && r++ < 6 ? (e.consume(t), o) : t === null || Z(t) ? (e.exit("atxHeadingSequence"), s(t)) : n(t);
	}
	function s(n) {
		return n === 35 ? (e.enter("atxHeadingSequence"), c(n)) : n === null || X(n) ? (e.exit("atxHeading"), t(n)) : Q(n) ? $(e, s, "whitespace")(n) : (e.enter("atxHeadingText"), l(n));
	}
	function c(t) {
		return t === 35 ? (e.consume(t), c) : (e.exit("atxHeadingSequence"), s(t));
	}
	function l(t) {
		return t === null || t === 35 || Z(t) ? (e.exit("atxHeadingText"), s(t)) : (e.consume(t), l);
	}
}
// node_modules/micromark-util-html-tag-name/index.js
var Rs = /* @__PURE__ */ "address.article.aside.base.basefont.blockquote.body.caption.center.col.colgroup.dd.details.dialog.dir.div.dl.dt.fieldset.figcaption.figure.footer.form.frame.frameset.h1.h2.h3.h4.h5.h6.head.header.hr.html.iframe.legend.li.link.main.menu.menuitem.nav.noframes.ol.optgroup.option.p.param.search.section.summary.table.tbody.td.tfoot.th.thead.title.tr.track.ul".split("."), zs = [
	"pre",
	"script",
	"style",
	"textarea"
], Bs = {
	concrete: !0,
	name: "htmlFlow",
	resolveTo: Hs,
	tokenize: Us
}, Vs = {
	partial: !0,
	tokenize: Ws
};
function Hs(e) {
	let t = e.length;
	for (; t-- && (e[t][0] !== "enter" || e[t][1].type !== "htmlFlow"););
	return t > 1 && e[t - 2][1].type === "linePrefix" && (e[t][1].start = e[t - 2][1].start, e[t + 1][1].start = e[t - 2][1].start, e.splice(t - 2, 2)), e;
}
function Us(e, t, n) {
	let r = this, i, a, o, s, c;
	return l;
	function l(e) {
		return u(e);
	}
	function u(t) {
		return e.enter("htmlFlow"), e.enter("htmlFlowData"), e.consume(t), d;
	}
	function d(s) {
		return s === 33 ? (e.consume(s), f) : s === 47 ? (e.consume(s), a = !0, h) : s === 63 ? (e.consume(s), i = 3, r.interrupt ? t : M) : bo(s) ? (e.consume(s), o = String.fromCharCode(s), g) : n(s);
	}
	function f(a) {
		return a === 45 ? (e.consume(a), i = 2, p) : a === 91 ? (e.consume(a), i = 5, s = 0, m) : bo(a) ? (e.consume(a), i = 4, r.interrupt ? t : M) : n(a);
	}
	function p(i) {
		return i === 45 ? (e.consume(i), r.interrupt ? t : M) : n(i);
	}
	function m(i) {
		return i === "CDATA[".charCodeAt(s++) ? (e.consume(i), s === 6 ? r.interrupt ? t : O : m) : n(i);
	}
	function h(t) {
		return bo(t) ? (e.consume(t), o = String.fromCharCode(t), g) : n(t);
	}
	function g(s) {
		if (s === null || s === 47 || s === 62 || Z(s)) {
			let c = s === 47, l = o.toLowerCase();
			return !c && !a && zs.includes(l) ? (i = 1, r.interrupt ? t(s) : O(s)) : Rs.includes(o.toLowerCase()) ? (i = 6, c ? (e.consume(s), _) : r.interrupt ? t(s) : O(s)) : (i = 7, r.interrupt && !r.parser.lazy[r.now().line] ? n(s) : a ? v(s) : y(s));
		}
		return s === 45 || xo(s) ? (e.consume(s), o += String.fromCharCode(s), g) : n(s);
	}
	function _(i) {
		return i === 62 ? (e.consume(i), r.interrupt ? t : O) : n(i);
	}
	function v(t) {
		return Q(t) ? (e.consume(t), v) : E(t);
	}
	function y(t) {
		return t === 47 ? (e.consume(t), E) : t === 58 || t === 95 || bo(t) ? (e.consume(t), b) : Q(t) ? (e.consume(t), y) : E(t);
	}
	function b(t) {
		return t === 45 || t === 46 || t === 58 || t === 95 || xo(t) ? (e.consume(t), b) : x(t);
	}
	function x(t) {
		return t === 61 ? (e.consume(t), S) : Q(t) ? (e.consume(t), x) : y(t);
	}
	function S(t) {
		return t === null || t === 60 || t === 61 || t === 62 || t === 96 ? n(t) : t === 34 || t === 39 ? (e.consume(t), c = t, C) : Q(t) ? (e.consume(t), S) : w(t);
	}
	function C(t) {
		return t === c ? (e.consume(t), c = null, T) : t === null || X(t) ? n(t) : (e.consume(t), C);
	}
	function w(t) {
		return t === null || t === 34 || t === 39 || t === 47 || t === 60 || t === 61 || t === 62 || t === 96 || Z(t) ? x(t) : (e.consume(t), w);
	}
	function T(e) {
		return e === 47 || e === 62 || Q(e) ? y(e) : n(e);
	}
	function E(t) {
		return t === 62 ? (e.consume(t), D) : n(t);
	}
	function D(t) {
		return t === null || X(t) ? O(t) : Q(t) ? (e.consume(t), D) : n(t);
	}
	function O(t) {
		return t === 45 && i === 2 ? (e.consume(t), A) : t === 60 && i === 1 ? (e.consume(t), j) : t === 62 && i === 4 ? (e.consume(t), ie) : t === 63 && i === 3 ? (e.consume(t), M) : t === 93 && i === 5 ? (e.consume(t), re) : X(t) && (i === 6 || i === 7) ? (e.exit("htmlFlowData"), e.check(Vs, ae, k)(t)) : t === null || X(t) ? (e.exit("htmlFlowData"), k(t)) : (e.consume(t), O);
	}
	function k(t) {
		return e.check(is, ee, ae)(t);
	}
	function ee(t) {
		return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), te;
	}
	function te(t) {
		return t === null || X(t) ? k(t) : (e.enter("htmlFlowData"), O(t));
	}
	function A(t) {
		return t === 45 ? (e.consume(t), M) : O(t);
	}
	function j(t) {
		return t === 47 ? (e.consume(t), o = "", ne) : O(t);
	}
	function ne(t) {
		if (t === 62) {
			let n = o.toLowerCase();
			return zs.includes(n) ? (e.consume(t), ie) : O(t);
		}
		return bo(t) && o.length < 8 ? (e.consume(t), o += String.fromCharCode(t), ne) : O(t);
	}
	function re(t) {
		return t === 93 ? (e.consume(t), M) : O(t);
	}
	function M(t) {
		return t === 62 ? (e.consume(t), ie) : t === 45 && i === 2 ? (e.consume(t), M) : O(t);
	}
	function ie(t) {
		return t === null || X(t) ? (e.exit("htmlFlowData"), ae(t)) : (e.consume(t), ie);
	}
	function ae(n) {
		return e.exit("htmlFlow"), t(n);
	}
}
function Ws(e, t, n) {
	return r;
	function r(r) {
		return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), e.attempt(Jo, t, n);
	}
}
// node_modules/micromark-core-commonmark/lib/html-text.js
var Gs = {
	name: "htmlText",
	tokenize: Ks
};
function Ks(e, t, n) {
	let r = this, i, a, o;
	return s;
	function s(t) {
		return e.enter("htmlText"), e.enter("htmlTextData"), e.consume(t), c;
	}
	function c(t) {
		return t === 33 ? (e.consume(t), l) : t === 47 ? (e.consume(t), x) : t === 63 ? (e.consume(t), y) : bo(t) ? (e.consume(t), w) : n(t);
	}
	function l(t) {
		return t === 45 ? (e.consume(t), u) : t === 91 ? (e.consume(t), a = 0, m) : bo(t) ? (e.consume(t), v) : n(t);
	}
	function u(t) {
		return t === 45 ? (e.consume(t), p) : n(t);
	}
	function d(t) {
		return t === null ? n(t) : t === 45 ? (e.consume(t), f) : X(t) ? (o = d, j(t)) : (e.consume(t), d);
	}
	function f(t) {
		return t === 45 ? (e.consume(t), p) : d(t);
	}
	function p(e) {
		return e === 62 ? A(e) : e === 45 ? f(e) : d(e);
	}
	function m(t) {
		return t === "CDATA[".charCodeAt(a++) ? (e.consume(t), a === 6 ? h : m) : n(t);
	}
	function h(t) {
		return t === null ? n(t) : t === 93 ? (e.consume(t), g) : X(t) ? (o = h, j(t)) : (e.consume(t), h);
	}
	function g(t) {
		return t === 93 ? (e.consume(t), _) : h(t);
	}
	function _(t) {
		return t === 62 ? A(t) : t === 93 ? (e.consume(t), _) : h(t);
	}
	function v(t) {
		return t === null || t === 62 ? A(t) : X(t) ? (o = v, j(t)) : (e.consume(t), v);
	}
	function y(t) {
		return t === null ? n(t) : t === 63 ? (e.consume(t), b) : X(t) ? (o = y, j(t)) : (e.consume(t), y);
	}
	function b(e) {
		return e === 62 ? A(e) : y(e);
	}
	function x(t) {
		return bo(t) ? (e.consume(t), S) : n(t);
	}
	function S(t) {
		return t === 45 || xo(t) ? (e.consume(t), S) : C(t);
	}
	function C(t) {
		return X(t) ? (o = C, j(t)) : Q(t) ? (e.consume(t), C) : A(t);
	}
	function w(t) {
		return t === 45 || xo(t) ? (e.consume(t), w) : t === 47 || t === 62 || Z(t) ? T(t) : n(t);
	}
	function T(t) {
		return t === 47 ? (e.consume(t), A) : t === 58 || t === 95 || bo(t) ? (e.consume(t), E) : X(t) ? (o = T, j(t)) : Q(t) ? (e.consume(t), T) : A(t);
	}
	function E(t) {
		return t === 45 || t === 46 || t === 58 || t === 95 || xo(t) ? (e.consume(t), E) : D(t);
	}
	function D(t) {
		return t === 61 ? (e.consume(t), O) : X(t) ? (o = D, j(t)) : Q(t) ? (e.consume(t), D) : T(t);
	}
	function O(t) {
		return t === null || t === 60 || t === 61 || t === 62 || t === 96 ? n(t) : t === 34 || t === 39 ? (e.consume(t), i = t, k) : X(t) ? (o = O, j(t)) : Q(t) ? (e.consume(t), O) : (e.consume(t), ee);
	}
	function k(t) {
		return t === i ? (e.consume(t), i = void 0, te) : t === null ? n(t) : X(t) ? (o = k, j(t)) : (e.consume(t), k);
	}
	function ee(t) {
		return t === null || t === 34 || t === 39 || t === 60 || t === 61 || t === 96 ? n(t) : t === 47 || t === 62 || Z(t) ? T(t) : (e.consume(t), ee);
	}
	function te(e) {
		return e === 47 || e === 62 || Z(e) ? T(e) : n(e);
	}
	function A(r) {
		return r === 62 ? (e.consume(r), e.exit("htmlTextData"), e.exit("htmlText"), t) : n(r);
	}
	function j(t) {
		return e.exit("htmlTextData"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), ne;
	}
	function ne(t) {
		return Q(t) ? $(e, re, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : re(t);
	}
	function re(t) {
		return e.enter("htmlTextData"), o(t);
	}
}
// node_modules/micromark-core-commonmark/lib/label-end.js
var qs = {
	name: "labelEnd",
	resolveAll: Zs,
	resolveTo: Qs,
	tokenize: $s
}, Js = { tokenize: ec }, Ys = { tokenize: tc }, Xs = { tokenize: nc };
function Zs(e) {
	let t = -1, n = [];
	for (; ++t < e.length;) {
		let r = e[t][1];
		if (n.push(e[t]), r.type === "labelImage" || r.type === "labelLink" || r.type === "labelEnd") {
			let e = r.type === "labelImage" ? 4 : 2;
			r.type = "data", t += e;
		}
	}
	return e.length !== n.length && fo(e, 0, e.length, n), e;
}
function Qs(e, t) {
	let n = e.length, r = 0, i, a, o;
	for (; n--;) {
		let t = e[n][1];
		if (i) {
			if (t.type === "link" || t.type === "labelLink" && t._inactive) break;
			e[n][0] === "enter" && t.type === "labelLink" && (t._inactive = !0);
		} else if (a) {
			if (e[n][0] === "enter" && (t.type === "labelImage" || t.type === "labelLink") && !t._balanced && (i = n, t.type !== "labelLink")) {
				r = 2;
				break;
			}
		} else t.type === "labelEnd" && (a = n);
	}
	let s = {
		type: e[i][1].type === "labelLink" ? "link" : "image",
		start: { ...e[i][1].start },
		end: { ...e[e.length - 1][1].end }
	}, c = {
		type: "label",
		start: { ...e[i][1].start },
		end: { ...e[a][1].end }
	}, l = {
		type: "labelText",
		start: { ...e[i + r + 2][1].end },
		end: { ...e[a - 2][1].start }
	};
	return o = [[
		"enter",
		s,
		t
	], [
		"enter",
		c,
		t
	]], o = po(o, e.slice(i + 1, i + r + 3)), o = po(o, [[
		"enter",
		l,
		t
	]]), o = po(o, Vo(t.parser.constructs.insideSpan.null, e.slice(i + r + 4, a - 3), t)), o = po(o, [
		[
			"exit",
			l,
			t
		],
		e[a - 2],
		e[a - 1],
		[
			"exit",
			c,
			t
		]
	]), o = po(o, e.slice(a + 1)), o = po(o, [[
		"exit",
		s,
		t
	]]), fo(e, i, e.length, o), e;
}
function $s(e, t, n) {
	let r = this, i = r._labelStarts, a, o;
	if (i) {
		for (; i.length > 0 && i[i.length - 1]._balanced;) i.pop();
		a = i[i.length - 1];
	}
	return s;
	function s(t) {
		return a ? a._inactive ? d(t) : (o = r.parser.defined.includes(yo(r.sliceSerialize({
			start: a.end,
			end: r.now()
		}))), e.enter("labelEnd"), e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), e.exit("labelEnd"), c) : n(t);
	}
	function c(t) {
		return t === 40 ? e.attempt(Js, u, o ? u : d)(t) : t === 91 ? e.attempt(Ys, u, o ? l : d)(t) : o ? u(t) : d(t);
	}
	function l(t) {
		return e.attempt(Xs, u, d)(t);
	}
	function u(e) {
		return i.pop(), t(e);
	}
	function d(e) {
		return a._balanced = !0, n(e);
	}
}
function ec(e, t, n) {
	return r;
	function r(t) {
		return e.enter("resource"), e.enter("resourceMarker"), e.consume(t), e.exit("resourceMarker"), i;
	}
	function i(t) {
		return Z(t) ? Os(e, a)(t) : a(t);
	}
	function a(t) {
		return t === 41 ? u(t) : Ts(e, o, s, "resourceDestination", "resourceDestinationLiteral", "resourceDestinationLiteralMarker", "resourceDestinationRaw", "resourceDestinationString", 32)(t);
	}
	function o(t) {
		return Z(t) ? Os(e, c)(t) : u(t);
	}
	function s(e) {
		return n(e);
	}
	function c(t) {
		return t === 34 || t === 39 || t === 40 ? Ds(e, l, n, "resourceTitle", "resourceTitleMarker", "resourceTitleString")(t) : u(t);
	}
	function l(t) {
		return Z(t) ? Os(e, u)(t) : u(t);
	}
	function u(r) {
		return r === 41 ? (e.enter("resourceMarker"), e.consume(r), e.exit("resourceMarker"), e.exit("resource"), t) : n(r);
	}
}
function tc(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return Es.call(r, e, a, o, "reference", "referenceMarker", "referenceString")(t);
	}
	function a(e) {
		return r.parser.defined.includes(yo(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1))) ? t(e) : n(e);
	}
	function o(e) {
		return n(e);
	}
}
function nc(e, t, n) {
	return r;
	function r(t) {
		return e.enter("reference"), e.enter("referenceMarker"), e.consume(t), e.exit("referenceMarker"), i;
	}
	function i(r) {
		return r === 93 ? (e.enter("referenceMarker"), e.consume(r), e.exit("referenceMarker"), e.exit("reference"), t) : n(r);
	}
}
// node_modules/micromark-core-commonmark/lib/label-start-image.js
var rc = {
	name: "labelStartImage",
	resolveAll: qs.resolveAll,
	tokenize: ic
};
function ic(e, t, n) {
	let r = this, i;
	return a;
	function a(t) {
		return e.enter("labelImage"), e.enter("labelImageMarker"), e.consume(t), e.exit("labelImageMarker"), o;
	}
	function o(t) {
		return t === 91 ? (e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), i = e.exit("labelImage"), s) : n(t);
	}
	function s(e) {
		return e === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(e) : (r._labelStarts = r._labelStarts || [], r._labelStarts.push(i), t(e));
	}
}
// node_modules/micromark-core-commonmark/lib/label-start-link.js
var ac = {
	name: "labelStartLink",
	resolveAll: qs.resolveAll,
	tokenize: oc
};
function oc(e, t, n) {
	let r = this, i;
	return a;
	function a(t) {
		return e.enter("labelLink"), e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), i = e.exit("labelLink"), o;
	}
	function o(e) {
		return e === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(e) : (r._labelStarts = r._labelStarts || [], r._labelStarts.push(i), t(e));
	}
}
// node_modules/micromark-core-commonmark/lib/line-ending.js
var sc = {
	name: "lineEnding",
	tokenize: cc
};
function cc(e, t) {
	return n;
	function n(n) {
		return e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), $(e, t, "linePrefix");
	}
}
// node_modules/micromark-core-commonmark/lib/thematic-break.js
var lc = {
	name: "thematicBreak",
	tokenize: uc
};
function uc(e, t, n) {
	let r = 0, i;
	return a;
	function a(t) {
		return e.enter("thematicBreak"), o(t);
	}
	function o(e) {
		return i = e, s(e);
	}
	function s(a) {
		return a === i ? (e.enter("thematicBreakSequence"), c(a)) : r >= 3 && (a === null || X(a)) ? (e.exit("thematicBreak"), t(a)) : n(a);
	}
	function c(t) {
		return t === i ? (e.consume(t), r++, c) : (e.exit("thematicBreakSequence"), Q(t) ? $(e, s, "whitespace")(t) : s(t));
	}
}
// node_modules/micromark-core-commonmark/lib/list.js
var dc = {
	continuation: { tokenize: hc },
	exit: _c,
	name: "list",
	tokenize: mc
}, fc = {
	partial: !0,
	tokenize: vc
}, pc = {
	partial: !0,
	tokenize: gc
};
function mc(e, t, n) {
	let r = this, i = r.events[r.events.length - 1], a = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0, o = 0;
	return s;
	function s(t) {
		let i = r.containerState.type || (t === 42 || t === 43 || t === 45 ? "listUnordered" : "listOrdered");
		if (i === "listUnordered" ? !r.containerState.marker || t === r.containerState.marker : wo(t)) {
			if (r.containerState.type || (r.containerState.type = i, e.enter(i, { _container: !0 })), i === "listUnordered") return e.enter("listItemPrefix"), t === 42 || t === 45 ? e.check(lc, n, l)(t) : l(t);
			if (!r.interrupt || t === 49) return e.enter("listItemPrefix"), e.enter("listItemValue"), c(t);
		}
		return n(t);
	}
	function c(t) {
		return wo(t) && ++o < 10 ? (e.consume(t), c) : (!r.interrupt || o < 2) && (r.containerState.marker ? t === r.containerState.marker : t === 41 || t === 46) ? (e.exit("listItemValue"), l(t)) : n(t);
	}
	function l(t) {
		return e.enter("listItemMarker"), e.consume(t), e.exit("listItemMarker"), r.containerState.marker = r.containerState.marker || t, e.check(Jo, r.interrupt ? n : u, e.attempt(fc, f, d));
	}
	function u(e) {
		return r.containerState.initialBlankLine = !0, a++, f(e);
	}
	function d(t) {
		return Q(t) ? (e.enter("listItemPrefixWhitespace"), e.consume(t), e.exit("listItemPrefixWhitespace"), f) : n(t);
	}
	function f(n) {
		return r.containerState.size = a + r.sliceSerialize(e.exit("listItemPrefix"), !0).length, t(n);
	}
}
function hc(e, t, n) {
	let r = this;
	return r.containerState._closeFlow = void 0, e.check(Jo, i, a);
	function i(n) {
		return r.containerState.furtherBlankLines = r.containerState.furtherBlankLines || r.containerState.initialBlankLine, $(e, t, "listItemIndent", r.containerState.size + 1)(n);
	}
	function a(n) {
		return r.containerState.furtherBlankLines || !Q(n) ? (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, o(n)) : (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, e.attempt(pc, t, o)(n));
	}
	function o(i) {
		return r.containerState._closeFlow = !0, r.interrupt = void 0, $(e, e.attempt(dc, t, n), "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(i);
	}
}
function gc(e, t, n) {
	let r = this;
	return $(e, i, "listItemIndent", r.containerState.size + 1);
	function i(e) {
		let i = r.events[r.events.length - 1];
		return i && i[1].type === "listItemIndent" && i[2].sliceSerialize(i[1], !0).length === r.containerState.size ? t(e) : n(e);
	}
}
function _c(e) {
	e.exit(this.containerState.type);
}
function vc(e, t, n) {
	let r = this;
	return $(e, i, "listItemPrefixWhitespace", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 5);
	function i(e) {
		let i = r.events[r.events.length - 1];
		return !Q(e) && i && i[1].type === "listItemPrefixWhitespace" ? t(e) : n(e);
	}
}
// node_modules/micromark-core-commonmark/lib/setext-underline.js
var yc = {
	name: "setextUnderline",
	resolveTo: bc,
	tokenize: xc
};
function bc(e, t) {
	let n = new Po(), r = e.length, i, a, o;
	for (; r--;) if (e[r][0] === "enter") {
		if (e[r][1].type === "content") {
			i = r;
			break;
		}
		e[r][1].type === "paragraph" && (a = r);
	} else e[r][1].type === "content" && n.add(r, 1, []), !o && e[r][1].type === "definition" && (o = r);
	let s = {
		type: "setextHeading",
		start: { ...e[i][1].start },
		end: { ...e[e.length - 1][1].end }
	};
	return e[a][1].type = "setextHeadingText", o ? (n.add(a, 0, [[
		"enter",
		s,
		t
	]]), n.add(o + 1, 0, [[
		"exit",
		e[i][1],
		t
	]]), e[i][1].end = { ...e[o][1].end }) : e[i][1] = s, n.add(e.length, 0, [[
		"exit",
		s,
		t
	]]), n.consume(e), e;
}
function xc(e, t, n) {
	let r = this, i;
	return a;
	function a(t) {
		let a = r.events.length, s;
		for (; a--;) if (r.events[a][1].type !== "lineEnding" && r.events[a][1].type !== "linePrefix" && r.events[a][1].type !== "content") {
			s = r.events[a][1].type === "paragraph";
			break;
		}
		return !r.parser.lazy[r.now().line] && (r.interrupt || s) ? (e.enter("setextHeadingLine"), i = t, o(t)) : n(t);
	}
	function o(t) {
		return e.enter("setextHeadingLineSequence"), s(t);
	}
	function s(t) {
		return t === i ? (e.consume(t), s) : (e.exit("setextHeadingLineSequence"), Q(t) ? $(e, c, "lineSuffix")(t) : c(t));
	}
	function c(r) {
		return r === null || X(r) ? (e.exit("setextHeadingLine"), t(r)) : n(r);
	}
}
// node_modules/micromark/lib/initialize/flow.js
var Sc = { tokenize: Cc };
function Cc(e) {
	let t = this, n = e.attempt(Jo, r, e.attempt(this.parser.constructs.flowInitial, i, $(e, e.attempt(this.parser.constructs.flow, i, e.attempt(bs, i)), "linePrefix")));
	return n;
	function r(r) {
		if (r === null) e.consume(r);
		else return e.enter("lineEndingBlank"), e.consume(r), e.exit("lineEndingBlank"), t.currentConstruct = void 0, n;
	}
	function i(r) {
		if (r === null) e.consume(r);
		else return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), t.currentConstruct = void 0, n;
	}
}
// node_modules/micromark/lib/initialize/text.js
var wc = { resolveAll: Oc() }, Tc = Dc("string"), Ec = Dc("text");
function Dc(e) {
	return {
		resolveAll: Oc(e === "text" ? kc : void 0),
		tokenize: t
	};
	function t(t) {
		let n = this, r = this.parser.constructs[e], i = t.attempt(r, a, o);
		return a;
		function a(e) {
			return c(e) ? i(e) : o(e);
		}
		function o(e) {
			if (e === null) t.consume(e);
			else return t.enter("data"), t.consume(e), s;
		}
		function s(e) {
			return c(e) ? (t.exit("data"), i(e)) : (t.consume(e), s);
		}
		function c(e) {
			if (e === null) return !0;
			let t = r[e], i = -1;
			if (t) for (; ++i < t.length;) {
				let e = t[i];
				if (!e.previous || e.previous.call(n, n.previous)) return !0;
			}
			return !1;
		}
	}
}
function Oc(e) {
	return t;
	function t(t, n) {
		let r = -1, i;
		for (; ++r <= t.length;) i === void 0 ? t[r] && t[r][1].type === "data" && (i = r, r++) : t[r] && t[r][1].type === "data" || (r !== i + 2 && (t[i][1].end = t[r - 1][1].end, t.splice(i + 2, r - i - 2), r = i + 2), i = void 0);
		return e ? e(t, n) : t;
	}
}
function kc(e, t) {
	let n = new Po(), r = 0;
	for (; ++r <= e.length;) if ((r === e.length || e[r][1].type === "lineEnding") && e[r - 1][1].type === "data") {
		let i = e[r - 1][1], a = t.sliceStream(i), o = a.length, s = -1, c = 0, l;
		for (; o--;) {
			let e = a[o];
			if (typeof e == "string") {
				for (s = e.length; e.charCodeAt(s - 1) === 32;) c++, s--;
				if (s) break;
				s = -1;
			} else if (e === -2) l = !0, c++;
			else if (e !== -1) {
				o++;
				break;
			}
		}
		if (t._contentTypeTextTrailing && r === e.length && (c = 0), c) {
			let a = {
				type: r === e.length || l || c < 2 ? "lineSuffix" : "hardBreakTrailing",
				start: {
					_bufferIndex: o ? s : i.start._bufferIndex + s,
					_index: i.start._index + o,
					line: i.end.line,
					column: i.end.column - c,
					offset: i.end.offset - c
				},
				end: { ...i.end }
			};
			i.end = { ...a.start }, i.start.offset === i.end.offset ? Object.assign(i, a) : n.add(r, 0, [[
				"enter",
				a,
				t
			], [
				"exit",
				a,
				t
			]]);
		}
		r++;
	}
	return n.consume(e), e;
}
// node_modules/micromark/lib/constructs.js
var Ac = /* @__PURE__ */ Ze({
	attentionMarkers: () => Rc,
	contentInitial: () => Mc,
	disable: () => zc,
	document: () => jc,
	flow: () => Pc,
	flowInitial: () => Nc,
	insideSpan: () => Lc,
	string: () => Fc,
	text: () => Ic
}), jc = {
	42: dc,
	43: dc,
	45: dc,
	48: dc,
	49: dc,
	50: dc,
	51: dc,
	52: dc,
	53: dc,
	54: dc,
	55: dc,
	56: dc,
	57: dc,
	62: Xo
}, Mc = { 91: ks }, Nc = {
	[-2]: cs,
	[-1]: cs,
	32: cs
}, Pc = {
	35: Fs,
	42: lc,
	45: [yc, lc],
	60: Bs,
	61: yc,
	95: lc,
	96: os,
	126: os
}, Fc = {
	38: ns,
	92: es
}, Ic = {
	[-5]: sc,
	[-4]: sc,
	[-3]: sc,
	33: rc,
	38: ns,
	42: Ho,
	60: [Ko, Gs],
	91: ac,
	92: [Ns, es],
	93: qs,
	95: Ho,
	96: fs
}, Lc = { null: [Ho, wc] }, Rc = { null: [42, 95] }, zc = { null: [] };
// node_modules/micromark/lib/create-tokenizer.js
function Bc(e, t, n) {
	let r = {
		_bufferIndex: -1,
		_index: 0,
		line: n && n.line || 1,
		column: n && n.column || 1,
		offset: n && n.offset || 0
	}, i = {}, a = [], o = [], s = [], c = {
		attempt: C(x),
		check: C(S),
		consume: v,
		enter: y,
		exit: b,
		interrupt: C(S, { interrupt: !0 })
	}, l = {
		code: null,
		containerState: {},
		defineSkip: h,
		events: [],
		now: m,
		parser: e,
		previous: null,
		sliceSerialize: f,
		sliceStream: p,
		write: d
	}, u = t.tokenize.call(l, c);
	return t.resolveAll && a.push(t), l;
	function d(e) {
		return o = po(o, e), g(), o[o.length - 1] === null ? (w(t, 0), l.events = Vo(a, l.events, l), l.events) : [];
	}
	function f(e, t) {
		return Hc(p(e), t);
	}
	function p(e) {
		return Vc(o, e);
	}
	function m() {
		let { _bufferIndex: e, _index: t, line: n, column: i, offset: a } = r;
		return {
			_bufferIndex: e,
			_index: t,
			line: n,
			column: i,
			offset: a
		};
	}
	function h(e) {
		i[e.line] = e.column, E();
	}
	function g() {
		for (; r._index < o.length;) {
			let e = o[r._index];
			if (typeof e == "string") {
				let t = r._index;
				for (r._bufferIndex < 0 && (r._bufferIndex = 0); r._index === t && r._bufferIndex < e.length;) _(e.charCodeAt(r._bufferIndex));
			} else _(e);
		}
	}
	function _(e) {
		u = u(e);
	}
	function v(e) {
		X(e) ? (r.line++, r.column = 1, r.offset += e === -3 ? 2 : 1, E()) : e !== -1 && (r.column++, r.offset++), r._bufferIndex < 0 ? r._index++ : (r._bufferIndex++, r._bufferIndex === o[r._index].length && (r._bufferIndex = -1, r._index++)), l.previous = e;
	}
	function y(e, t) {
		let n = t || {};
		return n.type = e, n.start = m(), l.events.push([
			"enter",
			n,
			l
		]), s.push(n), n;
	}
	function b(e) {
		let t = s.pop();
		return t.end = m(), l.events.push([
			"exit",
			t,
			l
		]), t;
	}
	function x(e, t) {
		w(e, t.from);
	}
	function S(e, t) {
		t.restore();
	}
	function C(e, t) {
		return n;
		function n(n, r, i) {
			let a, o, s, u;
			return Array.isArray(n) ? f(n) : "tokenize" in n ? f([n]) : d(n);
			function d(e) {
				return t;
				function t(t) {
					let n = t !== null && e[t], r = t !== null && e.null;
					return f([...Array.isArray(n) ? n : n ? [n] : [], ...Array.isArray(r) ? r : r ? [r] : []])(t);
				}
			}
			function f(e) {
				return a = e, o = 0, e.length === 0 ? i : p(e[o]);
			}
			function p(e) {
				return n;
				function n(n) {
					return u = T(), s = e, e.partial || (l.currentConstruct = e), e.name && l.parser.constructs.disable.null.includes(e.name) ? h(n) : e.tokenize.call(t ? Object.assign(Object.create(l), t) : l, c, m, h)(n);
				}
			}
			function m(t) {
				return e(s, u), r;
			}
			function h(e) {
				return u.restore(), ++o < a.length ? p(a[o]) : i;
			}
		}
	}
	function w(e, t) {
		e.resolveAll && !a.includes(e) && a.push(e), e.resolve && fo(l.events, t, l.events.length - t, e.resolve(l.events.slice(t), l)), e.resolveTo && (l.events = e.resolveTo(l.events, l));
	}
	function T() {
		let e = m(), t = l.previous, n = l.currentConstruct, i = l.events.length, a = Array.from(s);
		return {
			from: i,
			restore: o
		};
		function o() {
			r = e, l.previous = t, l.currentConstruct = n, l.events.length = i, s = a, E();
		}
	}
	function E() {
		r.line in i && r.column < 2 && (r.column = i[r.line], r.offset += i[r.line] - 1);
	}
}
function Vc(e, t) {
	let n = t.start._index, r = t.start._bufferIndex, i = t.end._index, a = t.end._bufferIndex, o;
	if (n === i) o = [e[n].slice(r, a)];
	else {
		if (o = e.slice(n, i), r > -1) {
			let e = o[0];
			typeof e == "string" ? o[0] = e.slice(r) : o.shift();
		}
		a > 0 && o.push(e[i].slice(0, a));
	}
	return o;
}
function Hc(e, t) {
	let n = -1, r = [], i;
	for (; ++n < e.length;) {
		let a = e[n], o;
		if (typeof a == "string") o = a;
		else switch (a) {
			case -5:
				o = "\r";
				break;
			case -4:
				o = "\n";
				break;
			case -3:
				o = "\r\n";
				break;
			case -2:
				o = t ? " " : "	";
				break;
			case -1:
				if (!t && i) continue;
				o = " ";
				break;
			default: o = String.fromCharCode(a);
		}
		i = a === -2, r.push(o);
	}
	return r.join("");
}
// node_modules/micromark/lib/parse.js
function Uc(e) {
	let t = {
		constructs: ho([Ac, ...(e || {}).extensions || []]),
		content: n(Mo),
		defined: [],
		document: n(Io),
		flow: n(Sc),
		lazy: {},
		string: n(Tc),
		text: n(Ec)
	};
	return t;
	function n(e) {
		return n;
		function n(n) {
			return Bc(t, e, n);
		}
	}
}
// node_modules/micromark/lib/postprocess.js
function Wc(e) {
	for (; !vs(e););
	return e;
}
// node_modules/micromark/lib/preprocess.js
var Gc = /[\0\t\n\r]/g;
function Kc() {
	let e = 1, t = "", n = !0, r;
	return i;
	function i(i, a, o) {
		i = t + (typeof i == "string" ? i.toString() : new TextDecoder(a || void 0).decode(i));
		let s = [], c = 0;
		for (t = "", n &&= (i.charCodeAt(0) === 65279 && c++, void 0); c < i.length;) {
			Gc.lastIndex = c;
			let n = Gc.exec(i), a = n && n.index !== void 0 ? n.index : i.length, o = i.charCodeAt(a);
			if (!n) {
				t = i.slice(c);
				break;
			}
			if (o === 10 && c === a && r) s.push(-3), r = void 0;
			else switch (r &&= (s.push(-5), void 0), c < a && (s.push(i.slice(c, a)), e += a - c), o) {
				case 0:
					s.push(65533), e++;
					break;
				case 9: {
					let t = Math.ceil(e / 4) * 4;
					for (s.push(-2); e++ < t;) s.push(-1);
					break;
				}
				case 10:
					s.push(-4), e = 1;
					break;
				default: r = !0, e = 1;
			}
			c = a + 1;
		}
		return o && (r && s.push(-5), t && s.push(t), s.push(null)), s;
	}
}
// node_modules/micromark-util-decode-string/index.js
var qc = /\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;
function Jc(e) {
	return e.replace(qc, Yc);
}
function Yc(e, t, n) {
	if (t) return t;
	if (n.charCodeAt(0) === 35) {
		let e = n.charCodeAt(1), t = e === 120 || e === 88;
		return vo(n.slice(t ? 2 : 1), t ? 16 : 10);
	}
	return uo(n) || e;
}
// node_modules/mdast-util-from-markdown/lib/index.js
var Xc = {}.hasOwnProperty;
function Zc(e, t, n) {
	return t && typeof t == "object" && (n = t, t = void 0), Qc(n)(Wc(Uc(n).document().write(Kc()(e, t, !0))));
}
function Qc(e) {
	let t = {
		afterExit: [],
		beforeEnter: [],
		transforms: [],
		canContainEols: [
			"emphasis",
			"fragment",
			"heading",
			"paragraph",
			"strong"
		],
		enter: {
			autolink: o(ye),
			autolinkProtocol: E,
			autolinkEmail: E,
			atxHeading: o(he),
			blockQuote: o(P),
			characterEscape: E,
			characterReference: E,
			codeFenced: o(F),
			codeFencedFenceInfo: s,
			codeFencedFenceMeta: s,
			codeIndented: o(F, s),
			codeText: o(I, s),
			codeTextData: E,
			data: E,
			codeFlowValue: E,
			definition: o(pe),
			definitionDestinationString: s,
			definitionLabelString: s,
			definitionTitleString: s,
			emphasis: o(me),
			hardBreakEscape: o(ge),
			hardBreakTrailing: o(ge),
			htmlFlow: o(_e, s),
			htmlFlowData: E,
			htmlText: o(_e, s),
			htmlTextData: E,
			image: o(ve),
			label: s,
			link: o(ye),
			listItem: o(xe),
			listItemValue: p,
			listOrdered: o(be, f),
			listUnordered: o(be),
			paragraph: o(Se),
			reference: oe,
			referenceString: s,
			resourceDestinationString: s,
			resourceTitleString: s,
			setextHeading: o(he),
			strong: o(Ce),
			thematicBreak: o(Te)
		},
		exit: {
			atxHeading: l(),
			atxHeadingSequence: S,
			autolink: l(),
			autolinkEmail: fe,
			autolinkProtocol: de,
			blockQuote: l(),
			characterEscapeValue: D,
			characterReferenceMarkerHexadecimal: ce,
			characterReferenceMarkerNumeric: ce,
			characterReferenceValue: le,
			characterReference: ue,
			codeFenced: l(_),
			codeFencedFence: g,
			codeFencedFenceInfo: m,
			codeFencedFenceMeta: h,
			codeFlowValue: D,
			codeIndented: l(v),
			codeText: l(A),
			codeTextData: D,
			data: D,
			definition: l(),
			definitionDestinationString: x,
			definitionLabelString: y,
			definitionTitleString: b,
			emphasis: l(),
			hardBreakEscape: l(k),
			hardBreakTrailing: l(k),
			htmlFlow: l(ee),
			htmlFlowData: D,
			htmlText: l(te),
			htmlTextData: D,
			image: l(ne),
			label: M,
			labelText: re,
			lineEnding: O,
			link: l(j),
			listItem: l(),
			listOrdered: l(),
			listUnordered: l(),
			paragraph: l(),
			referenceString: se,
			resourceDestinationString: ie,
			resourceTitleString: ae,
			resource: N,
			setextHeading: l(T),
			setextHeadingLineSequence: w,
			setextHeadingText: C,
			strong: l(),
			thematicBreak: l()
		}
	};
	el(t, (e || {}).mdastExtensions || []);
	let n = {};
	return r;
	function r(e) {
		let r = {
			type: "root",
			children: [],
			position: void 0
		}, o = {
			stack: [r],
			tokenStack: [],
			config: t,
			enter: c,
			exit: u,
			buffer: s,
			resume: d,
			data: n
		}, l = [], f = [], p = -1;
		for (; ++p < e.length;) f.push(e[p]), (e[p][1].type === "listOrdered" || e[p][1].type === "listUnordered") && (e[p][0] === "enter" ? l.push(f.length - 1) : a(f, l.pop()));
		for (e = f, p = -1; ++p < e.length;) {
			let n = t[e[p][0]];
			e[p][0] === "enter" && t.beforeEnter.length > 0 && i(t.beforeEnter, {
				...o,
				sliceSerialize: e[p][2].sliceSerialize
			}, e[p][1]), Xc.call(n, e[p][1].type) && n[e[p][1].type].call({
				...o,
				sliceSerialize: e[p][2].sliceSerialize
			}, e[p][1]), e[p][0] === "exit" && t.afterExit.length > 0 && i(t.afterExit, {
				...o,
				sliceSerialize: e[p][2].sliceSerialize
			}, e[p][1]);
		}
		if (o.tokenStack.length > 0) {
			let e = o.tokenStack[o.tokenStack.length - 1];
			(e[1] || nl).call(o, void 0, e[0]);
		}
		for (r.position = {
			start: $c(e.length > 0 ? e[0][1].start : {
				line: 1,
				column: 1,
				offset: 0
			}),
			end: $c(e.length > 0 ? e[e.length - 2][1].end : {
				line: 1,
				column: 1,
				offset: 0
			})
		}, p = -1; ++p < t.transforms.length;) r = t.transforms[p](r) || r;
		return r;
	}
	function i(e, t, n) {
		let r = -1;
		for (; ++r < e.length;) e[r].call(t, n);
	}
	function a(e, t) {
		let n = e.length - 1, r = t - 1, i = -1, a = !1, o, s, c, l, u = [];
		for (; ++r <= n;) {
			let t = e[r];
			switch (t[1].type) {
				case "listUnordered":
				case "listOrdered":
				case "blockQuote":
					t[0] === "enter" ? i++ : i--, l = void 0;
					break;
				case "lineEndingBlank":
					t[0] === "enter" && (o && !l && !i && !c && (c = r), l = void 0);
					break;
				case "linePrefix":
				case "listItemValue":
				case "listItemMarker":
				case "listItemPrefix":
				case "listItemPrefixWhitespace": break;
				default: l = void 0;
			}
			if (!i && t[0] === "enter" && t[1].type === "listItemPrefix" || i === -1 && t[0] === "exit" && (t[1].type === "listUnordered" || t[1].type === "listOrdered")) {
				if (o) {
					let n = r;
					for (s = void 0; n--;) {
						let t = e[n];
						if (t[1].type === "lineEnding" || t[1].type === "lineEndingBlank") {
							if (t[0] === "exit") continue;
							s && (e[s][1].type = "lineEndingBlank", a = !0), t[1].type = "lineEnding", s = n;
						} else if (t[1].type !== "linePrefix" && t[1].type !== "blockQuotePrefix" && t[1].type !== "blockQuotePrefixWhitespace" && t[1].type !== "blockQuoteMarker" && t[1].type !== "listItemIndent") break;
					}
					c && (!s || c < s) && (o._spread = !0), o.end = Object.assign({}, s ? e[s][1].start : t[1].end), u.push({
						at: s || r,
						event: [
							"exit",
							o,
							t[2]
						]
					});
				}
				if (t[1].type === "listItemPrefix") {
					let e = {
						type: "listItem",
						_spread: !1,
						start: Object.assign({}, t[1].start),
						end: void 0
					};
					o = e, u.push({
						at: r,
						event: [
							"enter",
							e,
							t[2]
						]
					}), c = void 0, l = !0;
				}
			}
		}
		let d = e.splice(t), f = 0;
		for (r = -1; ++r < d.length;) {
			for (; f < u.length && u[f].at === t + r;) e.push(u[f++].event);
			e.push(d[r]);
		}
		e[t][1]._spread = a;
	}
	function o(e, t) {
		return n;
		function n(n) {
			c.call(this, e(n), n), t && t.call(this, n);
		}
	}
	function s() {
		this.stack.push({
			type: "fragment",
			children: []
		});
	}
	function c(e, t, n) {
		this.stack[this.stack.length - 1].children.push(e), this.stack.push(e), this.tokenStack.push([t, n || void 0]), e.position = {
			start: $c(t.start),
			end: void 0
		};
	}
	function l(e) {
		return t;
		function t(t) {
			e && e.call(this, t), u.call(this, t);
		}
	}
	function u(e, t) {
		let n = this.stack.pop(), r = this.tokenStack.pop();
		if (!r) throw Error("Cannot close `" + e.type + "` (" + Sa({
			start: e.start,
			end: e.end
		}) + "): it’s not open");
		r[0].type !== e.type && (t ? t.call(this, e, r[0]) : (r[1] || nl).call(this, e, r[0])), n.position.end = $c(e.end);
	}
	function d() {
		return ao(this.stack.pop());
	}
	function f() {
		this.data.expectingFirstListItemValue = !0;
	}
	function p(e) {
		if (this.data.expectingFirstListItemValue) {
			let t = this.stack[this.stack.length - 2];
			t.start = Number.parseInt(this.sliceSerialize(e), 10), this.data.expectingFirstListItemValue = void 0;
		}
	}
	function m() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.lang = e;
	}
	function h() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.meta = e;
	}
	function g() {
		this.data.flowCodeInside || (this.buffer(), this.data.flowCodeInside = !0);
	}
	function _() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), this.data.flowCodeInside = void 0;
	}
	function v() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e.replace(/(\r?\n|\r)$/g, "");
	}
	function y(e) {
		let t = this.resume(), n = this.stack[this.stack.length - 1];
		n.label = t, n.identifier = yo(this.sliceSerialize(e)).toLowerCase();
	}
	function b() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.title = e;
	}
	function x() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.url = e;
	}
	function S(e) {
		let t = this.stack[this.stack.length - 1];
		t.depth ||= this.sliceSerialize(e).length;
	}
	function C() {
		this.data.setextHeadingSlurpLineEnding = !0;
	}
	function w(e) {
		let t = this.stack[this.stack.length - 1];
		t.depth = this.sliceSerialize(e).codePointAt(0) === 61 ? 1 : 2;
	}
	function T() {
		this.data.setextHeadingSlurpLineEnding = void 0;
	}
	function E(e) {
		let t = this.stack[this.stack.length - 1].children, n = t[t.length - 1];
		n && n.type === "text" || (n = we(), n.position = {
			start: $c(e.start),
			end: void 0
		}, t.push(n)), this.stack.push(n);
	}
	function D(e) {
		let t = this.stack.pop();
		t.value += this.sliceSerialize(e), t.position.end = $c(e.end);
	}
	function O(e) {
		let n = this.stack[this.stack.length - 1];
		if (this.data.atHardBreak) {
			let t = n.children[n.children.length - 1];
			t.position.end = $c(e.end), this.data.atHardBreak = void 0;
		} else !this.data.setextHeadingSlurpLineEnding && t.canContainEols.includes(n.type) && (E.call(this, e), D.call(this, e));
	}
	function k() {
		this.data.atHardBreak = !0;
	}
	function ee() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e;
	}
	function te() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e;
	}
	function A() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.value = e;
	}
	function j() {
		let e = this.stack[this.stack.length - 1];
		if (this.data.inReference) {
			let t = this.data.referenceType || "shortcut";
			e.type += "Reference", e.referenceType = t, delete e.url, delete e.title;
		} else delete e.identifier, delete e.label;
		this.data.referenceType = void 0;
	}
	function ne() {
		let e = this.stack[this.stack.length - 1];
		if (this.data.inReference) {
			let t = this.data.referenceType || "shortcut";
			e.type += "Reference", e.referenceType = t, delete e.url, delete e.title;
		} else delete e.identifier, delete e.label;
		this.data.referenceType = void 0;
	}
	function re(e) {
		let t = this.sliceSerialize(e), n = this.stack[this.stack.length - 2];
		n.label = Jc(t), n.identifier = yo(t).toLowerCase();
	}
	function M() {
		let e = this.stack[this.stack.length - 1], t = this.resume(), n = this.stack[this.stack.length - 1];
		this.data.inReference = !0, n.type === "link" ? n.children = e.children : n.alt = t;
	}
	function ie() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.url = e;
	}
	function ae() {
		let e = this.resume(), t = this.stack[this.stack.length - 1];
		t.title = e;
	}
	function N() {
		this.data.inReference = void 0;
	}
	function oe() {
		this.data.referenceType = "collapsed";
	}
	function se(e) {
		let t = this.resume(), n = this.stack[this.stack.length - 1];
		n.label = t, n.identifier = yo(this.sliceSerialize(e)).toLowerCase(), this.data.referenceType = "full";
	}
	function ce(e) {
		this.data.characterReferenceType = e.type;
	}
	function le(e) {
		let t = this.sliceSerialize(e), n = this.data.characterReferenceType, r;
		n ? (r = vo(t, n === "characterReferenceMarkerNumeric" ? 10 : 16), this.data.characterReferenceType = void 0) : r = uo(t);
		let i = this.stack[this.stack.length - 1];
		i.value += r;
	}
	function ue(e) {
		let t = this.stack.pop();
		t.position.end = $c(e.end);
	}
	function de(e) {
		D.call(this, e);
		let t = this.stack[this.stack.length - 1];
		t.url = this.sliceSerialize(e);
	}
	function fe(e) {
		D.call(this, e);
		let t = this.stack[this.stack.length - 1];
		t.url = "mailto:" + this.sliceSerialize(e);
	}
	function P() {
		return {
			type: "blockquote",
			children: [],
			position: void 0
		};
	}
	function F() {
		return {
			type: "code",
			lang: null,
			meta: null,
			value: "",
			position: void 0
		};
	}
	function I() {
		return {
			type: "inlineCode",
			value: "",
			position: void 0
		};
	}
	function pe() {
		return {
			type: "definition",
			identifier: "",
			label: null,
			title: null,
			url: "",
			position: void 0
		};
	}
	function me() {
		return {
			type: "emphasis",
			children: [],
			position: void 0
		};
	}
	function he() {
		return {
			type: "heading",
			depth: 0,
			children: [],
			position: void 0
		};
	}
	function ge() {
		return {
			type: "break",
			position: void 0
		};
	}
	function _e() {
		return {
			type: "html",
			value: "",
			position: void 0
		};
	}
	function ve() {
		return {
			type: "image",
			title: null,
			url: "",
			alt: null,
			position: void 0
		};
	}
	function ye() {
		return {
			type: "link",
			title: null,
			url: "",
			children: [],
			position: void 0
		};
	}
	function be(e) {
		return {
			type: "list",
			ordered: e.type === "listOrdered",
			start: null,
			spread: e._spread,
			children: [],
			position: void 0
		};
	}
	function xe(e) {
		return {
			type: "listItem",
			spread: e._spread,
			checked: null,
			children: [],
			position: void 0
		};
	}
	function Se() {
		return {
			type: "paragraph",
			children: [],
			position: void 0
		};
	}
	function Ce() {
		return {
			type: "strong",
			children: [],
			position: void 0
		};
	}
	function we() {
		return {
			type: "text",
			value: "",
			position: void 0
		};
	}
	function Te() {
		return {
			type: "thematicBreak",
			position: void 0
		};
	}
}
function $c(e) {
	return {
		line: e.line,
		column: e.column,
		offset: e.offset
	};
}
function el(e, t) {
	let n = -1;
	for (; ++n < t.length;) {
		let r = t[n];
		Array.isArray(r) ? el(e, r) : tl(e, r);
	}
}
function tl(e, t) {
	let n;
	for (n in t) if (Xc.call(t, n)) switch (n) {
		case "canContainEols":
		case "transforms": {
			let r = t[n];
			r && e[n].push(...r);
			break;
		}
		case "afterExit":
		case "beforeEnter": {
			let r = t[n];
			r && e[n].push(r);
			break;
		}
		case "enter":
		case "exit": {
			let r = t[n];
			r && Object.assign(e[n], r);
			break;
		}
	}
}
function nl(e, t) {
	throw Error(e ? "Cannot close `" + e.type + "` (" + Sa({
		start: e.start,
		end: e.end
	}) + "): a different token (`" + t.type + "`, " + Sa({
		start: t.start,
		end: t.end
	}) + ") is open" : "Cannot close document, a token (`" + t.type + "`, " + Sa({
		start: t.start,
		end: t.end
	}) + ") is still open");
}
// node_modules/remark-parse/lib/index.js
function rl(e) {
	let t = this;
	t.parser = n;
	function n(n) {
		return Zc(n, {
			...t.data("settings"),
			...e,
			extensions: t.data("micromarkExtensions") || [],
			mdastExtensions: t.data("fromMarkdownExtensions") || []
		});
	}
}
// node_modules/mdast-util-to-hast/lib/handlers/blockquote.js
function il(e, t) {
	let n = {
		type: "element",
		tagName: "blockquote",
		properties: {},
		children: e.wrap(e.all(t), !0)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/break.js
function al(e, t) {
	let n = {
		type: "element",
		tagName: "br",
		properties: {},
		children: []
	};
	return e.patch(t, n), [e.applyData(t, n), {
		type: "text",
		value: "\n"
	}];
}
// node_modules/mdast-util-to-hast/lib/handlers/code.js
function ol(e, t) {
	let n = t.value ? t.value + "\n" : "", r = {}, i = t.lang ? t.lang.split(/\s+/) : [];
	i.length > 0 && (r.className = ["language-" + i[0]]);
	let a = {
		type: "element",
		tagName: "code",
		properties: r,
		children: [{
			type: "text",
			value: n
		}]
	};
	return t.meta && (a.data = { meta: t.meta }), e.patch(t, a), a = e.applyData(t, a), a = {
		type: "element",
		tagName: "pre",
		properties: {},
		children: [a]
	}, e.patch(t, a), a;
}
// node_modules/mdast-util-to-hast/lib/handlers/delete.js
function sl(e, t) {
	let n = {
		type: "element",
		tagName: "del",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/emphasis.js
function cl(e, t) {
	let n = {
		type: "element",
		tagName: "em",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/footnote-reference.js
function ll(e, t) {
	let n = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", r = String(t.identifier).toUpperCase(), i = Ao(r.toLowerCase()), a = e.footnoteOrder.indexOf(r), o, s = e.footnoteCounts.get(r);
	s === void 0 ? (s = 0, e.footnoteOrder.push(r), o = e.footnoteOrder.length) : o = a + 1, s += 1, e.footnoteCounts.set(r, s);
	let c = {
		type: "element",
		tagName: "a",
		properties: {
			href: "#" + n + "fn-" + i,
			id: n + "fnref-" + i + (s > 1 ? "-" + s : ""),
			dataFootnoteRef: !0,
			ariaDescribedBy: ["footnote-label"]
		},
		children: [{
			type: "text",
			value: String(o)
		}]
	};
	e.patch(t, c);
	let l = {
		type: "element",
		tagName: "sup",
		properties: {},
		children: [c]
	};
	return e.patch(t, l), e.applyData(t, l);
}
// node_modules/mdast-util-to-hast/lib/handlers/heading.js
function ul(e, t) {
	let n = {
		type: "element",
		tagName: "h" + t.depth,
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/html.js
function dl(e, t) {
	if (e.options.allowDangerousHtml) {
		let n = {
			type: "raw",
			value: t.value
		};
		return e.patch(t, n), e.applyData(t, n);
	}
}
// node_modules/mdast-util-to-hast/lib/revert.js
function fl(e, t) {
	let n = t.referenceType, r = "]";
	if (n === "collapsed" ? r += "[]" : n === "full" && (r += "[" + (t.label || t.identifier) + "]"), t.type === "imageReference") return [{
		type: "text",
		value: "![" + t.alt + r
	}];
	let i = e.all(t), a = i[0];
	a && a.type === "text" ? a.value = "[" + a.value : i.unshift({
		type: "text",
		value: "["
	});
	let o = i[i.length - 1];
	return o && o.type === "text" ? o.value += r : i.push({
		type: "text",
		value: r
	}), i;
}
// node_modules/mdast-util-to-hast/lib/handlers/image-reference.js
function pl(e, t) {
	let n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
	if (!r) return fl(e, t);
	let i = { src: Ao(r.url || "") };
	t.alt !== null && t.alt !== void 0 && (i.alt = t.alt), r.title !== null && r.title !== void 0 && (i.title = r.title);
	let a = {
		type: "element",
		tagName: "img",
		properties: i,
		children: []
	};
	return e.patch(t, a), e.applyData(t, a);
}
// node_modules/mdast-util-to-hast/lib/handlers/image.js
function ml(e, t) {
	let n = { src: Ao(t.url) };
	t.alt !== null && t.alt !== void 0 && (n.alt = t.alt), t.title !== null && t.title !== void 0 && (n.title = t.title);
	let r = {
		type: "element",
		tagName: "img",
		properties: n,
		children: []
	};
	return e.patch(t, r), e.applyData(t, r);
}
// node_modules/mdast-util-to-hast/lib/handlers/inline-code.js
function hl(e, t) {
	let n = {
		type: "text",
		value: t.value.replace(/\r?\n|\r/g, " ")
	};
	e.patch(t, n);
	let r = {
		type: "element",
		tagName: "code",
		properties: {},
		children: [n]
	};
	return e.patch(t, r), e.applyData(t, r);
}
// node_modules/mdast-util-to-hast/lib/handlers/link-reference.js
function gl(e, t) {
	let n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
	if (!r) return fl(e, t);
	let i = { href: Ao(r.url || "") };
	r.title !== null && r.title !== void 0 && (i.title = r.title);
	let a = {
		type: "element",
		tagName: "a",
		properties: i,
		children: e.all(t)
	};
	return e.patch(t, a), e.applyData(t, a);
}
// node_modules/mdast-util-to-hast/lib/handlers/link.js
function _l(e, t) {
	let n = { href: Ao(t.url) };
	t.title !== null && t.title !== void 0 && (n.title = t.title);
	let r = {
		type: "element",
		tagName: "a",
		properties: n,
		children: e.all(t)
	};
	return e.patch(t, r), e.applyData(t, r);
}
// node_modules/mdast-util-to-hast/lib/handlers/list-item.js
function vl(e, t, n) {
	let r = e.all(t), i = n ? yl(n) : bl(t), a = {}, o = [];
	if (typeof t.checked == "boolean") {
		let e = r[0], n;
		e && e.type === "element" && e.tagName === "p" ? n = e : (n = {
			type: "element",
			tagName: "p",
			properties: {},
			children: []
		}, r.unshift(n)), n.children.length > 0 && n.children.unshift({
			type: "text",
			value: " "
		}), n.children.unshift({
			type: "element",
			tagName: "input",
			properties: {
				type: "checkbox",
				checked: t.checked,
				disabled: !0
			},
			children: []
		}), a.className = ["task-list-item"];
	}
	let s = -1;
	for (; ++s < r.length;) {
		let e = r[s];
		(i || s !== 0 || e.type !== "element" || e.tagName !== "p") && o.push({
			type: "text",
			value: "\n"
		}), e.type === "element" && e.tagName === "p" && !i ? o.push(...e.children) : o.push(e);
	}
	let c = r[r.length - 1];
	c && (i || c.type !== "element" || c.tagName !== "p") && o.push({
		type: "text",
		value: "\n"
	});
	let l = {
		type: "element",
		tagName: "li",
		properties: a,
		children: o
	};
	return e.patch(t, l), e.applyData(t, l);
}
function yl(e) {
	let t = !1;
	if (e.type === "list") {
		t = e.spread || !1;
		let { children: n } = e, r = -1;
		for (; !t && ++r < n.length;) t = bl(n[r]);
	}
	return t;
}
function bl(e) {
	let { spread: t } = e;
	return t ?? e.children.length > 1;
}
// node_modules/mdast-util-to-hast/lib/handlers/list.js
function xl(e, t) {
	let n = {}, r = e.all(t), i = -1;
	for (typeof t.start == "number" && t.start !== 1 && (n.start = t.start); ++i < r.length;) {
		let e = r[i];
		if (e.type === "element" && e.tagName === "li" && e.properties && Array.isArray(e.properties.className) && e.properties.className.includes("task-list-item")) {
			n.className = ["contains-task-list"];
			break;
		}
	}
	let a = {
		type: "element",
		tagName: t.ordered ? "ol" : "ul",
		properties: n,
		children: e.wrap(r, !0)
	};
	return e.patch(t, a), e.applyData(t, a);
}
// node_modules/mdast-util-to-hast/lib/handlers/paragraph.js
function Sl(e, t) {
	let n = {
		type: "element",
		tagName: "p",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/root.js
function Cl(e, t) {
	let n = {
		type: "root",
		children: e.wrap(e.all(t))
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/strong.js
function wl(e, t) {
	let n = {
		type: "element",
		tagName: "strong",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/table.js
function Tl(e, t) {
	let n = e.all(t), r = n.shift(), i = [];
	if (r) {
		let n = {
			type: "element",
			tagName: "thead",
			properties: {},
			children: e.wrap([r], !0)
		};
		e.patch(t.children[0], n), i.push(n);
	}
	if (n.length > 0) {
		let r = {
			type: "element",
			tagName: "tbody",
			properties: {},
			children: e.wrap(n, !0)
		}, a = ya(t.children[1]), o = va(t.children[t.children.length - 1]);
		a && o && (r.position = {
			start: a,
			end: o
		}), i.push(r);
	}
	let a = {
		type: "element",
		tagName: "table",
		properties: {},
		children: e.wrap(i, !0)
	};
	return e.patch(t, a), e.applyData(t, a);
}
// node_modules/mdast-util-to-hast/lib/handlers/table-row.js
function El(e, t, n) {
	let r = n ? n.children : void 0, i = (r ? r.indexOf(t) : 1) === 0 ? "th" : "td", a = n && n.type === "table" ? n.align : void 0, o = a ? a.length : t.children.length, s = -1, c = [];
	for (; ++s < o;) {
		let n = t.children[s], r = {}, o = a ? a[s] : void 0;
		o && (r.align = o);
		let l = {
			type: "element",
			tagName: i,
			properties: r,
			children: []
		};
		n && (l.children = e.all(n), e.patch(n, l), l = e.applyData(n, l)), c.push(l);
	}
	let l = {
		type: "element",
		tagName: "tr",
		properties: {},
		children: e.wrap(c, !0)
	};
	return e.patch(t, l), e.applyData(t, l);
}
// node_modules/mdast-util-to-hast/lib/handlers/table-cell.js
function Dl(e, t) {
	let n = {
		type: "element",
		tagName: "td",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/trim-lines/index.js
var Ol = 9, kl = 32;
function Al(e) {
	let t = String(e), n = /\r?\n|\r/g, r = n.exec(t), i = 0, a = [];
	for (; r;) a.push(jl(t.slice(i, r.index), i > 0, !0), r[0]), i = r.index + r[0].length, r = n.exec(t);
	return a.push(jl(t.slice(i), i > 0, !1)), a.join("");
}
function jl(e, t, n) {
	let r = 0, i = e.length;
	if (t) {
		let t = e.codePointAt(r);
		for (; t === Ol || t === kl;) r++, t = e.codePointAt(r);
	}
	if (n) {
		let t = e.codePointAt(i - 1);
		for (; t === Ol || t === kl;) i--, t = e.codePointAt(i - 1);
	}
	return i > r ? e.slice(r, i) : "";
}
// node_modules/mdast-util-to-hast/lib/handlers/text.js
function Ml(e, t) {
	let n = {
		type: "text",
		value: Al(String(t.value))
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/thematic-break.js
function Nl(e, t) {
	let n = {
		type: "element",
		tagName: "hr",
		properties: {},
		children: []
	};
	return e.patch(t, n), e.applyData(t, n);
}
// node_modules/mdast-util-to-hast/lib/handlers/index.js
var Pl = {
	blockquote: il,
	break: al,
	code: ol,
	delete: sl,
	emphasis: cl,
	footnoteReference: ll,
	heading: ul,
	html: dl,
	imageReference: pl,
	image: ml,
	inlineCode: hl,
	linkReference: gl,
	link: _l,
	listItem: vl,
	list: xl,
	paragraph: Sl,
	root: Cl,
	strong: wl,
	table: Tl,
	tableCell: Dl,
	tableRow: El,
	text: Ml,
	thematicBreak: Nl,
	toml: Fl,
	yaml: Fl,
	definition: Fl,
	footnoteDefinition: Fl
};
function Fl() {}
// node_modules/@ungap/structured-clone/esm/deserialize.js
var { defineProperty: Il } = Object, Ll = typeof self == "object" ? self : globalThis, Rl = (e, t) => {
	switch (e) {
		case "Function":
		case "SharedWorker":
		case "Worker":
		case "eval":
		case "setInterval":
		case "setTimeout": throw TypeError("unable to deserialize " + e);
	}
	return new Ll[e](t);
}, zl = (e, t) => {
	let n = (t, n) => (e.set(n, t), t), r = (i) => {
		if (e.has(i)) return e.get(i);
		let [a, o] = t[i];
		switch (a) {
			case 0:
			case -1: return n(o, i);
			case 1: {
				let e = n([], i);
				for (let t of o) e.push(r(t));
				return e;
			}
			case 2: {
				let e = n({}, i);
				for (let [t, n] of o) {
					let i = r(t), a = r(n);
					i === "__proto__" ? Il(e, i, {
						value: a,
						configurable: !0,
						enumerable: !0,
						writable: !0
					}) : e[i] = a;
				}
				return e;
			}
			case 3: return n(new Date(o), i);
			case 4: {
				let { source: e, flags: t } = o;
				return n(new RegExp(e, t), i);
			}
			case 5: {
				let e = n(/* @__PURE__ */ new Map(), i);
				for (let [t, n] of o) e.set(r(t), r(n));
				return e;
			}
			case 6: {
				let e = n(/* @__PURE__ */ new Set(), i);
				for (let t of o) e.add(r(t));
				return e;
			}
			case 7: {
				let { name: e, message: t } = o;
				return n(typeof Ll[e] == "function" ? Rl(e, t) : Error(t), i);
			}
			case 8: return n(BigInt(o), i);
			case "BigInt": return n(Object(BigInt(o)), i);
			case "ArrayBuffer": return n(new Uint8Array(o).buffer, o);
			case "DataView": {
				let { buffer: e } = new Uint8Array(o);
				return n(new DataView(e), o);
			}
			case "-0": return -0;
		}
		return n(Rl(a, o), i);
	};
	return r;
}, Bl = (e) => zl(/* @__PURE__ */ new Map(), e)(0), Vl = "", { toString: Hl } = {}, { keys: Ul, is: Wl } = Object, Gl = (e) => {
	let t = typeof e;
	if (t !== "object" || !e) return [0, t];
	let n = Hl.call(e).slice(8, -1);
	switch (n) {
		case "Array": return [1, Vl];
		case "Object": return [2, Vl];
		case "Date": return [3, Vl];
		case "RegExp": return [4, Vl];
		case "Map": return [5, Vl];
		case "Set": return [6, Vl];
		case "DataView": return [1, n];
	}
	return n.includes("Array") ? [1, n] : e instanceof Error ? [7, e.name || "Error"] : [2, n];
}, Kl = ([e, t]) => e === 0 && (t === "function" || t === "symbol"), ql = (e, t, n, r) => {
	let i = (e, t) => {
		let i = r.push(e) - 1;
		return n.set(t, i), i;
	}, a = (o) => {
		if (n.has(o)) return n.get(o);
		let [s, c] = Gl(o);
		switch (s) {
			case 0: {
				let t = o;
				switch (c) {
					case "bigint":
						s = 8, t = o.toString();
						break;
					case "number":
						if (!o && Wl(o, -0)) return r.push(["-0"]) - 1;
						break;
					case "function":
					case "symbol":
						if (e) throw TypeError("unable to serialize " + c);
						t = null;
						break;
					case "undefined": return i([-1], o);
				}
				return i([s, t], o);
			}
			case 1: {
				if (c) {
					let e = o;
					return c === "DataView" ? e = new Uint8Array(o.buffer) : c === "ArrayBuffer" && (e = new Uint8Array(o)), i([c, [...e]], o);
				}
				let e = [], t = i([s, e], o);
				for (let t of o) e.push(a(t));
				return t;
			}
			case 2: {
				if (c) switch (c) {
					case "BigInt": return i([c, o.toString()], o);
					case "Boolean":
					case "Number":
					case "String": return i([c, o.valueOf()], o);
				}
				if (t && "toJSON" in o) return a(o.toJSON());
				let n = [], r = i([s, n], o);
				for (let t of Ul(o)) (e || !Kl(Gl(o[t]))) && n.push([a(t), a(o[t])]);
				return r;
			}
			case 3: return i([s, isNaN(o.getTime()) ? Vl : o.toISOString()], o);
			case 4: {
				let { source: e, flags: t } = o;
				return i([s, {
					source: e,
					flags: t
				}], o);
			}
			case 5: {
				let t = [], n = i([s, t], o);
				for (let [n, r] of o) (e || !(Kl(Gl(n)) || Kl(Gl(r)))) && t.push([a(n), a(r)]);
				return n;
			}
			case 6: {
				let t = [], n = i([s, t], o);
				for (let n of o) (e || !Kl(Gl(n))) && t.push(a(n));
				return n;
			}
		}
		let { message: l } = o;
		return i([s, {
			name: c,
			message: l
		}], o);
	};
	return a;
}, Jl = (e, { json: t, lossy: n } = {}) => {
	let r = [];
	return ql(!(t || n), !!t, /* @__PURE__ */ new Map(), r)(e), r;
}, Yl = typeof structuredClone == "function" ? 
/* c8 ignore start */
(e, t) => t && ("json" in t || "lossy" in t) ? Bl(Jl(e, t)) : structuredClone(e) : (e, t) => Bl(Jl(e, t));
// node_modules/mdast-util-to-hast/lib/footer.js
function Xl(e, t) {
	let n = [{
		type: "text",
		value: "↩"
	}];
	return t > 1 && n.push({
		type: "element",
		tagName: "sup",
		properties: {},
		children: [{
			type: "text",
			value: String(t)
		}]
	}), n;
}
function Zl(e, t) {
	return "Back to reference " + (e + 1) + (t > 1 ? "-" + t : "");
}
function Ql(e) {
	let t = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", n = e.options.footnoteBackContent || Xl, r = e.options.footnoteBackLabel || Zl, i = e.options.footnoteLabel || "Footnotes", a = e.options.footnoteLabelTagName || "h2", o = e.options.footnoteLabelProperties || { className: ["sr-only"] }, s = [], c = [], l = -1;
	for (; ++l < e.footnoteOrder.length;) {
		let t = e.footnoteById.get(e.footnoteOrder[l]);
		t && (s[l] = e.all(t));
	}
	for (l = -1; ++l < e.footnoteOrder.length;) {
		let i = e.footnoteById.get(e.footnoteOrder[l]);
		if (!i) continue;
		let a = s[l], o = String(i.identifier).toUpperCase(), u = Ao(o.toLowerCase()), d = 0, f = [], p = e.footnoteCounts.get(o);
		for (; p !== void 0 && ++d <= p;) {
			f.length > 0 && f.push({
				type: "text",
				value: " "
			});
			let e = typeof n == "string" ? n : n(l, d);
			typeof e == "string" && (e = {
				type: "text",
				value: e
			}), f.push({
				type: "element",
				tagName: "a",
				properties: {
					href: "#" + t + "fnref-" + u + (d > 1 ? "-" + d : ""),
					dataFootnoteBackref: "",
					ariaLabel: typeof r == "string" ? r : r(l, d),
					className: ["data-footnote-backref"]
				},
				children: Array.isArray(e) ? e : [e]
			});
		}
		let m = a[a.length - 1];
		if (m && m.type === "element" && m.tagName === "p") {
			let e = m.children[m.children.length - 1];
			e && e.type === "text" ? e.value += " " : m.children.push({
				type: "text",
				value: " "
			}), m.children.push(...f);
		} else a.push(...f);
		let h = {
			type: "element",
			tagName: "li",
			properties: { id: t + "fn-" + u },
			children: e.wrap(a, !0)
		};
		e.patch(i, h), c.push(h);
	}
	if (c.length !== 0) return {
		type: "element",
		tagName: "section",
		properties: {
			dataFootnotes: !0,
			className: ["footnotes"]
		},
		children: [
			{
				type: "element",
				tagName: a,
				properties: {
					...Yl(o),
					id: "footnote-label"
				},
				children: [{
					type: "text",
					value: i
				}]
			},
			{
				type: "text",
				value: "\n"
			},
			{
				type: "element",
				tagName: "ol",
				properties: {},
				children: e.wrap(c, !0)
			},
			{
				type: "text",
				value: "\n"
			}
		]
	};
}
// node_modules/unist-util-is/lib/index.js
var $l = (function(e) {
	if (e == null) return iu;
	if (typeof e == "function") return ru(e);
	if (typeof e == "object") return Array.isArray(e) ? eu(e) : tu(e);
	if (typeof e == "string") return nu(e);
	throw Error("Expected function, string, or object as test");
});
function eu(e) {
	let t = [], n = -1;
	for (; ++n < e.length;) t[n] = $l(e[n]);
	return ru(r);
	function r(...e) {
		let n = -1;
		for (; ++n < t.length;) if (t[n].apply(this, e)) return !0;
		return !1;
	}
}
function tu(e) {
	let t = e;
	return ru(n);
	function n(n) {
		let r = n, i;
		for (i in e) if (r[i] !== t[i]) return !1;
		return !0;
	}
}
function nu(e) {
	return ru(t);
	function t(t) {
		return t && t.type === e;
	}
}
function ru(e) {
	return t;
	function t(t, n, r) {
		return !!(au(t) && e.call(this, t, typeof n == "number" ? n : void 0, r || void 0));
	}
}
function iu() {
	return !0;
}
function au(e) {
	return typeof e == "object" && !!e && "type" in e;
}
// node_modules/unist-util-visit-parents/lib/color.js
function ou(e) {
	return e;
}
// node_modules/unist-util-visit-parents/lib/index.js
var su = [], cu = "skip";
function lu(e, t, n, r) {
	if (!e || typeof e != "object") throw Error("Unexpected value `" + e + "` for `tree`, expected node");
	let i = !0, a, o, s, c;
	if (typeof n == "function" || n && typeof n == "object" ? (a = t, o = n, r && (i = !1)) : (o = t, n && (i = !1)), typeof o == "function") s = o;
	else if (o && typeof o == "object") {
		if (o.enter !== null && o.enter !== void 0) {
			if (typeof o.enter == "function") s = o.enter;
			else throw Error("Unexpected value `" + o.enter + "` for `visitors.enter`, expected optional visitor");
		}
		if (typeof o.exit == "function") c = o.exit;
		else throw Error("Unexpected value `" + o.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)");
	} else throw Error("Unexpected value `" + o + "` for `enter` or `visitors`, expected visitor or object with visitors");
	let l = $l(a), u = i ? 1 : -1;
	d(e, void 0, [])();
	function d(e, t, n) {
		let r = e && typeof e == "object" ? e : {};
		if (typeof r.type == "string") {
			let t = typeof r.tagName == "string" ? r.tagName : typeof r.name == "string" ? r.name : void 0;
			Object.defineProperty(o, "name", { value: "node (" + ou(e.type + (t ? "<" + t + ">" : "")) + ")" });
		}
		return o;
		function o() {
			let r = !a || l(e, t, n[n.length - 1] || void 0), o = su;
			if (s && r && (o = uu(s(e, n, t)), o[0] === !1)) return o;
			if ("children" in e && e.children) {
				let t = e;
				if (t.children && o[0] !== "skip") {
					let e = (i ? -1 : t.children.length) + u, r = [...n, t];
					for (; e > -1 && e < t.children.length;) {
						let n = d(t.children[e], e, r)();
						if (n[0] === !1) return n;
						e = typeof n[1] == "number" ? n[1] : e + u;
					}
				}
			}
			if (c && r) {
				let r = uu(c(e, n, t));
				if (r[0] === "skip") throw Error("Unexpected value `" + r[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing");
				if (r[0] === !1 || typeof r[1] == "number") return r;
			}
			return o;
		}
	}
}
function uu(e) {
	return Array.isArray(e) ? e : typeof e == "number" ? [!0, e] : e == null ? su : [e];
}
// node_modules/unist-util-visit/lib/index.js
function du(e, t, n, r) {
	let i, a, o;
	typeof n == "function" || n && typeof n == "object" ? (i = t, a = n, o = r) : (a = t, o = n), typeof a == "function" ? lu(e, i, pu(a), o) : lu(e, i, fu(a), o);
}
function fu(e) {
	return !e || typeof e != "object" ? e : {
		enter: typeof e.enter == "function" ? pu(e.enter) : e.enter,
		exit: typeof e.exit == "function" ? pu(e.exit) : e.exit
	};
}
function pu(e) {
	return t;
	function t(t, n, r) {
		return e(t, r, n[n.length - 1]);
	}
}
// node_modules/mdast-util-to-hast/lib/state.js
var mu = {}.hasOwnProperty, hu = {};
function gu(e, t) {
	let n = t || hu, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = {
		all: s,
		applyData: vu,
		definitionById: r,
		footnoteById: i,
		footnoteCounts: /* @__PURE__ */ new Map(),
		footnoteOrder: [],
		handlers: {
			...Pl,
			...n.handlers
		},
		one: o,
		options: n,
		patch: _u,
		wrap: bu
	};
	return du(e, function(e) {
		if (e.type === "definition" || e.type === "footnoteDefinition") {
			let t = String(e.identifier).toUpperCase();
			e.type === "definition" ? r.has(t) || r.set(t, e) : i.has(t) || i.set(t, e);
		}
	}), a;
	function o(e, t) {
		let { type: n } = e, r = a.handlers[n];
		if (mu.call(a.handlers, n) && r) return r(a, e, t);
		if (a.options.passThrough && a.options.passThrough.includes(n)) {
			if ("children" in e) {
				let { children: t, ...n } = e;
				return {
					...Yl(n),
					children: a.all(e)
				};
			}
			return Yl(e);
		}
		return (a.options.unknownHandler || yu)(a, e, t);
	}
	function s(e) {
		let t = [];
		if ("children" in e) {
			let n = e.children, r = -1;
			for (; ++r < n.length;) {
				let i = a.one(n[r], e);
				if (i) {
					if (r && n[r - 1].type === "break" && (!Array.isArray(i) && i.type === "text" && (i.value = xu(i.value)), !Array.isArray(i) && i.type === "element")) {
						let e = i.children[0];
						e && e.type === "text" && (e.value = xu(e.value));
					}
					Array.isArray(i) ? t.push(...i) : t.push(i);
				}
			}
		}
		return t;
	}
}
function _u(e, t) {
	e.position && (t.position = xa(e));
}
function vu(e, t) {
	let n = t;
	if (e && e.data) {
		let { hChildren: t, hName: r, hProperties: i } = e.data;
		typeof r == "string" && (n.type === "element" ? n.tagName = r : n = {
			type: "element",
			tagName: r,
			properties: {},
			children: "children" in n ? n.children : [n]
		}), n.type === "element" && i && Object.assign(n.properties, Yl(i)), "children" in n && n.children && t != null && (n.children = t);
	}
	return n;
}
function yu(e, t) {
	let n = t.data || {}, r = "value" in t && !(mu.call(n, "hProperties") || mu.call(n, "hChildren")) ? {
		type: "text",
		value: t.value
	} : {
		type: "element",
		tagName: "div",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, r), e.applyData(t, r);
}
function bu(e, t) {
	let n = [], r = -1;
	for (t && n.push({
		type: "text",
		value: "\n"
	}); ++r < e.length;) r && n.push({
		type: "text",
		value: "\n"
	}), n.push(e[r]);
	return t && e.length > 0 && n.push({
		type: "text",
		value: "\n"
	}), n;
}
function xu(e) {
	let t = 0, n = e.charCodeAt(t);
	for (; n === 9 || n === 32;) t++, n = e.charCodeAt(t);
	return e.slice(t);
}
// node_modules/mdast-util-to-hast/lib/index.js
function Su(e, t) {
	let n = gu(e, t), r = n.one(e, void 0), i = Ql(n), a = Array.isArray(r) ? {
		type: "root",
		children: r
	} : r || {
		type: "root",
		children: []
	};
	return i && ("children" in a, a.children.push({
		type: "text",
		value: "\n"
	}, i)), a;
}
// node_modules/remark-rehype/lib/index.js
function Cu(e, t) {
	return e && "run" in e ? async function(n, r) {
		let i = Su(n, {
			file: r,
			...t
		});
		await e.run(i, r);
	} : function(n, r) {
		return Su(n, {
			file: r,
			...e || t
		});
	};
}
// node_modules/bail/index.js
function wu(e) {
	if (e) throw e;
}
// node_modules/extend/index.js
var Tu = /* @__PURE__ */ Xe(((e, t) => {
	var n = Object.prototype.hasOwnProperty, r = Object.prototype.toString, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = function(e) {
		return typeof Array.isArray == "function" ? Array.isArray(e) : r.call(e) === "[object Array]";
	}, s = function(e) {
		if (!e || r.call(e) !== "[object Object]") return !1;
		var t = n.call(e, "constructor"), i = e.constructor && e.constructor.prototype && n.call(e.constructor.prototype, "isPrototypeOf");
		if (e.constructor && !t && !i) return !1;
		for (var a in e);
		return a === void 0 || n.call(e, a);
	}, c = function(e, t) {
		i && t.name === "__proto__" ? i(e, t.name, {
			enumerable: !0,
			configurable: !0,
			value: t.newValue,
			writable: !0
		}) : e[t.name] = t.newValue;
	}, l = function(e, t) {
		if (t === "__proto__") {
			if (!n.call(e, t)) return;
			if (a) return a(e, t).value;
		}
		return e[t];
	};
	t.exports = function e() {
		var t, n, r, i, a, u, d = arguments[0], f = 1, p = arguments.length, m = !1;
		for (typeof d == "boolean" && (m = d, d = arguments[1] || {}, f = 2), (d == null || typeof d != "object" && typeof d != "function") && (d = {}); f < p; ++f) if (t = arguments[f], t != null) for (n in t) r = l(d, n), i = l(t, n), d !== i && (m && i && (s(i) || (a = o(i))) ? (a ? (a = !1, u = r && o(r) ? r : []) : u = r && s(r) ? r : {}, c(d, {
			name: n,
			newValue: e(m, u, i)
		})) : i !== void 0 && c(d, {
			name: n,
			newValue: i
		}));
		return d;
	};
}));
// node_modules/is-plain-obj/index.js
function Eu(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return (t === null || t === Object.prototype || Object.getPrototypeOf(t) === null) && !(Symbol.toStringTag in e) && !(Symbol.iterator in e);
}
// node_modules/trough/lib/index.js
function Du() {
	let e = [], t = {
		run: n,
		use: r
	};
	return t;
	function n(...t) {
		let n = -1, r = t.pop();
		if (typeof r != "function") throw TypeError("Expected function as last argument, not " + r);
		i(null, ...t);
		function i(a, ...o) {
			let s = e[++n], c = -1;
			if (a) r(a);
			else {
				for (; ++c < t.length;) (o[c] === null || o[c] === void 0) && (o[c] = t[c]);
				t = o, s ? Ou(s, i)(...o) : r(null, ...o);
			}
		}
	}
	function r(n) {
		if (typeof n != "function") throw TypeError("Expected `middelware` to be a function, not " + n);
		return e.push(n), t;
	}
}
function Ou(e, t) {
	let n;
	return r;
	function r(...t) {
		let r = e.length > t.length, o;
		r && t.push(i);
		try {
			o = e.apply(this, t);
		} catch (e) {
			let t = e;
			if (r && n) throw t;
			return i(t);
		}
		r || (o && o.then && typeof o.then == "function" ? o.then(a, i) : o instanceof Error ? i(o) : a(o));
	}
	function i(e, ...r) {
		n || (n = !0, t(e, ...r));
	}
	function a(e) {
		i(null, e);
	}
}
// node_modules/vfile/lib/minpath.browser.js
var ku = {
	basename: Au,
	dirname: ju,
	extname: Mu,
	join: Nu,
	sep: "/"
};
function Au(e, t) {
	if (t !== void 0 && typeof t != "string") throw TypeError("\"ext\" argument must be a string");
	Iu(e);
	let n = 0, r = -1, i = e.length, a;
	if (t === void 0 || t.length === 0 || t.length > e.length) {
		for (; i--;) if (e.codePointAt(i) === 47) {
			if (a) {
				n = i + 1;
				break;
			}
		} else r < 0 && (a = !0, r = i + 1);
		return r < 0 ? "" : e.slice(n, r);
	}
	if (t === e) return "";
	let o = -1, s = t.length - 1;
	for (; i--;) if (e.codePointAt(i) === 47) {
		if (a) {
			n = i + 1;
			break;
		}
	} else o < 0 && (a = !0, o = i + 1), s > -1 && (e.codePointAt(i) === t.codePointAt(s--) ? s < 0 && (r = i) : (s = -1, r = o));
	return n === r ? r = o : r < 0 && (r = e.length), e.slice(n, r);
}
function ju(e) {
	if (Iu(e), e.length === 0) return ".";
	let t = -1, n = e.length, r;
	for (; --n;) if (e.codePointAt(n) === 47) {
		if (r) {
			t = n;
			break;
		}
	} else r ||= !0;
	return t < 0 ? e.codePointAt(0) === 47 ? "/" : "." : t === 1 && e.codePointAt(0) === 47 ? "//" : e.slice(0, t);
}
function Mu(e) {
	Iu(e);
	let t = e.length, n = -1, r = 0, i = -1, a = 0, o;
	for (; t--;) {
		let s = e.codePointAt(t);
		if (s === 47) {
			if (o) {
				r = t + 1;
				break;
			}
		} else n < 0 && (o = !0, n = t + 1), s === 46 ? i < 0 ? i = t : a !== 1 && (a = 1) : i > -1 && (a = -1);
	}
	return i < 0 || n < 0 || a === 0 || a === 1 && i === n - 1 && i === r + 1 ? "" : e.slice(i, n);
}
function Nu(...e) {
	let t = -1, n;
	for (; ++t < e.length;) Iu(e[t]), e[t] && (n = n === void 0 ? e[t] : n + "/" + e[t]);
	return n === void 0 ? "." : Pu(n);
}
function Pu(e) {
	Iu(e);
	let t = e.codePointAt(0) === 47, n = Fu(e, !t);
	return n.length === 0 && !t && (n = "."), n.length > 0 && e.codePointAt(e.length - 1) === 47 && (n += "/"), t ? "/" + n : n;
}
function Fu(e, t) {
	let n = "", r = 0, i = -1, a = 0, o = -1, s, c;
	for (; ++o <= e.length;) {
		if (o < e.length) s = e.codePointAt(o);
		else if (s === 47) break;
		else s = 47;
		if (s === 47) {
			if (i !== o - 1 && a !== 1) {
				if (i !== o - 1 && a === 2) {
					if (n.length < 2 || r !== 2 || n.codePointAt(n.length - 1) !== 46 || n.codePointAt(n.length - 2) !== 46) {
						if (n.length > 2) {
							if (c = n.lastIndexOf("/"), c !== n.length - 1) {
								c < 0 ? (n = "", r = 0) : (n = n.slice(0, c), r = n.length - 1 - n.lastIndexOf("/")), i = o, a = 0;
								continue;
							}
						} else if (n.length > 0) {
							n = "", r = 0, i = o, a = 0;
							continue;
						}
					}
					t && (n = n.length > 0 ? n + "/.." : "..", r = 2);
				} else n.length > 0 ? n += "/" + e.slice(i + 1, o) : n = e.slice(i + 1, o), r = o - i - 1;
			}
			i = o, a = 0;
		} else s === 46 && a > -1 ? a++ : a = -1;
	}
	return n;
}
function Iu(e) {
	if (typeof e != "string") throw TypeError("Path must be a string. Received " + JSON.stringify(e));
}
// node_modules/vfile/lib/minproc.browser.js
var Lu = { cwd: Ru };
function Ru() {
	return "/";
}
// node_modules/vfile/lib/minurl.shared.js
function zu(e) {
	return !!(typeof e == "object" && e && "href" in e && e.href && "protocol" in e && e.protocol && e.auth === void 0);
}
// node_modules/vfile/lib/minurl.browser.js
function Bu(e) {
	if (typeof e == "string") e = new URL(e);
	else if (!zu(e)) {
		let t = /* @__PURE__ */ TypeError("The \"path\" argument must be of type string or an instance of URL. Received `" + e + "`");
		throw t.code = "ERR_INVALID_ARG_TYPE", t;
	}
	if (e.protocol !== "file:") {
		let e = /* @__PURE__ */ TypeError("The URL must be of scheme file");
		throw e.code = "ERR_INVALID_URL_SCHEME", e;
	}
	return Vu(e);
}
function Vu(e) {
	if (e.hostname !== "") {
		let e = /* @__PURE__ */ TypeError("File URL host must be \"localhost\" or empty on darwin");
		throw e.code = "ERR_INVALID_FILE_URL_HOST", e;
	}
	let t = e.pathname, n = -1;
	for (; ++n < t.length;) if (t.codePointAt(n) === 37 && t.codePointAt(n + 1) === 50) {
		let e = t.codePointAt(n + 2);
		if (e === 70 || e === 102) {
			let e = /* @__PURE__ */ TypeError("File URL path must not include encoded / characters");
			throw e.code = "ERR_INVALID_FILE_URL_PATH", e;
		}
	}
	return decodeURIComponent(t);
}
// node_modules/vfile/lib/index.js
var Hu = [
	"history",
	"path",
	"basename",
	"stem",
	"extname",
	"dirname"
], Uu = class {
	constructor(e) {
		let t;
		t = e ? zu(e) ? { path: e } : typeof e == "string" || qu(e) ? { value: e } : e : {}, this.cwd = "cwd" in t ? "" : Lu.cwd(), this.data = {}, this.history = [], this.messages = [], this.value, this.map, this.result, this.stored;
		let n = -1;
		for (; ++n < Hu.length;) {
			let e = Hu[n];
			e in t && t[e] !== void 0 && t[e] !== null && (this[e] = e === "history" ? [...t[e]] : t[e]);
		}
		let r;
		for (r in t) Hu.includes(r) || (this[r] = t[r]);
	}
	get basename() {
		return typeof this.path == "string" ? ku.basename(this.path) : void 0;
	}
	set basename(e) {
		Gu(e, "basename"), Wu(e, "basename"), this.path = ku.join(this.dirname || "", e);
	}
	get dirname() {
		return typeof this.path == "string" ? ku.dirname(this.path) : void 0;
	}
	set dirname(e) {
		Ku(this.basename, "dirname"), this.path = ku.join(e || "", this.basename);
	}
	get extname() {
		return typeof this.path == "string" ? ku.extname(this.path) : void 0;
	}
	set extname(e) {
		if (Wu(e, "extname"), Ku(this.dirname, "extname"), e) {
			if (e.codePointAt(0) !== 46) throw Error("`extname` must start with `.`");
			if (e.includes(".", 1)) throw Error("`extname` cannot contain multiple dots");
		}
		this.path = ku.join(this.dirname, this.stem + (e || ""));
	}
	get path() {
		return this.history[this.history.length - 1];
	}
	set path(e) {
		zu(e) && (e = Bu(e)), Gu(e, "path"), this.path !== e && this.history.push(e);
	}
	get stem() {
		return typeof this.path == "string" ? ku.basename(this.path, this.extname) : void 0;
	}
	set stem(e) {
		Gu(e, "stem"), Wu(e, "stem"), this.path = ku.join(this.dirname || "", e + (this.extname || ""));
	}
	fail(e, t, n) {
		let r = this.message(e, t, n);
		throw r.fatal = !0, r;
	}
	info(e, t, n) {
		let r = this.message(e, t, n);
		return r.fatal = void 0, r;
	}
	message(e, t, n) {
		let r = new Ea(e, t, n);
		return this.path && (r.name = this.path + ":" + r.name, r.file = this.path), r.fatal = !1, this.messages.push(r), r;
	}
	toString(e) {
		return this.value === void 0 ? "" : typeof this.value == "string" ? this.value : new TextDecoder(e || void 0).decode(this.value);
	}
};
function Wu(e, t) {
	if (e && e.includes(ku.sep)) throw Error("`" + t + "` cannot be a path: did not expect `" + ku.sep + "`");
}
function Gu(e, t) {
	if (!e) throw Error("`" + t + "` cannot be empty");
}
function Ku(e, t) {
	if (!e) throw Error("Setting `" + t + "` requires `path` to be set too");
}
function qu(e) {
	return !!(e && typeof e == "object" && "byteLength" in e && "byteOffset" in e);
}
// node_modules/unified/lib/callable-instance.js
var Ju = (function(e) {
	let t = this.constructor.prototype, n = t[e], r = function() {
		return n.apply(r, arguments);
	};
	return Object.setPrototypeOf(r, t), r;
}), Yu = /* @__PURE__ */ Qe(Tu(), 1), Xu = {}.hasOwnProperty, Zu = new class e extends Ju {
	constructor() {
		super("copy"), this.Compiler = void 0, this.Parser = void 0, this.attachers = [], this.compiler = void 0, this.freezeIndex = -1, this.frozen = void 0, this.namespace = {}, this.parser = void 0, this.transformers = Du();
	}
	copy() {
		let t = new e(), n = -1;
		for (; ++n < this.attachers.length;) {
			let e = this.attachers[n];
			t.use(...e);
		}
		return t.data((0, Yu.default)(!0, {}, this.namespace)), t;
	}
	data(e, t) {
		return typeof e == "string" ? arguments.length === 2 ? (ed("data", this.frozen), this.namespace[e] = t, this) : Xu.call(this.namespace, e) && this.namespace[e] || void 0 : e ? (ed("data", this.frozen), this.namespace = e, this) : this.namespace;
	}
	freeze() {
		if (this.frozen) return this;
		let e = this;
		for (; ++this.freezeIndex < this.attachers.length;) {
			let [t, ...n] = this.attachers[this.freezeIndex];
			if (n[0] === !1) continue;
			n[0] === !0 && (n[0] = void 0);
			let r = t.call(e, ...n);
			typeof r == "function" && this.transformers.use(r);
		}
		return this.frozen = !0, this.freezeIndex = 1e400, this;
	}
	parse(e) {
		this.freeze();
		let t = rd(e), n = this.parser || this.Parser;
		return Qu("parse", n), n(String(t), t);
	}
	process(e, t) {
		let n = this;
		return this.freeze(), Qu("process", this.parser || this.Parser), $u("process", this.compiler || this.Compiler), t ? r(void 0, t) : new Promise(r);
		function r(r, i) {
			let a = rd(e), o = n.parse(a);
			n.run(o, a, function(e, t, r) {
				if (e || !t || !r) return s(e);
				let i = t, a = n.stringify(i, r);
				ad(a) ? r.value = a : r.result = a, s(e, r);
			});
			function s(e, n) {
				e || !n ? i(e) : r ? r(n) : t(void 0, n);
			}
		}
	}
	processSync(e) {
		let t = !1, n;
		return this.freeze(), Qu("processSync", this.parser || this.Parser), $u("processSync", this.compiler || this.Compiler), this.process(e, r), nd("processSync", "process", t), n;
		function r(e, r) {
			t = !0, wu(e), n = r;
		}
	}
	run(e, t, n) {
		td(e), this.freeze();
		let r = this.transformers;
		return !n && typeof t == "function" && (n = t, t = void 0), n ? i(void 0, n) : new Promise(i);
		function i(i, a) {
			let o = rd(t);
			r.run(e, o, s);
			function s(t, r, o) {
				let s = r || e;
				t ? a(t) : i ? i(s) : n(void 0, s, o);
			}
		}
	}
	runSync(e, t) {
		let n = !1, r;
		return this.run(e, t, i), nd("runSync", "run", n), r;
		function i(e, t) {
			wu(e), r = t, n = !0;
		}
	}
	stringify(e, t) {
		this.freeze();
		let n = rd(t), r = this.compiler || this.Compiler;
		return $u("stringify", r), td(e), r(e, n);
	}
	use(e, ...t) {
		let n = this.attachers, r = this.namespace;
		if (ed("use", this.frozen), e != null) {
			if (typeof e == "function") s(e, t);
			else if (typeof e == "object") Array.isArray(e) ? o(e) : a(e);
			else throw TypeError("Expected usable value, not `" + e + "`");
		}
		return this;
		function i(e) {
			if (typeof e == "function") s(e, []);
			else if (typeof e == "object") {
				if (Array.isArray(e)) {
					let [t, ...n] = e;
					s(t, n);
				} else a(e);
			} else throw TypeError("Expected usable value, not `" + e + "`");
		}
		function a(e) {
			if (!("plugins" in e) && !("settings" in e)) throw Error("Expected usable value but received an empty preset, which is probably a mistake: presets typically come with `plugins` and sometimes with `settings`, but this has neither");
			o(e.plugins), e.settings && (r.settings = (0, Yu.default)(!0, r.settings, e.settings));
		}
		function o(e) {
			let t = -1;
			if (e != null) {
				if (Array.isArray(e)) for (; ++t < e.length;) i(e[t]);
				else throw TypeError("Expected a list of plugins, not `" + e + "`");
			}
		}
		function s(e, t) {
			let r = -1, i = -1;
			for (; ++r < n.length;) if (n[r][0] === e) {
				i = r;
				break;
			}
			if (i === -1) n.push([e, ...t]);
			else if (t.length > 0) {
				let [r, ...a] = t, o = n[i][1];
				Eu(o) && Eu(r) && (r = (0, Yu.default)(!0, o, r)), n[i] = [
					e,
					r,
					...a
				];
			}
		}
	}
}().freeze();
function Qu(e, t) {
	if (typeof t != "function") throw TypeError("Cannot `" + e + "` without `parser`");
}
function $u(e, t) {
	if (typeof t != "function") throw TypeError("Cannot `" + e + "` without `compiler`");
}
function ed(e, t) {
	if (t) throw Error("Cannot call `" + e + "` on a frozen processor.\nCreate a new processor first, by calling it: use `processor()` instead of `processor`.");
}
function td(e) {
	if (!Eu(e) || typeof e.type != "string") throw TypeError("Expected node, got `" + e + "`");
}
function nd(e, t, n) {
	if (!n) throw Error("`" + e + "` finished async. Use `" + t + "` instead");
}
function rd(e) {
	return id(e) ? e : new Uu(e);
}
function id(e) {
	return !!(e && typeof e == "object" && "message" in e && "messages" in e);
}
function ad(e) {
	return typeof e == "string" || od(e);
}
function od(e) {
	return !!(e && typeof e == "object" && "byteLength" in e && "byteOffset" in e);
}
// node_modules/react-markdown/lib/index.js
var sd = [], cd = { allowDangerousHtml: !0 }, ld = /^(https?|ircs?|mailto|xmpp)$/i, ud = [
	{
		from: "astPlugins",
		id: "remove-buggy-html-in-markdown-parser"
	},
	{
		from: "allowDangerousHtml",
		id: "remove-buggy-html-in-markdown-parser"
	},
	{
		from: "allowNode",
		id: "replace-allownode-allowedtypes-and-disallowedtypes",
		to: "allowElement"
	},
	{
		from: "allowedTypes",
		id: "replace-allownode-allowedtypes-and-disallowedtypes",
		to: "allowedElements"
	},
	{
		from: "className",
		id: "remove-classname"
	},
	{
		from: "disallowedTypes",
		id: "replace-allownode-allowedtypes-and-disallowedtypes",
		to: "disallowedElements"
	},
	{
		from: "escapeHtml",
		id: "remove-buggy-html-in-markdown-parser"
	},
	{
		from: "includeElementIndex",
		id: "#remove-includeelementindex"
	},
	{
		from: "includeNodeIndex",
		id: "change-includenodeindex-to-includeelementindex"
	},
	{
		from: "linkTarget",
		id: "remove-linktarget"
	},
	{
		from: "plugins",
		id: "change-plugins-to-remarkplugins",
		to: "remarkPlugins"
	},
	{
		from: "rawSourcePos",
		id: "#remove-rawsourcepos"
	},
	{
		from: "renderers",
		id: "change-renderers-to-components",
		to: "components"
	},
	{
		from: "source",
		id: "change-source-to-children",
		to: "children"
	},
	{
		from: "sourcePos",
		id: "#remove-sourcepos"
	},
	{
		from: "transformImageUri",
		id: "#add-urltransform",
		to: "urlTransform"
	},
	{
		from: "transformLinkUri",
		id: "#add-urltransform",
		to: "urlTransform"
	}
];
function dd(e) {
	let t = fd(e), n = pd(e);
	return md(t.runSync(t.parse(n), n), e);
}
function fd(e) {
	let t = e.rehypePlugins || sd, n = e.remarkPlugins || sd, r = e.remarkRehypeOptions ? {
		...e.remarkRehypeOptions,
		...cd
	} : cd;
	return Zu().use(rl).use(n).use(Cu, r).use(t);
}
function pd(e) {
	let t = e.children || "", n = new Uu();
	return typeof t == "string" ? n.value = t : "" + t, n;
}
function md(e, t) {
	let n = t.allowedElements, r = t.allowElement, i = t.components, a = t.disallowedElements, o = t.skipHtml, s = t.unwrapDisallowed, c = t.urlTransform || hd;
	for (let e of ud) Object.hasOwn(t, e.from) && "" + e.from + (e.to ? "use `" + e.to + "` instead" : "remove it") + e.id;
	return du(e, l), Pa(e, {
		Fragment: W.Fragment,
		components: i,
		ignoreInvalidStyle: !0,
		jsx: W.jsx,
		jsxs: W.jsxs,
		passKeys: !0,
		passNode: !0
	});
	function l(e, t, i) {
		if (e.type === "raw" && i && typeof t == "number") return o ? i.children.splice(t, 1) : i.children[t] = {
			type: "text",
			value: e.value
		}, t;
		if (e.type === "element") {
			let t;
			for (t in ro) if (Object.hasOwn(ro, t) && Object.hasOwn(e.properties, t)) {
				let n = e.properties[t], r = ro[t];
				(r === null || r.includes(e.tagName)) && (e.properties[t] = c(String(n || ""), t, e));
			}
		}
		if (e.type === "element") {
			let o = n ? !n.includes(e.tagName) : a ? a.includes(e.tagName) : !1;
			if (!o && r && typeof t == "number" && (o = !r(e, t, i)), o && i && typeof t == "number") return s && e.children ? i.children.splice(t, 1, ...e.children) : i.children.splice(t, 1), t;
		}
	}
}
function hd(e) {
	let t = e.indexOf(":"), n = e.indexOf("?"), r = e.indexOf("#"), i = e.indexOf("/");
	return t === -1 || i !== -1 && t > i || n !== -1 && t > n || r !== -1 && t > r || ld.test(e.slice(0, t)) ? e : "";
}
// node_modules/ccount/index.js
function gd(e, t) {
	let n = String(e);
	if (typeof t != "string") throw TypeError("Expected character");
	let r = 0, i = n.indexOf(t);
	for (; i !== -1;) r++, i = n.indexOf(t, i + t.length);
	return r;
}
// node_modules/escape-string-regexp/index.js
function _d(e) {
	if (typeof e != "string") throw TypeError("Expected a string");
	return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
// node_modules/mdast-util-find-and-replace/lib/index.js
function vd(e, t, n) {
	let r = $l((n || {}).ignore || []), i = yd(t), a = -1;
	for (; ++a < i.length;) lu(e, o);
	function o(e, t, n) {
		if (e.type === "text" && typeof n == "number") return s(e, t, n);
		if (r(e, n, t[t.length - 1])) return cu;
	}
	function s(e, t, n) {
		let r = t[t.length - 1], o = i[a][0], s = i[a][1], c = 0, l = !1, u = [];
		o.lastIndex = 0;
		let d = o.exec(e.value);
		for (; d;) {
			let n = d.index, r = {
				index: d.index,
				input: d.input,
				stack: [...t, e]
			}, i = s(...d, r);
			if (typeof i == "string" && (i = i.length > 0 ? {
				type: "text",
				value: i
			} : void 0), i !== !1) {
				if (c !== n && f({
					type: "text",
					value: e.value.slice(c, n)
				}), Array.isArray(i)) for (let e of i) f(e);
				else i && f(i);
				c = n + d[0].length, l = !0;
			}
			if (i === !1 || d[0].length === 0) {
				let t = e.value.codePointAt(n) || 0;
				o.lastIndex = n + (/[uv]/.test(o.flags) && t > 65535 ? 2 : 1);
			}
			if (!o.global) break;
			d = o.exec(e.value);
		}
		return l ? (c < e.value.length && f({
			type: "text",
			value: e.value.slice(c)
		}), r.children.splice(n, 1, ...u)) : u = [e], n + u.length;
		function f(e) {
			let t = u[u.length - 1];
			t && t.type === "text" && e.type === "text" ? t.value += e.value : u.push(e);
		}
	}
}
function yd(e) {
	if (!Array.isArray(e)) throw TypeError("Expected find and replace tuple or list of tuples");
	let t = [], n = !e[0] || Array.isArray(e[0]) ? e : [e], r = -1;
	for (; ++r < n.length;) {
		let e = n[r];
		t.push([bd(e[0]), xd(e[1])]);
	}
	return t;
}
function bd(e) {
	return typeof e == "string" ? new RegExp(_d(e), "g") : e;
}
function xd(e) {
	return typeof e == "function" ? e : function() {
		return e;
	};
}
// node_modules/mdast-util-gfm-autolink-literal/lib/index.js
var Sd = "phrasing", Cd = [
	"autolink",
	"link",
	"image",
	"label"
];
function wd() {
	return {
		transforms: [Md],
		enter: {
			literalAutolink: Ed,
			literalAutolinkEmail: Dd,
			literalAutolinkHttp: Dd,
			literalAutolinkWww: Dd
		},
		exit: {
			literalAutolink: jd,
			literalAutolinkEmail: Ad,
			literalAutolinkHttp: Od,
			literalAutolinkWww: kd
		}
	};
}
function Td() {
	return { unsafe: [
		{
			character: "@",
			before: "[+\\-.\\w]",
			after: "[\\-.\\w]",
			inConstruct: Sd,
			notInConstruct: Cd
		},
		{
			character: ".",
			before: "[Ww]{3}",
			inConstruct: Sd,
			notInConstruct: Cd
		},
		{
			character: ":",
			before: "[PSps]",
			after: "\\/",
			inConstruct: Sd,
			notInConstruct: Cd
		}
	] };
}
function Ed(e) {
	this.enter({
		type: "link",
		title: null,
		url: "",
		children: [],
		position: void 0
	}, e);
}
function Dd(e) {
	this.config.enter.autolinkProtocol.call(this, e);
}
function Od(e) {
	this.config.exit.autolinkProtocol.call(this, e);
}
function kd(e) {
	this.config.exit.data.call(this, e);
	let t = this.stack[this.stack.length - 1];
	t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Ad(e) {
	this.config.exit.autolinkEmail.call(this, e);
}
function jd(e) {
	this.exit(e);
}
function Md(e) {
	vd(e, [
		[/(?<![\da-z])(https?:\/\/|www(?=\.))([\w-]*\.[\w\-.]*)([^\t\n\r ]*)/gi, Nd],
		[/(?<![\w+\-.@])xmpp:([\w+\-.]+)@([\w-]+(?:\.[\w-]+)+)(\/(?:[\w\-/]|\.(?=[\dA-Za-z]))*)?/g, Id],
		[/(?<![\w+\-.@])mailto:([\w+\-.]+)@([\w-]+(?:\.[\w-]+)+)/g, Fd],
		[/(?<![\w+\-.]|(?:^|[^\d@A-Za-z])(?:mailto|xmpp):)([\w+\-.]+)@([\w-]+(?:\.[\w-]+)+)/g, Pd]
	], { ignore: ["link", "linkReference"] });
}
function Nd(e, t, n, r, i) {
	if (!zd(i)) return !1;
	let a = "";
	if (/^w/i.test(t) && (n = t + n, t = "", a = "http://"), Do(n.charCodeAt(0)) || !Ld(n)) return !1;
	let o = Rd(n + r), s = {
		type: "link",
		title: null,
		url: a + t + o[0],
		children: [{
			type: "text",
			value: t + o[0],
			position: void 0
		}],
		position: void 0
	};
	return o[1] ? [s, {
		type: "text",
		value: o[1],
		position: void 0
	}] : s;
}
function Pd(e, t, n) {
	return !/[\d\-_]$/.test(n) && {
		type: "link",
		title: null,
		url: "mailto:" + t + "@" + n,
		children: [{
			type: "text",
			value: t + "@" + n,
			position: void 0
		}],
		position: void 0
	};
}
function Fd(e, t, n) {
	if (/[\d\-_]$/.test(n)) return !1;
	let r = "mailto:" + t + "@" + n;
	return {
		type: "link",
		title: null,
		url: r,
		children: [{
			type: "text",
			value: r,
			position: void 0
		}],
		position: void 0
	};
}
function Id(e, t, n, r, i) {
	if (/[\d\-_]$/.test(n) || r && (!/[A-Za-z]$/.test(r) || i.input.charAt(i.index + e.length) === "@")) return !1;
	let a = "xmpp:" + t + "@" + n + (r || "");
	return {
		type: "link",
		title: null,
		url: a,
		children: [{
			type: "text",
			value: a,
			position: void 0
		}],
		position: void 0
	};
}
function Ld(e) {
	let t = e.split(".");
	return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[\dA-Za-z]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[\dA-Za-z]/.test(t[t.length - 2])));
}
function Rd(e) {
	let t = e.length;
	for (; t > 0;) {
		let n = e.charCodeAt(t - 1);
		if (n === 33 || n === 34 || n === 38 || n === 39 || n === 41 || n === 44 || n === 46 || n === 58 || n === 59 || n === 60 || n === 62 || n === 63 || n === 93 || n === 125) t--;
		else break;
	}
	if (t === e.length) return [e, void 0];
	let n = e.slice(t);
	e = e.slice(0, t);
	let r = n.indexOf(")"), i = gd(e, "("), a = gd(e, ")");
	for (; r !== -1 && i > a;) e += n.slice(0, r + 1), n = n.slice(r + 1), r = n.indexOf(")"), a++;
	return [e, n];
}
function zd(e) {
	let t = e.input.charCodeAt(e.index - 1);
	return e.index === 0 || Oo(t) || Do(t);
}
// node_modules/mdast-util-gfm-footnote/lib/index.js
Yd.peek = Jd;
function Bd() {
	this.buffer();
}
function Vd(e) {
	this.enter({
		type: "footnoteReference",
		identifier: "",
		label: ""
	}, e);
}
function Hd() {
	this.buffer();
}
function Ud(e) {
	this.enter({
		type: "footnoteDefinition",
		identifier: "",
		label: "",
		children: []
	}, e);
}
function Wd(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	n.type, n.identifier = yo(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function Gd(e) {
	this.exit(e);
}
function Kd(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	n.type, n.identifier = yo(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function qd(e) {
	this.exit(e);
}
function Jd() {
	return "[";
}
function Yd(e, t, n, r) {
	let i = n.createTracker(r), a = i.move("[^"), o = n.enter("footnoteReference"), s = n.enter("reference");
	return a += i.move(n.safe(n.associationId(e), {
		after: "]",
		before: a
	})), s(), o(), a += i.move("]"), a;
}
function Xd() {
	return {
		enter: {
			gfmFootnoteCallString: Bd,
			gfmFootnoteCall: Vd,
			gfmFootnoteDefinitionLabelString: Hd,
			gfmFootnoteDefinition: Ud
		},
		exit: {
			gfmFootnoteCallString: Wd,
			gfmFootnoteCall: Gd,
			gfmFootnoteDefinitionLabelString: Kd,
			gfmFootnoteDefinition: qd
		}
	};
}
function Zd(e) {
	let t = !1;
	return e && e.firstLineBlank && (t = !0), {
		handlers: {
			footnoteDefinition: n,
			footnoteReference: Yd
		},
		unsafe: [{
			character: "[",
			inConstruct: [
				"label",
				"phrasing",
				"reference"
			]
		}]
	};
	function n(e, n, r, i) {
		let a = r.createTracker(i), o = a.move("[^"), s = r.enter("footnoteDefinition"), c = r.enter("label");
		return o += a.move(r.safe(r.associationId(e), {
			before: o,
			after: "]"
		})), c(), o += a.move("]:"), e.children && e.children.length > 0 && (a.shift(4), o += a.move((t ? "\n" : " ") + r.indentLines(r.containerFlow(e, a.current()), t ? $d : Qd))), s(), o;
	}
}
function Qd(e, t, n) {
	return t === 0 ? e : $d(e, t, n);
}
function $d(e, t, n) {
	return (n ? "" : "    ") + e;
}
// node_modules/mdast-util-gfm-strikethrough/lib/index.js
var ef = [
	"autolink",
	"destinationLiteral",
	"destinationRaw",
	"reference",
	"titleQuote",
	"titleApostrophe"
];
of.attention = sf, of.peek = cf;
function tf() {
	return {
		canContainEols: ["delete"],
		enter: { strikethrough: rf },
		exit: { strikethrough: af }
	};
}
function nf() {
	return {
		handlers: { delete: of },
		unsafe: [{
			character: "~",
			inConstruct: "phrasing",
			notInConstruct: ef
		}]
	};
}
function rf(e) {
	this.enter({
		type: "delete",
		children: [],
		position: void 0
	}, e);
}
function af(e) {
	this.exit(e);
}
function of(e, t, n, r) {
	let i = n.createTracker(r), a = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough"), s = i.move(a);
	return s += n.containerPhrasing(e, {
		...i.current(),
		before: s,
		after: "~"
	}), s += i.move(a), o(), s;
}
function sf() {
	return {
		construct: "strikethrough",
		markers: ["~"],
		sizes: [2, 1]
	};
}
function cf() {
	return "~";
}
// node_modules/markdown-table/index.js
function lf(e) {
	return e.length;
}
function uf(e, t) {
	let n = t || {}, r = (n.align || []).concat(), i = n.stringLength || lf, a = [], o = [], s = [], c = [], l = 0, u = -1;
	for (; ++u < e.length;) {
		let t = [], r = [], a = -1;
		for (e[u].length > l && (l = e[u].length); ++a < e[u].length;) {
			let o = df(e[u][a]);
			if (n.alignDelimiters !== !1) {
				let e = i(o);
				r[a] = e, (c[a] === void 0 || e > c[a]) && (c[a] = e);
			}
			t.push(o);
		}
		o[u] = t, s[u] = r;
	}
	let d = -1;
	if (typeof r == "object" && "length" in r) for (; ++d < l;) a[d] = ff(r[d]);
	else {
		let e = ff(r);
		for (; ++d < l;) a[d] = e;
	}
	d = -1;
	let f = [], p = [];
	for (; ++d < l;) {
		let e = a[d], t = "", r = "";
		e === 99 ? (t = ":", r = ":") : e === 108 ? t = ":" : e === 114 && (r = ":");
		let i = n.alignDelimiters === !1 ? 1 : Math.max(1, c[d] - t.length - r.length), o = t + "-".repeat(i) + r;
		n.alignDelimiters !== !1 && (i = t.length + i + r.length, i > c[d] && (c[d] = i), p[d] = i), f[d] = o;
	}
	o.splice(1, 0, f), s.splice(1, 0, p), u = -1;
	let m = [];
	for (; ++u < o.length;) {
		let e = o[u], t = s[u], r = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : l;
		d = -1;
		let i = [];
		for (; ++d < r;) {
			let o = e[d] || "", s = "", l = "";
			if (n.alignDelimiters !== !1) {
				let e = c[d] - (t[d] || 0), n = a[d];
				if (n === 114) s = " ".repeat(e);
				else if (n === 99) {
					let t = e / 2;
					e % 2 ? (s = " ".repeat(t + .5), l = " ".repeat(t - .5)) : (s = " ".repeat(t), l = s);
				} else l = " ".repeat(e);
			}
			n.delimiterStart !== !1 && !d && i.push("|"), n.padding === !1 || n.alignDelimiters === !1 && o === "" || n.delimiterStart === !1 && !d || i.push(" "), n.alignDelimiters !== !1 && i.push(s), i.push(o), n.alignDelimiters !== !1 && i.push(l), n.padding !== !1 && i.push(" "), (n.delimiterEnd !== !1 || d !== r - 1) && i.push("|");
		}
		m.push(n.delimiterEnd === !1 ? i.join("").replace(/ +$/, "") : i.join(""));
	}
	return m.join("\n");
}
function df(e) {
	return e == null ? "" : String(e);
}
function ff(e) {
	let t = typeof e == "string" ? e.codePointAt(0) : 0;
	return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
// node_modules/mdast-util-phrasing/lib/index.js
var pf = $l([
	"break",
	"delete",
	"emphasis",
	"footnote",
	"footnoteReference",
	"image",
	"imageReference",
	"inlineCode",
	"inlineMath",
	"link",
	"linkReference",
	"mdxJsxTextElement",
	"mdxTextExpression",
	"strong",
	"text",
	"textDirective"
]);
// node_modules/mdast-util-to-markdown/lib/handle/blockquote.js
function mf(e, t, n, r) {
	let i = n.enter("blockquote"), a = n.createTracker(r);
	a.move("> "), a.shift(2);
	let o = n.indentLines(n.containerFlow(e, a.current()), hf);
	return i(), o;
}
function hf(e, t, n) {
	return ">" + (n ? "" : " ") + e;
}
// node_modules/mdast-util-to-markdown/lib/util/pattern-in-scope.js
function gf(e, t) {
	return _f(e, t.inConstruct, !0) && !_f(e, t.notInConstruct, !1);
}
function _f(e, t, n) {
	if (typeof t == "string" && (t = [t]), !t || t.length === 0) return n;
	let r = -1;
	for (; ++r < t.length;) if (e.includes(t[r])) return !0;
	return !1;
}
// node_modules/mdast-util-to-markdown/lib/handle/break.js
function vf(e, t, n, r) {
	let i = -1;
	for (; ++i < n.unsafe.length;) {
		let e = n.unsafe[i];
		if (e.character === "\n" && !e.before && !e.after && gf(n.stack, e)) return /[\t ]/.test(r.before) ? "" : " ";
	}
	return "\\\n";
}
// node_modules/longest-streak/index.js
function yf(e, t) {
	let n = String(e), r = n.indexOf(t), i = r, a = 0, o = 0;
	if (typeof t != "string") throw TypeError("Expected substring");
	for (; r !== -1;) r === i ? ++a > o && (o = a) : a = 1, i = r + t.length, r = n.indexOf(t, i);
	return o;
}
// node_modules/mdast-util-to-markdown/lib/util/format-code-as-indented.js
function bf(e, t) {
	return !(t.options.fences !== !1 || !e.value || e.lang || !/[^\n\r ]/.test(e.value) || /^[\t ]*(?:[\n\r]|$)|(?:^|[\n\r])[\t ]*$/.test(e.value));
}
// node_modules/mdast-util-to-markdown/lib/util/check-fence.js
function xf(e) {
	let t = e.options.fence || "`";
	if (t !== "`" && t !== "~") throw Error("Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/handle/code.js
function Sf(e, t, n, r) {
	let i = xf(n), a = e.value || "";
	if (bf(e, n)) {
		let e = n.enter("codeIndented"), t = n.indentLines(a, Cf);
		return e(), t;
	}
	let o = n.createTracker(r), s = i.repeat(Math.max(yf(a, i) + 1, 3)), c = n.enter("codeFenced"), l = i === "`" ? "GraveAccent" : "Tilde", u = o.move(s);
	if (e.lang) {
		let t = n.enter(`codeFencedLang${l}`);
		u += o.move(n.safe(e.lang, {
			before: u,
			after: " ",
			encode: ["`"],
			...o.current()
		})), t();
	}
	if (e.lang && e.meta) {
		let t = n.enter(`codeFencedMeta${l}`);
		u += o.move(" "), u += o.move(n.safe(e.meta, {
			before: u,
			after: "\n",
			encode: ["`"],
			...o.current()
		})), t();
	}
	return u += o.move("\n"), a && (u += o.move(a + "\n")), u += o.move(s), c(), u;
}
function Cf(e, t, n) {
	return (n ? "" : "    ") + e;
}
// node_modules/mdast-util-to-markdown/lib/util/check-quote.js
function wf(e) {
	let t = e.options.quote || "\"";
	if (t !== "\"" && t !== "'") throw Error("Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/handle/definition.js
function Tf(e, t, n, r) {
	let i = wf(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.enter("definition"), s = n.enter("label"), c = n.createTracker(r), l = c.move("[");
	return l += c.move(n.safe(n.associationId(e), {
		before: l,
		after: "]",
		...c.current()
	})), l += c.move("]: "), s(), !e.url || /^<|[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), l += c.move("<"), l += c.move(n.safe(e.url, {
		before: l,
		after: ">",
		...c.current()
	})), l += c.move(">")) : (s = n.enter("destinationRaw"), l += c.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : "\n",
		...c.current()
	}))), s(), e.title && (s = n.enter(`title${a}`), l += c.move(" " + i), l += c.move(n.safe(e.title, {
		before: l,
		after: i,
		...c.current()
	})), l += c.move(i), s()), o(), l;
}
// node_modules/mdast-util-to-markdown/lib/util/check-emphasis.js
function Ef(e) {
	let t = e.options.emphasis || "*";
	if (t !== "*" && t !== "_") throw Error("Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/util/character.js
function Df(e) {
	let t = e.codePointAt(0);
	return t === void 0 ? "" : String.fromCodePoint(t);
}
function Of(e) {
	let t = e.codePointAt(e.length - 2);
	return t !== void 0 && t > 65535 ? e.slice(-2) : e.slice(-1);
}
// node_modules/mdast-util-to-markdown/lib/util/encode-character-reference.js
function kf(e) {
	return "&#x" + e.toString(16).toUpperCase() + ";";
}
// node_modules/mdast-util-to-markdown/lib/util/encode-info.js
function Af(e, t, n) {
	let r = Bo(e), i = Bo(t);
	return r === void 0 ? i === void 0 ? n === "_" ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !0
	} : r === 1 ? i === void 0 ? {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !1
	} : i === void 0 ? {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !1
	} : {
		inside: !1,
		outside: !1
	};
}
// node_modules/mdast-util-to-markdown/lib/util/html-kind.js
function jf(e) {
	if (e.charCodeAt(0) !== 60) return;
	let t = e.charCodeAt(1);
	if (t === 33) {
		let t = e.charCodeAt(2);
		return t === 45 ? 2 : t === 91 ? 5 : bo(t) ? 4 : void 0;
	}
	if (t === 63) return 3;
	let n = t === 47, r = n ? 2 : 1, i = r, a = e.charCodeAt(i);
	if (!bo(a)) return;
	for (; a === 45 || xo(a);) a = e.charCodeAt(++i);
	let o = e.slice(r, i).toLowerCase();
	return !n && a !== 47 && zs.includes(o) ? 1 : Rs.includes(o) ? 6 : 7;
}
// node_modules/mdast-util-to-markdown/lib/util/container-phrasing.js
var Mf = /* @__PURE__ */ new Map([["*", !1], ["_", !0]]);
function Nf(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	for (let i of e) {
		let e = n.get(i);
		if (e && i.attention && t.some((e) => e.attention === i.attention)) for (let t of e.tokens) r.add(t.attention);
	}
	let i = [];
	for (let t of e) t.attention && r.delete(t.attention) && i.push(t.attention);
	return i.reverse(), i;
}
function Pf(e, t, n) {
	let r = [], i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = 0;
	for (; o < e.length;) {
		if (!e[o].attention) {
			o++;
			continue;
		}
		let s = e[o].value.charAt(0), c = Mf.get(s), l = o + 1;
		for (; l < e.length && e[l].attention && e[l].value.charAt(0) === s;) l++;
		let u = o ? e[o - 1].value : t, d = Bo(u.charCodeAt(u.length - 1)), f = Bo((l < e.length ? e[l].value : n).charCodeAt(0)), p = !f || f === 2 && !!d, m = !d || d === 2 && !!f, h = {
			tokens: e.slice(o, l),
			markers: [],
			start: 0,
			end: 0,
			open: c ? p && (!!d || !m) : p,
			close: c ? m && (!!f || !p) : m,
			split: c !== void 0
		};
		for (let e of h.tokens) {
			i.set(e, [...h.tokens]), a.set(e, h);
			let t = e.value.length;
			for (; t--;) h.markers.push(e);
		}
		h.end = h.markers.length, r.push(h), o = l;
	}
	for (Lf(r, i), o = -1; ++o < e.length;) {
		let t = i.get(e[o]);
		if (t) return {
			attention: Nf(e, t, a),
			index: o
		};
	}
}
function Ff(e, t) {
	let n = e[t ? 0 : e.length - 1];
	if (!n || n.attention) return;
	let r = t ? Df(n.value) : Of(n.value), i = kf(r.codePointAt(0));
	if (t) n.value = i + n.value.slice(r.length);
	else {
		let e = n.value.slice(0, n.value.length - r.length), t = 0;
		for (; e.charCodeAt(e.length - 1 - t) === 92;) t++;
		t % 2 && (e += "\\"), n.value = e + i;
	}
}
function If(e, t, n, r, i) {
	for (let a of n.attention) {
		let o = t.get(a) || a.sequences[0];
		for (let s of a.sequences) {
			if (s === o) continue;
			let c = new Map(t);
			c.set(a, s);
			let l = Uf(e, c, r, i), u = Pf(l, r, i);
			if (!u || u.index > n.index) return {
				chosen: c,
				mistake: u,
				tokens: l
			};
		}
	}
}
function Lf(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = r.tokens[0].value.charAt(0), i = n.get(e);
		i || (i = [], n.set(e, i));
		let a = r.close ? i.length : 0;
		for (; a-- && r.start < r.end;) {
			let e = i[a], n = e.end - e.start, o = r.end - r.start;
			if (r.split ? (e.close || r.open) && o % 3 && !((n + o) % 3) : n !== e.markers.length || n !== o) continue;
			let s = r.split ? n > 1 && o > 1 ? 2 : 1 : o, c = e.markers.slice(e.end - s, e.end), l = r.markers.slice(r.start, r.start + s), u = c[0], d = l[0];
			if (u === c[s - 1] && u.value.length === s && d === l[s - 1] && d.value.length === s && u.attention === d.attention) t.delete(u), t.delete(d);
			else {
				let e = [.../* @__PURE__ */ new Set([...c, ...l])];
				for (let n of e) {
					let r = t.get(n);
					r && r.push(...e);
				}
			}
			e.end -= s, r.start += s, e.start === e.end && i.splice(a, 1), a = i.length;
		}
		r.open && r.start < r.end && i.push(r);
	}
}
function Rf(e, t, n) {
	if (t.length === 0) throw Error("Cannot serialize `" + e + "` as attention without markers, expected one or more markers");
	if (n.length === 0) throw Error("Cannot serialize `" + e + "` as attention without sizes, expected one or more sizes");
	for (let t of n) if (!Number.isSafeInteger(t) || t < 1) throw Error("Cannot serialize `" + e + "` as attention with `" + t + "` as size, expected positive integer");
	let r = [];
	for (let i of t) {
		if (i.length !== 1) throw Error("Cannot serialize `" + e + "` as attention with `" + i + "` as marker, expected a single ascii character");
		if (!Eo(i.charCodeAt(0))) throw Error("Cannot serialize `" + e + "` as attention with `" + i + "` as marker, expected ascii punctuation");
		for (let e of n) r.push(i.repeat(e));
	}
	return r;
}
function zf(e, t, n) {
	let r = t.indexStack, i = e.children || [], a = [], o = -1, s = n.before;
	r.push(-1);
	let c = t.createTracker(n);
	for (; ++o < i.length;) {
		let l = i[o], u;
		if (r[r.length - 1] = o, o + 1 < i.length) {
			let n = t.handle.handlers[i[o + 1].type];
			n && n.peek && (n = n.peek), u = n ? Df(n(i[o + 1], e, t, {
				before: "",
				after: "",
				...c.current()
			})) : "";
		} else u = n.after;
		let d = a[a.length - 1];
		typeof d == "string" && (s === "\r" || s === "\n") && l.type === "html" && jf(l.value) !== 7 && (a[a.length - 1] = d.replace(/(\r?\n|\r)$/, " "), s = " ", c = t.createTracker(n), c.move(Wf(a, n.before, n.after)));
		let f = t.handle.handlers[l.type];
		if (f && f.attention) {
			let e = Bf(l, f.attention, t, c);
			if (!e) continue;
			a.push(e), s = Of(e.sequences[0]);
		} else {
			let n = t.handle(l, e, t, {
				...c.current(),
				after: u,
				before: s
			});
			if (!n) continue;
			c.move(n), a.push(n), s = Of(n);
		}
	}
	return r.pop(), a;
}
function Bf(e, t, n, r) {
	let { construct: i, markers: a, sizes: o } = t(e, n), s = Rf(e.type, a, o), c = s[0], l = n.enter(i), u = n.createTracker(r.current());
	u.move(c);
	let d = zf(e, n, {
		...u.current(),
		before: c,
		after: c
	});
	if (l(), d.length !== 0) return r.move(c), r.move(Wf(d, c, c)), r.move(c), {
		children: d,
		sequences: s
	};
}
function Vf(e, t, n, r) {
	let i = Uf(e, t, n, r), a = Pf(i, n, r);
	for (; a;) {
		let o = If(e, t, a, n, r);
		if (!o) return;
		t = o.chosen, i = o.tokens, a = o.mistake;
	}
	return i;
}
function Hf(e, t, n, r) {
	let i = n, a = -1;
	for (; ++a < e.length;) {
		let o = e[a];
		if (typeof o == "string") {
			i = "";
			continue;
		}
		let s = a === e.length - 1 ? r : "", c = o.sequences.find(function(t) {
			let r = t.charAt(0);
			return r !== i.charAt(0) && r !== s.charAt(0) || e.length === 1 && Mf.has(r) && t.length > n.length;
		}) || o.sequences[0];
		c !== o.sequences[0] && t.set(o, c), Hf(o.children, t, c, c), i = c;
	}
}
function Uf(e, t, n, r) {
	let i = [], a, o = Of(n), s = -1;
	for (; ++s < e.length;) {
		let n = e[s];
		if (typeof n == "string") {
			let e = {
				value: n,
				attention: void 0
			};
			a && a === Df(n) && Ff([e], !0), a = void 0, i.push(e), e.value && (o = Of(e.value));
			continue;
		}
		let c = t.get(n) || n.sequences[0], l = c.charAt(0), u = e[s + 1], d = o, f = Df(u === void 0 ? r : typeof u == "string" ? u : t.get(u) || u.sequences[0]), p = Uf(n.children, t, c, c), m = p[0].value, h = Af(d.charCodeAt(d.length - 1), m.charCodeAt(0), l);
		h.inside && Ff(p, !0);
		let g = Of(p[p.length - 1].value), _ = Af(f.charCodeAt(0), g.charCodeAt(g.length - 1), l);
		_.inside && Ff(p, !1), h.outside && d !== "\n" && d !== "\r" && Ff(i, !1), _.outside && (a = f), i.push({
			value: c,
			attention: n
		}, ...p, {
			value: c,
			attention: n
		}), o = c.charAt(c.length - 1);
	}
	return i;
}
function Wf(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	Hf(e, r, t, n);
	let i = (r.size > 0 ? Vf(e, r, t, n) : void 0) || Vf(e, /* @__PURE__ */ new Map(), t, n) || Uf(e, /* @__PURE__ */ new Map(), t, n), a = "";
	for (let e of i) a += e.value;
	return a;
}
Gf.attention = Kf, Gf.peek = qf;
function Gf(e, t, n, r) {
	let i = n.enter("phrasing"), a = Bf(e, Kf, n, n.createTracker(r)), o = a ? Wf([a], r.before, r.after) : "";
	return i(), o;
}
function Kf(e, t) {
	return {
		construct: "emphasis",
		markers: Ef(t) === "*" ? ["*", "_"] : ["_", "*"],
		sizes: [1]
	};
}
function qf(e, t, n) {
	return n.options.emphasis || "*";
}
// node_modules/mdast-util-to-markdown/lib/util/format-heading-as-setext.js
function Jf(e, t) {
	let n = !1;
	return du(e, function(e) {
		if ("value" in e && /\r?\n|\r/.test(e.value) || e.type === "break") return n = !0, !1;
	}), !!((!e.depth || e.depth < 3) && ao(e) && (t.options.setext || n));
}
// node_modules/mdast-util-to-markdown/lib/handle/heading.js
function Yf(e, t, n, r) {
	let i = Math.max(Math.min(6, e.depth || 1), 1), a = n.createTracker(r);
	if (Jf(e, n)) {
		let t = n.enter("headingSetext"), r = n.enter("phrasing"), o = n.containerPhrasing(e, {
			...a.current(),
			before: "\n",
			after: "\n"
		});
		return r(), t(), o + "\n" + (i === 1 ? "=" : "-").repeat(o.length - (Math.max(o.lastIndexOf("\r"), o.lastIndexOf("\n")) + 1));
	}
	let o = "#".repeat(i), s = n.enter("headingAtx"), c = n.enter("phrasing");
	a.move(o + " ");
	let l = n.containerPhrasing(e, {
		before: "# ",
		after: "\n",
		...a.current()
	}), u = l.charCodeAt(0);
	return (u === 9 || u === 32) && (l = kf(u) + l.slice(1)), l = l ? o + " " + l : o, n.options.closeAtx && (l += " " + o), c(), s(), l;
}
// node_modules/mdast-util-to-markdown/lib/handle/html.js
Xf.peek = Zf;
function Xf(e) {
	return e.value || "";
}
function Zf() {
	return "<";
}
// node_modules/mdast-util-to-markdown/lib/handle/image.js
Qf.peek = $f;
function Qf(e, t, n, r) {
	let i = wf(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.enter("image"), s = n.enter("label"), c = n.createTracker(r), l = c.move("![");
	return l += c.move(n.safe(e.alt, {
		before: l,
		after: "]",
		...c.current()
	})), l += c.move("]("), s(), !e.url && e.title || /^<|[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), l += c.move("<"), l += c.move(n.safe(e.url, {
		before: l,
		after: ">",
		...c.current()
	})), l += c.move(">")) : (s = n.enter("destinationRaw"), l += c.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : ")",
		...c.current()
	}))), s(), e.title && (s = n.enter(`title${a}`), l += c.move(" " + i), l += c.move(n.safe(e.title, {
		before: l,
		after: i,
		...c.current()
	})), l += c.move(i), s()), l += c.move(")"), o(), l;
}
function $f() {
	return "!";
}
// node_modules/mdast-util-to-markdown/lib/handle/image-reference.js
ep.peek = tp;
function ep(e, t, n, r) {
	let i = e.referenceType, a = n.enter("imageReference"), o = n.enter("label"), s = n.createTracker(r), c = s.move("!["), l = n.safe(e.alt, {
		before: c,
		after: "]",
		...s.current()
	});
	c += s.move(l + "]["), o();
	let u = n.stack;
	n.stack = u.filter(function(e) {
		return e !== "phrasing";
	}), o = n.enter("reference");
	let d = n.safe(n.associationId(e), {
		before: c,
		after: "]",
		...s.current()
	});
	return o(), n.stack = u, a(), i === "full" || !l || l !== d ? c += s.move(d + "]") : i === "shortcut" ? c = c.slice(0, -1) : c += s.move("]"), c;
}
function tp() {
	return "!";
}
// node_modules/mdast-util-to-markdown/lib/handle/inline-code.js
np.peek = rp;
function np(e, t, n) {
	let r = e.value || "", i = "`", a = -1;
	for (; RegExp("(^|[^`])" + i + "([^`]|$)").test(r);) i += "`";
	for (/[^\n\r ]/.test(r) && (/^[\n\r ]/.test(r) && /[\n\r ]$/.test(r) || /^`|`$/.test(r)) && (r = " " + r + " "); ++a < n.unsafe.length;) {
		let e = n.unsafe[a], t = n.compilePattern(e);
		if (!e.atBreak) continue;
		let i;
		for (; i = t.exec(r);) {
			let e = i.index;
			r.charCodeAt(e) === 10 && r.charCodeAt(e - 1) === 13 && e--, r = r.slice(0, e) + " " + r.slice(i.index + 1);
		}
	}
	return i + r + i;
}
function rp() {
	return "`";
}
// node_modules/mdast-util-to-markdown/lib/util/format-link-as-autolink.js
function ip(e, t) {
	let n = ao(e);
	return !(t.options.resourceLink || !e.url || e.title || !e.children || e.children.length !== 1 || e.children[0].type !== "text" || n !== e.url && "mailto:" + n !== e.url || !/^[a-z][+\-.a-z]+:/i.test(e.url) || /[\0- <>\u007F]/.test(e.url));
}
// node_modules/mdast-util-to-markdown/lib/handle/link.js
ap.peek = op;
function ap(e, t, n, r) {
	let i = wf(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.createTracker(r);
	if (ip(e, n)) {
		let t = n.stack;
		n.stack = t.filter(function(e) {
			return e !== "phrasing";
		});
		let r = n.enter("autolink"), i = o.move("<");
		return i += o.move(n.containerPhrasing(e, {
			before: i,
			after: ">",
			...o.current()
		})), i += o.move(">"), r(), n.stack = t, i;
	}
	let s = n.enter("link"), c = n.enter("label"), l = o.move("["), u = n.containerPhrasing(e, {
		before: l,
		after: "](",
		...o.current()
	});
	l += o.move(u), c(), l += o.move("](");
	let d = /^<|[\0- \u007F]/.test(e.url), f = r.before.charAt(r.before.length - 1), p = e.title || void 0;
	if (!p && !d && (f === "\n" || f === "\r")) {
		let e = 0;
		for (; e < u.length && u.charCodeAt(e) !== 93;) e += u.charCodeAt(e) === 92 ? 2 : 1;
		u.charCodeAt(e + 1) === 58 && (p = "");
	}
	return !e.url && typeof p == "string" || d ? (c = n.enter("destinationLiteral"), l += o.move("<"), l += o.move(n.safe(e.url, {
		before: l,
		after: ">",
		...o.current()
	})), l += o.move(">")) : (c = n.enter("destinationRaw"), l += o.move(n.safe(e.url, {
		before: l,
		after: typeof p == "string" ? " " : ")",
		...o.current()
	}))), c(), typeof p == "string" && (c = n.enter(`title${a}`), l += o.move(" " + i), l += o.move(n.safe(p, {
		before: l,
		after: i,
		...o.current()
	})), l += o.move(i), c()), l += o.move(")"), s(), l;
}
function op(e, t, n) {
	return ip(e, n) ? "<" : "[";
}
// node_modules/mdast-util-to-markdown/lib/handle/link-reference.js
sp.peek = cp;
function sp(e, t, n, r) {
	let i = e.referenceType, a = n.enter("linkReference"), o = n.enter("label"), s = n.createTracker(r), c = s.move("["), l = n.containerPhrasing(e, {
		before: c,
		after: "]",
		...s.current()
	});
	c += s.move(l + "]["), o();
	let u = n.stack;
	n.stack = u.filter(function(e) {
		return e !== "phrasing";
	}), o = n.enter("reference");
	let d = n.safe(n.associationId(e), {
		before: c,
		after: "]",
		...s.current()
	});
	return o(), n.stack = u, a(), i === "full" || !l || l !== d ? c += s.move(d + "]") : i === "shortcut" ? c = c.slice(0, -1) : c += s.move("]"), c;
}
function cp() {
	return "[";
}
// node_modules/mdast-util-to-markdown/lib/util/check-bullet.js
function lp(e) {
	let t = e.options.bullet || "*";
	if (t !== "*" && t !== "+" && t !== "-") throw Error("Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/util/check-bullet-other.js
function up(e) {
	let t = lp(e), n = e.options.bulletOther;
	if (!n) return t === "*" ? "-" : "*";
	if (n !== "*" && n !== "+" && n !== "-") throw Error("Cannot serialize items with `" + n + "` for `options.bulletOther`, expected `*`, `+`, or `-`");
	if (n === t) throw Error("Expected `bullet` (`" + t + "`) and `bulletOther` (`" + n + "`) to be different");
	return n;
}
// node_modules/mdast-util-to-markdown/lib/util/check-bullet-ordered.js
function dp(e) {
	let t = e.options.bulletOrdered || ".";
	if (t !== "." && t !== ")") throw Error("Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/util/check-rule.js
function fp(e) {
	let t = e.options.rule || "*";
	if (t !== "*" && t !== "-" && t !== "_") throw Error("Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/handle/list.js
function pp(e, t, n, r) {
	let i = n.enter("list"), a = n.bulletCurrent, o = e.ordered ? dp(n) : lp(n), s = e.ordered ? o === "." ? ")" : "." : up(n), c = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
	if (!e.ordered) {
		let t = e.children ? e.children[0] : void 0;
		if (o !== "*" && o !== "-" || !t || t.children && t.children[0] || n.stack[n.stack.length - 1] !== "list" || n.stack[n.stack.length - 2] !== "listItem" || n.stack[n.stack.length - 3] !== "list" || n.stack[n.stack.length - 4] !== "listItem" || n.indexStack[n.indexStack.length - 1] !== 0 || n.indexStack[n.indexStack.length - 2] !== 0 || n.indexStack[n.indexStack.length - 3] !== 0 || (c = !0), fp(n) === o && t) {
			let t = -1;
			for (; ++t < e.children.length;) {
				let n = e.children[t];
				if (n && n.type === "listItem" && n.children && n.children[0] && n.children[0].type === "thematicBreak") {
					c = !0;
					break;
				}
			}
		}
	}
	c && (o = s), n.bulletCurrent = o;
	let l = n.containerFlow(e, r);
	return n.bulletLastUsed = o, n.bulletCurrent = a, i(), l;
}
// node_modules/mdast-util-to-markdown/lib/util/check-list-item-indent.js
function mp(e) {
	let t = e.options.listItemIndent || "one";
	if (t !== "tab" && t !== "one" && t !== "mixed") throw Error("Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/handle/list-item.js
function hp(e, t, n, r) {
	let i = mp(n), a = n.bulletCurrent || lp(n);
	t && t.type === "list" && t.ordered && (a = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + a);
	let o = a.length + 1;
	(i === "tab" || i === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (o = Math.ceil(o / 4) * 4);
	let s = n.createTracker(r);
	s.move(a + " ".repeat(o - a.length)), s.shift(o);
	let c = n.enter("listItem"), l = n.indentLines(n.containerFlow(e, s.current()), u);
	return c(), l;
	function u(e, t, n) {
		return t ? (n ? "" : " ".repeat(o)) + e : (n ? a : a + " ".repeat(o - a.length)) + e;
	}
}
// node_modules/mdast-util-to-markdown/lib/handle/paragraph.js
function gp(e, t, n, r) {
	let i = n.enter("paragraph"), a = n.enter("phrasing"), o = n.containerPhrasing(e, r);
	return a(), i(), o;
}
// node_modules/mdast-util-to-markdown/lib/handle/root.js
function _p(e, t, n, r) {
	if (!e.children.some(function(e) {
		return pf(e);
	})) return n.containerFlow(e, r);
	let i = n.enter("phrasing"), a = n.containerPhrasing(e, r);
	return i(), a;
}
// node_modules/mdast-util-to-markdown/lib/util/check-strong.js
function vp(e) {
	let t = e.options.strong || "*";
	if (t !== "*" && t !== "_") throw Error("Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`");
	return t;
}
yp.attention = bp, yp.peek = xp;
function yp(e, t, n, r) {
	let i = n.enter("phrasing"), a = Bf(e, bp, n, n.createTracker(r)), o = a ? Wf([a], r.before, r.after) : "";
	return i(), o;
}
function bp(e, t) {
	return {
		construct: "strong",
		markers: vp(t) === "*" ? ["*", "_"] : ["_", "*"],
		sizes: [2]
	};
}
function xp(e, t, n) {
	return n.options.strong || "*";
}
// node_modules/mdast-util-to-markdown/lib/handle/text.js
function Sp(e, t, n, r) {
	/* c8 ignore next -- parent always passed */
	let i = t ? t.children : [], a = n.indexStack[n.indexStack.length - 1];
	return n.safe(e.value, {
		...r,
		afterNode: i[a + 1],
		beforeNode: i[a - 1]
	});
}
// node_modules/mdast-util-to-markdown/lib/util/check-rule-repetition.js
function Cp(e) {
	let t = e.options.ruleRepetition || 3;
	if (t < 3) throw Error("Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more");
	return t;
}
// node_modules/mdast-util-to-markdown/lib/handle/thematic-break.js
function wp(e, t, n) {
	let r = (fp(n) + (n.options.ruleSpaces ? " " : "")).repeat(Cp(n));
	return n.options.ruleSpaces ? r.slice(0, -1) : r;
}
// node_modules/mdast-util-to-markdown/lib/handle/index.js
var Tp = {
	blockquote: mf,
	break: vf,
	code: Sf,
	definition: Tf,
	emphasis: Gf,
	hardBreak: vf,
	heading: Yf,
	html: Xf,
	image: Qf,
	imageReference: ep,
	inlineCode: np,
	link: ap,
	linkReference: sp,
	list: pp,
	listItem: hp,
	paragraph: gp,
	root: _p,
	strong: yp,
	text: Sp,
	thematicBreak: wp
};
// node_modules/mdast-util-gfm-table/lib/index.js
function Ep() {
	return {
		enter: {
			table: Dp,
			tableData: jp,
			tableHeader: jp,
			tableRow: kp
		},
		exit: {
			codeText: Mp,
			table: Op,
			tableData: Ap,
			tableHeader: Ap,
			tableRow: Ap
		}
	};
}
function Dp(e) {
	let t = e._align;
	this.enter({
		type: "table",
		align: t.map(function(e) {
			return e === "none" ? null : e;
		}),
		children: [],
		position: void 0
	}, e), this.data.inTable = !0;
}
function Op(e) {
	this.exit(e), this.data.inTable = void 0;
}
function kp(e) {
	this.enter({
		type: "tableRow",
		children: [],
		position: void 0
	}, e);
}
function Ap(e) {
	this.exit(e);
}
function jp(e) {
	this.enter({
		type: "tableCell",
		children: [],
		position: void 0
	}, e);
}
function Mp(e) {
	let t = this.resume();
	this.data.inTable && (t = t.replace(/\\([\\|])/g, Np));
	let n = this.stack[this.stack.length - 1];
	n.type, n.value = t, this.exit(e);
}
function Np(e, t) {
	return t === "|" ? t : e;
}
function Pp(e) {
	let { tableCellPadding: t, tablePipeAlign: n, stringLength: r } = e || {}, i = t ? " " : "|";
	return {
		handlers: {
			inlineCode: d,
			table: a,
			tableCell: s,
			tableRow: o
		},
		join: [Fp],
		unsafe: [
			{
				character: "\r",
				inConstruct: "tableCell"
			},
			{
				character: "\n",
				inConstruct: "tableCell"
			},
			{
				atBreak: !0,
				character: "|",
				after: "[	 :-]"
			},
			{
				character: "|",
				inConstruct: "tableCell"
			},
			{
				atBreak: !0,
				character: ":",
				after: "-"
			},
			{
				atBreak: !0,
				character: "-",
				after: "[:|-]"
			}
		]
	};
	function a(e, t, n, r) {
		let i = l(e, n, r), a = i[0];
		if (a) {
			let t = e.align ? e.align.length : 0, n = -1;
			if (!t) for (; ++n < i.length;) i[n].length > t && (t = i[n].length);
			for (; a.length < t;) a.push("");
		}
		return c(i, e.align);
	}
	function o(e, t, n, r) {
		let i = c([u(e, n, r)]);
		return i.slice(0, i.indexOf("\n"));
	}
	function s(e, t, n, r) {
		let a = n.enter("tableCell"), o = n.enter("phrasing"), s = n.containerPhrasing(e, {
			...r,
			before: i,
			after: i
		});
		return o(), a(), s;
	}
	function c(e, i) {
		return uf(e, {
			align: i,
			alignDelimiters: n,
			fillRows: !1,
			padding: t,
			stringLength: r
		});
	}
	function l(e, t, n) {
		let { children: r } = e, i = -1, a = [], o = t.enter("table");
		for (; ++i < r.length;) a[i] = u(r[i], t, n);
		return o(), a;
	}
	function u(e, t, n) {
		let { children: r } = e, i = -1, a = [], o = t.enter("tableRow");
		for (; ++i < r.length;) a[i] = s(r[i], e, t, n);
		return o(), a;
	}
	function d(e, t, n) {
		let r = Tp.inlineCode(e, t, n);
		if (!n.stack.includes("tableCell")) return r;
		let i = [], a = 0, o = r.indexOf("|");
		for (; o !== -1;) {
			let e = o;
			for (; e > a && r.charCodeAt(e - 1) === 92;) e--;
			i.push(r.slice(a, o)), (o - e) % 2 == 0 && i.push("\\"), a = o, o = r.indexOf("|", o + 1);
		}
		return i.push(r.slice(a)), i.join("");
	}
}
function Fp(e, t, n, r) {
	if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ip(t, r) || t.type === "paragraph" || t.type === "table")) return 1;
}
function Ip(e, t) {
	let n = !1;
	return du(e, function(e) {
		if (e.type === "break" || "value" in e && /\r?\n|\r/.test(e.value)) return n = !0, !1;
	}), !!((!e.depth || e.depth < 3) && ao(e) && (t.options.setext || n));
}
// node_modules/mdast-util-gfm-task-list-item/lib/index.js
function Lp() {
	return { exit: {
		taskListCheckValueChecked: zp,
		taskListCheckValueUnchecked: zp,
		paragraph: Bp
	} };
}
function Rp() {
	return {
		handlers: { paragraph: Vp },
		join: [Hp]
	};
}
function zp(e) {
	let t = this.stack[this.stack.length - 2];
	t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Bp(e) {
	let t = this.stack[this.stack.length - 2];
	if (t && t.type === "listItem" && typeof t.checked == "boolean") {
		let e = this.stack[this.stack.length - 1];
		e.type;
		let n = e.children[0];
		if (n && n.type === "text") {
			let r = t.children, i = -1, a;
			for (; ++i < r.length;) {
				let e = r[i];
				if (e.type === "paragraph") {
					a = e;
					break;
				}
			}
			a === e && (n.value = n.value.slice(1), n.value.length === 0 ? e.children.shift() : e.position && n.position && typeof n.position.start.offset == "number" && (n.position.start.column++, n.position.start.offset++, e.position.start = { ...n.position.start }));
		}
	}
	this.exit(e);
}
function Vp(e, t, n, r) {
	if (!t || t.type !== "listItem" || Up(t) !== e) return Tp.paragraph(e, t, n, r);
	let i = "[" + (t.checked ? "x" : " ") + "] ", a = n.createTracker(r);
	return a.move(i), i + Tp.paragraph(e.children.length > 0 ? e : {
		type: "paragraph",
		children: [{
			type: "text",
			value: " "
		}]
	}, t, n, {
		...r,
		...a.current()
	});
}
function Hp(e, t, n) {
	if (e.type !== "definition" || n.type !== "listItem") return;
	let r = Up(n);
	if (r && n.children.indexOf(e) < n.children.indexOf(r)) return 0;
}
function Up(e) {
	if (typeof e.checked == "boolean") for (let t of e.children) {
		if (t.type === "paragraph") return t;
		if (t.type !== "definition") return;
	}
}
// node_modules/mdast-util-gfm/lib/index.js
function Wp() {
	return [
		wd(),
		Xd(),
		tf(),
		Ep(),
		Lp()
	];
}
function Gp(e) {
	return { extensions: [
		Td(),
		Zd(e),
		nf(),
		Pp(e),
		Rp()
	] };
}
// node_modules/micromark-extension-gfm-autolink-literal/lib/syntax.js
var Kp = {
	tokenize: om,
	partial: !0
}, qp = {
	tokenize: sm,
	partial: !0
}, Jp = {
	tokenize: cm,
	partial: !0
}, Yp = {
	tokenize: lm,
	partial: !0
}, Xp = {
	tokenize: um,
	partial: !0
}, Zp = {
	name: "wwwAutolink",
	tokenize: im,
	previous: dm
}, Qp = {
	name: "protocolAutolink",
	tokenize: am,
	previous: fm
}, $p = {
	name: "emailAutolink",
	tokenize: rm,
	previous: pm
}, em = {};
function tm() {
	return { text: em };
}
for (var nm = 48; nm < 123;) em[nm] = $p, nm++, nm === 58 ? nm = 65 : nm === 91 && (nm = 97);
em[43] = $p, em[45] = $p, em[46] = $p, em[95] = $p, em[72] = [$p, Qp], em[104] = [$p, Qp], em[87] = [$p, Zp], em[119] = [$p, Zp];
function rm(e, t, n) {
	let r = this, i, a;
	return o;
	function o(t) {
		return !mm(t) || !pm.call(r, r.previous) || hm(r.events) ? n(t) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), s(t));
	}
	function s(t) {
		return mm(t) ? (e.consume(t), s) : t === 64 ? (e.consume(t), c) : n(t);
	}
	function c(t) {
		return t === 46 ? e.check(Xp, u, l)(t) : t === 45 || t === 95 || xo(t) ? (a = !0, e.consume(t), c) : u(t);
	}
	function l(t) {
		return e.consume(t), i = !0, c;
	}
	function u(o) {
		return a && i && bo(r.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(o)) : n(o);
	}
}
function im(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return t !== 87 && t !== 119 || !dm.call(r, r.previous) || hm(r.events) ? n(t) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Kp, e.attempt(qp, e.attempt(Jp, a), n), n)(t));
	}
	function a(n) {
		return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(n);
	}
}
function am(e, t, n) {
	let r = this, i = "", a = !1;
	return o;
	function o(t) {
		return (t === 72 || t === 104) && fm.call(r, r.previous) && !hm(r.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), i += String.fromCodePoint(t), e.consume(t), s) : n(t);
	}
	function s(t) {
		if (bo(t) && i.length < 5) return i += String.fromCodePoint(t), e.consume(t), s;
		if (t === 58) {
			let n = i.toLowerCase();
			if (n === "http" || n === "https") return e.consume(t), c;
		}
		return n(t);
	}
	function c(t) {
		return t === 47 ? (e.consume(t), a ? l : (a = !0, c)) : n(t);
	}
	function l(t) {
		return t === null || Co(t) || Z(t) || Oo(t) || Do(t) ? n(t) : e.attempt(qp, e.attempt(Jp, u), n)(t);
	}
	function u(n) {
		return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(n);
	}
}
function om(e, t, n) {
	let r = 0;
	return i;
	function i(t) {
		return (t === 87 || t === 119) && r < 3 ? (r++, e.consume(t), i) : t === 46 && r === 3 ? (e.consume(t), a) : n(t);
	}
	function a(e) {
		return e === null ? n(e) : t(e);
	}
}
function sm(e, t, n) {
	let r, i, a;
	return o;
	function o(t) {
		return t === 46 || t === 95 ? e.check(Yp, c, s)(t) : t === null || Z(t) || Oo(t) || t !== 45 && Do(t) ? c(t) : (a = !0, e.consume(t), o);
	}
	function s(t) {
		return t === 95 ? r = !0 : (i = r, r = void 0), e.consume(t), o;
	}
	function c(e) {
		return i || r || !a ? n(e) : t(e);
	}
}
function cm(e, t) {
	let n = 0, r = 0;
	return i;
	function i(o) {
		return o === 40 ? (n++, e.consume(o), i) : o === 41 && r < n ? a(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Yp, t, a)(o) : o === null || Z(o) || Oo(o) ? t(o) : (e.consume(o), i);
	}
	function a(t) {
		return t === 41 && r++, e.consume(t), i;
	}
}
function lm(e, t, n) {
	return r;
	function r(o) {
		return o === 33 || o === 34 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 63 || o === 95 || o === 126 ? (e.consume(o), r) : o === 38 ? (e.consume(o), a) : o === 93 ? (e.consume(o), i) : o === 60 || o === null || Z(o) || Oo(o) ? t(o) : n(o);
	}
	function i(e) {
		return e === null || e === 40 || e === 91 || Z(e) || Oo(e) ? t(e) : r(e);
	}
	function a(e) {
		return bo(e) ? o(e) : n(e);
	}
	function o(t) {
		return t === 59 ? (e.consume(t), r) : bo(t) ? (e.consume(t), o) : n(t);
	}
}
function um(e, t, n) {
	return r;
	function r(t) {
		return e.consume(t), i;
	}
	function i(e) {
		return xo(e) ? n(e) : t(e);
	}
}
function dm(e) {
	return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Z(e);
}
function fm(e) {
	return !bo(e);
}
function pm(e) {
	return !(e === 47 || mm(e));
}
function mm(e) {
	return e === 43 || e === 45 || e === 46 || e === 95 || xo(e);
}
function hm(e) {
	let t = e.length, n = !1;
	for (; t--;) {
		let r = e[t][1];
		if ((r.type === "labelLink" || r.type === "labelImage") && !r._balanced) {
			n = !0;
			break;
		}
		if (r._gfmAutolinkLiteralWalkedInto) {
			n = !1;
			break;
		}
	}
	return e.length > 0 && !n && (e[e.length - 1][1]._gfmAutolinkLiteralWalkedInto = !0), n;
}
// node_modules/micromark-extension-gfm-footnote/lib/syntax.js
var gm = {
	tokenize: wm,
	partial: !0
};
function _m() {
	return {
		document: { 91: {
			name: "gfmFootnoteDefinition",
			tokenize: xm,
			continuation: { tokenize: Sm },
			exit: Cm
		} },
		text: {
			91: {
				name: "gfmFootnoteCall",
				tokenize: bm
			},
			93: {
				name: "gfmPotentialFootnoteCall",
				add: "after",
				tokenize: vm,
				resolveTo: ym
			}
		}
	};
}
function vm(e, t, n) {
	let r = this, i = r.events.length, a = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), o;
	for (; i--;) {
		let e = r.events[i][1];
		if (e.type === "labelImage") {
			o = e;
			break;
		}
		if (e.type === "gfmFootnoteCall" || e.type === "labelLink" || e.type === "label" || e.type === "image" || e.type === "link") break;
	}
	return s;
	function s(i) {
		if (!o || !o._balanced) return n(i);
		let s = yo(r.sliceSerialize({
			start: o.end,
			end: r.now()
		}));
		return s.codePointAt(0) !== 94 || !a.includes(s.slice(1)) ? n(i) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(i), e.exit("gfmFootnoteCallLabelMarker"), t(i));
	}
}
function ym(e, t) {
	let n = e.length;
	for (; n--;) if (e[n][1].type === "labelImage" && e[n][0] === "enter") {
		e[n][1];
		break;
	}
	e[n + 1][1].type = "data", e[n + 3][1].type = "gfmFootnoteCallLabelMarker";
	let r = {
		type: "gfmFootnoteCall",
		start: Object.assign({}, e[n + 3][1].start),
		end: Object.assign({}, e[e.length - 1][1].end)
	}, i = {
		type: "gfmFootnoteCallMarker",
		start: Object.assign({}, e[n + 3][1].end),
		end: Object.assign({}, e[n + 3][1].end)
	};
	i.end.column++, i.end.offset++, i.end._bufferIndex++;
	let a = {
		type: "gfmFootnoteCallString",
		start: Object.assign({}, i.end),
		end: Object.assign({}, e[e.length - 1][1].start)
	}, o = {
		type: "chunkString",
		contentType: "string",
		start: Object.assign({}, a.start),
		end: Object.assign({}, a.end)
	}, s = [
		e[n + 1],
		e[n + 2],
		[
			"enter",
			r,
			t
		],
		e[n + 3],
		e[n + 4],
		[
			"enter",
			i,
			t
		],
		[
			"exit",
			i,
			t
		],
		[
			"enter",
			a,
			t
		],
		[
			"enter",
			o,
			t
		],
		[
			"exit",
			o,
			t
		],
		[
			"exit",
			a,
			t
		],
		e[e.length - 2],
		e[e.length - 1],
		[
			"exit",
			r,
			t
		]
	];
	return e.splice(n, e.length - n + 1, ...s), e;
}
function bm(e, t, n) {
	let r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), a = 0, o;
	return s;
	function s(t) {
		return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(t), e.exit("gfmFootnoteCallLabelMarker"), c;
	}
	function c(t) {
		return t === 94 ? (e.enter("gfmFootnoteCallMarker"), e.consume(t), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", l) : n(t);
	}
	function l(s) {
		if (a > 999 || s === 93 && !o || s === null || s === 91 || Z(s)) return n(s);
		if (s === 93) {
			e.exit("chunkString");
			let a = e.exit("gfmFootnoteCallString");
			return i.includes(yo(r.sliceSerialize(a))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(s), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(s);
		}
		return Z(s) || (o = !0), a++, e.consume(s), s === 92 ? u : l;
	}
	function u(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), a++, l) : l(t);
	}
}
function xm(e, t, n) {
	let r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), a, o = 0, s;
	return c;
	function c(t) {
		return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionLabelMarker"), l;
	}
	function l(t) {
		return t === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", u) : n(t);
	}
	function u(t) {
		if (o > 999 || t === 93 && !s || t === null || t === 91 || Z(t)) return n(t);
		if (t === 93) {
			e.exit("chunkString");
			let n = e.exit("gfmFootnoteDefinitionLabelString");
			return a = yo(r.sliceSerialize(n)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
		}
		return Z(t) || (s = !0), o++, e.consume(t), t === 92 ? d : u;
	}
	function d(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), o++, u) : u(t);
	}
	function f(t) {
		return t === 58 ? (e.enter("definitionMarker"), e.consume(t), e.exit("definitionMarker"), i.includes(a) || i.push(a), $(e, p, "gfmFootnoteDefinitionWhitespace")) : n(t);
	}
	function p(e) {
		return t(e);
	}
}
function Sm(e, t, n) {
	return e.check(Jo, t, e.attempt(gm, t, n));
}
function Cm(e) {
	e.exit("gfmFootnoteDefinition");
}
function wm(e, t, n) {
	let r = this;
	return $(e, i, "gfmFootnoteDefinitionIndent", 5);
	function i(e) {
		let i = r.events[r.events.length - 1];
		return i && i[1].type === "gfmFootnoteDefinitionIndent" && i[2].sliceSerialize(i[1], !0).length === 4 ? t(e) : n(e);
	}
}
// node_modules/micromark-extension-gfm-strikethrough/lib/syntax.js
function Tm(e) {
	let t = (e || {}).singleTilde, n = {
		name: "strikethrough",
		tokenize: i,
		resolveAll: r
	};
	return t ??= !0, {
		text: { 126: n },
		insideSpan: { null: [n] },
		attentionMarkers: { null: [126] }
	};
	function r(e, t) {
		let n = -1;
		for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "strikethroughSequenceTemporary" && e[n][1]._close) {
			let r = n;
			for (; r--;) if (e[r][0] === "exit" && e[r][1].type === "strikethroughSequenceTemporary" && e[r][1]._open && e[n][1].end.offset - e[n][1].start.offset === e[r][1].end.offset - e[r][1].start.offset) {
				e[n][1].type = "strikethroughSequence", e[r][1].type = "strikethroughSequence";
				let i = {
					type: "strikethrough",
					start: Object.assign({}, e[r][1].start),
					end: Object.assign({}, e[n][1].end)
				}, a = {
					type: "strikethroughText",
					start: Object.assign({}, e[r][1].end),
					end: Object.assign({}, e[n][1].start)
				}, o = [
					[
						"enter",
						i,
						t
					],
					[
						"enter",
						e[r][1],
						t
					],
					[
						"exit",
						e[r][1],
						t
					],
					[
						"enter",
						a,
						t
					]
				], s = t.parser.constructs.insideSpan.null;
				s && fo(o, o.length, 0, Vo(s, e.slice(r + 1, n), t)), fo(o, o.length, 0, [
					[
						"exit",
						a,
						t
					],
					[
						"enter",
						e[n][1],
						t
					],
					[
						"exit",
						e[n][1],
						t
					],
					[
						"exit",
						i,
						t
					]
				]), fo(e, r - 1, n - r + 3, o), n = r + o.length - 2;
				break;
			}
		}
		for (n = -1; ++n < e.length;) e[n][1].type === "strikethroughSequenceTemporary" && (e[n][1].type = "data");
		return e;
	}
	function i(e, n, r) {
		let i = this.previous, a = this.events, o = 0;
		return s;
		function s(t) {
			return i === 126 && a[a.length - 1][1].type !== "characterEscape" ? r(t) : (e.enter("strikethroughSequenceTemporary"), c(t));
		}
		function c(a) {
			let s = Bo(i);
			if (a === 126) return o > 1 ? r(a) : (e.consume(a), o++, c);
			if (o < 2 && !t) return r(a);
			let l = e.exit("strikethroughSequenceTemporary"), u = Bo(a);
			return l._open = !u || u === 2 && !!s, l._close = !s || s === 2 && !!u, n(a);
		}
	}
}
// node_modules/micromark-extension-gfm-table/lib/edit-map.js
var Em = class {
	constructor() {
		this.map = [], this.index = /* @__PURE__ */ new Map();
	}
	add(e, t, n) {
		Dm(this, e, t, n);
	}
	consume(e) {
		/* c8 ignore next 3 -- `resolve` is never called without tables, so without edits. */
		if (this.map.sort(function(e, t) {
			return e[0] - t[0];
		}), this.map.length === 0) return;
		let t = this.map.length, n = [];
		for (; t > 0;) --t, n.push(e.slice(this.map[t][0] + this.map[t][1]), this.map[t][2]), e.length = this.map[t][0];
		n.push(e.slice()), e.length = 0;
		let r = n.pop();
		for (; r;) {
			for (let t of r) e.push(t);
			r = n.pop();
		}
		this.map.length = 0, this.index.clear();
	}
};
function Dm(e, t, n, r) {
	/* c8 ignore next 3 -- `resolve` is never called without tables, so without edits. */
	if (n === 0 && r.length === 0) return;
	let i = e.index.get(t);
	if (i) {
		i[1] += n, i[2].push(...r);
		return;
	}
	let a = [
		t,
		n,
		r
	];
	e.map.push(a), e.index.set(t, a);
}
// node_modules/micromark-extension-gfm-table/lib/infer.js
function Om(e, t) {
	let n = !1, r = [];
	for (; t < e.length;) {
		let i = e[t];
		if (n) {
			if (i[0] === "enter") i[1].type === "tableContent" && r.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
			else if (i[1].type === "tableContent") {
				if (e[t - 1][1].type === "tableDelimiterMarker") {
					let e = r.length - 1;
					r[e] = r[e] === "left" ? "center" : "right";
				}
			} else if (i[1].type === "tableDelimiterRow") break;
		} else i[0] === "enter" && i[1].type === "tableDelimiterRow" && (n = !0);
		t += 1;
	}
	return r;
}
// node_modules/micromark-extension-gfm-table/lib/syntax.js
function km() {
	return { flow: { null: {
		name: "table",
		tokenize: Am,
		resolveAll: jm
	} } };
}
function Am(e, t, n) {
	let r = this, i = 0, a = 0, o;
	return s;
	function s(e) {
		let t = r.events.length - 1;
		for (; t > -1;) {
			let { type: e } = r.events[t][1];
			if (e === "lineEnding" || e === "linePrefix") t--;
			else break;
		}
		let i = t > -1 ? r.events[t][1].type : null, a = i === "tableHead" || i === "tableRow" ? S : c;
		return a === S && r.parser.lazy[r.now().line] ? n(e) : a(e);
	}
	function c(t) {
		return e.enter("tableHead"), e.enter("tableRow"), l(t);
	}
	function l(e) {
		return e === 124 || (o = !0, a += 1), u(e);
	}
	function u(t) {
		return t === null ? n(t) : X(t) ? a > 1 ? (a = 0, r.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), p) : n(t) : Q(t) ? $(e, u, "whitespace")(t) : (a += 1, o && (o = !1, i += 1), t === 124 ? (e.enter("tableCellDivider"), e.consume(t), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(t)));
	}
	function d(t) {
		return t === null || t === 124 || Z(t) ? (e.exit("data"), u(t)) : (e.consume(t), t === 92 ? f : d);
	}
	function f(t) {
		return t === 92 || t === 124 ? (e.consume(t), d) : d(t);
	}
	function p(t) {
		return r.interrupt = !1, r.parser.lazy[r.now().line] ? n(t) : (e.enter("tableDelimiterRow"), o = !1, Q(t) ? $(e, m, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : m(t));
	}
	function m(t) {
		return t === 45 || t === 58 ? g(t) : t === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(t), e.exit("tableCellDivider"), h) : x(t);
	}
	function h(t) {
		return Q(t) ? $(e, g, "whitespace")(t) : g(t);
	}
	function g(t) {
		return t === 58 ? (a += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(t), e.exit("tableDelimiterMarker"), _) : t === 45 ? (a += 1, _(t)) : t === null || X(t) ? b(t) : x(t);
	}
	function _(t) {
		return t === 45 ? (e.enter("tableDelimiterFiller"), v(t)) : x(t);
	}
	function v(t) {
		return t === 45 ? (e.consume(t), v) : t === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(t), e.exit("tableDelimiterMarker"), y) : (e.exit("tableDelimiterFiller"), y(t));
	}
	function y(t) {
		return Q(t) ? $(e, b, "whitespace")(t) : b(t);
	}
	function b(n) {
		return n === 124 ? m(n) : n === null || X(n) ? !o || i !== a ? x(n) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(n)) : x(n);
	}
	function x(e) {
		return n(e);
	}
	function S(t) {
		return e.enter("tableRow"), C(t);
	}
	function C(n) {
		return n === 124 ? (e.enter("tableCellDivider"), e.consume(n), e.exit("tableCellDivider"), C) : n === null || X(n) ? (e.exit("tableRow"), t(n)) : Q(n) ? $(e, C, "whitespace")(n) : (e.enter("data"), w(n));
	}
	function w(t) {
		return t === null || t === 124 || Z(t) ? (e.exit("data"), C(t)) : (e.consume(t), t === 92 ? T : w);
	}
	function T(t) {
		return t === 92 || t === 124 ? (e.consume(t), w) : w(t);
	}
}
function jm(e, t) {
	let n = -1, r = !0, i = 0, a = [
		0,
		0,
		0,
		0
	], o = [
		0,
		0,
		0,
		0
	], s = !1, c = 0, l, u, d, f = new Em();
	for (; ++n < e.length;) {
		let p = e[n], m = p[1];
		p[0] === "enter" ? m.type === "tableHead" ? (s = !1, c !== 0 && (Nm(f, t, c, l, u), u = void 0, c = 0), l = {
			type: "table",
			start: Object.assign({}, m.start),
			end: Object.assign({}, m.end)
		}, f.add(n, 0, [[
			"enter",
			l,
			t
		]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (r = !0, d = void 0, a = [
			0,
			0,
			0,
			0
		], o = [
			0,
			n + 1,
			0,
			0
		], s && (s = !1, u = {
			type: "tableBody",
			start: Object.assign({}, m.start),
			end: Object.assign({}, m.end)
		}, f.add(n, 0, [[
			"enter",
			u,
			t
		]])), i = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : i && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (r = !1, o[2] === 0 && (a[1] !== 0 && (o[0] = o[1], d = Mm(f, t, a, i, void 0, d), a = [
			0,
			0,
			0,
			0
		]), o[2] = n)) : m.type === "tableCellDivider" && (r ? r = !1 : (a[1] !== 0 && (o[0] = o[1], d = Mm(f, t, a, i, void 0, d)), a = o, o = [
			a[1],
			n,
			0,
			0
		])) : m.type === "tableHead" ? (s = !0, c = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (c = n, a[1] === 0 ? o[1] !== 0 && (d = Mm(f, t, o, i, n, d)) : (o[0] = o[1], d = Mm(f, t, a, i, n, d)), i = 0) : i && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
	}
	for (c !== 0 && Nm(f, t, c, l, u), f.consume(t.events), n = -1; ++n < t.events.length;) {
		let e = t.events[n];
		e[0] === "enter" && e[1].type === "table" && (e[1]._align = Om(t.events, n));
	}
	return e;
}
function Mm(e, t, n, r, i, a) {
	let o = r === 1 ? "tableHeader" : r === 2 ? "tableDelimiter" : "tableData";
	n[0] !== 0 && (a.end = Object.assign({}, Pm(t.events, n[0])), e.add(n[0], 0, [[
		"exit",
		a,
		t
	]]));
	let s = Pm(t.events, n[1]);
	if (a = {
		type: o,
		start: Object.assign({}, s),
		end: Object.assign({}, s)
	}, e.add(n[1], 0, [[
		"enter",
		a,
		t
	]]), n[2] !== 0) {
		let i = Pm(t.events, n[2]), a = Pm(t.events, n[3]), o = {
			type: "tableContent",
			start: Object.assign({}, i),
			end: Object.assign({}, a)
		};
		if (e.add(n[2], 0, [[
			"enter",
			o,
			t
		]]), r !== 2) {
			let r = t.events[n[2]], i = t.events[n[3]];
			if (r[1].end = Object.assign({}, i[1].end), r[1].type = "chunkText", r[1].contentType = "text", n[3] > n[2] + 1) {
				let t = n[2] + 1, r = n[3] - n[2] - 1;
				e.add(t, r, []);
			}
		}
		e.add(n[3] + 1, 0, [[
			"exit",
			o,
			t
		]]);
	}
	return i !== void 0 && (a.end = Object.assign({}, Pm(t.events, i)), e.add(i, 0, [[
		"exit",
		a,
		t
	]]), a = void 0), a;
}
function Nm(e, t, n, r, i) {
	let a = [], o = Pm(t.events, n);
	i && (i.end = Object.assign({}, o), a.push([
		"exit",
		i,
		t
	])), r.end = Object.assign({}, o), a.push([
		"exit",
		r,
		t
	]), e.add(n + 1, 0, a);
}
function Pm(e, t) {
	let n = e[t], r = n[0] === "enter" ? "start" : "end";
	return n[1][r];
}
// node_modules/micromark-extension-gfm-task-list-item/lib/syntax.js
var Fm = {
	name: "tasklistCheck",
	tokenize: Lm
};
function Im() {
	return { text: { 91: Fm } };
}
function Lm(e, t, n) {
	let r = this;
	return i;
	function i(t) {
		return r.previous !== null || !r._gfmTasklistFirstContentOfListItem ? n(t) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(t), e.exit("taskListCheckMarker"), a);
	}
	function a(t) {
		return Z(t) ? (e.enter("taskListCheckValueUnchecked"), e.consume(t), e.exit("taskListCheckValueUnchecked"), o) : t === 88 || t === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(t), e.exit("taskListCheckValueChecked"), o) : n(t);
	}
	function o(t) {
		return t === 93 ? (e.enter("taskListCheckMarker"), e.consume(t), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), s) : n(t);
	}
	function s(r) {
		return X(r) ? t(r) : Q(r) ? e.check({ tokenize: Rm }, t, n)(r) : n(r);
	}
}
function Rm(e, t, n) {
	return $(e, r, "whitespace");
	function r(e) {
		return e === null ? n(e) : t(e);
	}
}
// node_modules/micromark-extension-gfm/index.js
function zm(e) {
	return ho([
		tm(),
		_m(),
		Tm(e),
		km(),
		Im()
	]);
}
// node_modules/remark-gfm/lib/index.js
var Bm = {};
function Vm(e) {
	let t = this, n = e || Bm, r = t.data(), i = r.micromarkExtensions ||= [], a = r.fromMarkdownExtensions ||= [], o = r.toMarkdownExtensions ||= [];
	i.push(zm(n)), a.push(Wp()), o.push(Gp(n));
}
// src/react/search/help-excerpt.tsx
function Hm({ children: e, source: t, ruled: n = !0 }) {
	return /* @__PURE__ */ (0, W.jsx)("blockquote", {
		cite: t,
		"data-ai-help-quote": "",
		className: V("m-0 flex min-w-0 flex-col gap-2", n && "border-s-2 border-separator-border ps-3"),
		children: e
	});
}
var Um = {
	a: ({ href: e, children: t }) => e ? /* @__PURE__ */ (0, W.jsx)("a", {
		href: e,
		target: "_blank",
		rel: "noopener noreferrer",
		children: t
	}) : /* @__PURE__ */ (0, W.jsx)(W.Fragment, { children: t }),
	blockquote: ({ children: e }) => /* @__PURE__ */ (0, W.jsx)(Hm, { children: e }),
	pre: ({ node: e, children: t }) => {
		let n = e?.children[0];
		if (n?.type !== "element" || n.tagName !== "code") return /* @__PURE__ */ (0, W.jsx)("pre", { children: t });
		let r = n.properties.className, i = Array.isArray(r) ? r.find((e) => typeof e == "string" && e.startsWith("language-")) : void 0, a = n.children.map((e) => e.type === "text" ? e.value : "").join("");
		return /* @__PURE__ */ (0, W.jsx)(hn, {
			surface: "embedded",
			code: a.replace(/\n$/, ""),
			language: typeof i == "string" ? i.slice(9) : void 0
		});
	},
	table: ({ children: e }) => /* @__PURE__ */ (0, W.jsx)("div", {
		"data-ai-help-table": "",
		className: "min-w-0 overflow-x-auto",
		children: /* @__PURE__ */ (0, W.jsx)("table", {
			className: "bui-table bui-table-sm",
			children: e
		})
	})
}, Wm = ["img"];
function Gm({ excerpt: e, source: t }) {
	return /* @__PURE__ */ (0, W.jsx)("div", {
		"data-ai-help-markdown": "",
		className: "flex min-w-0 flex-col gap-2 text-body-regular wrap-anywhere",
		children: /* @__PURE__ */ (0, W.jsx)(dd, {
			remarkPlugins: [Vm],
			skipHtml: !0,
			disallowedElements: Wm,
			components: Um,
			urlTransform: (e) => {
				if (t) try {
					let n = new URL(e, t);
					return n.protocol === "https:" && !n.username && !n.password ? n.href : void 0;
				} catch {
					return;
				}
			},
			children: e
		})
	});
}
// src/react/search/assistant-help.tsx
var Km = (e) => G("help." + e), qm = [
	"install",
	"mobile",
	"scraping",
	"proxy",
	"storage",
	"cloud",
	"troubleshoot"
];
function Jm({ choose: e, disabled: t }) {
	return /* @__PURE__ */ (0, W.jsx)("div", {
		role: "group",
		"aria-label": Km("suggested"),
		className: "flex min-w-0 flex-wrap justify-center gap-2 text-center",
		children: qm.map((n) => {
			let r = "questions." + n, i = Km(r);
			return /* @__PURE__ */ (0, W.jsx)(E, {
				type: "button",
				size: "small",
				variant: "secondary",
				"data-ai-button": "example",
				"data-copy-interact": "",
				disabled: t,
				className: "min-w-0 max-w-full text-left [&>span]:min-w-0 [&>span]:shrink",
				onClick: (t) => {
					t.altKey || e(n, i);
				},
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					className: "whitespace-normal wrap-anywhere",
					"data-copy-key": "catalog.libraryAssistant.help." + r,
					children: i
				})
			}, n);
		})
	});
}
function Ym() {
	let e = kt.startsWith("zh") ? "https://peach.video/help/" : "https://peach.video/en/help/";
	return /* @__PURE__ */ (0, W.jsx)(be, {
		href: e,
		target: "_blank",
		rel: "noopener noreferrer",
		size: "small",
		trailingIcon: qe,
		"data-copy-interact": "",
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": "catalog.libraryAssistant.help.openGuide",
			children: Km("openGuide")
		})
	});
}
function Xm({ result: e, pending: t, stopped: n, error: r, profile: i, chooseSuggestion: a, optionsDisabled: o }) {
	let s = e && (e.answer || [e.observation, e.sources[0]?.excerpt].filter(Boolean).join("\n\n"));
	return /* @__PURE__ */ (0, W.jsx)(ci, {
		profile: i,
		conversation: !0,
		pending: t,
		text: s,
		children: /* @__PURE__ */ (0, W.jsxs)("div", {
			"data-ai-help-reply": "",
			"data-ai-chat-reply": "",
			"aria-live": "polite",
			className: V(tr, "flex min-w-0 flex-col gap-3"),
			children: [
				t ? /* @__PURE__ */ (0, W.jsx)(di, { steps: [{
					key: "help",
					state: "running"
				}] }) : null,
				n ? /* @__PURE__ */ (0, W.jsx)("p", {
					className: "text-body-regular text-text-secondary",
					"data-copy-key": "catalog.libraryAssistant.stopped",
					children: G("stopped")
				}) : null,
				r ? /* @__PURE__ */ (0, W.jsx)(se, { children: r }) : null,
				e ? /* @__PURE__ */ (0, W.jsx)(Qm, { result: e }) : null,
				a && e?.suggestions?.length ? /* @__PURE__ */ (0, W.jsx)(Zm, {
					label: Km("suggestedReplies"),
					disabled: o,
					options: e.suggestions,
					choose: a
				}) : null
			]
		})
	});
}
function Zm({ label: e, options: t, choose: n, disabled: r }) {
	return /* @__PURE__ */ (0, W.jsxs)("fieldset", {
		"data-ai-help-choices": "",
		className: "flex min-w-0 flex-col gap-2",
		onKeyDown: (e) => {
			if (e.defaultPrevented || r || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.nativeEvent.isComposing || !/^[1-9]$/.test(e.key)) return;
			let i = t[Number(e.key) - 1];
			i && (e.preventDefault(), n(i));
		},
		children: [/* @__PURE__ */ (0, W.jsx)("legend", {
			className: "mb-1.5 px-0 text-caption-1-medium text-text-secondary",
			"data-copy-key": "catalog.libraryAssistant.help.suggestedReplies",
			children: e
		}), t.map((e, t) => /* @__PURE__ */ (0, W.jsxs)("button", {
			type: "button",
			className: ft({
				variant: "outlined",
				radius: "default",
				padding: "none",
				interactive: !0,
				className: "flex min-h-10 w-full items-center gap-3 px-3 py-2 text-start text-body-2-medium text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
			}),
			"aria-keyshortcuts": String(t + 1),
			disabled: r,
			onClick: () => n(e),
			children: [
				/* @__PURE__ */ (0, W.jsx)("span", {
					className: "min-w-0 flex-1 whitespace-normal wrap-anywhere",
					children: e
				}),
				/* @__PURE__ */ (0, W.jsx)("kbd", {
					"aria-hidden": !0,
					className: "hidden min-w-5 shrink-0 justify-center rounded-md bg-background-tertiary-default px-1 text-caption-1-medium text-text-secondary sm:inline-flex",
					children: t + 1
				}),
				/* @__PURE__ */ (0, W.jsx)(Dt, {
					"aria-hidden": !0,
					className: "size-4 shrink-0 text-foreground-icon-secondary"
				})
			]
		}, e))]
	});
}
function Qm({ result: e }) {
	let t = !e.answer, [n, ...r] = e.sources, i = e.answer ? /* @__PURE__ */ (0, W.jsx)(Gm, { excerpt: e.answer }) : n ? /* @__PURE__ */ (0, W.jsx)(eh, { source: n }) : /* @__PURE__ */ (0, W.jsx)("p", {
		"data-copy-key": "catalog.libraryAssistant.help.empty",
		children: Km("empty")
	}), a = t ? r : e.sources, o = [...e.bundled ? ["bundled"] : [], ...e.summary_failed ? [e.sources.length ? "summaryFailed" : "answerFailed"] : []];
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-search-reveal": "",
		className: "flex min-w-0 flex-col gap-2.5",
		children: [
			t && e.observation ? /* @__PURE__ */ (0, W.jsxs)("p", {
				className: "whitespace-pre-wrap",
				children: [
					/* @__PURE__ */ (0, W.jsx)("strong", {
						"data-copy-key": "catalog.libraryAssistant.help.attachmentObservation",
						children: Km("attachmentObservation")
					}),
					" ",
					e.observation
				]
			}) : null,
			i,
			a.length ? /* @__PURE__ */ (0, W.jsx)("div", {
				"data-ai-help-sources": "",
				children: /* @__PURE__ */ (0, W.jsx)(ie, {
					summary: /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)("span", {
						"data-copy-key": "catalog.libraryAssistant.help.sources",
						children: Km("sources")
					}), /* @__PURE__ */ (0, W.jsx)("span", {
						"aria-hidden": !0,
						className: "rounded-full bg-background-secondary-default px-1.5 text-caption-1-medium tabular-nums",
						children: a.length
					})] }),
					children: /* @__PURE__ */ (0, W.jsx)("ul", {
						className: "flex min-w-0 flex-col divide-y divide-separator-border",
						children: a.map((e, t) => /* @__PURE__ */ (0, W.jsx)("li", {
							className: "py-2 first:pt-0 last:pb-0",
							children: /* @__PURE__ */ (0, W.jsx)(eh, { source: e })
						}, e.url + t))
					})
				})
			}) : null,
			o.map((e) => /* @__PURE__ */ (0, W.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary",
				"data-copy-key": "catalog.libraryAssistant.help." + e,
				children: Km(e)
			}, e))
		]
	});
}
var $m = {
	manual: dt,
	code: Xt,
	issue: Nt,
	discussion: Nt
};
function eh({ source: e }) {
	let t = e.kind ? "source." + e.kind : "openSource", n = e.kind ? $m[e.kind] : pt, r = URL.canParse(e.url) ? new URL(e.url).hostname : "";
	return /* @__PURE__ */ (0, W.jsxs)("figure", {
		"data-ai-help-source": "",
		className: "m-0 flex min-w-0 flex-col gap-2",
		children: [/* @__PURE__ */ (0, W.jsxs)("figcaption", {
			className: "flex min-w-0 flex-wrap items-center justify-between gap-x-2",
			children: [/* @__PURE__ */ (0, W.jsx)(ce, {
				href: e.url,
				leadingIcon: n,
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "catalog.libraryAssistant.help." + t,
					children: Km(t)
				})
			}), r ? /* @__PURE__ */ (0, W.jsx)("span", {
				className: "px-1.5 text-caption-1-regular text-text-secondary wrap-anywhere",
				children: r
			}) : null]
		}), e.excerpt ? /* @__PURE__ */ (0, W.jsx)(Hm, {
			source: e.url,
			ruled: e.kind !== "code",
			children: /* @__PURE__ */ (0, W.jsx)(Gm, {
				excerpt: e.excerpt,
				source: e.url
			})
		}) : null]
	});
}
// src/react/search/assistant-attachment.tsx
var th = (e) => G("attachment." + e), nh = [
	"image/png",
	"image/jpeg",
	"image/webp"
], rh = [
	".log",
	".txt",
	".json",
	".jsonl",
	".md",
	".csv"
], ih = {
	".mp4": "video/mp4",
	".m4v": "video/mp4",
	".mov": "video/mov",
	".webm": "video/webm",
	".mpeg": "video/mpeg",
	".mpg": "video/mpeg"
}, ah = [
	...nh,
	...rh,
	...Object.keys(ih)
].join(","), oh = 65536, sh = 52428800;
function ch(e) {
	return e.kind === "image" ? {
		kind: "image",
		name: e.name,
		preview: e.preview
	} : {
		kind: e.kind,
		name: e.name
	};
}
function lh(e) {
	return e ? e.kind === "text" ? { attachment_text: e.text } : e.kind === "video" ? { video: {
		mime_type: e.mime_type,
		data: e.data
	} } : { image: e.data } : {};
}
function uh(e) {
	return !!(e?.base_url && (e.protocol ?? e.id) === "openai");
}
async function dh(e, t) {
	let n = e.name.slice(e.name.lastIndexOf(".")).toLowerCase();
	if (nh.includes(e.type)) {
		if (!e.size || e.size > 4194304) throw Error("imageLimit");
		let n = await yt(e, t);
		return {
			kind: "image",
			name: e.name,
			data: n,
			preview: `data:${e.type};base64,${n}`
		};
	}
	if (rh.includes(n)) {
		if (e.size > oh) throw Error("textLimit");
		let n = await e.arrayBuffer();
		t(1);
		let r = new TextDecoder("utf-8", {
			fatal: !0,
			ignoreBOM: !0
		}).decode(n);
		if (!r.trim() || r.includes("\0")) throw Error("textUnreadable");
		return {
			kind: "text",
			name: e.name,
			text: r
		};
	}
	let r = ih[n];
	if (r) {
		if (!e.size || e.size > sh) throw Error("videoLimit");
		let n = await yt(e, t);
		return {
			kind: "video",
			name: e.name,
			mime_type: r,
			data: n
		};
	}
	throw Error("unsupported");
}
function fh({ file: e }) {
	if (e.kind === "image") return /* @__PURE__ */ (0, W.jsx)("img", {
		src: e.preview,
		alt: th("imagePreview"),
		className: "max-h-56 max-w-full self-end rounded-xl object-contain"
	});
	let t = e.kind === "video" ? z : le;
	return /* @__PURE__ */ (0, W.jsxs)("span", {
		className: "flex min-w-0 items-center gap-1 text-caption-1-medium text-text-primary",
		children: [/* @__PURE__ */ (0, W.jsx)(t, {
			size: 16,
			className: "shrink-0",
			"aria-hidden": !0
		}), /* @__PURE__ */ (0, W.jsx)("span", {
			className: "truncate",
			title: e.name,
			children: e.name
		})]
	});
}
function ph(e) {
	let [t, n] = (0, U.useState)(null), [r, i] = (0, U.useState)(null), [a, o] = (0, U.useState)(null), [s, c] = (0, U.useState)(!1), [l, u] = (0, U.useState)(!1), [d, f] = (0, U.useState)(0), [p, m] = (0, U.useState)(!1), [h, g] = (0, U.useState)(""), _ = (0, U.useRef)(null), v = (0, U.useRef)(null), y = (0, U.useRef)(0);
	(0, U.useEffect)(() => () => v.current?.abort(), []), (0, U.useEffect)(() => {
		if (!t) return;
		let e = window.setTimeout(() => u(!1), 520);
		return () => window.clearTimeout(e);
	}, [t]), (0, U.useEffect)(() => {
		e && (y.current = 0, m(!1));
	}, [e]);
	let b = () => {
		v.current?.abort(), v.current = null, n(null), g(""), i(null), o(null), c(!1), u(!1);
	}, x = async (e) => {
		v.current?.abort(), g(""), o(null), c(!1), u(!1);
		let t = new AbortController();
		v.current = t, f((e) => e + 1), i(e);
		let r = performance.now();
		try {
			let i = await dh(e, (e) => {
				t.signal.aborted || o(e);
			});
			t.signal.aborted || (c(performance.now() - r < 180), u(!0), n(i));
		} catch (e) {
			if (!t.signal.aborted) {
				let t = e instanceof Error ? e.message : "";
				g(th([
					"imageLimit",
					"videoLimit",
					"textLimit",
					"unsupported",
					"textUnreadable"
				].includes(t) ? t : "unreadable"));
			}
		} finally {
			t.signal.aborted || i(null);
		}
	}, S = (t) => {
		let n = t.clipboardData, r = n.files.length ? Array.from(n.files) : Array.from(n.items).map((e) => e.kind === "file" ? e.getAsFile() : null).filter((e) => e !== null);
		!e && r.length && (t.preventDefault(), r.length > 1 ? g(th("oneFile")) : x(r[0]));
	}, C = (e) => e.dataTransfer.types.includes("Files"), w = {
		onDragEnter(t) {
			C(t) && (t.preventDefault(), !e && ++y.current === 1 && m(!0));
		},
		onDragOver(t) {
			C(t) && (t.preventDefault(), t.dataTransfer.dropEffect = e ? "none" : "copy");
		},
		onDragLeave() {
			y.current && --y.current === 0 && m(!1);
		},
		onDrop(t) {
			let n = t.dataTransfer.files;
			(n.length || C(t)) && (t.preventDefault(), y.current = 0, m(!1), e || (n.length > 1 ? g(th("oneFile")) : n.length && x(n[0])));
		}
	}, T = /* @__PURE__ */ (0, W.jsx)("input", {
		ref: _,
		type: "file",
		accept: ah,
		hidden: !0,
		"aria-label": th("add"),
		onChange: (t) => {
			let [n] = t.currentTarget.files ?? [];
			t.currentTarget.value = "", n && !e && x(n);
		}
	}), D = r ? null : t, O = r?.name ?? D?.name, k = a === null ? void 0 : Math.round(a * 100), ee = D?.kind === "video" || r && Object.hasOwn(ih, r.name.slice(r.name.lastIndexOf(".")).toLowerCase()) ? z : le, te = O ? /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 items-center gap-2.5",
		children: [/* @__PURE__ */ (0, W.jsxs)("div", {
			"data-ai-attachment-card": "",
			"data-ready": !!D || void 0,
			"data-show-completion": l || void 0,
			title: O,
			className: "relative flex size-14 shrink-0 flex-col justify-end overflow-hidden rounded-xl border border-border-button-default bg-background-secondary-default p-1.5",
			children: [
				D?.kind === "image" ? /* @__PURE__ */ (0, W.jsx)("img", {
					"data-ai-attachment-ready": "",
					src: D.preview,
					alt: th("imagePreview"),
					className: "absolute inset-0 size-full object-cover"
				}) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(ee, {
					size: 18,
					className: "absolute start-1.5 top-1.5 text-foreground-icon-secondary",
					"aria-hidden": !0
				}), /* @__PURE__ */ (0, W.jsx)("span", {
					"data-ai-attachment-name": "",
					className: "truncate text-caption-1-regular text-text-secondary",
					children: O
				})] }),
				/* @__PURE__ */ (0, W.jsx)("svg", {
					"data-ai-attachment-progress": "",
					"data-phase": r ? k === void 0 ? "indeterminate" : "reading" : "ready",
					"data-fast": s || void 0,
					viewBox: "0 0 56 56",
					className: "pointer-events-none absolute inset-0 size-full text-accent-600",
					"aria-hidden": !0,
					children: /* @__PURE__ */ (0, W.jsx)("rect", {
						x: "1",
						y: "1",
						width: "54",
						height: "54",
						rx: "11",
						fill: "none",
						pathLength: 100,
						stroke: "currentColor",
						strokeWidth: "1.5",
						strokeDasharray: r ? k === void 0 ? "24 76" : `${k} 100` : "100 100"
					})
				}),
				/* @__PURE__ */ (0, W.jsx)("span", {
					"data-ai-attachment-percent": "",
					"aria-hidden": !0,
					className: "pointer-events-none absolute end-0.5 top-0.5 rounded-full bg-background-primary-default/90 px-1 text-caption-1-medium text-badge-new-text tabular-nums",
					children: D ? "100%" : k === void 0 ? "…" : `${k}%`
				}),
				/* @__PURE__ */ (0, W.jsx)(E, {
					type: "button",
					size: "xs",
					iconOnly: !0,
					variant: "ghost",
					leadingIcon: je,
					"data-ai-attachment-remove": "",
					className: "absolute end-0.5 top-0.5 size-5",
					"aria-label": th("remove"),
					title: th("remove"),
					onClick: b
				})
			]
		}), r ? /* @__PURE__ */ (0, W.jsx)("span", {
			role: "progressbar",
			"aria-label": th("reading"),
			"aria-valuenow": k,
			className: "min-w-0 text-caption-1-regular text-text-secondary",
			children: /* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": "catalog.libraryAssistant.attachment.reading",
				children: th("reading")
			})
		}) : null]
	}, d) : null;
	return {
		file: D,
		reading: !!r,
		clear: b,
		fileInput: T,
		choose: () => _.current?.click(),
		onPaste: S,
		dropTarget: w,
		dragging: p && !e,
		preview: te,
		status: h ? /* @__PURE__ */ (0, W.jsx)(se, { children: h }) : null
	};
}
// src/react/search/assistant-settings.tsx
var mh = "catalog.libraryAssistant.profile.", hh = (e) => G("profile." + e), gh = () => G("agentSettings"), _h = "rounded-2xl bg-background-secondary-default";
function vh({ profile: t, update: n, disabled: r, canConfigure: i }) {
	let [a, o] = (0, U.useState)(!1), s = new Intl.DisplayNames([kt], { type: "language" });
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(E, {
		type: "button",
		variant: "secondary",
		iconOnly: !0,
		size: "small",
		leadingIcon: B,
		"data-ai-button": "round",
		"aria-label": gh(),
		title: gh(),
		"aria-haspopup": "dialog",
		disabled: r,
		onClick: () => o(!0)
	}), /* @__PURE__ */ (0, W.jsxs)(ke, {
		width: "form",
		side: "right",
		isOpen: a,
		onOpenChange: o,
		fitVisualViewport: !0,
		surfaceData: { "data-ai-agent-settings": "" },
		children: [/* @__PURE__ */ (0, W.jsxs)("header", {
			className: "sticky top-0 z-10 flex items-center justify-center bg-background-full px-14 py-4",
			children: [/* @__PURE__ */ (0, W.jsx)(e, {
				slot: "title",
				className: "m-0 text-headline-semibold text-text-primary",
				"data-copy-key": "catalog.libraryAssistant.agentSettings",
				children: gh()
			}), /* @__PURE__ */ (0, W.jsx)(E, {
				type: "button",
				iconOnly: !0,
				size: "small",
				variant: "secondary",
				leadingIcon: je,
				className: "absolute end-4",
				"data-ai-button": "round",
				"aria-label": H("catalog:shared.close"),
				onClick: () => o(!1)
			})]
		}), /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4 px-4 pb-6",
			children: [
				/* @__PURE__ */ (0, W.jsx)(Eh, {
					profile: t,
					update: n
				}),
				/* @__PURE__ */ (0, W.jsxs)("div", {
					className: _h,
					"data-ai-profile-fields": "",
					children: [
						/* @__PURE__ */ (0, W.jsx)(yh, {
							field: "name",
							children: /* @__PURE__ */ (0, W.jsx)(pe, {
								size: "small",
								className: "w-full",
								"aria-label": hh("name"),
								placeholder: G("help.assistant"),
								value: t.name,
								onChange: (e) => n({ name: e }),
								maxLength: 40
							})
						}),
						/* @__PURE__ */ (0, W.jsx)(yh, {
							field: "tag",
							children: /* @__PURE__ */ (0, W.jsx)(pe, {
								size: "small",
								className: "w-full",
								"aria-label": hh("tag"),
								value: t.tag,
								onChange: (e) => n({ tag: e }),
								maxLength: 40
							})
						}),
						/* @__PURE__ */ (0, W.jsx)(yh, {
							field: "description",
							children: /* @__PURE__ */ (0, W.jsx)(Ge, {
								size: "small",
								className: "w-full",
								"aria-label": hh("description"),
								value: t.description,
								onChange: (e) => n({ description: e }),
								maxLength: 240,
								rows: 2,
								resize: "none"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, W.jsxs)("div", {
					className: _h,
					children: [/* @__PURE__ */ (0, W.jsx)(yh, {
						field: "language",
						children: /* @__PURE__ */ (0, W.jsxs)(Be, {
							size: "sm",
							"aria-label": hh("language"),
							selectedKey: t.language,
							onSelectionChange: (e) => {
								(e === "auto" || fe.includes(e)) && n({ language: e });
							},
							children: [/* @__PURE__ */ (0, W.jsx)(Ve, {
								id: "auto",
								children: hh("auto")
							}), fe.map((e) => /* @__PURE__ */ (0, W.jsx)(Ve, {
								id: e,
								children: s.of(e) ?? e
							}, e))]
						})
					}), /* @__PURE__ */ (0, W.jsx)(yh, {
						field: "notifications",
						description: "notifyHint",
						children: /* @__PURE__ */ (0, W.jsx)(Ue, {
							size: "sm",
							isSelected: t.notify,
							"aria-label": hh("notifications"),
							onChange: (e) => n({ notify: e })
						})
					})]
				}),
				i ? /* @__PURE__ */ (0, W.jsx)(be, {
					href: "/settings/ai#ai-prompts",
					size: "small",
					trailingIcon: Dt,
					className: "min-h-8 self-start",
					"data-copy-interact": "",
					children: /* @__PURE__ */ (0, W.jsx)("span", {
						"data-copy-key": "settings.aiLibrary.prompts.title",
						children: H("settings:aiLibrary.prompts.title")
					})
				}) : null
			]
		})]
	})] });
}
function yh({ field: e, description: t, children: n }) {
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-profile-row": e,
		className: "relative flex min-w-0 items-start justify-between gap-3 p-3",
		children: [/* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex min-w-0 flex-col justify-center self-stretch",
			children: [/* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": mh + e,
				className: "text-body-regular text-text-primary",
				children: hh(e)
			}), t ? /* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": mh + t,
				className: "text-caption-1-regular text-text-secondary",
				children: hh(t)
			}) : null]
		}), /* @__PURE__ */ (0, W.jsx)("div", {
			"data-ai-profile-control": "",
			className: V("flex min-w-0 justify-end [&>*]:min-w-0", t ? "shrink-0" : "basis-2/3"),
			children: n
		})]
	});
}
var bh = "flex cursor-pointer items-center justify-center rounded-xl outline-none hover:bg-background-primary-hover data-selected:bg-background-primary-hover data-selected:ring-1 data-selected:ring-border-button-default data-focus-visible:ring-2 data-focus-visible:ring-border-focus-ring", xh = 29, Sh = 50, Ch = 144, wh = {
	expression: Dn.length,
	shape: En.length
}, Th = (e, t) => (e % t + t) % t;
function Eh({ profile: e, update: t }) {
	let n = (0, U.useRef)(null), [r, i] = (0, U.useState)(() => ({
		expression: 0,
		shape: En.indexOf(e.shape)
	}));
	return (0, U.useEffect)(() => {
		let e = n.current;
		if (!e) return;
		let t, r = (n) => {
			if (n.ctrlKey || !n.cancelable) return;
			let { left: r, top: a, width: o } = e.getBoundingClientRect(), s = (n.clientX - r) * 100 / o - 50, c = (n.clientY - a) * 100 / o - 40, l = Math.hypot(s, c), u = Math.abs(l - xh) <= 8 ? "expression" : c >= 15 && Math.abs(l - Sh) <= 9 ? "shape" : void 0, d = t && n.timeStamp - t.time < 160 && Math.hypot(n.clientX - t.x, n.clientY - t.y) < 6 ? t?.ring : u;
			t = {
				ring: d,
				x: n.clientX,
				y: n.clientY,
				time: n.timeStamp
			};
			let f = Math.abs(n.deltaX) > Math.abs(n.deltaY) ? n.deltaX : n.deltaY;
			if (!d || !f) return;
			n.preventDefault();
			let p = n.deltaMode === WheelEvent.DOM_DELTA_LINE ? f * 16 : n.deltaMode === WheelEvent.DOM_DELTA_PAGE ? f * o : f;
			i((e) => ({
				...e,
				[d]: Th(e[d] + p / Ch, wh[d])
			}));
		};
		return e.addEventListener("wheel", r, { passive: !1 }), () => e.removeEventListener("wheel", r);
	}, []), /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 flex-col items-center gap-2",
		children: [
			/* @__PURE__ */ (0, W.jsxs)("div", {
				ref: n,
				"data-ai-avatar-stage": "",
				children: [
					/* @__PURE__ */ (0, W.jsx)(Wn, {
						look: e,
						large: !0,
						label: G("playMascot")
					}),
					/* @__PURE__ */ (0, W.jsx)(_, {
						"data-ai-avatar-expressions": "",
						"aria-label": hh("expression"),
						value: e.expression,
						onChange: (e) => t({ expression: e }),
						children: Dn.map((t, n) => {
							let i = (n + r.expression) * 2 * Math.PI / wh.expression - Math.PI / 2, a = hh("expressions." + t);
							return /* @__PURE__ */ (0, W.jsx)(v, {
								value: t,
								"aria-label": a,
								style: {
									"--avatar-x": 50 + xh * Math.cos(i) + "cqw",
									"--avatar-y": 40 + xh * Math.sin(i) + "cqw"
								},
								"data-ai-avatar-expression": "",
								className: V(bh, "rounded-full"),
								children: /* @__PURE__ */ (0, W.jsx)("span", {
									className: "size-full",
									title: a,
									children: /* @__PURE__ */ (0, W.jsx)(Un, { look: {
										...e,
										shape: "orb",
										expression: t
									} })
								})
							}, t);
						})
					}),
					/* @__PURE__ */ (0, W.jsx)(Dh, {
						profile: e,
						update: t,
						center: r.shape,
						setCenter: (e) => i((t) => ({
							...t,
							shape: e
						}))
					})
				]
			}),
			/* @__PURE__ */ (0, W.jsx)(_, {
				"aria-label": hh("color"),
				orientation: "horizontal",
				value: e.color,
				onChange: (e) => t({ color: e }),
				className: "flex max-w-full flex-wrap justify-center gap-0.5 rounded-full bg-background-primary-default p-1.5",
				children: On.map((e) => {
					let t = hh("colors." + e);
					return /* @__PURE__ */ (0, W.jsx)(v, {
						value: e,
						"aria-label": t,
						className: V(bh, "size-7 rounded-full"),
						children: /* @__PURE__ */ (0, W.jsx)("span", {
							"data-ai-avatar-swatch": "",
							"data-ai-avatar-color": e,
							title: t,
							className: "size-6 rounded-full"
						})
					}, e);
				})
			}),
			An(e) ? null : /* @__PURE__ */ (0, W.jsx)(E, {
				type: "button",
				size: "xs",
				variant: "ghost",
				leadingIcon: ge,
				"data-ai-button": "footer",
				"data-copy-interact": "",
				onClick: (e) => {
					e.altKey || (t(kn), i({
						expression: 0,
						shape: En.indexOf(kn.shape)
					}));
				},
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": mh + "resetAvatar",
					children: hh("resetAvatar")
				})
			})
		]
	});
}
function Dh({ profile: e, update: t, center: n, setCenter: r }) {
	let i = wh.shape;
	return /* @__PURE__ */ (0, W.jsx)(_, {
		"data-ai-avatar-shapes": "",
		"aria-label": hh("shape"),
		orientation: "horizontal",
		value: e.shape,
		onChange: (e) => {
			let n = e;
			r(En.indexOf(n)), t({ shape: n });
		},
		children: En.map((t, a) => {
			let o = Th(a - n + i / 2, i) - i / 2, s = Math.PI / 2 - o * Math.PI / 9, c = Math.min(1, Math.max(0, 3.8 - Math.abs(o))), l = hh("shapes." + t);
			return /* @__PURE__ */ (0, W.jsx)(v, {
				value: t,
				"aria-label": l,
				"data-ai-avatar-shape": "",
				"data-off-arc": c === 0 || void 0,
				onFocus: () => {
					c === 0 && r(a);
				},
				style: {
					"--avatar-x": 50 + Sh * Math.cos(s) + "cqw",
					"--avatar-y": 40 + Sh * Math.sin(s) + "cqw",
					"--avatar-opacity": c
				},
				className: bh,
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					className: "size-full p-0.5",
					title: l,
					children: /* @__PURE__ */ (0, W.jsx)(Un, {
						look: {
							...e,
							shape: t
						},
						showExpression: !1
					})
				})
			}, t);
		})
	});
}
// src/react/search/assistant-footer.tsx
var Oh = {
	requests: 0,
	measured: 0,
	input_tokens: 0,
	output_tokens: 0
};
function kh() {
	return /* @__PURE__ */ (0, W.jsx)("span", {
		className: "text-caption-1-regular text-text-secondary",
		"data-copy-key": "catalog.libraryAssistant.demoMode",
		children: G("demoMode")
	});
}
function Ah({ onReplay: e }) {
	return /* @__PURE__ */ (0, W.jsx)(E, {
		type: "button",
		size: "xs",
		variant: "ghost",
		leadingIcon: ge,
		"data-ai-button": "footer",
		"data-copy-interact": "",
		onClick: (t) => {
			t.altKey || e();
		},
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": "catalog.libraryAssistant.replayDemo",
			children: G("replayDemo")
		})
	});
}
function jh({ libraries: e, library: t, disabled: n, change: r }) {
	let i = H("shell:libraryPicker.allLibraries"), a = e?.find((e) => e.id === t), o = (e) => e ? /* @__PURE__ */ (0, W.jsx)(ye, { library: {
		id: e.id,
		name: e.name,
		icon: Se[e.icon || ""] || e.icon || "database"
	} }) : /* @__PURE__ */ (0, W.jsxs)("span", {
		className: "flex min-w-0 items-center gap-2",
		children: [/* @__PURE__ */ (0, W.jsx)(He, { mark: "database" }), /* @__PURE__ */ (0, W.jsx)("span", {
			className: "truncate",
			"data-copy-key": "shell.libraryPicker.allLibraries",
			children: i
		})]
	});
	return /* @__PURE__ */ (0, W.jsx)("div", {
		"data-ai-library-picker": "",
		className: "min-w-0 assistant-library-width",
		children: /* @__PURE__ */ (0, W.jsxs)(Be, {
			"aria-label": H("shell:shared.library"),
			size: "sm",
			selectedKey: a?.id || "*",
			isDisabled: n,
			onSelectionChange: (e) => {
				e !== null && r(e === "*" ? "" : String(e));
			},
			renderValue: o(a),
			children: [/* @__PURE__ */ (0, W.jsx)(Ve, {
				id: "*",
				textValue: i,
				children: o()
			}), e?.map((e) => /* @__PURE__ */ (0, W.jsx)(Ve, {
				id: e.id,
				textValue: e.name,
				children: o(e)
			}, e.id))]
		})
	});
}
function Mh({ usage: e, demo: t = !1, pending: n = !1, provider: r }) {
	let i = (0, U.useRef)(null), [a, s] = (0, U.useState)(!1), [c, l] = (0, U.useState)(!1), u = (e) => {
		s(e), e || l(!1);
	}, d = G("usage"), f = new Intl.NumberFormat(), p = new Intl.NumberFormat(void 0, {
		style: "percent",
		maximumFractionDigits: 1
	}), m = e.input_tokens + e.output_tokens, h = [{
		key: "usageInput",
		tokens: e.input_tokens,
		color: "bg-chart-4"
	}, {
		key: "usageOutput",
		tokens: e.output_tokens,
		color: "bg-chart-5"
	}], g = e.requests ? n ? "usagePending" : e.measured < e.requests ? "usageIncomplete" : null : "noUsage";
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(E, {
		ref: i,
		type: "button",
		size: "xs",
		variant: "ghost",
		leadingIcon: vt,
		"data-ai-button": "footer",
		"aria-haspopup": "dialog",
		"aria-expanded": a,
		onClick: () => u(!a),
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": "catalog.libraryAssistant.usage",
			children: d
		})
	}), /* @__PURE__ */ (0, W.jsx)(o, {
		triggerRef: i,
		isOpen: a,
		onOpenChange: u,
		placement: "top end",
		offset: 8,
		className: V(Ee, "w-72 p-3.5"),
		children: /* @__PURE__ */ (0, W.jsxs)(Oe, {
			"aria-label": d,
			"data-copy-choice-host": "",
			className: "flex min-w-0 flex-col gap-3 outline-none",
			children: [
				/* @__PURE__ */ (0, W.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1",
					children: [/* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-body-2-medium text-text-primary",
						"data-copy-key": "catalog.libraryAssistant.conversationUsage",
						children: G("conversationUsage")
					}), e.requests ? /* @__PURE__ */ (0, W.jsxs)("dl", {
						className: "flex items-baseline gap-1 rounded-full bg-background-tertiary-default px-2 py-0.5 text-caption-1-regular text-text-secondary",
						children: [/* @__PURE__ */ (0, W.jsx)("dt", {
							"data-copy-key": "catalog.libraryAssistant.usageRequests",
							children: G("usageRequests")
						}), /* @__PURE__ */ (0, W.jsx)("dd", {
							className: "text-text-primary tabular-nums",
							children: f.format(e.requests)
						})]
					}) : null]
				}),
				e.measured ? /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
					/* @__PURE__ */ (0, W.jsx)("dl", { children: /* @__PURE__ */ (0, W.jsxs)("div", {
						className: "flex flex-wrap items-baseline gap-x-2 gap-y-1",
						children: [/* @__PURE__ */ (0, W.jsx)("dt", {
							className: "text-caption-1-regular text-text-secondary",
							"data-copy-key": "catalog.libraryAssistant.usageTotal",
							children: G("usageTotal")
						}), /* @__PURE__ */ (0, W.jsx)("dd", {
							className: "order-first text-title-1-medium text-text-primary tabular-nums",
							children: f.format(m)
						})]
					}) }),
					/* @__PURE__ */ (0, W.jsx)("div", {
						"aria-hidden": "true",
						"data-conversation-token-bar": "",
						className: "flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-background-tertiary-default",
						children: h.filter((e) => e.tokens > 0).map((e) => /* @__PURE__ */ (0, W.jsx)("span", {
							className: V("min-w-0 basis-0", e.color),
							style: { "--conversation-token-weight": e.tokens }
						}, e.key))
					}),
					/* @__PURE__ */ (0, W.jsx)("dl", {
						className: "inline-grid w-full grid-cols-2 gap-3",
						children: h.map((e) => /* @__PURE__ */ (0, W.jsxs)("div", {
							className: "flex min-w-0 flex-col gap-0.5",
							children: [/* @__PURE__ */ (0, W.jsxs)("dt", {
								className: "flex min-w-0 items-center gap-1.5 text-caption-1-regular text-text-secondary",
								children: [/* @__PURE__ */ (0, W.jsx)("span", {
									className: V("size-2 shrink-0 rounded-full", e.color),
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, W.jsx)("span", {
									"data-copy-key": "catalog.libraryAssistant." + e.key,
									children: G(e.key)
								})]
							}), /* @__PURE__ */ (0, W.jsxs)("dd", {
								className: "flex flex-wrap items-baseline gap-x-1.5 text-body-2-medium text-text-primary tabular-nums",
								children: [f.format(e.tokens), m > 0 ? /* @__PURE__ */ (0, W.jsx)("span", {
									className: "text-caption-1-regular text-text-secondary",
									children: p.format(e.tokens / m)
								}) : null]
							})]
						}, e.key))
					})
				] }) : null,
				g ? /* @__PURE__ */ (0, W.jsx)("p", {
					className: "text-caption-1-regular text-text-secondary",
					"data-copy-key": "catalog.libraryAssistant." + g,
					children: G(g)
				}) : null,
				e.requests > 0 ? /* @__PURE__ */ (0, W.jsx)(ie, {
					summary: /* @__PURE__ */ (0, W.jsx)("span", {
						"data-copy-key": "catalog.libraryAssistant.usageDetail",
						children: G("usageDetail")
					}),
					children: /* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						"data-copy-key": "catalog.libraryAssistant.usageMeasured",
						children: H("catalog:libraryAssistant.usageMeasured", {
							measured: f.format(e.measured),
							requests: f.format(e.requests)
						})
					})
				}) : null,
				!t && r && y[r] ? /* @__PURE__ */ (0, W.jsx)("div", {
					className: "border-t border-separator-border pt-2",
					children: /* @__PURE__ */ (0, W.jsx)(ie, {
						onOpenChange: l,
						summary: /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(b, { provider: r }), /* @__PURE__ */ (0, W.jsx)("span", {
							"data-copy-key": "catalog.libraryAssistant.usageAccount",
							children: G("usageAccount")
						})] }),
						children: /* @__PURE__ */ (0, W.jsx)(Nh, {
							provider: r,
							enabled: a && c,
							format: f.format
						})
					})
				}) : null,
				t ? /* @__PURE__ */ (0, W.jsx)("p", {
					className: "border-t border-separator-border pt-2 text-caption-1-regular text-text-secondary",
					"data-copy-key": "catalog.libraryAssistant.demoUsage",
					children: G("demoUsage")
				}) : null
			]
		})
	})] });
}
function Nh({ provider: e, enabled: t, format: n }) {
	let { organization: r, balance: i, note: a, query: o, problem: s, canRetry: c } = nn(e, 30, t), l = "settings:aiLibrary.usage.";
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
		r !== null || i ? /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex flex-col gap-1 text-caption-1-regular text-text-secondary",
			children: [/* @__PURE__ */ (0, W.jsxs)("span", { children: [H(l + (i ? "balance" : "organizationUsed")), i ? null : " · " + H(l + "rangeDays", { days: 30 })] }), /* @__PURE__ */ (0, W.jsx)("strong", {
				className: "text-body-2-medium text-text-primary",
				children: r === null ? i : H(l + "tokens", { count: n(r) })
			})]
		}) : null,
		c ? /* @__PURE__ */ (0, W.jsx)(Ne, {
			titleKey: "settings:aiLibrary.usage.accountFailed",
			query: o,
			reason: s
		}) : a !== "organizationHelp" && a !== "balanceHelp" ? /* @__PURE__ */ (0, W.jsx)(de, { children: s ?? H(l + a, { key: e === "openai" ? "OPENAI_ADMIN_KEY" : "ANTHROPIC_ADMIN_KEY" }) }) : null,
		/* @__PURE__ */ (0, W.jsx)(ce, {
			href: y[e],
			children: H(l + (e === "openai-oauth" ? "planLink" : "accountDashboard"))
		})
	] });
}
// src/react/search/assistant-recorded-demo.tsx
var Ph = {
	model: "gpt-6-luna",
	results: {
		"zh-CN": {
			translation: {
				title: "FIRST IMPRESSION 184：178厘米长腿白皙、拥有真正海外模特身材，曾活跃于世界舞台的北欧混血美女 天音ミシェル 来日AV出道！！",
				summary: "出生于北欧挪威、身高178厘米、长腿白皙的真正海外模特，震撼来日AV出道！"
			},
			tags: [{
				label: "国际模特",
				evidence: "标题称她是“本物海外モデル”，并称其“世界で活躍”。"
			}, {
				label: "高挑身材",
				evidence: "标题标明身高178厘米，并提到“脚長”。"
			}],
			vision: [{
				label: "格纹连衣裙",
				evidence: "封面人物穿着蓝灰色格纹连衣裙。"
			}, {
				label: "封面文字排版",
				evidence: "封面上方有大型日文标题，人物姓名和系列编号排在下方。"
			}],
			metadata: [
				{
					field: "code",
					before: "IPZZ690",
					after: "IPZZ-690",
					evidence: "DVD编号为IPZZ690；Peach展示编号采用连字符格式IPZZ-690。"
				},
				{
					field: "releaseDate",
					before: "",
					after: "2025-08-12",
					evidence: "官方详情页的DVD发行日期为2025-08-12。"
				},
				{
					field: "duration",
					before: "",
					after: "150分钟",
					evidence: "官方详情页的DVD时长为150分钟。"
				}
			],
			organize: [
				{
					id: "IPZZ-690",
					decision: "将官方关键词搜索结果IPZZ690与其指向的官方详情页关联为同一发行版本的两个参考；二者都不是用户文件。",
					evidence: "关键词搜索结果IPZZ690指向官方详情页IPZZ-690。"
				},
				{
					id: "IPZZ-893",
					decision: "将DVD IPZZ893与Blu-ray 9IPZZ893归入同一发行版本，同时保留各自的格式信息；不推断两者文件相同。",
					evidence: "官方详情页将DVD和Blu-ray列为两个格式，时长均为170分钟。"
				},
				{
					id: "IDPC-032",
					decision: "与IPZZ-893分开归档；同属FIRST IMPRESSION系列不足以证明是同一发行版本。",
					evidence: "IDPC032为系列第197号、橘春花；IPZZ893为第193号、白石るな。"
				}
			]
		},
		en: {
			translation: {
				title: "FIRST IMPRESSION 184: 178 cm, long-legged and fair-skinned, with a genuine international model’s physique—Nordic beauty 天音ミシェル, who has worked around the world, makes her Japanese AV debut!!",
				summary: "Born in Norway in Northern Europe, this 178 cm, long-legged and fair-skinned international model makes a stunning Japanese AV debut!"
			},
			tags: [{
				label: "International model",
				evidence: "The title calls her a “genuine international model” and says she has worked around the world."
			}, {
				label: "Tall stature",
				evidence: "The title gives her height as 178 cm and describes her as long-legged."
			}],
			vision: [{
				label: "Plaid dress",
				evidence: "The person on the cover wears a blue-gray plaid dress."
			}, {
				label: "Cover text layout",
				evidence: "Large Japanese title text appears at the top, with the subject’s name and series number below."
			}],
			metadata: [
				{
					field: "code",
					before: "IPZZ690",
					after: "IPZZ-690",
					evidence: "The DVD code is IPZZ690; the Peach display code uses a hyphen: IPZZ-690."
				},
				{
					field: "releaseDate",
					before: "",
					after: "2025-08-12",
					evidence: "The official detail page lists the DVD release date as 2025-08-12."
				},
				{
					field: "duration",
					before: "",
					after: "150 minutes",
					evidence: "The official detail page lists the DVD duration as 150 minutes."
				}
			],
			organize: [
				{
					id: "IPZZ-690",
					decision: "Link the official keyword-search result for IPZZ690 to the official detail page it points to as two references to one release; neither is a user file.",
					evidence: "The keyword-search result IPZZ690 points to the official IPZZ-690 detail page."
				},
				{
					id: "IPZZ-893",
					decision: "Group DVD IPZZ893 and Blu-ray 9IPZZ893 under the same release while retaining their distinct format information; do not infer that their files are identical.",
					evidence: "The official detail page lists DVD and Blu-ray as separate formats, both 170 minutes."
				},
				{
					id: "IDPC-032",
					decision: "Keep separate from IPZZ-893; sharing the FIRST IMPRESSION series does not establish that they are the same release.",
					evidence: "IDPC032 is number 197 with 橘春花; IPZZ893 is number 193 with 白石るな."
				}
			]
		}
	}
}.results[kt], Fh = ii["IPZZ-690"], Ih = ii["IDPC-032"], Lh = ii["IPZZ-893"];
function Rh(e) {
	let [t, n] = (0, U.useState)("reading"), [r, i] = (0, U.useState)(0);
	return (0, U.useEffect)(() => {
		if (!e) return;
		let t = window.setTimeout(() => n("analyzing"), 650), r = window.setTimeout(() => n("complete"), 1900);
		return () => {
			window.clearTimeout(t), window.clearTimeout(r);
		};
	}, [e, r]), {
		phase: t,
		run: r,
		restart: () => {
			n("reading"), i((e) => e + 1);
		}
	};
}
function zh({ task: e, phase: t, run: n, profile: r }) {
	return /* @__PURE__ */ (0, W.jsxs)("section", {
		"aria-label": G("demoCases"),
		className: "flex min-w-0 flex-col gap-4",
		children: [/* @__PURE__ */ (0, W.jsx)(Bh, { task: e }), t === "complete" ? /* @__PURE__ */ (0, W.jsx)(ci, {
			profile: r,
			children: /* @__PURE__ */ (0, W.jsxs)("div", {
				"data-ai-search-reveal": "",
				className: "flex min-w-0 flex-col gap-2",
				children: [/* @__PURE__ */ (0, W.jsx)("h2", {
					className: "text-body-medium! text-text-primary",
					"data-copy-key": "catalog.libraryAssistant.demoResult",
					children: G("demoResult")
				}), e === "translate" ? /* @__PURE__ */ (0, W.jsx)(Hh, {}) : /* @__PURE__ */ (0, W.jsx)(Uh, { task: e })]
			})
		}, n) : /* @__PURE__ */ (0, W.jsx)("div", {
			"aria-live": "polite",
			children: /* @__PURE__ */ (0, W.jsx)(Nr, {
				variant: t === "reading" ? "spin" : "wave",
				label: G(t === "reading" ? "demoReading" : "demoAnalyzing." + e)
			}, t)
		})]
	});
}
function Bh({ task: e }) {
	return /* @__PURE__ */ (0, W.jsxs)("section", {
		className: "flex min-w-0 flex-col gap-3 rounded-xl bg-background-primary-default p-3 wrap-anywhere",
		children: [/* @__PURE__ */ (0, W.jsx)("h2", {
			className: "text-body-medium! text-text-primary",
			"data-copy-key": "catalog.libraryAssistant.demoSource",
			children: G("demoSource")
		}), e === "organize" ? /* @__PURE__ */ (0, W.jsxs)("ul", {
			className: "flex flex-col gap-2",
			children: [
				/* @__PURE__ */ (0, W.jsx)("li", { children: /* @__PURE__ */ (0, W.jsx)(Vh, {
					work: Fh,
					children: /* @__PURE__ */ (0, W.jsx)("a", {
						href: ti,
						target: "_blank",
						rel: "noreferrer",
						className: "underline-offset-2 hover:underline",
						children: G("demoOfficialListing")
					})
				}) }),
				/* @__PURE__ */ (0, W.jsx)("li", { children: /* @__PURE__ */ (0, W.jsx)(Vh, {
					work: Lh,
					children: "DVD IPZZ893 · Blu-ray 9IPZZ893"
				}) }),
				/* @__PURE__ */ (0, W.jsx)("li", { children: /* @__PURE__ */ (0, W.jsx)(Vh, {
					work: Ih,
					children: "FIRST IMPRESSION 197"
				}) })
			]
		}) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
			/* @__PURE__ */ (0, W.jsx)(Vh, {
				work: e === "vision" ? Ih : Fh,
				preview: e === "vision",
				children: e === "vision" ? G("demoOfficialCover") : null
			}),
			e === "metadata" ? /* @__PURE__ */ (0, W.jsxs)("ul", {
				className: "flex flex-col gap-1.5 text-body-2-regular text-text-secondary",
				children: [/* @__PURE__ */ (0, W.jsxs)("li", { children: [
					/* @__PURE__ */ (0, W.jsx)("strong", {
						className: "text-text-primary",
						children: G("demoLocalRecord")
					}),
					" · IPZZ690 · ",
					G("demoMetadataMissing")
				] }), /* @__PURE__ */ (0, W.jsxs)("li", { children: [
					/* @__PURE__ */ (0, W.jsx)("strong", {
						className: "text-text-primary",
						children: G("demoStudioRecord")
					}),
					" · DVD IPZZ690 · ",
					Fh.release_date,
					" · ",
					G("demoDuration")
				] })]
			}) : null,
			e === "translate" || e === "tags" ? /* @__PURE__ */ (0, W.jsx)("p", {
				lang: "ja",
				className: "text-body-2-regular text-text-secondary",
				children: ai
			}) : null,
			e === "tags" ? /* @__PURE__ */ (0, W.jsxs)(de, { children: [
				G("demoExistingTags"),
				" · ",
				ni
			] }) : null
		] })]
	});
}
function Vh({ work: e, preview: t = !1, children: n }) {
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-demo-identity": "",
		className: "flex min-w-0 items-start gap-3 rounded-lg bg-background-secondary-default p-2",
		children: [/* @__PURE__ */ (0, W.jsx)("img", {
			src: e.demoCover,
			alt: H("catalog:libraryAssistant.cover", { title: e.title }),
			className: V("h-auto shrink-0 rounded-md", t ? "w-24 sm:w-36" : "w-12")
		}), /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-1",
			children: [
				/* @__PURE__ */ (0, W.jsxs)("p", {
					className: "text-caption-1-medium text-text-secondary",
					children: [
						e.code,
						" · ",
						e.release_date,
						" · ",
						e.studio
					]
				}),
				/* @__PURE__ */ (0, W.jsxs)("a", {
					href: e.demoSource,
					target: "_blank",
					rel: "noreferrer",
					"data-work-card-link": "",
					className: "group flex min-w-0 items-start gap-1.5 text-body-2-medium text-text-primary",
					children: [/* @__PURE__ */ (0, W.jsx)("span", {
						lang: "ja",
						className: "group-hover:underline group-focus-visible:underline",
						children: e.title
					}), /* @__PURE__ */ (0, W.jsx)(Rt, {
						className: "mt-0.5 size-4 shrink-0 text-foreground-icon-secondary",
						"aria-hidden": !0
					})]
				}),
				/* @__PURE__ */ (0, W.jsx)("p", {
					lang: "ja",
					className: "text-caption-1-medium text-text-secondary",
					children: e.performers.join(" · ")
				}),
				n ? /* @__PURE__ */ (0, W.jsx)("p", {
					className: "text-caption-1-regular text-text-secondary",
					children: n
				}) : null
			]
		})]
	});
}
function Hh() {
	let [e, t] = (0, U.useState)(Ph.translation.title), [n, r] = (0, U.useState)(Ph.translation.summary), [i, a] = (0, U.useState)(!1);
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-3 rounded-xl bg-background-primary-default p-3",
		children: [
			/* @__PURE__ */ (0, W.jsx)(pe, {
				label: H("catalog:aiLibrary.translatedTitle"),
				value: e,
				onChange: (e) => {
					t(e), a(!1);
				}
			}),
			/* @__PURE__ */ (0, W.jsx)(Ge, {
				"aria-label": H("catalog:aiLibrary.translatedSummary"),
				rows: 3,
				value: n,
				onChange: (e) => {
					r(e), a(!1);
				}
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, W.jsx)(E, {
					size: "small",
					variant: "secondary",
					disabled: i || !e.trim() || !n.trim(),
					onClick: () => a(!0),
					children: G("demoAcceptTranslation")
				}), i ? /* @__PURE__ */ (0, W.jsx)(de, {
					role: "status",
					children: G("demoTranslationAccepted")
				}) : null]
			})
		]
	});
}
function Uh({ task: e }) {
	let [t, n] = (0, U.useState)([]), [r, i] = (0, U.useState)(null), a = e === "metadata" ? Ph.metadata.map((e) => ({
		id: e.field,
		title: G("demoField." + e.field),
		change: [e.before || G("demoFieldEmpty"), e.after],
		evidence: e.evidence
	})) : e === "organize" ? Ph.organize.map((e) => ({
		id: e.id,
		title: e.id + " · " + e.decision,
		evidence: e.evidence
	})) : (e === "vision" ? Ph.vision : Ph.tags).map((e) => ({
		id: e.label,
		title: e.label,
		evidence: e.evidence
	}));
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [a.map((e) => /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-1 rounded-xl bg-background-primary-default p-3 wrap-anywhere",
			children: [
				/* @__PURE__ */ (0, W.jsx)(te, {
					isSelected: t.includes(e.id),
					onChange: (t) => {
						n((n) => t ? [...n, e.id] : n.filter((t) => t !== e.id)), i(null);
					},
					children: /* @__PURE__ */ (0, W.jsx)("span", {
						className: "text-body-2-medium text-text-primary",
						children: e.title
					})
				}),
				e.change ? /* @__PURE__ */ (0, W.jsxs)("div", {
					className: "flex flex-wrap items-baseline gap-x-2 gap-y-1 pl-6 text-body-2-regular",
					children: [
						/* @__PURE__ */ (0, W.jsx)("del", {
							className: "text-text-secondary",
							children: e.change[0]
						}),
						/* @__PURE__ */ (0, W.jsx)("span", {
							className: "text-caption-1-medium text-text-secondary",
							"aria-hidden": "true",
							children: "→"
						}),
						/* @__PURE__ */ (0, W.jsx)("span", {
							className: "text-text-primary",
							children: e.change[1]
						})
					]
				}) : null,
				/* @__PURE__ */ (0, W.jsx)("p", {
					className: "pl-6 text-caption-1-regular text-text-secondary",
					children: e.evidence
				})
			]
		}, e.id)), /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [/* @__PURE__ */ (0, W.jsx)(E, {
				size: "small",
				variant: "secondary",
				disabled: !t.length || r !== null,
				onClick: () => i(t.length),
				children: G("demoAcceptSuggestions")
			}), r === null ? null : /* @__PURE__ */ (0, W.jsx)(de, {
				role: "status",
				children: H("catalog:libraryAssistant.demoSuggestionsAccepted", { count: r })
			})]
		})]
	});
}
// src/react/search/assistant-work-tasks.tsx
var Wh = [
	...x,
	"metadata",
	"organize"
];
function Gh({ choose: e }) {
	return /* @__PURE__ */ (0, W.jsx)(W.Fragment, { children: Wh.map((t) => /* @__PURE__ */ (0, W.jsx)(E, {
		size: "small",
		variant: "secondary",
		"data-copy-interact": "",
		"data-ai-button": "example",
		className: "min-w-0 max-w-full [&>span]:min-w-0 [&>span]:shrink",
		onClick: (n) => {
			n.altKey || e(t);
		},
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			className: "whitespace-normal wrap-anywhere",
			"data-copy-key": "catalog.libraryAssistant.workTask." + t,
			children: G("workTask." + t)
		})
	}, t)) });
}
function Kh({ choose: e, chooseFixed: t, fixedTasks: s, selected: c, disabled: l }) {
	let u = (0, U.useRef)(null), d = (0, U.useRef)(!1), [f, p] = (0, U.useState)(!1), h = G("workTools");
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(E, {
		ref: u,
		size: "xs",
		variant: "ghost",
		leadingIcon: Fe,
		trailingIcon: L,
		"data-ai-button": "footer",
		disabled: l,
		"aria-haspopup": "menu",
		"aria-expanded": f,
		onClick: (e) => {
			e.altKey || p(!f);
		},
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": "catalog.libraryAssistant.workTools",
			children: h
		})
	}), /* @__PURE__ */ (0, W.jsx)(o, {
		triggerRef: u,
		isOpen: f,
		onOpenChange: p,
		placement: "top end",
		offset: 8,
		className: V(Ee, De),
		isNonModal: new URLSearchParams(location.search).has("edit"),
		shouldCloseOnInteractOutside: (e) => !e.closest("[data-copy-editor]"),
		children: /* @__PURE__ */ (0, W.jsx)("div", {
			onPointerDownCapture: (e) => {
				d.current = e.altKey;
			},
			onKeyDownCapture: (e) => {
				d.current = e.altKey;
			},
			children: /* @__PURE__ */ (0, W.jsxs)(i, {
				"aria-label": h,
				autoFocus: "first",
				className: we,
				"data-copy-interact": "",
				children: [Wh.map((t) => {
					let r = "workTask." + t;
					return /* @__PURE__ */ (0, W.jsx)(n, {
						id: t,
						textValue: G(r),
						className: V(Ce, Te),
						onAction: () => {
							d.current || (p(!1), e(t));
						},
						children: /* @__PURE__ */ (0, W.jsx)("span", {
							"data-copy-key": "catalog.libraryAssistant." + r,
							children: G(r)
						})
					}, t);
				}), s ? /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(m, { className: "my-1 border-t border-separator-border" }), /* @__PURE__ */ (0, W.jsxs)(r, {
					className: "flex flex-col gap-1",
					children: [
						/* @__PURE__ */ (0, W.jsx)(a, {
							className: "px-2 pt-1 text-caption-1-medium text-text-secondary",
							"data-copy-key": "catalog.libraryAssistant.fixedTasks",
							children: G("fixedTasks")
						}),
						s.map((e) => /* @__PURE__ */ (0, W.jsx)(n, {
							id: e.id,
							textValue: e.name,
							className: V(Ce, Te, c === e.id && "bg-dropdown-item-hover-background"),
							onAction: () => {
								d.current || (p(!1), t(e.id));
							},
							children: /* @__PURE__ */ (0, W.jsx)("span", {
								className: "min-w-0 wrap-anywhere",
								children: e.name
							})
						}, e.id)),
						/* @__PURE__ */ (0, W.jsx)(n, {
							id: "manage-fixed-tasks",
							href: ee,
							onAction: () => p(!1),
							className: V(Ce, Te),
							children: /* @__PURE__ */ (0, W.jsx)("span", {
								"data-copy-key": "catalog.libraryAssistant.manageFixedTasks",
								children: G("manageFixedTasks")
							})
						})
					]
				})] }) : null]
			})
		})
	})] });
}
function qh({ task: e, library: t, profile: n, children: r }) {
	return /* @__PURE__ */ (0, W.jsxs)("section", {
		"data-ai-search-current": "",
		className: "flex min-w-0 flex-col gap-4",
		children: [/* @__PURE__ */ (0, W.jsx)("p", {
			className: V(tr, "ml-auto"),
			"data-ai-chat-question": "",
			"data-copy-key": "catalog.libraryAssistant.workTask." + e,
			children: G("workTask." + e)
		}), r ?? /* @__PURE__ */ (0, W.jsx)(Yh, {
			plan: {
				kind: e,
				target: ""
			},
			library: t,
			profile: n
		})]
	});
}
var Jh = ["assistant-work-results"];
function Yh({ plan: e, library: t, profile: n }) {
	return e.kind === "organize" ? /* @__PURE__ */ (0, W.jsx)($h, { profile: n }) : /* @__PURE__ */ (0, W.jsx)(Xh, {
		task: e.kind,
		library: t,
		target: e.target,
		language: e.language,
		metadata: e.metadata,
		profile: n
	});
}
function Xh({ task: e, library: t, target: n, language: r, metadata: i, profile: a }) {
	let [o, s] = (0, U.useState)(n), [c, l] = (0, U.useState)(n), [u, d] = (0, U.useState)(null), f = un(), p = new URLSearchParams({
		sort: "new",
		limit: "24",
		count: "0"
	});
	c && p.set("q", c), t && p.set("library", t);
	let m = ln({
		queryKey: [
			...Jh,
			t,
			c
		],
		queryFn: ({ signal: e }) => at("/api/items?" + p, e)
	}), h = (e) => {
		f.invalidateQueries({ queryKey: jt(e) }), f.invalidateQueries({ queryKey: Jh });
	}, g = u ? m.data?.items.find((e) => e.id === u.id) ?? u : null, _ = g ? { items: [g] } : m.data && {
		...m.data,
		items: Gn(m.data.items).slice(0, 6)
	};
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
		/* @__PURE__ */ (0, W.jsxs)("div", {
			className: "relative z-10 flex flex-col gap-2",
			children: [/* @__PURE__ */ (0, W.jsx)("p", {
				className: "text-body-2-medium text-text-primary",
				"data-copy-key": "catalog.libraryAssistant.chooseWork",
				children: G("chooseWork")
			}), /* @__PURE__ */ (0, W.jsxs)("form", {
				className: "flex min-w-0 items-start gap-2",
				onSubmit: (e) => {
					e.preventDefault(), d(null), l(o.trim());
				},
				children: [/* @__PURE__ */ (0, W.jsx)("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ (0, W.jsx)(er, {
						kind: "work",
						label: G("fields.q"),
						placeholder: G("fields.q"),
						value: o,
						onChange: s,
						workLibrary: t,
						onWorkPick: (e) => {
							d(e), l(e.code || Jn(e));
						}
					})
				}), /* @__PURE__ */ (0, W.jsx)(E, {
					type: "submit",
					size: "medium",
					variant: "secondary",
					className: "h-9 shrink-0",
					children: G("sendSearch")
				})]
			})]
		}),
		m.isPending && !g ? /* @__PURE__ */ (0, W.jsx)($n, { source: "library" }) : null,
		m.error ? /* @__PURE__ */ (0, W.jsx)(se, { children: xt(m.error) }) : null,
		_ ? /* @__PURE__ */ (0, W.jsx)(ci, {
			profile: a,
			children: /* @__PURE__ */ (0, W.jsx)(Qn, {
				result: _,
				source: "library",
				actions: (t) => {
					let n = t.id;
					return n ? e === "metadata" ? /* @__PURE__ */ (0, W.jsx)(Qh, {
						id: n,
						suggestion: i
					}) : /* @__PURE__ */ (0, W.jsx)(ve, {
						id: n,
						code: t.code,
						cover: t.has_cover ? gt(t, 2) : "",
						initialTask: e,
						initialLanguage: r ?? kt,
						inlineLabel: H("catalog:aiLibrary." + e),
						onSaved: () => h(n)
					}) : null;
				}
			})
		}) : null
	] });
}
var Zh = {
	tagLabel: Zt,
	isDurationTag: (e) => M.has(e),
	tagCandidates: () => []
};
function Qh({ id: e, suggestion: t }) {
	let n = rn(), [r, i] = (0, U.useState)(null);
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 flex-col items-end gap-1",
		children: [
			/* @__PURE__ */ (0, W.jsx)(E, {
				size: "small",
				variant: "secondary",
				disabled: !!n.busy,
				...ut(n.busy === "load"),
				onClick: () => void n.run("load", (t) => Ct(e, t), i),
				children: G("editMetadata")
			}),
			n.error ? /* @__PURE__ */ (0, W.jsx)(se, { children: n.error }) : null,
			r ? /* @__PURE__ */ (0, W.jsx)(he, {
				item: r,
				helpers: Zh,
				suggestion: t,
				close: () => i(null),
				onSaved: ct
			}) : null
		]
	});
}
function $h({ profile: e }) {
	let t = ln({
		queryKey: ne,
		queryFn: ({ signal: e }) => at(re, e)
	}), n = t.data?.groups?.slice(0, 3) ?? [];
	return /* @__PURE__ */ (0, W.jsxs)(ci, {
		profile: e,
		pending: !t.data,
		children: [
			t.isPending ? /* @__PURE__ */ (0, W.jsx)("span", { className: "skeleton-sheen h-4 w-40" }) : null,
			t.error ? /* @__PURE__ */ (0, W.jsx)(se, { children: xt(t.error) }) : null,
			t.data ? /* @__PURE__ */ (0, W.jsx)(de, { children: H("catalog:libraryAssistant.duplicateCount", { count: t.data.total }) }) : null,
			n.length ? /* @__PURE__ */ (0, W.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: n.map((e) => /* @__PURE__ */ (0, W.jsxs)("li", {
					className: "rounded-xl bg-background-primary-default px-3 py-2",
					children: [/* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-body-2-medium text-text-primary",
						children: e.code
					}), /* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						"data-copy-key": "catalog.libraryAssistant." + (e.identical ? "duplicateExact" : "duplicateCompare"),
						children: H("catalog:libraryAssistant." + (e.identical ? "duplicateExact" : "duplicateCompare"), { count: e.count })
					})]
				}, e.files.map((e) => e.id).join(",")))
			}) : null,
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, W.jsx)(D, {
						size: "small",
						variant: "secondary",
						href: "/duplicates",
						children: G("openDuplicates")
					}),
					/* @__PURE__ */ (0, W.jsx)(D, {
						size: "small",
						variant: "secondary",
						href: "/data-cleanup/organize",
						children: G("openOrganization")
					}),
					/* @__PURE__ */ (0, W.jsx)(D, {
						size: "small",
						variant: "secondary",
						href: "/review",
						children: G("openReview")
					})
				]
			})
		]
	});
}
// src/react/search/assistant-options.tsx
var eg = [
	"library",
	"external",
	"both"
], tg = [
	"q",
	"performer",
	"studio",
	"tag",
	"period",
	"state",
	"sort",
	"translation_missing"
], ng = [
	"q",
	"performer",
	"studio",
	"tag",
	"year",
	"state",
	"sort",
	"translation_missing",
	"releaseFrom",
	"releaseTo",
	"outside"
], rg = {
	q: Pt,
	outside: Pt,
	performer: Me,
	studio: Mt,
	tag: Pt,
	period: Pe,
	state: Je,
	sort: Ot,
	translation_missing: Ke
}, ig = Array.from({ length: (/* @__PURE__ */ new Date()).getFullYear() - 1898 }, (e, t) => (/* @__PURE__ */ new Date()).getFullYear() + 1 - t), ag = {
	state: [
		"fresh",
		"played",
		"flagged",
		"later"
	],
	sort: [
		"new",
		"release",
		"rating",
		"dur"
	],
	translation_missing: [
		"zh-TW",
		"zh-CN",
		"en"
	]
}, og = (e = "") => [...new Set(e.split(/[,，]/).map((e) => e.trim()).filter(Boolean))], sg = "flex w-full min-w-0 cursor-pointer items-center gap-2 px-2 text-text-primary outline-none transition-colors";
function cg({ label: e, title: t, mark: n, count: r, side: i, disabled: a, children: s, expanded: c, onExpanded: l }) {
	let u = (0, U.useRef)(null), [d, f] = (0, U.useState)(!1), p = c ?? d, m = l ?? f, h = i === "start";
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(E, {
		ref: u,
		type: "button",
		size: "small",
		variant: "ghost",
		leadingIcon: h ? Vt : void 0,
		trailingIcon: h ? void 0 : L,
		iconOnly: h,
		"data-ai-composer-trigger": i,
		"data-has-filters": h && !!r || void 0,
		className: "shrink-0",
		"aria-label": e,
		title: t,
		disabled: a,
		"aria-haspopup": "dialog",
		"aria-expanded": p && !a,
		onClick: () => m(!p),
		children: /* @__PURE__ */ (0, W.jsxs)("span", {
			className: "flex min-w-0 items-center gap-1.5",
			children: [n, /* @__PURE__ */ (0, W.jsx)("span", {
				className: "truncate",
				children: t
			})]
		})
	}), /* @__PURE__ */ (0, W.jsx)(o, {
		triggerRef: u,
		isOpen: p && !a,
		onOpenChange: m,
		placement: h ? "top start" : "top end",
		shouldCloseOnInteractOutside: h ? Bt : void 0,
		offset: 8,
		"data-ai-composer-menu": i,
		className: V(Ee, "overscroll-contain"),
		children: /* @__PURE__ */ (0, W.jsx)(Oe, {
			"aria-label": e,
			"data-copy-choice-host": "",
			className: "flex min-w-0 flex-col outline-none",
			children: s
		})
	})] });
}
function lg({ field: e, value: t, onChange: n }) {
	let [r, i] = (0, U.useState)(""), a = G("fields." + e);
	if (e === "sort") return /* @__PURE__ */ (0, W.jsx)("div", {
		className: "flex min-w-0 flex-col gap-1.5",
		children: /* @__PURE__ */ (0, W.jsxs)(Be, {
			"aria-label": a,
			selectedKey: t || "any",
			triggerClassName: "w-full",
			onSelectionChange: (e) => n(e && e !== "any" ? String(e) : ""),
			children: [/* @__PURE__ */ (0, W.jsx)(Ve, {
				id: "any",
				children: G("any")
			}), ag.sort.map((t) => /* @__PURE__ */ (0, W.jsx)(Ve, {
				id: t,
				children: ug(e, t)
			}, t))]
		})
	});
	let o = og(t), s = (e === "state" || e === "translation_missing" ? ag[e] : void 0)?.map((t) => ({
		value: t,
		label: ug(e, t)
	})), c = (e) => !(!s || s.some((t) => t.value === e)), l = (e) => {
		let t = og(e).map((e) => s?.find((t) => t.label === e)?.value ?? e), r = t.filter((e) => !c(e));
		return r.length && n([.../* @__PURE__ */ new Set([...o, ...r])].join(",")), t.filter(c).join(",");
	};
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [o.length ? /* @__PURE__ */ (0, W.jsx)("div", {
			role: "group",
			"aria-label": a,
			className: "flex min-w-0 flex-wrap gap-1.5",
			children: o.map((t) => /* @__PURE__ */ (0, W.jsxs)(A, {
				variant: "caption",
				color: "gray",
				className: "max-w-full",
				children: [/* @__PURE__ */ (0, W.jsx)("span", {
					className: "truncate",
					title: ug(e, t),
					children: ug(e, t)
				}), /* @__PURE__ */ (0, W.jsx)(E, {
					type: "button",
					size: "xs",
					variant: "ghost",
					iconOnly: !0,
					leadingIcon: je,
					className: "size-5 shrink-0",
					"aria-label": H("catalog:columnFilter.removeApplied", { filter: ug(e, t) }),
					onClick: () => n(o.filter((e) => e !== t).join(","))
				})]
			}, t))
		}) : null, /* @__PURE__ */ (0, W.jsx)(er, {
			label: a,
			placeholder: a,
			value: r,
			autoFocus: !0,
			selected: o,
			choices: s,
			suggestions: e !== "outside",
			kind: e === "q" ? "work" : e === "performer" || e === "studio" || e === "tag" ? e : void 0,
			onChange: (e) => {
				let t = e.split(/[,，]/);
				if (t.length > 1) {
					let e = t.pop() ?? "";
					i([l(t.join(",")), e].filter(Boolean).join(","));
				} else i(e);
			},
			onCommit: (e) => i(l(e))
		})]
	});
}
function ug(e, t) {
	return e === "translation_missing" ? H("catalog:aiLibrary." + t) : e === "state" || e === "sort" ? G("options." + t) : t;
}
function dg({ choose: e }) {
	return /* @__PURE__ */ (0, W.jsx)(E, {
		type: "button",
		size: "small",
		variant: "ghost",
		leadingIcon: St,
		className: "w-full justify-start text-left",
		"data-ai-search-menu-row": "",
		"data-copy-interact": "",
		onClick: (t) => {
			t.altKey || e();
		},
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": "catalog.libraryAssistant.attachment.add",
			children: G("attachment.add")
		})
	});
}
function fg({ disabled: e, choose: t }) {
	let [n, r] = (0, U.useState)(!1), i = G("attachment.options");
	return /* @__PURE__ */ (0, W.jsx)(cg, {
		label: i,
		title: i,
		side: "start",
		disabled: e,
		expanded: n,
		onExpanded: r,
		children: /* @__PURE__ */ (0, W.jsx)(dg, { choose: () => {
			r(!1), t();
		} })
	});
}
function pg({ scope: e, filters: t, disabled: n, onScope: r, onChange: i, clear: a, open: o, setOpen: s, actions: c, chooseAttachment: l }) {
	let u = Object.entries(t).filter(([t, n]) => n?.trim() && (e === "external" ? t === "outside" : e !== "library" || t !== "outside")).length, d = G("conditions");
	return /* @__PURE__ */ (0, W.jsxs)(cg, {
		label: d,
		title: G("scopes." + e) + (u ? " · " + u : ""),
		count: u,
		side: "start",
		disabled: n,
		expanded: o,
		onExpanded: s,
		children: [
			l ? /* @__PURE__ */ (0, W.jsx)("div", {
				className: "mb-1.5 border-b border-separator-border pb-1.5",
				children: /* @__PURE__ */ (0, W.jsx)(dg, { choose: () => {
					s(!1), l();
				} })
			}) : null,
			/* @__PURE__ */ (0, W.jsx)(mg, {
				copyKey: "catalog.libraryAssistant.scope",
				children: G("scope")
			}),
			/* @__PURE__ */ (0, W.jsx)(_, {
				className: "flex flex-col gap-0.5",
				"aria-label": G("scope"),
				value: e,
				onChange: (e) => r(e),
				children: eg.map((e) => /* @__PURE__ */ (0, W.jsx)(wg, {
					id: e,
					label: G("scopes." + e)
				}, e))
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "mt-2 border-t border-separator-border pt-1",
				children: [/* @__PURE__ */ (0, W.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, W.jsx)(mg, {
						copyKey: "catalog.libraryAssistant.conditions",
						children: d
					}), u ? /* @__PURE__ */ (0, W.jsx)(E, {
						type: "button",
						size: "small",
						variant: "ghost",
						className: "shrink-0",
						onClick: a,
						children: /* @__PURE__ */ (0, W.jsx)("span", {
							"data-copy-key": "catalog.libraryAssistant.clearConditions",
							children: G("clearConditions")
						})
					}) : null]
				}), /* @__PURE__ */ (0, W.jsx)(hg, {
					scope: e,
					filters: t,
					onChange: i
				})]
			}),
			/* @__PURE__ */ (0, W.jsx)("div", {
				className: "mt-2 flex flex-col gap-2 border-t border-separator-border px-2 pt-2",
				children: c
			})
		]
	});
}
function mg({ copyKey: e, children: t }) {
	return /* @__PURE__ */ (0, W.jsx)("p", {
		"data-ai-search-menu-heading": "",
		className: "min-w-0 text-body-2-medium text-text-secondary",
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": e,
			children: t
		})
	});
}
function hg({ scope: e, filters: t, onChange: n }) {
	let [r, i] = (0, U.useState)(), a = e === "external" ? ["outside"] : e === "library" ? tg : ["outside", ...tg];
	return /* @__PURE__ */ (0, W.jsx)("div", {
		className: "flex flex-col gap-0.5",
		children: a.map((e) => {
			let a = rg[e], o = r === e, s = t.releaseFrom || t.releaseTo, c = e === "period" ? [og(t.year).join(" · "), s && [t.releaseFrom, t.releaseTo].filter(Boolean).join(" – ")].filter(Boolean).join(" · ") : og(t[e]).map((t) => ug(e, t)).join(" · ");
			return /* @__PURE__ */ (0, W.jsxs)("div", { children: [/* @__PURE__ */ (0, W.jsxs)(E, {
				type: "button",
				variant: "ghost",
				size: "small",
				leadingIcon: a,
				trailingIcon: L,
				"data-ai-search-menu-row": "",
				"data-ai-search-filter-row": "",
				className: "w-full justify-start text-left",
				"data-copy-interact": "",
				"aria-expanded": o,
				onClick: (t) => {
					t.altKey || i(o ? void 0 : e);
				},
				children: [/* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "catalog.libraryAssistant.fields." + e,
					children: G("fields." + e)
				}), !o && c ? /* @__PURE__ */ (0, W.jsx)("span", {
					className: "ml-2 truncate text-caption-1-regular text-text-secondary",
					title: c,
					children: c
				}) : null]
			}), o ? /* @__PURE__ */ (0, W.jsx)("div", {
				className: "px-2 py-2",
				children: e === "period" ? /* @__PURE__ */ (0, W.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [t.year ? /* @__PURE__ */ (0, W.jsxs)(A, {
						variant: "caption",
						color: "gray",
						className: "w-fit max-w-full",
						children: [/* @__PURE__ */ (0, W.jsx)("span", {
							className: "truncate",
							children: og(t.year).join(" · ")
						}), /* @__PURE__ */ (0, W.jsx)(E, {
							type: "button",
							size: "xs",
							variant: "ghost",
							iconOnly: !0,
							leadingIcon: je,
							className: "size-5 shrink-0",
							"aria-label": H("catalog:columnFilter.removeApplied", { filter: G("fields.year") }),
							onClick: () => n("year", "")
						})]
					}) : null, /* @__PURE__ */ (0, W.jsx)("div", {
						"data-ai-date-bounds": "",
						className: "w-full gap-2",
						children: ["releaseFrom", "releaseTo"].map((e) => /* @__PURE__ */ (0, W.jsx)(We, {
							label: G("fields." + e),
							value: t[e] || "",
							years: ig,
							latest: "",
							loading: !1,
							onChange: (t) => n(e, t)
						}, e))
					})]
				}) : /* @__PURE__ */ (0, W.jsx)(lg, {
					field: e,
					value: t[e] || "",
					onChange: (t) => n(e, t)
				})
			}) : null] }, e);
		})
	});
}
var gg = (e) => H("settings:aiLibrary.effortOptions." + e);
function _g({ providers: e, fallback: t, value: n, onChange: r, disabled: i, canConfigure: a }) {
	let o = n ?? t, s = un(), c = o && s.getQueryData(rt(o.provider)), l = o && tt(o.model, c?.models.find((e) => e.id === o.model)?.label), u = e.filter((e) => e.configured), d = wt(e).filter((e) => !e.connections.some((e) => e.configured)), f = d.length || a ? /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-provider-setup": "",
		className: "mt-1 flex min-h-8 items-center justify-between gap-2 border-t border-separator-border px-2 py-1.5",
		children: [d.length ? /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex min-w-0 items-center gap-2 text-text-secondary",
			children: [/* @__PURE__ */ (0, W.jsx)("span", {
				role: "img",
				"aria-label": d.map((e) => e.label).join(" · "),
				className: "flex min-w-0 flex-wrap items-center gap-1",
				children: d.map((e) => /* @__PURE__ */ (0, W.jsx)("span", {
					title: e.label,
					className: "flex",
					children: /* @__PURE__ */ (0, W.jsx)(b, {
						provider: e.id,
						className: "size-3.5"
					})
				}, e.id))
			}), /* @__PURE__ */ (0, W.jsx)("span", {
				className: "truncate text-caption-1-regular",
				"data-copy-key": "settings.aiLibrary.keyMissing",
				children: H("settings:aiLibrary.keyMissing")
			})]
		}) : null, a ? /* @__PURE__ */ (0, W.jsx)(be, {
			href: "/settings/ai",
			size: "xs",
			trailingIcon: Dt,
			className: "ml-auto shrink-0",
			"data-copy-interact": "",
			children: /* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": "catalog.aiLibrary.configure",
				children: H("catalog:aiLibrary.configure")
			})
		}) : null]
	}) : null;
	return /* @__PURE__ */ (0, W.jsx)(cg, {
		label: G("modelPicker"),
		title: l || G("modelPicker"),
		mark: o ? /* @__PURE__ */ (0, W.jsx)(b, { provider: nt(o.provider) }) : void 0,
		side: "end",
		disabled: i,
		children: u.length ? /* @__PURE__ */ (0, W.jsx)(yg, {
			connections: u,
			fallback: t,
			value: n,
			onChange: r,
			setup: f
		}) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
			/* @__PURE__ */ (0, W.jsx)(mg, {
				copyKey: "catalog.libraryAssistant.modelPicker",
				children: G("modelPicker")
			}),
			/* @__PURE__ */ (0, W.jsx)("div", {
				className: "px-2 py-1.5",
				children: /* @__PURE__ */ (0, W.jsx)(vg, {})
			}),
			f
		] })
	});
}
function vg() {
	return /* @__PURE__ */ (0, W.jsx)(de, { children: /* @__PURE__ */ (0, W.jsx)("span", {
		"data-copy-key": "settings.aiLibrary.taskConnectFirst",
		children: H("settings:aiLibrary.taskConnectFirst")
	}) });
}
function yg({ connections: e, fallback: t, value: n, onChange: r, setup: i }) {
	let [a, o] = (0, U.useState)(), [s, c] = (0, U.useState)(""), [l, m] = (0, U.useState)(!1), h = (0, U.useRef)(null), g = e.find((e) => e.id === (a ?? n?.provider ?? t?.provider)) ?? e[0], y = wt(e), x = y.find((e) => e.id === nt(g.id)), S = n ?? t, C = (e) => {
		o(e), c(""), m(!1);
	}, w = () => {
		m(!1), c(""), requestAnimationFrame(() => h.current?.focus());
	};
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsxs)(f, {
		"data-ai-model-choices": "",
		"data-searching": l || void 0,
		orientation: "vertical",
		selectedKey: x.id,
		onSelectionChange: (e) => {
			let t = y.find((t) => t.id === e)?.connections ?? [];
			C((t.find((e) => e.id === S?.provider) ?? t[0])?.id);
		},
		className: "flex min-w-0 items-stretch gap-2",
		children: [/* @__PURE__ */ (0, W.jsx)(p, {
			"aria-label": H("catalog:aiLibrary.provider"),
			"data-ai-model-rail": "",
			className: "flex max-h-72 w-11 shrink-0 flex-col items-center gap-1 overflow-y-auto rounded-2xl bg-composer-panel-rail-background p-1",
			children: y.map((e) => /* @__PURE__ */ (0, W.jsx)(d, {
				id: e.id,
				"data-ai-model-provider": "",
				"aria-label": e.label,
				className: "flex h-8 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-secondary outline-none transition-colors duration-150",
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					title: e.label,
					className: "flex size-full items-center justify-center",
					children: /* @__PURE__ */ (0, W.jsx)(b, {
						provider: e.id,
						className: "size-5"
					})
				})
			}, e.id))
		}), /* @__PURE__ */ (0, W.jsxs)(u, {
			id: x.id,
			className: "flex min-w-0 flex-1 flex-col gap-1.5 py-1 pe-1 outline-none",
			children: [
				/* @__PURE__ */ (0, W.jsx)("header", {
					"data-ai-model-header": "",
					className: "flex min-h-8 min-w-0 items-center justify-between gap-1.5 px-1",
					children: l ? /* @__PURE__ */ (0, W.jsxs)("div", {
						"data-ai-quick-model-field": "",
						className: "flex min-w-0 flex-1 items-center gap-1",
						onKeyDownCapture: (e) => {
							e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), w());
						},
						children: [/* @__PURE__ */ (0, W.jsx)(pe, {
							"aria-label": G("filterModels"),
							placeholder: G("filterModels"),
							size: "small",
							"data-input-appearance": "plain",
							autoFocus: !0,
							className: "min-w-0 flex-1",
							value: s,
							onChange: c
						}), /* @__PURE__ */ (0, W.jsx)(E, {
							type: "button",
							size: "xs",
							variant: "ghost",
							iconOnly: !0,
							leadingIcon: Wt,
							className: "shrink-0",
							"aria-label": G("closeModelSearch"),
							title: G("closeModelSearch"),
							onClick: w
						})]
					}) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)("span", {
						"data-copy-key": "catalog.libraryAssistant.modelListTitle",
						className: "truncate text-body-medium text-text-secondary",
						children: G("modelListTitle")
					}), /* @__PURE__ */ (0, W.jsxs)("div", {
						className: "flex min-w-0 items-center gap-1",
						children: [t && n ? /* @__PURE__ */ (0, W.jsx)(E, {
							type: "button",
							iconOnly: !0,
							leadingIcon: ge,
							size: "xs",
							variant: "ghost",
							"aria-label": G("useConfiguredModel"),
							title: G("useConfiguredModel"),
							onClick: () => {
								r(null), C(void 0);
							}
						}) : null, /* @__PURE__ */ (0, W.jsx)(E, {
							ref: h,
							type: "button",
							size: "xs",
							variant: "ghost",
							trailingIcon: Wt,
							"data-ai-quick-model-search": "",
							className: "shrink-0",
							"aria-expanded": !1,
							onClick: (e) => {
								e.altKey || m(!0);
							},
							children: /* @__PURE__ */ (0, W.jsx)("span", {
								"data-copy-key": "catalog.libraryAssistant.quickModelSearch",
								className: "text-body-medium",
								children: G("quickModelSearch")
							})
						})]
					})] })
				}),
				!l && x.connections.length > 1 ? /* @__PURE__ */ (0, W.jsx)(_, {
					"aria-label": H("settings:aiLibrary.connectionMethod"),
					value: g.id,
					onChange: C,
					orientation: "horizontal",
					className: "flex flex-wrap gap-1 px-1",
					children: x.connections.map((e) => /* @__PURE__ */ (0, W.jsx)(v, {
						value: e.id,
						"data-ai-model-method": "",
						className: "cursor-pointer rounded-full px-2 py-1 text-caption-1-medium text-text-secondary outline-none",
						children: et(e.id)
					}, e.id))
				}) : null,
				l ? /* @__PURE__ */ (0, W.jsx)(Cg, {
					connections: e,
					query: s,
					preferred: S?.provider ?? g.id,
					current: S,
					onSelect: (e, t) => {
						r(bg(e, t)), o(e.id), w();
					}
				}) : /* @__PURE__ */ (0, W.jsx)(Sg, {
					connection: g,
					current: S,
					onChange: r
				})
			]
		})]
	}), !l && i] });
}
var bg = (e, t) => ({
	provider: e.id,
	model: t.id,
	effort: t.default_efforts?.search ?? "default"
});
function xg(e, t = []) {
	let n = {
		id: e.model,
		label: e.model,
		efforts: e.efforts,
		default_efforts: e.default_efforts,
		effort_reported: e.effort_reported
	};
	return n.id && !t.some((e) => e.id === n.id) ? [n, ...t] : t;
}
function Sg({ connection: e, current: t, onChange: n }) {
	let r = en(e.id), i = tn(e);
	if (At(r.error)) return /* @__PURE__ */ (0, W.jsx)("div", {
		className: "px-2 py-1.5",
		children: /* @__PURE__ */ (0, W.jsx)(vg, {})
	});
	let a = xg(e, r.data?.models), o = pn(a, i), s = t?.provider === e.id ? a.find((e) => e.id === t.model) : void 0, c = s?.efforts ?? [], l = t && c.includes(t.effort) ? t.effort : s?.default_efforts?.search ?? "default";
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
		/* @__PURE__ */ (0, W.jsx)(_, {
			"aria-label": G("modelPicker"),
			value: t?.provider === e.id ? t.model : "",
			className: "flex max-h-60 flex-col gap-1 overflow-y-auto",
			onChange: (t) => {
				let r = a.find((e) => e.id === t);
				r && n(bg(e, r));
			},
			children: o.map((r) => {
				let i = tt(r.id, r.label), a = r.id === s?.id && c.length > 1;
				return /* @__PURE__ */ (0, W.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, W.jsx)(wg, {
						id: r.id,
						label: i,
						mark: /* @__PURE__ */ (0, W.jsx)(b, { provider: nt(e.id) }),
						reserveEnd: a
					}), a && t ? /* @__PURE__ */ (0, W.jsx)(Tg, {
						efforts: c,
						value: l,
						onChange: (e) => n({
							...t,
							effort: e
						})
					}) : null]
				}, r.id);
			})
		}),
		!r.isPending && !r.error && !o.length ? /* @__PURE__ */ (0, W.jsx)(de, { children: G(a.length ? "noVisibleModels" : "noModelsFound") }) : null,
		s && !It(i, s.id) ? /* @__PURE__ */ (0, W.jsx)(de, { children: G("currentModelHidden") }) : null,
		r.isPending ? /* @__PURE__ */ (0, W.jsx)("div", {
			className: "px-2 py-1.5",
			children: /* @__PURE__ */ (0, W.jsx)(Nr, {
				variant: "spin",
				showTimer: !1,
				label: H("settings:aiLibrary.modelsLoading")
			})
		}) : null,
		r.error ? /* @__PURE__ */ (0, W.jsx)(Ae, {
			tone: "error",
			action: /* @__PURE__ */ (0, W.jsx)(E, {
				type: "button",
				size: "small",
				variant: "secondary",
				disabled: r.isFetching,
				onClick: () => void r.refetch(),
				children: G("retryModels")
			}),
			children: xt(r.error)
		}) : null,
		s?.effort_reported === !1 ? /* @__PURE__ */ (0, W.jsx)(de, { children: H("settings:aiLibrary.effortUnreported") }) : null
	] });
}
function Cg({ connections: e, current: t, preferred: n, query: r, onSelect: i }) {
	let a = cn({ queries: e.map((e) => $e(e.id)) }), o = st();
	(0, U.useSyncExternalStore)(o.subscribe, o.version);
	let s = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		if (At(a[t].error)) return;
		let i = nt(e.id), c = i === "openai" ? "OpenAI" : e.label, l = xg(e, a[t].data?.models), u = Gt(e, o.value.aiModelVisibility);
		for (let t of pn(l, u)) {
			if (!Ft(t, r)) continue;
			let a = JSON.stringify([i, t.id]);
			s.has(a) && e.id !== n || s.set(a, {
				connection: e,
				model: t,
				vendor: c
			});
		}
	});
	let c = a.some((e) => e.isPending), l = a.some((e) => At(e.error)), u = a.filter((e) => e.isError && !At(e.error));
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
		/* @__PURE__ */ (0, W.jsx)(_, {
			"aria-label": G("modelListTitle"),
			value: t ? JSON.stringify([nt(t.provider), t.model]) : "",
			"data-ai-quick-model-results": "",
			className: "flex max-h-60 flex-col gap-1 overflow-y-auto",
			onChange: (e) => {
				let t = s.get(e);
				t && i(t.connection, t.model);
			},
			children: [...s].map(([e, { connection: t, model: n, vendor: r }]) => /* @__PURE__ */ (0, W.jsx)(wg, {
				id: e,
				label: tt(n.id, n.label),
				detail: r,
				mark: /* @__PURE__ */ (0, W.jsx)(b, { provider: nt(t.id) })
			}, e))
		}),
		c ? /* @__PURE__ */ (0, W.jsx)("div", {
			className: "px-2 py-1",
			children: /* @__PURE__ */ (0, W.jsx)(Nr, {
				variant: "spin",
				showTimer: !1,
				label: H("settings:aiLibrary.modelsLoading")
			})
		}) : null,
		!c && !u.length && !s.size ? l ? /* @__PURE__ */ (0, W.jsx)(vg, {}) : /* @__PURE__ */ (0, W.jsx)(de, { children: G("noModelsFound") }) : null,
		u.length ? /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "flex items-center justify-between gap-2 px-2",
			children: [/* @__PURE__ */ (0, W.jsx)(de, { children: G("someModelListsUnavailable") }), /* @__PURE__ */ (0, W.jsx)(E, {
				type: "button",
				size: "xs",
				variant: "secondary",
				onClick: () => u.forEach((e) => void e.refetch()),
				children: G("retryModels")
			})]
		}) : null
	] });
}
function wg({ id: e, label: t, mark: n, reserveEnd: r, detail: i }) {
	return /* @__PURE__ */ (0, W.jsx)(v, {
		value: e,
		"aria-label": i ? t + " · " + i : t,
		"data-ai-search-menu-row": "",
		"data-ai-model-row": n ? "" : void 0,
		className: V(sg, n && "min-h-9"),
		children: ({ isSelected: e }) => /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
			n ? /* @__PURE__ */ (0, W.jsx)("span", {
				className: "flex shrink-0 text-foreground-icon-secondary",
				children: n
			}) : null,
			/* @__PURE__ */ (0, W.jsxs)("span", {
				className: V("flex min-w-0 flex-1 items-center gap-1.5 text-body-medium", r && "me-22"),
				children: [/* @__PURE__ */ (0, W.jsx)("span", {
					className: n ? "truncate" : "wrap-anywhere",
					title: n ? t : void 0,
					children: t
				}), i ? /* @__PURE__ */ (0, W.jsx)("span", {
					className: "max-w-1/3 shrink-0 truncate text-body-regular text-text-tertiary",
					children: i
				}) : null]
			}),
			/* @__PURE__ */ (0, W.jsx)(Ie, { selected: e })
		] })
	});
}
function Tg({ efforts: e, value: t, onChange: n }) {
	let [r, i] = (0, U.useState)(!1), a = (0, U.useRef)(null), s = H("settings:aiLibrary.effort");
	return /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(E, {
		ref: a,
		type: "button",
		size: "xs",
		variant: "ghost",
		trailingIcon: L,
		"data-ai-model-effort-trigger": "",
		className: "absolute top-1/2 end-7 max-w-22 -translate-y-1/2",
		"aria-haspopup": "dialog",
		"aria-expanded": r,
		"aria-label": s,
		title: s,
		onClick: () => i(!r),
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			className: "truncate",
			children: gg(t)
		})
	}), /* @__PURE__ */ (0, W.jsx)(o, {
		triggerRef: a,
		isOpen: r,
		onOpenChange: i,
		placement: "bottom start",
		offset: 8,
		"data-ai-model-effort-menu": "",
		className: Ee,
		children: /* @__PURE__ */ (0, W.jsx)("div", {
			onKeyDownCapture: (e) => {
				e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), i(!1), requestAnimationFrame(() => a.current?.focus({ preventScroll: !0 })));
			},
			children: /* @__PURE__ */ (0, W.jsx)(g, {
				"aria-label": s,
				className: "outline-none",
				children: /* @__PURE__ */ (0, W.jsx)(Eg, {
					efforts: e,
					value: t,
					onChange: n
				})
			})
		})
	})] });
}
function Eg({ efforts: e, value: n, onChange: r }) {
	let i = H("settings:aiLibrary.effort"), a = Math.max(0, e.indexOf(n)), o = a === e.length - 1, u = (t) => `${t / (e.length - 1) * 100}%`;
	return /* @__PURE__ */ (0, W.jsxs)(l, {
		"data-ai-search-effort": "",
		value: a,
		minValue: 0,
		maxValue: e.length - 1,
		onChange: (t) => r(e[t]),
		children: [
			/* @__PURE__ */ (0, W.jsxs)(t, {
				className: "text-body-medium text-text-primary",
				children: [
					/* @__PURE__ */ (0, W.jsx)("span", {
						"data-copy-key": "settings.aiLibrary.effort",
						className: "text-text-secondary",
						children: i
					}),
					" ",
					gg(n)
				]
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "flex justify-between text-caption-1-regular text-text-secondary",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "catalog.libraryAssistant.effortFaster",
					children: G("effortFaster")
				}), /* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "catalog.libraryAssistant.effortDeeper",
					children: G("effortDeeper")
				})]
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				"data-ai-search-effort-surface": "",
				children: [o ? /* @__PURE__ */ (0, W.jsx)(oe, { variant: "model" }) : null, /* @__PURE__ */ (0, W.jsxs)(s, {
					"data-ai-search-effort-track": "",
					children: [o ? null : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)("span", {
						"data-ai-search-effort-fill": "",
						style: { "--effort-fill-position": u(a) },
						"aria-hidden": !0
					}), /* @__PURE__ */ (0, W.jsx)("span", {
						"data-ai-search-effort-stops": "",
						"aria-hidden": !0,
						children: e.map((e, t) => /* @__PURE__ */ (0, W.jsx)("i", {
							"data-filled": t < a || void 0,
							style: { "--effort-stop-position": u(t) }
						}, e))
					})] }), /* @__PURE__ */ (0, W.jsx)(c, {
						"aria-label": i,
						"data-ai-search-effort-thumb": ""
					})]
				})]
			})
		]
	});
}
// src/react/search/library-assistant.tsx
var Dg = "peach.ai-assistant.demos-hidden", Og = "peach.ai-search.presets.v1", kg = "peach.ai-search.recent.v1", Ag = 15e5, jg = {
	requests: 1,
	measured: 1,
	input_tokens: 672,
	output_tokens: 94
};
function Mg(e = !1) {
	try {
		let t = JSON.parse(localStorage.getItem(e ? kg : Og) || "[]"), n = ["zh-CN", "en"].map((e) => H("catalog:libraryAssistant.conditions", { lng: e }));
		return Array.isArray(t) ? t.filter((t) => typeof t?.name == "string" && eg.includes(t.scope) && t.filters && typeof t.filters == "object" && (!e || typeof t.id == "string" && (!n.includes(t.name) || Array.isArray(t.messages)))).slice(0, e ? 50 : 12) : [];
	} catch {
		return [];
	}
}
var Ng = () => sessionStorage.getItem("peach.library") || "", Pg = (e, t, n) => ({
	id: globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
	text: e,
	scope: t,
	library: n
});
function Fg(e, t, n) {
	let r = new URLSearchParams();
	if (e !== "external") {
		for (let e of ng) {
			let n = t[e];
			if (e === "outside" || e === "releaseFrom" || e === "releaseTo" || typeof n != "string" || !n.trim()) continue;
			let i = O.some((t) => t === e) && og(n).length > 1;
			r.set(i ? e + "_any" : e, n.trim());
		}
		let e = {
			min: t.releaseFrom || void 0,
			max: t.releaseTo || void 0
		};
		fn("date", e) && r.set("column_filters", mn({}, "release", { range: e })), r.size && r.set("library", n);
	}
	return {
		params: r,
		outside: e !== "library" && typeof t.outside == "string" ? t.outside.trim() : ""
	};
}
function Ig(e, t) {
	let { params: n, outside: r } = Fg(e.scope, t, e.library ?? ""), i = [];
	return n.size && (n.set("limit", "20"), n.set("count", "0"), i.push({
		key: "library",
		urls: ["/api/items?" + n]
	})), r && i.push({
		key: "external",
		urls: og(r).map((e) => "/api/ai-library/external-search?" + new URLSearchParams({ q: e }))
	}), i;
}
async function Lg(e, t) {
	if (e.length === 1) return at(e[0], t);
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let { items: e } = await at(r, t);
		for (let t of e) {
			let e = t.code?.trim().toUpperCase() || `${t.id ?? t.title ?? t.name}`;
			n.has(e) || n.set(e, t);
		}
	}
	return { items: [...n.values()] };
}
function Rg(e, t, n, r) {
	if (!e) return [];
	let i = [];
	if (e.automatic && i.push({
		key: e.fixedTask ? "fixedTask" : "interpret",
		state: t ? "done" : r === "busy" ? "running" : r === "stopped" ? "stopped" : r === "error" ? "failed" : "waiting"
	}), !t) return i;
	let { params: a, outside: o } = Fg(e.scope, t, e.library ?? "");
	for (let e of ["library", "external"]) {
		let t = n[e];
		(t || (e === "library" ? a.size : o)) && i.push({
			key: e,
			state: t ? t.error ? "failed" : "done" : r === "busy" ? "running" : r === "stopped" ? "stopped" : "waiting"
		});
	}
	return i;
}
function zg() {
	let [e, t] = (0, U.useState)(() => new URLSearchParams(location.search).get("ask")?.slice(0, 500) || ""), [n, r] = (0, U.useState)("library"), [i, a] = (0, U.useState)("library"), o = (0, U.useId)(), [s, c] = (0, U.useState)(!1), [l, u] = (0, U.useState)(Ng), d = (0, U.useSyncExternalStore)(zt, Ut), f = d && !d.some((e) => e.id === l) ? "" : l, [p, m] = (0, U.useState)({}), [h, g] = (0, U.useState)(!1), [_, v] = (0, U.useState)(null), [y, b] = (0, U.useState)([]), [x, T] = (0, U.useState)(Oh), [O, ee] = (0, U.useState)(null), [te, A] = (0, U.useState)(null), [j, ne] = (0, U.useState)(() => {
		try {
			return localStorage.getItem(Dg) !== "1";
		} catch {
			return !0;
		}
	}), [re, M] = (0, U.useState)(""), ae = an(), N = ae.data?.tasks.find((e) => e.id === re), [oe, ce] = (0, U.useState)(null), [le, ue] = (0, U.useState)(!0), fe = Rh(oe !== null && le), P = te !== null, F = hi(te), [I, pe] = (0, U.useState)(null), [me, he] = (0, U.useState)(null), [ge, _e] = (0, U.useState)({}), [ve, ye] = (0, U.useState)(), [be, Se] = (0, U.useState)(!1), [Ce, we] = (0, U.useState)(() => Mg()), [Te, Ee] = (0, U.useState)(() => Mg(!0)), De = st();
	(0, U.useSyncExternalStore)(De.subscribe, De.version);
	let L = jn(De.value.assistantProfile), Oe = (e) => {
		De.value.assistantProfile = {
			...jn(De.value.assistantProfile),
			...e
		}, De.save() || Qt.error(G("profile.saveFailed"), { toasterId: "receipts" });
	}, ke = De.value.searchHistoryLimit, R = rn(), z = !!R.busy, B = ph(z || P), [Me, Ne] = (0, U.useState)({}), Pe = ln({
		queryKey: S,
		queryFn: ({ signal: e }) => at(C, e)
	}), Fe = Pe.error, Ie = Fe ? void 0 : Pe.data, Le = Ie?.settings_editable !== !1, Be = Ie?.task_profiles?.search, Ve = Ie?.providers ?? [], He = Ve.filter((e) => e.configured), Ue = Be?.provider ? He.find((e) => e.id === Be.provider) : Ht(He), We = Ue && {
		provider: Ue.id,
		model: Be?.model || Ue.model,
		effort: Be?.effort ?? Ue.default_efforts?.search ?? "default"
	}, Ge = O && He.some((e) => e.id === O.provider) ? O : null, Ke = Fe instanceof w && (Fe.status === 403 || Fe.status === 401), qe = Fe ? /* @__PURE__ */ (0, W.jsx)(Ae, {
		tone: Ke ? "warning" : "error",
		className: "w-full max-w-xl text-left",
		action: Ke ? void 0 : /* @__PURE__ */ (0, W.jsx)(E, {
			type: "button",
			size: "small",
			variant: "secondary",
			disabled: Pe.isFetching,
			onClick: () => void Pe.refetch(),
			children: H("catalog:shared.retryNow")
		}),
		children: xt(Fe)
	}) : !Pe.isPending && !He.length && !Le ? /* @__PURE__ */ (0, W.jsx)(Ae, {
		tone: "info",
		className: "w-full max-w-xl text-left",
		children: /* @__PURE__ */ (0, W.jsx)("span", {
			"data-copy-key": "settings.aiLibrary.editOnHost",
			children: H("settings:aiLibrary.editOnHost")
		})
	}) : null, Xe = !!(Ge || We), Ze = He.find((e) => e.id === (Ge ?? We)?.provider), Qe = Object.fromEntries(Object.entries(p).filter(([, e]) => e?.trim())), $e = Fg(n, Qe, f), et = (e) => !!(e.releaseFrom && e.releaseTo && e.releaseFrom > e.releaseTo), tt = !B.file && !e.trim() && !!($e.params.size || $e.outside), nt = N?.provider ? He.find((e) => e.id === N.provider) : Ht(He), rt = B.file?.kind === "video", it = rt && (uh(N ? nt : Ze) ? !N && !e.trim() ? "videoQuestion" : "" : "videoConnection"), ct = !B.reading && !it && (N ? !!nt : B.file ? Xe : (n === "external" || !et(Qe)) && (tt || !Pe.isPending && !!e.trim())), ut = z && !!I?.automatic && me === null, dt = y.find((e) => e.turn.id === I?.id), pt = dt?.answer, mt = Object.keys(ge).join(","), ht = y.filter((e) => e.turn.id !== I?.id), gt = {
		...I?.scope === n ? me : {},
		...p
	}, V = Fg(n, gt, f), _t = !!(V.params.size || V.outside) && (n === "external" || !et(gt)), vt = (e) => {
		let t = [...e], n = JSON.stringify(t);
		for (; n.length > Ag && t.length > 1;) t.pop(), n = JSON.stringify(t);
		try {
			localStorage.setItem(kg, n);
		} catch {}
		Ee(t);
	}, yt = (e, t) => {
		if (!e.turn.text && !e.turn.hasAttachment) return;
		let n = _ ?? e.turn.id, r = Object.fromEntries(Object.entries(e.results).map(([e, t]) => [e, Kn(t)])), i = [...y, {
			...e,
			results: r
		}].slice(-12);
		if (v(n), b(i), !ke) return;
		let a = Te.find((e) => e.id === n)?.name ?? (e.turn.text || G("attachment.sent"));
		vt([{
			id: n,
			name: a,
			scope: e.turn.scope,
			filters: e.filters ?? {},
			messages: i,
			usage: t
		}, ...Te.filter((e) => e.id !== n)].slice(0, ke));
	}, bt = () => {
		a("library"), c(!1), B.clear(), Ne({}), ce(null), M(""), A(null), pe(null), t(""), r("library"), m({}), ee(null), u(Ng()), T(Oh), Se(!1), ye(void 0), he(null), _e({}), v(null), b([]), g(!1), R.setError("");
	}, St = (e) => {
		e !== n && r(e);
	}, Ct = (e, t) => {
		c(!1), pe(e), he(null), _e({}), Se(!1), ye(void 0);
		let n = x, r = (e) => {
			n = e, T(e), _ && ke && vt(Te.map((t) => t.id === _ ? {
				...t,
				usage: e
			} : t));
		};
		R.run("search", async (i) => {
			e.automatic && r({
				...x,
				requests: x.requests + 1
			});
			let a = await t(i, (e) => {
				e && !i.aborted && ("requests" in e ? r({
					requests: x.requests + e.requests,
					measured: x.measured + e.measured,
					input_tokens: x.input_tokens + e.input_tokens,
					output_tokens: x.output_tokens + e.output_tokens
				}) : r({
					...n,
					measured: n.measured + 1,
					input_tokens: n.input_tokens + e.input_tokens,
					output_tokens: n.output_tokens + e.output_tokens
				}));
			});
			i.throwIfAborted();
			let { filters: o, work: s, answer: c, help: l } = a;
			return l ? {
				turn: {
					...e,
					automatic: void 0,
					help: !0
				},
				filters: null,
				results: {},
				helpResult: l
			} : (he(o), c === void 0 ? s ? {
				turn: e,
				filters: o,
				results: {},
				work: s
			} : {
				turn: e,
				filters: o,
				results: Object.fromEntries(await Promise.all(Ig(e, o).map(async ({ key: e, urls: t }) => {
					let n = await Lg(t, i).catch((e) => ({
						items: [],
						error: xt(e)
					}));
					return i.aborted || _e((t) => ({
						...t,
						[e]: n
					})), [e, n];
				})))
			} : {
				turn: e,
				filters: o,
				results: {},
				answer: c
			});
		}, (t) => {
			pe(t.turn), _e(t.results), ye(t.work), yt(t, n), L.notify && e.automatic && !Object.values(t.results).some((e) => e.error) && Qt.success(G("profile.replyReady"), { toasterId: "receipts" });
		}, (e) => {
			R.setError(xt(e));
		});
	}, wt = (e) => {
		let t = I && me && Ig(I, me).find((t) => t.key === e);
		if (!I || !t || z) return;
		let n = (t) => {
			_e((n) => ({
				...n,
				[e]: t
			}));
			let n = y.map((n) => n.turn.id === I.id ? {
				...n,
				results: {
					...n.results,
					[e]: Kn(t)
				}
			} : n);
			b(n), _ && ke && vt(Te.map((e) => e.id === _ ? {
				...e,
				messages: n
			} : e));
		};
		R.run("result:" + e, (e) => Lg(t.urls, e), n, (e) => n({
			items: [],
			error: xt(e)
		}));
	}, Tt = rt && (uh(Ze) ? e.trim() ? "" : "videoQuestion" : "videoConnection"), Et = (r = e, i, a = !1) => {
		let o = r.trim(), s = a ? null : B.file;
		if (z || B.reading || !s && !o || s && (Tt || !Xe)) return;
		let l = {
			...Pg(o, n, f),
			help: !0,
			hasAttachment: !!s
		}, u = {
			turn: l,
			filters: null,
			results: {}
		}, d = [...y].reverse().find((e) => e.turn.help);
		s && (Ne((e) => Object.fromEntries([...Object.entries(e), [l.id, ch(s)]].slice(-12))), B.clear()), a || t(""), c(!1), pe(l), he(null), _e({}), Se(!1), ye(void 0), R.run("help", (e) => ot("/api/ai-library/help-search", {
			query: o,
			summarize: Xe,
			topic: i,
			public_topic_only: !0,
			...!i && (Xe || a) && d?.helpResult?.answer && { previous_help: {
				question: d.turn.text,
				...Xe && { answer: d.helpResult.answer }
			} },
			prompt_language: Mn(L),
			...Ge && { connection: Ge },
			...lh(s)
		}, "POST", e), (e) => {
			let t = e.usage ?? Oh, n = {
				requests: x.requests + t.requests,
				measured: x.measured + t.measured,
				input_tokens: x.input_tokens + t.input_tokens,
				output_tokens: x.output_tokens + t.output_tokens
			};
			T(n), yt({
				...u,
				helpResult: e
			}, n), L.notify && Qt.success(G("profile.replyReady"), { toasterId: "receipts" });
		}, (e) => yt({
			...u,
			helpError: xt(e)
		}, x));
	}, Ot = () => {
		let r = e.trim();
		if (z || !ct) return;
		let i = B.file, a = n, o = Pg(r || (!i && N ? N.name : ""), a, f);
		i && (o.hasAttachment = !0, Ne((e) => Object.fromEntries([...Object.entries(e), [o.id, ch(i)]].slice(-12))), B.clear()), N ? (t(""), Ct({
			...o,
			automatic: !0,
			fixedTask: N.name
		}, async (e, t) => {
			let n = await ot(k + "/run", {
				id: N.id,
				text: r,
				prompt_language: Mn(L),
				...lh(i)
			}, "POST", e).catch((e) => {
				throw e instanceof w && t(e.body?.usage), e;
			});
			return t(n.usage), {
				filters: {},
				answer: n.answer
			};
		})) : tt ? Ct(Pg("", n, f), () => ({ filters: Qe })) : (t(""), Ke && !Xe && n === "library" ? Ct(o, () => ({ filters: {
			...Qe,
			q: r
		} })) : Ct({
			...o,
			automatic: Xe
		}, async (e, t) => {
			let o = [...y].reverse().find((e) => !e.work && !e.stopped && e.filters && Object.keys(e.filters).length && (e.turn.library ?? "") === f)?.filters, s = y.at(-1), c = await ot("/api/ai-library/search-plan", {
				assistant: !0,
				use_model: Xe,
				prompt_language: Mn(L),
				query: r,
				scope: a,
				...Ge && { connection: Ge },
				...lh(i),
				...o && { previous_filters: o },
				...s?.helpResult?.answer && { previous_help: {
					question: s.turn.text,
					answer: s.helpResult.answer
				} }
			}, "POST", e).catch((e) => {
				throw e instanceof w && t(e.body?.usage), e;
			});
			return t(c.usage), c.help || c.answer !== void 0 || c.work ? c : { filters: n === "external" ? c.filters : {
				...c.filters,
				...Qe
			} };
		}));
	}, kt = () => {
		!z && _t && (g(!1), Ct(Pg("", n, f), () => ({ filters: gt })));
	}, At = () => {
		P ? F.stop() : I && z && (R.cancel(), R.busy.startsWith("result:") || (Se(!0), yt({
			turn: I,
			filters: me,
			results: ge,
			stopped: !0
		}, x)));
	}, jt = (e) => {
		B.clear(), e.id !== _ && Ne({}), M(""), ce(null), A(null);
		let n = Array.isArray(e.messages) ? e.messages : [{
			turn: {
				id: e.id,
				text: e.name,
				scope: e.scope
			},
			filters: e.filters,
			results: {}
		}], i = n.at(-1);
		i && (v(e.id), b(n), pe(i.turn), c(!1), r(i.turn.scope), m({}), he(i.filters), t(""), _e(i.results), u(i.turn.library ?? Ng()), ye(i.work), Se(!!i.stopped), T(e.usage ?? {
			...Oh,
			requests: n.filter((e) => e.turn.automatic).length
		}), g(!1), R.setError(""));
	}, Mt = (e) => {
		try {
			localStorage.setItem(Og, JSON.stringify(e));
		} catch (e) {
			let t = e instanceof DOMException && e.name === "QuotaExceededError" ? "presetStorageFull" : "presetStorageUnavailable";
			R.setError(G(t));
			return;
		}
		we(e);
	}, Nt = Ce.some((e) => e.scope === n && JSON.stringify(e.filters) === JSON.stringify(gt)), Pt = (e, t) => m((n) => ({
		...n,
		[e]: t
	})), Ft = () => m(Object.fromEntries(ng.map((e) => [e, ""]))), It = (e) => {
		F.restart(), A(e);
	}, Lt = (e, t) => {
		t && fe.restart(), ue(t), ce(e);
	}, Rt = j ? "hideDemoCases" : "showDemoCases", Bt = () => {
		let e = !j;
		ne(e);
		try {
			localStorage.setItem(Dg, e ? "0" : "1");
		} catch {}
	}, Vt = /* @__PURE__ */ (0, W.jsx)(_g, {
		providers: Ve,
		fallback: We,
		value: Ge,
		onChange: ee,
		canConfigure: Le,
		disabled: z || P || Pe.isPending || !!Fe || !Le && !He.length
	}), Wt = P ? void 0 : N, Gt = Xe ? n === "library" ? "share" : "shareExternal" : "help.share", Kt = /* @__PURE__ */ (0, W.jsx)(rr, {
		fixedTask: Wt?.name,
		query: P ? "" : e,
		setQuery: t,
		busy: z,
		submit: Ot,
		stop: At,
		demo: P,
		loading: P ? !F.stopped && F.phase !== "done" : R.busy === "help" || R.busy === "search",
		canSubmit: ct,
		attachment: P ? void 0 : B,
		conditions: /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [Wt ? /* @__PURE__ */ (0, W.jsx)(E, {
			type: "button",
			size: "xs",
			variant: "secondary",
			trailingIcon: je,
			"data-ai-button": "round",
			className: "min-w-0 max-w-2/5 [&>span]:min-w-0",
			"aria-label": G("clearFixedTask"),
			title: Wt.name,
			disabled: z,
			onClick: () => M(""),
			children: /* @__PURE__ */ (0, W.jsx)("span", {
				className: "block truncate",
				children: Wt.name
			})
		}) : /* @__PURE__ */ (0, W.jsx)(pg, {
			scope: P ? "both" : n,
			filters: P ? {} : gt,
			disabled: z || P,
			chooseAttachment: P ? void 0 : B.choose,
			open: h,
			setOpen: g,
			onScope: St,
			onChange: Pt,
			clear: Ft,
			actions: /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
				n !== "external" && et(gt) ? /* @__PURE__ */ (0, W.jsx)(se, { children: G("invalidPeriod") }) : null,
				/* @__PURE__ */ (0, W.jsxs)("div", {
					className: "flex flex-wrap gap-1",
					children: [
						/* @__PURE__ */ (0, W.jsx)(E, {
							size: "small",
							disabled: !_t,
							onClick: kt,
							children: G("execute")
						}),
						/* @__PURE__ */ (0, W.jsx)(E, {
							size: "small",
							variant: "ghost",
							disabled: Nt || !_t,
							onClick: () => Mt([{
								name: e.trim() || gt.q || gt.outside || G("scopes." + n),
								scope: n,
								filters: gt
							}, ...Ce].slice(0, 12)),
							children: G(Nt ? "saved" : "save")
						}),
						V.params.size ? /* @__PURE__ */ (0, W.jsx)(D, {
							href: "/?" + new URLSearchParams({
								...Object.fromEntries(V.params),
								loc: "",
								thumb: "0",
								exclude_vertical: "0"
							}),
							size: "small",
							variant: "ghost",
							children: G("openLibrary")
						}) : null
					]
				}),
				Ce.length ? /* @__PURE__ */ (0, W.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [/* @__PURE__ */ (0, W.jsx)("p", {
						className: "text-caption-1-medium text-text-secondary",
						"data-copy-key": "catalog.libraryAssistant.presets",
						children: G("presets")
					}), Ce.map((e, t) => /* @__PURE__ */ (0, W.jsxs)("div", {
						className: "flex min-w-0 items-center gap-1",
						children: [/* @__PURE__ */ (0, W.jsx)(E, {
							size: "small",
							variant: "ghost",
							className: "min-w-0 flex-1 justify-start",
							onClick: () => {
								r(e.scope), m({
									...Object.fromEntries(ng.map((e) => [e, ""])),
									...e.filters
								});
							},
							children: /* @__PURE__ */ (0, W.jsx)("span", {
								className: "truncate",
								children: e.name
							})
						}), /* @__PURE__ */ (0, W.jsx)(E, {
							size: "xs",
							variant: "ghost",
							iconOnly: !0,
							leadingIcon: xe,
							"aria-label": G("removeEntry") + " " + e.name,
							onClick: () => Mt(Ce.filter((e, n) => n !== t))
						})]
					}, t))]
				}) : null
			] })
		}), Wt ? /* @__PURE__ */ (0, W.jsx)(fg, {
			disabled: z,
			choose: B.choose
		}) : null] }),
		model: Wt ? null : Vt,
		status: P ? /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(kh, {}), /* @__PURE__ */ (0, W.jsxs)("div", {
			className: "ml-auto flex flex-wrap items-center gap-1",
			children: [
				F.phase === "done" || F.stopped ? /* @__PURE__ */ (0, W.jsx)(Ah, { onReplay: F.restart }) : null,
				/* @__PURE__ */ (0, W.jsx)(E, {
					type: "button",
					size: "xs",
					variant: "ghost",
					leadingIcon: lt,
					"data-ai-button": "footer",
					onClick: () => A(null),
					children: /* @__PURE__ */ (0, W.jsx)("span", {
						"data-copy-key": "catalog.libraryAssistant.exitDemo",
						children: G("exitDemo")
					})
				}),
				/* @__PURE__ */ (0, W.jsx)(Mh, {
					usage: F.phase === "interpret" ? {
						...Oh,
						requests: 1
					} : jg,
					demo: !0,
					pending: F.phase === "interpret" && !F.stopped
				})
			]
		})] }) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
			B.status,
			Wt ? null : /* @__PURE__ */ (0, W.jsx)(jh, {
				libraries: d,
				library: f,
				change: u,
				disabled: z || n === "external"
			}),
			/* @__PURE__ */ (0, W.jsxs)("div", {
				className: "ml-auto flex flex-wrap items-center gap-1",
				children: [/* @__PURE__ */ (0, W.jsx)(Kh, {
					choose: (e) => {
						M(""), Lt(e, !1);
					},
					disabled: z,
					fixedTasks: ae.data?.tasks,
					selected: N?.id,
					chooseFixed: (e) => {
						M(e), g(!1), R.setError("");
					}
				}), /* @__PURE__ */ (0, W.jsx)(Mh, {
					usage: x,
					pending: R.busy === "help" || ut,
					provider: Wt ? nt?.id : (Ge ?? We)?.provider
				})]
			}),
			qe ? /* @__PURE__ */ (0, W.jsx)("div", {
				className: "basis-full px-1.5",
				children: qe
			}) : null,
			!Fe && ae.error ? /* @__PURE__ */ (0, W.jsx)(Ae, {
				tone: "error",
				className: "basis-full",
				title: /* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "catalog.libraryAssistant.fixedTasksLoadFailed",
					children: G("fixedTasksLoadFailed")
				}),
				action: /* @__PURE__ */ (0, W.jsx)(E, {
					type: "button",
					size: "small",
					variant: "secondary",
					disabled: ae.isFetching,
					onClick: () => void ae.refetch(),
					children: H("catalog:shared.retryNow")
				}),
				children: xt(ae.error)
			}) : null,
			B.file ? /* @__PURE__ */ (0, W.jsx)("p", {
				className: "basis-full px-1.5 text-caption-1-regular text-text-secondary",
				"data-copy-key": "catalog.libraryAssistant.attachment." + (it || ((N ? nt : Xe) ? "share" : "needsModel")),
				children: G("attachment." + (it || ((N ? nt : Xe) ? "share" : "needsModel")))
			}) : N && !nt && !Fe ? /* @__PURE__ */ (0, W.jsx)("p", {
				className: "basis-full px-1.5 text-caption-1-regular text-text-secondary",
				children: H("settings:aiLibrary.taskConnectionMissing")
			}) : !N && !Pe.isPending ? /* @__PURE__ */ (0, W.jsx)("p", {
				className: "basis-full px-1.5 text-caption-1-regular text-text-secondary",
				"data-copy-key": "catalog.libraryAssistant." + Gt,
				children: G(Gt)
			}) : null
		] })
	}), qt = (e) => /* @__PURE__ */ (0, W.jsx)(Hg, {
		recent: Te.slice(0, ke),
		historyEnabled: ke > 0,
		active: _ ?? void 0,
		busy: z,
		create: () => {
			bt(), e?.();
		},
		openRecent: (t) => {
			jt(t), e?.();
		},
		removeRecent: (e) => {
			vt(Te.filter((t) => t.id !== e.id)), _ === e.id && bt();
		}
	}), Jt = Rg(I, me, ge, be ? "stopped" : R.error ? "error" : z ? "busy" : "settled"), Yt = F.phase === "done" ? F.results.external ? "external" : "library" : "", Xt = le ? /* @__PURE__ */ (0, W.jsxs)(ir, { children: [/* @__PURE__ */ (0, W.jsx)(kh, {}), fe.phase === "complete" ? /* @__PURE__ */ (0, W.jsx)(Ah, { onReplay: fe.restart }) : null] }) : null, Zt = !!I && !s, $t = oe || P ? () => {
		ce(null), A(null);
	} : Zt ? () => {
		g(!1), c(!0);
	} : void 0;
	return /* @__PURE__ */ (0, W.jsx)(nr, {
		active: Zt || !!oe || P,
		edgeAligned: !oe,
		focusKey: oe ? oe + "-" + fe.run : P ? "demo-" + F.run : Zt ? I?.id ?? "" : "",
		resultKey: oe ? "" : P ? Yt : !Zt || I?.help || z && me !== null && !I?.fixedTask ? "" : pt ? "fixed-answer" : mt,
		compose: oe ? Xt : Kt,
		history: qt,
		headerAction: /* @__PURE__ */ (0, W.jsx)(vh, {
			profile: L,
			update: Oe,
			canConfigure: !!Ie?.settings_editable,
			disabled: z
		}),
		onBack: $t,
		backDisabled: z,
		children: oe ? /* @__PURE__ */ (0, W.jsx)(qh, {
			task: oe,
			library: f,
			profile: L,
			children: le ? /* @__PURE__ */ (0, W.jsx)(zh, {
				task: oe,
				phase: fe.phase,
				run: fe.run,
				profile: L
			}) : null
		}, oe) : te ? /* @__PURE__ */ (0, W.jsx)(gi, {
			id: te,
			simulation: F,
			profile: L
		}, F.run) : Zt ? /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
			ht.map((e) => /* @__PURE__ */ (0, W.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, W.jsx)(Bg, {
						turn: e.turn,
						file: Me[e.turn.id]
					}),
					e.turn.help ? /* @__PURE__ */ (0, W.jsx)(Xm, {
						result: e.helpResult,
						error: e.helpError,
						stopped: e.stopped,
						profile: L
					}) : null,
					/* @__PURE__ */ (0, W.jsx)(di, { steps: Rg(e.turn, e.filters, e.results, e.stopped ? "stopped" : "settled") }),
					e.answer ? /* @__PURE__ */ (0, W.jsx)(Vg, {
						answer: e.answer,
						profile: L
					}) : null,
					e.work ? /* @__PURE__ */ (0, W.jsx)(ie, {
						summary: /* @__PURE__ */ (0, W.jsx)("span", {
							"data-copy-key": "catalog.libraryAssistant.workTask." + e.work.kind,
							children: G("workTask." + e.work.kind)
						}),
						children: /* @__PURE__ */ (0, W.jsx)(Yh, {
							plan: e.work,
							library: e.turn.library ?? "",
							profile: L
						})
					}) : null,
					Object.keys(e.results).length ? /* @__PURE__ */ (0, W.jsx)(ci, {
						profile: L,
						children: Object.entries(e.results).map(([e, t]) => /* @__PURE__ */ (0, W.jsx)(Qn, {
							source: e,
							result: t,
							historical: !0
						}, e))
					}) : null
				]
			}, e.turn.id)),
			I ? /* @__PURE__ */ (0, W.jsxs)("div", {
				"data-ai-search-current": "",
				className: "flex min-w-0 flex-col gap-4",
				children: [
					I.text || I.hasAttachment ? /* @__PURE__ */ (0, W.jsx)(Bg, {
						turn: I,
						file: Me[I.id]
					}) : null,
					I.help ? /* @__PURE__ */ (0, W.jsx)(Xm, {
						result: dt?.helpResult,
						error: dt?.helpError,
						pending: R.busy === "help",
						stopped: be,
						profile: L,
						optionsDisabled: z || B.reading,
						chooseSuggestion: (e) => Et(e, void 0, !0)
					}) : null,
					/* @__PURE__ */ (0, W.jsx)(di, { steps: Jt }, I.id),
					pt ? /* @__PURE__ */ (0, W.jsx)(Vg, {
						answer: pt,
						profile: L
					}) : null,
					ve ? /* @__PURE__ */ (0, W.jsx)(Yh, {
						plan: ve,
						library: I.library ?? "",
						profile: L
					}, I.id) : null
				]
			}) : null,
			R.error ? /* @__PURE__ */ (0, W.jsx)("div", {
				className: ft({
					variant: "outlined",
					padding: "none",
					className: "p-3"
				}),
				children: /* @__PURE__ */ (0, W.jsx)(se, { children: R.error })
			}) : null,
			be && !I?.help ? /* @__PURE__ */ (0, W.jsx)(de, {
				role: "status",
				children: /* @__PURE__ */ (0, W.jsx)("span", {
					"data-copy-key": "catalog.libraryAssistant.stopped",
					children: G("stopped")
				})
			}) : null,
			mt ? /* @__PURE__ */ (0, W.jsx)(ci, {
				profile: L,
				children: /* @__PURE__ */ (0, W.jsxs)("div", {
					"data-ai-search-results": "",
					className: "flex min-w-0 flex-col gap-4",
					children: [ge.library ? /* @__PURE__ */ (0, W.jsx)(Qn, {
						result: ge.library,
						source: "library",
						retry: I && me ? () => wt("library") : void 0,
						retrying: R.busy === "result:library"
					}) : null, ge.external ? /* @__PURE__ */ (0, W.jsx)(Qn, {
						result: ge.external,
						source: "external",
						retry: I && me ? () => wt("external") : void 0,
						retrying: R.busy === "result:external"
					}) : null]
				})
			}) : null
		] }) : /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [/* @__PURE__ */ (0, W.jsx)(ar, {
			profile: L,
			demoCases: /* @__PURE__ */ (0, W.jsxs)(W.Fragment, { children: [
				/* @__PURE__ */ (0, W.jsx)(E, {
					type: "button",
					size: "xs",
					variant: "ghost",
					leadingIcon: j ? Ye : Je,
					"aria-expanded": j,
					"aria-controls": o,
					"data-copy-interact": "",
					onClick: (e) => {
						e.altKey || Bt();
					},
					children: /* @__PURE__ */ (0, W.jsx)("span", {
						className: "text-caption-1-regular",
						"data-copy-key": "catalog.libraryAssistant." + Rt,
						children: G(Rt)
					})
				}),
				/* @__PURE__ */ (0, W.jsx)("div", {
					id: o,
					hidden: !j,
					className: "min-w-0",
					children: j ? /* @__PURE__ */ (0, W.jsxs)("div", {
						className: "flex min-w-0 flex-col items-center gap-3",
						children: [/* @__PURE__ */ (0, W.jsxs)(Re, {
							"aria-label": G("demoCases"),
							selectedKeys: [i],
							onSelectionChange: (e) => {
								let t = e.values().next().value;
								typeof t == "string" && a(t);
							},
							children: [/* @__PURE__ */ (0, W.jsx)(ze, {
								id: "library",
								"data-ai-example-category": "library",
								"data-copy-interact": "",
								children: /* @__PURE__ */ (0, W.jsx)("span", {
									"data-copy-key": "catalog.libraryAssistant.help.libraryMode",
									children: G("help.libraryMode")
								})
							}), /* @__PURE__ */ (0, W.jsx)(ze, {
								id: "help",
								"data-ai-example-category": "help",
								"data-copy-interact": "",
								children: /* @__PURE__ */ (0, W.jsx)("span", {
									"data-copy-key": "catalog.libraryAssistant.help.button",
									children: G("help.button")
								})
							})]
						}), i === "help" ? /* @__PURE__ */ (0, W.jsx)(Jm, {
							disabled: z || B.reading,
							choose: (e, n) => B.file ? t(n) : Et(n, e)
						}) : /* @__PURE__ */ (0, W.jsx)(pi, {
							choose: It,
							children: /* @__PURE__ */ (0, W.jsx)(Gh, { choose: (e) => Lt(e, !0) })
						})]
					}) : null
				}),
				i === "help" ? /* @__PURE__ */ (0, W.jsx)(Ym, {}) : null
			] })
		}), I ? /* @__PURE__ */ (0, W.jsx)(E, {
			type: "button",
			size: "small",
			variant: "ghost",
			trailingIcon: Dt,
			className: "self-center",
			"data-copy-interact": "",
			onClick: (e) => {
				e.altKey || (g(!1), c(!1));
			},
			children: /* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": "catalog.libraryAssistant.resumeConversation",
				children: G("resumeConversation")
			})
		}) : null] })
	});
}
function Bg({ turn: e, file: t }) {
	let { text: n, fixedTask: r, hasAttachment: i } = e;
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-chat-message": "",
		"data-ai-chat-question": "",
		className: V(tr, "ml-auto flex flex-col gap-2"),
		children: [
			r && r !== n ? /* @__PURE__ */ (0, W.jsx)("p", {
				className: "text-caption-1-medium text-text-secondary",
				children: r
			}) : null,
			t ? /* @__PURE__ */ (0, W.jsx)(fh, { file: t }) : i ? /* @__PURE__ */ (0, W.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary",
				children: G("attachment.sent")
			}) : null,
			n ? /* @__PURE__ */ (0, W.jsx)("p", { children: n }) : null
		]
	});
}
function Vg({ answer: e, profile: t }) {
	return /* @__PURE__ */ (0, W.jsx)(ci, {
		profile: t,
		text: e,
		conversation: !0,
		children: /* @__PURE__ */ (0, W.jsx)("p", {
			"data-ai-fixed-answer": "",
			"data-ai-chat-reply": "",
			className: V(tr, "whitespace-pre-wrap"),
			children: e
		})
	});
}
function Hg({ recent: e, historyEnabled: t, active: n, busy: r, create: i, openRecent: a, removeRecent: o }) {
	let s = (e, t, n, i, a) => /* @__PURE__ */ (0, W.jsxs)("li", {
		className: "group flex min-w-0 items-center gap-1 rounded-lg",
		children: [/* @__PURE__ */ (0, W.jsx)(E, {
			size: "small",
			variant: "ghost",
			leadingIcon: $t,
			className: "min-w-0 flex-1 justify-start",
			title: e,
			"aria-current": n ? "true" : void 0,
			disabled: r,
			onClick: i,
			children: /* @__PURE__ */ (0, W.jsx)("span", {
				className: "truncate",
				children: e
			})
		}), /* @__PURE__ */ (0, W.jsx)(E, {
			size: "xs",
			variant: "ghost",
			iconOnly: !0,
			leadingIcon: xe,
			"data-ai-search-history-remove": "",
			"aria-label": G("removeEntry") + " " + e,
			title: G("removeEntry"),
			disabled: r,
			onClick: a
		})]
	}, t);
	return /* @__PURE__ */ (0, W.jsxs)("div", {
		"data-ai-search-history": "",
		className: "flex min-w-0 flex-col gap-4",
		children: [/* @__PURE__ */ (0, W.jsx)(E, {
			size: "small",
			variant: "ghost",
			leadingIcon: Vt,
			className: "w-full justify-start",
			disabled: r,
			onClick: i,
			children: /* @__PURE__ */ (0, W.jsx)("span", {
				"data-copy-key": "catalog.libraryAssistant.newSearch",
				children: G("newSearch")
			})
		}), t ? /* @__PURE__ */ (0, W.jsxs)("section", {
			"aria-label": G("recent"),
			className: "flex min-w-0 flex-col gap-2",
			children: [/* @__PURE__ */ (0, W.jsx)("h2", {
				className: "px-2 text-caption-1-medium! text-text-secondary",
				"data-copy-key": "catalog.libraryAssistant.recent",
				children: G("recent")
			}), e.length ? /* @__PURE__ */ (0, W.jsx)("ul", {
				className: "flex min-w-0 flex-col gap-1",
				children: e.map((e) => s(e.name, e.id, n === e.id, () => a(e), () => o(e)))
			}) : /* @__PURE__ */ (0, W.jsx)("p", {
				className: "px-2 text-caption-1-regular text-text-secondary",
				"data-copy-key": "catalog.libraryAssistant.historyEmpty",
				children: G("historyEmpty")
			})]
		}) : null]
	});
}
export { zg as LibraryAssistant };

//# debugId=900ed079-d58d-4f32-af90-997b777a0242