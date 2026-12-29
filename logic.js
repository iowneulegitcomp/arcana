'use strict'
const catalog = {
  Input: [[], ['Out'], 'Toggle between 0 and 1.'],
  Constant: [[], ['Out'], 'Emit a fixed unsigned value.'],
  Clock: [[], ['Pulse'], 'Alternate between 0 and 1 every tick.'],
  Lamp: [['In'], [], 'Display the incoming signal.'],
  Ring: [['Count', 'Offset'], [], 'Light Count marks clockwise, starting Offset marks from the top.'],
  AND: [['A', 'B'], ['Out'], 'High when both inputs are high.'],
  OR: [['A', 'B'], ['Out'], 'High when either input is high.'],
  XOR: [['A', 'B'], ['Out'], 'High when exactly one input is high.'],
  NOT: [['A'], ['Out'], 'Invert the input signal.'],
  NAND: [['A', 'B'], ['Out'], 'Low when both inputs are high.'],
  NOR: [['A', 'B'], ['Out'], 'High when both inputs are low.'],
  XNOR: [['A', 'B'], ['Out'], 'High when the inputs match.'],
  Latch: [['Set', 'Reset'], ['Q'], 'Hold Q until set or reset. Both high gives X.'],
  FlipFlop: [['D', 'Clock'], ['Q'], 'Capture D on a rising clock edge.'],
  Register: [['Data', 'Clock'], ['Q'], 'Capture a 4-bit word on a rising edge.'],
  Counter: [['Clock', 'Reset'], ['Q'], 'Count rising edges modulo 16.'],
  RAM: [['Addr', 'Data', 'Write', 'Clock'], ['Q'], 'Read a word at Addr. Write on a rising edge.'],
  Add: [['A', 'B'], ['Sum', 'Carry'], 'Add two 4-bit words.'],
  Equal: [['A', 'B'], ['Out'], 'Compare two values for equality.'],
  Greater: [['A', 'B'], ['Out'], 'High when A is greater than B.'],
  Mux: [['A', 'B', 'Select'], ['Out'], 'Select A at 0 or B at 1.'],
  Demux: [['In', 'Select'], ['A', 'B'], 'Route In to A at 0 or B at 1.'],
  Bus: [['Bit 0', 'Bit 1', 'Bit 2', 'Bit 3'], ['Word'], 'Pack four bits, least significant first.'],
  Split: [['Word'], ['Bit 0', 'Bit 1', 'Bit 2', 'Bit 3'], 'Unpack a 4-bit word.'],
  Via: [['In'], ['Out'], 'Route a signal to a different layer.'],
}
const memoryTypes = ['Latch', 'FlipFlop', 'Register', 'Counter', 'RAM']
const ports = (n) =>
  n.graph
    ? [
        n.graph.nodes.filter((i) => i.type === 'Input').map((i) => i.label),
        n.graph.nodes.filter((i) => i.type === 'Lamp' && !i.private).map((i) => i.label),
        'Reusable formation with independent state.',
      ]
    : catalog[n.type]
const binary = (value) => (value === null ? null : Number(Boolean(value)))
function gate(type, values) {
  const [a, b, c] = values
  const x = binary(a),
    y = binary(b)
  switch (type) {
    case 'AND':
    case 'NAND':
      return [
        x === 0 || y === 0
          ? Number(type === 'NAND')
          : x === null || y === null
            ? null
            : Number(type === 'AND'),
      ]
    case 'OR':
    case 'NOR':
      return [
        x === 1 || y === 1 ? Number(type === 'OR') : x === null || y === null ? null : Number(type === 'NOR'),
      ]
    case 'NOT':
      return [x === null ? null : 1 - x]
    case 'Mux':
      return [c === null ? (a === b ? a : null) : c ? b : a]
    case 'Demux':
      return b === null ? [null, null] : b ? [0, a] : [a, 0]
    case 'Ring':
    case 'Via':
    case 'Lamp':
      return [a]
  }
  if (values.includes(null))
    return type === 'Split' ? Array(4).fill(null) : type === 'Add' ? [null, null] : [null]
  switch (type) {
    case 'XOR':
      return [x ^ y]
    case 'XNOR':
      return [1 - (x ^ y)]
    case 'Add': {
      const sum = (a & 15) + (b & 15)
      return [sum & 15, sum >> 4]
    }
    case 'Equal':
      return [Number(a === b)]
    case 'Greater':
      return [Number(a > b)]
    case 'Bus':
      return [values.reduce((word, v, i) => word | (binary(v) << i), 0)]
    case 'Split':
      return [0, 1, 2, 3].map((i) => (a >> i) & 1)
  }
}
function sample(n, inputs) {
  const [a, b, write, clock] = inputs
  const edge = binary(n.type === 'Counter' ? a : n.type === 'RAM' ? clock : b)
  const rising = edge === 1 && n.edge === 0
  n.edge = edge
  if (n.type === 'Latch') {
    if (a === null || b === null || (a && b)) n.q = null
    else if (a || b) n.q = Number(Boolean(a))
  } else if (n.type === 'Counter') {
    if (b === null) n.q = null
    else if (b) n.q = 0
    else if (rising && n.q !== null) n.q = (n.q + 1) & 15
  } else if (n.type === 'RAM') {
    if (rising && write !== 0) {
      if (a === null) n.ram.fill(null)
      else n.ram[a & 15] = write === null || b === null ? null : b & 15
    }
  } else if (rising) {
    n.q = n.type === 'FlipFlop' ? binary(a) : a === null ? null : a & 15
  }
}
// The editor replaces wire arrays on rewiring and changes node counts on insertion.
// Keep adjacency outside the saved graph. Signal values are recomputed every pass.
const plans = new WeakMap()
function topology(graph) {
  const cached = plans.get(graph)
  if (
    cached &&
    cached.nodes === graph.nodes &&
    cached.wires === graph.wires &&
    cached.entries.length === graph.nodes.length &&
    cached.links === graph.wires.length &&
    cached.entries.every((entry, i) => entry.n === graph.nodes[i])
  )
    return cached.entries
  const entries = graph.nodes.map((n) => {
    const [inputs, outputs] = ports(n)
    return { n, incoming: Array(inputs.length).fill(null), followers: [], width: outputs.length }
  })
  const byId = new Map(entries.map((entry) => [entry.n.id, entry]))
  for (const wire of graph.wires) {
    const source = byId.get(wire.from)
    const target = byId.get(wire.to)
    target.incoming[wire.input] = { source: source.n, port: wire.output }
    source.followers.push(target)
  }
  plans.set(graph, { nodes: graph.nodes, wires: graph.wires, entries, links: graph.wires.length })
  return entries
}
// Start from unknown and propagate only newly resolved values. The work queue
// stays bounded by the number of ports even for cycles and long reverse chains.
function settle(graph, tick, external = [], pending = null) {
  const entries = topology(graph)
  let sourceIndex = 0
  const queue = []
  const read = (edge) => (edge ? edge.source.outputs[edge.port] : 0)
  for (const entry of entries) {
    const { n, width } = entry
    if (n.type === 'Input') n.outputs = [external.length ? external[sourceIndex++] : n.value]
    else if (n.type === 'Constant') n.outputs = [n.value]
    else if (n.type === 'Clock') n.outputs = [tick % 2]
    else if (memoryTypes.includes(n.type) && n.type !== 'RAM') n.outputs = [n.q]
    else {
      n.outputs = Array(Math.max(1, width)).fill(null)
      entry.queued = true
      queue.push(entry)
    }
    if (pending && memoryTypes.includes(n.type)) pending.push(n)
  }
  for (let i = 0; i < queue.length; i++) {
    const entry = queue[i]
    entry.queued = false
    const { n, incoming, followers } = entry
    const values = incoming.map(read)
    let out
    if (n.graph) {
      // Only final settled module inputs are sampled, once per tick.
      settle(n.graph, tick, values)
      out = n.graph.nodes
        .filter((child) => child.type === 'Lamp' && !child.private)
        .map((child) => child.outputs[0])
    } else if (n.type === 'RAM') out = [values[0] === null ? null : n.ram[values[0] & 15]]
    else out = gate(n.type, values)
    if (out.every((v, j) => v === n.outputs[j])) continue
    n.outputs = out
    for (const target of followers) {
      if (target.queued || (memoryTypes.includes(target.n.type) && target.n.type !== 'RAM')) continue
      target.queued = true
      queue.push(target)
    }
  }
  for (const { n, incoming } of entries) {
    n.inputs = incoming.map(read)
    if (n.graph && pending) settle(n.graph, tick, n.inputs, pending)
  }
}
const maxMarks = 96
function findUnknown(graph) {
  const issues = []
  function scan(block, root = null, path = []) {
    for (const n of block.nodes) {
      const names = [...path, n.label]
      if (n.graph) scan(n.graph, root || n, names)
      if (n.outputs.includes(null) || n.inputs.includes(null)) {
        const reason =
          n.type === 'Latch' && n.inputs.every((v) => v)
            ? 'Set and Reset are both high.'
            : n.inputs.includes(null)
              ? 'An incoming signal is unknown.'
              : 'The output is unknown.'
        issues.push({ id: (root || n).id, path: names.join(' / '), reason })
      }
    }
  }
  scan(graph)
  return issues
}
function newRing() {
  return { count: 12, manual: [], progress: 0, automatic: false }
}
function advanceRing(ring) {
  ring.progress = ring.progress === ring.count ? 0 : ring.progress + 1
}
function litMarks(graph) {
  const { count, manual, progress } = graph.ring
  const active = new Set(manual)
  for (let i = 0; i < progress; i++) active.add(i)
  function collect(nodes) {
    for (const n of nodes) {
      if (n.graph) collect(n.graph.nodes)
      if (n.type !== 'Ring') continue
      const [length, offset] = n.inputs
      if (length === null || offset === null) continue
      for (let i = 0; i < Math.min(length, count); i++) active.add((offset + i) % count)
    }
  }
  collect(graph.nodes)
  return active
}
function simulate(graph, tick, advance = false) {
  const pending = []
  settle(graph, tick, [], advance ? pending : null)
  if (advance) {
    if (graph.ring?.automatic) advanceRing(graph.ring)
    pending.forEach((n) => sample(n, n.inputs))
    settle(graph, tick)
  }
}
function reset(graph) {
  for (const n of graph.nodes) {
    n.q = 0
    n.edge = 0
    n.ram = Array(16).fill(0)
    if (n.graph) reset(n.graph)
  }
}
function addNode(graph, type, x, y, label = type, layer = 0) {
  const n = {
    id: graph.next++,
    type,
    x,
    y,
    label,
    layer,
    rotation: 0,
    value: 0,
    q: 0,
    edge: 0,
    ram: Array(16).fill(0),
  }
  if (type === 'Via') n.target = (layer + 1) % 3
  if (!Object.hasOwn(catalog, type)) n.graph = structuredClone(graph.templates[type])
  graph.nodes.push(n)
  return n
}
function connect(graph, from, to, input = 0, output = 0) {
  if (
    !graph.nodes.includes(from) ||
    !graph.nodes.includes(to) ||
    !Number.isInteger(input) ||
    input < 0 ||
    input >= ports(to)[0].length ||
    !Number.isInteger(output) ||
    output < 0 ||
    output >= ports(from)[1].length ||
    (from.target ?? from.layer) !== to.layer
  )
    throw new Error('Invalid connection')
  graph.wires = graph.wires.filter((w) => w.to !== to.id || w.input !== input)
  graph.wires.push({ from: from.id, to: to.id, input, output })
}
function example(name) {
  const graph = { nodes: [], wires: [], next: 1, templates: {}, name, tick: 0, ring: newRing() }
  const node = (...args) => addNode(graph, ...args)
  const link = (...args) => connect(graph, ...args)
  if (name === 'Blank') return graph
  if (name === 'Counter' || name === 'Ring counter') {
    const counter = node('Counter', 0, 0)
    link(node('Clock', -220, -90), counter)
    link(node('Input', -220, 90, 'Reset'), counter, 1)
    if (name === 'Ring counter') link(counter, node('Ring', 220, 0))
    else link(counter, node('Lamp', 220, 0, 'Count'))
    return graph
  }
  const a = node('Input', -220, -90, name === 'SR latch' ? 'Set' : 'A')
  const b = node('Input', -220, 90, name === 'SR latch' ? 'Reset' : 'B')
  a.value = 1
  if (name === 'SR latch' || name === 'AND gate') {
    const middle = node(name === 'SR latch' ? 'Latch' : 'AND', 0, 0)
    link(a, middle)
    link(b, middle, 1)
    link(middle, node('Lamp', 220, 0, 'Q'))
    return graph
  }
  const xor = node('XOR', 0, -90)
  const and = node('AND', 0, 90)
  for (const n of [xor, and]) {
    link(a, n)
    link(b, n, 1)
  }
  if (name === 'Half adder') {
    link(xor, node('Lamp', 220, -90, 'Sum'))
    link(and, node('Lamp', 220, 90, 'Carry'))
  } else {
    a.x = b.x = -320
    xor.x = and.x = -135
    const carry = node('Input', -320, -240, 'Carry in')
    const sum = node('XOR', 65, -140)
    const extra = node('AND', 65, 0)
    for (const n of [sum, extra]) {
      link(carry, n)
      link(xor, n, 1)
    }
    const or = node('OR', 245, 90)
    link(and, or, 1)
    link(extra, or)
    link(sum, node('Lamp', 410, -140, 'Sum'))
    link(or, node('Lamp', 410, 90, 'Carry'))
  }
  return graph
}
if (typeof module !== 'undefined')
  module.exports = {
    example,
    simulate,
    addNode,
    connect,
    gate,
    reset,
    newRing,
    advanceRing,
    litMarks,
    ports,
    catalog,
    maxMarks,
    findUnknown,
  }
