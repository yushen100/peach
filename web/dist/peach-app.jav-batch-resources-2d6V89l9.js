(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "ddbb7046-f334-401f-9608-8c187492bd94", e._sentryDebugIdIdentifier = "sentry-dbid-ddbb7046-f334-401f-9608-8c187492bd94");
	} catch {}
})();
import { DOWNLOADS_KEY as e, DOWNLOADS_URL as t, ImageWithFallback as n, ModalFrame as r, ModalHeader as i, QueryErrorNote as a, WantMagnets as o, apiGet as s, entityDisplayName as c, joinList as l, require_jsx_runtime as u, t as d, useEntityNames as f, useQuery as p } from "./peach-app.js";
// src/react/jav/jav-batch-resources.tsx
var m = u();
function h({ item: e }) {
	f();
	let t = e.performerRefs?.length ? l(e.performerRefs.map((e) => c("performer", e.name, e.id))) : e.performers, r = e.studio ? c("studio", e.studio) : "";
	return /* @__PURE__ */ (0, m.jsxs)("div", {
		className: "flex min-w-0 items-start gap-3 sm:gap-4",
		children: [/* @__PURE__ */ (0, m.jsxs)("div", {
			className: "relative flex aspect-card-cover w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-media-placeholder sm:w-32",
			children: [/* @__PURE__ */ (0, m.jsx)("span", {
				className: "text-caption-1-regular text-text-secondary",
				children: d("catalog:shared.noCover")
			}), e.cover ? /* @__PURE__ */ (0, m.jsx)(n, {
				src: e.cover,
				alt: "",
				loading: "lazy",
				referrerPolicy: "no-referrer",
				className: "absolute inset-0 size-full object-cover"
			}) : null]
		}), /* @__PURE__ */ (0, m.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-1",
			children: [
				/* @__PURE__ */ (0, m.jsx)("h3", {
					className: "text-headline-medium text-text-primary wrap-anywhere",
					children: e.code
				}),
				e.title ? /* @__PURE__ */ (0, m.jsx)("p", {
					className: "line-clamp-2 text-body-2-regular text-text-primary",
					title: e.title,
					children: e.title
				}) : null,
				t ? /* @__PURE__ */ (0, m.jsx)("p", {
					className: "text-body-2-medium text-text-primary wrap-anywhere",
					children: t
				}) : null,
				r || e.release_date ? /* @__PURE__ */ (0, m.jsx)("p", {
					className: "text-caption-1-regular text-text-secondary wrap-anywhere",
					children: [r, e.release_date].filter(Boolean).join(" · ")
				}) : null
			]
		})]
	});
}
function g({ items: n, close: c, readOnly: l, receipt: u }) {
	let f = p({
		queryKey: e,
		queryFn: ({ signal: e }) => s(`${t}?limit=50`, e),
		enabled: !!n
	}), g = f.data?.providers.find((e) => e.configured)?.key || "";
	return /* @__PURE__ */ (0, m.jsxs)(r, {
		isOpen: !!n,
		onOpenChange: (e) => {
			e || c();
		},
		width: "collections",
		children: [/* @__PURE__ */ (0, m.jsx)(i, {
			title: /* @__PURE__ */ (0, m.jsx)("span", {
				"data-copy-key": "jav.resources.title",
				children: d("catalog:javBatch.title")
			}),
			meta: /* @__PURE__ */ (0, m.jsx)("span", {
				className: "text-caption-1-regular text-text-secondary",
				children: d("catalog:countLabel.works", { count: n?.length || 0 })
			}),
			closeLabel: d("catalog:javBatch.close"),
			onClose: c
		}), /* @__PURE__ */ (0, m.jsxs)("div", {
			"data-modal-body": "",
			"data-modal-content": "",
			className: "flex min-w-0 flex-col gap-4 overflow-y-auto",
			children: [f.error ? /* @__PURE__ */ (0, m.jsx)(a, {
				titleKey: "manage:cloudDownloadDialog.settingsLoadFailed",
				query: f
			}) : null, n?.map((e) => /* @__PURE__ */ (0, m.jsxs)("section", {
				"aria-label": e.code,
				className: "flex min-w-0 shrink-0 flex-col gap-4 rounded-2xl bg-background-secondary-default p-3 sm:p-4",
				children: [/* @__PURE__ */ (0, m.jsx)(h, { item: e }), /* @__PURE__ */ (0, m.jsx)(o, {
					want: {
						id: e.id,
						code: e.code,
						title: e.title,
						release_date: e.release_date || null
					},
					queryUrl: `/api/jav/resources?code=${encodeURIComponent(e.code)}`,
					eager: !0,
					compact: !0,
					readOnly: l,
					downloads: f.data,
					provider: g,
					toast: u
				})]
			}, e.id + ":" + e.code))]
		})]
	});
}
export { g as JavBatchResources };

//# debugId=ddbb7046-f334-401f-9608-8c187492bd94