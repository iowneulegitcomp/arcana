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
console.log('ARCANA logic, formation and ring checks passed')
