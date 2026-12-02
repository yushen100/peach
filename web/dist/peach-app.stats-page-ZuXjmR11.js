(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "da8d2714-e316-4e69-9550-99da73aed693", e._sentryDebugIdIdentifier = "sentry-dbid-da8d2714-e316-4e69-9550-99da73aed693");
	} catch {}
})();
import { $b4f18e3395fe64d7$export$3d96ec278d3efce4 as e, $b4f18e3395fe64d7$export$3e41faf802a29e71 as t, $b4f18e3395fe64d7$export$b2539bed5023c21c as n, $b4f18e3395fe64d7$export$e51a686c67fdaa2d as r, AnimatedItems as i, BC as a, Breadcrumb as o, BreadcrumbItem as s, Button as c, ButtonLink as l, CHART_CARD as u, CHART_COLORS as d, COVERAGE_LABELS as f, Cell as p, ChartBackground as m, ChartContainer as h, ChartEmpty as g, ChartLegend as _, ChartLegendContent as v, ChartTip as y, ChartTooltip as b, ChartTooltipContent as x, DataLabelColorsContextProvider as S, DataLabelThemeContextProvider as C, DataTable as w, DefaultZIndexes as T, EmptyState as E, EntryFillDefinitions as ee, FillObjectDefinition as te, IndexSearch as D, LOC as ne, LabelListFromLabelProp as re, Layer as O, LinkButton as ie, ListCredits as ae, ListIdentity as oe, ListLibrary as se, ListPeople as ce, LoadingIndicator as le, MEDIA_SOURCE_ICONS as ue, NR as de, OpenDetailsIcon as fe, PolarLabelListContextProvider as pe, Progress as k, QueryErrorNote as me, RegisterGraphicalItemId as he, SEGMENT as ge, SEGMENTED_TRACK as _e, STATS_KEY as ve, STAT_STRIP as ye, Sector as A, SegmentedTabList as be, SetPolarGraphicalItem as xe, SetPolarLegendPayload as Se, SetTooltipEntrySettings as Ce, Shape as we, SourceMark as Te, StatCard as Ee, StatusLabel as De, Xc as Oe, Xt as ke, ZIndexLayer as Ae, _8 as je, __toESM as Me, adaptEventsOfChild as Ne, appSettingsStore as Pe, arrayTooltipSearcher as Fe, bandRows as Ie, busyProps as Le, cardClass as Re, clsx as ze, codedText as Be, combineAllBarPositions as Ve, combineBarPosition as He, combineBarSizeList as Ue, combineStackedData as We, coverageRoute as Ge, createSelector as j, entityPath as Ke, fetchStats as qe, findAllByType as Je, fmtCount as M, fmtSize as N, getActiveStyleOverrides as Ye, getBandSizeOfAxis as P, getBaseValueOfBar as Xe, getCateCoordinateOfBar as Ze, getColorsCount as Qe, getEntryColor as $e, getEntryFillId as et, getEntryFillObject as tt, getEntryShapeColors as nt, getEntryStyleOverrides as rt, getFillUrl as it, getNormalizedStackId as at, getSeriesFillId as ot, getTooltipNameProp as st, getValueByDataKey as ct, getZIndexFromUnknown as lt, hasEntryFillObjects as ut, interpolate as F, isCategoricalAxis as dt, isNullish as ft, javDisplayName as pt, javTitleHtml as mt, known as ht, lengthRows as gt, mM as I, matchAppend as _t, mathSign as vt, mediumRows as yt, noop as bt, omit as xt, omitEntrySvgProps as St, peachHistory$1 as Ct, percentText as wt, playedFor as Tt, radialArc as Et, radialBarSize as Dt, radialCeiling as Ot, radialSlices as kt, reachedShare as At, readEntryFill as jt, rememberPageSize as Mt, replayRows as Nt, require_jsx_runtime as Pt, require_react as Ft, resolveDefaultProps as It, selectActiveTooltipIndex as Lt, selectAngleAxis as Rt, selectBarCategoryGap as zt, selectBarGap as Bt, selectChartDataAndAlwaysIgnoreIndexes as Vt, selectChartDataWithIndexes as Ht, selectChartLayout as L, selectPolarViewBox as Ut, selectRadiusAxis as Wt, selectRootBarSize as Gt, selectRootMaxBarSize as Kt, settingsPath as qt, shellNavigate as Jt, showToast$1 as Yt, sliceConfig as Xt, sliceKey as Zt, splitFill as Qt, statCardClass as $t, statsItemsQuery as en, statsPath as R, statsSkeleton as tn, svgPropertiesNoEvents as nn, svgPropertiesNoEventsFromUnknown as rn, t as z, truncateByDomain as an, uo as on, updateManagedRoute as sn, useAction as cn, useAnimationCallbacks as ln, useAppSelector as un, useBackwardsCompatibleTheme as dn, useCatalogArtworkWindow as fn, useEffectiveDataKey as pn, useGraphicalItemIdentity as mn, useGraphicalItemThemeFill as hn, useMouseClickItemDispatch as gn, useMouseEnterItemDispatch as _n, useMouseLeaveItemDispatch as vn, usePolarChartLayout as yn, useQuery as bn, useSeriesLabelThemeResolver as xn, useThemedActiveStyles as Sn, useUnthemedColors as Cn, watchNote as wn, watchedShare as Tn, withEntryFillColor as En } from "./peach-app.js";
import { ActivityHeat as Dn, BarCard as B, ExpandableRanking as On, PolarAngleAxis as kn, selectPolarAxisScale as An, selectPolarAxisTicks as jn, selectPolarGraphicalItemAxisTicks as Mn } from "./peach-app.expandable-ranking-BJ_4tsz0.js";
import { ConnectionStatus as Nn } from "./peach-app.connection-status-C8hVIgjG.js";
import { Page as Pn } from "./peach-app.page-QAncjzM1.js";
import { PolarChart as Fn, defaultPolarChartProps as In, selectPolarStackGroups as Ln, selectUnfilteredPolarItems as Rn } from "./peach-app.PolarChart-CeCYLBHr.js";
// node_modules/recharts/es6/util/RadialBarUtils.js
var V = /* @__PURE__ */ Me(Ft()), zn = ["option"];
function Bn(e, t) {
	if (e == null) return {};
	var n, r, i = Vn(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function Vn(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
var Hn = A;
function Un(e) {
	return typeof e == "string" ? parseInt(e, 10) : e;
}
function Wn(e) {
	var t = e.option, n = Bn(e, zn);
	return /*#__PURE__*/ V.createElement(we, {
		option: t,
		DefaultShape: Hn,
		shapeProps: n
	});
}
// node_modules/recharts/es6/state/selectors/radialBarSelectors.js
function Gn(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function H(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Gn(Object(n), !0).forEach(function(t) {
			Kn(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Gn(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Kn(e, t, n) {
	return (t = qn(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function qn(e) {
	var t = Jn(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function Jn(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var U = j([(e, t) => Wt(e, t), (e, t) => An(e, "radiusAxis", t)], (e, t) => {
	if (e != null && t != null) return H(H({}, e), {}, { scale: t });
}), Yn = (e, t) => Mn(e, "radiusAxis", t, !1), W = j([(e, t, n) => Rt(e, n), (e, t, n) => An(e, "angleAxis", n)], (e, t) => {
	if (e != null && t != null) return H(H({}, e), {}, { scale: t });
}), Xn = (e, t, n) => jn(e, "angleAxis", n, !1), Zn = j([Rn, (e, t, n, r) => r], (e, t) => {
	if (e.some((e) => e.type === "radialBar" && t.dataKey === e.dataKey && t.stackId === e.stackId)) return t;
}), Qn = j([
	L,
	U,
	Yn,
	W,
	Xn
], (e, t, n, r, i) => dt(e, "radiusAxis") ? P(t, n, !1) : P(r, i, !1)), $n = j([
	W,
	U,
	L
], (e, t, n) => {
	var r = n === "radial" ? e : t;
	if (r != null && r.scale != null) return Xe({ numericAxis: r });
}), er = (e, t, n, r, i) => i, tr = (e, t, n, r, i) => n, nr = (e, t, n, r, i) => t, rr = (e, t, n, r, i) => r.maxBarSize, ir = (e) => e.type === "radialBar", ar = j([
	L,
	Rn,
	tr,
	nr
], (e, t, n, r) => t.filter((t) => e === "centric" ? t.angleAxisId === n : t.radiusAxisId === r).filter((e) => e.hide === !1).filter(ir)), or = j([
	ar,
	Gt,
	() => void 0
], Ue), sr = j([
	L,
	Kt,
	W,
	Xn,
	U,
	Yn,
	rr
], (e, t, n, r, i, a, o) => {
	var s = ft(o) ? t : o;
	return e === "centric" ? P(n, r, !0) ?? s ?? 0 : P(i, a, !0) ?? s ?? 0;
}), cr = j([
	or,
	Kt,
	Bt,
	zt,
	sr,
	Qn,
	rr
], Ve), lr = j([cr, Zn], He), ur = j([(e, t, n) => L(e) === "centric" ? Ln(e, "radiusAxis", t) : Ln(e, "angleAxis", n), Zn], We), dr = j([
	W,
	Xn,
	U,
	Yn,
	Ht,
	Zn,
	Qn,
	L,
	$n,
	Ut,
	er,
	lr,
	ur
], (e, t, n, r, i, a, o, s, c, l, u, d, f) => {
	var p = i.chartData, m = i.dataStartIndex, h = i.dataEndIndex;
	if (a == null || n == null || e == null || p == null || o == null || d == null || s !== "centric" && s !== "radial" || r == null || l == null) return [];
	var g = a.dataKey, _ = a.minAngle, v = a.minPointSize, y = l.cx, b = l.cy, x = l.startAngle, S = l.endAngle;
	return Fr({
		angleAxis: e,
		angleAxisTicks: t,
		bandSize: o,
		baseValue: c,
		cells: u,
		cx: y,
		cy: b,
		dataKey: g,
		dataStartIndex: m,
		displayedData: p.slice(m, h + 1),
		endAngle: S,
		layout: s,
		minAngle: _,
		minPointSize: v,
		pos: d,
		radiusAxis: n,
		radiusAxisTicks: r,
		stackedData: f,
		stackedDomain: f ? (s === "centric" ? n : e).scale.domain() : null,
		startAngle: x
	});
}), fr = j([Vt, (e, t) => t], (e, t) => {
	var n = e.chartData, r = e.dataStartIndex, i = e.dataEndIndex;
	if (n == null) return [];
	var a = n.slice(r, i + 1);
	return a.length === 0 ? [] : a.map((e) => ({
		type: t,
		value: e.name,
		payload: e
	}));
}), pr = [
	"shape",
	"activeShape",
	"cornerRadius",
	"id",
	"unthemedColors",
	"themedActiveStyles",
	"fillObject"
], mr = [
	"onMouseEnter",
	"onClick",
	"onMouseLeave"
], hr = ["value", "background"];
function G() {
	return G = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, G.apply(null, arguments);
}
function gr(e, t) {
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
		t % 2 ? gr(Object(n), !0).forEach(function(t) {
			_r(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : gr(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function _r(e, t, n) {
	return (t = vr(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function vr(e) {
	var t = yr(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function yr(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function br(e, t) {
	if (e == null) return {};
	var n, r, i = xr(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function xr(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
var Sr = [], Cr = [];
function wr(e) {
	var t = e.showLabels, n = e.sectors, r = e.fill, i = e.stroke, a = e.unthemedColors, o = e.children, s = V.useMemo(() => ({
		hasFilledShapes: !0,
		getShapeColors: (e) => nt(n[e], r, i, a)
	}), [
		n,
		r,
		i,
		a
	]), c = n.map((e) => ({
		value: e.value,
		payload: e.payload,
		parentViewBox: void 0,
		clockWise: !1,
		viewBox: {
			cx: e.cx,
			cy: e.cy,
			innerRadius: e.innerRadius,
			outerRadius: e.outerRadius,
			startAngle: e.startAngle,
			endAngle: e.endAngle,
			clockWise: !1
		},
		fill: e.fill
	}));
	return /*#__PURE__*/ V.createElement(pe, { value: t ? c : void 0 }, /*#__PURE__*/ V.createElement(S, { value: s }, o));
}
function Tr(e) {
	var t = e.sectors, n = e.allOtherRadialBarProps, r = e.showLabels, i = e.animationElapsedTime, a = e.isAnimating, o = e.isEntrance, s = n.shape, c = n.activeShape, l = n.cornerRadius, u = n.id, d = n.unthemedColors, f = n.themedActiveStyles, p = n.fillObject, m = br(n, pr), h = nn(m), g = p == null ? h : K(K({}, h), {}, { fill: it(ot(u)) }), _ = un(Lt), v = n.onMouseEnter, y = n.onClick, b = n.onMouseLeave, x = br(n, mr), S = _n(v, n.dataKey, u), C = vn(b), w = gn(y, n.dataKey, u);
	return t == null ? null : /*#__PURE__*/ V.createElement(wr, {
		showLabels: r,
		sectors: t,
		fill: m.fill,
		stroke: m.stroke,
		unthemedColors: d
	}, t.map((e, t) => {
		var n = !!(c && _ === String(t)), r = S(e, t), p = C(e, t), h = w(e, t), v = K(K(K(K(K(K(K({}, g), {}, { cornerRadius: Un(l) }, rt(e, d)), e), jt(e.payload).fillObject == null ? void 0 : { fill: it(et(u, t)) }), n ? Ye(c, f, e) : void 0), Ne(x, e, t)), {}, {
			onMouseEnter: r,
			onMouseLeave: p,
			onClick: h,
			className: ze("recharts-radial-bar-sector", e.className),
			forceCornerRadius: m.forceCornerRadius,
			cornerIsExternal: m.cornerIsExternal,
			animationElapsedTime: i,
			isAnimating: a,
			isEntrance: o,
			isActive: n,
			option: n && c != null ? c : s,
			index: t
		});
		return n ? /*#__PURE__*/ V.createElement(Ae, {
			zIndex: T.activeBar,
			key: `sector-${t}`
		}, /*#__PURE__*/ V.createElement(Wn, v)) : /*#__PURE__*/ V.createElement(Wn, G({ key: `sector-${t}` }, v));
	}), /*#__PURE__*/ V.createElement(re, { label: n.label }), n.children);
}
var Er = (e, t) => e == null ? [] : t === 1 ? e.flatMap((e) => e.status === "removed" ? [] : [e.next]) : e.flatMap((e) => e.status === "removed" ? [] : e.status === "matched" ? [K(K({}, e.next), {}, {
	startAngle: F(e.prev.startAngle, e.next.startAngle, t),
	endAngle: F(e.prev.endAngle, e.next.endAngle, t)
})] : [K(K({}, e.next), {}, { endAngle: F(e.next.startAngle, e.next.endAngle, t) })]);
function Dr(e) {
	var t = e.props, n = e.previousSectorsRef, r = t.sectors, a = t.isAnimationActive, o = t.animationBegin, s = t.animationDuration, c = t.animationEasing, l = t.onAnimationStart, u = t.onAnimationEnd, d = ln(l, u), f = d.isAnimating, p = d.handleAnimationStart, m = d.handleAnimationEnd, h = yn();
	return h == null ? null : /*#__PURE__*/ V.createElement(i, {
		animationInput: t,
		animationIdPrefix: "recharts-radialbar-",
		items: r,
		previousItemsRef: n,
		isAnimationActive: a,
		animationBegin: o,
		animationDuration: s,
		animationEasing: c,
		onAnimationStart: p,
		onAnimationEnd: m,
		animationInterpolateFn: t.animationInterpolateFn,
		animationMatchBy: t.animationMatchBy,
		layout: h
	}, (e, n, r) => /*#__PURE__*/ V.createElement(Tr, {
		sectors: e,
		allOtherRadialBarProps: t,
		showLabels: !f,
		animationElapsedTime: n,
		isAnimating: f || n < 1,
		isEntrance: r
	}));
}
function Or(e) {
	var t = (0, V.useRef)(null);
	return /*#__PURE__*/ V.createElement(Dr, {
		props: e,
		previousSectorsRef: t
	});
}
function kr(e) {
	var t = e.legendType, n = e.fill, r = e.stroke, i = e.unthemedColors, a = e.fillObject, o = e.children, s = V.useMemo(() => Je(o, p), [o]), c = un((e) => fr(e, t)), l = V.useMemo(() => c?.map((e, t) => {
		var o = K(K({}, e.payload), s[t]?.props);
		return K(K({}, e), {}, {
			color: $e(o, n, r, i),
			fill: tt(o, a)
		});
	}) ?? Cr, [
		c,
		s,
		n,
		r,
		i,
		a
	]);
	return /*#__PURE__*/ V.createElement(Se, { legendPayload: l });
}
var Ar = /*#__PURE__*/ V.memo((e) => {
	var t = e.dataKey, n = e.sectors, r = e.stroke, i = e.strokeWidth, a = e.name, o = e.hide, s = e.fill, c = e.tooltipType, l = e.formatter, u = e.id, d = e.unthemedColors, f = {
		dataDefinedOnItem: n,
		getPosition: bt,
		getEntryColor: (e) => $e(e, s, r, d),
		settings: {
			graphicalItemId: u,
			stroke: r,
			strokeWidth: i,
			fill: s,
			nameKey: void 0,
			dataKey: t,
			name: st(a, t),
			hide: o,
			type: c,
			color: s,
			unit: "",
			formatter: l
		}
	};
	return /*#__PURE__*/ V.createElement(Ce, { tooltipEntrySettings: f });
}), jr = { fill: "#eee" };
function Mr(e) {
	var t = e.sectors, n = e.allOtherRadialBarProps, r = n.cornerRadius, i = n.background, a = rn(i), o = dn((e) => e.barBackground, a ?? {}, jr);
	return t == null ? null : /*#__PURE__*/ V.createElement(Ae, { zIndex: lt(i, T.barBackground) }, t.map((e, t) => {
		e.value;
		var s = e.background, c = br(e, hr);
		if (!s) return null;
		var l = K(K(K(K(K(K({ cornerRadius: Un(r) }, St(c)), o), s), a), Ne(n, e, t)), {}, {
			index: t,
			className: ze("recharts-radial-bar-background-sector", a?.className == null ? void 0 : String(a.className)),
			option: /*#__PURE__*/ V.isValidElement(i) || typeof i == "function" ? i : s,
			isActive: !1
		});
		return /*#__PURE__*/ V.createElement(Wn, G({ key: `background-${c.cx}-${c.cy}-${c.innerRadius}-${c.outerRadius}-${c.startAngle}-${c.endAngle}-${t}` }, l));
	}));
}
var Nr = class extends V.PureComponent {
	renderBackground(e) {
		return /*#__PURE__*/ V.createElement(Mr, {
			sectors: e,
			allOtherRadialBarProps: this.props
		});
	}
	render() {
		var e = this.props, t = e.hide, n = e.sectors, r = e.className, i = e.background, a = e.fillObject, o = e.id, s = e.fill, c = e.stroke, l = e.unthemedColors;
		if (t) return null;
		var u = ze("recharts-area", r), d = ut(n.map((e) => e.payload));
		return /*#__PURE__*/ V.createElement(Ae, { zIndex: this.props.zIndex }, /*#__PURE__*/ V.createElement(O, { className: u }, (a != null || d) && /*#__PURE__*/ V.createElement("defs", null, a != null && /*#__PURE__*/ V.createElement(te, {
			id: ot(o),
			fillObject: a,
			color: s
		}), d && /*#__PURE__*/ V.createElement(ee, {
			id: o,
			entries: n.map((e, t) => ({
				index: t,
				payload: e.payload,
				color: nt(e.payload, s, c, l).fill
			}))
		})), i && /*#__PURE__*/ V.createElement(O, { className: "recharts-radial-bar-background" }, this.renderBackground(n)), /*#__PURE__*/ V.createElement(O, { className: "recharts-radial-bar-sectors" }, /*#__PURE__*/ V.createElement(Or, this.props))));
	}
};
function Pr(e) {
	var t = V.useMemo(() => Je(e.children, p), [e.children]), n = V.useMemo(() => ({
		data: void 0,
		hide: !1,
		id: e.id,
		dataKey: e.dataKey,
		minAngle: e.minAngle,
		minPointSize: e.minPointSize,
		stackId: at(e.stackId),
		maxBarSize: e.maxBarSize,
		barSize: e.barSize,
		type: "radialBar",
		angleAxisId: e.angleAxisId,
		radiusAxisId: e.radiusAxisId
	}), [
		e.id,
		e.dataKey,
		e.minAngle,
		e.minPointSize,
		e.stackId,
		e.maxBarSize,
		e.barSize,
		e.angleAxisId,
		e.radiusAxisId
	]), r = un((r) => dr(r, e.radiusAxisId, e.angleAxisId, n, t)) ?? Sr;
	return /*#__PURE__*/ V.createElement(V.Fragment, null, /*#__PURE__*/ V.createElement(Ar, {
		dataKey: e.dataKey,
		sectors: r,
		stroke: e.stroke,
		strokeWidth: e.strokeWidth,
		name: e.name,
		hide: e.hide,
		fill: e.fill,
		tooltipType: e.tooltipType,
		formatter: e.formatter,
		id: e.id,
		unthemedColors: e.unthemedColors
	}), /*#__PURE__*/ V.createElement(Nr, G({}, e, { sectors: r })));
}
var q = {
	angleAxisId: 0,
	animationBegin: 0,
	animationDuration: 1500,
	animationEasing: "ease",
	animationMatchBy: _t,
	animationInterpolateFn: Er,
	background: !1,
	cornerIsExternal: !1,
	cornerRadius: 0,
	forceCornerRadius: !1,
	hide: !1,
	isAnimationActive: "auto",
	label: !1,
	legendType: "rect",
	minAngle: 0,
	minPointSize: 0,
	radiusAxisId: 0,
	shape: Hn,
	zIndex: T.bar
};
function Fr(e) {
	var t = e.displayedData, n = e.stackedData, r = e.dataStartIndex, i = e.stackedDomain, a = e.dataKey, o = e.baseValue, s = e.layout, c = e.radiusAxis, l = e.radiusAxisTicks, u = e.bandSize, d = e.pos, f = e.angleAxis, p = e.minAngle, m = e.minPointSize, h = e.cx, g = e.cy, _ = e.angleAxisTicks, v = e.cells, y = e.startAngle, b = e.endAngle;
	return _ == null || l == null ? Sr : (t ?? []).map((e, t) => {
		var x = typeof e == "object" && e ? xt(e, ["id"]) : e, S, C, w, T, E, ee;
		if (n ? S = an(n[r + t], i) : (S = ct(e, a), Array.isArray(S) || (S = [o, S])), s === "radial") {
			T = f.scale.map(S[0]) ?? y;
			var te = f.scale.map(S[1]);
			if (E = te ?? T, C = Ze({
				axis: c,
				ticks: l,
				bandSize: u,
				offset: d.offset,
				entry: e,
				index: t
			}), C != null && E != null && T != null) {
				w = C + d.size;
				var D = E - T;
				if (te != null && Math.abs(m) > 0 && Math.abs(D) < Math.abs(m)) {
					var ne = vt(D || m) * (Math.abs(m) - Math.abs(D));
					E += ne, D = E - T;
				}
				if (Math.abs(p) > 0 && D !== 0 && Math.abs(D) < Math.abs(p)) {
					var re = vt(D) * (Math.abs(p) - Math.abs(D));
					E += re;
				}
				ee = { background: {
					cx: h,
					cy: g,
					innerRadius: C,
					outerRadius: w,
					startAngle: y,
					endAngle: b
				} };
			}
		} else if (C = c.scale.map(S[0]), w = c.scale.map(S[1]), T = Ze({
			axis: f,
			ticks: _,
			bandSize: u,
			offset: d.offset,
			entry: e,
			index: t
		}), C != null && w != null && T != null) {
			E = T + d.size;
			var O = w - C;
			if (Math.abs(m) > 0 && Math.abs(O) < Math.abs(m)) {
				var ie = vt(O || m) * (Math.abs(m) - Math.abs(O));
				w += ie;
			}
		}
		return En(K(K(K({}, x), ee), {}, {
			payload: e,
			value: n ? S : S[1],
			cx: h,
			cy: g,
			innerRadius: C,
			outerRadius: w,
			startAngle: T,
			endAngle: E
		}, v && v[t] && v[t].props), e);
	});
}
function Ir(e) {
	var t = Qt(e.fill), n = t.color, r = t.fillObject, i = K(K({}, e), {}, { fill: n }), a = pn({
		dataKey: i.dataKey,
		angleAxisId: i.angleAxisId ?? q.angleAxisId,
		radiusAxisId: i.radiusAxisId ?? q.radiusAxisId
	}), o = mn(a, i), s = hn(a, i), c = r ?? s, l = xn(o), u = Cn(i), d = Sn(o, i), f = dn(o, i, void 0), p = It(K(K({}, i), {}, { dataKey: a }), q), m = i.fill ?? f?.fill, h = i.stroke ?? f?.stroke, g = i.strokeWidth ?? f?.strokeWidth, _ = i.strokeOpacity ?? f?.strokeOpacity, v = i.strokeDasharray ?? f?.strokeDasharray, y = i.fillOpacity ?? f?.fillOpacity, b = {};
	return m !== void 0 && (b.fill = m), h !== void 0 && (b.stroke = h), g !== void 0 && (b.strokeWidth = g), _ !== void 0 && (b.strokeOpacity = _), v !== void 0 && (b.strokeDasharray = v), y !== void 0 && (b.fillOpacity = y), /*#__PURE__*/ V.createElement(he, {
		id: p.id,
		type: "radialBar"
	}, (e) => /*#__PURE__*/ V.createElement(V.Fragment, null, /*#__PURE__*/ V.createElement(xe, {
		type: "radialBar",
		id: e,
		data: void 0,
		dataKey: p.dataKey,
		hide: p.hide ?? q.hide,
		angleAxisId: p.angleAxisId ?? q.angleAxisId,
		radiusAxisId: p.radiusAxisId ?? q.radiusAxisId,
		stackId: at(p.stackId),
		barSize: p.barSize,
		minAngle: p.minAngle,
		minPointSize: p.minPointSize,
		maxBarSize: p.maxBarSize
	}), /*#__PURE__*/ V.createElement(kr, {
		legendType: p.legendType,
		fill: b.fill,
		stroke: b.stroke,
		unthemedColors: u,
		fillObject: c
	}, p.children), /*#__PURE__*/ V.createElement(C, { value: l }, /*#__PURE__*/ V.createElement(Pr, G({}, p, b, {
		id: e,
		fillObject: c,
		unthemedColors: u,
		themedActiveStyles: d
	})))));
}
Ir.displayName = "RadialBar";
// node_modules/recharts/es6/chart/RadialBarChart.js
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
var Hr = ["axis", "item"], Ur = Rr(Rr({}, In), {}, {
	layout: "radial",
	startAngle: 0,
	endAngle: 360
}), Wr = /*#__PURE__*/ (0, V.forwardRef)((e, t) => {
	var n = It(e, Ur);
	return /*#__PURE__*/ V.createElement(Fn, {
		chartName: "RadialBarChart",
		defaultTooltipEventType: "axis",
		validateTooltipEventTypes: Hr,
		tooltipPayloadSearcher: Fe,
		categoricalChartProps: n,
		ref: t
	});
}), J = Pt(), Gr = (e) => `${e.kind ?? "library"}:${e.id}`, Kr = (e) => `/${e.kind === "online" ? "posts" : "assets"}/${e.id}`, qr = (e) => ({
	...e,
	name: e.name || "",
	creator: e.creator || "",
	code: e.code || ""
}), Jr = {
	displayName: pt,
	titleHtml: mt
}, Yr = (e, t) => Ct.push(Ke(e, t)), Xr = () => Ct.push("/?owner=none");
function Zr({ row: e }) {
	let t = qr(e);
	if (e.kind !== "online" || t.creator_entity) return /* @__PURE__ */ (0, J.jsx)(ce, {
		item: e.kind === "online" && t.creator_entity ? {
			...t,
			creator: t.creator_entity.name || t.creator || ""
		} : t,
		selectMode: !1,
		openEntity: Yr,
		openUnowned: Xr
	});
	let n = e.author_name || e.creator, r = e.author_key ? "/follow?" + new URLSearchParams({ author: e.author_key }) : "";
	return /* @__PURE__ */ (0, J.jsx)(ae, {
		avatar: e.author_avatar_url ? /* @__PURE__ */ (0, J.jsx)("span", {
			"data-media-avatar": "",
			children: /* @__PURE__ */ (0, J.jsx)("img", {
				src: e.author_avatar_url,
				alt: "",
				loading: "lazy"
			})
		}) : null,
		cast: null,
		children: r ? /* @__PURE__ */ (0, J.jsx)("a", {
			href: r,
			"data-media-who": "",
			children: n || e.author_key
		}) : n || "—"
	});
}
function Qr({ columns: e, selectionScope: t = "", ...n }) {
	let [r, i] = (0, V.useState)({
		scope: t,
		ids: []
	});
	r.scope !== t && i({
		scope: t,
		ids: []
	});
	let o = cn(), s = fn(), l = (e) => pt(qr(e), e.catalog_title || e.name || "") || z("catalog:catalogList.untitled"), u = (e) => void o.run("copy", () => navigator.clipboard.writeText(e.map((e) => new URL(Kr(e), location.origin).href).join("\n")), () => Yt("stats-copy", {
		html: z("shell:shared.copied"),
		timeout: 3e3,
		alert: !1,
		action: null
	}));
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)(w, {
		...n,
		panel: !1,
		mediaRows: !0,
		unit: z("catalog:catalogList.footerUnit"),
		columns: [
			{
				id: "title",
				label: z("manage:shared.video"),
				min: 230,
				width: 400,
				value: l,
				render: (e) => /* @__PURE__ */ (0, J.jsx)(oe, {
					item: {
						...qr(e),
						name: e.catalog_title || e.name || ""
					},
					helpers: Jr,
					href: Kr(e),
					javImage: Pe().value.javImage,
					watchArtwork: n.items.length >= 50 && typeof IntersectionObserver < "u" ? s : void 0
				})
			},
			{
				id: "people",
				label: z("catalog:shared.performers"),
				width: 210,
				min: 140,
				render: (e) => /* @__PURE__ */ (0, J.jsx)(Zr, { row: e })
			},
			...e
		],
		rowId: Gr,
		rowLabel: l,
		selected: r.ids,
		onSelected: (e) => i({
			scope: t,
			ids: e
		}),
		contextOperations: (e) => [{
			id: "open",
			label: z("catalog:mediaActions.open"),
			icon: fe,
			run: () => Ct.push(Kr(e))
		}, {
			id: "copy",
			label: z("cleanup:links.copyLink"),
			icon: a,
			run: () => u([e])
		}],
		controls: (e) => /* @__PURE__ */ (0, J.jsx)(c, {
			size: "small",
			variant: "secondary",
			...Le(o.busy === "copy"),
			onClick: () => u(e),
			children: z("cleanup:links.copyLink")
		})
	}), o.error ? /* @__PURE__ */ (0, J.jsx)("p", {
		role: "alert",
		className: "text-body-2-regular text-text-error-primary",
		children: o.error
	}) : null] });
}
// src/react/evilcharts/registry/charts/recharts-radial-chart.tsx
var $r = "30%", ei = "100%", ti = 5, ni = 14, ri = 5, ii = 1500, ai = (0, V.createContext)(null);
function oi() {
	let e = (0, V.use)(ai);
	if (!e) throw Error("Radial chart parts (<RadialBar />, <Tooltip />, …) must be used within <EvilRadialChart />");
	return e;
}
function Y({ config: e, data: t, nameKey: n, children: r, className: i, chartProps: a, variant: o = "full", max: s, innerRadius: c = $r, outerRadius: l = ei, defaultSelectedDataKey: u = null, onSelectionChange: d, isLoading: f = !1, backgroundVariant: p }) {
	let g = (0, V.useId)().replace(/:/g, ""), [_, v] = (0, V.useState)(u), y = ui(f), b = si(o), x = (0, V.useCallback)((e, t) => {
		v(e), d?.(e === null ? null : {
			dataKey: e,
			value: t ?? 0
		});
	}, [d]), S = (0, V.useMemo)(() => t.map((e) => ({
		...e,
		fill: `url(#${g}-radial-colors-${e[n]})`
	})), [
		t,
		n,
		g
	]), C = (0, V.useMemo)(() => ({
		config: e,
		nameKey: n,
		chartId: g,
		isLoading: f,
		selectedBar: _,
		selectBar: x
	}), [
		e,
		n,
		g,
		f,
		_,
		x
	]);
	return /* @__PURE__ */ (0, J.jsx)(ai, {
		value: C,
		children: /* @__PURE__ */ (0, J.jsxs)(h, {
			className: i,
			config: e,
			children: [/* @__PURE__ */ (0, J.jsx)(le, { isLoading: f }), /* @__PURE__ */ (0, J.jsxs)(Wr, {
				id: g,
				data: f ? y : S,
				innerRadius: c,
				outerRadius: l,
				startAngle: b.startAngle,
				endAngle: b.endAngle,
				cx: b.cx,
				cy: b.cy,
				...a,
				children: [
					s != null && s > 0 && /* @__PURE__ */ (0, J.jsx)(kn, {
						type: "number",
						domain: [0, s],
						tick: !1,
						axisLine: !1
					}),
					p && /* @__PURE__ */ (0, J.jsx)(m, { variant: p }),
					r,
					f && /* @__PURE__ */ (0, J.jsx)(di, {}),
					/* @__PURE__ */ (0, J.jsx)("defs", { children: /* @__PURE__ */ (0, J.jsx)(ci, {
						config: e,
						chartId: g
					}) })
				]
			})]
		})
	});
}
function si(e) {
	return e === "semi" ? {
		startAngle: 180,
		endAngle: 0,
		cx: "50%",
		cy: "70%"
	} : {
		startAngle: 90,
		endAngle: -270,
		cx: "50%",
		cy: "50%"
	};
}
var ci = ({ config: e, chartId: t }) => /* @__PURE__ */ (0, J.jsx)(J.Fragment, { children: Object.entries(e).map(([e, n]) => {
	let r = Qe(n);
	return /* @__PURE__ */ (0, J.jsx)("linearGradient", {
		id: `${t}-radial-colors-${e}`,
		x1: "0",
		y1: "0",
		x2: "1",
		y2: "1",
		children: r === 1 ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)("stop", {
			offset: "0%",
			stopColor: `var(--color-${e}-0)`
		}), /* @__PURE__ */ (0, J.jsx)("stop", {
			offset: "100%",
			stopColor: `var(--color-${e}-0)`
		})] }) : Array.from({ length: r }, (t, n) => {
			let i = `${n / (r - 1) * 100}%`;
			return /* @__PURE__ */ (0, J.jsx)("stop", {
				offset: i,
				stopColor: `var(--color-${e}-${n}, var(--color-${e}-0))`
			}, i);
		})
	}, `${t}-radial-colors-${e}`);
}) });
function li() {
	return Array.from({ length: ri }, (e, t) => ({
		name: `loading${t}`,
		value: 40 + Math.random() * 60
	}));
}
function ui(e) {
	let [t, n] = (0, V.useState)(0);
	return (0, V.useEffect)(() => {
		if (!e) return;
		let t = setInterval(() => {
			n((e) => e + 1);
		}, ii);
		return () => clearInterval(t);
	}, [e]), (0, V.useMemo)(() => li(), [t]);
}
var di = () => /* @__PURE__ */ (0, J.jsx)(Ir, {
	dataKey: "value",
	cornerRadius: ti,
	barSize: ni,
	background: !0,
	isAnimationActive: !0,
	animationDuration: ii,
	animationEasing: "ease-in-out",
	shape: (e) => /* @__PURE__ */ (0, J.jsx)(A, {
		...e,
		fill: "currentColor",
		fillOpacity: .25
	})
});
Y.RadialBar = function({ dataKey: e, cornerRadius: t = ti, barSize: n = ni, showBackground: r = !0, isClickable: i = !1, radialBarProps: a }) {
	let { nameKey: o, isLoading: s, selectedBar: c, selectBar: l } = oi();
	return s ? null : /* @__PURE__ */ (0, J.jsx)(Ir, {
		dataKey: e,
		cornerRadius: t,
		barSize: n,
		background: r,
		className: "drop-shadow-sm",
		style: i ? { cursor: "pointer" } : void 0,
		onClick: (t, n) => {
			if (!i) return;
			let r = t, a = r?.[o] ?? String(n), s = Number(r?.[e] ?? 0);
			l(c === a ? null : a, s);
		},
		shape: (e) => {
			let t = e[o], n = c === null || c === t;
			return /* @__PURE__ */ (0, J.jsx)(A, {
				...e,
				opacity: i && !n ? .15 : 1,
				className: "transition-opacity duration-200"
			});
		},
		...a
	});
}, Y.Tooltip = function({ variant: e, roundness: t, defaultIndex: n }) {
	let { nameKey: r, isLoading: i } = oi();
	return i ? null : /* @__PURE__ */ (0, J.jsx)(b, {
		defaultIndex: n,
		cursor: !1,
		content: /* @__PURE__ */ (0, J.jsx)(x, {
			nameKey: r,
			hideLabel: !0,
			roundness: t,
			variant: e
		})
	});
}, Y.Legend = function({ variant: e, align: t = "center", verticalAlign: n = "bottom", isClickable: r = !1 }) {
	let { nameKey: i, isLoading: a, selectedBar: o, selectBar: s } = oi();
	return a ? null : /* @__PURE__ */ (0, J.jsx)(_, {
		verticalAlign: n,
		align: t,
		content: /* @__PURE__ */ (0, J.jsx)(v, {
			selected: o,
			onSelectChange: s,
			isClickable: r,
			nameKey: i,
			variant: e
		})
	});
};
// src/react/stats/radial-card.tsx
var fi = [
	"bg-chart-1",
	"bg-chart-2",
	"bg-chart-3",
	"bg-chart-4",
	"bg-chart-5",
	"bg-chart-6"
], pi = [
	"aria-pressed:bg-chart-1/10 aria-pressed:ring-chart-1",
	"aria-pressed:bg-chart-2/10 aria-pressed:ring-chart-2",
	"aria-pressed:bg-chart-3/10 aria-pressed:ring-chart-3",
	"aria-pressed:bg-chart-4/10 aria-pressed:ring-chart-4",
	"aria-pressed:bg-chart-5/10 aria-pressed:ring-chart-5",
	"aria-pressed:bg-chart-6/10 aria-pressed:ring-chart-6"
];
function mi({ title: e, rows: t, empty: n, unit: r = (e) => z("manage:radialCard.videoUnit", { count: e }) }) {
	let [i, a] = (0, V.useState)(-1), [o, s] = (0, V.useState)(-1), c = kt(t);
	if (!c.length) return /* @__PURE__ */ (0, J.jsx)(g, {
		title: e,
		children: n
	});
	let l = o >= 0 ? o : i, d = c.reduce((e, t) => e + t.value, 0), f = c[l], p = (e) => a((t) => t === e ? -1 : e), m = Ot(c.map((e) => e.value)), h = c.map((e, t) => ({
		slice: Zt(t),
		count: e.value,
		arc: Et(e.value, m)
	}));
	return /* @__PURE__ */ (0, J.jsxs)("section", {
		className: u,
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-x-4 gap-y-1",
				children: [/* @__PURE__ */ (0, J.jsxs)("span", {
					className: "flex min-w-0 flex-col gap-1",
					children: [/* @__PURE__ */ (0, J.jsxs)("h3", {
						className: "flex items-center gap-1.5 text-title-2-medium wrap-anywhere text-text-primary",
						children: [f?.mark ? /* @__PURE__ */ (0, J.jsx)(Te, { mark: f.mark }) : null, f ? f.name : e]
					}), /* @__PURE__ */ (0, J.jsx)("b", {
						className: "text-display-4-medium tabular-nums text-text-primary",
						children: (f ? f.value : d).toLocaleString()
					})]
				}), /* @__PURE__ */ (0, J.jsx)("small", {
					className: "text-caption-1-regular text-text-secondary",
					children: r(f ? f.value : d)
				})]
			}),
			/* @__PURE__ */ (0, J.jsx)("div", {
				role: "img",
				"aria-label": e,
				onPointerLeave: () => s(-1),
				children: /* @__PURE__ */ (0, J.jsxs)(Y, {
					data: h,
					nameKey: "slice",
					config: Xt(c.map((e) => e.name)),
					max: m,
					innerRadius: "22%",
					className: "aspect-auto h-75 max-sm:h-65",
					children: [/* @__PURE__ */ (0, J.jsx)(Y.RadialBar, {
						dataKey: "arc",
						barSize: Dt(c.length),
						radialBarProps: {
							shape: (e) => /* @__PURE__ */ (0, J.jsx)(A, {
								...e,
								opacity: l >= 0 && l !== e.index ? .3 : 1,
								className: "cursor-pointer transition-opacity duration-200"
							}),
							onClick: (e, t) => p(t),
							onMouseEnter: (e, t) => s(t)
						}
					}), /* @__PURE__ */ (0, J.jsx)(y, {
						nameKey: "slice",
						valueKey: "count",
						hideLabel: !0
					})]
				})
			}),
			/* @__PURE__ */ (0, J.jsx)("div", {
				className: "inline-grid w-full grid-cols-3 gap-2 max-sm:grid-cols-2",
				children: c.map((e, t) => /* @__PURE__ */ (0, J.jsxs)("button", {
					type: "button",
					"aria-pressed": i === t,
					onClick: () => p(t),
					onPointerEnter: () => s(t),
					onPointerLeave: () => s(-1),
					onFocus: () => s(t),
					onBlur: () => s(-1),
					className: `flex min-w-0 cursor-pointer flex-col items-start gap-1 rounded-xl bg-background-tertiary-default p-2.5 text-left outline-none aria-pressed:ring-1 aria-pressed:ring-inset focus-visible:ring-2 focus-visible:ring-border-focus-ring ${pi[t % 6]}`,
					children: [
						/* @__PURE__ */ (0, J.jsxs)("span", {
							className: "flex min-w-0 max-w-full items-start gap-1.5 text-caption-1-regular text-text-secondary",
							children: [/* @__PURE__ */ (0, J.jsx)("i", {
								"aria-hidden": !0,
								className: `mt-0.5 size-3 shrink-0 rounded-sm ${fi[t % 6]}`
							}), /* @__PURE__ */ (0, J.jsxs)("span", {
								className: "inline-flex min-w-0 items-start gap-1.5 wrap-anywhere",
								children: [e.mark ? /* @__PURE__ */ (0, J.jsx)(Te, { mark: e.mark }) : null, e.name]
							})]
						}),
						/* @__PURE__ */ (0, J.jsx)("b", {
							className: "text-title-2-medium tabular-nums text-text-primary",
							children: e.value.toLocaleString()
						}),
						e.bytes == null ? null : /* @__PURE__ */ (0, J.jsx)("small", {
							className: "text-caption-1-regular text-text-secondary",
							children: N(e.bytes)
						})
					]
				}, Zt(t)))
			})
		]
	});
}
// src/react/stats/coverage-items.tsx
var hi = [
	{
		id: "code",
		label: z("manage:shared.code"),
		min: 108,
		width: 150,
		value: (e) => e.code || "",
		render: (e) => e.code || "—"
	},
	{
		id: "location",
		label: z("manage:reviewEvidence.fileLocation"),
		min: 88,
		width: 112,
		value: (e) => e.location,
		render: (e) => ne[e.location] ?? e.location
	},
	{
		id: "library",
		label: z("catalog:shared.library"),
		width: 144,
		render: (e) => /* @__PURE__ */ (0, J.jsx)(se, { item: { library_id: e.library_id } })
	},
	{
		id: "name",
		label: z("manage:shared.fileName"),
		min: 140,
		width: 240,
		value: (e) => e.name || "",
		render: (e) => /* @__PURE__ */ (0, J.jsx)("span", {
			className: "block truncate",
			title: e.name || void 0,
			children: e.name || "—"
		})
	}
];
function gi({ search: e, route: t }) {
	let n = bn(en(t)), r = n.data, i = z(f[t.field][+(t.state === "missing")]), a = R(e, {
		tab: "coverage",
		metric: null,
		state: null,
		page: null,
		limit: null,
		sort: null,
		dir: null,
		q: null
	}), c = (t) => {
		let n = R(e, t);
		Jt(n), sn(document.getElementById("stats"), { search: new URL(n, location.origin).search });
	}, l = n.error ? /* @__PURE__ */ (0, J.jsx)(me, {
		titleKey: "manage:stats.itemsLoadFailed",
		query: n
	}) : null;
	return /* @__PURE__ */ (0, J.jsx)(Pn, { children: /* @__PURE__ */ (0, J.jsxs)("section", {
		className: "flex min-w-0 flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, J.jsxs)(o, {
				"aria-label": z("manage:manageHeader.breadcrumbLabel"),
				children: [/* @__PURE__ */ (0, J.jsx)(s, {
					href: a,
					children: /* @__PURE__ */ (0, J.jsx)("span", {
						"data-copy-key": "manage.stats.coverageSummary",
						children: z("manage:stats.coverageSummary")
					})
				}), /* @__PURE__ */ (0, J.jsx)(s, {
					current: !0,
					children: i
				})]
			}),
			r && l,
			/* @__PURE__ */ (0, J.jsx)(Qr, {
				selectionScope: t.q,
				preferenceId: "stats-coverage",
				label: i,
				items: r?.items ?? [],
				columns: hi,
				busy: n.isPending,
				unavailable: r ? null : l,
				emptyState: t.q ? /* @__PURE__ */ (0, J.jsx)("span", {
					"data-copy-key": "manage.stats.noMatchingWorks",
					children: z("manage:stats.noMatchingWorks")
				}) : void 0,
				toolbarSearch: /* @__PURE__ */ (0, J.jsx)(D, {
					value: t.q,
					fullWidth: !0,
					label: z("catalog:videoWall.searchPlaceholder"),
					placeholder: z("catalog:videoWall.searchPlaceholder"),
					onQuery: (e) => {
						e !== t.q && c({
							q: e || null,
							page: null
						});
					}
				}),
				remotePage: {
					total: r?.total,
					pagination: {
						pageIndex: (r?.page ?? t.page) - 1,
						pageSize: t.limit
					},
					sorting: t.sort ? [{
						id: t.sort,
						desc: t.desc
					}] : [],
					onSort: ([e]) => c({
						sort: e?.id ?? null,
						dir: e?.desc ? "desc" : null,
						page: null
					}),
					onPage: ({ pageIndex: e, pageSize: n }) => {
						n !== t.limit && Mt("stats-coverage", n), c({
							page: e ? String(e + 1) : null,
							limit: String(n)
						});
					}
				}
			}, `${t.field}:${t.state}`)
		]
	}) });
}
// src/react/stats/stats-page.tsx
var _i = qt("library"), vi = 10, X = d[5], yi = d[4], bi = `${Re()} flex flex-col gap-4`, xi = (e) => z("manage:radialCard.videoUnit", { count: e }), Si = (e) => z("manage:stats.viewingUnit", { count: e }), Ci = z("manage:stats.noVideoHint"), wi = z("manage:stats.noTagHint"), Ti = z("manage:stats.noWatchHint"), Ei = z("manage:stats.noTagSourceHint"), Di = z("manage:stats.noVolumeHint"), Oi = z("manage:stats.noLibraryHint"), ki = z("manage:stats.noLengthHint"), Ai = z("manage:stats.noQualityHint"), ji = z("manage:stats.noPlayTimeHint"), Mi = z("manage:stats.noReplayHint"), Ni = (e, t) => Math.min(Math.max(e, 0), t);
function Z({ term: e, value: t }) {
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex min-h-16 min-w-0 flex-col gap-1.5 rounded-2lg bg-background-primary-default p-3",
		children: [/* @__PURE__ */ (0, J.jsx)("span", {
			className: "text-caption-1-regular text-text-secondary",
			children: e
		}), /* @__PURE__ */ (0, J.jsx)("b", {
			className: "text-title-3-medium tabular-nums text-text-primary",
			children: M(t)
		})]
	});
}
function Pi({ field: e, value: t, total: n, search: r }) {
	let i = Math.max(n, 1), [a, o] = f[e], s = z(a);
	return /* @__PURE__ */ (0, J.jsx)("div", {
		className: "flex flex-col gap-1.5 border-b border-separator-border py-3 last:border-b-0",
		children: ht(t) ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 tabular-nums",
			children: [/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "flex items-baseline gap-2",
				children: [/* @__PURE__ */ (0, J.jsxs)(ie, {
					href: R(r, {
						metric: e,
						state: "present"
					}),
					size: "small",
					variant: "secondary",
					children: [
						/* @__PURE__ */ (0, J.jsx)("span", {
							"data-copy-key": a.replace(":", "."),
							children: s
						}),
						" ",
						M(t)
					]
				}), /* @__PURE__ */ (0, J.jsx)("span", {
					className: "text-caption-1-regular text-text-secondary",
					children: wt(t, n)
				})]
			}), /* @__PURE__ */ (0, J.jsxs)(ie, {
				href: R(r, {
					metric: e,
					state: "missing"
				}),
				size: "small",
				children: [
					/* @__PURE__ */ (0, J.jsx)("span", {
						"data-copy-key": o.replace(":", "."),
						children: z(o)
					}),
					" ",
					M(n - t)
				]
			})]
		}), /* @__PURE__ */ (0, J.jsx)(k, {
			meter: !0,
			label: z("manage:shared.termProgress", {
				term: s,
				value: M(t),
				total: n.toLocaleString()
			}),
			value: Ni(t, i),
			max: i
		})] }) : /* @__PURE__ */ (0, J.jsxs)("p", {
			className: "flex justify-between gap-3 text-body-2-regular text-text-secondary",
			children: [/* @__PURE__ */ (0, J.jsx)("span", { children: s }), /* @__PURE__ */ (0, J.jsx)("span", { children: z("manage:shared.unknown") })]
		})
	});
}
function Fi({ term: e, figure: t, unit: n }) {
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex shrink-0 flex-col gap-0.5 pb-5 md:w-64 md:pr-6 md:pb-0",
		children: [
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "text-caption-1-regular text-text-secondary",
				children: e
			}),
			/* @__PURE__ */ (0, J.jsx)("b", {
				className: "text-display-4-medium tabular-nums text-text-primary",
				children: t
			}),
			/* @__PURE__ */ (0, J.jsx)("span", {
				className: "text-body-2-regular text-text-secondary",
				children: n
			})
		]
	});
}
function Q({ headline: e, children: t }) {
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: `${bi} md:flex-row md:gap-6`,
		children: [e, /* @__PURE__ */ (0, J.jsx)("div", {
			className: "min-w-0 grow",
			children: t
		})]
	});
}
function Ii({ data: e }) {
	return e.by_loc.reduce((e, t) => e + t.videos, 0) ? /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "flex flex-col gap-5",
		children: [/* @__PURE__ */ (0, J.jsxs)("div", {
			className: "inline-grid w-full gap-5 md:grid-cols-2",
			children: [/* @__PURE__ */ (0, J.jsx)(mi, {
				title: z("manage:stats.cloudAndLocal"),
				empty: Ci,
				rows: e.by_loc.map((e) => ({
					name: ne[e.k] ?? e.k,
					value: e.videos,
					bytes: e.bytes,
					mark: ue[e.k] || "database"
				}))
			}), /* @__PURE__ */ (0, J.jsx)(mi, {
				title: z("manage:shared.library"),
				empty: Oi,
				rows: e.by_library.map((e) => ({
					name: e.name,
					value: e.videos,
					bytes: e.bytes,
					mark: ue[e.icon] || e.icon || "database"
				}))
			})]
		}), /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "inline-grid w-full gap-5 md:grid-cols-2 xl:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, J.jsx)(B, {
					title: z("manage:shared.duration"),
					unit: xi,
					series: z("manage:processingTraffic.sourceVideos"),
					color: X,
					rows: gt(e.by_length),
					empty: ki
				}),
				/* @__PURE__ */ (0, J.jsx)(B, {
					title: z("manage:shared.quality"),
					unit: xi,
					series: z("manage:processingTraffic.sourceVideos"),
					color: X,
					rows: Ie(e.by_quality),
					empty: Ai
				}),
				/* @__PURE__ */ (0, J.jsx)(B, {
					title: z("manage:stats.fileTypes"),
					unit: (e) => z("manage:stats.itemsUnit", { count: e }),
					series: z("manage:stats.itemsSeries"),
					color: X,
					layout: "horizontal",
					rows: yt(e.by_medium),
					empty: Ci
				})
			]
		})]
	}) : /* @__PURE__ */ (0, J.jsx)(E, {
		icon: de,
		title: z("manage:stats.noVideosTitle"),
		actions: /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)(l, {
			variant: "secondary",
			href: "/subscriptions?tab=add",
			size: "small",
			children: z("manage:stats.newFollow")
		}), /* @__PURE__ */ (0, J.jsx)(l, {
			variant: "primary",
			href: _i,
			size: "small",
			children: z("manage:shared.addMedia")
		})] }),
		children: Ci
	});
}
function Li({ data: e }) {
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)(Dn, {
		activity: e.play_activity,
		title: z("manage:stats.playTimes"),
		dailyTitle: z("manage:stats.dailyPlays"),
		words: {
			unit: Si,
			series: z("manage:shared.video"),
			cell: (e) => z("manage:stats.viewingCell", { count: e })
		},
		tone: 5,
		empty: ji
	}), /* @__PURE__ */ (0, J.jsx)(B, {
		title: z("manage:stats.plays"),
		unit: Si,
		series: z("manage:shared.video"),
		color: yi,
		rows: Nt(e.replays),
		empty: Mi
	})] });
}
function Ri({ attribution: e, search: t }) {
	return /* @__PURE__ */ (0, J.jsx)("div", {
		className: "flex flex-col",
		children: Object.keys(f).map((n) => /* @__PURE__ */ (0, J.jsx)(Pi, {
			field: n,
			value: e[n],
			total: e.videos,
			search: t
		}, n))
	});
}
function zi({ volume: e }) {
	let t = e.total, n = e.used ?? 0, r = Be(e, "label");
	return /* @__PURE__ */ (0, J.jsxs)("article", {
		className: "flex min-w-0 flex-col gap-1.5 border-b border-separator-border py-3 last:border-b-0",
		children: [
			/* @__PURE__ */ (0, J.jsxs)("header", {
				className: "flex items-baseline justify-between gap-3 text-body-2-regular text-text-primary",
				children: [/* @__PURE__ */ (0, J.jsx)("h3", {
					className: "min-w-0 break-words",
					children: r
				}), t == null ? e.online ? /* @__PURE__ */ (0, J.jsx)(De, { children: z("manage:stats.capacityNotFound") }) : /* @__PURE__ */ (0, J.jsx)(Nn, { online: !1 }) : /* @__PURE__ */ (0, J.jsxs)("b", {
					className: "whitespace-nowrap tabular-nums",
					children: [N(n), /* @__PURE__ */ (0, J.jsx)("span", {
						className: "ml-1.5 text-caption-1-regular text-text-secondary",
						children: wt(n, t)
					})]
				})]
			}),
			t == null ? null : /* @__PURE__ */ (0, J.jsx)(k, {
				meter: !0,
				label: z("manage:stats.volumeUsage", { volume: r }),
				value: Ni(n, Math.max(t, 1)),
				max: Math.max(t, 1)
			}),
			/* @__PURE__ */ (0, J.jsxs)("p", {
				className: "flex justify-between gap-3 text-caption-1-regular text-text-secondary",
				children: [/* @__PURE__ */ (0, J.jsx)("span", {
					className: "min-w-0 break-words",
					children: e.root ?? z("manage:stats.notMapped")
				}), t == null ? null : /* @__PURE__ */ (0, J.jsx)("span", {
					className: "whitespace-nowrap tabular-nums",
					children: z("manage:stats.volumeFreeTotal", {
						free: N(e.free ?? 0),
						total: N(t)
					})
				})]
			})
		]
	});
}
function Bi({ volumes: e }) {
	return e.length ? /* @__PURE__ */ (0, J.jsx)("div", {
		className: "flex flex-col",
		children: e.map((e) => /* @__PURE__ */ (0, J.jsx)(zi, { volume: e }, `${e.kind}:${e.label}`))
	}) : /* @__PURE__ */ (0, J.jsx)(E, {
		icon: Oe,
		title: z("manage:stats.noStorageTitle"),
		actions: /* @__PURE__ */ (0, J.jsx)(l, {
			variant: "primary",
			href: _i,
			size: "small",
			children: z("manage:shared.addMedia")
		}),
		children: Di
	});
}
function Vi({ tags: e, tagLabel: t, onTag: n, hasMedia: r }) {
	return e.length ? /* @__PURE__ */ (0, J.jsx)(On, {
		previewCount: vi,
		className: "inline-grid w-full gap-x-6 gap-y-1 sm:grid-cols-2",
		children: e.map((e, r) => /* @__PURE__ */ (0, J.jsx)("li", {
			className: "min-w-0",
			children: /* @__PURE__ */ (0, J.jsxs)("button", {
				type: "button",
				onClick: () => n(e.k),
				className: "flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
				children: [
					/* @__PURE__ */ (0, J.jsx)("span", {
						className: "w-6 shrink-0 text-caption-1-regular tabular-nums text-text-secondary",
						children: r + 1
					}),
					/* @__PURE__ */ (0, J.jsx)("span", {
						className: "min-w-0 grow text-body-2-regular break-words text-text-primary",
						children: t(e.k)
					}),
					/* @__PURE__ */ (0, J.jsx)("b", {
						className: "text-body-2-medium tabular-nums text-text-secondary",
						children: e.n.toLocaleString()
					})
				]
			})
		}, `${e.k}:${r}`))
	}) : /* @__PURE__ */ (0, J.jsx)(E, {
		icon: I,
		title: z("manage:stats.noContentTagsTitle"),
		actions: /* @__PURE__ */ (0, J.jsx)(l, {
			variant: "secondary",
			href: r ? "/data-cleanup" : "/settings/library",
			size: "small",
			children: z(r ? "manage:shared.fillInMetadata" : "manage:shared.addMedia")
		}),
		children: wi
	});
}
var Hi = [{
	id: "progress",
	label: z("catalog:catalogList.watchProgress"),
	min: 180,
	width: 240,
	value: Tn,
	render: (e) => {
		let t = Tn(e);
		return /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-1",
			children: [/* @__PURE__ */ (0, J.jsx)(k, {
				meter: !0,
				label: z("manage:stats.watchedShare", { percent: t.toFixed(0) }),
				value: t
			}), /* @__PURE__ */ (0, J.jsxs)("small", {
				className: "text-caption-1-regular text-text-secondary",
				children: [
					z("manage:stats.watchedReached", {
						watched: t.toFixed(0),
						reached: At(e).toFixed(0)
					}),
					" · ",
					wn(e)
				]
			})]
		});
	}
}];
function Ui({ rows: e, hasMedia: t }) {
	return e.length ? /* @__PURE__ */ (0, J.jsx)(Qr, {
		preferenceId: "stats-recent",
		searchText: (e) => [e.name, e.creator].filter(Boolean).join(" "),
		label: z("manage:stats.recentlyWatched"),
		items: e,
		columns: Hi
	}) : /* @__PURE__ */ (0, J.jsx)(E, {
		icon: on,
		title: z("manage:stats.noWatchHistoryTitle"),
		actions: /* @__PURE__ */ (0, J.jsx)(l, {
			variant: "secondary",
			href: t ? "/" : "/settings/library",
			size: "small",
			children: z(t ? "manage:shared.browseCollection" : "manage:shared.addMedia")
		}),
		children: Ti
	});
}
function Wi({ sources: e, videos: t }) {
	return e.length ? /* @__PURE__ */ (0, J.jsx)("div", {
		className: "inline-grid w-full gap-x-8 gap-y-6 sm:grid-cols-2",
		children: e.map((e) => /* @__PURE__ */ (0, J.jsxs)("article", {
			className: "flex min-w-0 flex-col gap-1.5",
			children: [
				/* @__PURE__ */ (0, J.jsxs)("header", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, J.jsx)("h3", {
						className: "min-w-0 text-body-2-medium break-words text-text-primary",
						children: e.k
					}), /* @__PURE__ */ (0, J.jsxs)("b", {
						className: "text-body-2-medium whitespace-nowrap text-text-primary",
						children: [e.assets.toLocaleString(), /* @__PURE__ */ (0, J.jsx)("small", {
							className: "ml-1 text-caption-1-regular font-normal text-text-secondary",
							children: xi(e.assets)
						})]
					})]
				}),
				/* @__PURE__ */ (0, J.jsx)(k, {
					meter: !0,
					label: z("manage:stats.tagSourceCoverage", { source: e.k }),
					value: Ni(e.assets, Math.max(t, 1)),
					max: Math.max(t, 1)
				}),
				/* @__PURE__ */ (0, J.jsx)("small", {
					className: "text-caption-1-regular text-text-secondary",
					children: z("manage:stats.tagsCount", { count: e.n })
				})
			]
		}, e.k))
	}) : /* @__PURE__ */ (0, J.jsx)(E, {
		icon: I,
		title: z("manage:stats.noTagSourcesTitle"),
		actions: /* @__PURE__ */ (0, J.jsx)(l, {
			variant: "secondary",
			href: t ? "/data-cleanup" : "/settings/library",
			size: "small",
			children: z(t ? "manage:shared.fillInMetadata" : "manage:shared.addMedia")
		}),
		children: Ei
	});
}
function $({ id: e, label: n, figure: r, detail: i, icon: a, accent: o }) {
	return /* @__PURE__ */ (0, J.jsx)(t, {
		id: e,
		className: $t({
			interactive: !0,
			selectable: !0
		}),
		children: /* @__PURE__ */ (0, J.jsx)(Ee, {
			label: n,
			icon: a,
			accent: o,
			figure: r,
			footer: i
		})
	});
}
function Gi({ search: e = "", ...t }) {
	let n = Ge(e);
	return n ? /* @__PURE__ */ (0, J.jsx)(gi, {
		search: e,
		route: n
	}) : /* @__PURE__ */ (0, J.jsx)(Ki, {
		...t,
		search: e
	});
}
function Ki({ search: i, ...a }) {
	let [o, s] = (0, V.useState)(() => new URLSearchParams(i)), c = o.get("tab") || "inventory", l = o.get("breakdown") || "tags";
	function u(e, t) {
		let n = new URLSearchParams(o);
		n.set(e, t), s(n), Jt(R(n.toString(), {}), { replace: !0 });
	}
	let d = bn({
		queryKey: ve,
		queryFn: ({ signal: e }) => qe(e)
	}), f = d.data;
	if (!f) return /* @__PURE__ */ (0, J.jsx)(Pn, { children: d.isPending ? /* @__PURE__ */ (0, J.jsx)("div", {
		"data-skeleton": "",
		dangerouslySetInnerHTML: { __html: tn() }
	}) : /* @__PURE__ */ (0, J.jsx)(me, {
		titleKey: "manage:stats.loadFailedTitle",
		query: d
	}) });
	let p = f.consumption, m = f.storage_summary, h = f.by_loc.reduce((e, t) => e + t.videos, 0), g = f.by_loc.reduce((e, t) => e + t.bytes, 0), _ = ht(f.tag_cov) ? wt(f.tag_cov, f.attribution.videos) : z("manage:shared.unknown"), v = `${M(f.tag_cov)} / ${f.attribution.videos.toLocaleString()}`, y = h > 0 || f.top_tags.length > 0 || f.recent.length > 0 || f.tag_source.length > 0;
	return /* @__PURE__ */ (0, J.jsxs)(Pn, { children: [
		d.error ? /* @__PURE__ */ (0, J.jsx)(me, {
			titleKey: "manage:stats.loadFailedTitle",
			query: d
		}) : null,
		/* @__PURE__ */ (0, J.jsxs)(n, {
			selectedKey: [
				"inventory",
				"viewing",
				"coverage",
				"storage"
			].includes(c) ? c : "inventory",
			onSelectionChange: (e) => u("tab", String(e)),
			className: "flex flex-col gap-4",
			children: [
				/* @__PURE__ */ (0, J.jsxs)(r, {
					"aria-label": z("manage:stats.viewsLabel"),
					className: ye,
					children: [
						/* @__PURE__ */ (0, J.jsx)($, {
							id: "inventory",
							label: z("manage:statsSkeleton.collection"),
							icon: je,
							accent: 0,
							figure: h.toLocaleString(),
							detail: N(g)
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							id: "viewing",
							label: z("manage:shared.watched"),
							icon: ke,
							accent: 1,
							figure: M(p.played),
							detail: Tt(p.play_seconds)
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							id: "coverage",
							label: z("manage:statsSkeleton.contentTags"),
							icon: I,
							accent: 2,
							figure: _,
							detail: v
						}),
						/* @__PURE__ */ (0, J.jsx)($, {
							id: "storage",
							label: z("manage:statsSkeleton.spaceUsed"),
							icon: Oe,
							accent: 3,
							figure: z("manage:stats.volumeCount", { count: m.online }),
							detail: m.measured ? z("manage:stats.usedSize", { size: N(m.used) }) : z("manage:stats.capacityNotFound")
						})
					]
				}),
				/* @__PURE__ */ (0, J.jsx)(e, {
					id: "inventory",
					children: /* @__PURE__ */ (0, J.jsx)(Ii, {
						data: f,
						...a
					})
				}),
				/* @__PURE__ */ (0, J.jsxs)(e, {
					id: "viewing",
					className: "flex flex-col gap-5",
					children: [/* @__PURE__ */ (0, J.jsx)(Q, {
						headline: /* @__PURE__ */ (0, J.jsx)(Fi, {
							term: z("manage:stats.watchedTerm"),
							figure: M(p.played),
							unit: z("manage:stats.videosWithPlays", { count: p.played ?? 0 })
						}),
						children: /* @__PURE__ */ (0, J.jsxs)("div", {
							className: "inline-grid w-full gap-3 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:stats.watchedInCollection"),
									value: p.library_played
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:stats.watchedOnline"),
									value: p.online_played
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:stats.climaxCount"),
									value: p.o_total
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:stats.skimmed"),
									value: p.skimmed
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:shared.like"),
									value: p.liked
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:stats.disliked"),
									value: p.dislike
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:stats.seenIt"),
									value: p.seen
								}),
								/* @__PURE__ */ (0, J.jsx)(Z, {
									term: z("manage:managePages.trash"),
									value: p.trash
								})
							]
						})
					}), /* @__PURE__ */ (0, J.jsx)(Li, { data: f })]
				}),
				/* @__PURE__ */ (0, J.jsx)(e, {
					id: "coverage",
					children: /* @__PURE__ */ (0, J.jsx)(Q, {
						headline: /* @__PURE__ */ (0, J.jsx)(Fi, {
							term: z("manage:stats.contentTagCoverage"),
							figure: _,
							unit: v
						}),
						children: /* @__PURE__ */ (0, J.jsx)(Ri, {
							attribution: f.attribution,
							search: o.toString()
						})
					})
				}),
				/* @__PURE__ */ (0, J.jsx)(e, {
					id: "storage",
					children: /* @__PURE__ */ (0, J.jsx)(Q, {
						headline: /* @__PURE__ */ (0, J.jsx)(Fi, {
							term: z("manage:statsSkeleton.spaceUsed"),
							figure: m.measured.toLocaleString(),
							unit: z("manage:stats.volumesMeasured", { count: m.measured })
						}),
						children: /* @__PURE__ */ (0, J.jsx)(Bi, {
							volumes: f.storage_volumes,
							...a
						})
					})
				})
			]
		}),
		y ? /* @__PURE__ */ (0, J.jsxs)(n, {
			selectedKey: [
				"tags",
				"recent",
				"sources"
			].includes(l) ? l : "tags",
			onSelectionChange: (e) => u("breakdown", String(e)),
			className: `${Re({ padding: "none" })} flex flex-col`,
			children: [
				/* @__PURE__ */ (0, J.jsx)("div", {
					className: "px-4 pt-3",
					children: /* @__PURE__ */ (0, J.jsxs)(be, {
						"aria-label": z("manage:stats.breakdownsLabel"),
						className: _e,
						children: [
							/* @__PURE__ */ (0, J.jsx)(t, {
								id: "tags",
								className: ge,
								children: z("manage:statsSkeleton.contentTags")
							}),
							/* @__PURE__ */ (0, J.jsx)(t, {
								id: "recent",
								className: ge,
								children: z("manage:stats.recentlyWatched")
							}),
							/* @__PURE__ */ (0, J.jsx)(t, {
								id: "sources",
								className: ge,
								children: z("manage:stats.tagSources")
							})
						]
					})
				}),
				/* @__PURE__ */ (0, J.jsx)(e, {
					id: "tags",
					className: "px-4 pt-3.5 pb-4",
					children: /* @__PURE__ */ (0, J.jsx)(Vi, {
						tags: f.top_tags,
						hasMedia: h > 0,
						...a
					})
				}),
				/* @__PURE__ */ (0, J.jsx)(e, {
					id: "recent",
					className: "px-4 pt-3.5 pb-4",
					children: /* @__PURE__ */ (0, J.jsx)(Ui, {
						rows: f.recent,
						hasMedia: h > 0
					})
				}),
				/* @__PURE__ */ (0, J.jsx)(e, {
					id: "sources",
					className: "px-4 pt-3.5 pb-4",
					children: /* @__PURE__ */ (0, J.jsx)(Wi, {
						sources: f.tag_source,
						videos: f.attribution.videos
					})
				})
			]
		}) : null
	] });
}
export { Gi as StatsPage };

//# debugId=da8d2714-e316-4e69-9550-99da73aed693