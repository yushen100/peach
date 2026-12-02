(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "146862b1-85b0-4b0d-b205-9f6b8e8e0fd4", e._sentryDebugIdIdentifier = "sentry-dbid-146862b1-85b0-4b0d-b205-9f6b8e8e0fd4");
	} catch {}
})();
import { ActionSpinner as e, AnimatedNumber as t, BackgroundIssues as n, Button as r, Chip as i, CodeBlock as a, DataTableFooter as o, Disclosure as s, DownloadsPanel as c, EmptyState as l, Gg as u, HN as d, IndexSearch as f, IssueRow as p, LinkButton as m, NameLink as h, Note as g, OV as _, ProcessingMode as v, QueryErrorNote as y, RUNNING_POLL_MS as b, TASKS_KEY as x, TRIGGER_LABELS as S, TaskIcon as C, TaskProgress as w, TaskStage as T, __toESM as E, activityKind as D, apiGet as O, busyProps as k, cardClass as ee, codedText as te, confirmModal as A, controlTask as ne, cx as re, elapsedText as j, errorMessage as M, fetchTasks as ie, fmtSize as ae, foldByKind as oe, foldRoutine as se, followupDetail as ce, followupTally as N, groupFollowups as le, hasResultProblems as P, i2 as ue, interfaceLanguage as de, isActive as F, isRoutine as fe, latestOfKind as pe, momentText as I, pollInterval as me, problemDestination as he, progressLabel as ge, progressText as L, readableErrorHeadline as R, require_jsx_runtime as _e, require_react as ve, runError as z, setTaskSpeed as ye, statusLabel as be, summaryItems as xe, t as B, taskIssues as Se, taskName as V, taskRunSectionsSkeleton as Ce, taskSubject as H, uo as we, useMutation as U, useMutationState as Te, useQuery as W, useQueryClient as Ee, withBackoff as De } from "./peach-app.js";
import { Page as Oe } from "./peach-app.page-QAncjzM1.js";
import { ErrorDetails as ke, ErrorExcerpt as Ae } from "./peach-app.error-excerpt-Ugft6I5o.js";
// src/react/activity/task-controls.tsx
var G = /* @__PURE__ */ E(ve(), 1), K = _e(), q = ["task-control"], je = {
	pause: _,
	resume: u,
	cancel: d
}, Me = {
	pause: B("manage:shared.pause"),
	resume: B("manage:shared.resume"),
	cancel: B("manage:taskControls.cancelTask")
}, Ne = {
	pause: B("manage:taskControls.pauseFollowups"),
	resume: B("manage:taskControls.resumeFollowups"),
	cancel: B("manage:taskControls.cancelFollowups")
}, Pe = (0, G.createContext)(null);
function Fe({ command: e, error: t, className: n }) {
	let r = (e.followups ? Ne : Me)[e.action];
	return /* @__PURE__ */ (0, K.jsx)(g, {
		tone: "error",
		className: n,
		title: B("manage:taskControls.actionFailed", {
			task: e.label,
			action: r
		}),
		children: M(t)
	});
}
function Ie({ children: e }) {
	let [t, n] = (0, G.useState)(() => /* @__PURE__ */ new Set()), r = (0, G.useCallback)((e) => (n((t) => new Set(t).add(e)), () => n((t) => {
		let n = new Set(t);
		return n.delete(e), n;
	})), []), i = Te({
		filters: { mutationKey: q },
		select: (e) => ({
			id: e.mutationId,
			command: e.state.variables,
			status: e.state.status,
			error: e.state.error
		})
	}), a = /* @__PURE__ */ new Map();
	for (let e of i) {
		let t = e.command;
		if (!t) continue;
		let n = a.get(t.id);
		(!n || n.id < e.id) && a.set(t.id, {
			...e,
			command: t
		});
	}
	let o = new Map([...a].filter(([, e]) => e.status === "error")), s = [...o.values()].filter(({ command: e }) => e.action === "cancel" || !t.has(e.id));
	return /* @__PURE__ */ (0, K.jsxs)(Pe.Provider, {
		value: {
			failed: o,
			registerInline: r
		},
		children: [s.length ? /* @__PURE__ */ (0, K.jsx)("div", {
			"data-task-control-feedback": "",
			className: "flex min-w-0 flex-col gap-2",
			children: s.map((e) => /* @__PURE__ */ (0, K.jsx)(Fe, { ...e }, e.command.id))
		}) : null, e]
	});
}
function Le({ run: t, runs: n = [t], visible: i = !0 }) {
	let a = (0, G.useContext)(Pe), o = Ee(), s = (0, G.useRef)({
		change: !1,
		cancel: !1,
		confirmation: !1
	}), c = () => {
		o.invalidateQueries({ queryKey: x });
	}, l = async (e) => {
		let t = null;
		for (let r of n) try {
			await ne(r.id, e.action);
		} catch (e) {
			t ??= e;
		}
		if (t !== null) throw t;
	}, u = U({
		mutationKey: [
			...q,
			t.id,
			"change"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.change = !1, c();
		}
	}), d = U({
		mutationKey: [
			...q,
			t.id,
			"cancel"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.cancel = !1, c();
		}
	}), f = U({
		mutationFn: async (e) => {
			let t = (await Promise.allSettled(n.map((t) => ye(t.id, e)))).find((e) => e.status === "rejected");
			if (t?.status === "rejected") throw t.reason;
		},
		onSettled: c
	}), p = (t.control?.actions || []).filter((e) => e !== "set_speed"), m = !!(t.control?.actions.includes("set_speed") && t.control.speed_mode), h = !F(t), _ = d.isPending || d.isSuccess, y = !!p.length || m, b = a?.failed.get(t.id), S = i && y, C = a?.registerInline;
	if ((0, G.useLayoutEffect)(() => {
		if (S) return C?.(t.id);
	}, [
		S,
		C,
		t.id
	]), !y) return null;
	let w = (e) => {
		let r = {
			id: t.id,
			label: V(t),
			action: e,
			followups: h
		};
		if (e === "cancel") {
			if (s.current.cancel || s.current.confirmation || d.isSuccess) return;
			s.current.confirmation = !0, A({
				title: B(h ? "manage:taskControls.cancelFollowupsTitle" : "manage:taskControls.cancelTaskTitle", { task: V(t) }),
				body: h ? n.length > 1 ? B("manage:taskControls.cancelBatchFollowupsBody", { count: n.length }) : B("manage:taskControls.cancelFollowupsBody") : B("manage:taskControls.cancelTaskBody"),
				confirmLabel: B(h ? "manage:taskControls.cancelFollowups" : "manage:shared.cancelTask"),
				danger: !0,
				onConfirm: async () => (s.current.cancel = !0, await d.mutateAsync(r))
			}).finally(() => {
				s.current.confirmation = !1;
			});
		} else {
			if (s.current.change || s.current.cancel || _) return;
			s.current.change = !0, u.mutate(r);
		}
	};
	return /* @__PURE__ */ (0, K.jsxs)("div", {
		className: "ml-auto min-w-0",
		"data-task-controls": t.id,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("div", {
				role: "group",
				"aria-label": B(h ? "manage:taskControls.followupsGroupLabel" : "manage:taskControls.groupLabel", { task: V(t) }),
				className: "flex flex-wrap items-center justify-end gap-2",
				children: [m ? /* @__PURE__ */ (0, K.jsx)(v, {
					value: t.control.speed_mode,
					busy: f.isPending || _,
					animate: t.control?.state === "running",
					onChange: (e) => f.mutate(e)
				}) : null, p.map((t) => {
					let n = (h ? Ne : Me)[t], i = t === "cancel" ? d.isPending : u.isPending && u.variables?.action === t, a = t === "cancel" ? _ : u.isPending || _;
					return /* @__PURE__ */ (0, K.jsx)(r, {
						type: "button",
						variant: "secondary",
						size: "small",
						leadingIcon: i ? e : je[t],
						"aria-label": n,
						title: n,
						...k(i),
						"aria-disabled": a || void 0,
						onClick: () => w(t),
						children: /* @__PURE__ */ (0, K.jsx)("span", {
							"data-copy-key": `tasks.control.action.${h ? "followups." : ""}${t}`,
							children: n
						})
					}, t);
				})]
			}),
			S && b && b.command.action !== "cancel" ? /* @__PURE__ */ (0, K.jsx)(Fe, {
				...b,
				className: "mt-2"
			}) : null,
			f.error ? /* @__PURE__ */ (0, K.jsx)(g, {
				tone: "error",
				children: M(f.error)
			}) : null
		]
	});
}
// src/react/activity/resource-chip.tsx
var Re = {
	blue: "bg-status-blue-text text-background-primary-default",
	purple: "bg-status-purple-text text-background-primary-default",
	cyan: "bg-status-cyan-text text-background-primary-default"
};
function ze({ color: e, high: t, ...n }) {
	return t ? /* @__PURE__ */ (0, K.jsx)("span", {
		...n,
		className: re("inline-flex items-center justify-center rounded-md px-1.5 py-1 whitespace-nowrap text-caption-1-medium", Re[e])
	}) : /* @__PURE__ */ (0, K.jsx)(i, {
		variant: "caption",
		color: e,
		...n
	});
}
// src/react/activity/task-resources.tsx
var Be = {
	cpu: {
		name: "CPU",
		color: "blue"
	},
	gpu: {
		name: "GPU",
		color: "purple"
	},
	network: {
		name: B("manage:taskResources.network"),
		color: "cyan"
	}
};
function Ve(e) {
	return e.state === "sampling" ? B("manage:taskResources.sampling") : e.via === "cloud" ? B("manage:taskResources.viaCloudDrive") : B("manage:taskResources.unavailable");
}
function He(e, t) {
	return t === 0 ? B("manage:taskResources.idle") : e === "network" ? `${ae(t)}/s` : `${t.toLocaleString(de, { maximumFractionDigits: 1 })}%`;
}
function J({ run: e, active: n = F(e) || !!e.control }) {
	if (!n || !e.resources) return null;
	let r = e.resources;
	return /* @__PURE__ */ (0, K.jsx)("div", {
		"data-task-resources": e.id,
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			"cpu",
			"gpu",
			"network"
		].map((e) => {
			let n = r[e], i = Be[e], a = e === "network" ? r.network.bytes_per_second : r[e].percent, o = n.state === "ready" && a !== null, s = o && n.high, c = o ? He(e, a) : Ve(n), l = [n.reason ? te(n, "reason") : "", s ? B("manage:taskResources.highUsage") : ""].filter(Boolean).join("\n");
			return /* @__PURE__ */ (0, K.jsx)(ze, {
				color: i.color,
				high: s,
				tabIndex: l ? 0 : void 0,
				title: l || void 0,
				"data-task-resource": e,
				"data-resource-state": n.state,
				"data-resource-via": n.via,
				"data-resource-high": s || void 0,
				"data-resource-idle": o && a === 0 || void 0,
				"data-copy-ignore": "",
				children: /* @__PURE__ */ (0, K.jsxs)("span", {
					className: "inline-flex items-baseline gap-1",
					children: [
						/* @__PURE__ */ (0, K.jsx)("span", { children: i.name }),
						" ",
						o && a !== 0 ? /* @__PURE__ */ (0, K.jsx)(t, { value: c }) : /* @__PURE__ */ (0, K.jsx)("span", { children: c })
					]
				})
			}, e);
		})
	});
}
// src/react/activity/activity-page.tsx
var Ue = De(me), We = (e) => De(() => e ? b : !1), Ge = /* @__PURE__ */ new Set(["upgrade-repairs"]), Ke = /* @__PURE__ */ new Set(["asset_id", "name"]), qe = {
	succeeded: "lime",
	failed: "rose",
	cancelled: "rose",
	interrupted: "yellow",
	running: "blue",
	pending: "neutral"
}, Je = {
	running: B("manage:taskStatus.running"),
	pausing: B("manage:taskStatus.pausing"),
	paused: B("manage:taskStatus.paused"),
	cancelling: B("manage:taskStatus.canceling")
};
function Y({ run: e }) {
	let t = e.control?.state;
	if (t && (t !== "running" || !F(e))) return /* @__PURE__ */ (0, K.jsx)(i, {
		color: t === "running" ? "blue" : "neutral",
		children: /* @__PURE__ */ (0, K.jsx)("span", {
			"data-copy-key": `tasks.control.state.${t}`,
			children: Je[t]
		})
	});
	let n = e.status === "failed" && e.task_key === "library-processing" && e.result_summary?.outcome === "partial", r = n || e.status === "succeeded" && P(e);
	return /* @__PURE__ */ (0, K.jsx)(i, {
		color: r ? "yellow" : qe[e.status] ?? "neutral",
		children: n ? B("manage:taskStatus.partial") : r ? B("manage:taskStatus.issuesFound") : be(e.status)
	});
}
function Ye({ rows: e, visible: t }) {
	let [n, r] = (0, G.useState)({
		pageIndex: 0,
		pageSize: 20
	}), { pageSize: i } = n, c = Math.min(n.pageIndex, Math.max(0, Math.ceil(e.length / i) - 1));
	return /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)("ul", {
		className: "-mr-5 flex min-w-0 flex-col",
		children: e.slice(c * i, (c + 1) * i).map((e) => {
			let n = ce(e);
			return /* @__PURE__ */ (0, K.jsxs)("li", {
				"data-status": e.status,
				"data-followup-key": e.followup_key,
				className: "flex min-w-0 flex-col gap-1 border-t border-separator-border py-2.5 pr-10 pl-5",
				children: [
					/* @__PURE__ */ (0, K.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, K.jsxs)("div", {
							className: "flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-x-2 gap-y-1",
							children: [
								/* @__PURE__ */ (0, K.jsx)(C, {
									taskKey: e.task_key,
									className: "size-4 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, K.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-primary",
									children: V(e)
								}),
								/* @__PURE__ */ (0, K.jsx)(Y, { run: e }),
								n ? /* @__PURE__ */ (0, K.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-secondary",
									children: n
								}) : null
							]
						}), /* @__PURE__ */ (0, K.jsx)(Le, {
							run: e,
							visible: t
						})]
					}),
					/* @__PURE__ */ (0, K.jsx)(J, { run: e }),
					Object.keys(e.result_summary || {}).length ? /* @__PURE__ */ (0, K.jsx)("div", {
						className: "w-full min-w-0",
						children: /* @__PURE__ */ (0, K.jsx)(s, {
							findable: !0,
							summary: B("manage:taskCenter.technicalDetails"),
							contentClassName: "pb-2.5",
							children: /* @__PURE__ */ (0, K.jsx)(a, {
								code: JSON.stringify(e.result_summary, null, 2),
								language: "json",
								label: B("manage:taskCenter.taskTechnicalDetails", { task: V(e) })
							})
						})
					}) : null
				]
			}, e.id);
		})
	}), /* @__PURE__ */ (0, K.jsx)(o, {
		label: B("manage:taskCenter.taskDetails"),
		total: e.length,
		pagination: {
			...n,
			pageIndex: c
		},
		onChange: r
	})] });
}
function X({ run: e, meta: t, progress: n, children: r, error: i, issues: o, followups: c, followupTotal: l = 0, badge: u, resourceActive: d, controlled: f }) {
	let [p, m] = (0, G.useState)(!!c?.some(F)), g = (f || [e]).map((e) => e.id), _ = l > (c?.length || 0), v = W({
		queryKey: [
			...x,
			"followups",
			g
		],
		enabled: p && _,
		queryFn: async ({ signal: e }) => (await Promise.all(g.map((t) => O(`/api/tasks/${t}`, e)))).flatMap((e) => e.followups),
		refetchInterval: We(d)
	}), b = (e) => e.status === "running" ? 3 : e.status === "pending" ? 2 : +(e.status === "failed" || e.status === "interrupted"), S = [...(_ ? v.data : void 0) || c || []].sort((e, t) => b(t) - b(e) || t.id - e.id), w = S.length, T = Math.max(c?.length || 0, l), E = H(e), D = String(i || "").trim(), k = R(D);
	return /* @__PURE__ */ (0, K.jsxs)("li", {
		id: `run-${e.id}`,
		"data-status": e.status,
		"data-task-key": e.task_key,
		"data-run-id": e.id,
		className: ee({
			padding: "none",
			bordered: e.status === "failed" ? "error" : void 0,
			className: "flex flex-col"
		}),
		children: [
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "flex flex-col gap-2 px-5 py-4",
				children: [
					/* @__PURE__ */ (0, K.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, K.jsxs)("div", {
							className: "flex min-w-0 flex-1 basis-48 flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, K.jsx)(C, {
									taskKey: e.task_key,
									className: "size-5 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, K.jsx)("strong", {
									className: "min-w-0 break-words text-title-3-medium text-text-primary",
									children: V(e)
								}),
								u ?? /* @__PURE__ */ (0, K.jsx)(Y, { run: e })
							]
						}), /* @__PURE__ */ (0, K.jsx)(Le, {
							run: e,
							runs: f
						})]
					}),
					n,
					/* @__PURE__ */ (0, K.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: t
					}),
					/* @__PURE__ */ (0, K.jsx)(J, {
						run: e,
						active: d
					}),
					E ? /* @__PURE__ */ (0, K.jsx)(h, {
						href: E.href,
						"data-task-subject": e.id,
						title: E.label,
						className: "min-w-0 max-w-full self-start truncate text-text-primary",
						children: E.label
					}) : null,
					k ? /* @__PURE__ */ (0, K.jsx)("p", {
						"data-task-error": "",
						className: "text-caption-1-regular text-text-secondary wrap-anywhere",
						children: k
					}) : null,
					r
				]
			}),
			o ? /* @__PURE__ */ (0, K.jsx)("div", {
				className: "border-t border-separator-border",
				children: o
			}) : null,
			k && D !== k ? /* @__PURE__ */ (0, K.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, K.jsx)(s, {
					row: !0,
					findable: !0,
					summary: B("manage:taskCenter.errorDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, K.jsx)(ke, {
						label: B("manage:taskCenter.taskErrorDetails", { task: V(e) }),
						children: D
					})
				})
			}) : null,
			T ? /* @__PURE__ */ (0, K.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, K.jsxs)(s, {
					row: !0,
					summary: B("manage:taskCenter.taskDetailsCount", { count: T }),
					contentClassName: "pb-5",
					isOpen: p,
					onOpenChange: m,
					children: [
						v.error ? /* @__PURE__ */ (0, K.jsx)(y, {
							titleKey: "manage:taskCenter.detailLoadFailed",
							query: v
						}) : null,
						w < T ? /* @__PURE__ */ (0, K.jsx)("p", {
							className: "text-caption-1-regular text-text-secondary",
							children: B("manage:taskCenter.showingCount", { count: w })
						}) : null,
						/* @__PURE__ */ (0, K.jsx)(Ye, {
							rows: S,
							visible: p
						})
					]
				})
			}) : null,
			Object.keys(e.result_summary || {}).some((e) => !(E && Ke.has(e))) ? /* @__PURE__ */ (0, K.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, K.jsx)(s, {
					row: !0,
					findable: !0,
					summary: B("manage:taskCenter.technicalDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, K.jsx)(a, {
						code: JSON.stringify(e.result_summary, null, 2),
						language: "json",
						label: B("manage:taskCenter.taskTechnicalDetails", { task: V(e) })
					})
				})
			}) : null
		]
	});
}
function Xe({ run: e, followups: n, followupTotal: r }) {
	let i = e.progress_total || 0, a = e.progress_current || 0, o = e.control?.state, s = o && o !== "running", c = s ? Je[o] : ge(e) || B("manage:taskCenter.inProgress"), l = i > 0 ? B("manage:taskCenter.progressItems", { progress: L(a, i) }) : "", u = `${o || e.status}:${e.progress_params?.stage || e.progress_code || ""}`, d = /* @__PURE__ */ (0, K.jsx)(T, {
		phase: u,
		children: c
	}), f = j(e.elapsed_seconds), p = [S[e.trigger] || e.trigger, f && B("manage:taskCenter.runningFor", { elapsed: f })].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, K.jsx)(X, {
		run: e,
		meta: p,
		followups: n,
		followupTotal: r,
		progress: s && !(i > 0) ? /* @__PURE__ */ (0, K.jsx)("p", {
			"data-copy-key": `tasks.control.state.${o}`,
			className: "text-caption-1-regular text-text-secondary",
			children: c
		}) : /* @__PURE__ */ (0, K.jsx)(w, {
			embedded: !0,
			kind: D(e.task_key, String(e.progress_params?.stage || "") || null),
			label: l ? `${c} · ${l}` : c,
			labelContent: l ? /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
				d,
				" · ",
				/* @__PURE__ */ (0, K.jsx)(t, { value: l })
			] }) : d,
			value: Math.min(a, i),
			total: i
		})
	});
}
function Z({ run: e, followups: t, runs: n, latest: r, followupTotal: a, followupFailed: o = 0, followupCancelled: c = 0 }) {
	let l = !!(n && n.length > 1 && a), u = l ? [B("manage:taskCenter.processedTotal", { count: a }), o ? B("manage:taskCenter.failedCount", { count: o }) : ""].filter(Boolean) : xe(H(e) ? {
		...e.result_summary,
		name: ""
	} : e.result_summary).filter((t) => t !== z(e) && t !== R(z(e))), d = Se(e), f = he(e, r), h = j(e.elapsed_seconds), g = n && n.length > 1 ? n[n.length - 1] : void 0, _ = (g ? [
		S[e.trigger] || e.trigger,
		B("manage:taskCenter.lastRuns", { count: n.length }),
		`${I(g.finished_at)} – ${I(e.finished_at)}`
	] : [
		S[e.trigger] || e.trigger,
		I(e.finished_at),
		h && B("manage:taskCenter.took", { elapsed: h })
	]).filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, K.jsxs)(X, {
		run: e,
		meta: _,
		error: z(e),
		followups: t,
		followupTotal: a,
		controlled: n,
		issues: d.length ? /* @__PURE__ */ (0, K.jsx)(s, {
			row: !0,
			findable: !0,
			summary: B("manage:taskCenter.issueDetailsCount", { count: d.length }),
			contentClassName: "pb-5",
			children: /* @__PURE__ */ (0, K.jsx)(ke, {
				label: B("manage:taskCenter.issueDetails"),
				children: /* @__PURE__ */ (0, K.jsx)("ul", {
					className: "flex min-w-0 flex-col whitespace-normal",
					"data-task-issues": "",
					children: d.map((e, t) => /* @__PURE__ */ (0, K.jsx)(p, {
						title: /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [e.label, e.provider || e.kind ? /* @__PURE__ */ (0, K.jsxs)("span", {
							className: "text-body-2-regular text-text-secondary",
							children: [" · ", [e.provider, e.kind].filter(Boolean).join(" · ")]
						}) : null] }),
						children: /* @__PURE__ */ (0, K.jsx)(Ae, {
							text: e.error,
							className: "text-caption-1-regular text-text-secondary"
						})
					}, `${e.source}-${t}`))
				})
			})
		}) : void 0,
		badge: c && e.status === "succeeded" ? /* @__PURE__ */ (0, K.jsx)(i, {
			color: "rose",
			children: /* @__PURE__ */ (0, K.jsx)("span", {
				"data-copy-key": `tasks.followups.cancelled.${c === a ? "all" : "partial"}`,
				children: B(c === a ? "manage:taskCenter.followupsCanceled" : "manage:taskCenter.someFollowupsCanceled")
			})
		}) : l && o ? /* @__PURE__ */ (0, K.jsx)(i, {
			color: "yellow",
			children: B("manage:taskStatus.issuesFound")
		}) : void 0,
		children: [
			c ? /* @__PURE__ */ (0, K.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary",
				children: B("manage:taskCenter.followupsCanceledCount", { count: c })
			}) : null,
			u.length === 1 ? /* @__PURE__ */ (0, K.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary wrap-anywhere",
				children: u[0]
			}) : u.length ? /* @__PURE__ */ (0, K.jsx)("ul", {
				className: "flex list-disc flex-col gap-1 pl-5 text-caption-1-regular text-text-secondary wrap-anywhere",
				children: u.map((e, t) => /* @__PURE__ */ (0, K.jsx)("li", { children: e }, t))
			}) : null,
			!d.length && P(e) && ["follow-check", "feed-check"].includes(e.task_key) ? /* @__PURE__ */ (0, K.jsx)("p", {
				className: "text-body-2-regular text-text-secondary",
				children: B("manage:taskCenter.noIssueDetails")
			}) : null,
			f ? /* @__PURE__ */ (0, K.jsx)(m, {
				href: f.href,
				size: "small",
				trailingIcon: ue,
				className: "self-start",
				children: f.label
			}) : null
		]
	});
}
function Ze({ runs: e, followups: n, counts: r }) {
	let a = e[0], o = e[e.length - 1], s = N(r, e), c = Math.max(s.total, n.length), l = s.total ? s.settled : n.filter((e) => !F(e)).length, u = s.total ? s.failed : n.filter((e) => e.status === "failed" || e.status === "interrupted").length, d = B("manage:taskCenter.processedProgress", { progress: L(l, c) }), f = u ? B("manage:taskCenter.failedSuffix", { count: u }) : "", p = [
		S[a.trigger] || a.trigger,
		e.length > 1 ? B("manage:taskCenter.batches", { count: e.length }) : "",
		B("manage:taskCenter.startedAt", { time: I(o.started_at || o.finished_at) })
	].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, K.jsx)(X, {
		run: a,
		meta: p,
		followups: n,
		followupTotal: c,
		resourceActive: !0,
		controlled: e,
		badge: a.control ? /* @__PURE__ */ (0, K.jsx)(Y, { run: a }) : /* @__PURE__ */ (0, K.jsx)(i, {
			color: "blue",
			children: B("manage:taskStatus.running")
		}),
		progress: /* @__PURE__ */ (0, K.jsx)(w, {
			embedded: !0,
			kind: D(a.task_key),
			value: l,
			total: c,
			label: d + f,
			labelContent: /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)(t, { value: d }), f] })
		})
	});
}
function Q({ title: e, action: t, children: n }) {
	let r = (0, G.useId)();
	return /* @__PURE__ */ (0, K.jsxs)("section", {
		"aria-labelledby": r,
		className: "flex min-w-0 flex-col gap-3",
		children: [t ? /* @__PURE__ */ (0, K.jsxs)("div", {
			className: "flex min-w-0 flex-wrap items-center gap-3",
			children: [/* @__PURE__ */ (0, K.jsx)("h3", {
				id: r,
				className: "text-title-2-medium text-text-primary",
				children: e
			}), t]
		}) : /* @__PURE__ */ (0, K.jsx)("h3", {
			id: r,
			className: "text-title-2-medium text-text-primary",
			children: e
		}), n]
	});
}
function $({ live: e = !1, paginate: t = !0, children: n }) {
	let [r, i] = (0, G.useState)({
		pageIndex: 0,
		pageSize: 20
	}), a = G.Children.toArray(n), { pageSize: s } = r, c = Math.min(r.pageIndex, Math.max(0, Math.ceil(a.length / s) - 1));
	return /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)("ul", {
		"aria-live": e ? "polite" : void 0,
		className: "flex min-w-0 flex-col gap-3",
		children: t ? a.slice(c * s, (c + 1) * s) : a
	}), t ? /* @__PURE__ */ (0, K.jsx)(o, {
		label: B("manage:taskCenter.taskList"),
		total: a.length,
		pagination: {
			...r,
			pageIndex: c
		},
		onChange: i
	}) : null] });
}
function Qe() {
	return /* @__PURE__ */ (0, K.jsx)(Oe, { children: /* @__PURE__ */ (0, K.jsxs)(Ie, { children: [
		/* @__PURE__ */ (0, K.jsx)(n, {}),
		/* @__PURE__ */ (0, K.jsx)($e, {}),
		/* @__PURE__ */ (0, K.jsx)(c, {})
	] }) });
}
function $e() {
	let [e, t] = (0, G.useState)(1), [n, r] = (0, G.useState)(20), [i, a] = (0, G.useState)(""), s = W({
		queryKey: e === 1 && n === 20 && !i ? x : [
			...x,
			"page",
			e,
			n,
			i
		],
		queryFn: ({ signal: t }) => ie(t, e, n, i),
		refetchInterval: Ue,
		placeholderData: (e) => e
	}), [c, u] = (0, G.useState)(s.data);
	s.data && s.data !== c && u(s.data);
	let d = s.data || c;
	if (!d) return s.error ? /* @__PURE__ */ (0, K.jsx)(y, {
		titleKey: "manage:taskCenter.loadFailed",
		query: s
	}) : /* @__PURE__ */ (0, K.jsx)("div", {
		role: "status",
		"aria-label": B("manage:manageSkeleton.loadingPage"),
		"data-skeleton": "",
		children: /* @__PURE__ */ (0, K.jsx)("div", {
			className: "flex flex-col gap-8",
			inert: !0,
			"aria-hidden": "true",
			dangerouslySetInnerHTML: { __html: Ce() }
		})
	});
	let p = d.finished || [], m = d.working_parents || [], h = [
		...d.running || [],
		...d.skipped || [],
		...p,
		...m
	], _ = le(h), v = new Set(h.map((e) => e.id)), b = (e) => e.filter((e) => !(e.followup_key && e.parent_run_id != null && v.has(e.parent_run_id))), S = b(p), C = d.followup_counts || {}, w = (e) => e.flatMap((e) => _.get(e.id) || []), T = [...S, ...b(m)].filter((e) => N(C, [e]).active > 0 || _.get(e.id)?.some(F)).sort((e, t) => t.id - e.id), E = b(d.running || []), D = b(d.skipped || []), O = S.filter((e) => !T.includes(e) && !D.some((t) => t.id === e.id)), k = (e) => (_.get(e.id) || []).every((e) => e.status === "succeeded" && !P(e)) && N(C, [e]).failed === 0, ee = se(O, (e) => fe(e) && (k(e) || Ge.has(e.task_key))), te = oe(T, (e) => e.control?.state || "").sort((e, t) => t.run.id - e.run.id), A = pe(h), ne = !E.length && !T.length && !D.length && !O.length && !i;
	return /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
		s.error ? /* @__PURE__ */ (0, K.jsx)(y, {
			titleKey: "manage:taskCenter.loadFailed",
			query: s
		}) : null,
		d.available === !1 ? /* @__PURE__ */ (0, K.jsx)(g, {
			tone: "warning",
			children: d.message || B("manage:taskCenter.tableNotReady")
		}) : null,
		ne ? /* @__PURE__ */ (0, K.jsx)(l, {
			icon: we,
			title: B("manage:taskCenter.emptyTitle"),
			children: B("manage:taskCenter.emptyText")
		}) : /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
			/* @__PURE__ */ (0, K.jsx)(Q, {
				title: B("manage:taskCenter.inProgress"),
				children: E.length || T.length ? /* @__PURE__ */ (0, K.jsxs)($, {
					live: !0,
					children: [E.map((e) => /* @__PURE__ */ (0, K.jsx)(Xe, {
						run: e,
						followups: _.get(e.id),
						followupTotal: N(C, [e]).total
					}, e.id)), te.map(({ run: e, runs: t }) => /* @__PURE__ */ (0, K.jsx)(Ze, {
						runs: t,
						followups: w(t),
						counts: C
					}, e.id))]
				}) : /* @__PURE__ */ (0, K.jsx)(g, {
					tone: "neutral",
					children: B("manage:taskCenter.noneRunning")
				})
			}),
			D.length ? /* @__PURE__ */ (0, K.jsx)(Q, {
				title: B("manage:taskCenter.skipped"),
				children: /* @__PURE__ */ (0, K.jsx)($, { children: D.map((e) => /* @__PURE__ */ (0, K.jsx)(Z, {
					run: e,
					latest: A.has(e.id),
					followups: _.get(e.id)
				}, e.id)) })
			}) : null,
			O.length || d.finished_total || i ? /* @__PURE__ */ (0, K.jsxs)(Q, {
				title: B("manage:taskCenter.recentlyCompleted"),
				action: /* @__PURE__ */ (0, K.jsx)(f, {
					label: B("manage:taskCenter.search"),
					value: i,
					onQuery: (e) => {
						a(e), t(1);
					}
				}),
				children: [
					i && !d.finished_total ? /* @__PURE__ */ (0, K.jsx)(g, {
						tone: "neutral",
						children: B("manage:taskCenter.noMatches")
					}) : null,
					O.length ? /* @__PURE__ */ (0, K.jsx)($, {
						paginate: !1,
						children: ee.map(({ run: e, runs: t }) => {
							let n = N(C, t);
							return /* @__PURE__ */ (0, K.jsx)(Z, {
								run: e,
								runs: t,
								latest: A.has(e.id),
								followups: w(t),
								followupTotal: n.total,
								followupFailed: n.failed,
								followupCancelled: n.cancelled
							}, e.id);
						})
					}) : null,
					/* @__PURE__ */ (0, K.jsx)(o, {
						label: B("manage:taskCenter.recentlyCompleted"),
						total: d.finished_total ?? S.length,
						unit: B("manage:taskCenter.footerUnit"),
						pageUnit: B("manage:taskCenter.footerPageUnit"),
						pagination: {
							pageIndex: (d.finished_page || e) - 1,
							pageSize: n
						},
						onChange: (i) => {
							i.pageIndex + 1 === e && i.pageSize === n ? s.refetch() : (t(i.pageIndex + 1), r(i.pageSize));
						}
					})
				]
			}) : null
		] })
	] });
}
export { Qe as ActivityPage };

//# debugId=146862b1-85b0-4b0d-b205-9f6b8e8e0fd4