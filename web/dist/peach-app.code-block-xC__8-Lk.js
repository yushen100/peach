(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "83dad7be-c37e-47a7-8208-9db6080b60a2", e._sentryDebugIdIdentifier = "sentry-dbid-83dad7be-c37e-47a7-8208-9db6080b60a2");
	} catch {}
})();
import { Button as e, __toESM as t, cardClass as n, cx as r, require_jsx_runtime as i, require_react as a, t as o, useOverlayScrollbar as s } from "./peach-app.js";
// src/react/components/code-block.tsx
var c = /* @__PURE__ */ t(a(), 1), l = i();
function u({ code: t, language: i, label: a, maxCharacters: u, bounded: d = !0, copyLabel: f, onCopy: p, surface: m = "card" }) {
	let h = s(), [g, _] = (0, c.useState)(!1), [v, y] = (0, c.useState)(!1), b = (0, c.useRef)(void 0);
	(0, c.useEffect)(() => (_(!1), y(!1), () => clearTimeout(b.current)), [t]);
	let x = m === "embedded", S = u !== void 0 && t.length > u, C = async () => {
		try {
			await navigator.clipboard.writeText(t), y(!1), _(!0), p?.(), clearTimeout(b.current), b.current = setTimeout(() => _(!1), 4e3);
		} catch {
			clearTimeout(b.current), _(!1), y(!0);
		}
	};
	return /* @__PURE__ */ (0, l.jsxs)("div", {
		className: r("min-w-0 overflow-hidden", !x && n({
			bordered: "soft",
			radius: "plain",
			padding: "none",
			className: "bg-background-tertiary-default"
		})),
		"data-code-block": !0,
		children: [
			/* @__PURE__ */ (0, l.jsxs)("div", {
				className: r("flex min-w-0 items-center justify-between gap-3 border-b border-separator-border", x ? "pb-1" : "px-3 py-2"),
				children: [/* @__PURE__ */ (0, l.jsx)("span", {
					className: "text-caption-1-medium text-text-secondary",
					children: i?.toUpperCase() || o("shell:codeBlock.label")
				}), /* @__PURE__ */ (0, l.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center justify-end gap-x-2",
					children: [/* @__PURE__ */ (0, l.jsx)("span", {
						role: "status",
						className: "text-caption-1-regular text-text-secondary empty:sr-only",
						children: g ? o("shell:shared.copied") : null
					}), /* @__PURE__ */ (0, l.jsx)(e, {
						variant: x ? "ghost" : "secondary",
						size: x ? "xs" : "small",
						onClick: () => void C(),
						children: f || o(S ? "shell:codeBlock.copyAll" : "shell:codeBlock.copyCode")
					})]
				})]
			}),
			/* @__PURE__ */ (0, l.jsx)("div", {
				className: "relative min-w-0",
				children: /* @__PURE__ */ (0, l.jsx)("pre", {
					ref: h,
					tabIndex: 0,
					"aria-label": a ?? o("shell:codeBlock.label"),
					className: r("m-0 overflow-auto overscroll-contain font-mono text-caption-1-regular whitespace-pre text-text-primary", x ? "py-2" : "p-3", d && "max-h-80"),
					children: /* @__PURE__ */ (0, l.jsx)("code", { children: u === void 0 ? t : t.slice(0, u) })
				})
			}),
			v ? /* @__PURE__ */ (0, l.jsx)("p", {
				role: "alert",
				className: r("m-0 pb-2 text-caption-1-regular text-text-secondary", !x && "px-3"),
				children: o("shell:codeBlock.copyFailed")
			}) : null
		]
	});
}
export { u as CodeBlock };

//# debugId=83dad7be-c37e-47a7-8208-9db6080b60a2