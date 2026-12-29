const assert = require('node:assert/strict')
const { example, simulate, addNode, connect, gate, reset } = require('./logic')
for (const name of ['Half adder', 'Full adder', 'AND gate']) {
  const graph = example(name)
  const inputs = graph.nodes.filter((n) => n.type === 'Input')
  const lamps = graph.nodes.filter((n) => n.type === 'Lamp')
  for (let mask = 0; mask < 2 ** inputs.length; mask++) {
    inputs.forEach((n, i) => (n.value = (mask >> i) & 1))
    simulate(graph, 0)
    const sum = inputs.reduce((s, n) => s + n.value, 0)
    assert.deepEqual(
      lamps.map((n) => n.outputs[0]),
      name === 'AND gate' ? [sum >> 1] : [sum & 1, sum >> 1],
    )
  }
}
const counter = example('Counter')
for (let tick = 1; tick <= 36; tick++) {
  simulate(counter, tick, true)
  assert.equal(counter.nodes[0].q, Math.ceil(tick / 2) % 16)
}
const latch = example('SR latch')
for (const [set, clear, expected] of [
  [1, 0, 1],
  [0, 0, 1],
  [1, 1, null],
  [0, 0, null],
  [0, 1, 0],
]) {
  latch.nodes[0].value = set
  latch.nodes[1].value = clear
  simulate(latch, 0, true)
  assert.equal(latch.nodes[2].q, expected)
}
const graph = example('Blank')
const inverter = addNode(graph, 'NOT', 0, 0)
connect(graph, inverter, inverter)
simulate(graph, 0)
assert.equal(inverter.outputs[0], null)
assert.deepEqual(gate('AND', [null, 0]), [0])
assert.deepEqual(gate('OR', [null, 1]), [1])
for (let i = 0; i < 16; i++) {
  assert.deepEqual(gate('Bus', gate('Split', [i])), [i])
  for (let j = 0; j < 16; j++) assert.deepEqual(gate('Add', [i, j]), [(i + j) % 16, (i + j) >> 4])
}
reset(latch)
graph.templates.Memory = latch
const a = addNode(graph, 'Memory', 0, 0)
const b = addNode(graph, 'Memory', 0, 0)
const source = addNode(graph, 'Input', 0, 0)
source.value = 1
connect(graph, source, a)
simulate(graph, 1, true)
assert.equal(a.outputs[0], 1)
assert.equal(b.outputs[0], 0)
const { formations, buildExample, formationTemplate } = require('./formations')
function runDemo(name, values, tick = 0) {
  const demo = buildExample(name)
  for (const n of demo.nodes) if (Object.hasOwn(values, n.label)) n.value = values[n.label]
  simulate(demo, 0)
  for (let t = 1; t <= tick; t++) simulate(demo, t, true)
  return demo.nodes.filter((n) => n.type === 'Lamp').map((n) => n.outputs[0])
}
for (let mask = 0; mask < 16; mask++) {
  const bits = [0, 1, 2, 3].map((i) => (mask >> i) & 1)
  const [A, B, C] = bits
  assert.deepEqual(runDemo('Three-key lock', { A, B, C }), [Number((mask & 7) === 5)])
  assert.deepEqual(runDemo('Parity alarm', Object.fromEntries(bits.map((bit, i) => ['Bit ' + i, bit]))), [
    bits.reduce((a, b) => a ^ b),
  ])
  assert.deepEqual(
    runDemo('Rune sequencer', {}, mask),
    [0, 1, 2, 3].map((i) => Number(i === Math.ceil(mask / 2) % 4)),
  )
  assert.deepEqual(runDemo('Rune sequencer', { Hold: 1 }, mask), [1, 0, 0, 0])
}
for (let A = 0; A < 16; A++)
  for (let B = 0; B < 16; B++) {
    const expected = [(A + B) % 16, Number(A === B), Number(A > B), (A + B + 1) % 16]
    for (let mode = 0; mode < 4; mode++) {
      assert.deepEqual(runDemo('Four-mode ALU', { A, B, 'Mode 0': mode & 1, 'Mode 1': mode >> 1 }), [
        expected[mode],
        (A + B) >> 4,
      ])
    }
  }
const shift = buildExample('Shift register')
for (let t = 1; t <= 9; t++) {
  simulate(shift, t, true)
  shift.nodes[0].value = 0
  assert.deepEqual(
    shift.nodes.filter((n) => n.type === 'Lamp').map((n) => n.outputs[0]),
    [0, 1, 2, 3].map((i) => Number(i === Math.floor((t - 1) / 2))),
  )
}
const vault = buildExample('Memory vault')
simulate(vault, 1, true)
vault.nodes.find((n) => n.label === 'Write').value = 0
for (const address of [1, 0]) {
  vault.nodes.find((n) => n.label === 'Address').value = address
  simulate(vault, 2, true)
  assert.equal(vault.nodes.find((n) => n.type === 'Lamp').outputs[0], address ? 0 : 9)
}
for (const name of Object.keys(formations)) {
  const demo = buildExample(name)
  const block = example('Blank')
  block.templates[name] = formationTemplate(name)
  const instance = addNode(block, name, 0, 0)
  const controls = demo.nodes.filter(
    (n) => ['Input', 'Clock', 'Constant'].includes(n.type) && n.label !== 'One',
  )
  assert.ok(controls.length <= 4)
  const sources = controls.map((n, i) => {
    const source = addNode(block, n.type, 0, 0)
    source.value = n.value
    connect(block, source, instance, i)
    return source
  })
  for (let t = 0; t < 10; t++) {
    simulate(demo, t, t > 0)
    simulate(block, t, t > 0)
    assert.deepEqual(
      instance.outputs,
      demo.nodes.filter((n) => n.type === 'Lamp').map((n) => n.outputs[0]),
    )
  }
}
const { advanceRing, litMarks } = require('./logic')
const dial = example('Blank')
assert.equal(dial.ring.count, 12)
assert.equal(litMarks(dial).size, 0)
dial.ring.count = 4
dial.ring.manual = [2]
advanceRing(dial.ring)
assert.deepEqual(litMarks(dial), new Set([0, 2]))
dial.ring.automatic = true
for (let tick = 1; tick <= 4; tick++) {
  simulate(dial, tick, true)
  assert.equal(dial.ring.progress, (tick + 1) % 5)
}
assert.deepEqual(litMarks(dial), new Set([2]))
const driven = example('Ring counter')
for (let tick = 1; tick <= 32; tick++) {
  simulate(driven, tick, true)
  assert.equal(litMarks(driven).size, Math.min(12, Math.ceil(tick / 2) % 16))
}
const signal = example('Blank')
const sink = addNode(signal, 'Ring', 0, 0)
const length = addNode(signal, 'Constant', 0, 0)
const start = addNode(signal, 'Constant', 0, 0)
length.value = 3
start.value = 11
connect(signal, length, sink)
connect(signal, start, sink, 1)
simulate(signal, 0)
assert.deepEqual(litMarks(signal), new Set([11, 0, 1]))
const { snapPoint, routePath, routeTypes } = require('./geometry')
for (const [type, expected] of Object.entries({
  AND: '0001',
  OR: '0111',
  XOR: '0110',
  XNOR: '1001',
  NAND: '1110',
  NOR: '1000',
})) {
  for (let i = 0; i < 4; i++) assert.equal(gate(type, [i >> 1, i & 1])[0], Number(expected[i]))
  assert.equal(gate(type, [null, null])[0], null)
}
assert.deepEqual(
  [0, 1, null].map((v) => gate('NOT', [v])[0]),
  [1, 0, null],
)
const timing = example('Blank')
const data = addNode(timing, 'Input', 0, 0)
const unknown = addNode(timing, 'NOT', 0, 0)
const flip = addNode(timing, 'FlipFlop', 0, 0)
data.value = 1
connect(timing, unknown, unknown)
connect(timing, data, flip)
connect(timing, unknown, flip, 1)
simulate(timing, 1, true)
connect(timing, data, flip, 1)
simulate(timing, 2, true)
assert.equal(flip.q, 0)
data.value = 0
simulate(timing, 3, true)
data.value = 1
simulate(timing, 4, true)
assert.equal(flip.q, 1)
const feedback = example('Blank')
const both = addNode(feedback, 'AND', 0, 0)
const invert = addNode(feedback, 'NOT', 0, 0)
connect(feedback, invert, both)
connect(feedback, both, invert)
simulate(feedback, 0)
assert.equal(invert.outputs[0], 1)
feedback.nodes.reverse()
simulate(feedback, 0)
assert.equal(invert.outputs[0], 1)
const long = example('Blank')
let tail = addNode(long, 'Input', 0, 0)
for (let i = 0; i < 9999; i++) {
  const next = addNode(long, 'NOT', 0, 0)
  long.wires.push({ from: tail.id, to: next.id, input: 0, output: 0 })
  tail = next
}
long.nodes.reverse()
simulate(long, 0)
assert.equal(tail.outputs[0], 1)
const previous = structuredClone(timing.wires)
assert.throws(() => connect(timing, flip, data))
assert.throws(() => connect(timing, data, flip, 2))
assert.deepEqual(timing.wires, previous)
const other = addNode(timing, 'Lamp', 100, 0, 'Tidal', 1)
assert.throws(() => connect(timing, data, other))
assert.deepEqual(snapPoint({ x: 179, y: 2 }), { x: 180, y: 0 })
for (const route of routeTypes) {
  const path = routePath({ x: 120, y: 10 }, { x: -55, y: 60 }, route)
  assert.ok(path.startsWith('M120 10') && path.endsWith('-55 60'))
}
const { makeAdder, echoPattern, selectedBlueprint, expandedCopy } = require('./constructor')
const pattern = makeAdder()
assert.deepEqual(pattern, makeAdder())
const seed = example('Full adder')
for (const times of [0, 1.5, 33, -1, NaN])
  assert.throws(() => echoPattern('Full adder', seed, times, 2, 1, 'Circle'))
assert.throws(() => echoPattern('Full adder', seed, 4, 3, 1, 'Circle'))
const generated = example('Blank')
generated.templates.Sum = pattern
const adder = addNode(generated, 'Sum', 0, 0)
const operands = ['Constant', 'Constant', 'Input'].map((type, i) => {
  const n = addNode(generated, type, -200, 150 * i)
  connect(generated, n, adder, i)
  return n
})
let checked = 0
for (let x = 0; x < 16; x++)
  for (let y = 0; y < 16; y++)
    for (let carry = 0; carry <= 1; carry++) {
      operands[0].value = x
      operands[1].value = y
      operands[2].value = carry
      simulate(generated, 0)
      assert.deepEqual(adder.outputs, [(x + y + carry) & 15, (x + y + carry) >> 4])
      checked++
    }
assert.equal(checked, 512)
const selected = example('Half adder')
const ids = selected.nodes.map((n) => n.id)
assert.throws(() => selectedBlueprint(selected, ids.slice(1), new Set(ids)))
const smallSeal = selectedBlueprint(selected, ids, new Set([ids[1], ids[4]]))
assert.deepEqual(
  smallSeal.nodes.filter((n) => n.type === 'Input').map((n) => n.label),
  ['B'],
)
const expansion = expandedCopy(selected, smallSeal, 1000, 0)
assert.ok(expansion.nodes.every((n) => n.id >= selected.next))
assert.ok(expansion.wires.every((w) => w.from >= selected.next && w.to >= selected.next))
const { rotateCopies } = require('./constructor')
const quadrant = example('Blank')
const first = addNode(quadrant, 'Input', 190, 150)
const last = addNode(quadrant, 'Lamp', 320, 150)
connect(quadrant, first, last)
const repeats = rotateCopies(quadrant, quadrant, [1, 2, 3])
assert.equal(repeats.nodes.length, 6)
assert.equal(repeats.wires.length, 3)
assert.deepEqual([repeats.nodes[0].x, repeats.nodes[0].y], [-150, 190])
assert.throws(() => rotateCopies(quadrant, quadrant, [1, 1]))
assert.equal(quadrant.nodes.length, 2)
console.log('ARCANA logic, formation, ring and routing checks passed')
console.log('Generated four-bit adder: ' + checked + '/512 cases passed')
const { buildDemo } = require('./demonstrations')
const layered = buildDemo('Layered counter')
simulate(layered, 1, true)
assert.equal(layered.nodes.at(-1).outputs[0], 1)
const cascade = buildDemo('Carry cascade')
simulate(cascade, 0)
assert.deepEqual(
  cascade.nodes.slice(-2).map((n) => n.outputs[0]),
  [0, 1],
)
const wheel = buildDemo('Astral wheel')
assert.equal(wheel.nodes.length, 101)
for (let t = 1; t <= 24; t++) {
  simulate(wheel, t, true)
  const stage = Math.ceil(t / 2)
  assert.deepEqual(litMarks(wheel), new Set([stage % 12]))
  assert.equal(wheel.nodes.filter((n) => n.type === 'Lamp' && n.outputs[0]).length, stage)
}
wheel.nodes.find((n) => n.label === 'Reset').value = 1
simulate(wheel, 25, true)
assert.equal(wheel.nodes.filter((n) => n.type === 'Lamp' && n.outputs[0]).length, 0)
assert.equal(litMarks(wheel).size, 0)
console.log('Layered counter, carry cascade and 101-rune wheel passed')
const { validate, encodeBoard } = require('./storage')
layered.tick = 1
wheel.tick = 25
vault.tick = 2
for (const board of [layered, cascade, wheel, generated, vault]) {
  const encoded = encodeBoard(board)
  const restored = validate(JSON.parse(encoded))
  assert.equal(encodeBoard(restored), encoded)
  assert.deepEqual(
    restored.nodes.map((n) => n.outputs),
    board.nodes.map((n) => n.outputs),
  )
}
const legacy = example('Half adder')
delete legacy.ring
assert.equal(validate(legacy).ring.count, 12)
const bad = structuredClone(layered)
bad.wires.push({ ...bad.wires[0] })
assert.throws(() => validate(bad))
assert.throws(() => validate({ ...layered, version: 2 }))
assert.throws(() => validate({ ...layered, ring: { count: 0 } }))
const broken = structuredClone(layered)
broken.wires[0].to = 99
assert.throws(() => validate(broken))
console.log('Five round trips, legacy migration and malformed board checks passed')
const { checkEdit } = require('./constructor')
const { findUnknown } = require('./logic')
const large = example('Blank')
large.nodes = Array.from({ length: 4000 }, (_, i) => ({ id: i + 1 }))
assert.doesNotThrow(() => checkEdit(large))
assert.throws(() => checkEdit(large, [{ id: 4001 }]))
assert.throws(() => checkEdit(large, [], { Test: pattern }))
assert.equal(large.nodes.length, 4000)
assert.deepEqual(
  findUnknown(graph).map((i) => i.path),
  ['NOT'],
)
const conflict = example('SR latch')
conflict.nodes[1].value = 1
simulate(conflict, 1, true)
assert.ok(findUnknown(conflict).some((i) => i.reason === 'Set and Reset are both high.'))
console.log('Edit limits and signal diagnostics passed')
