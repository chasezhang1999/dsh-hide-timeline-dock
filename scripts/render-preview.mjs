#!/usr/bin/env node
/**
 * Render three separate preview GIFs by running the plugin's real CSS and SVG
 * ring builder inside headless Chrome and stepping Web Animations deterministically:
 *   - docs/preview-overview.gif  (Timeline 总览卡片)
 *   - docs/preview-sidebar.gif   (Timeline 侧边栏任务列表)
 *   - docs/preview-dock.gif      (聊天区 Timeline 横条)
 * Usage: node scripts/render-preview.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync, spawn } from 'node:child_process'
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
}
* { box-sizing: border-box; }
html, body { margin: 0; width: 1400px; height: 800px; overflow: hidden; background: #eef0f4; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif; color: var(--dsw-alias-label-primary); }

/* Three independent scenes placed side by side in a wide canvas */
.scene { position: absolute; top: 20px; background: #ffffff; overflow: hidden; }
#scene-overview { left: 20px; width: 480px; height: 170px; }
#scene-sidebar { left: 520px; width: 420px; height: 460px; }
#scene-dock { left: 960px; width: 420px; height: 180px; display: flex; flex-direction: column; justify-content: flex-end; padding-bottom: 16px; background: #ffffff; }

/* Native Timeline structural layout (subset from timeline.css) */
.tag { display: inline-flex; align-items: center; border-radius: 999px; padding: 1px 8px; font-size: 11px; line-height: 17px; font-weight: 500; white-space: nowrap; }
.tag[data-tone='info'] { background: color-mix(in srgb, var(--dsw-alias-link) 9%, transparent); color: color-mix(in srgb, var(--dsw-alias-link) 80%, var(--dsw-alias-label-secondary)); }
.tag[data-tone='neutral'] { background: rgba(107,114,128,0.1); color: var(--dsw-alias-label-secondary); }
.tag[data-tone='success'] { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent); color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 62%, var(--dsw-alias-label-secondary)); }

.timeline-progress { position: relative; display: flex; min-width: 0; background: rgba(107,114,128,0.13); overflow: hidden; }
.timeline-progress > span { display: block; height: 100%; }
.timeline-progress[data-segmented] { isolation: isolate; }
.timeline-progress-highlight { position: absolute; inset-block: 0; inset-inline-start: 0; border-radius: 999px; overflow: hidden; pointer-events: none; }
button { font-family: inherit; cursor: pointer; }
select { font-family: inherit; outline: none; }
.timeline-dock { box-sizing: border-box; width: calc(100% - 32px); max-width: 384px; margin: 0 auto; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; }
.timeline-dock-bar { display: flex; align-items: center; gap: 10px; margin: 0 auto; border-radius: var(--dsw-radius-md); box-shadow: 0 0 0 0.5px var(--dsw-alias-border-l1), 0 2px 8px rgba(0,0,0,0.04); background: #fff; cursor: pointer; }
.timeline-dock-title { flex: 0 1 auto; min-width: 0; max-width: 32%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.timeline-dock-action { flex: none; width: 26px; height: 26px; padding: 0; border: 0; background: transparent; display: flex; align-items: center; justify-content: center; color: #6b7280; }
.timeline-panel-header strong, .timeline-panel-header small { display: block; }
.timeline-tabs { display: flex; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.timeline-tabs > button { display: flex; align-items: center; position: relative; border: 0; background: none; color: var(--dsw-alias-label-secondary); font-weight: 500; }
.timeline-tabs > button[aria-selected=true] { color: var(--dsw-alias-link); }
.timeline-tabs > button[aria-selected=true]:after { content: ''; position: absolute; height: 2px; inset-inline: 0; bottom: -1px; background: currentColor; border-radius: 2px; }
.timeline-tree-navigation { display: grid; grid-template-columns: 30px minmax(0,1fr) 30px; align-items: center; position: relative; }
.timeline-tree-navigation[data-single] { grid-template-columns: minmax(0,1fr) auto; }
.timeline-tree-label { min-width: 0; text-align: center; }
.timeline-tree-picker { display: flex; align-items: center; justify-content: center; min-width: 0; }
.timeline-tree-picker select { appearance: none; border: 0; background: none; text-align: center; font-weight: 500; }
.timeline-tree-actions { justify-self: end; }
.timeline-tasks, .timeline-tasks ul { list-style: none; padding: 0; margin: 0; }
.timeline-task { display: flex; align-items: center; }
.timeline-leaf { flex: none; display: flex; align-items: center; justify-content: center; border: 0; background: none; padding: 0; color: var(--dsw-alias-label-secondary); }
.timeline-task[data-status=done] { --timeline-status: var(--dsw-alias-state-success-primary); }
.timeline-task[data-status=active] { --timeline-status: var(--dsw-alias-link); }
.timeline-leaf { color: var(--timeline-status); }
.timeline-task-title { min-width: 0; flex: 1; text-align: start; border: 0; background: none; }
.timeline-task-title > span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.timeline-task-title > small { display: flex; align-items: center; color: var(--dsw-alias-label-secondary); }
.timeline-task-note { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.timeline-task .timeline-progress { flex: none; }
.timeline-percent { font-variant-numeric: tabular-nums; flex: none; text-align: end; color: var(--dsw-alias-label-secondary); }

${BAR_STYLE}
${SIDEBAR_STYLE}

* { transition: none !important; }
.timeline-dock .timeline-progress { flex: 1 1 auto; min-width: 24px; }
.timeline-status-dot { border-radius: 50%; display: inline-block; }
.timeline-task .timeline-progress { position: relative; }
.overview-host { padding: 14px 16px; }
.dsh-timeline { height: auto; }
</style>
</head>
<body>

<!-- Scene 1: Overview card -->
<div class="scene" id="scene-overview">
  <div class="overview-host">
    <div class="dsh-timeline" style="padding:0">
      <div class="timeline-overview" id="ovCard" data-status="active">
        <div class="timeline-overview-title">
          <strong>进度</strong>
          <span class="tag" id="ovTag" data-tone="info">进行中</span>
        </div>
        <div class="timeline-plan-controls">
          <div class="timeline-overall" role="group">
            <span class="timeline-playback-anchor" id="ovPlayAnchor">
              <button class="timeline-playback" id="ovPlayBtn" data-action="pause" aria-label="暂停">
                <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
              </button>
            </span>
            <div class="timeline-progress" id="ovBar" data-segmented="true" data-status="active" role="progressbar" aria-valuenow="0">
              <span data-part="done" style="width:0%"></span>
              <span data-part="active" style="width:0%"></span>
              <span data-part="pending" style="width:100%"></span>
              <span class="timeline-progress-highlight"></span>
            </div>
            <strong id="ovPct">0.00<span>%</span></strong>
          </div>
        </div>
        <div class="timeline-task-stats">
          <span id="ovDoneText">1/4 项任务已完成</span>
          <span id="ovTimeText">已用时间: 1m</span>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Scene 2: Sidebar task tree -->
<div class="scene" id="scene-sidebar">
  <div class="dsh-timeline">
    <header class="timeline-panel-header">
      <span><strong>Timeline</strong></span>
    </header>
    <div class="timeline-tabs" role="tablist">
      <button data-tab="tasks" role="tab" type="button" aria-selected="true">任务</button>
    </div>
    <section class="timeline-task-tree">
      <nav class="timeline-tree-navigation" data-single="true">
        <div class="timeline-tree-label">
          <div class="timeline-tree-picker"><select><option>重构订单模块</option></select></div>
        </div>
        <div class="timeline-tree-actions"><button class="timeline-icon-button">⋯</button></div>
      </nav>
      <ul class="timeline-tasks" id="taskList"></ul>
    </section>
  </div>
</div>

<!-- Scene 3: Chat dock strip -->
<div class="scene" id="scene-dock">
  <section class="timeline-dock" id="dockSection" aria-label="任务">
    <div class="timeline-dock-bar" data-status="active">
      <span class="timeline-dock-title">重构订单模块</span>
      <div class="timeline-progress" id="dockBar" data-segmented="true" data-status="active" role="progressbar" aria-valuenow="0">
        <span data-part="done" style="width:0%"></span>
        <span data-part="active" style="width:0%"></span>
        <span data-part="pending" style="width:100%"></span>
        <span class="timeline-progress-highlight"></span>
      </div>
      <span class="timeline-dock-percent" id="dockPct">0.00%</span>
      <button class="timeline-dock-action" aria-label="打开任务树">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
      </button>
    </div>
  </section>
</div>

<script>
window.__err = null; window.addEventListener('error', e => { window.__err = e.message; });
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
  { title: '拆分订单查询与领域类型定义', note: '已合并到主分支，类型检查通过' },
  { title: '迁移订单写入与库存预占逻辑', note: '处理事务边界与并发扣减冲突' },
  { title: '补充结算单测覆盖异常回滚', note: '覆盖退款、部分结算与超时场景' },
  { title: '联调验收并提交 PR', note: '跑通集成测试并推送分支' },
]
const toneMap = { done: ['success', '已完成'], active: ['info', '进行中'], pending: ['neutral', '待处理'] }
const leafCheckSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--dsw-alias-state-success-primary)"><path d="M20 6 9 17l-5-5"/></svg>'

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
  return bar
}

const ul = document.getElementById('taskList')
TASKS.forEach((t, idx) => {
  const li = document.createElement('li')
  const row = el('div', 'timeline-task')
  row.dataset.status = idx === 0 ? 'active' : 'pending'

  const leaf = el('span', 'timeline-leaf')
  leaf.setAttribute('data-status', row.dataset.status)
  leaf.setAttribute('aria-hidden', 'true')
  leaf.appendChild(el('span', 'timeline-status-dot'))
  row.appendChild(leaf)

  const titleBtn = el('button', 'timeline-task-title')
  titleBtn.appendChild(el('span', '', t.title))
  const small = el('small')
  const tag = el('span', 'tag', idx === 0 ? '进行中' : '待处理')
  tag.setAttribute('data-tone', idx === 0 ? 'info' : 'neutral')
  small.appendChild(tag)
  small.appendChild(el('span', 'timeline-task-note', t.note))
  titleBtn.appendChild(small)
  row.appendChild(titleBtn)

  row.appendChild(makeProgress(row.dataset.status))
  li.appendChild(row)
  ul.appendChild(li)
})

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

function setBar(bar, doneFrac, activeFrac) {
  const d = Math.max(0, Math.min(1, doneFrac)) * 100
  const a = Math.max(0, Math.min(1, activeFrac)) * 100
  bar.querySelector('[data-part="done"]').style.width = d.toFixed(2) + '%'
  bar.querySelector('[data-part="active"]').style.width = a.toFixed(2) + '%'
  bar.querySelector('[data-part="pending"]').style.width = Math.max(0, 100 - d - a).toFixed(2) + '%'
}
function clamp01(v) { return Math.max(0, Math.min(1, v)) }
function ease(t) { return t * t * (3 - 2 * t) }

window.stepFrame = (tMs) => {
  const t = tMs / 1000
  // 4 sequential subtasks: [0..1.4], [1.4..3.0], [3.0..4.6], [4.6..6.2], then hold all-done to 8.0s
  const starts = [0, 1.4, 3.0, 4.6]
  const durs = [1.4, 1.6, 1.6, 1.6]
  const fracs = TASKS.map((_, i) => clamp01((t - starts[i]) / durs[i])).map(ease)
  const statuses = fracs.map(f => f >= 1 ? 'done' : f > 0 ? 'active' : 'pending')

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
    bar.setAttribute('aria-valuenow', String(Math.round(fracs[i] * 100)))
    setBar(bar, st === 'done' ? 1 : 0, st === 'active' ? 1 : 0)
    syncRing(bar, st, fracs[i] * 100)
  })

  const doneCount = fracs.filter(f => f >= 1).length
  const allDone = doneCount === TASKS.length
  const overallStatus = allDone ? 'done' : 'active'
  const activeIdx = statuses.findIndex(s => s === 'active')
  const doneFrac = doneCount / 4
  const activeFrac = activeIdx >= 0 ? fracs[activeIdx] / 4 : 0
  const totalFrac = Math.min(1, doneFrac + activeFrac)

  // Overview card
  const ovCard = document.getElementById('ovCard')
  ovCard.setAttribute('data-status', overallStatus)
  const ovTag = document.getElementById('ovTag')
  ovTag.setAttribute('data-tone', toneMap[overallStatus][0])
  ovTag.textContent = toneMap[overallStatus][1]
  document.getElementById('ovPct').innerHTML = (Math.floor(totalFrac * 10000) / 100).toFixed(2) + '<span>%</span>'
  document.getElementById('ovDoneText').textContent = doneCount + '/4 项任务已完成'
  document.getElementById('ovTimeText').textContent = allDone
    ? '已用时间: 6m 20s'
    : '已用时间: ' + (2 + Math.floor(t * 0.5)) + 'm · 剩余: ≈' + Math.max(1, Math.ceil(6.5 - t)) + 'm'
  document.getElementById('ovPlayAnchor').style.display = allDone ? 'none' : 'flex'
  const ovBar = document.getElementById('ovBar')
  ovBar.setAttribute('data-status', overallStatus)
  ovBar.setAttribute('aria-valuenow', String(Math.round(totalFrac * 100)))
  setBar(ovBar, doneFrac, activeFrac)

  // Dock strip
  const dockBar = document.getElementById('dockBar')
  dockBar.setAttribute('data-status', overallStatus)
  document.querySelector('#dockSection .timeline-dock-bar').setAttribute('data-status', overallStatus)
  dockBar.setAttribute('aria-valuenow', String(Math.round(totalFrac * 100)))
  setBar(dockBar, doneFrac, activeFrac)
  document.getElementById('dockPct').textContent = (Math.floor(totalFrac * 10000) / 100).toFixed(2) + '%'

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

const chromeBin = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const port = 9378
const chrome = spawn(chromeBin, [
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

const SCENES = [
  { id: 'scene-overview', out: 'preview-overview.gif' },
  { id: 'scene-sidebar', out: 'preview-sidebar.gif' },
  { id: 'scene-dock', out: 'preview-dock.gif' },
]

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
  await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 600, deviceScaleFactor: 2, mobile: false })
  await send('Page.navigate', { url: `file://${htmlPath}` })
  await sleep(600)

  const check = await send('Runtime.evaluate', { expression: `JSON.stringify({ err: window.__err, count: document.querySelectorAll('#taskList .timeline-task').length, rects: Object.fromEntries(['scene-overview','scene-sidebar','scene-dock'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return [id, {x:r.x,y:r.y,width:r.width,height:r.height}] })) })`, returnByValue: true })
  const info = JSON.parse(check.result.value)
  console.log('Page info:', JSON.stringify(info))
  if (info.err || info.count !== 4) throw new Error('Page setup failed: ' + JSON.stringify(info))
  // Scene rects in CSS px (image is 2x device scale factor); trim to content height after render via ffmpeg crop
  const SCENE_CROP = {
    'scene-overview': { w: 480, h: 138 },
    'scene-sidebar': { w: 420, h: 356 },
    'scene-dock': { w: 420, h: 60, bottomOffset: 56 },
  }
  globalThis.__cropInfo = { rects: info.rects, conf: SCENE_CROP }

  const FPS = 16
  const DURATION_S = 8
  const FRAMES = FPS * DURATION_S
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'timeline-frames-'))

  for (let i = 0; i < FRAMES; i++) {
    const tMs = (i / FPS) * 1000
    await send('Runtime.evaluate', { expression: `window.stepFrame(${tMs.toFixed(2)})` })
    await sleep(25)
    await send('Runtime.evaluate', { expression: `for (const a of document.getAnimations()) a.currentTime = ${tMs.toFixed(2)}` })
    const shot = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(tmpRoot, `full_${String(i).padStart(3, '0')}.png`), Buffer.from(shot.data, 'base64'))
    if (i % 24 === 0) console.log(`Rendered ${i}/${FRAMES}`)
  }

  const widths = { 'scene-overview': 960, 'scene-sidebar': 840, 'scene-dock': 840 }
  for (const sc of SCENES) {
    const gifPath = path.join(root, 'docs', sc.out)
    const r = globalThis.__cropInfo.rects[sc.id]
    const c = globalThis.__cropInfo.conf[sc.id]
    const cy = c.bottomOffset ? (r.y + r.height - c.bottomOffset) : r.y
    const cropExpr = `crop=${c.w * 2}:${c.h * 2}:${r.x * 2}:${Math.round(cy * 2)},scale=${widths[sc.id]}:-1:flags=lanczos`
    execFileSync('ffmpeg', [
      '-y',
      '-loglevel', 'error',
      '-framerate', String(FPS),
      '-i', path.join(tmpRoot, 'full_%03d.png'),
      '-vf', `${cropExpr},split[s0][s1];[s0]palettegen=max_colors=256:stats_mode=diff[p];[s1][p]paletteuse=dither=sierra2_4a`,
      '-loop', '0',
      gifPath,
    ], { stdio: 'inherit' })
    const sizeKb = Math.round(fs.statSync(gifPath).size / 1024)
    console.log(`GIF written: ${gifPath} (${sizeKb} KB)`)
  }

  fs.rmSync(tmpRoot, { recursive: true, force: true })
} finally {
  try { ws?.close() } catch {}
  chrome.kill('SIGKILL')
  fs.rmSync(tmpDir, { recursive: true, force: true })
}
