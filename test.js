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
console.log('ARCANA logic checks passed')
