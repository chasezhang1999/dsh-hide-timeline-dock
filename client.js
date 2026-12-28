window.__ModuleLoader__.load({
  id: '@local/dsh-hide-timeline-dock',
  factory(require) {
    const React = require('react')
    const { useEffect, useRef } = React
    const h = React.createElement

    const STORAGE_PREFIX = 'dsh-hide-timeline-dock:baseline:'
    const states = new Map()

    // Minimalist thin-line progress bar, scoped to the composer dock only.
    const BAR_STYLE = `
section.timeline-dock {
  --dsh-tl-done: #0f7a42;
  --dsh-tl-active: #4ade80;
}
section.timeline-dock .timeline-dock-bar {
  height: 32px;
  padding: 3px 4px 3px 12px;
  gap: 10px;
}
section.timeline-dock .timeline-dock-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
section.timeline-dock .timeline-dock-bar:hover .timeline-dock-title {
  color: var(--dsw-alias-label-primary);
}
section.timeline-dock .timeline-progress,
section.timeline-dock .timeline-progress[data-segmented] {
  height: 4px;
  min-height: 4px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 13%, transparent);
  gap: 2px;
  transition: height 160ms ease, background-color 160ms ease;
}
section.timeline-dock .timeline-dock-bar:hover .timeline-progress,
section.timeline-dock .timeline-progress:hover {
  height: 6px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 16%, transparent);
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part] {
  border-radius: 999px;
  transition: width 280ms cubic-bezier(.2,.8,.2,1), filter 140ms ease, opacity 140ms ease;
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part=done] {
  background: var(--dsh-tl-done);
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part=active] {
  background: var(--dsh-tl-active);
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part=pending] {
  background: transparent;
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part=blocked] {
  background: repeating-linear-gradient(135deg,
    color-mix(in srgb, var(--dsw-alias-label-secondary) 42%, transparent) 0 2px,
    transparent 2px 4px);
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part]:hover {
  filter: none;
  box-shadow: none;
  opacity: 0.85;
}
section.timeline-dock .timeline-progress .timeline-progress-highlight {
  display: none;
}
section.timeline-dock .timeline-dock-percent {
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
  min-width: 4.5ch;
  text-align: right;
}
`

    // Matching minimalist style for the right-sidebar Timeline panel (.dsh-timeline).
    const SIDEBAR_STYLE = `
.dsh-timeline {
  --dsh-tl-done: #0f7a42;
  --dsh-tl-active: #4ade80;
  --timeline-line: color-mix(in srgb, var(--dsw-alias-label-secondary) 22%, var(--dsw-alias-border-l1));
  --timeline-border: color-mix(in srgb, var(--dsw-alias-label-secondary) 20%, var(--dsw-alias-border-l1));
  padding: 12px 12px 16px;
  font-size: 12.5px;
  line-height: 1.45;
}
.dsh-timeline .timeline-panel-header {
  padding-bottom: 10px;
}
.dsh-timeline .timeline-panel-header strong {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
}
.dsh-timeline .timeline-panel-header small {
  margin-top: 3px;
  font-size: 11px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.dsh-timeline .timeline-tabs {
  gap: 16px;
  margin-bottom: 12px;
}
.dsh-timeline .timeline-tabs > button {
  padding: 6px 0 9px;
  font-size: 12px;
  gap: 5px;
}
.dsh-timeline .timeline-tabs > button[aria-selected=true]::after {
  height: 1.5px;
}
.dsh-timeline .timeline-tab-count {
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 12%, transparent);
  color: var(--dsw-alias-label-secondary);
  line-height: 16px;
}

/* Thin-line progress bars in overview and task rows */
.dsh-timeline .timeline-progress,
.dsh-timeline .timeline-overview .timeline-progress,
.dsh-timeline .timeline-task .timeline-progress,
.dsh-timeline .timeline-progress[data-segmented] {
  height: 4px;
  min-height: 4px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 13%, transparent);
  gap: 2px;
}
.dsh-timeline .timeline-task .timeline-progress {
  width: 34px;
  height: 3px;
  min-height: 3px;
}
.dsh-timeline .timeline-progress[data-segmented] > [data-part] {
  border-radius: 999px;
  transition: width 280ms cubic-bezier(.2,.8,.2,1), opacity 140ms ease;
}
.dsh-timeline .timeline-progress[data-segmented] > [data-part=done],
.dsh-timeline .timeline-progress:not([data-segmented])[data-status=done] > span {
  background: var(--dsh-tl-done);
}
.dsh-timeline .timeline-progress[data-segmented] > [data-part=active],
.dsh-timeline .timeline-progress:not([data-segmented])[data-status=active] > span {
  background: var(--dsh-tl-active);
}
.dsh-timeline .timeline-progress[data-segmented] > [data-part=pending] {
  background: transparent;
}
.dsh-timeline .timeline-progress[data-segmented] > [data-part=blocked] {
  background: repeating-linear-gradient(135deg,
    color-mix(in srgb, var(--dsw-alias-label-secondary) 42%, transparent) 0 2px,
    transparent 2px 4px);
}
.dsh-timeline .timeline-progress[data-segmented] > [data-part]:hover {
  filter: none;
  box-shadow: none;
  opacity: 0.85;
}
.dsh-timeline .timeline-progress .timeline-progress-highlight,
.dsh-timeline .timeline-progress > span::after {
  display: none;
  animation: none;
}

/* Lighter overview card and compact action buttons */
.dsh-timeline .timeline-overview {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  column-gap: 8px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  padding: 10px 12px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 45%, transparent);
}
.dsh-timeline .timeline-overview .timeline-overview-title {
  display: contents;
}
/* Hide the "进度" label and put the big percentage in its place */
.dsh-timeline .timeline-overview .timeline-overview-title > strong {
  display: none;
}
.dsh-timeline .timeline-overview .timeline-overview-title > [data-tone] {
  grid-row: 1;
  grid-column: 3;
  justify-self: end;
}
.dsh-timeline .timeline-overview .timeline-plan-controls,
.dsh-timeline .timeline-overview .timeline-overall {
  display: contents;
}
.dsh-timeline .timeline-overview .timeline-overall > strong {
  grid-row: 1;
  grid-column: 1;
  justify-self: start;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--dsw-alias-label-primary);
}
.dsh-timeline .timeline-overview .timeline-overall > strong > span {
  font-size: 12px;
  margin-inline-start: 1px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-timeline .timeline-overview .timeline-overall > .timeline-progress {
  grid-row: 2;
  grid-column: 1 / -1;
  width: 100%;
  margin-top: 9px;
}
.dsh-timeline .timeline-overview .timeline-playback-anchor {
  grid-row: 1;
  grid-column: 2;
  justify-self: end;
}
.dsh-timeline .timeline-overview .timeline-task-stats {
  grid-row: 3;
  grid-column: 1 / -1;
}
.dsh-timeline .timeline-overview .timeline-error {
  grid-row: 4;
  grid-column: 1 / -1;
}
.dsh-timeline .timeline-task-action {
  min-height: 30px;
  padding: 5px 7px;
  font-size: 11.5px;
  border-radius: 6px;
}
.dsh-timeline .timeline-playback {
  width: 26px;
  height: 26px;
  border-radius: 6px;
}
.dsh-timeline .timeline-task-stats {
  margin-top: 9px;
  font-size: 11px;
  gap: 4px 8px;
}

/* Tree selector and action icons */
.dsh-timeline .timeline-tree-navigation {
  min-height: 36px;
  margin-bottom: 8px;
  gap: 4px;
}
.dsh-timeline .timeline-tree-picker select {
  font-size: 12px;
  padding: 3px 6px;
  border-radius: 6px;
}
.dsh-timeline .timeline-tree-label > small {
  font-size: 10.5px;
}
.dsh-timeline .timeline-icon-button {
  width: 26px;
  height: 26px;
  border-radius: 6px;
}

/* Compact task tree rows with hairline connectors */
.dsh-timeline .timeline-tasks ul {
  margin-inline-start: 9px;
  padding-inline-start: 10px;
  border-inline-start-width: 1px;
}
.dsh-timeline .timeline-tasks ul > li::before {
  inset-inline-start: -10px;
  top: 20px;
  width: 9px;
  border-block-start-width: 1px;
}
.dsh-timeline .timeline-task {
  min-height: 42px;
  padding: 3px 4px;
  gap: 5px;
  border-radius: 6px;
}
.dsh-timeline .timeline-disclosure,
.dsh-timeline .timeline-leaf {
  width: 18px;
  height: 24px;
  flex: 0 0 18px;
}
.dsh-timeline .timeline-task .timeline-percent {
  flex: none;
  min-width: 5.2ch;
  text-align: right;
}

/* Calm sage-tinted "done" capsule (subtle, not neon green) */
.dsh-timeline .tag[data-tone='success'],
.dsh-timeline [data-tone='success'] {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent);
  color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 62%, var(--dsw-alias-label-secondary));
  border-color: transparent;
}
/* In-progress capsule picks up the light-green active accent */
.dsh-timeline .tag[data-tone='info'],
.dsh-timeline [data-tone='info'] {
  background: color-mix(in srgb, var(--dsh-tl-active) 18%, transparent) !important;
  color: color-mix(in srgb, var(--dsh-tl-active) 70%, var(--dsw-alias-label-primary)) !important;
  border-color: transparent !important;
}
.dsh-timeline .timeline-status-dot {
  width: 5px;
  height: 5px;
}
/* Breathing blue dot for active tasks */
.dsh-timeline .timeline-leaf[data-status='active'] .timeline-status-dot {
  width: 6px;
  height: 6px;
  background: var(--dsh-tl-active);
  border-color: transparent;
  animation: dshTlDotBreath 1.8s ease-in-out infinite;
  transform-origin: center;
}
@keyframes dshTlDotBreath {
  0%, 100% {
    transform: scale(0.9);
    opacity: 0.65;
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--dsh-tl-active) 38%, transparent);
  }
  50% {
    transform: scale(1.2);
    opacity: 1;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsh-tl-active) 0%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-timeline .timeline-leaf[data-status='active'] .timeline-status-dot {
    animation: none;
  }
}
.dsh-timeline .timeline-task-title {
  padding: 2px 0;
}
.dsh-timeline .timeline-task-title > span {
  font-size: 12.5px;
  line-height: 1.35;
}
.dsh-timeline .timeline-task-title > small {
  margin-top: 3px;
  font-size: 11px;
  gap: 5px;
}
.dsh-timeline .timeline-task-title small > [data-tone] {
  font-size: 10px;
  line-height: 15px;
  padding: 0 5px;
  border-radius: 4px;
  opacity: 0.92;
}
.dsh-timeline .timeline-priority-badge {
  font-size: 10px;
}
.dsh-timeline .timeline-percent {
  font-size: 11px;
  min-width: 5.6ch;
}

/* Detail view polish to match */
.dsh-timeline .timeline-task-metrics div {
  padding: 9px 10px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 45%, transparent);
}
.dsh-timeline .timeline-task-metrics dd {
  font-size: 1.05em;
}
.dsh-timeline :is(.timeline-discussion-history,.timeline-task-history) {
  margin-top: 14px;
  padding-top: 8px;
}
.dsh-timeline [data-tone] {
  border-radius: 4px;
}

/* Remove per-row numeric percentages and turn row progress bars into rings */
.dsh-timeline .timeline-task > .timeline-percent {
  display: none !important;
}
.dsh-timeline .timeline-task > .timeline-progress,
.dsh-timeline .timeline-task > .timeline-progress[data-segmented] {
  width: 18px !important;
  height: 18px !important;
  min-width: 18px !important;
  min-height: 18px !important;
  max-width: 18px !important;
  max-height: 18px !important;
  flex: 0 0 18px !important;
  aspect-ratio: 1 / 1;
  margin-inline-start: auto;
  display: block;
  border: 0;
  border-radius: 0;
  gap: 0;
  background: none;
  overflow: visible;
}
.dsh-timeline .timeline-task > .timeline-progress > span {
  display: none !important;
}
.dsh-timeline .timeline-task > .timeline-progress .dsh-tl-ring-svg {
  display: block !important;
}
@keyframes dshTlRingSpin {
  to { transform: rotate(360deg); }
}
.dsh-timeline .timeline-task > .timeline-progress .dsh-tl-ring-svg[data-spin='true'] {
  animation: dshTlRingSpin 1.05s linear infinite;
  transform-origin: 50% 50%;
}
@media (prefers-reduced-motion: reduce) {
  .dsh-timeline .timeline-task > .timeline-progress .dsh-tl-ring-svg[data-spin='true'] {
    animation-duration: 2.8s;
  }
}
.dsh-timeline .timeline-task[data-status='active'] > .timeline-progress {
  --ring-color: var(--dsh-tl-active);
}
.dsh-timeline .timeline-task[data-status='done'] > .timeline-progress {
  --ring-color: var(--dsh-tl-done);
}
.dsh-timeline .timeline-task[data-status='blocked'] > .timeline-progress {
  --ring-color: var(--dsw-alias-state-warn-primary);
}
.dsh-timeline .timeline-task[data-status='paused'] > .timeline-progress {
  --ring-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 60%, var(--dsw-alias-label-secondary));
}

/* Match the overview playback (pause/resume) pill to the status capsule size */
.dsh-timeline .timeline-overview .timeline-playback-anchor {
  align-items: center;
  height: 20px;
}
.dsh-timeline .timeline-overview .dsh-timeline .timeline-playback,
.dsh-timeline .timeline-overview .timeline-playback {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto !important;
  min-width: 30px !important;
  height: 20px !important;
  min-height: 20px !important;
  padding: 0 7px !important;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 32%, transparent) !important;
  border-radius: 999px !important;
  line-height: 1 !important;
  font-size: 11px;
  font-weight: 500;
  color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 80%, var(--dsw-alias-label-secondary)) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent) !important;
}
.dsh-timeline .timeline-overview .timeline-playback svg {
  width: 11px !important;
  height: 11px !important;
}
.dsh-timeline .timeline-overview .timeline-playback[data-action='done'] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, transparent) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent) !important;
  color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 70%, var(--dsw-alias-label-secondary)) !important;
}
.dsh-timeline .timeline-overview .timeline-playback[data-action='resume'] {
  border-color: color-mix(in srgb, var(--dsh-tl-active) 45%, transparent) !important;
  background: color-mix(in srgb, var(--dsh-tl-active) 12%, transparent) !important;
  color: var(--dsh-tl-done) !important;
}

/* Soft flowing sheen ONLY inside the active segment (done segments stay static) */
@keyframes dshTlFlowSheen {
  0% { transform: translateX(-100%); }
  60%, 100% { transform: translateX(100%); }
}
section.timeline-dock .timeline-progress[data-segmented] > .timeline-progress-highlight,
.dsh-timeline .timeline-progress[data-segmented] > .timeline-progress-highlight {
  display: none !important;
}
section.timeline-dock .timeline-progress[data-segmented] > [data-part="active"],
.dsh-timeline .timeline-progress[data-segmented] > [data-part="active"] {
  position: relative;
  overflow: hidden;
  border-radius: 999px;
}
section.timeline-dock .timeline-progress[data-segmented][data-status="active"] > [data-part="active"]::after,
.dsh-timeline .timeline-progress[data-segmented][data-status="active"] > [data-part="active"]::after,
section.timeline-dock .timeline-progress:not([data-segmented])[data-status="active"] > span::after,
.dsh-timeline .timeline-progress:not([data-segmented])[data-status="active"] > span::after {
  content: '';
  position: absolute;
  inset: 0;
  display: block !important;
  border-radius: inherit;
  background: linear-gradient(100deg,
    transparent 15%,
    color-mix(in srgb, #ffffff 48%, transparent) 50%,
    transparent 85%);
  transform: translateX(-100%);
  animation: dshTlFlowSheen 1.6s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  section.timeline-dock .timeline-progress[data-segmented][data-status="active"] > [data-part="active"]::after,
  .dsh-timeline .timeline-progress[data-segmented][data-status="active"] > [data-part="active"]::after,
  section.timeline-dock .timeline-progress[data-status="active"] > span::after,
  .dsh-timeline .timeline-progress[data-status="active"] > span::after {
    animation: none !important;
  }
}
`


    function loadState(sessionId) {
      let st = states.get(sessionId)
      if (st) return st
      st = { seen: new Set(), baseline: null, queueIds: new Set(), queueInitialized: false }
      try {
        const raw = sessionStorage.getItem(STORAGE_PREFIX + sessionId)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed.seen)) st.seen = new Set(parsed.seen)
          if (typeof parsed.baseline === 'string' || parsed.baseline === null) st.baseline = parsed.baseline
        }
      } catch {}
      states.set(sessionId, st)
      return st
    }

    function saveState(sessionId, st) {
      try {
        sessionStorage.setItem(STORAGE_PREFIX + sessionId, JSON.stringify({
          seen: Array.from(st.seen).slice(-30),
          baseline: st.baseline,
        }))
      } catch {}
    }

    function fingerprint(view, tree) {
      const activeId = view && view.activeTreeId ? String(view.activeTreeId) : ''
      if (!tree) return JSON.stringify({ activeId, tree: null })
      return JSON.stringify({
        activeId,
        id: tree.id,
        title: tree.title,
        createdAt: tree.createdAt,
        lastTaskUpdate: tree.lastTaskUpdate ?? null,
        tasks: (tree.tasks || []).map(t => [t.id, t.title, t.status, t.parent ?? null]),
      })
    }

    function findDockElement(anchor) {
      let node = anchor ? anchor.parentElement : null
      while (node && node !== document.body) {
        const direct = node.querySelector('section.timeline-dock')
        if (direct) return direct
        node = node.parentElement
      }
      const all = document.querySelectorAll('section.timeline-dock')
      return all.length === 1 ? all[0] : null
    }

    function applyVisibility(anchor, hidden) {
      const dock = findDockElement(anchor)
      if (!dock) return
      if (hidden) dock.style.setProperty('display', 'none', 'important')
      else dock.style.removeProperty('display')
    }

    function DockGuard(props) {
      const sessionId = String(props.sessionId)
      const view = props.useProjection('timeline')
      const inbox = props.useProjection('inbox')
      const running = props.useSession(value => value.running)
      const pending = props.useSession(value => value.pendingSubmissions)
      const anchorRef = useRef(null)

      const tree = view && Array.isArray(view.trees)
        ? view.trees.find(item => item.id === view.activeTreeId)
        : undefined
      const currentSig = fingerprint(view, tree)
      const st = loadState(sessionId)

      // 1. Immediate new turns: placement === 'transcript' (or legacy entries when not running).
      //    Queued ('queued') and steering ('steering') submissions never hide on submit.
      let dirty = false
      for (const item of pending || []) {
        const id = item && (item.requestId || item.id || item.time)
        if (id == null || st.seen.has(id)) continue
        st.seen.add(id)
        const placement = item.placement
        if (placement === 'queued' || placement === 'steering') continue
        st.baseline = currentSig
        dirty = true
      }

      // 2. Queued messages start their new turn only when claimed out of inbox['next-turn'].
      const queueRows = inbox && Array.isArray(inbox['next-turn']) ? inbox['next-turn'] : []
      const currQueueIds = new Set()
      for (const row of queueRows) {
        if (row && row.id != null) currQueueIds.add(String(row.id))
      }
      if (!st.queueInitialized) {
        st.queueIds = currQueueIds
        st.queueInitialized = true
      } else {
        let claimed = 0
        for (const qid of st.queueIds) {
          if (!currQueueIds.has(qid)) claimed++
        }
        if (claimed > 0 && running) {
          st.baseline = currentSig
          dirty = true
        }
        st.queueIds = currQueueIds
      }
      if (dirty) saveState(sessionId, st)

      const hidden = tree !== undefined && st.baseline !== null && st.baseline === currentSig

      useEffect(() => {
        const applyNow = () => applyVisibility(anchorRef.current, hidden)
        applyNow()
        const raf = requestAnimationFrame(applyNow)
        const observer = new MutationObserver(applyNow)
        const container = anchorRef.current ? anchorRef.current.parentElement : document.body
        if (container) observer.observe(container.parentElement || container, { childList: true, subtree: true })
        return () => {
          cancelAnimationFrame(raf)
          observer.disconnect()
          applyVisibility(anchorRef.current, false)
        }
      })

      return h('span', { ref: anchorRef, style: { display: 'none' }, 'aria-hidden': 'true' })
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-minimal-timeline-bar', '')
          style.textContent = BAR_STYLE + SIDEBAR_STYLE
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'hide-timeline-dock: minimal bar style')
        // Render exact SVG circle rings (2 circles, exact geometry — no CSS mask distortion).
        ctx.effect(() => {
          const NS = 'http://www.w3.org/2000/svg'
          const R = 6.6
          const CIRCUMFERENCE = 2 * Math.PI * R
          const TAIL_RATIO = 0.72
          const TAIL_LEN = CIRCUMFERENCE * TAIL_RATIO
          const HEAD_ANGLE = TAIL_RATIO * 2 * Math.PI
          const GRAD_X2 = 9 + R * Math.cos(HEAD_ANGLE)
          const GRAD_Y2 = 9 + R * Math.sin(HEAD_ANGLE)
          const created = new Set()
          let uidSeq = 0

          const syncRing = (el) => {
            const value = Number(el.getAttribute('aria-valuenow'))
            const pct = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0
            let svg = el.querySelector(':scope > svg.dsh-tl-ring-svg')
            if (svg && !svg.querySelector('linearGradient')) {
              svg.remove()
              created.delete(svg)
              svg = null
            }
            if (!svg) {
              svg = document.createElementNS(NS, 'svg')
              svg.setAttribute('class', 'dsh-tl-ring-svg')
              svg.setAttribute('viewBox', '0 0 18 18')
              svg.setAttribute('width', '18')
              svg.setAttribute('height', '18')
              svg.setAttribute('aria-hidden', 'true')
              svg.style.cssText = 'display:block;width:18px;height:18px;pointer-events:none'
              const track = document.createElementNS(NS, 'circle')
              track.setAttribute('class', 'dsh-tl-ring-track')
              track.setAttribute('cx', '9')
              track.setAttribute('cy', '9')
              track.setAttribute('r', String(R))
              track.setAttribute('fill', 'none')
              track.setAttribute('stroke', 'var(--dsw-alias-label-secondary)')
              track.setAttribute('stroke-opacity', '0.2')
              track.setAttribute('stroke-width', '2.4')
              const arc = document.createElementNS(NS, 'circle')
              arc.setAttribute('class', 'dsh-tl-ring-arc')
              arc.setAttribute('cx', '9')
              arc.setAttribute('cy', '9')
              arc.setAttribute('r', String(R))
              arc.setAttribute('fill', 'none')
              arc.setAttribute('stroke-width', '2.4')
              arc.setAttribute('stroke-linecap', 'round')
              arc.setAttribute('stroke-dasharray', String(CIRCUMFERENCE))
              arc.setAttribute('transform', 'rotate(-90 9 9)')
              const defs = document.createElementNS(NS, 'defs')
              const grad = document.createElementNS(NS, 'linearGradient')
              const gradId = 'dsh-tl-comet-grad-' + (++uidSeq)
              grad.setAttribute('id', gradId)
              grad.setAttribute('gradientUnits', 'userSpaceOnUse')
              grad.setAttribute('x1', String(9 + R))
              grad.setAttribute('y1', '9')
              grad.setAttribute('x2', GRAD_X2.toFixed(3))
              grad.setAttribute('y2', GRAD_Y2.toFixed(3))
              const stops = [
                ['0%', '0'],
                ['40%', '0.22'],
                ['80%', '0.72'],
                ['100%', '1'],
              ]
              for (const [offset, op] of stops) {
                const st = document.createElementNS(NS, 'stop')
                st.setAttribute('offset', offset)
                st.setAttribute('stop-color', 'var(--dsh-tl-active, #4ade80)')
                st.setAttribute('stop-opacity', op)
                grad.appendChild(st)
              }
              defs.appendChild(grad)
              svg.appendChild(defs)
              svg.appendChild(track)
              svg.appendChild(arc)
              el.appendChild(svg)
              created.add(svg)
            }
            const arc = svg.querySelector('.dsh-tl-ring-arc')
            const color = getComputedStyle(el).getPropertyValue('--ring-color').trim() || 'currentColor'
            arc.setAttribute('stroke', color)
            if (el.getAttribute('data-status') === 'active') {
              const grad = svg.querySelector('linearGradient')
              svg.setAttribute('data-spin', 'true')
              arc.setAttribute('stroke', grad ? 'url(#' + grad.getAttribute('id') + ')' : color)
              arc.setAttribute('stroke-width', '2.5')
              arc.setAttribute('stroke-dasharray', TAIL_LEN.toFixed(2) + ' ' + CIRCUMFERENCE.toFixed(2))
              arc.setAttribute('stroke-dashoffset', '0')
            } else {
              svg.removeAttribute('data-spin')
              arc.setAttribute('stroke', color)
              arc.setAttribute('stroke-width', '2.4')
              arc.setAttribute('stroke-dasharray', String(CIRCUMFERENCE))
              arc.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - pct / 100)))
            }
          }
          const syncAll = (root) => {
            if (!root || root.nodeType !== 1) return
            if (root.matches('.dsh-timeline .timeline-task > .timeline-progress')) syncRing(root)
            root.querySelectorAll('.dsh-timeline .timeline-task > .timeline-progress').forEach(syncRing)
          }
          syncAll(document.body)
          const observer = new MutationObserver((records) => {
            for (const rec of records) {
              if (rec.type === 'attributes') {
                syncAll(rec.target)
                syncAll(rec.target.parentElement)
              } else {
                rec.addedNodes.forEach(syncAll)
              }
            }
          })
          observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['aria-valuenow', 'data-status'],
          })
          return () => {
            observer.disconnect()
            created.forEach(svg => svg.remove())
          }
        }, 'hide-timeline-dock: progress rings')
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'hide-timeline-dock-guard',
          order: 21,
        }, DockGuard))
      },
    }
  },
})
