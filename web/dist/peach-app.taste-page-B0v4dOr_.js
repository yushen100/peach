(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "99a6f29c-8155-45d4-95f9-6f2f1c1c4c9e", e._sentryDebugIdIdentifier = "sentry-dbid-99a6f29c-8155-45d4-95f9-6f2f1c1c4c9e");
	} catch {}
})();
import { $542a13ca2fa5b484$export$5b6b19405a83ff9d as e, $b4f18e3395fe64d7$export$3d96ec278d3efce4 as t, $b4f18e3395fe64d7$export$3e41faf802a29e71 as n, $b4f18e3395fe64d7$export$b2539bed5023c21c as r, ActivePoints as i, ActivityMotion as a, AnimatedItems as o, Button as s, ButtonLink as c, CHART_CARD as l, CHART_COLORS as u, CartesianLabelListContextProvider as d, CategoryTick as f, ChartBackground as p, ChartContainer as m, ChartHead as h, ChartLegend as g, ChartLegendContent as _, ChartTip as v, ChartTooltip as y, ChartTooltipContent as b, DataLabelColorsContextProvider as x, DataLabelThemeContextProvider as S, DefaultZIndexes as C, DeleteIcon as w, Disclosure as T, Dots as E, E3 as ee, EmptyState as te, EvilBarChart as D, FLOW_LABEL_X as O, FLOW_VIEWBOX as k, FileDropArea as ne, FillObjectDefinition as A, Gg as j, ImageWithFallback as re, Input as M, LEGACY_AVATAR_IMG as ie, LabelListFromLabelProp as ae, Layer as N, LoadingIndicator as oe, MENU_ITEM as se, MENU_ITEM_INTERACTIVE as ce, MENU_POPOVER_SURFACE as le, MenuDialog as ue, Note as P, OV as de, PolarLabelContextProvider as fe, PolarLabelFromLabelProp as pe, Progress as me, RegisterGraphicalItemId as he, Rf as ge, SEGMENT as _e, SEGMENTED_TRACK as ve, STAT_STRIP as ye, SegmentedTabList as be, Select$1 as xe, SelectItem$1 as Se, SetPolarGraphicalItem as Ce, SetPolarLegendPayload as we, SetTooltipEntrySettings as Te, TASTE_REFRESH_KEY as Ee, TASTE_REFRESH_TASK as De, TASTE_WINDOWS as Oe, TaskProgress as ke, Text as Ae, UploadProgress as je, Wt as Me, Xt as Ne, ZIndexLayer as Pe, _8 as Fe, __toESM as Ie, aB as Le, activityKind as Re, adaptEventsOfChild as ze, addRadiusAxis as Be, arrayTooltipSearcher as Ve, avatarInner as He, busyProps as F, cB as Ue, cardClass as We, categoryAxisWidth as Ge, clsx as Ke, cn as qe, codedText as I, configureTasteBrowser as Je, confirmModal as Ye, createSelector as L, cx as Xe, defaultPolarRadiusAxisProps as Ze, errorMessage as R, f1 as Qe, fetchTaste as $e, fetchTasteJob as et, firstGrapheme as tt, fitLabel as nt, flowGraph as rt, flowLabel as it, fmtSize as at, g4 as ot, getAxisTypeBasedOnLayout as st, getBandSizeOfAxis as ct, getClassNameFromUnknown as lt, getColorsCount as ut, getDotSymbol as dt, getFillUrl as ft, getLegendPayloadDot as pt, getPercentValue as mt, getSeriesFillId as ht, getTooltipNameProp as gt, getValueByDataKey as _t, historySpan as vt, identity as yt, importTasteExport as bt, interpolate as xt, isArrayLike as St, isCategoricalAxis as Ct, isNullish as wt, iteratee as Tt, jobText as Et, joinList as Dt, keepPreviousData as Ot, mM as kt, matchAnimationItems as At, matchByIndex as jt, noop as Mt, polarToCartesian as z, pv as Nt, queryClient as B, r2 as Pt, radarRows as Ft, rankDetail as It, rankShares as Lt, removeRadiusAxis as Rt, removeTasteSource as zt, require_jsx_runtime as Bt, require_react as Vt, resolveDefaultProps as Ht, selectAngleAxis as Ut, selectAngleAxisRangeWithReversed as Wt, selectChartDataAndAlwaysIgnoreIndexes as Gt, selectChartLayout as Kt, selectPolarViewBox as qt, selectRadiusAxis as Jt, serverLabel as Yt, serverLabelList as Xt, siteMarkUrl as Zt, splitFill as Qt, startTasteRefresh as $t, svgPropertiesAndEvents as en, svgPropertiesNoEvents as V, svgPropertiesNoEventsFromUnknown as tn, t as H, tasteDate as nn, tasteDimensions as rn, tasteHours as an, tasteKey as on, tasteRefetchInterval as sn, tasteSkeleton as cn, tasteTime as ln, tone as un, topScores as dn, uo as fn, useAnimationCallbacks as pn, useAnimationStartSnapshot as mn, useAppDispatch as hn, useAppSelector as U, useBackgroundJob as gn, useBackwardsCompatibleTheme as _n, useEffectiveDataKey as vn, useFillPaint as yn, useGraphicalItemIdentity as bn, useGraphicalItemThemeFill as xn, useIsPanorama as Sn, useMutation as Cn, usePolarChartLayout as wn, useQuery as Tn, useRechartsTheme as En, useSeriesDataLabelColors as Dn, useSeriesLabelThemeResolver as On, useThemeFillObject as kn, useThemedActiveStyles as An, useUnthemedColors as jn, withFillColor as Mn } from "./peach-app.js";
import { SnapshotStat as Nn } from "./peach-app.snapshot-stat-BAMk35Rf.js";
import { ActivityHeat as Pn, BAR_DOMAIN as Fn, ExpandableRanking as In, PolarAngleAxis as Ln, Polygon as Rn, barLabel as zn, selectPolarAngleAxisTicks as Bn, selectPolarAxisScale as Vn, selectPolarAxisTicks as Hn } from "./peach-app.expandable-ranking-BJ_4tsz0.js";
import { Page as Un } from "./peach-app.page-QAncjzM1.js";
import { PolarChart as Wn, defaultPolarChartProps as Gn, selectUnfilteredPolarItems as Kn } from "./peach-app.PolarChart-CeCYLBHr.js";
import { BrowserIcon as qn } from "./peach-app.browser-icon-N9Od-bAf.js";
var Jn = L([(e, t) => Bn(e, "angleAxis", t, !1)], (e) => {
	if (e) return e.map((e) => e.coordinate);
}), Yn = L([(e, t) => Hn(e, "radiusAxis", t, !1)], (e) => {
	if (e) return e.map((e) => e.coordinate);
}), W = /* @__PURE__ */ Ie(Vt()), Xn = [
	"gridType",
	"radialLines",
	"angleAxisId",
	"radiusAxisId",
	"cx",
	"cy",
	"innerRadius",
	"outerRadius",
	"polarAngles",
	"polarRadius",
	"zIndex"
];
function Zn(e, t) {
	if (e == null) return {};
	var n, r, i = Qn(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function Qn(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function G() {
	return G = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, G.apply(null, arguments);
}
function $n(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function K(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? $n(Object(n), !0).forEach(function(t) {
			er(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : $n(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function er(e, t, n) {
	return (t = tr(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function tr(e) {
	var t = nr(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function nr(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var rr = (e, t, n, r) => {
	var i = "";
	return r.forEach((r, a) => {
		var o = z(t, n, e, r);
		i += a ? `L ${o.x},${o.y}` : `M ${o.x},${o.y}`;
	}), i += "Z", i;
}, ir = (e) => {
	var t = e.cx, n = e.cy, r = e.innerRadius, i = e.outerRadius, a = e.polarAngles, o = e.radialLines;
	if (!a || !a.length || !o) return null;
	var s = K({}, V(e));
	return /*#__PURE__*/ W.createElement("g", { className: "recharts-polar-grid-angle" }, a.map((e) => {
		var a = z(t, n, r, e), o = z(t, n, i, e);
		return /*#__PURE__*/ W.createElement("line", G({ key: `line-${e}` }, s, {
			x1: a.x,
			y1: a.y,
			x2: o.x,
			y2: o.y
		}));
	}));
}, ar = (e) => {
	var t = e.cx, n = e.cy, r = e.radius, i = K({}, V(e));
	return /*#__PURE__*/ W.createElement("circle", G({}, i, {
		className: Ke("recharts-polar-grid-concentric-circle", e.className),
		cx: t,
		cy: n,
		r
	}));
}, or = (e) => {
	var t = e.radius, n = K({}, V(e));
	return /*#__PURE__*/ W.createElement("path", G({}, n, {
		className: Ke("recharts-polar-grid-concentric-polygon", e.className),
		d: rr(t, e.cx, e.cy, e.polarAngles)
	}));
}, sr = (e) => {
	var t = e.polarRadius, n = e.gridType;
	if (!t || !t.length) return null;
	var r = Math.max(...t), i = e.fill && e.fill !== "none";
	return /*#__PURE__*/ W.createElement("g", { className: "recharts-polar-grid-concentric" }, i && n === "circle" && /*#__PURE__*/ W.createElement(ar, G({}, e, { radius: r })), i && n !== "circle" && /*#__PURE__*/ W.createElement(or, G({}, e, { radius: r })), t.map((t, r) => {
		var i = r;
		return n === "circle" ? /*#__PURE__*/ W.createElement(ar, G({ key: i }, e, {
			fill: "none",
			radius: t
		})) : /*#__PURE__*/ W.createElement(or, G({ key: i }, e, {
			fill: "none",
			radius: t
		}));
	}));
}, cr = {
	stroke: "#ccc",
	strokeWidth: 1,
	fill: "none"
}, lr = {
	angleAxisId: 0,
	radiusAxisId: 0,
	gridType: "polygon",
	radialLines: !0,
	zIndex: C.grid
}, ur = (e) => {
	var t = K(K({}, e), {}, { fill: Qt(e.fill).color }), n = _n((e) => Mn(e.grid), t, cr), r = kn((e) => e.grid), i = yn(e.fill ?? r, n.fill, "recharts-polar-grid-fill"), a = K(K(K({}, t), n), {}, { fill: i.paint }), o = Ht(a, lr), s = o.gridType, c = o.radialLines, l = o.angleAxisId, u = o.radiusAxisId, d = o.cx, f = o.cy, p = o.innerRadius, m = o.outerRadius, h = o.polarAngles, g = o.polarRadius, _ = o.zIndex, v = Zn(o, Xn), y = U(qt), b = U((e) => Jn(e, l)), x = U((e) => Yn(e, u)), S = Array.isArray(h) ? h : b, C = Array.isArray(g) ? g : x;
	if (S == null || C == null) return null;
	var w = y?.outerRadius ?? m ?? 0;
	if (w <= 0) return null;
	var T = C.map((e) => mt(e, w)), E = K({
		cx: y?.cx ?? d ?? 0,
		cy: y?.cy ?? f ?? 0,
		innerRadius: y?.innerRadius ?? p ?? 0,
		outerRadius: w,
		polarAngles: S,
		polarRadius: T,
		zIndex: _
	}, v);
	return /*#__PURE__*/ W.createElement(Pe, { zIndex: E.zIndex }, /*#__PURE__*/ W.createElement("g", { className: "recharts-polar-grid" }, i.definition != null && /*#__PURE__*/ W.createElement("defs", null, i.definition), /*#__PURE__*/ W.createElement(sr, G({
		gridType: s,
		radialLines: c
	}, E, {
		polarAngles: S,
		polarRadius: T
	})), /*#__PURE__*/ W.createElement(ir, G({
		gridType: s,
		radialLines: c
	}, E, {
		polarAngles: S,
		polarRadius: T
	}))));
};
ur.displayName = "PolarGrid";
// node_modules/es-toolkit/dist/compat/_internal/toArray.mjs
function dr(e) {
	return Array.isArray(e) ? e : Array.from(e);
}
// node_modules/es-toolkit/dist/compat/math/maxBy.mjs
function fr(e, t = yt) {
	if (e == null) return;
	let n = dr(e);
	if (n.length === 0) return;
	let r = Tt(t), i, a;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], o = r(t, e, n);
		o == null || Number.isNaN(o) || typeof o == "symbol" || (a === void 0 || o > a) && (a = o, i = t);
	}
	return i;
}
// node_modules/es-toolkit/dist/compat/math/minBy.mjs
function pr(e, t = yt) {
	if (e == null) return;
	let n = dr(e);
	if (n.length === 0) return;
	let r = Tt(t), i, a;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], o = r(t, e, n);
		o == null || Number.isNaN(o) || typeof o == "symbol" || (a === void 0 || o < a) && (a = o, i = t);
	}
	return i;
}
// node_modules/recharts/es6/polar/PolarRadiusAxis.js
var mr = ["type"], hr = [
	"cx",
	"cy",
	"angle",
	"axisLine"
], gr = [
	"angle",
	"tickFormatter",
	"stroke",
	"tick"
];
function _r() {
	return _r = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, _r.apply(null, arguments);
}
function vr(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function q(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? vr(Object(n), !0).forEach(function(t) {
			yr(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : vr(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function yr(e, t, n) {
	return (t = br(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function br(e) {
	var t = xr(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function xr(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Sr(e, t) {
	if (e == null) return {};
	var n, r, i = Cr(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function Cr(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
var wr = "radiusAxis", Tr = { stroke: "#ccc" };
function Er(e) {
	var t = hn(), n = wn(), r = (0, W.useMemo)(() => {
		var t = e.type, r = Sr(e, mr), i = st(n, "radiusAxis", t);
		if (i != null) return q(q({}, r), {}, { type: i });
	}, [e, n]);
	return (0, W.useEffect)(() => r == null ? Mt : (t(Be(r)), () => {
		t(Rt(r));
	}), [t, r]), null;
}
var Dr = (e, t, n, r) => {
	var i = e.coordinate;
	return z(n, r, i, t);
}, Or = (e) => {
	var t;
	switch (e) {
		case "left":
			t = "end";
			break;
		case "right":
			t = "start";
			break;
		default: t = "middle";
	}
	return t;
}, kr = (e, t, n, r) => {
	var i = fr(r, (e) => e.coordinate || 0);
	return {
		cx: t,
		cy: n,
		startAngle: e,
		endAngle: e,
		innerRadius: pr(r, (e) => e.coordinate || 0)?.coordinate || 0,
		outerRadius: i?.coordinate || 0,
		clockWise: !1
	};
}, Ar = (e, t) => {
	var n = e.cx, r = e.cy, i = e.angle, a = e.axisLine, o = Sr(e, hr), s = t.reduce((e, t) => [Math.min(e[0], t.coordinate), Math.max(e[1], t.coordinate)], [1e400, -1e400]), c = z(n, r, s[0], i), l = z(n, r, s[1], i), u = q(q(q({}, V(o)), {}, { fill: "none" }, V(a)), {}, {
		x1: c.x,
		y1: c.y,
		x2: l.x,
		y2: l.y
	});
	return /*#__PURE__*/ W.createElement("line", _r({ className: "recharts-polar-radius-axis-line" }, u));
}, jr = (e, t, n) => /*#__PURE__*/ W.isValidElement(e) ? /*#__PURE__*/ W.cloneElement(e, t) : typeof e == "function" ? e(t) : /*#__PURE__*/ W.createElement(Ae, _r({}, t, { className: "recharts-polar-radius-axis-tick-value" }), n), Mr = (e, t) => {
	var n = e.angle, r = e.tickFormatter, i = e.stroke, a = e.tick, o = Sr(e, gr), s = Or(e.orientation), c = V(o), l = tn(a), u = t.map((t, o) => {
		var u = Dr(t, e.angle, e.cx, e.cy), d = q(q(q(q({
			textAnchor: s,
			transform: `rotate(${90 - n}, ${u.x}, ${u.y})`
		}, c), {}, {
			stroke: "none",
			fill: i
		}, l), {}, { index: o }, u), {}, { payload: t });
		return /*#__PURE__*/ W.createElement(N, _r({
			className: Ke("recharts-polar-radius-axis-tick", lt(a)),
			key: `tick-${t.coordinate}`
		}, ze(e, t, o)), jr(a, d, r ? r(t.value, o) : t.value));
	});
	return /*#__PURE__*/ W.createElement(N, { className: "recharts-polar-radius-axis-ticks" }, u);
}, Nr = (e) => {
	var t = e.radiusAxisId, n = _n((e) => e.axis, {
		stroke: e.stroke,
		strokeWidth: e.strokeWidth,
		strokeOpacity: e.strokeOpacity,
		strokeDasharray: e.strokeDasharray
	}, Tr), r = U(qt), i = U((e) => Vn(e, "radiusAxis", t)), a = U((e) => Hn(e, "radiusAxis", t, !1));
	if (r == null || !a || !a.length || i == null) return null;
	var o = q(q(q({}, e), n), {}, { scale: i }, r), s = o.tick, c = o.axisLine;
	return /*#__PURE__*/ W.createElement(Pe, { zIndex: o.zIndex }, /*#__PURE__*/ W.createElement(N, { className: Ke("recharts-polar-radius-axis", wr, o.className) }, c && Ar(o, a), s && Mr(o, a), /*#__PURE__*/ W.createElement(fe, kr(o.angle, o.cx, o.cy, a), /*#__PURE__*/ W.createElement(pe, { label: o.label }), o.children)));
};
function Pr(e) {
	var t = Ht(e, Ze);
	return /*#__PURE__*/ W.createElement(W.Fragment, null, /*#__PURE__*/ W.createElement(Er, {
		domain: t.domain,
		id: t.radiusAxisId,
		scale: t.scale,
		type: t.type,
		dataKey: t.dataKey,
		unit: void 0,
		name: t.name,
		allowDuplicatedCategory: t.allowDuplicatedCategory,
		allowDataOverflow: t.allowDataOverflow,
		reversed: t.reversed,
		includeHidden: t.includeHidden,
		allowDecimals: t.allowDecimals,
		niceTicks: t.niceTicks ?? "auto",
		ticks: t.ticks,
		tickCount: t.tickCount,
		tick: t.tick
	}), /*#__PURE__*/ W.createElement(Nr, t));
}
Pr.displayName = "PolarRadiusAxis";
// node_modules/es-toolkit/dist/array/last.mjs
function Fr(e) {
	return e[e.length - 1];
}
// node_modules/es-toolkit/dist/compat/array/last.mjs
function Ir(e) {
	if (St(e) && e.length !== 0) return Fr(dr(e));
}
// node_modules/recharts/es6/state/selectors/radarSelectors.js
function Lr(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Rr(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Lr(Object(n), !0).forEach(function(t) {
			zr(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Lr(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function zr(e, t, n) {
	return (t = Br(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Br(e) {
	var t = Vr(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function Vr(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var Hr = (e, t) => Vn(e, "radiusAxis", t), Ur = L([Hr], (e) => {
	if (e != null) return { scale: e };
}), Wr = L([Jt, Hr], (e, t) => {
	if (e != null && t != null) return Rr(Rr({}, e), {}, { scale: t });
}), Gr = (e, t, n, r) => Hn(e, "radiusAxis", t, r), Kr = (e, t, n) => Ut(e, n), qr = (e, t, n) => Vn(e, "angleAxis", n), Jr = L([Kr, qr], (e, t) => {
	if (e != null && t != null) return Rr(Rr({}, e), {}, { scale: t });
}), Yr = (e, t, n, r) => Hn(e, "angleAxis", n, r), Xr = L([
	Kr,
	qr,
	qt,
	(e, t, n) => Wt(e, n)
], (e, t, n, r) => {
	if (n != null && t != null && r != null) return {
		scale: t,
		type: e.type,
		dataKey: e.dataKey,
		cx: n.cx,
		cy: n.cy,
		range: r
	};
}), Zr = (e, t, n, r, i) => i, Qr = L([
	Kt,
	Wr,
	Gr,
	Jr,
	Yr
], (e, t, n, r, i) => Ct(e, "radiusAxis") ? ct(t, n, !1) : ct(r, i, !1)), $r = L([Kn, Zr], (e, t) => {
	if (e != null) return e.find((e) => e.type === "radar" && t === e.id)?.dataKey;
}), ei = L([
	Ur,
	Xr,
	Gt,
	$r,
	Qr
], (e, t, n, r, i) => {
	var a = n.chartData, o = n.dataStartIndex, s = n.dataEndIndex;
	if (e != null && t != null && a != null && i != null && r != null) return pi({
		radiusAxis: e,
		angleAxis: t,
		displayedData: a.slice(o, s + 1),
		dataKey: r,
		bandSize: i
	});
}), ti = [
	"id",
	"dotFill",
	"unthemedColors"
], ni = [
	"shape",
	"isRange",
	"connectNulls",
	"dotFill",
	"fillObject"
];
function ri() {
	return ri = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, ri.apply(null, arguments);
}
function ii(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function J(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? ii(Object(n), !0).forEach(function(t) {
			ai(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : ii(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function ai(e, t, n) {
	return (t = oi(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function oi(e) {
	var t = si(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function si(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function ci(e, t) {
	if (e == null) return {};
	var n, r, i = li(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function li(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function Y(e, t) {
	return e && e !== "none" ? e : t;
}
var ui = (e, t, n) => {
	var r = e.dataKey, i = e.name, a = e.stroke, o = e.fill, s = e.legendType, c = e.hide, l = e.dot;
	return [{
		inactive: c,
		dataKey: r,
		type: s,
		dot: pt(l, {
			fill: t ?? o,
			stroke: a
		}, !1),
		color: Y(a, o),
		fill: n,
		value: gt(i, r),
		payload: e
	}];
}, di = /*#__PURE__*/ W.memo((e) => {
	var t = e.dataKey, n = e.stroke, r = e.strokeWidth, i = e.fill, a = e.name, o = e.hide, s = e.tooltipType, c = e.id, l = {
		dataDefinedOnItem: void 0,
		getPosition: Mt,
		settings: {
			stroke: n,
			strokeWidth: r,
			fill: i,
			nameKey: void 0,
			dataKey: t,
			name: gt(a, t),
			hide: o,
			type: s,
			color: Y(n, i),
			unit: "",
			graphicalItemId: c,
			ignoreDataEntryColors: !0
		}
	};
	return /*#__PURE__*/ W.createElement(Te, { tooltipEntrySettings: l });
});
function fi(e) {
	var t = e.points, n = e.props, r = n.dot, i = n.dataKey;
	n.id;
	var a = n.dotFill, o = n.unthemedColors, s = ci(n, ti), c = V(s);
	return /*#__PURE__*/ W.createElement(E, {
		points: t,
		dot: r,
		className: "recharts-radar-dots",
		dotClassName: "recharts-radar-dot",
		dataKey: i,
		baseProps: J(J({}, c), {}, { fill: a ?? c.fill }),
		unthemedColors: o
	});
}
function pi(e) {
	var t = e.radiusAxis, n = e.angleAxis, r = e.displayedData, i = e.dataKey, a = e.bandSize, o = n.cx, s = n.cy, c = !1, l = [], u = n.range[0] > n.range[1], d = n.type !== "number" && u ? a ?? 0 : 0;
	r.forEach((e, r) => {
		var a = _t(e, n.dataKey, r), u = _t(e, i), f = (n.scale.map(a) ?? 0) + d, p = Array.isArray(u) ? Ir(u) : u, m = wt(p) ? NaN : t.scale.map(p) ?? 0;
		Array.isArray(u) && u.length >= 2 && (c = !0), l.push(J(J({}, z(o, s, m, f)), {}, {
			name: a,
			value: u,
			cx: o,
			cy: s,
			radius: m,
			angle: f,
			payload: e
		}));
	});
	var f = [];
	return c && l.forEach((e) => {
		if (Array.isArray(e.value)) {
			var n = e.value[0], r = wt(n) ? NaN : t.scale.map(n) ?? 0;
			f.push(J(J({}, e), {}, { radius: r }, z(o, s, r, e.angle)));
		} else f.push(e);
	}), {
		points: l,
		isRange: c,
		baseLinePoints: f
	};
}
function mi(e) {
	var t = e.showLabels, n = e.points, r = e.children, i = n.map((e) => {
		var t = {
			x: e.x,
			y: e.y,
			width: 0,
			lowerWidth: 0,
			upperWidth: 0,
			height: 0
		};
		return J(J({}, t), {}, {
			value: e.value ?? "",
			payload: e.payload,
			parentViewBox: void 0,
			viewBox: t,
			fill: void 0
		});
	});
	return /*#__PURE__*/ W.createElement(d, { value: t ? i : void 0 }, r);
}
function hi(e) {
	var t = e.points, n = e.baseLinePoints, r = e.props;
	if (t == null) return null;
	var i = r.shape, a = r.isRange, o = r.connectNulls;
	r.dotFill;
	var s = r.fillObject, c = ci(r, ni), l = s == null ? r.fill : ft(ht(r.id)), u = /*#__PURE__*/ W.isValidElement(i) ? /*#__PURE__*/ W.cloneElement(i, J(J({}, c), {}, {
		fill: l,
		points: t
	})) : typeof i == "function" ? i(J(J({}, c), {}, {
		fill: l,
		points: t
	})) : /*#__PURE__*/ W.createElement(Rn, ri({}, en(r), {
		fill: l,
		onMouseEnter: (e) => {
			var t = r.onMouseEnter;
			t && t(r, e);
		},
		onMouseLeave: (e) => {
			var t = r.onMouseLeave;
			t && t(r, e);
		},
		points: t,
		baseLinePoints: a ? n : void 0,
		connectNulls: o
	}));
	return /*#__PURE__*/ W.createElement(N, { className: "recharts-radar-polygon" }, u, /*#__PURE__*/ W.createElement(fi, {
		props: r,
		points: t
	}));
}
var gi = (e, t) => e == null ? [] : t === 1 ? e.flatMap((e) => e.status === "removed" ? [] : [e.next]) : e.flatMap((e) => e.status === "removed" ? [] : e.status === "matched" ? [J(J({}, e.next), {}, {
	x: xt(e.prev.x, e.next.x, t),
	y: xt(e.prev.y, e.next.y, t)
})] : [J(J({}, e.next), {}, {
	x: xt(e.next.cx, e.next.x, t),
	y: xt(e.next.cy, e.next.y, t)
})]);
function _i(e) {
	var t = e.props, n = e.previousPointsRef, r = e.previousBaseLinePointsRef, i = t.points, a = t.baseLinePoints, s = t.isAnimationActive, c = t.animationBegin, l = t.animationDuration, u = t.animationEasing, d = t.animationMatchBy, f = t.animationInterpolateFn, p = t.onAnimationStart, m = t.onAnimationEnd, h = mn(t, r), g = h.startValue, _ = At(g ?? null, a, d), v = pn(p, m), y = v.isAnimating, b = v.handleAnimationStart, x = v.handleAnimationEnd, S = wn();
	return S == null ? null : /*#__PURE__*/ W.createElement(mi, {
		showLabels: !y,
		points: i
	}, /*#__PURE__*/ W.createElement(o, {
		animationInput: t,
		animationIdPrefix: "recharts-radar-",
		items: i,
		previousItemsRef: n,
		isAnimationActive: s,
		animationBegin: c,
		animationDuration: l,
		animationEasing: u,
		onAnimationStart: b,
		onAnimationEnd: x,
		animationInterpolateFn: f,
		animationMatchBy: d,
		layout: S
	}, (e, n) => {
		var r = n === 1 ? a : f(_, n, S);
		return h.syncStepValue(r, n), /*#__PURE__*/ W.createElement(hi, {
			points: e,
			baseLinePoints: r,
			props: t
		});
	}), /*#__PURE__*/ W.createElement(ae, { label: t.label }), t.children);
}
function vi(e) {
	var t = (0, W.useRef)(void 0), n = (0, W.useRef)(void 0);
	return /*#__PURE__*/ W.createElement(_i, {
		props: e,
		previousPointsRef: t,
		previousBaseLinePointsRef: n
	});
}
var yi = {
	activeDot: !0,
	angleAxisId: 0,
	animationBegin: 0,
	animationDuration: 1500,
	animationEasing: "ease",
	animationMatchBy: jt,
	animationInterpolateFn: gi,
	dot: !1,
	hide: !1,
	isAnimationActive: "auto",
	label: !1,
	legendType: "rect",
	radiusAxisId: 0,
	zIndex: C.area
};
function bi(e) {
	var t = e.hide, n = e.className, r = e.points;
	if (t) return null;
	var a = Ke("recharts-radar", n);
	return /*#__PURE__*/ W.createElement(Pe, { zIndex: e.zIndex }, /*#__PURE__*/ W.createElement(N, { className: a }, e.fillObject != null && /*#__PURE__*/ W.createElement("defs", null, /*#__PURE__*/ W.createElement(A, {
		id: ht(e.id),
		fillObject: e.fillObject,
		color: e.fill
	})), /*#__PURE__*/ W.createElement(vi, e)), /*#__PURE__*/ W.createElement(i, {
		points: r,
		mainColor: Y(e.stroke, e.fill),
		itemDataKey: e.dataKey,
		activeDot: e.activeDot,
		themedActiveStyles: e.themedActiveStyles
	}));
}
function xi(e) {
	var t = Sn(), n = U((n) => ei(n, e.radiusAxisId, e.angleAxisId, t, e.id));
	return n?.points == null ? null : /*#__PURE__*/ W.createElement(bi, ri({}, e, {
		points: n?.points,
		baseLinePoints: n?.baseLinePoints,
		isRange: n?.isRange
	}));
}
function Si(e) {
	var t = Qt(e.fill), n = t.color, r = t.fillObject, i = J(J({}, e), {}, { fill: n }), a = En(), o = vn({
		dataKey: i.dataKey,
		angleAxisId: i.angleAxisId ?? yi.angleAxisId,
		radiusAxisId: i.radiusAxisId ?? yi.radiusAxisId
	}), s = bn(o, i), c = xn(o, i), l = r ?? c, u = On(s), d = _n(s, i, void 0), f = d?.strokeDasharray, p = jn(i), m = An(s, i), h = J(J({}, i), {}, {
		dataKey: o,
		activeDot: i.activeDot,
		legendType: i.legendType ?? dt(i.dot),
		fill: i.fill ?? d?.fill,
		fillOpacity: i.fillOpacity ?? d?.fillOpacity,
		stroke: i.stroke ?? d?.stroke,
		strokeOpacity: i.strokeOpacity ?? d?.strokeOpacity,
		strokeWidth: i.strokeWidth ?? d?.strokeWidth,
		strokeDasharray: i.strokeDasharray ?? (Array.isArray(f) ? f.join(",") : f)
	}), g = Ht(h, yi), _ = i.fill ?? (a == null ? g.fill : Y(g.stroke, d?.fill)), v = Dn(Y(g.stroke, g.fill));
	return /*#__PURE__*/ W.createElement(he, {
		id: g.id,
		type: "radar"
	}, (e) => /*#__PURE__*/ W.createElement(W.Fragment, null, /*#__PURE__*/ W.createElement(Ce, {
		type: "radar",
		id: e,
		data: void 0,
		dataKey: g.dataKey,
		hide: g.hide,
		angleAxisId: g.angleAxisId,
		radiusAxisId: g.radiusAxisId
	}), /*#__PURE__*/ W.createElement(we, { legendPayload: ui(g, _, l) }), /*#__PURE__*/ W.createElement(di, {
		dataKey: g.dataKey,
		stroke: g.stroke,
		strokeWidth: g.strokeWidth,
		fill: g.fill,
		name: g.name,
		hide: g.hide,
		tooltipType: g.tooltipType,
		id: e
	}), /*#__PURE__*/ W.createElement(S, { value: u }, /*#__PURE__*/ W.createElement(x, { value: v }, /*#__PURE__*/ W.createElement(xi, ri({}, g, {
		id: e,
		dotFill: _,
		fillObject: l,
		unthemedColors: p,
		themedActiveStyles: m
	}))))));
}
Si.displayName = "Radar";
// node_modules/recharts/es6/chart/RadarChart.js
function Ci(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function wi(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Ci(Object(n), !0).forEach(function(t) {
			Ti(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Ci(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Ti(e, t, n) {
	return (t = Ei(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Ei(e) {
	var t = Di(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function Di(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var Oi = ["axis"], ki = wi(wi({}, Gn), {}, {
	layout: "centric",
	startAngle: 90,
	endAngle: -270
}), Ai = /*#__PURE__*/ (0, W.forwardRef)((e, t) => {
	var n = Ht(e, ki);
	return /*#__PURE__*/ W.createElement(Wn, {
		chartName: "RadarChart",
		defaultTooltipEventType: "axis",
		validateTooltipEventTypes: Oi,
		tooltipPayloadSearcher: Ve,
		categoricalChartProps: n,
		ref: t
	});
}), X = Bt(), ji = W.memo(function({ cx: e, cy: t, dataKey: n, chartId: r, className: i, fillOpacity: a = 1, type: o = "default", maskId: s }) {
	let c = W.useId().replace(/:/g, ""), l = `url(#${r}-colors-${String(n)})`;
	if (e === void 0 || t === void 0) return null;
	switch (o) {
		case "border": return /* @__PURE__ */ (0, X.jsx)(Ni, {
			cx: e,
			cy: t,
			dotId: c,
			fillOpacity: a,
			gradientUrl: l,
			className: i,
			maskId: s
		});
		case "colored-border": return /* @__PURE__ */ (0, X.jsx)(Pi, {
			cx: e,
			cy: t,
			dotId: c,
			fillOpacity: a,
			gradientUrl: l,
			className: i,
			maskId: s
		});
		default: return /* @__PURE__ */ (0, X.jsx)(Mi, {
			cx: e,
			cy: t,
			dotId: c,
			fillOpacity: a,
			gradientUrl: l,
			className: i,
			maskId: s
		});
	}
}), Mi = W.memo(({ cx: e, cy: t, dotId: n, fillOpacity: r, gradientUrl: i, className: a, maskId: o }) => /* @__PURE__ */ (0, X.jsxs)("g", {
	className: a,
	mask: o ? `url(#${o})` : void 0,
	children: [/* @__PURE__ */ (0, X.jsx)("defs", { children: /* @__PURE__ */ (0, X.jsx)("clipPath", {
		id: `dot-clip-${n}`,
		children: /* @__PURE__ */ (0, X.jsx)("circle", {
			cx: e,
			cy: t,
			r: 3
		})
	}) }), /* @__PURE__ */ (0, X.jsx)("rect", {
		x: "0",
		y: t - 3,
		width: "100%",
		height: 6,
		fill: i,
		fillOpacity: r,
		clipPath: `url(#dot-clip-${n})`
	})]
}));
Mi.displayName = "DefaultDot";
var Ni = W.memo(({ cx: e, cy: t, dotId: n, fillOpacity: r, gradientUrl: i, className: a, maskId: o }) => /* @__PURE__ */ (0, X.jsxs)("g", {
	className: qe(a, "text-background"),
	mask: o ? `url(#${o})` : void 0,
	children: [
		/* @__PURE__ */ (0, X.jsx)("defs", { children: /* @__PURE__ */ (0, X.jsx)("clipPath", {
			id: `dot-clip-${n}`,
			children: /* @__PURE__ */ (0, X.jsx)("circle", {
				cx: e,
				cy: t,
				r: 6
			})
		}) }),
		/* @__PURE__ */ (0, X.jsx)("circle", {
			cx: e,
			cy: t,
			r: 6,
			fill: "currentColor"
		}),
		/* @__PURE__ */ (0, X.jsx)("rect", {
			x: "0",
			y: t - 3.5,
			width: "100%",
			height: 7,
			fill: i,
			fillOpacity: r,
			clipPath: `url(#dot-clip-inner-${n})`
		}),
		/* @__PURE__ */ (0, X.jsx)("defs", { children: /* @__PURE__ */ (0, X.jsx)("clipPath", {
			id: `dot-clip-inner-${n}`,
			children: /* @__PURE__ */ (0, X.jsx)("circle", {
				cx: e,
				cy: t,
				r: 3.5
			})
		}) })
	]
}));
Ni.displayName = "PrimaryBorderDot";
var Pi = W.memo(({ cx: e, cy: t, dotId: n, fillOpacity: r, gradientUrl: i, className: a, maskId: o }) => /* @__PURE__ */ (0, X.jsxs)("g", {
	className: qe(a, "text-background"),
	mask: o ? `url(#${o})` : void 0,
	children: [
		/* @__PURE__ */ (0, X.jsx)("defs", { children: /* @__PURE__ */ (0, X.jsx)("clipPath", {
			id: `dot-clip-${n}`,
			children: /* @__PURE__ */ (0, X.jsx)("circle", {
				cx: e,
				cy: t,
				r: 3.5
			})
		}) }),
		/* @__PURE__ */ (0, X.jsx)("rect", {
			x: "0",
			y: t - 3 - .5,
			width: "100%",
			height: 7,
			fill: i,
			fillOpacity: r,
			clipPath: `url(#dot-clip-${n})`
		}),
		/* @__PURE__ */ (0, X.jsx)("circle", {
			cx: e,
			cy: t,
			r: 2.5,
			fill: "currentColor"
		})
	]
}));
Pi.displayName = "ColoredBorderDot";
// src/react/evilcharts/registry/charts/recharts-radar-chart.tsx
var Fi = 1, Ii = .3, Li = 6, Ri = 1500, zi = "value", Bi = (0, W.createContext)(null);
function Z() {
	let e = (0, W.use)(Bi);
	if (!e) throw Error("Radar chart parts (<Radar />, <PolarAngleAxis />, …) must be used within <EvilRadarChart />");
	return e;
}
function Q({ config: e, data: t, children: n, className: r, chartProps: i, backgroundVariant: a, defaultSelectedDataKey: o = null, onSelectionChange: s, isLoading: c = !1, loadingPoints: l }) {
	let u = (0, W.useId)().replace(/:/g, ""), [d, f] = (0, W.useState)(o), h = Xi(c, l), g = (0, W.useCallback)((e) => {
		f(e), s?.(e);
	}, [s]), _ = (0, W.useMemo)(() => ({
		config: e,
		isLoading: c,
		selectedDataKey: d,
		selectDataKey: g
	}), [
		e,
		c,
		d,
		g
	]);
	return /* @__PURE__ */ (0, X.jsx)(Bi, {
		value: _,
		children: /* @__PURE__ */ (0, X.jsxs)(m, {
			className: r,
			config: e,
			children: [/* @__PURE__ */ (0, X.jsx)(oe, { isLoading: c }), /* @__PURE__ */ (0, X.jsxs)(Ai, {
				id: u,
				data: c ? h : t,
				...i,
				children: [
					a && /* @__PURE__ */ (0, X.jsx)(p, { variant: a }),
					n,
					c && /* @__PURE__ */ (0, X.jsx)(Zi, {})
				]
			})]
		})
	});
}
var Vi = () => null, Hi = () => null, Ui = (e, t, n, r) => {
	let i = !1, a = !1;
	return W.Children.forEach(e, (e) => {
		if ((0, W.isValidElement)(e)) {
			if (e.type === Vi) {
				let { variant: a } = e.props;
				i = /* @__PURE__ */ (0, X.jsx)(ji, {
					type: a,
					dataKey: n,
					chartId: t,
					fillOpacity: r
				});
			}
			if (e.type === Hi) {
				let { variant: i } = e.props;
				a = /* @__PURE__ */ (0, X.jsx)(ji, {
					type: i,
					dataKey: n,
					chartId: t,
					fillOpacity: r
				});
			}
		}
	}), {
		dot: i,
		activeDot: a
	};
}, Wi = ({ dataKey: e, colorsCount: t, opacities: n }) => t === 1 ? /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)("stop", {
	offset: "0%",
	stopColor: `var(--color-${e}-0)`,
	stopOpacity: n?.[0]
}), /* @__PURE__ */ (0, X.jsx)("stop", {
	offset: "100%",
	stopColor: `var(--color-${e}-0)`,
	stopOpacity: n?.[n.length - 1]
})] }) : /* @__PURE__ */ (0, X.jsx)(X.Fragment, { children: Array.from({ length: t }, (r, i) => {
	let a = `${i / (t - 1) * 100}%`;
	return /* @__PURE__ */ (0, X.jsx)("stop", {
		offset: a,
		stopColor: `var(--color-${e}-${i}, var(--color-${e}-0))`,
		stopOpacity: n?.[i]
	}, a);
}) }), Gi = ({ id: e, dataKey: t, config: n }) => {
	let r = ut(n[t] ?? {});
	return /* @__PURE__ */ (0, X.jsx)("linearGradient", {
		id: `${e}-colors-${t}`,
		x1: "0",
		y1: "0",
		x2: "1",
		y2: "0",
		children: /* @__PURE__ */ (0, X.jsx)(Wi, {
			dataKey: t,
			colorsCount: r
		})
	});
}, Ki = ({ id: e, dataKey: t, config: n }) => {
	let r = ut(n[t] ?? {});
	return /* @__PURE__ */ (0, X.jsx)("linearGradient", {
		id: `${e}-radar-stroke-${t}`,
		x1: "0",
		y1: "0",
		x2: "1",
		y2: "1",
		children: /* @__PURE__ */ (0, X.jsx)(Wi, {
			dataKey: t,
			colorsCount: r
		})
	});
}, qi = ({ id: e, dataKey: t, config: n }) => {
	let r = ut(n[t] ?? {}), i = r === 1 ? [.8, .3] : Array.from({ length: r }, (e, t) => t === 0 ? .8 : .3);
	return /* @__PURE__ */ (0, X.jsx)("radialGradient", {
		id: `${e}-radar-fill-${t}`,
		cx: "50%",
		cy: "50%",
		r: "50%",
		children: /* @__PURE__ */ (0, X.jsx)(Wi, {
			dataKey: t,
			colorsCount: r,
			opacities: i
		})
	});
}, Ji = ({ id: e, dataKey: t }) => /* @__PURE__ */ (0, X.jsxs)("filter", {
	id: `${e}-radar-glow-${t}`,
	x: "-50%",
	y: "-50%",
	width: "200%",
	height: "200%",
	children: [
		/* @__PURE__ */ (0, X.jsx)("feGaussianBlur", {
			in: "SourceGraphic",
			stdDeviation: "4",
			result: "blur"
		}),
		/* @__PURE__ */ (0, X.jsx)("feColorMatrix", {
			in: "blur",
			type: "matrix",
			values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.6 0",
			result: "glow"
		}),
		/* @__PURE__ */ (0, X.jsxs)("feMerge", { children: [/* @__PURE__ */ (0, X.jsx)("feMergeNode", { in: "glow" }), /* @__PURE__ */ (0, X.jsx)("feMergeNode", { in: "SourceGraphic" })] })
	]
}), Yi = (e) => [
	"A",
	"B",
	"C",
	"D",
	"E",
	"F"
].slice(0, e).map((e) => ({
	skill: e,
	[zi]: 30 + Math.random() * 70
}));
function Xi(e, t = Li) {
	let [n, r] = (0, W.useState)(0);
	return (0, W.useEffect)(() => {
		if (!e) return;
		let t = setInterval(() => {
			r((e) => e + 1);
		}, Ri);
		return () => clearInterval(t);
	}, [e]), (0, W.useMemo)(() => Yi(t), [t, n]);
}
var Zi = () => /* @__PURE__ */ (0, X.jsx)(Si, {
	dataKey: zi,
	stroke: "currentColor",
	strokeOpacity: .3,
	strokeWidth: 2,
	fill: "currentColor",
	fillOpacity: .1,
	dot: !1,
	isAnimationActive: !0,
	animationDuration: Ri,
	animationEasing: "ease-in-out"
});
Q.Radar = function({ dataKey: e, variant: t = "filled", fillOpacity: n = Ii, isGlowing: r = !1, isClickable: i = !1, children: a, radarProps: o }) {
	let { config: s, isLoading: c, selectedDataKey: l, selectDataKey: u } = Z(), d = (0, W.useId)().replace(/:/g, "");
	if (c) return null;
	let f = i && l !== null && l !== e, p = {
		stroke: f ? .2 : 1,
		fill: f ? .1 : 1,
		dot: f ? .2 : 1
	}, m = t === "filled", { dot: h, activeDot: g } = Ui(a, d, e, p.dot);
	return /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)(Si, {
		dataKey: e,
		stroke: `url(#${d}-radar-stroke-${e})`,
		strokeOpacity: p.stroke,
		strokeWidth: Fi,
		fill: m ? `url(#${d}-radar-fill-${e})` : "none",
		fillOpacity: m ? n * p.fill : 0,
		dot: h,
		activeDot: g,
		filter: r ? `url(#${d}-radar-glow-${e})` : void 0,
		className: "transition-opacity duration-200",
		style: i ? { cursor: "pointer" } : void 0,
		onClick: () => {
			i && u(l === e ? null : e);
		},
		...o
	}), /* @__PURE__ */ (0, X.jsxs)("defs", { children: [
		/* @__PURE__ */ (0, X.jsx)(Gi, {
			id: d,
			dataKey: e,
			config: s
		}),
		/* @__PURE__ */ (0, X.jsx)(Ki, {
			id: d,
			dataKey: e,
			config: s
		}),
		m && /* @__PURE__ */ (0, X.jsx)(qi, {
			id: d,
			dataKey: e,
			config: s
		}),
		r && /* @__PURE__ */ (0, X.jsx)(Ji, {
			id: d,
			dataKey: e
		})
	] })] });
}, Q.Dot = Vi, Q.ActiveDot = Hi, Q.PolarGrid = function({ gridType: e = "polygon", stroke: t = "currentColor", strokeOpacity: n = .2, strokeDasharray: r = "3 4", ...i }) {
	return /* @__PURE__ */ (0, X.jsx)(ur, {
		gridType: e,
		stroke: t,
		strokeOpacity: n,
		strokeDasharray: r,
		...i
	});
}, Q.PolarAngleAxis = function({ tick: e = {
	fill: "currentColor",
	fontSize: 12
}, tickLine: t = !1, ...n }) {
	let { isLoading: r } = Z();
	return r ? null : /* @__PURE__ */ (0, X.jsx)(Ln, {
		tick: e,
		tickLine: t,
		...n
	});
}, Q.PolarRadiusAxis = function({ tick: e = {
	fill: "currentColor",
	fontSize: 10
}, tickLine: t = !1, axisLine: n = !1, ...r }) {
	let { isLoading: i } = Z();
	return i ? null : /* @__PURE__ */ (0, X.jsx)(Pr, {
		tick: e,
		tickLine: t,
		axisLine: n,
		...r
	});
}, Q.Tooltip = function({ variant: e, roundness: t, defaultIndex: n }) {
	let { isLoading: r, selectedDataKey: i } = Z();
	return r ? null : /* @__PURE__ */ (0, X.jsx)(y, {
		defaultIndex: n,
		cursor: !1,
		content: /* @__PURE__ */ (0, X.jsx)(b, {
			selected: i,
			roundness: t,
			variant: e
		})
	});
}, Q.Legend = function({ variant: e, align: t = "center", verticalAlign: n = "bottom", isClickable: r = !1 }) {
	let { isLoading: i, selectedDataKey: a, selectDataKey: o } = Z();
	return i ? null : /* @__PURE__ */ (0, X.jsx)(g, {
		verticalAlign: n,
		align: t,
		content: /* @__PURE__ */ (0, X.jsx)(_, {
			selected: a,
			onSelectChange: o,
			isClickable: r,
			variant: e
		})
	});
};
// src/react/taste/charts.tsx
function Qi(e) {
	let { x: t = 0, cx: n, textAnchor: r, payload: i, ...a } = e, o = String(i?.value ?? ""), s = typeof n == "number" ? n * 2 : 0, c = s ? r === "start" ? s - t : r === "end" ? t : 2 * Math.min(t, s - t) : 56;
	return /* @__PURE__ */ (0, X.jsxs)("g", { children: [/* @__PURE__ */ (0, X.jsx)("title", { children: o }), /* @__PURE__ */ (0, X.jsx)(Ae, {
		...a,
		x: t,
		textAnchor: r,
		fill: "currentColor",
		fontSize: 12,
		children: nt(o, c - 4)
	})] });
}
var $i = [
	"stroke-chart-1",
	"stroke-chart-2",
	"stroke-chart-3",
	"stroke-chart-4",
	"stroke-chart-5",
	"stroke-chart-6"
], ea = [
	"fill-chart-1",
	"fill-chart-2",
	"fill-chart-3",
	"fill-chart-4",
	"fill-chart-5",
	"fill-chart-6"
], ta = { value: {
	label: H("manage:tasteCharts.tagOccurrences"),
	colors: un(u[3])
} }, na = [
	"min-h-24",
	"min-h-24",
	"min-h-24",
	"min-h-32",
	"min-h-40",
	"min-h-48",
	"min-h-52",
	"min-h-60",
	"min-h-64"
], ra = 26, ia = { radius: ta.value }, aa = (e, t) => Math.sqrt(e / t);
function oa({ rows: e, label: t }) {
	let n = Ft(e);
	if (!n.length) return null;
	let r = n[0].value, i = n.map((e) => ({
		...e,
		radius: aa(e.value, r)
	}));
	return /* @__PURE__ */ (0, X.jsx)("div", {
		role: "img",
		"aria-label": H("manage:tasteCharts.radarSummary", {
			label: t,
			items: Dt(i.map((e) => e.name))
		}),
		children: /* @__PURE__ */ (0, X.jsxs)(Q, {
			data: i,
			config: ia,
			chartProps: { outerRadius: "58%" },
			className: "aspect-auto h-70 text-text-secondary",
			children: [
				/* @__PURE__ */ (0, X.jsx)(Q.PolarGrid, {}),
				/* @__PURE__ */ (0, X.jsx)(Q.PolarAngleAxis, {
					dataKey: "name",
					tick: /* @__PURE__ */ (0, X.jsx)(Qi, {})
				}),
				/* @__PURE__ */ (0, X.jsx)(Q.PolarRadiusAxis, {
					domain: [0, 1],
					allowDecimals: !0,
					tick: !1
				}),
				/* @__PURE__ */ (0, X.jsx)(Q.Radar, { dataKey: "radius" }),
				/* @__PURE__ */ (0, X.jsx)(v, { valueKey: "value" })
			]
		})
	});
}
function sa({ rows: e, label: t }) {
	let n = dn(e, 8);
	return n.length ? /* @__PURE__ */ (0, X.jsx)("section", {
		"aria-label": t,
		className: `flex grow flex-col ${na[n.length]}`,
		children: /* @__PURE__ */ (0, X.jsxs)(D, {
			data: n,
			config: ta,
			layout: "horizontal",
			barRadius: 4,
			chartProps: {
				maxBarSize: ra,
				margin: {
					top: 5,
					right: 56,
					bottom: 5,
					left: 5
				}
			},
			className: "aspect-auto text-text-secondary",
			children: [
				/* @__PURE__ */ (0, X.jsx)(D.YAxis, {
					dataKey: "name",
					interval: 0,
					tick: /* @__PURE__ */ (0, X.jsx)(f, { along: "y" }),
					width: Ge(n.map((e) => e.name))
				}),
				/* @__PURE__ */ (0, X.jsx)(D.XAxis, {
					hide: !0,
					domain: Fn
				}),
				/* @__PURE__ */ (0, X.jsx)(D.Bar, {
					dataKey: "value",
					enableHoverHighlight: !0,
					barProps: {
						dataKey: "value",
						label: zn("right")
					}
				}),
				/* @__PURE__ */ (0, X.jsx)(v, {})
			]
		})
	}) : null;
}
function ca({ flows: e }) {
	let [t, n] = (0, W.useState)(null), r = rt(e);
	if (!r) return null;
	let i = t?.node ?? null, a = (e, n) => t ? i === null ? t.label === n : e.source === i || e.target === i : !0;
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: l,
		children: [
			/* @__PURE__ */ (0, X.jsx)(h, {
				title: H("manage:tasteCharts.creatorLeadSources"),
				figure: (t ? t.value : r.total).toLocaleString(),
				note: t ? t.label : H("manage:tasteCharts.leadsUnit", { count: r.total })
			}),
			/* @__PURE__ */ (0, X.jsx)("ol", {
				"aria-label": H("manage:tasteCharts.sitesAndCreatorLeads"),
				className: "flex flex-col sm:hidden",
				children: [...r.links].sort((e, t) => t.value - e.value).map((e) => /* @__PURE__ */ (0, X.jsxs)("li", {
					className: "flex items-baseline justify-between gap-3 border-b border-separator-border py-2 text-body-2-regular text-text-primary last:border-b-0",
					children: [/* @__PURE__ */ (0, X.jsx)("span", {
						className: "min-w-0 wrap-anywhere",
						children: e.label
					}), /* @__PURE__ */ (0, X.jsx)("b", {
						className: "shrink-0 text-body-2-medium tabular-nums",
						children: e.value.toLocaleString()
					})]
				}, e.key))
			}),
			/* @__PURE__ */ (0, X.jsx)("div", {
				className: "min-w-0 max-sm:hidden",
				children: /* @__PURE__ */ (0, X.jsxs)("svg", {
					viewBox: `0 0 ${k.width} ${r.height}`,
					fill: "none",
					role: "img",
					"aria-label": H("manage:tasteCharts.sitesAndCreatorLeads"),
					className: "block h-auto w-full",
					onPointerLeave: () => n(null),
					children: [/* @__PURE__ */ (0, X.jsx)("g", { children: r.links.map((e) => /* @__PURE__ */ (0, X.jsx)("path", {
						d: e.d,
						strokeWidth: e.width,
						tabIndex: 0,
						role: "img",
						"aria-label": H("manage:tasteCharts.leadCount", {
							name: e.label,
							count: e.value
						}),
						fillOpacity: 0,
						strokeOpacity: a(e, e.label) ? .55 : .08,
						className: Xe("outline-none transition-opacity", $i[e.color]),
						onPointerEnter: () => n({
							value: e.value,
							label: e.label,
							node: null
						}),
						onFocus: () => n({
							value: e.value,
							label: e.label,
							node: null
						}),
						onBlur: () => n(null)
					}, e.key)) }), /* @__PURE__ */ (0, X.jsx)("g", { children: r.nodes.map((e) => /* @__PURE__ */ (0, X.jsxs)("g", {
						tabIndex: 0,
						role: "img",
						"aria-label": H("manage:tasteCharts.leadCount", {
							name: e.name,
							count: e.value
						}),
						className: "outline-none focus-visible:opacity-100",
						onPointerEnter: () => n({
							value: e.value,
							label: e.name,
							node: e.index
						}),
						onFocus: () => n({
							value: e.value,
							label: e.name,
							node: e.index
						}),
						onBlur: () => n(null),
						children: [/* @__PURE__ */ (0, X.jsx)("rect", {
							x: e.x,
							y: e.y,
							width: 10,
							height: e.height,
							rx: 5,
							className: e.side === "source" ? ea[e.color] : "fill-text-secondary"
						}), /* @__PURE__ */ (0, X.jsxs)("text", {
							x: O[e.side],
							y: e.y + e.height / 2,
							textAnchor: e.side === "source" ? "end" : "start",
							dominantBaseline: "middle",
							className: t?.node === e.index ? "fill-text-primary text-caption-1-medium" : "fill-text-secondary text-caption-1-regular",
							children: [it(e.name), /* @__PURE__ */ (0, X.jsx)("tspan", {
								x: O[e.side],
								dy: 15,
								children: e.side === "source" ? e.value.toLocaleString() : `${e.share.toFixed(1)}%`
							})]
						})]
					}, e.id)) })]
				})
			}),
			/* @__PURE__ */ (0, X.jsxs)("footer", {
				className: "flex justify-between gap-3 text-caption-1-regular text-text-secondary max-sm:hidden",
				children: [/* @__PURE__ */ (0, X.jsx)("span", { children: H("manage:tasteCharts.sourceSites") }), /* @__PURE__ */ (0, X.jsx)("span", { children: H("manage:tasteCharts.creatorsLeadShare") })]
			})
		]
	});
}
// src/react/taste/browser-sources.tsx
var la = "flex min-w-0 items-center gap-3 rounded-xl bg-background-primary-default p-3";
function ua({ browsers: e, sources: t, range: n, children: r }) {
	let [i, a] = (0, W.useState)(!1), [o, c] = (0, W.useState)(""), [l, u] = (0, W.useState)(""), d = Cn({
		mutationFn: (e) => Je(e, n),
		onSuccess: (e) => {
			B.setQueryData(on(n), e.dashboard), a(!1), c(""), u("");
		}
	});
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: `${We()} flex flex-col gap-4`,
		"aria-label": H("manage:tasteSources.dataSources"),
		children: [
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, X.jsx)("h3", {
					className: "text-title-2-medium text-text-primary",
					children: H("manage:tasteSources.dataSources")
				}), /* @__PURE__ */ (0, X.jsx)(s, {
					variant: "secondary",
					onClick: () => a(!0),
					disabled: i,
					children: H("manage:tasteSources.addBrowser")
				})]
			}),
			d.error ? /* @__PURE__ */ (0, X.jsx)(P, {
				tone: "error",
				children: R(d.error)
			}) : null,
			i ? /* @__PURE__ */ (0, X.jsxs)("form", {
				className: "flex flex-col gap-3",
				onSubmit: (e) => {
					e.preventDefault(), d.isPending || d.mutate({
						operation: "add",
						name: o,
						path: l
					});
				},
				children: [
					/* @__PURE__ */ (0, X.jsx)(M, {
						label: H("manage:tasteSources.browserName"),
						value: o,
						onChange: c,
						maxLength: 80,
						isRequired: !0,
						isDisabled: d.isPending
					}),
					/* @__PURE__ */ (0, X.jsx)(M, {
						label: H("manage:tasteSources.profilePath"),
						value: l,
						onChange: u,
						maxLength: 1024,
						isRequired: !0,
						isDisabled: d.isPending,
						hint: H("manage:tasteSources.profilePathHint")
					}),
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, X.jsx)(s, {
							variant: "ghost",
							disabled: d.isPending,
							onClick: () => {
								a(!1), d.reset();
							},
							children: H("manage:shared.cancel")
						}), /* @__PURE__ */ (0, X.jsx)(s, {
							type: "submit",
							variant: "secondary",
							disabled: !o.trim() || !l.trim(),
							...F(d.isPending),
							children: H("manage:shared.add")
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "inline-grid w-full min-w-0 gap-2 sm:grid-cols-2",
				children: [r, e.map((e) => {
					let n = t.filter((t) => e.source_keys?.includes(t.source_key)), r = n.reduce((e, t) => e + (t.visits || 0), 0), i = n.reduce((e, t) => e + (t.bookmarks || 0), 0);
					return /* @__PURE__ */ (0, X.jsxs)("div", {
						"data-taste-source": "browser",
						className: la,
						children: [
							/* @__PURE__ */ (0, X.jsx)("span", {
								className: "inline-grid size-8 shrink-0 place-items-center rounded-lg text-text-secondary",
								children: /* @__PURE__ */ (0, X.jsx)(qn, { name: e.name })
							}),
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: "flex min-w-0 grow flex-col gap-0.5",
								children: [
									/* @__PURE__ */ (0, X.jsx)("b", {
										className: "text-body-2-medium break-words text-text-primary",
										children: e.name
									}),
									/* @__PURE__ */ (0, X.jsx)("span", {
										className: "break-all text-caption-1-regular text-text-secondary",
										children: e.path
									}),
									/* @__PURE__ */ (0, X.jsx)("span", {
										className: "text-caption-1-regular text-text-secondary",
										children: e.enabled ? e.available ? H("manage:tasteSources.profileCount", { count: e.profiles }) : H("manage:tasteSources.profileUnavailable") : H("manage:tasteSources.readingStopped")
									}),
									n.length ? /* @__PURE__ */ (0, X.jsxs)("span", {
										className: "text-caption-1-regular text-text-secondary",
										children: [
											H("manage:tasteSources.historyCount", { count: r }),
											" · ",
											H("manage:tasteSources.bookmarkCount", { count: i })
										]
									}) : null
								]
							}),
							/* @__PURE__ */ (0, X.jsxs)("span", {
								className: "flex shrink-0 gap-1",
								children: [/* @__PURE__ */ (0, X.jsx)(s, {
									variant: "secondary",
									size: "small",
									...F(d.isPending),
									iconOnly: !0,
									leadingIcon: e.enabled ? de : j,
									"aria-label": `${e.enabled ? H("manage:tasteSources.stopReading") : H("manage:customSources.enable")} ${e.name}`,
									onClick: () => {
										e.enabled ? Ye({
											title: H("manage:tasteSources.stopReadingTitle", { browser: e.name }),
											body: H("manage:tasteSources.stopReadingBody"),
											confirmLabel: H("manage:tasteSources.stopReading"),
											onConfirm: () => d.mutateAsync({
												operation: "disable",
												id: e.id
											})
										}) : d.mutate({
											operation: "enable",
											id: e.id
										});
									}
								}), /* @__PURE__ */ (0, X.jsx)(s, {
									variant: "secondary",
									size: "small",
									iconOnly: !0,
									leadingIcon: w,
									...F(d.isPending),
									"aria-label": H("manage:tasteSources.deleteBrowserTitle", { browser: e.name }),
									onClick: () => {
										Ye({
											title: H("manage:tasteSources.deleteBrowserTitle", { browser: e.name }),
											body: H("manage:tasteSources.deleteBrowserBody"),
											confirmLabel: H("manage:tasteSources.deleteBrowser"),
											danger: !0,
											holdToConfirm: !0,
											onConfirm: () => d.mutateAsync({
												operation: "delete_browser",
												id: e.id
											})
										});
									}
								})]
							})
						]
					}, e.id);
				})]
			})
		]
	});
}
// src/react/taste/taste-page.tsx
var da = 10, fa = Xe(se, ce, "text-body-2-medium"), pa = `${We()} flex flex-col gap-4`, ma = "rounded-xl bg-background-primary-default p-3", ha = H("manage:taste.readHistoryTooltip"), ga = H("manage:taste.noSourceHint"), _a = H("manage:taste.noLeadHint"), va = H("manage:taste.noCategoryHint"), ya = H("manage:taste.gapHint"), ba = H("manage:taste.noBrowserTagHint"), xa = H("manage:taste.noBrowserCreatorHint"), Sa = H("manage:taste.noDomainHint"), Ca = H("manage:taste.noPeachTagHint"), wa = H("manage:taste.noPeachCreatorHint"), Ta = H("manage:taste.noPeachActressHint"), Ea = H("manage:taste.guideLocal"), Da = H("manage:taste.guideRemote"), Oa = H("manage:taste.guideRefresh"), ka = H("manage:taste.removeSourceBody"), Aa = "peach-taste-guide-dismissed", ja = "\0", Ma = (e, t) => {
	let [n = "", r = ""] = e.split(ja);
	return /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
		n,
		t,
		r
	] });
}, Na = (0, W.createContext)(/* @__PURE__ */ (0, X.jsx)(c, {
	size: "small",
	href: "/",
	children: H("manage:shared.browseCollection")
}));
function Pa() {
	return (0, W.useContext)(Na);
}
function $({ icon: e, term: t, figure: n, detail: r, detailTitle: i, accent: a }) {
	return /* @__PURE__ */ (0, X.jsx)(Nn, {
		icon: e,
		label: t,
		figure: n,
		accent: a,
		meta: r,
		hint: i && i !== r ? i : void 0
	});
}
function Fa({ name: e, domain: t }) {
	return /* @__PURE__ */ (0, X.jsxs)("span", {
		className: "relative inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-background-tertiary-default text-caption-1-medium text-text-secondary",
		children: [tt(e).toUpperCase(), /* @__PURE__ */ (0, X.jsx)(re, {
			src: Zt({ domain: t }),
			alt: "",
			loading: "lazy",
			width: 20,
			height: 20,
			className: "absolute size-5 object-contain"
		})]
	});
}
function Ia({ html: e }) {
	return /* @__PURE__ */ (0, X.jsx)("span", {
		className: `relative inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-secondary ${ie}`,
		dangerouslySetInnerHTML: { __html: e }
	});
}
function La({ rows: e, kind: t, visual: n, empty: r, onSignal: i }) {
	if (!e.length) return /* @__PURE__ */ (0, X.jsx)(te, {
		size: "compact",
		icon: Nt,
		title: H("manage:taste.notEnoughData"),
		actions: /* @__PURE__ */ (0, X.jsx)(Pa, {}),
		children: r
	});
	let a = Lt(e);
	return /* @__PURE__ */ (0, X.jsx)(In, {
		previewCount: da,
		className: "inline-grid w-full gap-x-7 gap-y-2 sm:grid-cols-2",
		children: e.map((e, r) => {
			let o = !!t && !!e.peach_items, s = String(e.source_domain || ""), c = /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
				/* @__PURE__ */ (0, X.jsx)("svg", {
					viewBox: "0 0 100 1",
					preserveAspectRatio: "none",
					"aria-hidden": !0,
					className: "absolute inset-0 -z-10 size-full overflow-hidden rounded-lg opacity-15",
					children: /* @__PURE__ */ (0, X.jsx)("rect", {
						width: a[r],
						height: 1,
						className: "fill-chart-4"
					})
				}),
				/* @__PURE__ */ (0, X.jsx)("span", {
					className: "w-6 shrink-0 text-caption-1-regular tabular-nums text-text-secondary",
					children: r + 1
				}),
				n === "domain" ? /* @__PURE__ */ (0, X.jsx)(Fa, {
					name: e.name,
					domain: e.name
				}) : null,
				n === "creator" && !e.entity_id && !e.has_avatar && s ? /* @__PURE__ */ (0, X.jsx)(Fa, {
					name: e.name,
					domain: s
				}) : null,
				n !== "none" && n !== "domain" && (e.entity_id || e.has_avatar || !s) ? /* @__PURE__ */ (0, X.jsx)(Ia, { html: He(e.name, e.entity_id ? {
					id: e.entity_id,
					has_image: !!e.has_image,
					image_version: e.image_version,
					avatar_focus: e.avatar_focus,
					avatar_stand_in: e.avatar_stand_in
				} : null, e.has_avatar ? e.representative_asset_id ?? null : null, n === "creator" ? "creator" : t || "performer") }) : null,
				/* @__PURE__ */ (0, X.jsxs)("span", {
					className: "flex min-w-0 grow flex-col gap-0.5",
					children: [/* @__PURE__ */ (0, X.jsx)("b", {
						className: "min-w-0 text-body-medium break-words text-text-primary",
						children: e.name
					}), /* @__PURE__ */ (0, X.jsx)("small", {
						className: "text-caption-1-regular text-text-secondary",
						children: It(e)
					})]
				}),
				o ? /* @__PURE__ */ (0, X.jsx)(Pt, {
					"aria-hidden": !0,
					className: "size-4 shrink-0 text-text-tertiary"
				}) : null
			] }), l = "relative isolate flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left";
			return /* @__PURE__ */ (0, X.jsx)("li", {
				className: "min-w-0",
				children: o ? /* @__PURE__ */ (0, X.jsx)("button", {
					type: "button",
					onClick: () => i(t, e.name),
					className: `${l} cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring`,
					children: c
				}) : /* @__PURE__ */ (0, X.jsx)("div", {
					className: l,
					children: c
				})
			}, `${e.name}:${r}`);
		})
	});
}
function Ra({ label: e, panels: i, onSignal: a }) {
	return /* @__PURE__ */ (0, X.jsxs)(r, {
		className: `${We({ padding: "none" })} flex flex-col`,
		children: [/* @__PURE__ */ (0, X.jsx)("div", {
			className: "px-4 pt-3",
			children: /* @__PURE__ */ (0, X.jsx)(be, {
				"aria-label": e,
				className: ve,
				children: i.map((e) => /* @__PURE__ */ (0, X.jsx)(n, {
					id: e.id,
					className: _e,
					children: e.name
				}, e.id))
			})
		}), i.map((e) => /* @__PURE__ */ (0, X.jsx)(t, {
			id: e.id,
			className: "px-4 pt-3.5 pb-4",
			children: /* @__PURE__ */ (0, X.jsx)(La, {
				...e.props,
				onSignal: a
			})
		}, e.id))]
	});
}
function za({ data: e, onSignal: t, navigate: n }) {
	let r = e.analysis;
	if (!r?.headline) return null;
	let i = r.confidence || {}, a = [...(r.explore || []).map((e) => ({
		key: `tag:${e.tag}`,
		title: I(e, "title"),
		detail: I(e, "detail"),
		act: () => t("tag", e.tag)
	})), ...(r.next_steps || []).map((e) => ({
		key: `route:${e.route}`,
		title: I(e, "title"),
		detail: I(e, "detail"),
		act: () => n(e.route)
	}))];
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: pa,
		"aria-label": H("manage:taste.summary"),
		children: [
			/* @__PURE__ */ (0, X.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, X.jsx)("h3", {
						className: "text-title-2-medium text-text-primary",
						children: H("manage:taste.summary")
					}),
					/* @__PURE__ */ (0, X.jsx)("p", {
						className: "max-w-prose text-title-2-regular wrap-anywhere text-text-primary",
						children: I(r, "headline")
					}),
					/* @__PURE__ */ (0, X.jsxs)("p", {
						className: "flex flex-wrap items-center gap-2 text-body-2-regular text-text-secondary",
						children: [/* @__PURE__ */ (0, X.jsx)("i", {
							"aria-hidden": !0,
							className: `size-2 shrink-0 rounded-full ${i.level === "high" ? "bg-status-lime-text" : i.level === "medium" ? "bg-status-yellow-text" : "bg-text-tertiary"}`
						}), /* @__PURE__ */ (0, X.jsx)("span", {
							className: "min-w-0 wrap-anywhere",
							children: I(i, "label") || H("manage:taste.stillLearning")
						})]
					})
				]
			}),
			r.points?.length ? /* @__PURE__ */ (0, X.jsx)("div", {
				className: "inline-grid w-full gap-3 sm:grid-cols-2",
				children: r.points.map((e) => /* @__PURE__ */ (0, X.jsxs)("div", {
					className: `flex min-w-0 flex-col gap-1 ${ma}`,
					children: [/* @__PURE__ */ (0, X.jsx)("span", {
						className: "text-caption-1-regular text-text-secondary",
						children: I(e, "label")
					}), /* @__PURE__ */ (0, X.jsx)("b", {
						className: "text-body-2-medium break-words text-text-primary",
						children: I(e, "text")
					})]
				}, e.label))
			}) : null,
			a.length ? /* @__PURE__ */ (0, X.jsx)("div", {
				className: "flex flex-col gap-2",
				children: a.map((e) => /* @__PURE__ */ (0, X.jsxs)("button", {
					type: "button",
					onClick: e.act,
					className: `flex w-full min-w-0 cursor-pointer items-center gap-3 ${ma} text-left outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring`,
					children: [/* @__PURE__ */ (0, X.jsxs)("span", {
						className: "flex min-w-0 grow flex-col gap-1",
						children: [/* @__PURE__ */ (0, X.jsx)("b", {
							className: "text-body-2-medium wrap-anywhere text-text-primary",
							children: e.title
						}), /* @__PURE__ */ (0, X.jsx)("small", {
							className: "text-caption-1-regular wrap-anywhere text-text-secondary",
							children: e.detail
						})]
					}), /* @__PURE__ */ (0, X.jsx)(Pt, {
						"aria-hidden": !0,
						className: "size-4 shrink-0 text-text-tertiary"
					})]
				}, e.key))
			}) : /* @__PURE__ */ (0, X.jsx)(te, {
				size: "compact",
				icon: Nt,
				title: H("manage:taste.nothingToExplore"),
				actions: /* @__PURE__ */ (0, X.jsx)(c, {
					size: "small",
					href: "/",
					children: H("manage:shared.browseCollection")
				}),
				children: _a
			})
		]
	});
}
function Ba({ onboarding: e, done: t }) {
	let [n, r] = (0, W.useState)(() => {
		try {
			return localStorage.getItem(Aa) === "1";
		} catch {
			return !1;
		}
	});
	return t || n ? null : /* @__PURE__ */ (0, X.jsx)("div", {
		"data-history-guide": "",
		className: "min-w-0 [&_summary]:min-h-9 [&_summary]:w-fit [&_summary]:gap-2",
		children: /* @__PURE__ */ (0, X.jsxs)(T, {
			trailing: !0,
			summary: H("manage:taste.importGuide"),
			defaultOpen: e,
			children: [
				/* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Ea
				}),
				/* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Da
				}),
				/* @__PURE__ */ (0, X.jsxs)("ul", {
					className: "flex list-disc flex-col gap-1 pl-5 text-body-2-regular text-text-secondary",
					children: [/* @__PURE__ */ (0, X.jsx)("li", { children: Ma(H("manage:taste.guideChrome", { link: ja }), /* @__PURE__ */ (0, X.jsxs)("a", {
						href: "https://takeout.google.com/",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "text-text-primary underline-offset-4 hover:underline",
						children: ["Google Takeout", /* @__PURE__ */ (0, X.jsx)(Me, {
							"aria-hidden": !0,
							className: "size-(--icon-inline) shrink-0"
						})]
					})) }), /* @__PURE__ */ (0, X.jsx)("li", { children: Ma(H("manage:taste.guideOther", { link: ja }), /* @__PURE__ */ (0, X.jsxs)("a", {
						href: "https://github.com/purarue/browserexport",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "text-text-primary underline-offset-4 hover:underline",
						children: ["browserexport", /* @__PURE__ */ (0, X.jsx)(Me, {
							"aria-hidden": !0,
							className: "size-(--icon-inline) shrink-0"
						})]
					})) })]
				}),
				/* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Oa
				}),
				/* @__PURE__ */ (0, X.jsx)("span", {
					className: "self-start",
					children: /* @__PURE__ */ (0, X.jsx)(s, {
						variant: "secondary",
						size: "small",
						onClick: () => {
							try {
								localStorage.setItem(Aa, "1");
							} catch {}
							r(!0);
						},
						children: H("manage:shared.skip")
					})
				})
			]
		})
	});
}
function Va({ busy: t, onRefresh: n, onImport: r, onImportBookmarks: i }) {
	let a = (0, W.useRef)(null), [o, c] = (0, W.useState)(!1), l = (e) => {
		c(!1), e();
	};
	return /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
		"data-guide-target": "history-import",
		"data-split-size": "small",
		"data-button-group": !0,
		"data-split-button": !0,
		"data-variant": "primary",
		children: [/* @__PURE__ */ (0, X.jsx)(s, {
			size: "small",
			leadingIcon: ee,
			title: ha,
			onClick: n,
			...F(t),
			children: H("manage:taste.readBrowserHistory")
		}), /* @__PURE__ */ (0, X.jsx)(s, {
			size: "small",
			ref: a,
			iconOnly: !0,
			leadingIcon: Qe,
			"aria-label": H("manage:taste.moreHistoryOptions"),
			"aria-haspopup": "dialog",
			"aria-expanded": o,
			...F(t),
			onClick: () => {
				t || c(!0);
			}
		})]
	}), /* @__PURE__ */ (0, X.jsx)(e, {
		triggerRef: a,
		isOpen: o,
		onOpenChange: c,
		placement: "bottom end",
		offset: 4,
		className: le,
		children: /* @__PURE__ */ (0, X.jsxs)(ue, {
			"aria-label": H("manage:taste.moreHistoryOptions"),
			className: "flex w-52 flex-col gap-1 outline-none",
			children: [
				/* @__PURE__ */ (0, X.jsxs)("button", {
					type: "button",
					className: fa,
					onClick: () => l(n),
					children: [/* @__PURE__ */ (0, X.jsx)(ee, {
						"aria-hidden": !0,
						className: "size-4 shrink-0"
					}), H("manage:taste.readBrowserHistory")]
				}),
				/* @__PURE__ */ (0, X.jsxs)("button", {
					type: "button",
					className: fa,
					onClick: () => l(r),
					children: [/* @__PURE__ */ (0, X.jsx)(ge, {
						"aria-hidden": !0,
						className: "size-4 shrink-0"
					}), H("manage:taste.importHistoryFile")]
				}),
				/* @__PURE__ */ (0, X.jsxs)("button", {
					type: "button",
					className: fa,
					onClick: () => l(i),
					children: [/* @__PURE__ */ (0, X.jsx)(ot, {
						"aria-hidden": !0,
						className: "size-4 shrink-0"
					}), H("manage:taste.importBookmarksFile")]
				})
			]
		})
	})] });
}
function Ha({ sources: e, browsers: t, window: n, toast: r, emptyActions: i }) {
	let a = Cn({
		mutationFn: (e) => zt(e, n),
		onSuccess: (e) => {
			B.setQueryData(on(n), e.dashboard), r(H("manage:taste.sourceRemoved"));
		}
	});
	return /* @__PURE__ */ (0, X.jsxs)(ua, {
		browsers: t,
		sources: e,
		range: n,
		children: [a.error ? /* @__PURE__ */ (0, X.jsx)("div", {
			className: "sm:col-span-2",
			children: /* @__PURE__ */ (0, X.jsx)(P, {
				tone: "error",
				children: R(a.error)
			})
		}) : null, e.length ? /* @__PURE__ */ (0, X.jsx)(X.Fragment, { children: e.filter((e) => !t.some((t) => t.source_keys?.includes(e.source_key))).map((e) => /* @__PURE__ */ (0, X.jsxs)("div", {
			"data-taste-source": "import",
			className: la,
			children: [
				/* @__PURE__ */ (0, X.jsx)("span", {
					className: "inline-grid size-8 shrink-0 place-items-center rounded-lg text-text-secondary",
					children: e.browser === "browserexport" ? /* @__PURE__ */ (0, X.jsx)(ge, {
						"aria-hidden": !0,
						className: "size-4"
					}) : /* @__PURE__ */ (0, X.jsx)(Fe, {
						"aria-hidden": !0,
						className: "size-4"
					})
				}),
				/* @__PURE__ */ (0, X.jsxs)("span", {
					className: "flex min-w-0 grow flex-col gap-0.5",
					children: [/* @__PURE__ */ (0, X.jsx)("b", {
						className: "min-w-0 text-body-2-medium break-words text-text-primary",
						children: e.profile
					}), /* @__PURE__ */ (0, X.jsx)("small", {
						className: "min-w-0 text-caption-1-regular break-words text-text-secondary",
						children: H(e.bookmarks ? "manage:taste.importedBookmarks" : "manage:taste.importedHistory", {
							host: e.host,
							count: Number(e.visits || e.bookmarks || 0)
						})
					})]
				}),
				/* @__PURE__ */ (0, X.jsx)(s, {
					variant: "secondary",
					size: "small",
					"aria-label": H("manage:taste.removeSourceLabel", { source: e.profile }),
					className: "shrink-0",
					iconOnly: !0,
					leadingIcon: w,
					...F(a.isPending),
					onClick: () => {
						a.isPending || Ye({
							title: H("manage:taste.removeSource"),
							body: ka,
							confirmLabel: H("manage:taste.removeSource"),
							holdToConfirm: !0,
							onConfirm: () => a.mutateAsync(e.source_key)
						});
					}
				})
			]
		}, e.source_key)) }) : t.length ? null : /* @__PURE__ */ (0, X.jsx)(te, {
			size: "compact",
			icon: Fe,
			title: H("manage:taste.noSourcesTitle"),
			actions: i,
			children: ga
		})]
	});
}
function Ua(e) {
	let { onSignal: i, navigate: o, toast: l, onboarding: u } = e, [d, f] = (0, W.useState)("all"), [p, m] = (0, W.useState)("browser"), h = (0, W.useRef)(null), g = (0, W.useRef)(null), _ = Tn({
		queryKey: on(d),
		queryFn: ({ signal: e }) => $e(d, e),
		placeholderData: Ot,
		refetchInterval: sn
	}), { job: v, running: y, outcome: b, start: x } = gn({
		queryKey: Ee,
		queryFn: ({ signal: e }) => et(e),
		start: () => $t(d),
		taskKey: De,
		onFinish: (e) => {
			e.status !== "failed" && (B.invalidateQueries({ queryKey: ["taste"] }), l(e.warnings?.length ? H("manage:taste.partialHistory") : H("manage:taste.analysisUpdated")));
		}
	}), S = Cn({
		mutationFn: (e) => $e(e, void 0, !0),
		onSuccess: (e, t) => {
			B.setQueryData(on(t), e);
		}
	}), [C, w] = (0, W.useState)(null), T = Cn({
		mutationFn: (e) => bt(e, w),
		onSuccess: (e) => {
			B.setQueryData(on("all"), e.dashboard), f("all"), l(H("manage:taste.dataImported"));
		}
	}), E = (e) => {
		T.isPending || (T.reset(), w(null), T.mutate(e));
	}, ee = (e) => {
		let t = e.currentTarget.files?.[0];
		e.currentTarget.value = "", t && E(t);
	}, D = () => {
		y || x.isPending || (x.reset(), x.mutate());
	}, O = _.data;
	if (_.isPending) return /* @__PURE__ */ (0, X.jsx)("div", {
		role: "status",
		"aria-label": H("shell:spinner.loading"),
		dangerouslySetInnerHTML: { __html: cn() }
	});
	if (!O) return /* @__PURE__ */ (0, X.jsx)(Un, { children: /* @__PURE__ */ (0, X.jsx)(P, {
		tone: "error",
		title: H("manage:taste.loadFailedTitle"),
		children: _.error ? R(_.error) : H("manage:taste.loadFailedBody")
	}) });
	let k = O.summary || {}, A = O.coverage || {}, j = O.rankings || {}, re = O.storage || {}, M = rn(j.browser_categories || []), ie = Ft(M).length > 0, ae = O.gaps || [], N = A.tagged || 0, oe = A.identified || 0, se = x.error ? R(x.error) : T.error ? R(T.error) : S.error ? R(S.error) : b?.status === "failed" ? Et(b, "error") || H("manage:taste.readNotFound") : "", ce = /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex flex-wrap justify-center gap-2",
		children: [/* @__PURE__ */ (0, X.jsx)(s, {
			variant: "secondary",
			...F(y || x.isPending || T.isPending),
			onClick: D,
			children: H("manage:taste.readBrowserHistory")
		}), /* @__PURE__ */ (0, X.jsx)(s, {
			variant: "secondary",
			...F(T.isPending),
			onClick: () => h.current?.click(),
			children: H("manage:taste.importHistoryFile")
		})]
	});
	return /* @__PURE__ */ (0, X.jsx)(Un, { children: /* @__PURE__ */ (0, X.jsxs)(Na, {
		value: d === "all" ? p === "peach" ? /* @__PURE__ */ (0, X.jsx)(c, {
			size: "small",
			variant: "secondary",
			href: "/",
			children: H("manage:shared.browseCollection")
		}) : ce : /* @__PURE__ */ (0, X.jsx)(s, {
			size: "small",
			variant: "secondary",
			onClick: () => f("all"),
			children: H("manage:taste.viewAllTime")
		}),
		children: [
			/* @__PURE__ */ (0, X.jsxs)(r, {
				selectedKey: p,
				onSelectionChange: (e) => m(String(e)),
				className: "flex flex-col gap-5",
				children: [
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, X.jsxs)(be, {
							"aria-label": H("manage:taste.evidenceLabel"),
							className: ve,
							children: [/* @__PURE__ */ (0, X.jsx)(n, {
								id: "peach",
								className: _e,
								children: H("manage:taste.peachActivity")
							}), /* @__PURE__ */ (0, X.jsx)(n, {
								id: "browser",
								className: _e,
								children: H("manage:taste.browserHistory")
							})]
						}), /* @__PURE__ */ (0, X.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, X.jsx)(xe, {
								"aria-label": H("manage:taste.rangeLabel"),
								selectedKey: d,
								onSelectionChange: (e) => {
									e !== null && f(String(e));
								},
								children: Oe.map(([e, t]) => /* @__PURE__ */ (0, X.jsx)(Se, {
									id: e,
									children: t
								}, e))
							}), /* @__PURE__ */ (0, X.jsxs)(ne, {
								label: H("manage:taste.importHistoryFile"),
								disabled: T.isPending || y || x.isPending,
								compact: !0,
								onFile: E,
								children: [
									/* @__PURE__ */ (0, X.jsx)(Va, {
										busy: y || x.isPending || T.isPending,
										onRefresh: D,
										onImport: () => h.current?.click(),
										onImportBookmarks: () => g.current?.click()
									}),
									/* @__PURE__ */ (0, X.jsx)("input", {
										ref: h,
										type: "file",
										tabIndex: -1,
										"aria-hidden": !0,
										className: "hidden",
										onChange: ee
									}),
									/* @__PURE__ */ (0, X.jsx)("input", {
										ref: g,
										type: "file",
										tabIndex: -1,
										"aria-hidden": !0,
										className: "hidden",
										"data-bookmark-import": !0,
										onChange: ee
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, X.jsx)(Ba, {
						onboarding: u,
						done: !!(k.history_sources || O.updated_at)
					}),
					/* @__PURE__ */ (0, X.jsxs)("div", {
						"aria-live": "polite",
						className: "flex flex-col gap-3 empty:hidden",
						children: [
							y ? /* @__PURE__ */ (0, X.jsx)(ke, {
								kind: Re("taste-refresh"),
								label: Et(v, "message") || H("manage:taste.refreshing"),
								value: v?.checked,
								total: v?.total
							}) : null,
							T.isPending && (C?.sent ? /* @__PURE__ */ (0, X.jsx)(ke, {
								kind: "gather",
								label: H("manage:taste.importing")
							}) : /* @__PURE__ */ (0, X.jsx)("div", {
								className: "rounded-2lg bg-background-tertiary-default px-4 py-3",
								children: /* @__PURE__ */ (0, X.jsx)(je, {
									reading: C,
									label: /* @__PURE__ */ (0, X.jsxs)("span", {
										className: "inline-flex items-center gap-2",
										children: [/* @__PURE__ */ (0, X.jsx)(a, { kind: "linear-dots" }), H("manage:taste.uploading")]
									})
								})
							})),
							!_.isPlaceholderData && O.stale && O.error ? /* @__PURE__ */ (0, X.jsx)(P, {
								tone: "error",
								action: /* @__PURE__ */ (0, X.jsx)(s, {
									variant: "secondary",
									size: "small",
									...F(S.isPending),
									onClick: () => S.mutate(d),
									children: H("manage:shared.retryNow")
								}),
								children: H("manage:taste.updateFailedStale", {
									time: ln(O.computed_at),
									error: Yt(O.message_code ?? "", O.error, O.message_params)
								})
							}) : !_.isPlaceholderData && O.stale ? /* @__PURE__ */ (0, X.jsx)(ke, {
								kind: Re("taste-refresh"),
								label: H("manage:taste.updatingStale", { time: ln(O.computed_at) })
							}) : null,
							se ? /* @__PURE__ */ (0, X.jsx)(P, {
								tone: "error",
								children: se
							}) : null,
							b?.warnings?.length ? /* @__PURE__ */ (0, X.jsx)(P, {
								tone: "warning",
								children: Xt(b.warnings, b.warning_codes, b.warning_params).join(H("shell:format.semicolonSeparator"))
							}) : null
						]
					}),
					_.isPlaceholderData ? /* @__PURE__ */ (0, X.jsx)(t, {
						id: p,
						children: /* @__PURE__ */ (0, X.jsx)("div", {
							role: "status",
							"aria-label": H("shell:spinner.loading"),
							"aria-busy": "true",
							className: ye,
							children: [
								0,
								1,
								2,
								3
							].map((e) => /* @__PURE__ */ (0, X.jsx)("div", {
								"aria-hidden": "true",
								className: "skeleton-sheen h-28 rounded-2xl"
							}, e))
						})
					}) : /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsxs)(t, {
						id: "browser",
						className: "flex flex-col gap-5",
						children: [
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: ye,
								children: [
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 0,
										icon: fn,
										term: H("manage:tasteSkeleton.browsingHistory"),
										figure: Number(k.history_visits || 0).toLocaleString(),
										detail: vt(k),
										detailTitle: k.range_start && k.range_end ? `${nn(k.range_start)}—${nn(k.range_end)}` : void 0
									}),
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 1,
										icon: kt,
										term: H("manage:tasteSkeleton.tasteDimensions"),
										figure: M.length.toLocaleString(),
										detail: M[0]?.name || H("manage:taste.noTopDimension")
									}),
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 2,
										icon: Nt,
										term: H("manage:tasteSkeleton.browsingLeads"),
										figure: ae.length.toLocaleString(),
										detail: ae[0]?.name || H("manage:taste.noBrowsingLeads")
									}),
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 3,
										icon: ot,
										term: H("manage:taste.bookmarks"),
										figure: Number(k.bookmarks || 0).toLocaleString(),
										detail: H("manage:taste.privateExports", {
											count: Number(re.exports || 0),
											size: at(re.bytes || 0)
										})
									})
								]
							}),
							/* @__PURE__ */ (0, X.jsxs)("section", {
								className: ie ? `${pa} md:flex-row md:gap-6` : pa,
								"aria-label": H("manage:taste.browsingProfile"),
								children: [/* @__PURE__ */ (0, X.jsxs)("div", {
									className: ie ? "flex shrink-0 flex-col gap-2 pb-5 md:w-80 md:pr-6 md:pb-0" : "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1",
									children: [
										/* @__PURE__ */ (0, X.jsx)("span", {
											className: "text-caption-1-regular text-text-secondary",
											children: H("manage:taste.browsingProfile")
										}),
										ie ? /* @__PURE__ */ (0, X.jsx)(oa, {
											rows: M,
											label: H("manage:taste.topDimensions")
										}) : null,
										/* @__PURE__ */ (0, X.jsx)("small", {
											className: "text-caption-1-regular text-text-secondary",
											children: O.updated_at ? H("manage:taste.updatedAt", { date: nn(O.updated_at) }) : H("manage:taste.historyNotFetched")
										})
									]
								}), /* @__PURE__ */ (0, X.jsx)("div", {
									className: "flex min-w-0 grow flex-col",
									children: M.length ? /* @__PURE__ */ (0, X.jsx)(sa, {
										rows: M,
										label: H("manage:taste.dimensionRanking")
									}) : /* @__PURE__ */ (0, X.jsx)(te, {
										size: "compact",
										icon: Nt,
										title: H("manage:taste.noDimensions"),
										actions: /* @__PURE__ */ (0, X.jsx)(Pa, {}),
										children: va
									})
								})]
							}),
							/* @__PURE__ */ (0, X.jsx)(Pn, {
								activity: O.activity,
								title: H("manage:taste.browsingActivity"),
								dailyTitle: H("manage:taste.dailyActivity"),
								words: {
									unit: (e) => H("manage:taste.siteVisitsUnit", { count: e }),
									series: H("manage:taste.visitsSeries"),
									cell: (e) => H("manage:taste.visitsCell", { count: e })
								},
								tone: 4,
								empty: H("manage:taste.noVisitsHint")
							}),
							/* @__PURE__ */ (0, X.jsx)(ca, { flows: O.creator_flows }),
							/* @__PURE__ */ (0, X.jsx)(Ra, {
								label: H("manage:taste.browserDimensions"),
								onSignal: i,
								panels: [
									{
										id: "tags",
										name: H("manage:shared.tags"),
										props: {
											rows: j.browser_tags || [],
											kind: "tag",
											visual: "none",
											empty: ba
										}
									},
									{
										id: "creators",
										name: H("manage:shared.creators"),
										props: {
											rows: j.browser_creators || [],
											kind: "creator",
											visual: "creator",
											empty: xa
										}
									},
									{
										id: "performers",
										name: H("manage:shared.actresses"),
										props: {
											rows: j.browser_performers || [],
											kind: "performer",
											visual: "entity",
											empty: H("manage:taste.noActressHistory")
										}
									},
									{
										id: "domains",
										name: H("manage:taste.topSites"),
										props: {
											rows: j.domains || [],
											kind: "",
											visual: "domain",
											empty: Sa
										}
									},
									{
										id: "gaps",
										name: H("manage:tasteSkeleton.browsingLeads"),
										props: {
											rows: ae,
											kind: "",
											visual: "none",
											empty: ya
										}
									}
								]
							})
						]
					}), /* @__PURE__ */ (0, X.jsxs)(t, {
						id: "peach",
						className: "flex flex-col gap-5",
						children: [
							/* @__PURE__ */ (0, X.jsxs)("div", {
								className: ye,
								children: [
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 0,
										icon: Ne,
										term: H("manage:taste.watchedInPeach"),
										figure: Number(k.peach_items || 0).toLocaleString(),
										detail: an(k.peach_seconds || 0)
									}),
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 1,
										icon: Le,
										term: H("manage:shared.like"),
										figure: Number(k.liked || 0).toLocaleString()
									}),
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 2,
										icon: Ue,
										term: H("manage:taste.disliked"),
										figure: Number(k.disliked || 0).toLocaleString()
									}),
									/* @__PURE__ */ (0, X.jsx)($, {
										accent: 3,
										icon: kt,
										term: H("manage:taste.tagged"),
										figure: N.toLocaleString()
									})
								]
							}),
							/* @__PURE__ */ (0, X.jsxs)("section", {
								className: `${pa} md:flex-row md:gap-6`,
								"aria-label": H("manage:taste.peachViewing"),
								children: [/* @__PURE__ */ (0, X.jsxs)("div", {
									className: "flex shrink-0 flex-col gap-0.5 pb-5 md:w-72 md:pr-6 md:pb-0",
									children: [
										/* @__PURE__ */ (0, X.jsx)("span", {
											className: "text-caption-1-regular text-text-secondary",
											children: H("manage:taste.peachViewing")
										}),
										/* @__PURE__ */ (0, X.jsx)("b", {
											className: "text-display-4-medium tabular-nums text-text-primary",
											children: Number(k.peach_items || 0).toLocaleString()
										}),
										/* @__PURE__ */ (0, X.jsx)("span", {
											className: "text-body-2-regular text-text-secondary",
											children: H("manage:taste.watchedOrRatedUnit", { count: Number(k.peach_items || 0) })
										})
									]
								}), /* @__PURE__ */ (0, X.jsxs)("div", {
									className: "flex min-w-0 grow flex-col",
									children: [/* @__PURE__ */ (0, X.jsx)(Wa, {
										term: H("manage:taste.tagged"),
										value: N,
										rest: A.untagged || 0
									}), /* @__PURE__ */ (0, X.jsx)(Wa, {
										term: H("manage:taste.identified"),
										value: oe,
										rest: A.unidentified || 0
									})]
								})]
							}),
							/* @__PURE__ */ (0, X.jsx)(Ra, {
								label: H("manage:taste.peachDimensions"),
								onSignal: i,
								panels: [
									{
										id: "tags",
										name: H("manage:shared.tags"),
										props: {
											rows: j.peach_tags || [],
											kind: "tag",
											visual: "none",
											empty: Ca
										}
									},
									{
										id: "creators",
										name: H("manage:shared.creators"),
										props: {
											rows: j.peach_creators || [],
											kind: "creator",
											visual: "creator",
											empty: wa
										}
									},
									{
										id: "performers",
										name: H("manage:shared.actresses"),
										props: {
											rows: j.peach_performers || [],
											kind: "performer",
											visual: "entity",
											empty: Ta
										}
									}
								]
							})
						]
					})] })
				]
			}),
			/* @__PURE__ */ (0, X.jsx)(za, {
				data: O,
				onSignal: i,
				navigate: o
			}),
			/* @__PURE__ */ (0, X.jsx)(Ha, {
				sources: O.sources || [],
				browsers: O.browsers || [],
				window: d,
				toast: l,
				emptyActions: ce
			})
		]
	}) });
}
function Wa({ term: e, value: t, rest: n }) {
	let r = Math.max(t + n, 1);
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex flex-col gap-1.5 border-b border-separator-border py-3 last:border-b-0",
		children: [/* @__PURE__ */ (0, X.jsxs)("p", {
			className: "flex items-baseline justify-between gap-3 text-body-2-regular text-text-primary",
			children: [/* @__PURE__ */ (0, X.jsx)("span", { children: e }), /* @__PURE__ */ (0, X.jsxs)("b", {
				className: "text-body-2-medium tabular-nums",
				children: [t.toLocaleString(), /* @__PURE__ */ (0, X.jsx)("span", {
					className: "ml-1.5 text-caption-1-regular text-text-secondary",
					children: H("manage:taste.remainingCount", { count: n })
				})]
			})]
		}), /* @__PURE__ */ (0, X.jsx)(me, {
			meter: !0,
			label: H("manage:shared.termProgress", {
				term: e,
				value: t.toLocaleString(),
				total: r.toLocaleString()
			}),
			value: t,
			max: r
		})]
	});
}
export { Aa as TASTE_GUIDE_KEY, Ua as TastePage };

//# debugId=99a6f29c-8155-45d4-95f9-6f2f1c1c4c9e