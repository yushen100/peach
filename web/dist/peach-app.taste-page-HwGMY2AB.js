(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "1f040bca-4311-4c8a-a042-4ae4c65f546e", e._sentryDebugIdIdentifier = "sentry-dbid-1f040bca-4311-4c8a-a042-4ae4c65f546e");
	} catch {}
})();
import { $542a13ca2fa5b484$export$5b6b19405a83ff9d as e, $b4f18e3395fe64d7$export$3d96ec278d3efce4 as t, $b4f18e3395fe64d7$export$3e41faf802a29e71 as n, $b4f18e3395fe64d7$export$b2539bed5023c21c as r, ActivePoints as i, ActivityMotion as a, AnimatedItems as o, Button as s, ButtonLink as c, CHART_CARD as l, CHART_COLORS as u, CartesianLabelListContextProvider as d, CategoryTick as f, ChartBackground as p, ChartContainer as m, ChartHead as h, ChartLegend as g, ChartLegendContent as _, ChartTip as v, ChartTooltip as y, ChartTooltipContent as b, DataLabelColorsContextProvider as x, DataLabelThemeContextProvider as S, DefaultZIndexes as C, DeleteIcon as w, Disclosure as T, Dots as E, E3 as ee, EmptyState as te, EvilBarChart as D, FLOW_LABEL_X as O, FLOW_VIEWBOX as k, FileDropArea as ne, FillObjectDefinition as re, Gg as A, ImageWithFallback as ie, Input as j, LEGACY_AVATAR_IMG as ae, LabelListFromLabelProp as oe, Layer as M, LoadingIndicator as se, MENU_ITEM as ce, MENU_ITEM_INTERACTIVE as le, MENU_POPOVER_SURFACE as ue, MenuDialog as de, Note as N, OV as fe, PolarLabelContextProvider as pe, PolarLabelFromLabelProp as me, Progress as he, RegisterGraphicalItemId as ge, Rf as _e, SEGMENT as ve, SEGMENTED_TRACK as ye, STAT_STRIP as be, SegmentedTabList as xe, Select$1 as Se, SelectItem$1 as Ce, SetPolarGraphicalItem as we, SetPolarLegendPayload as Te, SetTooltipEntrySettings as Ee, TASTE_REFRESH_KEY as De, TASTE_REFRESH_TASK as Oe, TASTE_WINDOWS as ke, TaskProgress as Ae, Text as je, UploadProgress as Me, Wt as Ne, Xt as Pe, ZIndexLayer as Fe, _8 as Ie, __toESM as Le, aB as Re, activityKind as ze, adaptEventsOfChild as Be, addRadiusAxis as Ve, arrayTooltipSearcher as He, avatarInner as Ue, busyProps as P, cB as We, cardClass as Ge, categoryAxisWidth as Ke, clsx as F, cn as qe, codedText as I, configureTasteBrowser as Je, confirmModal as Ye, createSelector as L, cx as Xe, defaultPolarRadiusAxisProps as Ze, errorMessage as R, f1 as Qe, fetchTaste as $e, fetchTasteJob as et, firstGrapheme as tt, fitLabel as nt, flowGraph as rt, flowLabel as it, fmtSize as at, g4 as ot, getAxisTypeBasedOnLayout as st, getBandSizeOfAxis as ct, getClassNameFromUnknown as lt, getColorsCount as ut, getDotSymbol as dt, getFillUrl as ft, getLegendPayloadDot as pt, getPercentValue as mt, getSeriesFillId as ht, getTooltipNameProp as gt, getValueByDataKey as _t, historySpan as vt, identity as yt, importTasteExport as bt, interpolate as xt, isArrayLike as St, isCategoricalAxis as Ct, isNullish as wt, iteratee as Tt, jobText as Et, joinList as Dt, keepPreviousData as Ot, mM as kt, matchAnimationItems as At, matchByIndex as jt, noop as Mt, polarToCartesian as z, pv as Nt, queryClient as B, r2 as Pt, radarRows as Ft, rankDetail as It, rankShares as Lt, removeRadiusAxis as Rt, removeTasteSource as zt, require_jsx_runtime as Bt, require_react as Vt, resolveDefaultProps as Ht, selectAngleAxis as Ut, selectAngleAxisRangeWithReversed as Wt, selectChartDataAndAlwaysIgnoreIndexes as Gt, selectChartLayout as Kt, selectPolarViewBox as qt, selectRadiusAxis as Jt, serverLabel as Yt, serverLabelList as Xt, siteMarkUrl as Zt, splitFill as Qt, startTasteRefresh as $t, svgPropertiesAndEvents as en, svgPropertiesNoEvents as V, svgPropertiesNoEventsFromUnknown as tn, t as H, tasteDate as nn, tasteDimensions as rn, tasteHours as an, tasteKey as U, tasteRefetchInterval as on, tasteTime as sn, tone as cn, topScores as ln, uo as un, useAnimationCallbacks as dn, useAnimationStartSnapshot as fn, useAppDispatch as pn, useAppSelector as W, useBackgroundJob as mn, useBackwardsCompatibleTheme as hn, useEffectiveDataKey as gn, useFillPaint as _n, useGraphicalItemIdentity as vn, useGraphicalItemThemeFill as yn, useIsPanorama as bn, useMutation as xn, usePolarChartLayout as Sn, useQuery as Cn, useRechartsTheme as wn, useSeriesDataLabelColors as Tn, useSeriesLabelThemeResolver as En, useThemeFillObject as Dn, useThemedActiveStyles as On, useUnthemedColors as kn, withFillColor as An } from "./peach-app.js";
import { SnapshotStat as jn } from "./peach-app.snapshot-stat-BAMk35Rf.js";
import { ActivityHeat as Mn, BAR_DOMAIN as Nn, ExpandableRanking as Pn, PolarAngleAxis as Fn, Polygon as In, barLabel as Ln, selectPolarAngleAxisTicks as Rn, selectPolarAxisScale as zn, selectPolarAxisTicks as Bn } from "./peach-app.expandable-ranking-BJ_4tsz0.js";
import { Page as Vn } from "./peach-app.page-QAncjzM1.js";
import { PolarChart as Hn, defaultPolarChartProps as Un, selectUnfilteredPolarItems as Wn } from "./peach-app.PolarChart-CeCYLBHr.js";
import { BrowserIcon as Gn } from "./peach-app.browser-icon-N9Od-bAf.js";
var Kn = L([(e, t) => Rn(e, "angleAxis", t, !1)], (e) => {
	if (e) return e.map((e) => e.coordinate);
}), qn = L([(e, t) => Bn(e, "radiusAxis", t, !1)], (e) => {
	if (e) return e.map((e) => e.coordinate);
}), G = /* @__PURE__ */ Le(Vt()), Jn = [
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
function Yn(e, t) {
	if (e == null) return {};
	var n, r, i = Xn(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function Xn(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function K() {
	return K = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, K.apply(null, arguments);
}
function Zn(e, t) {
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
		t % 2 ? Zn(Object(n), !0).forEach(function(t) {
			Qn(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Zn(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Qn(e, t, n) {
	return (t = $n(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function $n(e) {
	var t = er(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function er(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var tr = (e, t, n, r) => {
	var i = "";
	return r.forEach((r, a) => {
		var o = z(t, n, e, r);
		i += a ? `L ${o.x},${o.y}` : `M ${o.x},${o.y}`;
	}), i += "Z", i;
}, nr = (e) => {
	var t = e.cx, n = e.cy, r = e.innerRadius, i = e.outerRadius, a = e.polarAngles, o = e.radialLines;
	if (!a || !a.length || !o) return null;
	var s = q({}, V(e));
	return /*#__PURE__*/ G.createElement("g", { className: "recharts-polar-grid-angle" }, a.map((e) => {
		var a = z(t, n, r, e), o = z(t, n, i, e);
		return /*#__PURE__*/ G.createElement("line", K({ key: `line-${e}` }, s, {
			x1: a.x,
			y1: a.y,
			x2: o.x,
			y2: o.y
		}));
	}));
}, rr = (e) => {
	var t = e.cx, n = e.cy, r = e.radius, i = q({}, V(e));
	return /*#__PURE__*/ G.createElement("circle", K({}, i, {
		className: F("recharts-polar-grid-concentric-circle", e.className),
		cx: t,
		cy: n,
		r
	}));
}, ir = (e) => {
	var t = e.radius, n = q({}, V(e));
	return /*#__PURE__*/ G.createElement("path", K({}, n, {
		className: F("recharts-polar-grid-concentric-polygon", e.className),
		d: tr(t, e.cx, e.cy, e.polarAngles)
	}));
}, ar = (e) => {
	var t = e.polarRadius, n = e.gridType;
	if (!t || !t.length) return null;
	var r = Math.max(...t), i = e.fill && e.fill !== "none";
	return /*#__PURE__*/ G.createElement("g", { className: "recharts-polar-grid-concentric" }, i && n === "circle" && /*#__PURE__*/ G.createElement(rr, K({}, e, { radius: r })), i && n !== "circle" && /*#__PURE__*/ G.createElement(ir, K({}, e, { radius: r })), t.map((t, r) => {
		var i = r;
		return n === "circle" ? /*#__PURE__*/ G.createElement(rr, K({ key: i }, e, {
			fill: "none",
			radius: t
		})) : /*#__PURE__*/ G.createElement(ir, K({ key: i }, e, {
			fill: "none",
			radius: t
		}));
	}));
}, or = {
	stroke: "#ccc",
	strokeWidth: 1,
	fill: "none"
}, sr = {
	angleAxisId: 0,
	radiusAxisId: 0,
	gridType: "polygon",
	radialLines: !0,
	zIndex: C.grid
}, cr = (e) => {
	var t = q(q({}, e), {}, { fill: Qt(e.fill).color }), n = hn((e) => An(e.grid), t, or), r = Dn((e) => e.grid), i = _n(e.fill ?? r, n.fill, "recharts-polar-grid-fill"), a = q(q(q({}, t), n), {}, { fill: i.paint }), o = Ht(a, sr), s = o.gridType, c = o.radialLines, l = o.angleAxisId, u = o.radiusAxisId, d = o.cx, f = o.cy, p = o.innerRadius, m = o.outerRadius, h = o.polarAngles, g = o.polarRadius, _ = o.zIndex, v = Yn(o, Jn), y = W(qt), b = W((e) => Kn(e, l)), x = W((e) => qn(e, u)), S = Array.isArray(h) ? h : b, C = Array.isArray(g) ? g : x;
	if (S == null || C == null) return null;
	var w = y?.outerRadius ?? m ?? 0;
	if (w <= 0) return null;
	var T = C.map((e) => mt(e, w)), E = q({
		cx: y?.cx ?? d ?? 0,
		cy: y?.cy ?? f ?? 0,
		innerRadius: y?.innerRadius ?? p ?? 0,
		outerRadius: w,
		polarAngles: S,
		polarRadius: T,
		zIndex: _
	}, v);
	return /*#__PURE__*/ G.createElement(Fe, { zIndex: E.zIndex }, /*#__PURE__*/ G.createElement("g", { className: "recharts-polar-grid" }, i.definition != null && /*#__PURE__*/ G.createElement("defs", null, i.definition), /*#__PURE__*/ G.createElement(ar, K({
		gridType: s,
		radialLines: c
	}, E, {
		polarAngles: S,
		polarRadius: T
	})), /*#__PURE__*/ G.createElement(nr, K({
		gridType: s,
		radialLines: c
	}, E, {
		polarAngles: S,
		polarRadius: T
	}))));
};
cr.displayName = "PolarGrid";
// node_modules/es-toolkit/dist/compat/_internal/toArray.mjs
function lr(e) {
	return Array.isArray(e) ? e : Array.from(e);
}
// node_modules/es-toolkit/dist/compat/math/maxBy.mjs
function ur(e, t = yt) {
	if (e == null) return;
	let n = lr(e);
	if (n.length === 0) return;
	let r = Tt(t), i, a;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], o = r(t, e, n);
		o == null || Number.isNaN(o) || typeof o == "symbol" || (a === void 0 || o > a) && (a = o, i = t);
	}
	return i;
}
// node_modules/es-toolkit/dist/compat/math/minBy.mjs
function dr(e, t = yt) {
	if (e == null) return;
	let n = lr(e);
	if (n.length === 0) return;
	let r = Tt(t), i, a;
	for (let e = 0; e < n.length; e++) {
		let t = n[e], o = r(t, e, n);
		o == null || Number.isNaN(o) || typeof o == "symbol" || (a === void 0 || o < a) && (a = o, i = t);
	}
	return i;
}
// node_modules/recharts/es6/polar/PolarRadiusAxis.js
var fr = ["type"], pr = [
	"cx",
	"cy",
	"angle",
	"axisLine"
], mr = [
	"angle",
	"tickFormatter",
	"stroke",
	"tick"
];
function J() {
	return J = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, J.apply(null, arguments);
}
function hr(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Y(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? hr(Object(n), !0).forEach(function(t) {
			gr(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : hr(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function gr(e, t, n) {
	return (t = _r(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function _r(e) {
	var t = vr(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function vr(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function yr(e, t) {
	if (e == null) return {};
	var n, r, i = br(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function br(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
var xr = "radiusAxis", Sr = { stroke: "#ccc" };
function Cr(e) {
	var t = pn(), n = Sn(), r = (0, G.useMemo)(() => {
		var t = e.type, r = yr(e, fr), i = st(n, "radiusAxis", t);
		if (i != null) return Y(Y({}, r), {}, { type: i });
	}, [e, n]);
	return (0, G.useEffect)(() => r == null ? Mt : (t(Ve(r)), () => {
		t(Rt(r));
	}), [t, r]), null;
}
var wr = (e, t, n, r) => {
	var i = e.coordinate;
	return z(n, r, i, t);
}, Tr = (e) => {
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
}, Er = (e, t, n, r) => {
	var i = ur(r, (e) => e.coordinate || 0);
	return {
		cx: t,
		cy: n,
		startAngle: e,
		endAngle: e,
		innerRadius: dr(r, (e) => e.coordinate || 0)?.coordinate || 0,
		outerRadius: i?.coordinate || 0,
		clockWise: !1
	};
}, Dr = (e, t) => {
	var n = e.cx, r = e.cy, i = e.angle, a = e.axisLine, o = yr(e, pr), s = t.reduce((e, t) => [Math.min(e[0], t.coordinate), Math.max(e[1], t.coordinate)], [1e400, -1e400]), c = z(n, r, s[0], i), l = z(n, r, s[1], i), u = Y(Y(Y({}, V(o)), {}, { fill: "none" }, V(a)), {}, {
		x1: c.x,
		y1: c.y,
		x2: l.x,
		y2: l.y
	});
	return /*#__PURE__*/ G.createElement("line", J({ className: "recharts-polar-radius-axis-line" }, u));
}, Or = (e, t, n) => /*#__PURE__*/ G.isValidElement(e) ? /*#__PURE__*/ G.cloneElement(e, t) : typeof e == "function" ? e(t) : /*#__PURE__*/ G.createElement(je, J({}, t, { className: "recharts-polar-radius-axis-tick-value" }), n), kr = (e, t) => {
	var n = e.angle, r = e.tickFormatter, i = e.stroke, a = e.tick, o = yr(e, mr), s = Tr(e.orientation), c = V(o), l = tn(a), u = t.map((t, o) => {
		var u = wr(t, e.angle, e.cx, e.cy), d = Y(Y(Y(Y({
			textAnchor: s,
			transform: `rotate(${90 - n}, ${u.x}, ${u.y})`
		}, c), {}, {
			stroke: "none",
			fill: i
		}, l), {}, { index: o }, u), {}, { payload: t });
		return /*#__PURE__*/ G.createElement(M, J({
			className: F("recharts-polar-radius-axis-tick", lt(a)),
			key: `tick-${t.coordinate}`
		}, Be(e, t, o)), Or(a, d, r ? r(t.value, o) : t.value));
	});
	return /*#__PURE__*/ G.createElement(M, { className: "recharts-polar-radius-axis-ticks" }, u);
}, Ar = (e) => {
	var t = e.radiusAxisId, n = hn((e) => e.axis, {
		stroke: e.stroke,
		strokeWidth: e.strokeWidth,
		strokeOpacity: e.strokeOpacity,
		strokeDasharray: e.strokeDasharray
	}, Sr), r = W(qt), i = W((e) => zn(e, "radiusAxis", t)), a = W((e) => Bn(e, "radiusAxis", t, !1));
	if (r == null || !a || !a.length || i == null) return null;
	var o = Y(Y(Y({}, e), n), {}, { scale: i }, r), s = o.tick, c = o.axisLine;
	return /*#__PURE__*/ G.createElement(Fe, { zIndex: o.zIndex }, /*#__PURE__*/ G.createElement(M, { className: F("recharts-polar-radius-axis", xr, o.className) }, c && Dr(o, a), s && kr(o, a), /*#__PURE__*/ G.createElement(pe, Er(o.angle, o.cx, o.cy, a), /*#__PURE__*/ G.createElement(me, { label: o.label }), o.children)));
};
function jr(e) {
	var t = Ht(e, Ze);
	return /*#__PURE__*/ G.createElement(G.Fragment, null, /*#__PURE__*/ G.createElement(Cr, {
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
	}), /*#__PURE__*/ G.createElement(Ar, t));
}
jr.displayName = "PolarRadiusAxis";
// node_modules/es-toolkit/dist/array/last.mjs
function Mr(e) {
	return e[e.length - 1];
}
// node_modules/es-toolkit/dist/compat/array/last.mjs
function Nr(e) {
	if (St(e) && e.length !== 0) return Mr(lr(e));
}
// node_modules/recharts/es6/state/selectors/radarSelectors.js
function Pr(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Fr(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Pr(Object(n), !0).forEach(function(t) {
			Ir(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Pr(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Ir(e, t, n) {
	return (t = Lr(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Lr(e) {
	var t = Rr(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function Rr(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var zr = (e, t) => zn(e, "radiusAxis", t), Br = L([zr], (e) => {
	if (e != null) return { scale: e };
}), Vr = L([Jt, zr], (e, t) => {
	if (e != null && t != null) return Fr(Fr({}, e), {}, { scale: t });
}), Hr = (e, t, n, r) => Bn(e, "radiusAxis", t, r), Ur = (e, t, n) => Ut(e, n), Wr = (e, t, n) => zn(e, "angleAxis", n), Gr = L([Ur, Wr], (e, t) => {
	if (e != null && t != null) return Fr(Fr({}, e), {}, { scale: t });
}), Kr = (e, t, n, r) => Bn(e, "angleAxis", n, r), qr = L([
	Ur,
	Wr,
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
}), Jr = (e, t, n, r, i) => i, Yr = L([
	Kt,
	Vr,
	Hr,
	Gr,
	Kr
], (e, t, n, r, i) => Ct(e, "radiusAxis") ? ct(t, n, !1) : ct(r, i, !1)), Xr = L([Wn, Jr], (e, t) => {
	if (e != null) return e.find((e) => e.type === "radar" && t === e.id)?.dataKey;
}), Zr = L([
	Br,
	qr,
	Gt,
	Xr,
	Yr
], (e, t, n, r, i) => {
	var a = n.chartData, o = n.dataStartIndex, s = n.dataEndIndex;
	if (e != null && t != null && a != null && i != null && r != null) return di({
		radiusAxis: e,
		angleAxis: t,
		displayedData: a.slice(o, s + 1),
		dataKey: r,
		bandSize: i
	});
}), Qr = [
	"id",
	"dotFill",
	"unthemedColors"
], $r = [
	"shape",
	"isRange",
	"connectNulls",
	"dotFill",
	"fillObject"
];
function ei() {
	return ei = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, ei.apply(null, arguments);
}
function ti(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function X(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? ti(Object(n), !0).forEach(function(t) {
			ni(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : ti(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function ni(e, t, n) {
	return (t = ri(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function ri(e) {
	var t = ii(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function ii(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function ai(e, t) {
	if (e == null) return {};
	var n, r, i = oi(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function oi(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function si(e, t) {
	return e && e !== "none" ? e : t;
}
var ci = (e, t, n) => {
	var r = e.dataKey, i = e.name, a = e.stroke, o = e.fill, s = e.legendType, c = e.hide, l = e.dot;
	return [{
		inactive: c,
		dataKey: r,
		type: s,
		dot: pt(l, {
			fill: t ?? o,
			stroke: a
		}, !1),
		color: si(a, o),
		fill: n,
		value: gt(i, r),
		payload: e
	}];
}, li = /*#__PURE__*/ G.memo((e) => {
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
			color: si(n, i),
			unit: "",
			graphicalItemId: c,
			ignoreDataEntryColors: !0
		}
	};
	return /*#__PURE__*/ G.createElement(Ee, { tooltipEntrySettings: l });
});
function ui(e) {
	var t = e.points, n = e.props, r = n.dot, i = n.dataKey;
	n.id;
	var a = n.dotFill, o = n.unthemedColors, s = ai(n, Qr), c = V(s);
	return /*#__PURE__*/ G.createElement(E, {
		points: t,
		dot: r,
		className: "recharts-radar-dots",
		dotClassName: "recharts-radar-dot",
		dataKey: i,
		baseProps: X(X({}, c), {}, { fill: a ?? c.fill }),
		unthemedColors: o
	});
}
function di(e) {
	var t = e.radiusAxis, n = e.angleAxis, r = e.displayedData, i = e.dataKey, a = e.bandSize, o = n.cx, s = n.cy, c = !1, l = [], u = n.range[0] > n.range[1], d = n.type !== "number" && u ? a ?? 0 : 0;
	r.forEach((e, r) => {
		var a = _t(e, n.dataKey, r), u = _t(e, i), f = (n.scale.map(a) ?? 0) + d, p = Array.isArray(u) ? Nr(u) : u, m = wt(p) ? NaN : t.scale.map(p) ?? 0;
		Array.isArray(u) && u.length >= 2 && (c = !0), l.push(X(X({}, z(o, s, m, f)), {}, {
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
			f.push(X(X({}, e), {}, { radius: r }, z(o, s, r, e.angle)));
		} else f.push(e);
	}), {
		points: l,
		isRange: c,
		baseLinePoints: f
	};
}
function fi(e) {
	var t = e.showLabels, n = e.points, r = e.children, i = n.map((e) => {
		var t = {
			x: e.x,
			y: e.y,
			width: 0,
			lowerWidth: 0,
			upperWidth: 0,
			height: 0
		};
		return X(X({}, t), {}, {
			value: e.value ?? "",
			payload: e.payload,
			parentViewBox: void 0,
			viewBox: t,
			fill: void 0
		});
	});
	return /*#__PURE__*/ G.createElement(d, { value: t ? i : void 0 }, r);
}
function pi(e) {
	var t = e.points, n = e.baseLinePoints, r = e.props;
	if (t == null) return null;
	var i = r.shape, a = r.isRange, o = r.connectNulls;
	r.dotFill;
	var s = r.fillObject, c = ai(r, $r), l = s == null ? r.fill : ft(ht(r.id)), u = /*#__PURE__*/ G.isValidElement(i) ? /*#__PURE__*/ G.cloneElement(i, X(X({}, c), {}, {
		fill: l,
		points: t
	})) : typeof i == "function" ? i(X(X({}, c), {}, {
		fill: l,
		points: t
	})) : /*#__PURE__*/ G.createElement(In, ei({}, en(r), {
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
	return /*#__PURE__*/ G.createElement(M, { className: "recharts-radar-polygon" }, u, /*#__PURE__*/ G.createElement(ui, {
		props: r,
		points: t
	}));
}
var mi = (e, t) => e == null ? [] : t === 1 ? e.flatMap((e) => e.status === "removed" ? [] : [e.next]) : e.flatMap((e) => e.status === "removed" ? [] : e.status === "matched" ? [X(X({}, e.next), {}, {
	x: xt(e.prev.x, e.next.x, t),
	y: xt(e.prev.y, e.next.y, t)
})] : [X(X({}, e.next), {}, {
	x: xt(e.next.cx, e.next.x, t),
	y: xt(e.next.cy, e.next.y, t)
})]);
function hi(e) {
	var t = e.props, n = e.previousPointsRef, r = e.previousBaseLinePointsRef, i = t.points, a = t.baseLinePoints, s = t.isAnimationActive, c = t.animationBegin, l = t.animationDuration, u = t.animationEasing, d = t.animationMatchBy, f = t.animationInterpolateFn, p = t.onAnimationStart, m = t.onAnimationEnd, h = fn(t, r), g = h.startValue, _ = At(g ?? null, a, d), v = dn(p, m), y = v.isAnimating, b = v.handleAnimationStart, x = v.handleAnimationEnd, S = Sn();
	return S == null ? null : /*#__PURE__*/ G.createElement(fi, {
		showLabels: !y,
		points: i
	}, /*#__PURE__*/ G.createElement(o, {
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
		return h.syncStepValue(r, n), /*#__PURE__*/ G.createElement(pi, {
			points: e,
			baseLinePoints: r,
			props: t
		});
	}), /*#__PURE__*/ G.createElement(oe, { label: t.label }), t.children);
}
function gi(e) {
	var t = (0, G.useRef)(void 0), n = (0, G.useRef)(void 0);
	return /*#__PURE__*/ G.createElement(hi, {
		props: e,
		previousPointsRef: t,
		previousBaseLinePointsRef: n
	});
}
var _i = {
	activeDot: !0,
	angleAxisId: 0,
	animationBegin: 0,
	animationDuration: 1500,
	animationEasing: "ease",
	animationMatchBy: jt,
	animationInterpolateFn: mi,
	dot: !1,
	hide: !1,
	isAnimationActive: "auto",
	label: !1,
	legendType: "rect",
	radiusAxisId: 0,
	zIndex: C.area
};
function vi(e) {
	var t = e.hide, n = e.className, r = e.points;
	if (t) return null;
	var a = F("recharts-radar", n);
	return /*#__PURE__*/ G.createElement(Fe, { zIndex: e.zIndex }, /*#__PURE__*/ G.createElement(M, { className: a }, e.fillObject != null && /*#__PURE__*/ G.createElement("defs", null, /*#__PURE__*/ G.createElement(re, {
		id: ht(e.id),
		fillObject: e.fillObject,
		color: e.fill
	})), /*#__PURE__*/ G.createElement(gi, e)), /*#__PURE__*/ G.createElement(i, {
		points: r,
		mainColor: si(e.stroke, e.fill),
		itemDataKey: e.dataKey,
		activeDot: e.activeDot,
		themedActiveStyles: e.themedActiveStyles
	}));
}
function yi(e) {
	var t = bn(), n = W((n) => Zr(n, e.radiusAxisId, e.angleAxisId, t, e.id));
	return n?.points == null ? null : /*#__PURE__*/ G.createElement(vi, ei({}, e, {
		points: n?.points,
		baseLinePoints: n?.baseLinePoints,
		isRange: n?.isRange
	}));
}
function bi(e) {
	var t = Qt(e.fill), n = t.color, r = t.fillObject, i = X(X({}, e), {}, { fill: n }), a = wn(), o = gn({
		dataKey: i.dataKey,
		angleAxisId: i.angleAxisId ?? _i.angleAxisId,
		radiusAxisId: i.radiusAxisId ?? _i.radiusAxisId
	}), s = vn(o, i), c = yn(o, i), l = r ?? c, u = En(s), d = hn(s, i, void 0), f = d?.strokeDasharray, p = kn(i), m = On(s, i), h = X(X({}, i), {}, {
		dataKey: o,
		activeDot: i.activeDot,
		legendType: i.legendType ?? dt(i.dot),
		fill: i.fill ?? d?.fill,
		fillOpacity: i.fillOpacity ?? d?.fillOpacity,
		stroke: i.stroke ?? d?.stroke,
		strokeOpacity: i.strokeOpacity ?? d?.strokeOpacity,
		strokeWidth: i.strokeWidth ?? d?.strokeWidth,
		strokeDasharray: i.strokeDasharray ?? (Array.isArray(f) ? f.join(",") : f)
	}), g = Ht(h, _i), _ = i.fill ?? (a == null ? g.fill : si(g.stroke, d?.fill)), v = Tn(si(g.stroke, g.fill));
	return /*#__PURE__*/ G.createElement(ge, {
		id: g.id,
		type: "radar"
	}, (e) => /*#__PURE__*/ G.createElement(G.Fragment, null, /*#__PURE__*/ G.createElement(we, {
		type: "radar",
		id: e,
		data: void 0,
		dataKey: g.dataKey,
		hide: g.hide,
		angleAxisId: g.angleAxisId,
		radiusAxisId: g.radiusAxisId
	}), /*#__PURE__*/ G.createElement(Te, { legendPayload: ci(g, _, l) }), /*#__PURE__*/ G.createElement(li, {
		dataKey: g.dataKey,
		stroke: g.stroke,
		strokeWidth: g.strokeWidth,
		fill: g.fill,
		name: g.name,
		hide: g.hide,
		tooltipType: g.tooltipType,
		id: e
	}), /*#__PURE__*/ G.createElement(S, { value: u }, /*#__PURE__*/ G.createElement(x, { value: v }, /*#__PURE__*/ G.createElement(yi, ei({}, g, {
		id: e,
		dotFill: _,
		fillObject: l,
		unthemedColors: p,
		themedActiveStyles: m
	}))))));
}
bi.displayName = "Radar";
// node_modules/recharts/es6/chart/RadarChart.js
function xi(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Si(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? xi(Object(n), !0).forEach(function(t) {
			Ci(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : xi(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Ci(e, t, n) {
	return (t = wi(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function wi(e) {
	var t = Ti(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function Ti(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var Ei = ["axis"], Di = Si(Si({}, Un), {}, {
	layout: "centric",
	startAngle: 90,
	endAngle: -270
}), Oi = /*#__PURE__*/ (0, G.forwardRef)((e, t) => {
	var n = Ht(e, Di);
	return /*#__PURE__*/ G.createElement(Hn, {
		chartName: "RadarChart",
		defaultTooltipEventType: "axis",
		validateTooltipEventTypes: Ei,
		tooltipPayloadSearcher: He,
		categoricalChartProps: n,
		ref: t
	});
}), Z = Bt(), ki = G.memo(function({ cx: e, cy: t, dataKey: n, chartId: r, className: i, fillOpacity: a = 1, type: o = "default", maskId: s }) {
	let c = G.useId().replace(/:/g, ""), l = `url(#${r}-colors-${String(n)})`;
	if (e === void 0 || t === void 0) return null;
	switch (o) {
		case "border": return /* @__PURE__ */ (0, Z.jsx)(ji, {
			cx: e,
			cy: t,
			dotId: c,
			fillOpacity: a,
			gradientUrl: l,
			className: i,
			maskId: s
		});
		case "colored-border": return /* @__PURE__ */ (0, Z.jsx)(Mi, {
			cx: e,
			cy: t,
			dotId: c,
			fillOpacity: a,
			gradientUrl: l,
			className: i,
			maskId: s
		});
		default: return /* @__PURE__ */ (0, Z.jsx)(Ai, {
			cx: e,
			cy: t,
			dotId: c,
			fillOpacity: a,
			gradientUrl: l,
			className: i,
			maskId: s
		});
	}
}), Ai = G.memo(({ cx: e, cy: t, dotId: n, fillOpacity: r, gradientUrl: i, className: a, maskId: o }) => /* @__PURE__ */ (0, Z.jsxs)("g", {
	className: a,
	mask: o ? `url(#${o})` : void 0,
	children: [/* @__PURE__ */ (0, Z.jsx)("defs", { children: /* @__PURE__ */ (0, Z.jsx)("clipPath", {
		id: `dot-clip-${n}`,
		children: /* @__PURE__ */ (0, Z.jsx)("circle", {
			cx: e,
			cy: t,
			r: 3
		})
	}) }), /* @__PURE__ */ (0, Z.jsx)("rect", {
		x: "0",
		y: t - 3,
		width: "100%",
		height: 6,
		fill: i,
		fillOpacity: r,
		clipPath: `url(#dot-clip-${n})`
	})]
}));
Ai.displayName = "DefaultDot";
var ji = G.memo(({ cx: e, cy: t, dotId: n, fillOpacity: r, gradientUrl: i, className: a, maskId: o }) => /* @__PURE__ */ (0, Z.jsxs)("g", {
	className: qe(a, "text-background"),
	mask: o ? `url(#${o})` : void 0,
	children: [
		/* @__PURE__ */ (0, Z.jsx)("defs", { children: /* @__PURE__ */ (0, Z.jsx)("clipPath", {
			id: `dot-clip-${n}`,
			children: /* @__PURE__ */ (0, Z.jsx)("circle", {
				cx: e,
				cy: t,
				r: 6
			})
		}) }),
		/* @__PURE__ */ (0, Z.jsx)("circle", {
			cx: e,
			cy: t,
			r: 6,
			fill: "currentColor"
		}),
		/* @__PURE__ */ (0, Z.jsx)("rect", {
			x: "0",
			y: t - 3.5,
			width: "100%",
			height: 7,
			fill: i,
			fillOpacity: r,
			clipPath: `url(#dot-clip-inner-${n})`
		}),
		/* @__PURE__ */ (0, Z.jsx)("defs", { children: /* @__PURE__ */ (0, Z.jsx)("clipPath", {
			id: `dot-clip-inner-${n}`,
			children: /* @__PURE__ */ (0, Z.jsx)("circle", {
				cx: e,
				cy: t,
				r: 3.5
			})
		}) })
	]
}));
ji.displayName = "PrimaryBorderDot";
var Mi = G.memo(({ cx: e, cy: t, dotId: n, fillOpacity: r, gradientUrl: i, className: a, maskId: o }) => /* @__PURE__ */ (0, Z.jsxs)("g", {
	className: qe(a, "text-background"),
	mask: o ? `url(#${o})` : void 0,
	children: [
		/* @__PURE__ */ (0, Z.jsx)("defs", { children: /* @__PURE__ */ (0, Z.jsx)("clipPath", {
			id: `dot-clip-${n}`,
			children: /* @__PURE__ */ (0, Z.jsx)("circle", {
				cx: e,
				cy: t,
				r: 3.5
			})
		}) }),
		/* @__PURE__ */ (0, Z.jsx)("rect", {
			x: "0",
			y: t - 3 - .5,
			width: "100%",
			height: 7,
			fill: i,
			fillOpacity: r,
			clipPath: `url(#dot-clip-${n})`
		}),
		/* @__PURE__ */ (0, Z.jsx)("circle", {
			cx: e,
			cy: t,
			r: 2.5,
			fill: "currentColor"
		})
	]
}));
Mi.displayName = "ColoredBorderDot";
// src/react/evilcharts/registry/charts/recharts-radar-chart.tsx
var Ni = 1, Pi = .3, Fi = 6, Ii = 1500, Li = "value", Ri = (0, G.createContext)(null);
function zi() {
	let e = (0, G.use)(Ri);
	if (!e) throw Error("Radar chart parts (<Radar />, <PolarAngleAxis />, …) must be used within <EvilRadarChart />");
	return e;
}
function Q({ config: e, data: t, children: n, className: r, chartProps: i, backgroundVariant: a, defaultSelectedDataKey: o = null, onSelectionChange: s, isLoading: c = !1, loadingPoints: l }) {
	let u = (0, G.useId)().replace(/:/g, ""), [d, f] = (0, G.useState)(o), h = Yi(c, l), g = (0, G.useCallback)((e) => {
		f(e), s?.(e);
	}, [s]), _ = (0, G.useMemo)(() => ({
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
	return /* @__PURE__ */ (0, Z.jsx)(Ri, {
		value: _,
		children: /* @__PURE__ */ (0, Z.jsxs)(m, {
			className: r,
			config: e,
			children: [/* @__PURE__ */ (0, Z.jsx)(se, { isLoading: c }), /* @__PURE__ */ (0, Z.jsxs)(Oi, {
				id: u,
				data: c ? h : t,
				...i,
				children: [
					a && /* @__PURE__ */ (0, Z.jsx)(p, { variant: a }),
					n,
					c && /* @__PURE__ */ (0, Z.jsx)(Xi, {})
				]
			})]
		})
	});
}
var Bi = () => null, Vi = () => null, Hi = (e, t, n, r) => {
	let i = !1, a = !1;
	return G.Children.forEach(e, (e) => {
		if ((0, G.isValidElement)(e)) {
			if (e.type === Bi) {
				let { variant: a } = e.props;
				i = /* @__PURE__ */ (0, Z.jsx)(ki, {
					type: a,
					dataKey: n,
					chartId: t,
					fillOpacity: r
				});
			}
			if (e.type === Vi) {
				let { variant: i } = e.props;
				a = /* @__PURE__ */ (0, Z.jsx)(ki, {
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
}, Ui = ({ dataKey: e, colorsCount: t, opacities: n }) => t === 1 ? /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [/* @__PURE__ */ (0, Z.jsx)("stop", {
	offset: "0%",
	stopColor: `var(--color-${e}-0)`,
	stopOpacity: n?.[0]
}), /* @__PURE__ */ (0, Z.jsx)("stop", {
	offset: "100%",
	stopColor: `var(--color-${e}-0)`,
	stopOpacity: n?.[n.length - 1]
})] }) : /* @__PURE__ */ (0, Z.jsx)(Z.Fragment, { children: Array.from({ length: t }, (r, i) => {
	let a = `${i / (t - 1) * 100}%`;
	return /* @__PURE__ */ (0, Z.jsx)("stop", {
		offset: a,
		stopColor: `var(--color-${e}-${i}, var(--color-${e}-0))`,
		stopOpacity: n?.[i]
	}, a);
}) }), Wi = ({ id: e, dataKey: t, config: n }) => {
	let r = ut(n[t] ?? {});
	return /* @__PURE__ */ (0, Z.jsx)("linearGradient", {
		id: `${e}-colors-${t}`,
		x1: "0",
		y1: "0",
		x2: "1",
		y2: "0",
		children: /* @__PURE__ */ (0, Z.jsx)(Ui, {
			dataKey: t,
			colorsCount: r
		})
	});
}, Gi = ({ id: e, dataKey: t, config: n }) => {
	let r = ut(n[t] ?? {});
	return /* @__PURE__ */ (0, Z.jsx)("linearGradient", {
		id: `${e}-radar-stroke-${t}`,
		x1: "0",
		y1: "0",
		x2: "1",
		y2: "1",
		children: /* @__PURE__ */ (0, Z.jsx)(Ui, {
			dataKey: t,
			colorsCount: r
		})
	});
}, Ki = ({ id: e, dataKey: t, config: n }) => {
	let r = ut(n[t] ?? {}), i = r === 1 ? [.8, .3] : Array.from({ length: r }, (e, t) => t === 0 ? .8 : .3);
	return /* @__PURE__ */ (0, Z.jsx)("radialGradient", {
		id: `${e}-radar-fill-${t}`,
		cx: "50%",
		cy: "50%",
		r: "50%",
		children: /* @__PURE__ */ (0, Z.jsx)(Ui, {
			dataKey: t,
			colorsCount: r,
			opacities: i
		})
	});
}, qi = ({ id: e, dataKey: t }) => /* @__PURE__ */ (0, Z.jsxs)("filter", {
	id: `${e}-radar-glow-${t}`,
	x: "-50%",
	y: "-50%",
	width: "200%",
	height: "200%",
	children: [
		/* @__PURE__ */ (0, Z.jsx)("feGaussianBlur", {
			in: "SourceGraphic",
			stdDeviation: "4",
			result: "blur"
		}),
		/* @__PURE__ */ (0, Z.jsx)("feColorMatrix", {
			in: "blur",
			type: "matrix",
			values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.6 0",
			result: "glow"
		}),
		/* @__PURE__ */ (0, Z.jsxs)("feMerge", { children: [/* @__PURE__ */ (0, Z.jsx)("feMergeNode", { in: "glow" }), /* @__PURE__ */ (0, Z.jsx)("feMergeNode", { in: "SourceGraphic" })] })
	]
}), Ji = (e) => [
	"A",
	"B",
	"C",
	"D",
	"E",
	"F"
].slice(0, e).map((e) => ({
	skill: e,
	[Li]: 30 + Math.random() * 70
}));
function Yi(e, t = Fi) {
	let [n, r] = (0, G.useState)(0);
	return (0, G.useEffect)(() => {
		if (!e) return;
		let t = setInterval(() => {
			r((e) => e + 1);
		}, Ii);
		return () => clearInterval(t);
	}, [e]), (0, G.useMemo)(() => Ji(t), [t, n]);
}
var Xi = () => /* @__PURE__ */ (0, Z.jsx)(bi, {
	dataKey: Li,
	stroke: "currentColor",
	strokeOpacity: .3,
	strokeWidth: 2,
	fill: "currentColor",
	fillOpacity: .1,
	dot: !1,
	isAnimationActive: !0,
	animationDuration: Ii,
	animationEasing: "ease-in-out"
});
Q.Radar = function({ dataKey: e, variant: t = "filled", fillOpacity: n = Pi, isGlowing: r = !1, isClickable: i = !1, children: a, radarProps: o }) {
	let { config: s, isLoading: c, selectedDataKey: l, selectDataKey: u } = zi(), d = (0, G.useId)().replace(/:/g, "");
	if (c) return null;
	let f = i && l !== null && l !== e, p = {
		stroke: f ? .2 : 1,
		fill: f ? .1 : 1,
		dot: f ? .2 : 1
	}, m = t === "filled", { dot: h, activeDot: g } = Hi(a, d, e, p.dot);
	return /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [/* @__PURE__ */ (0, Z.jsx)(bi, {
		dataKey: e,
		stroke: `url(#${d}-radar-stroke-${e})`,
		strokeOpacity: p.stroke,
		strokeWidth: Ni,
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
	}), /* @__PURE__ */ (0, Z.jsxs)("defs", { children: [
		/* @__PURE__ */ (0, Z.jsx)(Wi, {
			id: d,
			dataKey: e,
			config: s
		}),
		/* @__PURE__ */ (0, Z.jsx)(Gi, {
			id: d,
			dataKey: e,
			config: s
		}),
		m && /* @__PURE__ */ (0, Z.jsx)(Ki, {
			id: d,
			dataKey: e,
			config: s
		}),
		r && /* @__PURE__ */ (0, Z.jsx)(qi, {
			id: d,
			dataKey: e
		})
	] })] });
}, Q.Dot = Bi, Q.ActiveDot = Vi, Q.PolarGrid = function({ gridType: e = "polygon", stroke: t = "currentColor", strokeOpacity: n = .2, strokeDasharray: r = "3 4", ...i }) {
	return /* @__PURE__ */ (0, Z.jsx)(cr, {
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
	let { isLoading: r } = zi();
	return r ? null : /* @__PURE__ */ (0, Z.jsx)(Fn, {
		tick: e,
		tickLine: t,
		...n
	});
}, Q.PolarRadiusAxis = function({ tick: e = {
	fill: "currentColor",
	fontSize: 10
}, tickLine: t = !1, axisLine: n = !1, ...r }) {
	let { isLoading: i } = zi();
	return i ? null : /* @__PURE__ */ (0, Z.jsx)(jr, {
		tick: e,
		tickLine: t,
		axisLine: n,
		...r
	});
}, Q.Tooltip = function({ variant: e, roundness: t, defaultIndex: n }) {
	let { isLoading: r, selectedDataKey: i } = zi();
	return r ? null : /* @__PURE__ */ (0, Z.jsx)(y, {
		defaultIndex: n,
		cursor: !1,
		content: /* @__PURE__ */ (0, Z.jsx)(b, {
			selected: i,
			roundness: t,
			variant: e
		})
	});
}, Q.Legend = function({ variant: e, align: t = "center", verticalAlign: n = "bottom", isClickable: r = !1 }) {
	let { isLoading: i, selectedDataKey: a, selectDataKey: o } = zi();
	return i ? null : /* @__PURE__ */ (0, Z.jsx)(g, {
		verticalAlign: n,
		align: t,
		content: /* @__PURE__ */ (0, Z.jsx)(_, {
			selected: a,
			onSelectChange: o,
			isClickable: r,
			variant: e
		})
	});
};
// src/react/taste/charts.tsx
function Zi(e) {
	let { x: t = 0, cx: n, textAnchor: r, payload: i, ...a } = e, o = String(i?.value ?? ""), s = typeof n == "number" ? n * 2 : 0, c = s ? r === "start" ? s - t : r === "end" ? t : 2 * Math.min(t, s - t) : 56;
	return /* @__PURE__ */ (0, Z.jsxs)("g", { children: [/* @__PURE__ */ (0, Z.jsx)("title", { children: o }), /* @__PURE__ */ (0, Z.jsx)(je, {
		...a,
		x: t,
		textAnchor: r,
		fill: "currentColor",
		fontSize: 12,
		children: nt(o, c - 4)
	})] });
}
var Qi = [
	"stroke-chart-1",
	"stroke-chart-2",
	"stroke-chart-3",
	"stroke-chart-4",
	"stroke-chart-5",
	"stroke-chart-6"
], $i = [
	"fill-chart-1",
	"fill-chart-2",
	"fill-chart-3",
	"fill-chart-4",
	"fill-chart-5",
	"fill-chart-6"
], ea = { value: {
	label: H("manage:tasteCharts.tagOccurrences"),
	colors: cn(u[3])
} }, ta = [
	"min-h-24",
	"min-h-24",
	"min-h-24",
	"min-h-32",
	"min-h-40",
	"min-h-48",
	"min-h-52",
	"min-h-60",
	"min-h-64"
], na = 26, ra = { radius: ea.value }, ia = (e, t) => Math.sqrt(e / t);
function aa({ rows: e, label: t }) {
	let n = Ft(e);
	if (!n.length) return null;
	let r = n[0].value, i = n.map((e) => ({
		...e,
		radius: ia(e.value, r)
	}));
	return /* @__PURE__ */ (0, Z.jsx)("div", {
		role: "img",
		"aria-label": H("manage:tasteCharts.radarSummary", {
			label: t,
			items: Dt(i.map((e) => e.name))
		}),
		children: /* @__PURE__ */ (0, Z.jsxs)(Q, {
			data: i,
			config: ra,
			chartProps: { outerRadius: "58%" },
			className: "aspect-auto h-70 text-text-secondary",
			children: [
				/* @__PURE__ */ (0, Z.jsx)(Q.PolarGrid, {}),
				/* @__PURE__ */ (0, Z.jsx)(Q.PolarAngleAxis, {
					dataKey: "name",
					tick: /* @__PURE__ */ (0, Z.jsx)(Zi, {})
				}),
				/* @__PURE__ */ (0, Z.jsx)(Q.PolarRadiusAxis, {
					domain: [0, 1],
					allowDecimals: !0,
					tick: !1
				}),
				/* @__PURE__ */ (0, Z.jsx)(Q.Radar, { dataKey: "radius" }),
				/* @__PURE__ */ (0, Z.jsx)(v, { valueKey: "value" })
			]
		})
	});
}
function oa({ rows: e, label: t }) {
	let n = ln(e, 8);
	return n.length ? /* @__PURE__ */ (0, Z.jsx)("section", {
		"aria-label": t,
		className: `flex grow flex-col ${ta[n.length]}`,
		children: /* @__PURE__ */ (0, Z.jsxs)(D, {
			data: n,
			config: ea,
			layout: "horizontal",
			barRadius: 4,
			chartProps: {
				maxBarSize: na,
				margin: {
					top: 5,
					right: 56,
					bottom: 5,
					left: 5
				}
			},
			className: "aspect-auto text-text-secondary",
			children: [
				/* @__PURE__ */ (0, Z.jsx)(D.YAxis, {
					dataKey: "name",
					interval: 0,
					tick: /* @__PURE__ */ (0, Z.jsx)(f, { along: "y" }),
					width: Ke(n.map((e) => e.name))
				}),
				/* @__PURE__ */ (0, Z.jsx)(D.XAxis, {
					hide: !0,
					domain: Nn
				}),
				/* @__PURE__ */ (0, Z.jsx)(D.Bar, {
					dataKey: "value",
					enableHoverHighlight: !0,
					barProps: {
						dataKey: "value",
						label: Ln("right")
					}
				}),
				/* @__PURE__ */ (0, Z.jsx)(v, {})
			]
		})
	}) : null;
}
function sa({ flows: e }) {
	let [t, n] = (0, G.useState)(null), r = rt(e);
	if (!r) return null;
	let i = t?.node ?? null, a = (e, n) => t ? i === null ? t.label === n : e.source === i || e.target === i : !0;
	return /* @__PURE__ */ (0, Z.jsxs)("section", {
		className: l,
		children: [
			/* @__PURE__ */ (0, Z.jsx)(h, {
				title: H("manage:tasteCharts.creatorLeadSources"),
				figure: (t ? t.value : r.total).toLocaleString(),
				note: t ? t.label : H("manage:tasteCharts.leadsUnit", { count: r.total })
			}),
			/* @__PURE__ */ (0, Z.jsx)("ol", {
				"aria-label": H("manage:tasteCharts.sitesAndCreatorLeads"),
				className: "flex flex-col sm:hidden",
				children: [...r.links].sort((e, t) => t.value - e.value).map((e) => /* @__PURE__ */ (0, Z.jsxs)("li", {
					className: "flex items-baseline justify-between gap-3 border-b border-separator-border py-2 text-body-2-regular text-text-primary last:border-b-0",
					children: [/* @__PURE__ */ (0, Z.jsx)("span", {
						className: "min-w-0 wrap-anywhere",
						children: e.label
					}), /* @__PURE__ */ (0, Z.jsx)("b", {
						className: "shrink-0 text-body-2-medium tabular-nums",
						children: e.value.toLocaleString()
					})]
				}, e.key))
			}),
			/* @__PURE__ */ (0, Z.jsx)("div", {
				className: "min-w-0 max-sm:hidden",
				children: /* @__PURE__ */ (0, Z.jsxs)("svg", {
					viewBox: `0 0 ${k.width} ${r.height}`,
					fill: "none",
					role: "img",
					"aria-label": H("manage:tasteCharts.sitesAndCreatorLeads"),
					className: "block h-auto w-full",
					onPointerLeave: () => n(null),
					children: [/* @__PURE__ */ (0, Z.jsx)("g", { children: r.links.map((e) => /* @__PURE__ */ (0, Z.jsx)("path", {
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
						className: Xe("outline-none transition-opacity", Qi[e.color]),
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
					}, e.key)) }), /* @__PURE__ */ (0, Z.jsx)("g", { children: r.nodes.map((e) => /* @__PURE__ */ (0, Z.jsxs)("g", {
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
						children: [/* @__PURE__ */ (0, Z.jsx)("rect", {
							x: e.x,
							y: e.y,
							width: 10,
							height: e.height,
							rx: 5,
							className: e.side === "source" ? $i[e.color] : "fill-text-secondary"
						}), /* @__PURE__ */ (0, Z.jsxs)("text", {
							x: O[e.side],
							y: e.y + e.height / 2,
							textAnchor: e.side === "source" ? "end" : "start",
							dominantBaseline: "middle",
							className: t?.node === e.index ? "fill-text-primary text-caption-1-medium" : "fill-text-secondary text-caption-1-regular",
							children: [it(e.name), /* @__PURE__ */ (0, Z.jsx)("tspan", {
								x: O[e.side],
								dy: 15,
								children: e.side === "source" ? e.value.toLocaleString() : `${e.share.toFixed(1)}%`
							})]
						})]
					}, e.id)) })]
				})
			}),
			/* @__PURE__ */ (0, Z.jsxs)("footer", {
				className: "flex justify-between gap-3 text-caption-1-regular text-text-secondary max-sm:hidden",
				children: [/* @__PURE__ */ (0, Z.jsx)("span", { children: H("manage:tasteCharts.sourceSites") }), /* @__PURE__ */ (0, Z.jsx)("span", { children: H("manage:tasteCharts.creatorsLeadShare") })]
			})
		]
	});
}
// src/react/taste/browser-sources.tsx
var ca = "flex min-w-0 items-center gap-3 rounded-xl bg-background-primary-default p-3";
function la({ browsers: e, sources: t, range: n, children: r }) {
	let [i, a] = (0, G.useState)(!1), [o, c] = (0, G.useState)(""), [l, u] = (0, G.useState)(""), d = xn({
		mutationFn: (e) => Je(e, n),
		onSuccess: (e) => {
			B.setQueryData(U(n), e.dashboard), a(!1), c(""), u("");
		}
	});
	return /* @__PURE__ */ (0, Z.jsxs)("section", {
		className: `${Ge()} flex flex-col gap-4`,
		"aria-label": H("manage:tasteSources.dataSources"),
		children: [
			/* @__PURE__ */ (0, Z.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, Z.jsx)("h3", {
					className: "text-title-2-medium text-text-primary",
					children: H("manage:tasteSources.dataSources")
				}), /* @__PURE__ */ (0, Z.jsx)(s, {
					variant: "secondary",
					onClick: () => a(!0),
					disabled: i,
					children: H("manage:tasteSources.addBrowser")
				})]
			}),
			d.error ? /* @__PURE__ */ (0, Z.jsx)(N, {
				tone: "error",
				children: R(d.error)
			}) : null,
			i ? /* @__PURE__ */ (0, Z.jsxs)("form", {
				className: "flex flex-col gap-3",
				onSubmit: (e) => {
					e.preventDefault(), d.isPending || d.mutate({
						operation: "add",
						name: o,
						path: l
					});
				},
				children: [
					/* @__PURE__ */ (0, Z.jsx)(j, {
						label: H("manage:tasteSources.browserName"),
						value: o,
						onChange: c,
						maxLength: 80,
						isRequired: !0,
						isDisabled: d.isPending
					}),
					/* @__PURE__ */ (0, Z.jsx)(j, {
						label: H("manage:tasteSources.profilePath"),
						value: l,
						onChange: u,
						maxLength: 1024,
						isRequired: !0,
						isDisabled: d.isPending,
						hint: H("manage:tasteSources.profilePathHint")
					}),
					/* @__PURE__ */ (0, Z.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, Z.jsx)(s, {
							variant: "ghost",
							disabled: d.isPending,
							onClick: () => {
								a(!1), d.reset();
							},
							children: H("manage:shared.cancel")
						}), /* @__PURE__ */ (0, Z.jsx)(s, {
							type: "submit",
							variant: "secondary",
							disabled: !o.trim() || !l.trim(),
							...P(d.isPending),
							children: H("manage:shared.add")
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, Z.jsxs)("div", {
				className: "inline-grid w-full min-w-0 gap-2 sm:grid-cols-2",
				children: [r, e.map((e) => {
					let n = t.filter((t) => e.source_keys?.includes(t.source_key)), r = n.reduce((e, t) => e + (t.visits || 0), 0), i = n.reduce((e, t) => e + (t.bookmarks || 0), 0);
					return /* @__PURE__ */ (0, Z.jsxs)("div", {
						"data-taste-source": "browser",
						className: ca,
						children: [
							/* @__PURE__ */ (0, Z.jsx)("span", {
								className: "inline-grid size-8 shrink-0 place-items-center rounded-lg text-text-secondary",
								children: /* @__PURE__ */ (0, Z.jsx)(Gn, { name: e.name })
							}),
							/* @__PURE__ */ (0, Z.jsxs)("div", {
								className: "flex min-w-0 grow flex-col gap-0.5",
								children: [
									/* @__PURE__ */ (0, Z.jsx)("b", {
										className: "text-body-2-medium break-words text-text-primary",
										children: e.name
									}),
									/* @__PURE__ */ (0, Z.jsx)("span", {
										className: "break-all text-caption-1-regular text-text-secondary",
										children: e.path
									}),
									/* @__PURE__ */ (0, Z.jsx)("span", {
										className: "text-caption-1-regular text-text-secondary",
										children: e.enabled ? e.available ? H("manage:tasteSources.profileCount", { count: e.profiles }) : H("manage:tasteSources.profileUnavailable") : H("manage:tasteSources.readingStopped")
									}),
									n.length ? /* @__PURE__ */ (0, Z.jsxs)("span", {
										className: "text-caption-1-regular text-text-secondary",
										children: [
											H("manage:tasteSources.historyCount", { count: r }),
											" · ",
											H("manage:tasteSources.bookmarkCount", { count: i })
										]
									}) : null
								]
							}),
							/* @__PURE__ */ (0, Z.jsxs)("span", {
								className: "flex shrink-0 gap-1",
								children: [/* @__PURE__ */ (0, Z.jsx)(s, {
									variant: "secondary",
									size: "small",
									...P(d.isPending),
									iconOnly: !0,
									leadingIcon: e.enabled ? fe : A,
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
								}), /* @__PURE__ */ (0, Z.jsx)(s, {
									variant: "secondary",
									size: "small",
									iconOnly: !0,
									leadingIcon: w,
									...P(d.isPending),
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
var ua = 10, da = Xe(ce, le, "text-body-2-medium"), fa = `${Ge()} flex flex-col gap-4`, pa = "rounded-xl bg-background-primary-default p-3", ma = H("manage:taste.readHistoryTooltip"), ha = H("manage:taste.noSourceHint"), ga = H("manage:taste.noLeadHint"), _a = H("manage:taste.noCategoryHint"), va = H("manage:taste.gapHint"), ya = H("manage:taste.noBrowserTagHint"), ba = H("manage:taste.noBrowserCreatorHint"), xa = H("manage:taste.noDomainHint"), Sa = H("manage:taste.noPeachTagHint"), Ca = H("manage:taste.noPeachCreatorHint"), wa = H("manage:taste.noPeachActressHint"), Ta = H("manage:taste.guideLocal"), Ea = H("manage:taste.guideRemote"), Da = H("manage:taste.guideRefresh"), Oa = H("manage:taste.removeSourceBody"), ka = "peach-taste-guide-dismissed", Aa = "\0", ja = (e, t) => {
	let [n = "", r = ""] = e.split(Aa);
	return /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [
		n,
		t,
		r
	] });
}, Ma = (0, G.createContext)(/* @__PURE__ */ (0, Z.jsx)(c, {
	size: "small",
	href: "/",
	children: H("manage:shared.browseCollection")
}));
function Na() {
	return (0, G.useContext)(Ma);
}
function $({ icon: e, term: t, figure: n, detail: r, detailTitle: i, accent: a }) {
	return /* @__PURE__ */ (0, Z.jsx)(jn, {
		icon: e,
		label: t,
		figure: n,
		accent: a,
		meta: r,
		hint: i && i !== r ? i : void 0
	});
}
function Pa({ name: e, domain: t }) {
	return /* @__PURE__ */ (0, Z.jsxs)("span", {
		className: "relative inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-background-tertiary-default text-caption-1-medium text-text-secondary",
		children: [tt(e).toUpperCase(), /* @__PURE__ */ (0, Z.jsx)(ie, {
			src: Zt({ domain: t }),
			alt: "",
			loading: "lazy",
			width: 20,
			height: 20,
			className: "absolute size-5 object-contain"
		})]
	});
}
function Fa({ html: e }) {
	return /* @__PURE__ */ (0, Z.jsx)("span", {
		className: `relative inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-medium text-text-secondary ${ae}`,
		dangerouslySetInnerHTML: { __html: e }
	});
}
function Ia({ rows: e, kind: t, visual: n, empty: r, onSignal: i }) {
	if (!e.length) return /* @__PURE__ */ (0, Z.jsx)(te, {
		size: "compact",
		icon: Nt,
		title: H("manage:taste.notEnoughData"),
		actions: /* @__PURE__ */ (0, Z.jsx)(Na, {}),
		children: r
	});
	let a = Lt(e);
	return /* @__PURE__ */ (0, Z.jsx)(Pn, {
		previewCount: ua,
		className: "inline-grid w-full gap-x-7 gap-y-2 sm:grid-cols-2",
		children: e.map((e, r) => {
			let o = !!t && !!e.peach_items, s = String(e.source_domain || ""), c = /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [
				/* @__PURE__ */ (0, Z.jsx)("svg", {
					viewBox: "0 0 100 1",
					preserveAspectRatio: "none",
					"aria-hidden": !0,
					className: "absolute inset-0 -z-10 size-full overflow-hidden rounded-lg opacity-15",
					children: /* @__PURE__ */ (0, Z.jsx)("rect", {
						width: a[r],
						height: 1,
						className: "fill-chart-4"
					})
				}),
				/* @__PURE__ */ (0, Z.jsx)("span", {
					className: "w-6 shrink-0 text-caption-1-regular tabular-nums text-text-secondary",
					children: r + 1
				}),
				n === "domain" ? /* @__PURE__ */ (0, Z.jsx)(Pa, {
					name: e.name,
					domain: e.name
				}) : null,
				n === "creator" && !e.entity_id && !e.has_avatar && s ? /* @__PURE__ */ (0, Z.jsx)(Pa, {
					name: e.name,
					domain: s
				}) : null,
				n !== "none" && n !== "domain" && (e.entity_id || e.has_avatar || !s) ? /* @__PURE__ */ (0, Z.jsx)(Fa, { html: Ue(e.name, e.entity_id ? {
					id: e.entity_id,
					has_image: !!e.has_image,
					image_version: e.image_version,
					avatar_focus: e.avatar_focus,
					avatar_stand_in: e.avatar_stand_in
				} : null, e.has_avatar ? e.representative_asset_id ?? null : null, n === "creator" ? "creator" : t || "performer") }) : null,
				/* @__PURE__ */ (0, Z.jsxs)("span", {
					className: "flex min-w-0 grow flex-col gap-0.5",
					children: [/* @__PURE__ */ (0, Z.jsx)("b", {
						className: "min-w-0 text-body-medium break-words text-text-primary",
						children: e.name
					}), /* @__PURE__ */ (0, Z.jsx)("small", {
						className: "text-caption-1-regular text-text-secondary",
						children: It(e)
					})]
				}),
				o ? /* @__PURE__ */ (0, Z.jsx)(Pt, {
					"aria-hidden": !0,
					className: "size-4 shrink-0 text-text-tertiary"
				}) : null
			] }), l = "relative isolate flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left";
			return /* @__PURE__ */ (0, Z.jsx)("li", {
				className: "min-w-0",
				children: o ? /* @__PURE__ */ (0, Z.jsx)("button", {
					type: "button",
					onClick: () => i(t, e.name),
					className: `${l} cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring`,
					children: c
				}) : /* @__PURE__ */ (0, Z.jsx)("div", {
					className: l,
					children: c
				})
			}, `${e.name}:${r}`);
		})
	});
}
function La({ label: e, panels: i, onSignal: a }) {
	return /* @__PURE__ */ (0, Z.jsxs)(r, {
		className: `${Ge({ padding: "none" })} flex flex-col`,
		children: [/* @__PURE__ */ (0, Z.jsx)("div", {
			className: "px-4 pt-3",
			children: /* @__PURE__ */ (0, Z.jsx)(xe, {
				"aria-label": e,
				className: ye,
				children: i.map((e) => /* @__PURE__ */ (0, Z.jsx)(n, {
					id: e.id,
					className: ve,
					children: e.name
				}, e.id))
			})
		}), i.map((e) => /* @__PURE__ */ (0, Z.jsx)(t, {
			id: e.id,
			className: "px-4 pt-3.5 pb-4",
			children: /* @__PURE__ */ (0, Z.jsx)(Ia, {
				...e.props,
				onSignal: a
			})
		}, e.id))]
	});
}
function Ra({ data: e, onSignal: t, navigate: n }) {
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
	return /* @__PURE__ */ (0, Z.jsxs)("section", {
		className: fa,
		"aria-label": H("manage:taste.summary"),
		children: [
			/* @__PURE__ */ (0, Z.jsxs)("header", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, Z.jsx)("h3", {
						className: "text-title-2-medium text-text-primary",
						children: H("manage:taste.summary")
					}),
					/* @__PURE__ */ (0, Z.jsx)("p", {
						className: "max-w-prose text-title-2-regular wrap-anywhere text-text-primary",
						children: I(r, "headline")
					}),
					/* @__PURE__ */ (0, Z.jsxs)("p", {
						className: "flex flex-wrap items-center gap-2 text-body-2-regular text-text-secondary",
						children: [/* @__PURE__ */ (0, Z.jsx)("i", {
							"aria-hidden": !0,
							className: `size-2 shrink-0 rounded-full ${i.level === "high" ? "bg-status-lime-text" : i.level === "medium" ? "bg-status-yellow-text" : "bg-text-tertiary"}`
						}), /* @__PURE__ */ (0, Z.jsx)("span", {
							className: "min-w-0 wrap-anywhere",
							children: I(i, "label") || H("manage:taste.stillLearning")
						})]
					})
				]
			}),
			r.points?.length ? /* @__PURE__ */ (0, Z.jsx)("div", {
				className: "inline-grid w-full gap-3 sm:grid-cols-2",
				children: r.points.map((e) => /* @__PURE__ */ (0, Z.jsxs)("div", {
					className: `flex min-w-0 flex-col gap-1 ${pa}`,
					children: [/* @__PURE__ */ (0, Z.jsx)("span", {
						className: "text-caption-1-regular text-text-secondary",
						children: I(e, "label")
					}), /* @__PURE__ */ (0, Z.jsx)("b", {
						className: "text-body-2-medium break-words text-text-primary",
						children: I(e, "text")
					})]
				}, e.label))
			}) : null,
			a.length ? /* @__PURE__ */ (0, Z.jsx)("div", {
				className: "flex flex-col gap-2",
				children: a.map((e) => /* @__PURE__ */ (0, Z.jsxs)("button", {
					type: "button",
					onClick: e.act,
					className: `flex w-full min-w-0 cursor-pointer items-center gap-3 ${pa} text-left outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring`,
					children: [/* @__PURE__ */ (0, Z.jsxs)("span", {
						className: "flex min-w-0 grow flex-col gap-1",
						children: [/* @__PURE__ */ (0, Z.jsx)("b", {
							className: "text-body-2-medium wrap-anywhere text-text-primary",
							children: e.title
						}), /* @__PURE__ */ (0, Z.jsx)("small", {
							className: "text-caption-1-regular wrap-anywhere text-text-secondary",
							children: e.detail
						})]
					}), /* @__PURE__ */ (0, Z.jsx)(Pt, {
						"aria-hidden": !0,
						className: "size-4 shrink-0 text-text-tertiary"
					})]
				}, e.key))
			}) : /* @__PURE__ */ (0, Z.jsx)(te, {
				size: "compact",
				icon: Nt,
				title: H("manage:taste.nothingToExplore"),
				actions: /* @__PURE__ */ (0, Z.jsx)(c, {
					size: "small",
					href: "/",
					children: H("manage:shared.browseCollection")
				}),
				children: ga
			})
		]
	});
}
function za({ onboarding: e, done: t }) {
	let [n, r] = (0, G.useState)(() => {
		try {
			return localStorage.getItem(ka) === "1";
		} catch {
			return !1;
		}
	});
	return t || n ? null : /* @__PURE__ */ (0, Z.jsx)("div", {
		"data-history-guide": "",
		className: "min-w-0 [&_summary]:min-h-9 [&_summary]:w-fit [&_summary]:gap-2",
		children: /* @__PURE__ */ (0, Z.jsxs)(T, {
			trailing: !0,
			summary: H("manage:taste.importGuide"),
			defaultOpen: e,
			children: [
				/* @__PURE__ */ (0, Z.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Ta
				}),
				/* @__PURE__ */ (0, Z.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Ea
				}),
				/* @__PURE__ */ (0, Z.jsxs)("ul", {
					className: "flex list-disc flex-col gap-1 pl-5 text-body-2-regular text-text-secondary",
					children: [/* @__PURE__ */ (0, Z.jsx)("li", { children: ja(H("manage:taste.guideChrome", { link: Aa }), /* @__PURE__ */ (0, Z.jsxs)("a", {
						href: "https://takeout.google.com/",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "text-text-primary underline-offset-4 hover:underline",
						children: ["Google Takeout", /* @__PURE__ */ (0, Z.jsx)(Ne, {
							"aria-hidden": !0,
							className: "size-(--icon-inline) shrink-0"
						})]
					})) }), /* @__PURE__ */ (0, Z.jsx)("li", { children: ja(H("manage:taste.guideOther", { link: Aa }), /* @__PURE__ */ (0, Z.jsxs)("a", {
						href: "https://github.com/purarue/browserexport",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "text-text-primary underline-offset-4 hover:underline",
						children: ["browserexport", /* @__PURE__ */ (0, Z.jsx)(Ne, {
							"aria-hidden": !0,
							className: "size-(--icon-inline) shrink-0"
						})]
					})) })]
				}),
				/* @__PURE__ */ (0, Z.jsx)("p", {
					className: "text-body-2-regular text-text-secondary",
					children: Da
				}),
				/* @__PURE__ */ (0, Z.jsx)("span", {
					className: "self-start",
					children: /* @__PURE__ */ (0, Z.jsx)(s, {
						variant: "secondary",
						size: "small",
						onClick: () => {
							try {
								localStorage.setItem(ka, "1");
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
function Ba({ busy: t, onRefresh: n, onImport: r, onImportBookmarks: i }) {
	let a = (0, G.useRef)(null), [o, c] = (0, G.useState)(!1), l = (e) => {
		c(!1), e();
	};
	return /* @__PURE__ */ (0, Z.jsxs)(Z.Fragment, { children: [/* @__PURE__ */ (0, Z.jsxs)("span", {
		"data-guide-target": "history-import",
		"data-split-size": "small",
		"data-button-group": !0,
		"data-split-button": !0,
		"data-variant": "primary",
		children: [/* @__PURE__ */ (0, Z.jsx)(s, {
			size: "small",
			leadingIcon: ee,
			title: ma,
			onClick: n,
			...P(t),
			children: H("manage:taste.readBrowserHistory")
		}), /* @__PURE__ */ (0, Z.jsx)(s, {
			size: "small",
			ref: a,
			iconOnly: !0,
			leadingIcon: Qe,
			"aria-label": H("manage:taste.moreHistoryOptions"),
			"aria-haspopup": "dialog",
			"aria-expanded": o,
			...P(t),
			onClick: () => {
				t || c(!0);
			}
		})]
	}), /* @__PURE__ */ (0, Z.jsx)(e, {
		triggerRef: a,
		isOpen: o,
		onOpenChange: c,
		placement: "bottom end",
		offset: 4,
		className: ue,
		children: /* @__PURE__ */ (0, Z.jsxs)(de, {
			"aria-label": H("manage:taste.moreHistoryOptions"),
			className: "flex w-52 flex-col gap-1 outline-none",
			children: [
				/* @__PURE__ */ (0, Z.jsxs)("button", {
					type: "button",
					className: da,
					onClick: () => l(n),
					children: [/* @__PURE__ */ (0, Z.jsx)(ee, {
						"aria-hidden": !0,
						className: "size-4 shrink-0"
					}), H("manage:taste.readBrowserHistory")]
				}),
				/* @__PURE__ */ (0, Z.jsxs)("button", {
					type: "button",
					className: da,
					onClick: () => l(r),
					children: [/* @__PURE__ */ (0, Z.jsx)(_e, {
						"aria-hidden": !0,
						className: "size-4 shrink-0"
					}), H("manage:taste.importHistoryFile")]
				}),
				/* @__PURE__ */ (0, Z.jsxs)("button", {
					type: "button",
					className: da,
					onClick: () => l(i),
					children: [/* @__PURE__ */ (0, Z.jsx)(ot, {
						"aria-hidden": !0,
						className: "size-4 shrink-0"
					}), H("manage:taste.importBookmarksFile")]
				})
			]
		})
	})] });
}
function Va({ sources: e, browsers: t, window: n, toast: r, emptyActions: i }) {
	let a = xn({
		mutationFn: (e) => zt(e, n),
		onSuccess: (e) => {
			B.setQueryData(U(n), e.dashboard), r(H("manage:taste.sourceRemoved"));
		}
	});
	return /* @__PURE__ */ (0, Z.jsxs)(la, {
		browsers: t,
		sources: e,
		range: n,
		children: [a.error ? /* @__PURE__ */ (0, Z.jsx)("div", {
			className: "sm:col-span-2",
			children: /* @__PURE__ */ (0, Z.jsx)(N, {
				tone: "error",
				children: R(a.error)
			})
		}) : null, e.length ? /* @__PURE__ */ (0, Z.jsx)(Z.Fragment, { children: e.filter((e) => !t.some((t) => t.source_keys?.includes(e.source_key))).map((e) => /* @__PURE__ */ (0, Z.jsxs)("div", {
			"data-taste-source": "import",
			className: ca,
			children: [
				/* @__PURE__ */ (0, Z.jsx)("span", {
					className: "inline-grid size-8 shrink-0 place-items-center rounded-lg text-text-secondary",
					children: e.browser === "browserexport" ? /* @__PURE__ */ (0, Z.jsx)(_e, {
						"aria-hidden": !0,
						className: "size-4"
					}) : /* @__PURE__ */ (0, Z.jsx)(Ie, {
						"aria-hidden": !0,
						className: "size-4"
					})
				}),
				/* @__PURE__ */ (0, Z.jsxs)("span", {
					className: "flex min-w-0 grow flex-col gap-0.5",
					children: [/* @__PURE__ */ (0, Z.jsx)("b", {
						className: "min-w-0 text-body-2-medium break-words text-text-primary",
						children: e.profile
					}), /* @__PURE__ */ (0, Z.jsx)("small", {
						className: "min-w-0 text-caption-1-regular break-words text-text-secondary",
						children: H(e.bookmarks ? "manage:taste.importedBookmarks" : "manage:taste.importedHistory", {
							host: e.host,
							count: Number(e.visits || e.bookmarks || 0)
						})
					})]
				}),
				/* @__PURE__ */ (0, Z.jsx)(s, {
					variant: "secondary",
					size: "small",
					"aria-label": H("manage:taste.removeSourceLabel", { source: e.profile }),
					className: "shrink-0",
					iconOnly: !0,
					leadingIcon: w,
					...P(a.isPending),
					onClick: () => {
						a.isPending || Ye({
							title: H("manage:taste.removeSource"),
							body: Oa,
							confirmLabel: H("manage:taste.removeSource"),
							holdToConfirm: !0,
							onConfirm: () => a.mutateAsync(e.source_key)
						});
					}
				})
			]
		}, e.source_key)) }) : t.length ? null : /* @__PURE__ */ (0, Z.jsx)(te, {
			size: "compact",
			icon: Ie,
			title: H("manage:taste.noSourcesTitle"),
			actions: i,
			children: ha
		})]
	});
}
function Ha(e) {
	let { onSignal: i, navigate: o, toast: l, onboarding: u } = e, [d, f] = (0, G.useState)("all"), [p, m] = (0, G.useState)("browser"), h = (0, G.useRef)(null), g = (0, G.useRef)(null), _ = Cn({
		queryKey: U(d),
		queryFn: ({ signal: e }) => $e(d, e),
		placeholderData: Ot,
		refetchInterval: on
	}), { job: v, running: y, outcome: b, start: x } = mn({
		queryKey: De,
		queryFn: ({ signal: e }) => et(e),
		start: () => $t(d),
		taskKey: Oe,
		onFinish: (e) => {
			e.status !== "failed" && (B.invalidateQueries({ queryKey: ["taste"] }), l(e.warnings?.length ? H("manage:taste.partialHistory") : H("manage:taste.analysisUpdated")));
		}
	}), S = xn({
		mutationFn: (e) => $e(e, void 0, !0),
		onSuccess: (e, t) => {
			B.setQueryData(U(t), e);
		}
	}), [C, w] = (0, G.useState)(null), T = xn({
		mutationFn: (e) => bt(e, w),
		onSuccess: (e) => {
			B.setQueryData(U("all"), e.dashboard), f("all"), l(H("manage:taste.dataImported"));
		}
	}), E = (e) => {
		T.isPending || (T.reset(), w(null), T.mutate(e));
	}, ee = (e) => {
		let t = e.currentTarget.files?.[0];
		e.currentTarget.value = "", t && E(t);
	}, D = () => {
		y || x.isPending || (x.reset(), x.mutate());
	}, O = _.data;
	if (!O) return /* @__PURE__ */ (0, Z.jsx)(Vn, { children: /* @__PURE__ */ (0, Z.jsx)(N, {
		tone: "error",
		title: H("manage:taste.loadFailedTitle"),
		children: _.error ? R(_.error) : H("manage:taste.loadFailedBody")
	}) });
	let k = O.summary || {}, re = O.coverage || {}, A = O.rankings || {}, ie = O.storage || {}, j = rn(A.browser_categories || []), ae = Ft(j).length > 0, oe = O.gaps || [], M = re.tagged || 0, se = re.identified || 0, ce = x.error ? R(x.error) : T.error ? R(T.error) : S.error ? R(S.error) : b?.status === "failed" ? Et(b, "error") || H("manage:taste.readNotFound") : "", le = /* @__PURE__ */ (0, Z.jsxs)("div", {
		className: "flex flex-wrap justify-center gap-2",
		children: [/* @__PURE__ */ (0, Z.jsx)(s, {
			variant: "secondary",
			...P(y || x.isPending || T.isPending),
			onClick: D,
			children: H("manage:taste.readBrowserHistory")
		}), /* @__PURE__ */ (0, Z.jsx)(s, {
			variant: "secondary",
			...P(T.isPending),
			onClick: () => h.current?.click(),
			children: H("manage:taste.importHistoryFile")
		})]
	});
	return /* @__PURE__ */ (0, Z.jsx)(Vn, { children: /* @__PURE__ */ (0, Z.jsxs)(Ma, {
		value: d === "all" ? p === "peach" ? /* @__PURE__ */ (0, Z.jsx)(c, {
			size: "small",
			variant: "secondary",
			href: "/",
			children: H("manage:shared.browseCollection")
		}) : le : /* @__PURE__ */ (0, Z.jsx)(s, {
			size: "small",
			variant: "secondary",
			onClick: () => f("all"),
			children: H("manage:taste.viewAllTime")
		}),
		children: [
			/* @__PURE__ */ (0, Z.jsxs)(r, {
				selectedKey: p,
				onSelectionChange: (e) => m(String(e)),
				className: "flex flex-col gap-5",
				children: [
					/* @__PURE__ */ (0, Z.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, Z.jsxs)(xe, {
							"aria-label": H("manage:taste.evidenceLabel"),
							className: ye,
							children: [/* @__PURE__ */ (0, Z.jsx)(n, {
								id: "peach",
								className: ve,
								children: H("manage:taste.peachActivity")
							}), /* @__PURE__ */ (0, Z.jsx)(n, {
								id: "browser",
								className: ve,
								children: H("manage:taste.browserHistory")
							})]
						}), /* @__PURE__ */ (0, Z.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, Z.jsx)(Se, {
								"aria-label": H("manage:taste.rangeLabel"),
								selectedKey: d,
								onSelectionChange: (e) => {
									e !== null && f(String(e));
								},
								children: ke.map(([e, t]) => /* @__PURE__ */ (0, Z.jsx)(Ce, {
									id: e,
									children: t
								}, e))
							}), /* @__PURE__ */ (0, Z.jsxs)(ne, {
								label: H("manage:taste.importHistoryFile"),
								disabled: T.isPending || y || x.isPending,
								compact: !0,
								onFile: E,
								children: [
									/* @__PURE__ */ (0, Z.jsx)(Ba, {
										busy: y || x.isPending || T.isPending,
										onRefresh: D,
										onImport: () => h.current?.click(),
										onImportBookmarks: () => g.current?.click()
									}),
									/* @__PURE__ */ (0, Z.jsx)("input", {
										ref: h,
										type: "file",
										tabIndex: -1,
										"aria-hidden": !0,
										className: "hidden",
										onChange: ee
									}),
									/* @__PURE__ */ (0, Z.jsx)("input", {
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
					/* @__PURE__ */ (0, Z.jsx)(za, {
						onboarding: u,
						done: !!(k.history_sources || O.updated_at)
					}),
					/* @__PURE__ */ (0, Z.jsxs)("div", {
						"aria-live": "polite",
						className: "flex flex-col gap-3 empty:hidden",
						children: [
							y ? /* @__PURE__ */ (0, Z.jsx)(Ae, {
								kind: ze("taste-refresh"),
								label: Et(v, "message") || H("manage:taste.refreshing"),
								value: v?.checked,
								total: v?.total
							}) : null,
							T.isPending && (C?.sent ? /* @__PURE__ */ (0, Z.jsx)(Ae, {
								kind: "gather",
								label: H("manage:taste.importing")
							}) : /* @__PURE__ */ (0, Z.jsx)("div", {
								className: "rounded-2lg bg-background-tertiary-default px-4 py-3",
								children: /* @__PURE__ */ (0, Z.jsx)(Me, {
									reading: C,
									label: /* @__PURE__ */ (0, Z.jsxs)("span", {
										className: "inline-flex items-center gap-2",
										children: [/* @__PURE__ */ (0, Z.jsx)(a, { kind: "linear-dots" }), H("manage:taste.uploading")]
									})
								})
							})),
							O.stale && O.error ? /* @__PURE__ */ (0, Z.jsx)(N, {
								tone: "error",
								action: /* @__PURE__ */ (0, Z.jsx)(s, {
									variant: "secondary",
									size: "small",
									...P(S.isPending),
									onClick: () => S.mutate(d),
									children: H("manage:shared.retryNow")
								}),
								children: H("manage:taste.updateFailedStale", {
									time: sn(O.computed_at),
									error: Yt(O.message_code ?? "", O.error, O.message_params)
								})
							}) : O.stale ? /* @__PURE__ */ (0, Z.jsx)(Ae, {
								kind: ze("taste-refresh"),
								label: H("manage:taste.updatingStale", { time: sn(O.computed_at) })
							}) : null,
							ce ? /* @__PURE__ */ (0, Z.jsx)(N, {
								tone: "error",
								children: ce
							}) : null,
							b?.warnings?.length ? /* @__PURE__ */ (0, Z.jsx)(N, {
								tone: "warning",
								children: Xt(b.warnings, b.warning_codes, b.warning_params).join(H("shell:format.semicolonSeparator"))
							}) : null
						]
					}),
					/* @__PURE__ */ (0, Z.jsxs)(t, {
						id: "browser",
						className: "flex flex-col gap-5",
						children: [
							/* @__PURE__ */ (0, Z.jsxs)("div", {
								className: be,
								children: [
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 0,
										icon: un,
										term: H("manage:tasteSkeleton.browsingHistory"),
										figure: Number(k.history_visits || 0).toLocaleString(),
										detail: vt(k),
										detailTitle: k.range_start && k.range_end ? `${nn(k.range_start)}—${nn(k.range_end)}` : void 0
									}),
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 1,
										icon: kt,
										term: H("manage:tasteSkeleton.tasteDimensions"),
										figure: j.length.toLocaleString(),
										detail: j[0]?.name || H("manage:taste.noTopDimension")
									}),
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 2,
										icon: Nt,
										term: H("manage:tasteSkeleton.browsingLeads"),
										figure: oe.length.toLocaleString(),
										detail: oe[0]?.name || H("manage:taste.noBrowsingLeads")
									}),
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 3,
										icon: ot,
										term: H("manage:taste.bookmarks"),
										figure: Number(k.bookmarks || 0).toLocaleString(),
										detail: H("manage:taste.privateExports", {
											count: Number(ie.exports || 0),
											size: at(ie.bytes || 0)
										})
									})
								]
							}),
							/* @__PURE__ */ (0, Z.jsxs)("section", {
								className: ae ? `${fa} md:flex-row md:gap-6` : fa,
								"aria-label": H("manage:taste.browsingProfile"),
								children: [/* @__PURE__ */ (0, Z.jsxs)("div", {
									className: ae ? "flex shrink-0 flex-col gap-2 pb-5 md:w-80 md:pr-6 md:pb-0" : "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1",
									children: [
										/* @__PURE__ */ (0, Z.jsx)("span", {
											className: "text-caption-1-regular text-text-secondary",
											children: H("manage:taste.browsingProfile")
										}),
										ae ? /* @__PURE__ */ (0, Z.jsx)(aa, {
											rows: j,
											label: H("manage:taste.topDimensions")
										}) : null,
										/* @__PURE__ */ (0, Z.jsx)("small", {
											className: "text-caption-1-regular text-text-secondary",
											children: O.updated_at ? H("manage:taste.updatedAt", { date: nn(O.updated_at) }) : H("manage:taste.historyNotFetched")
										})
									]
								}), /* @__PURE__ */ (0, Z.jsx)("div", {
									className: "flex min-w-0 grow flex-col",
									children: j.length ? /* @__PURE__ */ (0, Z.jsx)(oa, {
										rows: j,
										label: H("manage:taste.dimensionRanking")
									}) : /* @__PURE__ */ (0, Z.jsx)(te, {
										size: "compact",
										icon: Nt,
										title: H("manage:taste.noDimensions"),
										actions: /* @__PURE__ */ (0, Z.jsx)(Na, {}),
										children: _a
									})
								})]
							}),
							/* @__PURE__ */ (0, Z.jsx)(Mn, {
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
							/* @__PURE__ */ (0, Z.jsx)(sa, { flows: O.creator_flows }),
							/* @__PURE__ */ (0, Z.jsx)(La, {
								label: H("manage:taste.browserDimensions"),
								onSignal: i,
								panels: [
									{
										id: "tags",
										name: H("manage:shared.tags"),
										props: {
											rows: A.browser_tags || [],
											kind: "tag",
											visual: "none",
											empty: ya
										}
									},
									{
										id: "creators",
										name: H("manage:shared.creators"),
										props: {
											rows: A.browser_creators || [],
											kind: "creator",
											visual: "creator",
											empty: ba
										}
									},
									{
										id: "performers",
										name: H("manage:shared.actresses"),
										props: {
											rows: A.browser_performers || [],
											kind: "performer",
											visual: "entity",
											empty: H("manage:taste.noActressHistory")
										}
									},
									{
										id: "domains",
										name: H("manage:taste.topSites"),
										props: {
											rows: A.domains || [],
											kind: "",
											visual: "domain",
											empty: xa
										}
									},
									{
										id: "gaps",
										name: H("manage:tasteSkeleton.browsingLeads"),
										props: {
											rows: oe,
											kind: "",
											visual: "none",
											empty: va
										}
									}
								]
							})
						]
					}),
					/* @__PURE__ */ (0, Z.jsxs)(t, {
						id: "peach",
						className: "flex flex-col gap-5",
						children: [
							/* @__PURE__ */ (0, Z.jsxs)("div", {
								className: be,
								children: [
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 0,
										icon: Pe,
										term: H("manage:taste.watchedInPeach"),
										figure: Number(k.peach_items || 0).toLocaleString(),
										detail: an(k.peach_seconds || 0)
									}),
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 1,
										icon: Re,
										term: H("manage:shared.like"),
										figure: Number(k.liked || 0).toLocaleString()
									}),
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 2,
										icon: We,
										term: H("manage:taste.disliked"),
										figure: Number(k.disliked || 0).toLocaleString()
									}),
									/* @__PURE__ */ (0, Z.jsx)($, {
										accent: 3,
										icon: kt,
										term: H("manage:taste.tagged"),
										figure: M.toLocaleString()
									})
								]
							}),
							/* @__PURE__ */ (0, Z.jsxs)("section", {
								className: `${fa} md:flex-row md:gap-6`,
								"aria-label": H("manage:taste.peachViewing"),
								children: [/* @__PURE__ */ (0, Z.jsxs)("div", {
									className: "flex shrink-0 flex-col gap-0.5 pb-5 md:w-72 md:pr-6 md:pb-0",
									children: [
										/* @__PURE__ */ (0, Z.jsx)("span", {
											className: "text-caption-1-regular text-text-secondary",
											children: H("manage:taste.peachViewing")
										}),
										/* @__PURE__ */ (0, Z.jsx)("b", {
											className: "text-display-4-medium tabular-nums text-text-primary",
											children: Number(k.peach_items || 0).toLocaleString()
										}),
										/* @__PURE__ */ (0, Z.jsx)("span", {
											className: "text-body-2-regular text-text-secondary",
											children: H("manage:taste.watchedOrRatedUnit", { count: Number(k.peach_items || 0) })
										})
									]
								}), /* @__PURE__ */ (0, Z.jsxs)("div", {
									className: "flex min-w-0 grow flex-col",
									children: [/* @__PURE__ */ (0, Z.jsx)(Ua, {
										term: H("manage:taste.tagged"),
										value: M,
										rest: re.untagged || 0
									}), /* @__PURE__ */ (0, Z.jsx)(Ua, {
										term: H("manage:taste.identified"),
										value: se,
										rest: re.unidentified || 0
									})]
								})]
							}),
							/* @__PURE__ */ (0, Z.jsx)(La, {
								label: H("manage:taste.peachDimensions"),
								onSignal: i,
								panels: [
									{
										id: "tags",
										name: H("manage:shared.tags"),
										props: {
											rows: A.peach_tags || [],
											kind: "tag",
											visual: "none",
											empty: Sa
										}
									},
									{
										id: "creators",
										name: H("manage:shared.creators"),
										props: {
											rows: A.peach_creators || [],
											kind: "creator",
											visual: "creator",
											empty: Ca
										}
									},
									{
										id: "performers",
										name: H("manage:shared.actresses"),
										props: {
											rows: A.peach_performers || [],
											kind: "performer",
											visual: "entity",
											empty: wa
										}
									}
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, Z.jsx)(Ra, {
				data: O,
				onSignal: i,
				navigate: o
			}),
			/* @__PURE__ */ (0, Z.jsx)(Va, {
				sources: O.sources || [],
				browsers: O.browsers || [],
				window: d,
				toast: l,
				emptyActions: le
			})
		]
	}) });
}
function Ua({ term: e, value: t, rest: n }) {
	let r = Math.max(t + n, 1);
	return /* @__PURE__ */ (0, Z.jsxs)("div", {
		className: "flex flex-col gap-1.5 border-b border-separator-border py-3 last:border-b-0",
		children: [/* @__PURE__ */ (0, Z.jsxs)("p", {
			className: "flex items-baseline justify-between gap-3 text-body-2-regular text-text-primary",
			children: [/* @__PURE__ */ (0, Z.jsx)("span", { children: e }), /* @__PURE__ */ (0, Z.jsxs)("b", {
				className: "text-body-2-medium tabular-nums",
				children: [t.toLocaleString(), /* @__PURE__ */ (0, Z.jsx)("span", {
					className: "ml-1.5 text-caption-1-regular text-text-secondary",
					children: H("manage:taste.remainingCount", { count: n })
				})]
			})]
		}), /* @__PURE__ */ (0, Z.jsx)(he, {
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
export { ka as TASTE_GUIDE_KEY, Ha as TastePage };

//# debugId=1f040bca-4311-4c8a-a042-4ae4c65f546e