(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "eff7ae2f-e874-4330-aeff-dd49b0ec8856", e._sentryDebugIdIdentifier = "sentry-dbid-eff7ae2f-e874-4330-aeff-dd49b0ec8856");
	} catch {}
})();
import { Button as e, CHART_CARD as t, CategoryTick as n, ChartEmpty as r, ChartHead as i, ChartTip as a, Dot as o, EvilBarChart as s, FillObjectPaint as c, Layer as l, TIP_SURFACE as u, TIP_SWATCH as d, Text as f, TipRow as p, ZIndexLayer as m, __toESM as h, adaptEventsOfChild as g, addAngleAxis as _, categoryAxisWidth as v, clsx as y, combineAxisTicks as b, combineCategoricalDomain as x, combineConfiguredScale as S, combineGraphicalItemTicks as C, createSelector as w, cx as T, defaultPolarAngleAxisProps as E, degreeToRadian as D, f1 as O, getAxisTypeBasedOnLayout as ee, getClassNameFromUnknown as te, interfaceLanguage as ne, noop as re, pickAxisType as k, polarToCartesian as A, rechartsScaleFactory as ie, removeAngleAxis as ae, require_jsx_runtime as oe, require_react as se, resolveDefaultProps as ce, roundTemplateLiteral as le, selectAngleAxis as ue, selectAngleAxisRangeWithReversed as de, selectChartLayout as j, selectDuplicateDomain as fe, selectPolarViewBox as pe, selectRadiusAxis as me, selectRadiusAxisRangeWithReversed as he, selectRealScaleType as M, selectRenderableAxisSettings as ge, svgPropertiesAndEvents as N, svgPropertiesNoEvents as P, svgPropertiesNoEventsFromUnknown as _e, t as F, tone as ve, useAppDispatch as ye, useAppSelector as I, useIsPanorama as be, usePolarChartLayout as xe, useRechartsTheme as Se } from "./peach-app.js";
import { selectPolarAppliedValues as Ce, selectPolarAxisCheckedDomain as we, selectPolarNiceTicks as Te } from "./peach-app.PolarChart-CeCYLBHr.js";
// node_modules/recharts/es6/shape/Polygon.js
var L = /* @__PURE__ */ h(se()), Ee = [
	"points",
	"className",
	"baseLinePoints",
	"connectNulls"
], De;
function R() {
	return R = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, R.apply(null, arguments);
}
function Oe(e, t) {
	if (e == null) return {};
	var n, r, i = ke(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function ke(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function Ae(e, t) {
	return t ||= e.slice(0), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var z = (e) => e != null && e.x === +e.x && e.y === +e.y, je = function() {
	var e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], t = [[]];
	e.forEach((e) => {
		var n = t[t.length - 1];
		z(e) ? n && n.push(e) : n && n.length > 0 && t.push([]);
	});
	var n = e[0], r = t[t.length - 1];
	z(n) && r && r.push(n);
	var i = t[t.length - 1];
	return i && i.length <= 0 && (t = t.slice(0, -1)), t;
}, B = (e, t) => {
	var n = je(e);
	t && (n = [n.reduce((e, t) => [...e, ...t], [])]);
	var r = n.map((e) => e.reduce((e, t, n) => le(De ||= Ae([
		"",
		"",
		"",
		",",
		""
	]), e, n === 0 ? "M" : "L", t.x, t.y), "")).join("");
	return n.length === 1 ? `${r}Z` : r;
}, Me = (e, t, n) => {
	var r = B(e, n);
	return `${r.slice(-1) === "Z" ? r.slice(0, -1) : r}L${B(Array.from(t).reverse(), n).slice(1)}`;
}, V = (e) => {
	var t = e.points, n = e.className, r = e.baseLinePoints, i = e.connectNulls, a = Oe(e, Ee);
	if (!t || !t.length) return null;
	var o = y("recharts-polygon", n);
	if (r && r.length) {
		var s = a.stroke && a.stroke !== "none", c = Me(t, r, i);
		return /*#__PURE__*/ L.createElement("g", { className: o }, /*#__PURE__*/ L.createElement("path", R({}, N(a), {
			fill: c.slice(-1) === "Z" ? a.fill : "none",
			stroke: "none",
			d: c
		})), s ? /*#__PURE__*/ L.createElement("path", R({}, N(a), {
			fill: "none",
			d: B(t, i)
		})) : null, s ? /*#__PURE__*/ L.createElement("path", R({}, N(a), {
			fill: "none",
			d: B(r, i)
		})) : null);
	}
	var l = B(t, i);
	return /*#__PURE__*/ L.createElement("path", R({}, N(a), {
		fill: l.slice(-1) === "Z" ? a.fill : "none",
		className: o,
		d: l
	}));
}, H = (e) => {
	var t = e.fill;
	return typeof t == "object" && t ? /*#__PURE__*/ L.createElement(c, { fill: t }, (t) => /*#__PURE__*/ L.createElement(V, R({}, e, { fill: t }))) : /*#__PURE__*/ L.createElement(V, R({}, e, { fill: t }));
}, U = (e, t, n) => {
	switch (t) {
		case "angleAxis": return ue(e, n);
		case "radiusAxis": return me(e, n);
		default: throw Error(`Unexpected axis type: ${t}`);
	}
}, W = (e, t, n) => {
	switch (t) {
		case "angleAxis": return de(e, n);
		case "radiusAxis": return he(e, n);
		default: throw Error(`Unexpected axis type: ${t}`);
	}
}, Ne = w([
	U,
	M,
	we,
	W
], S), G = w([Ne], ie), K = w([
	j,
	Ce,
	ge,
	k
], x), Pe = w([
	j,
	U,
	M,
	G,
	Te,
	W,
	fe,
	K,
	k
], b), Fe = w([Pe], (e) => {
	if (e) {
		var t = /* @__PURE__ */ new Map();
		return e.forEach((e) => {
			var n = (e.coordinate + 360) % 360;
			t.has(n) || t.set(n, e);
		}), Array.from(t.values());
	}
}), Ie = w([
	j,
	U,
	G,
	W,
	fe,
	K,
	k
], C), Le = ["children", "type"], Re = ["ref"];
function q() {
	return q = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, q.apply(null, arguments);
}
function ze(e, t) {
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
		t % 2 ? ze(Object(n), !0).forEach(function(t) {
			Be(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : ze(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Be(e, t, n) {
	return (t = Ve(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Ve(e) {
	var t = He(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function He(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Ue(e, t) {
	if (e == null) return {};
	var n, r, i = We(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function We(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
var Ge = 1e-5, Ke = Math.cos(D(45)), qe = "angleAxis";
function Je(e) {
	var t = ye(), n = xe(), r = (0, L.useMemo)(() => {
		e.children;
		var t = e.type, r = Ue(e, Le), i = ee(n, "angleAxis", t);
		if (i != null) return J(J({}, r), {}, { type: i });
	}, [e, n]), i = r === I((e) => ue(e, r?.id));
	return (0, L.useEffect)(() => r == null ? re : (t(_(r)), () => {
		t(ae(r));
	}), [t, r]), i ? e.children : null;
}
var Ye = (e, t) => {
	var n = t.cx, r = t.cy, i = t.radius, a = t.orientation, o = t.tickSize || 8, s = A(n, r, i, e.coordinate), c = A(n, r, i + (a === "inner" ? -1 : 1) * o, e.coordinate);
	return {
		x1: s.x,
		y1: s.y,
		x2: c.x,
		y2: c.y
	};
}, Xe = (e, t) => {
	var n = Math.cos(D(-e.coordinate));
	return n > Ge ? t === "outer" ? "start" : "end" : n < -Ge ? t === "outer" ? "end" : "start" : "middle";
}, Ze = (e) => {
	var t = Math.cos(D(-e.coordinate)), n = Math.sin(D(-e.coordinate));
	return Math.abs(t) <= Ke ? n > 0 ? "start" : "end" : "middle";
}, Qe = (e) => {
	var t = e.cx, n = e.cy, r = e.radius, i = e.axisLineType, a = e.axisLine, s = e.ticks;
	if (!a) return null;
	var c = J(J({}, P(e)), {}, { fill: "none" }, P(a));
	if (i === "circle") return /*#__PURE__*/ L.createElement(o, q({ className: "recharts-polar-angle-axis-line" }, c, {
		cx: t,
		cy: n,
		r
	}));
	var l = s.map((e) => A(t, n, r, e.coordinate));
	return /*#__PURE__*/ L.createElement(H, q({ className: "recharts-polar-angle-axis-line" }, c, { points: l }));
}, $e = (e) => {
	var t = e.tick, n = e.tickProps, r = e.value;
	return t ? /*#__PURE__*/ L.isValidElement(t) ? /*#__PURE__*/ L.cloneElement(t, n) : typeof t == "function" ? t(n) : /*#__PURE__*/ L.createElement(f, q({}, n, { className: "recharts-polar-angle-axis-tick-value" }), r) : null;
}, et = (e) => {
	var t = e.tick, n = e.tickLine, r = e.tickFormatter, i = e.stroke, a = e.ticks, o = P(e);
	o.ref;
	var s = Ue(o, Re), c = _e(t), u = J(J({}, s), {}, { fill: "none" }, P(n)), d = a.map((a, o) => {
		var d = Ye(a, e), f = Xe(a, e.orientation), p = Ze(a), m = J(J(J({}, s), {}, {
			textAnchor: f,
			verticalAnchor: p,
			stroke: "none",
			fill: i
		}, c), {}, {
			index: o,
			payload: a,
			x: d.x2,
			y: d.y2
		});
		return /*#__PURE__*/ L.createElement(l, q({
			className: y("recharts-polar-angle-axis-tick", te(t)),
			key: `tick-${a.coordinate}`
		}, g(e, a, o)), n && /*#__PURE__*/ L.createElement("line", q({ className: "recharts-polar-angle-axis-tick-line" }, u, d)), /*#__PURE__*/ L.createElement($e, {
			tick: t,
			tickProps: m,
			value: r ? r(a.value, o) : a.value
		}));
	});
	return /*#__PURE__*/ L.createElement(l, { className: "recharts-polar-angle-axis-ticks" }, d);
}, tt = (e) => {
	var t = e.angleAxisId, n = I(pe), r = I((e) => G(e, "angleAxis", t)), i = be(), a = I((e) => Fe(e, "angleAxis", t, i)), o = Se();
	if (n == null || !a || !a.length || r == null) return null;
	var s = J(J(J({}, e), {}, { scale: r }, n), {}, {
		radius: n.outerRadius,
		ticks: a
	});
	return /*#__PURE__*/ L.createElement(m, { zIndex: s.zIndex }, /*#__PURE__*/ L.createElement(l, { className: y("recharts-polar-angle-axis", qe, s.className) }, /*#__PURE__*/ L.createElement(Qe, q({}, o?.axis, s)), /*#__PURE__*/ L.createElement(et, q({}, o?.axis, s))));
};
function Y(e) {
	var t = ce(e, E);
	return /*#__PURE__*/ L.createElement(Je, {
		id: t.angleAxisId,
		scale: t.scale,
		type: t.type,
		dataKey: t.dataKey,
		unit: void 0,
		name: t.name,
		allowDuplicatedCategory: !1,
		allowDataOverflow: !1,
		reversed: t.reversed,
		includeHidden: !1,
		allowDecimals: t.allowDecimals,
		tickCount: t.tickCount,
		niceTicks: t.niceTicks ?? "auto",
		ticks: t.ticks,
		tick: t.tick,
		domain: t.domain
	}, /*#__PURE__*/ L.createElement(tt, t));
}
Y.displayName = "PolarAngleAxis";
// src/react/charts/bar-card.tsx
var X = oe(), Z = [0, (e) => e * 1.2], nt = new Intl.NumberFormat(ne, {
	notation: "compact",
	maximumSignificantDigits: 3
});
function rt(e) {
	return Math.abs(e) >= 1e5 ? nt.format(e) : e.toLocaleString();
}
var it = (e) => ({
	position: e,
	className: "fill-text-secondary",
	formatter: (e) => rt(Number(e))
});
function at({ title: e, unit: o, series: c, rows: l, color: u, empty: d, layout: f = "vertical" }) {
	let p = l.filter((e) => Number.isFinite(e.value) && e.value >= 0).map((e) => ({
		name: e.name,
		value: e.value
	})), m = p.reduce((e, t) => e + t.value, 0);
	if (!m) return /* @__PURE__ */ (0, X.jsx)(r, {
		title: e,
		children: d
	});
	let h = f === "horizontal";
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: t,
		"aria-label": e,
		children: [/* @__PURE__ */ (0, X.jsx)(i, {
			title: e,
			figure: m.toLocaleString(),
			note: o(m)
		}), /* @__PURE__ */ (0, X.jsxs)(s, {
			data: p,
			config: { value: {
				label: c,
				colors: ve(u)
			} },
			layout: f,
			barRadius: 4,
			chartProps: h ? { margin: {
				top: 5,
				right: 56,
				bottom: 5,
				left: 5
			} } : void 0,
			className: h ? "aspect-auto h-64 flex-none text-text-secondary" : "aspect-auto h-56 flex-none text-text-secondary",
			children: [
				/* @__PURE__ */ (0, X.jsx)(s.Grid, {}),
				h ? /* @__PURE__ */ (0, X.jsx)(s.YAxis, {
					dataKey: "name",
					interval: 0,
					tick: /* @__PURE__ */ (0, X.jsx)(n, { along: "y" }),
					width: v(p.map((e) => e.name))
				}) : /* @__PURE__ */ (0, X.jsx)(s.XAxis, {
					dataKey: "name",
					interval: 0,
					tick: /* @__PURE__ */ (0, X.jsx)(n, { along: "x" })
				}),
				h ? /* @__PURE__ */ (0, X.jsx)(s.XAxis, {
					hide: !0,
					domain: Z
				}) : /* @__PURE__ */ (0, X.jsx)(s.YAxis, {
					hide: !0,
					domain: Z
				}),
				/* @__PURE__ */ (0, X.jsx)(s.Bar, {
					dataKey: "value",
					enableHoverHighlight: !0,
					barProps: {
						dataKey: "value",
						label: it(h ? "right" : "top")
					}
				}),
				/* @__PURE__ */ (0, X.jsx)(a, {})
			]
		})]
	});
}
// src/react/charts/heat.ts
var ot = [
	F("manage:heatChart.monday"),
	F("manage:heatChart.tuesday"),
	F("manage:heatChart.wednesday"),
	F("manage:heatChart.thursday"),
	F("manage:heatChart.friday"),
	F("manage:heatChart.saturday"),
	F("manage:heatChart.sunday")
], st = (e, t) => e ? Math.max(.12, e / t) : 0;
function ct(e) {
	let t = Array.from({ length: 7 }, () => Array(24).fill(0));
	for (let n of e?.hours || []) {
		let { weekday: e, hour: r, count: i } = n;
		!Number.isInteger(e) || e < 0 || e > 6 || !Number.isInteger(r) || r < 0 || r > 23 || !Number.isFinite(i) || i < 0 || (t[e][r] = (t[e][r] || 0) + i);
	}
	let n = t.flat(), r = Math.max(1, ...n);
	return {
		cells: t.flatMap((e, t) => e.map((e, n) => ({
			key: `${t}-${n}`,
			label: `${ot[t]} ${n}:00`,
			count: e,
			share: st(e, r)
		}))),
		total: n.reduce((e, t) => e + t, 0)
	};
}
function lt(e) {
	let t = (e?.days || []).filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date) && Number.isFinite(e.count) && e.count >= 0).slice().sort((e, t) => e.date.localeCompare(t.date)), n = {
		cells: [],
		total: 0,
		start: "",
		end: ""
	};
	if (!t.length) return n;
	let r = /* @__PURE__ */ new Date(`${t.at(-1).date}T00:00:00Z`), i = new Date(r);
	i.setUTCDate(i.getUTCDate() - 90);
	let a = new Map(t.map((e) => [e.date, e.count])), o = Math.max(1, ...t.map((e) => e.count)), s = Array.from({ length: 91 }, (e, t) => {
		let n = new Date(i);
		n.setUTCDate(i.getUTCDate() + t);
		let r = n.toISOString().slice(0, 10), s = a.get(r) || 0;
		return {
			key: r,
			label: r,
			count: s,
			share: st(s, o)
		};
	});
	return {
		cells: s,
		total: s.reduce((e, t) => e + t.count, 0),
		start: i.toISOString().slice(0, 10),
		end: t.at(-1).date
	};
}
// src/react/charts/heat-card.tsx
var Q = 14, $ = 17, ut = {
	4: {
		fill: "fill-chart-4",
		dot: "bg-chart-4"
	},
	5: {
		fill: "fill-chart-5",
		dot: "bg-chart-5"
	}
}, dt = {
	start: "translate-x-0",
	center: "-translate-x-1/2",
	end: "-translate-x-full"
};
function ft({ cell: e, series: t, tone: n, left: r, top: i, anchor: a }) {
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		"aria-hidden": !0,
		style: {
			left: `${r}%`,
			top: `${i}%`
		},
		className: T("pointer-events-none absolute z-10 -mt-2 -translate-y-full", u, dt[a]),
		children: [/* @__PURE__ */ (0, X.jsx)("div", {
			className: "text-caption-1-medium text-text-primary",
			children: e.label
		}), /* @__PURE__ */ (0, X.jsx)(p, {
			name: t,
			value: e.count,
			swatch: /* @__PURE__ */ (0, X.jsx)("i", { className: T(d, ut[n].dot) })
		})]
	});
}
function pt({ title: e, words: n, cells: r, total: a, columns: o, rows: s, axis: c, footer: l, tone: u }) {
	let [d, f] = (0, L.useState)(-1), [p, m] = (0, L.useState)(0), h = (0, L.useRef)(null), g = p < r.length ? p : 0, _ = c ? 30 : 0, v = c ? 18 : 0, y = _ + o * $, b = v + s * $, x = (e) => ({
		x: _ + e % o * $,
		y: v + Math.floor(e / o) * $
	}), S = r[d], C = S ? x(d) : null, w = C ? (C.x + Q / 2) / y : 0, E = w < .1 ? "start" : w > .9 ? "end" : "center", D = C ? {
		start: C.x,
		center: C.x + Q / 2,
		end: C.x + Q
	}[E] : 0, O = (e, t) => {
		let n = t - t % o, i = {
			ArrowLeft: t - 1,
			ArrowRight: t + 1,
			ArrowUp: t - o,
			ArrowDown: t + o,
			Home: n,
			End: Math.min(n + o, r.length) - 1
		}[e.key];
		i !== void 0 && (e.preventDefault(), i < 0 || i >= r.length || (m(i), h.current?.querySelector(`rect[data-cell="${i}"]`)?.focus()));
	};
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: t,
		children: [
			/* @__PURE__ */ (0, X.jsx)(i, {
				title: e,
				figure: (S ? S.count : a).toLocaleString(),
				note: S ? S.label : n.unit(a)
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, X.jsx)("div", {
					className: "min-w-0 overflow-x-auto",
					children: /* @__PURE__ */ (0, X.jsxs)("svg", {
						ref: h,
						role: "img",
						"aria-label": e,
						onPointerLeave: () => f(-1),
						viewBox: `0 0 ${y} ${b}`,
						className: c ? "block h-auto min-w-80 w-full" : "block h-auto w-full",
						children: [c?.(d), r.map((e, t) => {
							let { x: r, y: i } = x(t);
							return /* @__PURE__ */ (0, X.jsx)("rect", {
								"data-cell": t,
								tabIndex: t === g ? 0 : -1,
								role: "img",
								"aria-label": `${e.label}${F("shell:format.clauseSeparator")}${n.cell(e.count)}`,
								x: r,
								y: i,
								width: Q,
								height: Q,
								rx: 3,
								fillOpacity: e.share || 1,
								opacity: d >= 0 && d !== t ? .4 : 1,
								className: T("outline-none transition-opacity duration-200 focus-visible:stroke-border-focus-ring", e.share ? ut[u].fill : "fill-chart-track"),
								onPointerEnter: () => f(t),
								onFocus: () => {
									f(t), m(t);
								},
								onBlur: () => f(-1),
								onKeyDown: (e) => O(e, t)
							}, e.key);
						})]
					})
				}), S && C ? /* @__PURE__ */ (0, X.jsx)(ft, {
					cell: S,
					series: n.series,
					tone: u,
					anchor: E,
					left: D / y * 100,
					top: C.y / b * 100
				}) : null]
			}),
			/* @__PURE__ */ (0, X.jsx)("footer", {
				className: "flex flex-wrap justify-between gap-3 text-caption-1-regular text-text-secondary",
				children: l
			})
		]
	});
}
var mt = (e) => /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [ot.map((t, n) => /* @__PURE__ */ (0, X.jsx)("text", {
	x: 0,
	y: 18 + n * $ + 7,
	dominantBaseline: "middle",
	className: Math.floor(e / 24) === n ? "fill-text-primary text-caption-1-medium" : "fill-text-secondary text-caption-1-regular",
	children: t
}, t)), Array.from({ length: 24 }, (t, n) => n % 2 && n !== e % 24 ? null : /* @__PURE__ */ (0, X.jsx)("text", {
	x: 30 + n * $,
	y: 8,
	dominantBaseline: "middle",
	className: e % 24 === n ? "fill-text-primary text-caption-1-medium" : "fill-text-secondary text-caption-1-regular",
	children: n
}, n))] });
function ht({ activity: e, title: t, dailyTitle: n, words: i, tone: a, empty: o }) {
	let s = ct(e), c = lt(e);
	return c.cells.length ? /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "inline-grid w-full items-start gap-5 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, X.jsx)(pt, {
			title: t,
			words: i,
			tone: a,
			cells: s.cells,
			total: s.total,
			columns: 24,
			rows: 7,
			axis: mt,
			footer: /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)("span", { children: F("manage:charts.dayByHour") }), /* @__PURE__ */ (0, X.jsx)("span", { children: e?.timezone || "UTC+08:00" })] })
		}), /* @__PURE__ */ (0, X.jsx)(pt, {
			title: n,
			words: i,
			tone: a,
			cells: c.cells,
			total: c.total,
			columns: 13,
			rows: 7,
			footer: /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)("span", { children: c.start }), /* @__PURE__ */ (0, X.jsx)("span", { children: c.end })] })
		})]
	}) : /* @__PURE__ */ (0, X.jsx)(r, {
		title: t,
		children: o
	});
}
// src/react/components/expandable-ranking.tsx
function gt({ children: t, className: n = "", previewCount: r = 10 }) {
	let i = (0, L.useId)(), a = (0, L.useRef)(null), [o, s] = (0, L.useState)(!1), [c, l] = (0, L.useState)(!1), u = L.Children.toArray(t), d = u.length > r;
	(0, L.useLayoutEffect)(() => {
		let e = a.current;
		if (!e || !d) return;
		let t = () => {
			let t = e.children[Math.min(r, e.children.length) - 1];
			t && e.offsetWidth && (e.style.setProperty("--ranking-collapsed-height", `${t.offsetTop - e.offsetTop + t.offsetHeight}px`), e.style.setProperty("--ranking-expanded-height", `${e.scrollHeight}px`));
		};
		t();
		let n = new ResizeObserver(t);
		return n.observe(e), () => n.disconnect();
	}, [
		d,
		r,
		u.length
	]);
	let f = u.map((e, t) => !(0, L.isValidElement)(e) || t < r ? e : (0, L.cloneElement)(e, { inert: !o || void 0 }));
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		"data-expandable-ranking": !0,
		"data-expandable": d || void 0,
		"data-expanded": o || void 0,
		"data-animating": c || void 0,
		children: [/* @__PURE__ */ (0, X.jsx)("ol", {
			id: i,
			ref: a,
			"data-expandable-ranking-list": !0,
			className: n,
			onTransitionEnd: (e) => {
				e.target === a.current && e.propertyName === "max-height" && l(!1);
			},
			children: f
		}), d ? /* @__PURE__ */ (0, X.jsx)(e, {
			type: "button",
			variant: "secondary",
			size: "small",
			iconOnly: !0,
			leadingIcon: O,
			"data-ranking-toggle": !0,
			"aria-controls": i,
			"aria-expanded": o,
			"aria-label": F(o ? "shell:expandableRanking.collapse" : "shell:expandableRanking.expand"),
			onClick: () => {
				l(!0), s((e) => !e);
			}
		}) : null]
	});
}
export { ht as ActivityHeat, Z as BAR_DOMAIN, at as BarCard, gt as ExpandableRanking, Y as PolarAngleAxis, H as Polygon, it as barLabel, Fe as selectPolarAngleAxisTicks, G as selectPolarAxisScale, Pe as selectPolarAxisTicks, Ie as selectPolarGraphicalItemAxisTicks };

//# debugId=eff7ae2f-e874-4330-aeff-dd49b0ec8856