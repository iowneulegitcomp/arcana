'use strict'
const $ = (id) => document.getElementById(id)
const board = $('board')
const colors = ['#efc887', '#6ce5ed', '#b69af6']
const layerNames = ['Solar', 'Tidal', 'Astral']
const groups = {
  'Sources & outputs': ['Input', 'Lamp', 'Clock', 'Constant', 'Ring'],
  'Logic gates': ['AND', 'OR', 'XOR', 'NOT', 'NAND', 'NOR', 'XNOR'],
  Memory: memoryTypes,
  Arithmetic: ['Add', 'Equal', 'Greater'],
  Routing: ['Mux', 'Demux', 'Bus', 'Split', 'Via'],
}
const shapes = {
  Input: 'M0 -13 9 0 0 13 -9 0ZM-14 0H14M0 -6V6',
  Ring: 'M-11 0A11 11 0 1 0 11 0A11 11 0 1 0 -11 0M0 -15V-7M15 0H7M0 15V7M-15 0H-7',
  Lamp: 'M0 -14 3 -4 13 0 3 4 0 14 -3 4 -13 0 -3 -4Z',
  Clock: 'M0 -8V0L6 4M-10 0A10 10 0 1 0 10 0A10 10 0 1 0 -10 0',
  Constant: 'M-9 -9H9V9H-9ZM0 -13V13M-13 0H13',
  AND: 'M-13 -9L-4 0 -13 9M-4 0L0 -4 4 0 0 4ZM4 0H13',
  OR: 'M-13 -10Q-6 -10 -3 -2M-13 10Q-6 10 -3 2M-4 0A4 4 0 1 0 4 0A4 4 0 1 0 -4 0M4 0H13',
  XOR: 'M-13 -9C-4 -9 4 9 13 9M-13 9Q-8 9 -4 4M4 -4Q8 -9 13 -9M-6 0H-10M6 0H10',
  NOT: 'M-13 0H-5M5 0H13M-5 -8A9 9 0 0 0 -5 8A7 7 0 0 1 -5 -8Z',
  Latch: 'M-13 0A8 8 0 1 0 3 0A8 8 0 1 0 -13 0M-3 0A8 8 0 1 0 13 0A8 8 0 1 0 -3 0',
  FlipFlop: 'M-12 -7A7 7 0 1 0 2 -7A7 7 0 1 0 -12 -7M-2 6A7 7 0 1 0 12 6A7 7 0 1 0 -2 6M-12 9H-7V3',
  Register: 'M-13 0A6 6 0 1 0 -1 0A6 6 0 1 0 -13 0M1 0A6 6 0 1 0 13 0A6 6 0 1 0 1 0M-11 -10H11M-11 10H11',
  Counter: 'M-10 0A10 10 0 1 0 10 0A10 10 0 1 0 -10 0M-6 4H-2V0H2V-4H6',
  RAM: 'M-12 -5A7 7 0 1 0 2 -5A7 7 0 1 0 -12 -5M-2 -5A7 7 0 1 0 12 -5A7 7 0 1 0 -2 -5M-7 5A7 7 0 1 0 7 5A7 7 0 1 0 -7 5',
  Add: 'M-10 0H10M0 -10V10',
  Equal: 'M-10 -4H10M-10 4H10',
  Greater: 'M-7 -10 8 0 -7 10',
  Mux: 'M-10 -10 0 0 -10 10M0 0H10',
  Demux: 'M10 -10 0 0 10 10M0 0H-10',
  Bus: 'M-10 -6H10M-10 0H10M-10 6H10',
  Split: 'M-10 0H0L10 -10M0 0 10 10M0 0H10',
  Via: 'M-12 -5 0 -11 12 -5 0 1ZM-12 3 0 10 12 3',
}
function sealGlyph(block) {
  const [inputs, outputs] = ports({ graph: block })
  const operations = block.nodes.filter((n) => !['Lamp', 'Input', 'Constant', 'Clock'].includes(n.type))
  const motifs = operations
    .slice(0, 6)
    .map((n, i) => {
      const angle = (2 * Math.PI * i) / Math.min(6, operations.length) - Math.PI / 2
      const { x, y } = polar(8, angle)
      const icon = shapes[n.type] || 'M-9 0A9 9 0 1 0 9 0A9 9 0 1 0 -9 0'
      return `<g transform="translate(${x} ${y}) scale(.24)"><path d="${icon}" stroke-width="4"/></g>`
    })
    .join('')
  const sockets = [inputs, outputs]
    .map((list, side) =>
      list
        .map((_, i) => {
          const y = 5 * (i - (list.length - 1) / 2)
          return `<path d="M${side ? 13 : -13} ${y}h${side ? 4 : -4}"/>`
        })
        .join(''),
    )
    .join('')
  return `<g fill="none" stroke="currentColor" stroke-width="1.1">
    <circle r="14"/><circle r="12" stroke-width=".6"/><circle r="4"/>
    ${sockets}${motifs}
  </g>`
}
function glyph(type, block = graph.templates[type] || builtIns[type]) {
  if (block) return sealGlyph(block)
  const inverted = ['NAND', 'NOR', 'XNOR'].includes(type)
  const base = type === 'XNOR' ? 'XOR' : inverted ? type.slice(1) : type
  const path = shapes[base] || 'M-12 0 0 -12 12 0 0 12ZM-6 0 0 -6 6 0 0 6Z'
  return (
    '<g stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="' +
    path +
    '"/>' +
    (inverted ? '<path d="M-5 11Q0 18 5 11Q0 14 -5 11Z" fill="currentColor"/>' : '') +
    (type === 'Clock' || type === 'Counter'
      ? Array.from(
          { length: 12 },
          (_, i) => '<path transform="rotate(' + i * 30 + ')" d="M0 -15V-13"/>',
        ).join('')
      : '') +
    '</g>'
  )
}
const icon = (type) => '<svg viewBox="-18 -18 36 36" aria-hidden="true">' + glyph(type) + '</svg>'
const escapeText = (txt) =>
  String(txt)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const display = (v) => (v === null ? 'X' : v)
const signal = (v) => (v === null ? 'error' : v ? 'high' : 'low')
const value = (v) => '<span class="num ' + signal(v) + '">' + display(v) + '</span>'
let nodeIndex = new Map()
const byId = (id) => nodeIndex.get(id)
const key = 'arcana-v1'
const experiments = {
  ...formations,
  'Ring counter': {
    purpose: 'Drive the main ring from a clock and counter.',
    try: 'Run to fill the ring one mark at a time. Toggle Reset and step to zero the count.',
  },
}
const examples = [
  'Half adder',
  'Full adder',
  'AND gate',
  'SR latch',
  'Counter',
  'Ring counter',
  ...Object.keys(formations),
  'Blank',
]
const builtIns = Object.fromEntries(Object.keys(formations).map((name) => [name, formationTemplate(name)]))
builtIns['Half adder'] = blueprint(example('Half adder'))
builtIns['Full adder'] = blueprint(example('Full adder'))
let projects = {}
try {
  projects = JSON.parse(localStorage.getItem(key)) || {}
} catch {}
let graph = projects.current || example('Half adder')
graph.ring ??= newRing()
let selected = graph.nodes
  .filter((n) => n.type === 'XOR')
  .slice(0, 1)
  .map((n) => n.id)
let active = 0,
  tool = 'pointer',
  placing = '',
  drag = null,
  wire = null,
  selectedWire = null,
  clip = null
let samples = new Map()
let undo = [],
  redo = [],
  timer = null,
  scale = 1,
  offset = { x: 0, y: 0 },
  noticeTimer
const visible = (n) => !$('isolate').checked || n.layer === active || n.target === active
function message(text) {
  $('notice').textContent = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($('notice').textContent = ''), 3000)
}
function save() {
  projects.current = graph
  projects[graph.name] = graph
  try {
    localStorage.setItem(key, JSON.stringify(projects))
    $('saved').textContent = 'Saved locally'
  } catch {
    $('saved').textContent = 'Use Export to save'
  }
}
function checkpoint(before = structuredClone(graph)) {
  samples.clear()
  undo.push(before)
  if (undo.length > 60) undo.shift()
  redo = []
}
function history(from, to) {
  if (!from.length) return
  pause()
  to.push(graph)
  graph = from.pop()
  samples.clear()
  selected = []
  cancel()
  palette()
  render()
}
function setPlayback(running) {
  $('play').innerHTML = running
    ? '<svg viewBox="0 0 16 16"><path d="M3 2H6V14H3ZM10 2H13V14H10Z"/></svg>Pause'
    : '<svg viewBox="0 0 16 16"><path d="M3 1L14 8 3 15Z"/></svg>Run'
}
function pause() {
  clearInterval(timer)
  timer = null
  setPlayback(false)
}
function step() {
  if (drag) return
  graph.tick++
  simulate(graph, graph.tick, true)
  for (const n of graph.nodes) {
    const history = samples.get(n.id) || []
    history.push(n.outputs.slice())
    samples.set(n.id, history.slice(-16))
  }
  render(false)
}
function load(next) {
  pause()
  graph = next
  graph.ring ??= newRing()
  $('isolate').checked = false
  $('right').scrollTop = 0
  samples.clear()
  active = 0
  selected = graph.nodes
    .filter((n) => n.type === 'XOR')
    .slice(0, 1)
    .map((n) => n.id)
  undo = []
  redo = []
  cancel()
  palette()
  fit()
  render()
}
function palette() {
  const query = $('search').value.toLowerCase()
  $('palette').innerHTML =
    Object.entries({
      ...groups,
      Formations: [...new Set([...Object.keys(graph.templates), ...Object.keys(builtIns)])],
    })
      .map(([title, types]) => {
        const matching = types.filter((type) => type.toLowerCase().includes(query))
        if (!matching.length) return ''
        return (
          '<h3>' +
          title +
          '</h3><div class="grid">' +
          matching
            .map(
              (type) =>
                '<button class="tile" draggable="true" data-type="' +
                escapeText(type) +
                '" title="' +
                escapeText(catalog[type]?.[2] || formations[type]?.purpose || type) +
                '">' +
                icon(type) +
                escapeText(type) +
                '</button>',
            )
            .join('') +
          '</div>'
        )
      })
      .join('') || '<p>No matching runes</p>'
  for (const button of $('palette').querySelectorAll('button')) {
    button.onclick = () => {
      cancel()
      tool = 'pointer'
      placing = button.dataset.type
      message('Click the board to place ' + placing)
      draw()
    }
    button.ondragstart = (e) => e.dataTransfer.setData('text/plain', button.dataset.type)
  }
}
function decorate() {
  // Engraved subdivisions sit inside the interactive outer circumference.
  const scale = Array.from({ length: 120 }, (_, i) => {
    const length = i % 10 === 0 ? 14 : i % 5 === 0 ? 9 : 4
    return `<path transform="rotate(${i * 3})" d="M0 -296v${length}"/>`
  }).join('')
  const compass = Array.from({ length: 8 }, (_, i) => {
    const angle = i * 45
    const length = i % 2 ? 64 : 99
    return `<g transform="rotate(${angle})">
      <path d="M0 -${length} L-7 -12 0 0 7 -12Z"/>
      <path d="M0 -${length} L-7 -12 0 0Z" fill="currentColor" opacity=".38"/>
      <path d="M0 -112V-278" stroke-dasharray="2 7" opacity=".6"/>
      <path d="M0 -278l-4 7 4 7 4 -7Z" fill="currentColor"/>
    </g>`
  }).join('')
  const labels = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
  const divisions = labels
    .map((label, i) => {
      const angle = (i + 1) * 30
      return `<g transform="rotate(${angle})">
      <path d="M0 -304V-299"/>
      <text y="-263" fill="currentColor" stroke="none" text-anchor="middle" font-family="Georgia" font-size="14" letter-spacing="1">${label}</text>
    </g>`
    })
    .join('')
  $('circle').innerHTML = `<g fill="none" stroke="currentColor" color="#c39662">
    <circle r="315" stroke="url(#brass)" stroke-width="4"/>
    <circle r="309" opacity=".65"/>
    <circle r="301" opacity=".52"/>
    <g opacity=".8">${scale}</g>
    <circle r="281" opacity=".6"/>
    <circle r="277" opacity=".35"/>
    <g opacity=".85">${divisions}</g>
    <g opacity=".24">
      <circle r="243"/><circle r="235" stroke-dasharray="1 4"/>
      <circle r="180"/><circle r="112"/><circle r="104"/>
      <path d="M0 -243 210.44 121.5 -210.44 121.5ZM0 243 -210.44 -121.5 210.44 -121.5Z"/>
      <path d="M0 -235L235 0 0 235 -235 0Z" stroke-dasharray="2 5"/>
    </g>
    <g opacity=".42">${compass}<circle r="9" fill="#091022"/><circle r="3" fill="currentColor"/></g>
  </g>`
}
function drawRing() {
  const { count, automatic } = graph.ring
  const lit = litMarks(graph)
  const marks = $('marks')
  if (marks.childElementCount !== count) {
    marks.innerHTML = Array.from(
      { length: count },
      (_, i) => `
      <g class="mark" data-index="${i}" transform="rotate(${(i * 360) / count})" role="button" tabindex="0" aria-label="Mark ${i + 1}">
        <title>Mark ${i + 1}</title>
        <rect x="-${Math.min(14, 960 / count)}" y="-338" width="${Math.min(28, 1920 / count)}" height="46" fill="transparent"/>
        <path d="M0 -330V-300" class="rim"/>
        <path d="M0 -330V-300" class="bar"/>
      </g>`,
    ).join('')
  }
  for (const mark of marks.children) {
    const active = lit.has(Number(mark.dataset.index))
    mark.classList.toggle('lit', active)
    mark.setAttribute('aria-pressed', String(active))
  }
  $('lit').textContent = lit.size + ' / ' + count
  if (document.activeElement !== $('count')) $('count').value = count
  $('automatic').checked = automatic
}
function overview() {
  const map = $('map')
  const items = graph.nodes.filter(visible)
  const width = board.clientWidth / scale,
    height = board.clientHeight / scale
  const left = -width / 2 - offset.x / scale,
    top = -height / 2 - offset.y / scale
  const xs = items.map((n) => n.x),
    ys = items.map((n) => n.y)
  const minX = Math.min(left, ...xs.map((x) => x - 50)),
    minY = Math.min(top, ...ys.map((y) => y - 50))
  const maxX = Math.max(left + width, ...xs.map((x) => x + 50)),
    maxY = Math.max(top + height, ...ys.map((y) => y + 50))
  const hidden = board.clientWidth < 420 || (maxX - minX <= width + 0.001 && maxY - minY <= height + 0.001)
  map.style.display = hidden ? 'none' : 'block'
  if (hidden) return
  const factor = Math.min(110 / (maxX - minX), 75 / (maxY - minY))
  const x = (coord) => 5 + (coord - minX) * factor,
    y = (coord) => 5 + (coord - minY) * factor
  map.innerHTML =
    '<rect x="' +
    x(left) +
    '" y="' +
    y(top) +
    '" width="' +
    width * factor +
    '" height="' +
    height * factor +
    '" fill="#ffffff09" stroke="#8892aa"/>' +
    items
      .map((n) => '<circle cx="' + x(n.x) + '" cy="' + y(n.y) + '" r="2.3" fill="' + colors[n.layer] + '"/>')
      .join('')
  map.onclick = (e) => {
    const rect = map.getBoundingClientRect()
    offset = {
      x: -(minX + (e.clientX - rect.left - 5) / factor) * scale,
      y: -(minY + (e.clientY - rect.top - 5) / factor) * scale,
    }
    transform()
  }
}
function transform() {
  overview()
  $('world').setAttribute(
    'transform',
    'translate(' +
      (board.clientWidth / 2 + offset.x) +
      ' ' +
      (board.clientHeight / 2 + offset.y) +
      ') scale(' +
      scale +
      ')',
  )
  $('fit').textContent = Math.round(scale * 100) + '%'
  board.classList.toggle('tiny', scale < 0.55)
}
function fit() {
  const xs = graph.nodes.map((n) => n.x),
    ys = graph.nodes.map((n) => n.y)
  const left = Math.min(-310, ...xs.map((x) => x - 70)),
    right = Math.max(310, ...xs.map((x) => x + 70))
  const top = Math.min(-310, ...ys.map((y) => y - 80)),
    bottom = Math.max(310, ...ys.map((y) => y + 80))
  scale = Math.max(
    0.15,
    Math.min(1.35, (board.clientWidth - 26) / (right - left), (board.clientHeight - 100) / (bottom - top)),
  )
  offset = { x: (-(left + right) * scale) / 2, y: (-(top + bottom) * scale) / 2 }
  transform()
}
function zoom(factor, x = 0, y = 0) {
  const next = Math.max(0.15, Math.min(3, scale * factor))
  offset = { x: x + ((offset.x - x) * next) / scale, y: y + ((offset.y - y) * next) / scale }
  scale = next
  transform()
}
function point(e) {
  const box = board.getBoundingClientRect()
  return {
    x: (e.clientX - box.left - box.width / 2 - offset.x) / scale,
    y: (e.clientY - box.top - box.height / 2 - offset.y) / scale,
  }
}
function port(n, side, index) {
  const count = ports(n)[side].length
  const y = (index - (count - 1) / 2) * 17
  const x = (side ? 1 : -1) * Math.sqrt(43 ** 2 - y ** 2)
  const angle = (n.rotation * Math.PI) / 2
  return {
    x: n.x + x * Math.cos(angle) - y * Math.sin(angle),
    y: n.y + y * Math.cos(angle) + x * Math.sin(angle),
  }
}

function drawWire(w, i) {
  const n = byId(w.from),
    dest = byId(w.to)
  if (!visible(n) || !visible(dest) || ($('isolate').checked && dest.layer !== active)) return ''
  const d = routePath(port(n, 1, w.output), port(dest, 0, w.input), w.route)
  const v = n.outputs[w.output]
  const color = v === null ? '#ff797a' : v ? '#f7cc87' : '#6ad9e4'
  const path = '<path d="' + d + '" fill="none" stroke-linecap="round" '
  return (
    '<g class="wire" data-wire="' +
    i +
    '">' +
    path +
    'stroke="#080e1b" stroke-width="7"/>' +
    path +
    'class="trace" stroke="' +
    color +
    '" stroke-width="' +
    (w === selectedWire ? 5 : 2.4) +
    '" style="filter:drop-shadow(0 0 4px ' +
    color +
    '44)"/>' +
    (v ? path + 'stroke="#fff3d1" stroke-width="3" stroke-dasharray="3 51" class="flow"/>' : '') +
    path +
    'stroke="transparent" stroke-width="14"/></g>'
  )
}
function drawNode(n, interactive = true) {
  const outputs = n.outputs
  const v = outputs.includes(null) ? null : outputs.find(Boolean) || 0
  const color = v === null ? '#ff797a' : v ? '#ffd182' : '#6ce5ed'
  const selectedRing =
    interactive && selected.includes(n.id)
      ? '<path d="M-49 -36V-49H-36M36 -49H49V-36M49 36V49H36M-36 49H-49V36" fill="none" stroke="#ffebc8" stroke-width="1.8"/>'
      : ''
  const sockets = ports(n)
    .slice(0, 2)
    .map((list, side) =>
      list
        .map((label, i) => {
          const at = port(n, side, i)
          const val = side ? n.outputs[i] : n.inputs[i]
          const tint = val === null ? '#ff797a' : val ? '#f7cc87' : '#6ce5ed'
          return (
            '<g transform="translate(' +
            (at.x - n.x) +
            ' ' +
            (at.y - n.y) +
            ')" class="port" data-side="' +
            side +
            '" data-index="' +
            i +
            '"><title>' +
            escapeText(label) +
            ' = ' +
            display(val) +
            '</title><circle r="10" fill="transparent"/>' +
            (side ? '<path d="M-6 0 0 -6 6 0 0 6Z"' : '<circle r="5"') +
            ' stroke="' +
            tint +
            '" fill="' +
            (val ? tint : '#080e1b') +
            '" stroke-width="2"/></g>'
          )
        })
        .join(''),
    )
    .join('')
  const label = escapeText(n.label)
  return (
    '<g class="rune" role="button" tabindex="0" aria-label="' +
    escapeText(
      (n.label === n.type ? n.type : n.label + ' ' + n.type) + ' ' + outputs.map(display).join(' '),
    ) +
    '" data-id="' +
    n.id +
    '" transform="translate(' +
    n.x +
    ' ' +
    n.y +
    ')" color="' +
    color +
    '">' +
    selectedRing +
    '<circle r="43" fill="#0a1020" stroke="' +
    colors[n.layer] +
    '" stroke-opacity=".88" stroke-width="1.5"/>' +
    (n.graph
      ? '<circle r="39" fill="none" stroke="currentColor" stroke-width="1.5"/>'
      : '<circle r="38" fill="currentColor" fill-opacity=".04" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="1 5"/>') +
    '<g transform="rotate(' +
    n.rotation * 90 +
    ') scale(1.85)" style="filter:drop-shadow(0 0 3px ' +
    color +
    '66)">' +
    glyph(n.type, n.graph) +
    '</g>' +
    sockets +
    '<g class="caption" pointer-events="none" text-anchor="middle" font-size="15" font-weight="600"><text y="68" fill="#e6eaf7" stroke="#080e1b" stroke-width="5" paint-order="stroke">' +
    label +
    '</text>' +
    '<text y="-55" font-size="14" fill="currentColor" stroke="#080e1b" stroke-width="4" paint-order="stroke">' +
    outputs.map(display).join(' · ') +
    '</text></g></g>'
  )
}
function draw() {
  nodeIndex = new Map(graph.nodes.map((n) => [n.id, n]))
  drawRing()
  overview()
  $('wires').innerHTML = graph.wires.map(drawWire).join('')
  $('nodes').innerHTML = graph.nodes
    .filter(visible)
    .map((n) => drawNode(n))
    .join('')
  for (const id of ['pointer', 'pan']) $(id).classList.toggle('chosen', tool === id && !placing)
  $('undo').disabled = !undo.length
  $('redo').disabled = !redo.length
  board.style.cursor = placing ? 'crosshair' : tool === 'pan' ? 'grab' : 'default'
  for (const b of $('palette').querySelectorAll('button'))
    b.classList.toggle('chosen', b.dataset.type === placing)
}
function truth(n) {
  if (!groups['Logic gates'].includes(n.type)) return ''
  const count = n.inputs.length
  let html =
    '<h3>Truth table</h3><table><tr>' +
    [...ports(n)[0], 'Out'].map((k) => '<th>' + k + '</th>').join('') +
    '</tr>'
  for (let i = 0; i < 2 ** count; i++) {
    const row = count === 1 ? [i] : [i >> 1, i & 1]
    const live = row.every((v, j) => v === binary(n.inputs[j]))
    html +=
      '<tr class="' +
      (live ? 'live' : '') +
      '">' +
      [...row, ...gate(n.type, row)].map((v) => '<td>' + v + '</td>').join('') +
      '</tr>'
  }
  return html + '</table>'
}
function waveform(n) {
  const history = samples.get(n.id)
  if (!history?.length) return ''
  const names = ports(n)[1]
  return (
    '<h3>Recent ticks</h3>' +
    n.outputs
      .map((_, i) => {
        const bars = history
          .map((row, j) => {
            const v = row[i],
              x = j * 12
            const y = v === null ? 16 : 30 - v * 1.8
            const color = v === null ? '#ff797a' : v ? '#f7cc87' : '#6ad9e4'
            return (
              '<path d="M' +
              x +
              ' ' +
              y +
              ' h12" stroke="' +
              color +
              '" stroke-width="2"><title>Tick ' +
              (graph.tick - history.length + j + 1) +
              ' = ' +
              display(v) +
              '</title></path>'
            )
          })
          .join('')
        return (
          '<div class="line">' +
          escapeText(names[i] || 'Lamp') +
          '</div><svg viewBox="0 0 192 36" width="100%" style="background:#0a1020">' +
          bars +
          '</svg>'
        )
      })
      .join('')
  )
}
function inspect() {
  const panel = $('inspector')
  if (panel.contains(document.activeElement) && document.activeElement.matches('input,select')) return
  if (selectedWire) {
    const from = byId(selectedWire.from),
      to = byId(selectedWire.to)
    panel.innerHTML =
      '<div class="title">Connection</div><p>' +
      escapeText(from.label) +
      ' → ' +
      escapeText(to.label) +
      '</p><div class="line">Signal ' +
      value(from.outputs[selectedWire.output]) +
      '</div><div class="line">Route<select id="route">' +
      routeTypes.map((r) => '<option>' + r + '</option>').join('') +
      '</select></div><button id="remove">Disconnect</button>'
    $('route').value = selectedWire.route || 'Auto'
    $('route').onchange = (e) => {
      checkpoint()
      selectedWire.route = e.target.value
      render()
    }
  } else if (!selected.length) {
    panel.innerHTML = '<p>Select a rune to inspect its signals. Drag across the board to select a group.</p>'
  } else if (selected.length > 1) {
    panel.innerHTML =
      '<div class="title">' +
      selected.length +
      ' runes</div><p>Include Input and Lamp runes to define the ports of a reusable formation.</p><button id="group">Save formation</button> <button id="remove">Delete</button><h3>Symmetry</h3><button id="opposite">Opposite</button> <button id="quarters">Fourfold</button>'
    $('group').onclick = () => startForge(true)
    $('opposite').onclick = () => repeatSelection([2])
    $('quarters').onclick = () => repeatSelection([1, 2, 3])
  } else {
    const n = byId(selected[0])
    const [inputs, outputs, description] = ports(n)
    const rows = (names, values) =>
      names.map((label, i) => '<div class="line">' + escapeText(label) + value(values[i]) + '</div>').join('')
    panel.innerHTML =
      '<div class="title">' +
      icon(n.type) +
      escapeText(n.type) +
      '</div><p>' +
      description +
      '</p>' +
      '<div class="line">Label<input id="label" maxlength="20" value="' +
      escapeText(n.label) +
      '"></div>' +
      (n.type === 'Via'
        ? '<div class="line">To layer<select id="target">' +
          layerNames
            .map((name, i) => (i === n.layer ? '' : '<option value="' + i + '">' + name + '</option>'))
            .join('') +
          '</select></div>'
        : '') +
      (n.type === 'Constant'
        ? '<div class="line">Value<input id="constant" type="number" min="0" max="15" value="' +
          n.value +
          '"></div>'
        : '') +
      (inputs.length ? '<h3>Inputs</h3>' + rows(inputs, n.inputs) : '') +
      (outputs.length ? '<h3>Outputs</h3>' + rows(outputs, n.outputs) : '') +
      (n.type === 'Input' ? '<button id="toggle">Toggle input</button>' : '') +
      truth(n) +
      waveform(n) +
      '<h3>Actions</h3><button id="rotate">Rotate</button> <button id="remove">Delete</button>' +
      (n.graph ? '<p><button id="inside">View formation</button></p>' : '')
    if (n.graph) $('inside').onclick = () => openInside(n)
    $('label').onchange = (e) => {
      checkpoint()
      n.label = e.target.value.trim() || n.type
      render()
    }
    if ($('constant'))
      $('constant').onchange = (e) => {
        checkpoint()
        n.value = Math.min(15, Math.max(0, Math.floor(Number(e.target.value))))
        e.target.value = n.value
        render()
      }
    if ($('target')) {
      $('target').value = n.target
      $('target').onchange = (e) => {
        checkpoint()
        n.target = Number(e.target.value)
        graph.wires = graph.wires.filter((w) => w.from !== n.id || byId(w.to).layer === n.target)
        render()
      }
    }
    if ($('toggle')) $('toggle').onclick = () => toggle(n)
    $('rotate').onclick = rotate
  }
  if ($('remove')) $('remove').onclick = remove
}
function render(settleNow = true) {
  if (settleNow) simulate(graph, graph.tick)
  const experiment = experiments[graph.name]
  $('experiment').hidden = !experiment
  if (experiment) {
    $('experiment-title').textContent = graph.name
    $('experiment-steps').textContent = experiment.try
  }
  draw()
  inspect()
  $('tick').textContent = 'Tick ' + graph.tick
  $('status').textContent = graph.nodes.length + ' runes  /  ' + graph.wires.length + ' wires'
  $('rows').innerHTML = layerNames
    .map(
      (name, i) =>
        '<button class="row ' +
        (active === i ? 'chosen' : '') +
        '" data-layer="' +
        i +
        '"><b style="color:' +
        colors[i] +
        '">■</b> ' +
        name +
        '<span>' +
        graph.nodes.filter((n) => n.layer === i).length +
        '</span></button>',
    )
    .join('')
  $('project').innerHTML = [
    ...new Set([...examples, ...Object.keys(projects).filter((k) => k !== 'current')]),
  ]
    .map((name) => '<option>' + escapeText(name) + '</option>')
    .join('')
  $('project').value = graph.name
  save()
}
function copy() {
  return structuredClone({
    nodes: graph.nodes.filter((n) => selected.includes(n.id)),
    wires: graph.wires.filter((w) => selected.includes(w.from) && selected.includes(w.to)),
  })
}
function repeatSelection(turns) {
  try {
    const block = rotateCopies(graph, copy(), turns)
    checkpoint()
    graph.next += block.nodes.length
    graph.nodes.push(...block.nodes)
    graph.wires.push(...block.wires)
    selected = block.nodes.map((n) => n.id)
    fit()
    render()
  } catch (error) {
    message(error.message)
  }
}
function paste() {
  if (!clip?.nodes.length) return
  const block = structuredClone(clip)
  let delta = 110
  while (block.nodes.some((n) => collision(n.x + delta, n.y, n.layer))) delta += 110
  checkpoint()
  const map = new Map()
  for (const n of block.nodes) {
    map.set(n.id, graph.next)
    n.id = graph.next++
    n.x += delta
    graph.nodes.push(n)
  }
  for (const w of block.wires) graph.wires.push({ ...w, from: map.get(w.from), to: map.get(w.to) })
  selected = block.nodes.map((n) => n.id)
  selectedWire = null
  fit()
  render()
}
function collision(x, y, layer, ignore = []) {
  return graph.nodes.some(
    (n) => !ignore.includes(n.id) && n.layer === layer && Math.hypot(x - n.x, y - n.y) < 100,
  )
}
function place(type, at) {
  if (
    !Object.hasOwn(catalog, type) &&
    !Object.hasOwn(graph.templates, type) &&
    !Object.hasOwn(builtIns, type)
  )
    return
  const { x, y } = snapPoint(at, scale)
  if (collision(x, y, active)) return message('Leave space between runes')
  checkpoint()
  if (Object.hasOwn(builtIns, type) && !Object.hasOwn(graph.templates, type))
    graph.templates[type] = structuredClone(builtIns[type])
  selected = [addNode(graph, type, x, y, type, active).id]
  cancel()
  render()
}
function remove() {
  if (!selected.length && !selectedWire) return
  checkpoint()
  graph.nodes = graph.nodes.filter((n) => !selected.includes(n.id))
  graph.wires = graph.wires.filter(
    (w) => w !== selectedWire && !selected.includes(w.from) && !selected.includes(w.to),
  )
  selected = []
  cancel()
  render()
}
function rotate() {
  if (!selected.length) return
  checkpoint()
  for (const id of selected) byId(id).rotation = (byId(id).rotation + 1) % 4
  render()
}
function toggleMark(index) {
  if (!graph.ring.manual.includes(index) && litMarks(graph).has(index))
    return message('Mark is lit by a sequence or wire')
  checkpoint()
  const ring = graph.ring
  if (ring.manual.includes(index)) ring.manual = ring.manual.filter((i) => i !== index)
  else ring.manual.push(index)
  render()
}
$('marks').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    toggleMark(Number(e.target.dataset.index))
  }
}
$('count').onchange = (e) => {
  const count = Math.max(1, Math.min(maxMarks, Math.round(Number(e.target.value))))
  e.target.value = count
  if (count === graph.ring.count) return
  checkpoint()
  graph.ring.count = count
  graph.ring.manual = graph.ring.manual.filter((i) => i < count)
  graph.ring.progress = Math.min(graph.ring.progress, count)
  render()
}
$('automatic').onchange = (e) => {
  checkpoint()
  graph.ring.automatic = e.target.checked
  render()
}
$('advance').onclick = () => {
  checkpoint()
  advanceRing(graph.ring)
  render()
}
$('clear-ring').onclick = () => {
  checkpoint()
  graph.ring.manual = []
  graph.ring.progress = 0
  graph.ring.automatic = false
  render()
}
function toggle(n) {
  checkpoint()
  n.value = 1 - n.value
  render()
}
function cancel() {
  drag = null
  wire = null
  placing = ''
  selectedWire = null
  $('overlay').innerHTML = ''
  $('notice').textContent = ''
}
function socket(target) {
  const p = target.closest('.port')
  if (!p) return null
  const n = byId(Number(p.closest('.rune').dataset.id))
  return { n, side: Number(p.dataset.side), index: Number(p.dataset.index) }
}
function finishWire(end) {
  if (!end || end.side === wire.side) return false
  const [out, input] = wire.side ? [wire, end] : [end, wire]
  if ((out.n.target ?? out.n.layer) !== input.n.layer) {
    cancel()
    message('Use a Via to connect layers')
    return true
  }
  checkpoint()
  connect(graph, out.n, input.n, input.index, out.index)
  cancel()
  render()
  return true
}
board.onpointerdown = (e) => {
  if (e.button === 2) return
  const at = point(e)
  if (placing) return place(placing, at)
  const mark = e.target.closest('.mark')
  if (mark && tool === 'pointer' && e.button === 0 && !wire) return toggleMark(Number(mark.dataset.index))
  const hit = e.target.closest('.rune')
  const link = e.target.closest('.wire')
  const p = socket(e.target)
  if (tool === 'pan' || e.button === 1) {
    drag = { kind: 'pan', x: e.clientX - offset.x, y: e.clientY - offset.y }
  } else if (p) {
    if (wire && finishWire(p)) return
    wire = p
    drag = { kind: 'wire', at }
  } else {
    cancel()
    if (link) {
      selected = []
      selectedWire = graph.wires[link.dataset.wire]
    } else if (hit) {
      const id = Number(hit.dataset.id)
      if (e.shiftKey) {
        selected = selected.includes(id) ? selected.filter((i) => i !== id) : [...selected, id]
      } else {
        if (!selected.includes(id)) selected = [id]
        drag = { kind: 'move', at, before: structuredClone(graph), id }
      }
    } else {
      selected = []
      drag = { kind: 'box', at }
    }
    draw()
    inspect()
  }
  if (drag) board.setPointerCapture(e.pointerId)
}
board.onpointermove = (e) => {
  const at = point(e)
  if (wire) {
    const start = port(wire.n, wire.side, wire.index)
    $('overlay').innerHTML =
      '<path d="' +
      routePath(start, at, 'Curve') +
      '" stroke="#ffe7ae" stroke-width="2" fill="none" stroke-dasharray="5 5" pointer-events="none"/>'
  }
  if (!drag) return
  if (drag.kind === 'pan') {
    offset = { x: e.clientX - drag.x, y: e.clientY - drag.y }
    transform()
    return
  }
  const dx = at.x - drag.at.x,
    dy = at.y - drag.at.y
  if (Math.hypot(dx, dy) > 4) drag.moved = true
  if (drag.kind === 'move' && drag.moved) {
    const moving = drag.before.nodes.filter((n) => selected.includes(n.id))
    const origin = moving.find((n) => n.id === drag.id)
    const snapped = snapPoint({ x: origin.x + dx, y: origin.y + dy }, scale)
    const x = snapped.x - origin.x,
      y = snapped.y - origin.y
    if (moving.some((n) => collision(n.x + x, n.y + y, n.layer, selected))) return
    for (const n of moving) {
      byId(n.id).x = n.x + x
      byId(n.id).y = n.y + y
    }
    draw()
  }
  if (drag.kind === 'box') {
    const x = Math.min(at.x, drag.at.x),
      y = Math.min(at.y, drag.at.y)
    $('overlay').innerHTML =
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      Math.abs(dx) +
      '" height="' +
      Math.abs(dy) +
      '" fill="#f6c57922" stroke="#f6c579"/>'
    selected = graph.nodes
      .filter((n) => visible(n) && n.x >= x && n.x <= x + Math.abs(dx) && n.y >= y && n.y <= y + Math.abs(dy))
      .map((n) => n.id)
    draw()
  }
}
board.onpointerup = (e) => {
  if (!drag) return
  const action = drag
  drag = null
  if (action.kind === 'wire') {
    const end = socket(document.elementFromPoint(e.clientX, e.clientY) || board)
    if (end && end.side !== wire.side) finishWire(end)
    else if (action.moved) cancel()
    else message('Choose the other port')
    return
  }
  $('overlay').innerHTML = ''
  if (action.kind === 'move') {
    if (
      action.moved &&
      selected.some((id) => {
        const n = byId(id),
          old = action.before.nodes.find((i) => i.id === id)
        return n.x !== old.x || n.y !== old.y
      })
    )
      checkpoint(action.before)
    else if (!action.moved && byId(action.id).type === 'Input') return toggle(byId(action.id))
  }
  render()
}
board.onpointercancel = () => {
  if (drag?.kind === 'move') graph = drag.before
  drag = null
  cancel()
  render()
}
board.ondragover = (e) => e.preventDefault()
board.ondrop = (e) => {
  e.preventDefault()
  place(e.dataTransfer.getData('text/plain'), point(e))
}
board.onwheel = (e) => {
  e.preventDefault()
  const box = board.getBoundingClientRect()
  zoom(
    e.deltaY < 0 ? 1.12 : 1 / 1.12,
    e.clientX - box.left - box.width / 2,
    e.clientY - box.top - box.height / 2,
  )
}
$('rows').onclick = (e) => {
  const row = e.target.closest('button')
  if (!row) return
  active = Number(row.dataset.layer)
  selected = selected.filter((id) => visible(byId(id)))
  selectedWire = null
  render()
}
$('isolate').onchange = () => {
  selected = selected.filter((id) => visible(byId(id)))
  selectedWire = null
  render()
}
$('search').oninput = palette
function openProject(name) {
  load(projects[name] || (Object.hasOwn(formations, name) ? buildExample(name) : example(name)))
}
$('project').onchange = (e) => openProject(e.target.value)
$('examples').onclick = () => {
  $('gallery').showModal()
}
$('dismiss').onclick = () => $('gallery').close()
for (const [name, recipe] of Object.entries(experiments)) {
  const button = document.createElement('button')
  button.innerHTML =
    '<strong>' + escapeText(name) + '</strong><span>' + escapeText(recipe.purpose) + '</span>'
  button.onclick = () => {
    $('gallery').close()
    openProject(name)
  }
  $('recipes').append(button)
}
$('restart').onclick = () => {
  const before = structuredClone(graph)
  load(Object.hasOwn(formations, graph.name) ? buildExample(graph.name) : example(graph.name))
  checkpoint(before)
  draw()
}
$('play').onclick = () => {
  if (timer) return pause()
  timer = setInterval(step, 500)
  setPlayback(true)
}
$('step').onclick = () => {
  pause()
  step()
}
$('reset').onclick = () => {
  pause()
  samples.clear()
  graph.ring.progress = 0
  graph.tick = 0
  reset(graph)
  render()
}
$('undo').onclick = () => history(undo, redo)
$('redo').onclick = () => history(redo, undo)
$('fit').onclick = fit
$('plus').onclick = () => zoom(1.2)
$('minus').onclick = () => zoom(1 / 1.2)
for (const id of ['pointer', 'pan'])
  $(id).onclick = () => {
    cancel()
    tool = id
    draw()
  }
$('help').onclick = () => $('guide').showModal()
$('close').onclick = () => $('guide').close()
$('save').onclick = () => {
  const link = document.createElement('a')
  link.download = graph.name + '.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(graph, null, 2)], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
$('open').onclick = () => $('file').click()
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    const next = JSON.parse(await file.text())
    validate(next)
    const base = next.name.slice(0, 55)
    let i = 1
    while (next.name in projects || examples.includes(next.name)) next.name = base + ' ' + i++
    load(next)
  } catch {
    message('Invalid ARCANA circuit')
  }
}
board.onkeydown = (e) => {
  const rune = e.target.closest('.rune')
  if (!rune || !['Enter', ' '].includes(e.key)) return
  e.preventDefault()
  const n = byId(Number(rune.dataset.id))
  selected = [n.id]
  cancel()
  if (n.type === 'Input') toggle(n)
  else render()
  $('nodes')
    .querySelector('[data-id="' + n.id + '"]')
    ?.focus()
}
document.onkeydown = (e) => {
  if (e.target.matches('input,select') || document.querySelector('dialog[open]')) return
  const shortcuts = {
    a: () => {
      cancel()
      selected = graph.nodes.filter(visible).map((n) => n.id)
      draw()
      inspect()
    },
    z: $('undo').onclick,
    y: $('redo').onclick,
    c: () => {
      clip = copy()
    },
    v: paste,
  }
  const commands = {
    Delete: remove,
    Backspace: remove,
    r: rotate,
    h: $('pan').onclick,
    v: $('pointer').onclick,
    Escape: () => {
      cancel()
      draw()
    },
  }
  const action = e.ctrlKey || e.metaKey ? shortcuts[e.key.toLowerCase()] : commands[e.key]
  if (action) {
    e.preventDefault()
    action()
  }
}
setPlayback(false)
decorate()
palette()
fit()
render()
window.onresize = fit

function validate(root) {
  const integer = (v, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= 0 && v <= max
  const word = (v) => v === null || integer(v, 15)
  const validName = (v) =>
    typeof v === 'string' &&
    v.length > 0 &&
    v.length <= 64 &&
    !Object.hasOwn(Object.prototype, v) &&
    v !== 'current'
  let count = 0
  function check(g, depth) {
    if (depth > 12 || !Array.isArray(g.nodes) || !Array.isArray(g.wires) || (count += g.nodes.length) > 4000)
      throw Error()
    const nodes = new Map()
    for (const n of g.nodes) {
      if (
        !integer(n.id) ||
        nodes.has(n.id) ||
        !validName(n.type) ||
        typeof n.label !== 'string' ||
        n.label.length > 20 ||
        !Number.isFinite(n.x) ||
        !Number.isFinite(n.y) ||
        Math.abs(n.x) > 1e6 ||
        Math.abs(n.y) > 1e6 ||
        !integer(n.layer, 2) ||
        !integer(n.rotation, 3) ||
        !word(n.value) ||
        !word(n.q) ||
        !word(n.edge) ||
        !Array.isArray(n.ram) ||
        n.ram.length !== 16 ||
        !n.ram.every(word)
      )
        throw Error()
      if (n.type === 'Via' ? !integer(n.target, 2) || n.target === n.layer : n.target !== undefined)
        throw Error()
      if (n.private !== undefined && (n.type !== 'Lamp' || typeof n.private !== 'boolean')) throw Error()
      if (Object.hasOwn(catalog, n.type)) {
        if (n.graph || (n.type === 'Input' && !integer(n.value, 1))) throw Error()
      } else {
        check(n.graph, depth + 1)
        if (
          ports(n)
            .slice(0, 2)
            .some((list) => !list.length || list.length > 4)
        )
          throw Error()
      }
      nodes.set(n.id, n)
    }
    const driven = new Set()
    for (const w of g.wires) {
      const from = nodes.get(w.from),
        to = nodes.get(w.to)
      const destination = w.to + ':' + w.input
      if (
        !from ||
        !to ||
        !integer(w.input, ports(to)[0].length - 1) ||
        !integer(w.output, ports(from)[1].length - 1) ||
        (w.route !== undefined && !routeTypes.includes(w.route)) ||
        driven.has(destination) ||
        (from.target ?? from.layer) !== to.layer
      )
        throw Error()
      driven.add(destination)
    }
  }
  if (
    !validName(root.name) ||
    !integer(root.tick) ||
    !integer(root.next) ||
    !root.templates ||
    Array.isArray(root.templates) ||
    typeof root.templates !== 'object'
  )
    throw Error()
  if (root.ring !== undefined) {
    const { count, manual, progress, automatic } = root.ring
    if (
      !integer(count, maxMarks) ||
      !count ||
      !integer(progress, count) ||
      typeof automatic !== 'boolean' ||
      !Array.isArray(manual) ||
      manual.length > count ||
      !manual.every((i) => integer(i, count - 1)) ||
      new Set(manual).size !== manual.length
    )
      throw Error()
  }
  check(root, 0)
  if (root.nodes.some((n) => n.id >= root.next)) throw Error()
  for (const [name, block] of Object.entries(root.templates)) {
    if (!validName(name) || name in catalog) throw Error()
    check(block, 1)
    if (
      ports({ graph: block })
        .slice(0, 2)
        .some((list) => !list.length || list.length > 4)
    )
      throw Error()
  }
  simulate(root, root.tick)
}
