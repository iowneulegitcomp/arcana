'use strict'
const { example, addNode, simulate } = require('./logic')
const { performance } = require('node:perf_hooks')
function workload(size, dense) {
  const graph = example('Blank')
  const source = addNode(graph, 'Clock', 0, 0)
  for (let i = 1; i < size; i++) {
    const gate = addNode(graph, dense ? 'XOR' : 'NOT', 0, 0)
    graph.wires.push({ from: i, to: gate.id, input: 0, output: 0 })
    if (dense) graph.wires.push({ from: source.id, to: gate.id, input: 1, output: 0 })
  }
  graph.nodes.reverse()
  return graph
}
for (const size of [100, 1000, 10000]) {
  for (const dense of [false, true]) {
    const graph = workload(size, dense)
    const times = []
    const tag = size + ' ' + (dense ? 'dense' : 'sparse')
    try {
      for (let i = 0; i < 65; i++) {
        const start = performance.now()
        simulate(graph, i, true)
        if (i >= 15) times.push(performance.now() - start)
      }
      times.sort((a, b) => a - b)
      console.log(tag + ' p50 ' + times[24].toFixed(3) + ' ms p95 ' + times[47].toFixed(3) + ' ms')
    } catch (err) {
      console.log(tag + ' ' + err.message)
    }
  }
}
