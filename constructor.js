'use strict'
const inscribeLogic =
  typeof module === 'undefined' ? { example, addNode, connect, ports, reset, simulate } : require('./logic')
const maxEcho = 32
const maxDepth = 12
const maxExpanded = 4000

function checkSize(block, depth = 1) {
  if (depth > maxDepth) throw Error('A seal can nest at most 12 levels.')
  let count = block.nodes.length
  if (count > maxExpanded) throw Error('This pattern exceeds 4,000 expanded runes.')
  for (const n of block.nodes) {
    if (n.graph) count += checkSize(n.graph, depth + 1)
    if (count > maxExpanded) throw Error('This pattern exceeds 4,000 expanded runes.')
  }
  return count
}
function checkEdit(graph, additions = [], templates = graph.templates) {
  const count = checkSize({ nodes: [...graph.nodes, ...additions] }, 0)
  const definitions = Object.values(templates).reduce((sum, block) => sum + checkSize(block), 0)
  if (count + definitions > maxExpanded)
    throw Error('This edit would exceed 4,000 runes including saved definitions.')
  if (additions.some((n) => Math.abs(n.x) > 1e6 || Math.abs(n.y) > 1e6))
    throw Error('Place the runes closer to the center.')
}
function blueprint(block) {
  const result = structuredClone({ nodes: block.nodes, wires: block.wires })
  inscribeLogic.reset(result)
  for (const n of result.nodes) {
    delete n.inputs
    delete n.outputs
  }
  const [inputs, outputs] = inscribeLogic.ports({ graph: result })
  if (!inputs.length || !outputs.length || inputs.length > 4 || outputs.length > 4)
    throw Error('Expose one to four inputs and one to four lamps.')
  for (const n of result.nodes) {
    if (n.type === 'Lamp' && !result.wires.some((w) => w.to === n.id))
      throw Error('Connect each output lamp before sealing.')
  }
  checkSize(result)
  return result
}
function selectedBlueprint(graph, selection, exposed) {
  const ids = new Set(selection)
  const nodes = graph.nodes.filter((n) => ids.has(n.id))
  const wires = graph.wires.filter((w) => ids.has(w.to) && ids.has(w.from))
  if (graph.wires.some((w) => ids.has(w.to) && !ids.has(w.from)))
    throw Error('Include the sources feeding this selection.')
  const block = structuredClone({ nodes, wires })
  for (const n of block.nodes) {
    if (n.type === 'Input' && !exposed.has(n.id)) n.type = 'Constant'
    if (n.type === 'Lamp' && !exposed.has(n.id)) n.private = true
  }
  return blueprint(block)
}
function echoPattern(name, seed, count, bindInput, bindOutput, align, packed = false) {
  const { example, addNode, connect, ports } = inscribeLogic
  if (!Number.isInteger(count) || count < 1 || count > maxEcho) throw Error('Echo accepts 1 to 32 copies.')
  if (!['Circle', 'Line'].includes(align)) throw Error('Choose a circular or linear arrangement.')
  const [inputs, outputs] = ports({ graph: seed })
  if (
    !Number.isInteger(bindInput) ||
    !Number.isInteger(bindOutput) ||
    !inputs[bindInput] ||
    !outputs[bindOutput]
  )
    throw Error('Choose a valid pair of binding ports.')
  if (
    packed &&
    (count !== 4 || inputs.length !== 3 || outputs.length !== 2 || bindInput !== 2 || bindOutput !== 1)
  )
    throw Error('Packed addition requires four full adders with carry binding.')
  if (checkSize(seed, 2) * count + inputs.length + outputs.length + 3 > maxExpanded)
    throw Error('This pattern exceeds 4,000 expanded runes.')
  const graph = example('Blank')
  graph.templates[name] = blueprint(seed)
  const radius = Math.max(150, Math.ceil(150 / (2 * Math.sin(Math.PI / Math.max(2, count)))))
  const extent = align === 'Circle' ? radius : 80 * (count - 1)
  const left = -extent - 310
  const right = extent + 310
  const sources = inputs.map((label, i) =>
    addNode(graph, 'Input', left, (i - (inputs.length - 1) / 2) * 160, label),
  )
  const lamps = outputs.map((label, i) =>
    addNode(graph, 'Lamp', right, (i - (outputs.length - 1) / 2) * 160, label),
  )
  const split = packed
    ? sources.slice(0, 2).map((n) => {
        const s = addNode(graph, 'Split', left + 155, n.y)
        connect(graph, n, s)
        return s
      })
    : []
  const bus = packed ? addNode(graph, 'Bus', right - 155, lamps[0].y) : null
  let previous
  for (let i = 0; i < count; i++) {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2
    const x = align === 'Circle' ? Math.round(radius * Math.cos(angle)) : 160 * i - extent
    const y = align === 'Circle' ? Math.round(radius * Math.sin(angle)) : 0
    const cell = addNode(graph, name, x, y, 'Stage ' + (i + 1))
    if (align === 'Circle') cell.rotation = Math.round((i * 4) / count) % 4
    for (let j = 0; j < inputs.length; j++) {
      if (j === bindInput && previous) {
        connect(graph, previous, cell, j, bindOutput)
        if (align === 'Circle') graph.wires.at(-1).route = 'Arc'
      } else if (packed && j < 2) connect(graph, split[j], cell, j, i)
      else connect(graph, sources[j], cell, j)
    }
    if (packed) connect(graph, cell, bus, i, 0)
    previous = cell
  }
  for (let i = 0; i < outputs.length; i++) {
    if (packed && i === 0) connect(graph, bus, lamps[i])
    else connect(graph, previous, lamps[i], 0, i)
  }
  return blueprint(graph)
}
function makeAdder() {
  const seed = inscribeLogic.example('Full adder')
  return echoPattern('Full adder', seed, 4, 2, 1, 'Circle', true)
}
function expandedCopy(graph, block, x, y) {
  const nodes = structuredClone(block.nodes)
  const ids = new Map()
  for (const [i, node] of nodes.entries()) {
    ids.set(node.id, graph.next + i)
    node.id = graph.next + i
    node.x += x
    node.y += y
  }
  const wires = block.wires.map((w) => ({ ...w, from: ids.get(w.from), to: ids.get(w.to) }))
  return { nodes, wires }
}
function rotateCopies(graph, block, turns) {
  const copies = []
  const occupied = graph.nodes.slice()
  for (const turn of turns) {
    const copy = expandedCopy({ next: graph.next + copies.length * block.nodes.length }, block, 0, 0)
    for (const n of copy.nodes) {
      for (let i = 0; i < turn; i++) [n.x, n.y] = [-n.y, n.x]
      n.rotation = (n.rotation + turn) % 4
      if (occupied.some((other) => other.layer === n.layer && Math.hypot(other.x - n.x, other.y - n.y) < 100))
        throw Error('A rotated copy would overlap a rune. Move the selection outward.')
      occupied.push(n)
    }
    copies.push(copy)
  }
  return { nodes: copies.flatMap((c) => c.nodes), wires: copies.flatMap((c) => c.wires) }
}
if (typeof module !== 'undefined')
  module.exports = {
    blueprint,
    selectedBlueprint,
    echoPattern,
    makeAdder,
    checkSize,
    checkEdit,
    expandedCopy,
    rotateCopies,
  }
