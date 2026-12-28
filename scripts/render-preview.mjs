#!/usr/bin/env node
/**
 * Render docs/preview.gif by running the plugin's real CSS and SVG ring builder
 * inside headless Chrome and stepping Web Animations deterministically.
 * Usage: node scripts/render-preview.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientSrc = fs.readFileSync(path.join(root, 'client.js'), 'utf8')

function extractConst(name) {
  const marker = `const ${name} = \``
  const start = clientSrc.indexOf(marker)
  if (start < 0) throw new Error(`Missing ${name}`)
  const bodyStart = start + marker.length
  const end = clientSrc.indexOf('\n`', bodyStart)
  return clientSrc.slice(bodyStart, end)
}

const BAR_STYLE = extractConst('BAR_STYLE')
const SIDEBAR_STYLE = extractConst('SIDEBAR_STYLE')

const html = `<!doctype html>
<html data-platform="darwin" lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
:root {
  --dsw-alias-bg-base: #ffffff;
  --dsw-alias-bg-layer-1: #f4f5f7;
  --dsw-alias-label-primary: #1f2329;
  --dsw-alias-label-secondary: #6b7280;
  --dsw-alias-label-tertiary: #9ca3af;
  --dsw-alias-border-l1: rgba(31, 35, 41, 0.09);
  --dsw-alias-border-l3: rgba(31, 35, 41, 0.07);
  --dsw-alias-link: #3b6cff;
  --dsw-alias-state-business-primary: #3b6cff;
  --dsw-alias-state-success-primary: #22a06b;
  --dsw-alias-state-warn-primary: #d97706;
  --dsw-radius-md: 8px;
  --dsw-composer-side-clearance: 16px;
  --dsw-composer-dock-inset: 4px;
  --dsh-composer-side-clearance: 16px;
  --dsh-composer-dock-inset: 4px;
  --dsh-composer-card-max-width: 620px;
}
* { box-sizing: border-box; }
html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #f5f6f8; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif; color: var(--dsw-alias-label-primary); }
.stage { display: grid; grid-template-columns: 1fr 396px; width: 900px; height: 680px; }
.chat-pane { position: relative; background: var(--dsw-alias-bg-base); border-right: 0.5px solid var(--dsw-alias-border-l1); display: flex; flex-direction: column; }
.chat-topbar { height: 48px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); display: flex; align-items: center; padding: 0 20px; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.chat-body { flex: 1; padding: 22px 28px; display: flex; flex-direction: column; gap: 16px; }
.user-bubble { align-self: flex-end; background: #eef3ff; color: #243b7a; padding: 9px 14px; border-radius: 12px; font-size: 12.5px; line-height: 1.5; max-width: 82%; }
.assistant-text { font-size: 12.5px; line-height: 1.7; color: #3f4652; max-width: 92%; }
.assistant-text p { margin: 0 0 8px; }
.fake-tool { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); padding: 4px 0; }
.fake-tool i { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); font-style: normal; }
.composer-zone { padding: 0 12px 16px; background: linear-gradient(to top, #fff 75%, rgba(255,255,255,0)); }
.composer-box { margin: 0 auto; max-width: 400px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; padding: 11px 14px 8px; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
.composer-placeholder { font-size: 12px; color: #9ca3af; margin-bottom: 12px; }
.composer-footer { display: flex; justify-content: space-between; font-size: 10.5px; color: #9ca3af; }

/* Native Timeline structural layout (subset from timeline.css) */
.timeline-dock { box-sizing: border-box; width: 100%; max-width: 420px; margin: 0 auto 6px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; }
.timeline-dock-bar { display: flex; align-items: center; gap: 10px; margin: 0 auto; border-radius: var(--dsw-radius-md); box-shadow: 0 0 0 0.5px var(--dsw-alias-border-l1), 0 2px 8px rgba(0,0,0,0.03); background: #fff; }
.timeline-dock-title { flex: 0 1 auto; min-width: 0; max-width: 32%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.timeline-dock-action { flex: none; width: 26px; height: 26px; padding: 0; }
.timeline-dock-label { display: none; }
.tag { display: inline-flex; align-items: center; border-radius: 999px; padding: 1px 8px; font-size: 11px; line-height: 17px; font-weight: 500; white-space: nowrap; }
.tag[data-tone='info'] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent); color: var(--dsw-alias-state-business-primary); }
.tag[data-tone='neutral'] { background: rgba(107,114,128,0.1); color: var(--dsw-alias-label-secondary); }
.timeline-progress { position: relative; display: flex; min-width: 0; background: rgba(107,114,128,0.13); overflow: hidden; }
.timeline-progress > span { display: block; height: 100%; transition: width 200ms linear; }
.timeline-progress[data-segmented] { isolation: isolate; }
.timeline-progress-highlight { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: 999px; overflow: hidden; pointer-events: none; }
button { font-family: inherit; cursor: pointer; }
select { font-family: inherit; outline: none; }

.timeline-panel-header, .timeline-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.timeline-panel-header strong, .timeline-panel-header small { display: block; }
.timeline-tabs { display: flex; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.timeline-tabs > button { display: flex; align-items: center; position: relative; border: 0; background: none; color: var(--dsw-alias-label-secondary); font-weight: 500; }
.timeline-tabs > button[aria-selected=true] { color: var(--dsw-alias-link); }
.timeline-tabs > button[aria-selected=true]:after { content: ''; position: absolute; height: 2px; inset-inline: 0; bottom: -1px; background: currentColor; border-radius: 2px; }
.timeline-overview-title { display: flex; justify-content: space-between; align-items: start; }
.timeline-tree-navigation { display: grid; grid-template-columns: 30px minmax(0,1fr) 30px; align-items: center; position: relative; }
.timeline-tree-navigation[data-single] { grid-template-columns: minmax(0,1fr) auto; }
.timeline-tree-label { min-width: 0; text-align: center; }
.timeline-tree-picker { display: flex; align-items: center; justify-content: center; min-width: 0; }
.timeline-tree-picker select { appearance: none; border: 0; background: none; text-align: center; font-weight: 500; }
.timeline-tree-actions { justify-self: end; }
.timeline-tasks, .timeline-tasks ul { list-style: none; padding: 0; margin: 0; }
.timeline-task { display: flex; align-items: center; }
.timeline-leaf { flex: none; display: flex; align-items: center; justify-content: center; border: 0; background: none; padding: 0; color: var(--dsw-alias-label-secondary); }
.timeline-leaf { color: var(--timeline-status, var(--dsw-alias-label-secondary)); }
.timeline-task[data-status=done] { --timeline-status: var(--dsw-alias-state-success-primary); }
.timeline-task[data-status=active] { --timeline-status: var(--dsw-alias-link); }
.timeline-task-title { min-width: 0; flex: 1; text-align: start; border: 0; background: none; }
.timeline-task-title > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.timeline-task-title > small { display: flex; align-items: center; color: var(--dsw-alias-label-secondary); }
.timeline-task-note { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.timeline-task .timeline-progress { flex: none; }
.timeline-percent { font-variant-numeric: tabular-nums; flex: none; text-align: end; color: var(--dsw-alias-label-secondary); }


* { transition: none !important; }
.timeline-dock .timeline-progress { flex: 1 1 auto; min-width: 24px; }
.timeline-status-dot { border-radius: 50%; display: inline-block; }
.timeline-task .timeline-progress { position: relative; }

${BAR_STYLE}
${SIDEBAR_STYLE}
.sidebar-wrap { background: var(--dsw-alias-bg-base); overflow: hidden; }
.dsh-timeline { height: 100%; overflow: hidden; }
.timeline-overview .tag[data-tone='info'], .timeline-task-title .tag[data-tone='info'] {
  background: color-mix(in srgb, var(--dsw-alias-link) 9%, transparent);
  color: color-mix(in srgb, var(--dsw-alias-link) 78%, var(--dsw-alias-label-secondary));
}
</style>
</head>
<body>
<div class="stage">
  <div class="chat-pane">
    <div class="chat-topbar">重构订单模块并补充单元测试</div>
    <div class="chat-body">
      <div class="user-bubble">帮我把订单模块拆成查询、写入和结算三个子模块，补好测试再提交 PR。</div>
      <div class="assistant-text">
        <p>我先按子模块梳理现有依赖，拆出清晰的边界后逐步迁移代码并补测试。</p>
        <div class="fake-tool"><i></i> 已编辑 4 个文件 · 运行 12 个测试用例</div>
        <div class="fake-tool"><i></i> 测试通过 · 正在准备提交 PR</div>
      </div>
    </div>
    <div class="composer-zone">
      <section class="timeline-dock" aria-label="任务">
        <div class="timeline-dock-bar" data-status="active">
          <span class="timeline-dock-title">重构订单模块</span>
          <div class="timeline-progress" id="dockProgress" data-segmented="true" data-status="active" role="progressbar" aria-valuenow="30">
            <span data-part="done" style="width:28%"></span>
            <span data-part="active" style="width:5%"></span>
            <span data-part="pending" style="width:67%"></span>
            <span class="timeline-progress-highlight" data-flow="true"></span>
          </div>
          <span class="timeline-dock-percent" id="dockPercent">30.00%</span>
          <button class="timeline-dock-action timeline-dock-toggle" style="border:0;background:transparent;display:flex;align-items:center;justify-content:center;color:#6b7280">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
          </button>
        </div>
      </section>
      <div class="composer-box">
        <div class="composer-placeholder">输入消息，继续对话…</div>
        <div class="composer-footer"><span>DeepSeek V4 Flash</span><span>⏎ 发送</span></div>
      </div>
    </div>
  </div>

  <div class="sidebar-wrap">
    <div class="dsh-timeline" id="panel">
      <header class="timeline-panel-header">
        <span><strong>Timeline</strong><small>跟踪当前目标的子任务、执行进度与区间报告</small></span>
      </header>
      <div class="timeline-tabs" role="tablist">
        <button data-tab="tasks" role="tab" type="button" aria-selected="true">任务</button>
        <button data-tab="timeline" role="tab" type="button" aria-selected="false">报告<span class="timeline-tab-count">2</span></button>
      </div>
      <section class="timeline-task-tree">
        <nav class="timeline-tree-navigation" data-single="true">
          <div class="timeline-tree-label">
            <div class="timeline-tree-picker">
              <select aria-label="任务树"><option>重构订单模块</option></select>
            </div>
          </div>
          <div class="timeline-tree-actions">
            <button class="timeline-icon-button" aria-label="操作">⋯</button>
          </div>
        </nav>
        <div class="timeline-overview" id="overview" data-status="active">
          <div class="timeline-overview-title">
            <strong>进度</strong>
            <span class="tag" id="overviewTag" data-tone="info">进行中</span>
          </div>
          <div class="timeline-plan-controls">
            <div class="timeline-overall" role="group">
              <span class="timeline-playback-anchor" id="playbackAnchor">
                <button class="timeline-playback" id="playbackBtn" data-action="pause" aria-label="暂停">
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
                </button>
              </span>
              <div class="timeline-progress" id="overallProgress" data-segmented="true" data-status="active" role="progressbar" aria-valuenow="28">
                <span data-part="done" style="width:28%"></span>
                <span data-part="active" style="width:0%"></span>
                <span data-part="pending" style="width:72%"></span>
                <span class="timeline-progress-highlight" data-flow="true"></span>
              </div>
              <strong id="overallPercent">28.57<span>%</span></strong>
            </div>
          </div>
          <div class="timeline-task-stats">
            <span id="doneCount">1/3 项任务已完成</span>
            <span id="elapsedText">已用时间: 3m</span>
          </div>
        </div>
        <ul class="timeline-tasks" id="taskList"></ul>
      </section>
    </div>
  </div>
</div>

<script>
const NS = 'http://www.w3.org/2000/svg'
const R = 6.6
const CIRCUMFERENCE = 2 * Math.PI * R
const TAIL_RATIO = 0.72
const TAIL_LEN = CIRCUMFERENCE * TAIL_RATIO
const HEAD_ANGLE = TAIL_RATIO * 2 * Math.PI
const GRAD_X2 = 9 + R * Math.cos(HEAD_ANGLE)
const GRAD_Y2 = 9 + R * Math.sin(HEAD_ANGLE)
let uidSeq = 0

const TASKS = [
  { id: 't1', title: '拆分订单查询与领域类型定义', note: '已合并到主分支，类型检查通过', weight: 2 },
  { id: 't2', title: '迁移订单写入与库存预占逻辑', note: '处理事务边界与并发扣减冲突', weight: 3 },
  { id: 't3', title: '补充结算单测并提交 PR', note: '覆盖退款、部分结算与超时回滚', weight: 2 },
]

function el(tag, cls, text) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}

function makeProgress(status) {
  const bar = el('div', 'timeline-progress')
  bar.setAttribute('data-segmented', 'true')
  bar.setAttribute('data-status', status)
  bar.setAttribute('role', 'progressbar')
  bar.setAttribute('aria-valuenow', '0')
  for (const part of ['done', 'active', 'pending']) {
    const s = el('span')
    s.setAttribute('data-part', part)
    s.style.width = part === 'pending' ? '100%' : '0%'
    bar.appendChild(s)
  }
  const hl = el('span', 'timeline-progress-highlight')
  hl.setAttribute('data-flow', 'true')
  bar.appendChild(hl)
  return bar
}

function buildRows() {
  const ul = document.getElementById('taskList')
  TASKS.forEach((t, idx) => {
    const li = document.createElement('li')
    const row = el('div', 'timeline-task')
    row.dataset.taskIdx = String(idx)
    row.dataset.status = idx === 0 ? 'done' : idx === 1 ? 'active' : 'pending'

    const leaf = el('span', 'timeline-leaf')
    leaf.setAttribute('data-status', row.dataset.status)
    leaf.setAttribute('aria-hidden', 'true')
    const dot = el('span', 'timeline-status-dot')
    leaf.appendChild(dot)
    row.appendChild(leaf)

    const titleBtn = el('button', 'timeline-task-title')
    titleBtn.appendChild(el('span', '', t.title))
    const small = el('small')
    const tag = el('span', 'tag', '待处理')
    tag.setAttribute('data-tone', 'neutral')
    small.appendChild(tag)
    small.appendChild(el('span', 'timeline-task-note', t.note))
    titleBtn.appendChild(small)
    row.appendChild(titleBtn)

    row.appendChild(makeProgress(row.dataset.status))
    row.appendChild(el('span', 'timeline-percent', '0%'))
    li.appendChild(row)
    ul.appendChild(li)
  })
}
buildRows()

const leafCheckSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--dsw-alias-state-success-primary)"><path d="M20 6 9 17l-5-5"/></svg>'

function setProgressBar(bar, pct, activeSharePct, doneSharePct) {
  bar.setAttribute('aria-valuenow', String(Math.round(pct * 100)))
  const doneEl = bar.querySelector('[data-part="done"]')
  const activeEl = bar.querySelector('[data-part="active"]')
  const pendingEl = bar.querySelector('[data-part="pending"]')
  doneEl.style.width = doneSharePct.toFixed(2) + '%'
  activeEl.style.width = activeSharePct.toFixed(2) + '%'
  pendingEl.style.width = Math.max(0, 100 - doneSharePct - activeSharePct).toFixed(2) + '%'
  const hl = bar.querySelector('.timeline-progress-highlight')
  if (hl) hl.style.width = (doneSharePct + activeSharePct).toFixed(2) + '%'
}

function syncRing(elm, status, pct) {
  let svg = elm.querySelector(':scope > svg.dsh-tl-ring-svg')
  if (!svg) {
    svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('class', 'dsh-tl-ring-svg')
    svg.setAttribute('viewBox', '0 0 18 18')
    svg.setAttribute('width', '18')
    svg.setAttribute('height', '18')
    svg.style.cssText = 'display:block;width:18px;height:18px;pointer-events:none'
    const track = document.createElementNS(NS, 'circle')
    track.setAttribute('class', 'dsh-tl-ring-track')
    track.setAttribute('cx', '9'); track.setAttribute('cy', '9'); track.setAttribute('r', String(R))
    track.setAttribute('fill', 'none'); track.setAttribute('stroke', 'var(--dsw-alias-label-secondary)')
    track.setAttribute('stroke-opacity', '0.2'); track.setAttribute('stroke-width', '2.4')
    const arc = document.createElementNS(NS, 'circle')
    arc.setAttribute('class', 'dsh-tl-ring-arc')
    arc.setAttribute('cx', '9'); arc.setAttribute('cy', '9'); arc.setAttribute('r', String(R))
    arc.setAttribute('fill', 'none'); arc.setAttribute('stroke-width', '2.4')
    arc.setAttribute('stroke-linecap', 'round'); arc.setAttribute('stroke-dasharray', String(CIRCUMFERENCE))
    arc.setAttribute('transform', 'rotate(-90 9 9)')
    const defs = document.createElementNS(NS, 'defs')
    const grad = document.createElementNS(NS, 'linearGradient')
    const gradId = 'dsh-tl-comet-grad-' + (++uidSeq)
    grad.setAttribute('id', gradId)
    grad.setAttribute('gradientUnits', 'userSpaceOnUse')
    grad.setAttribute('x1', String(9 + R)); grad.setAttribute('y1', '9')
    grad.setAttribute('x2', GRAD_X2.toFixed(3)); grad.setAttribute('y2', GRAD_Y2.toFixed(3))
    for (const [offset, op] of [['0%', '0'], ['40%', '0.22'], ['80%', '0.72'], ['100%', '1']]) {
      const st = document.createElementNS(NS, 'stop')
      st.setAttribute('offset', offset)
      st.setAttribute('stop-color', 'var(--dsw-alias-link, #3b6cff)')
      st.setAttribute('stop-opacity', op)
      grad.appendChild(st)
    }
    defs.appendChild(grad)
    svg.appendChild(defs); svg.appendChild(track); svg.appendChild(arc)
    elm.appendChild(svg)
  }
  const arc = svg.querySelector('.dsh-tl-ring-arc')
  const color = getComputedStyle(elm).getPropertyValue('--ring-color').trim() || 'currentColor'
  if (status === 'active') {
    const grad = svg.querySelector('linearGradient')
    svg.setAttribute('data-spin', 'true')
    arc.setAttribute('stroke', 'url(#' + grad.getAttribute('id') + ')')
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

function clamp01(v) { return Math.max(0, Math.min(1, v)) }
function ease(t) { return t * t * (3 - 2 * t) }

window.stepFrame = (tMs) => {
  const t = tMs / 1000
  // Storyboard: T1 done, T2 active 0.2s..3.0s -> done; T3 active 3.2s..6.0s -> all done hold to 7.5s
  const p1 = 1
  const p2 = ease(clamp01((t - 0.2) / 2.8))
  const p3 = ease(clamp01((t - 3.2) / 2.8))
  const statuses = ['done', p2 < 1 ? 'active' : 'done', p3 > 0 ? (p3 < 1 ? 'active' : 'done') : 'pending']
  const progs = [p1, p2, p3]
  const toneMap = { done: ['success', '已完成'], active: ['info', '进行中'], pending: ['neutral', '待处理'] }

  const rows = document.querySelectorAll('#taskList .timeline-task')
  rows.forEach((row, i) => {
    const st = statuses[i]
    row.setAttribute('data-status', st)
    const leaf = row.querySelector('.timeline-leaf')
    leaf.setAttribute('data-status', st)
    if (st === 'done') leaf.innerHTML = leafCheckSvg
    else leaf.innerHTML = '<span class="timeline-status-dot"></span>'

    const tag = row.querySelector('[data-tone]')
    tag.setAttribute('data-tone', toneMap[st][0])
    tag.textContent = toneMap[st][1]

    const bar = row.querySelector('.timeline-progress')
    bar.setAttribute('data-status', st)
    bar.setAttribute('aria-valuenow', String(Math.round(progs[i] * 100)))
    // Row progress bar is replaced visually by ring; bar children hidden anyway
    const activeFraction = st === 'active' ? progs[i] : 0
    const doneFraction = st === 'done' ? 1 : 0
    setProgressBar(bar, progs[i], activeFraction, doneFraction)
    syncRing(bar, st, progs[i] * 100)
  })

  const totalW = 7
  const doneW = 2 + 3 * (p2 >= 1 ? 1 : 0) + 2 * (p3 >= 1 ? 1 : 0)
  const workW = 2 + 3 * p2 + 2 * p3
  const overallDonePct = (doneW / totalW) * 100
  const overallActivePct = Math.max(0, ((workW - doneW) / totalW) * 100)
  const overallProgressPct = (workW / totalW) * 100
  const overallActive = p2 < 1 || (t >= 3.2 && p3 < 1)
  const overallStatus = overallActive ? 'active' : 'done'

  const ov = document.getElementById('overview')
  ov.setAttribute('data-status', overallStatus)
  const ovTag = document.getElementById('overviewTag')
  ovTag.setAttribute('data-tone', toneMap[overallStatus][0])
  ovTag.textContent = toneMap[overallStatus][1]
  document.getElementById('overallPercent').innerHTML = (Math.floor(overallProgressPct * 100) / 100).toFixed(2) + '<span>%</span>'
  document.getElementById('doneCount').textContent = (p3 >= 1 ? 3 : p2 >= 1 ? 2 : 1) + '/3 项任务已完成'
  const mins = Math.floor(3 + t * 0.65)
  const secs = Math.floor((3 + t * 0.65 - mins) * 60)
  document.getElementById('elapsedText').textContent = overallActive
    ? '已用时间: ' + mins + 'm · 剩余: ≈' + Math.max(1, Math.round((7.5 - t) * 0.4)) + 'm'
    : '已用时间: ' + mins + 'm ' + String(secs).padStart(2, '0') + 's'
  const pbAnchor = document.getElementById('playbackAnchor')
  pbAnchor.style.display = overallActive ? 'flex' : 'none'
  document.getElementById('overviewTag').style.gridColumn = overallActive ? '3' : '2'

  const ovBar = document.getElementById('overallProgress')
  ovBar.setAttribute('data-status', overallStatus)
  ovBar.setAttribute('aria-valuenow', String(Math.round(overallProgressPct)))
  setProgressBar(ovBar, overallProgressPct, overallActivePct, overallDonePct)
  const ovHl = ovBar.querySelector('.timeline-progress-highlight')
  if (ovHl) ovHl.setAttribute('data-flow', overallActive ? 'true' : undefined), overallActive ? ovHl.setAttribute('data-flow', 'true') : ovHl.removeAttribute('data-flow')

  // Dock mirror
  const dock = document.getElementById('dockProgress')
  dock.setAttribute('data-status', overallStatus)
  setProgressBar(dock, overallProgressPct, overallActivePct, overallDonePct)
  const dockHl = dock.querySelector('.timeline-progress-highlight')
  if (overallActive) dockHl.setAttribute('data-flow', 'true'); else dockHl.removeAttribute('data-flow')
  document.getElementById('dockPercent').textContent = (Math.floor(overallProgressPct * 100) / 100).toFixed(2) + '%'

  // Deterministically drive every CSS animation to exact timestamp tMs
  for (const a of document.getAnimations()) {
    a.pause()
    a.currentTime = tMs
  }
}
</script>
</body>
</html>
`

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'timeline-preview-'))
const htmlPath = path.join(tmpDir, 'preview.html')
fs.writeFileSync(htmlPath, html)

const chromeBin = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const port = 9377
const chrome = (await import('node:child_process')).spawn(chromeBin, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  '--hide-scrollbars',
  `--user-data-dir=${path.join(tmpDir, 'profile')}`,
  `--remote-debugging-port=${port}`,
  'about:blank',
], { stdio: 'ignore' })

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function getWsUrl() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`)
      const list = await res.json()
      const page = list.find(t => t.type === 'page')
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl
    } catch {}
    await sleep(200)
  }
  throw new Error('Chrome CDP did not start')
}

let msgId = 0
const pending = new Map()
let ws

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
}

try {
  ws = new WebSocket(await getWsUrl())
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)))
      else p.resolve(msg.result)
    }
  }

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 680, deviceScaleFactor: 2, mobile: false })
  await send('Page.navigate', { url: `file://${htmlPath}` })
  await sleep(600)

  const FPS = 16
  const DURATION_S = 7.5
  const FRAMES = FPS * DURATION_S
  const framesDir = path.join(root, '..', '.tmp-timeline-preview', 'frames')
  fs.rmSync(framesDir, { recursive: true, force: true })
  fs.mkdirSync(framesDir, { recursive: true })

  for (let i = 0; i < FRAMES; i++) {
    const tMs = (i / FPS) * 1000
    await send('Runtime.evaluate', { expression: `window.stepFrame(${tMs.toFixed(2)})` })
    await sleep(35)
    await send('Runtime.evaluate', { expression: `for (const a of document.getAnimations()) a.currentTime = ${tMs.toFixed(2)}` })
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 900, height: 680, scale: 2 } })
    fs.writeFileSync(path.join(framesDir, `frame_${String(i).padStart(3, '0')}.png`), Buffer.from(shot.data, 'base64'))
    if (i % 20 === 0) console.log(`Rendered ${i}/${FRAMES}`)
  }

  const gifPath = path.join(root, 'docs', 'preview.gif')
  execFileSync('ffmpeg', [
    '-y',
    '-framerate', String(FPS),
    '-i', path.join(framesDir, 'frame_%03d.png'),
    '-vf', 'scale=1080:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=256:stats_mode=diff[p];[s1][p]paletteuse=dither=sierra2_4a',
    '-loop', '0',
    gifPath,
  ], { stdio: 'inherit' })
  console.log('GIF written to', gifPath)
} finally {
  try { ws?.close() } catch {}
  chrome.kill('SIGKILL')
  fs.rmSync(tmpDir, { recursive: true, force: true })
}
