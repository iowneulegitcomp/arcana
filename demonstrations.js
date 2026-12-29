'use strict'
const demoLogic =
  typeof module === 'undefined'
    ? { addNode, connect, example, makeAdder }
    : {
        ...require('./logic'),
        ...require('./constructor'),
      }
const demonstrations = {
  'Layered counter': {
    purpose: 'Pass a clock, a count and a reset across three planes.',
    try: 'Step to count. Isolate Tidal to see the counter. Switch to Astral to inspect the result.',
    build(g, node, wire) {
      const clock = node('Clock', -280, -100)
      const reset = node('Input', -280, 100, 'Reset')
      const clockVia = node('Via', -145, -100)
      const resetVia = node('Via', -145, 100)
      const counter = node('Counter', 0, 0, 'Count', 1)
      const exit = node('Via', 140, 0, 'To Astral', 1)
      wire(clock, clockVia)
      wire(reset, resetVia)
      wire(clockVia, counter)
      wire(resetVia, counter, 1)
      wire(counter, exit)
      wire(exit, node('Lamp', 280, 0, 'Total', 2))
    },
  },
  'Carry cascade': {
    purpose: 'Add two words with a generated chain of four full adders.',
    try: '9 + 7 gives 0 with carry 1. Click Carry in to add one. Select the seal and open View formation to trace its stages.',
    build(g, node, wire) {
      g.templates['Word sum'] = demoLogic.makeAdder()
      const a = node('Constant', -220, -160, 'A')
      const b = node('Constant', -220, 0, 'B')
      a.value = 9
      b.value = 7
      const carry = node('Input', -220, 160, 'Carry in')
      const sum = node('Word sum', 0, 0)
      wire(a, sum)
      wire(b, sum, 1)
      wire(carry, sum, 2)
      wire(sum, node('Lamp', 220, -90, 'Sum'))
      wire(sum, node('Lamp', 220, 90, 'Carry'), 0, 1)
    },
  },
  'Astral wheel': {
    purpose: '101 runes record which of twelve sectors the clock has visited.',
    try: 'Run to visit each sector. Select an outer input to disable it. Toggle the central Reset and step to clear the record.',
    build(g, node, wire) {
      const clock = node('Clock', -125, 0)
      const reset = node('Input', 0, 125, 'Reset')
      const counter = node('Counter', 0, 0)
      const bridge = node('Via', 125, 0, 'Signal')
      const clear = node('Via', 0, -125, 'Clear')
      wire(clock, counter)
      wire(reset, counter, 1)
      wire(counter, bridge)
      wire(reset, clear)
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6 - Math.PI / 2
        function site(type, radius, delta, label, layer = 1) {
          const n = node(
            type,
            Math.round(radius * Math.cos(angle + delta)),
            Math.round(radius * Math.sin(angle + delta)),
            label,
            layer,
          )
          n.angle = angle
          return n
        }
        const index = site('Constant', 435, -0.13, 'Index ' + i)
        index.value = i + 1
        const compare = site('Equal', 435, 0.13, 'Match ' + i)
        const enabled = site('Input', 850, 0.12, 'Enable ' + i)
        enabled.rotation = 2
        enabled.value = 1
        const gate = site('AND', 575, 0, 'Active ' + i)
        const memory = site('Latch', 710, -0.1, 'Visited ' + i)
        const pulse = site('OR', 710, 0.1, 'Past ' + i)
        const light = site('Lamp', 850, -0.12, 'Record ' + i)
        const point = site('Ring', 575, -0.22, 'Mark ' + i)
        wire(bridge, compare)
        wire(index, compare, 1)
        wire(compare, gate)
        wire(enabled, gate, 1)
        wire(gate, point)
        wire(index, point, 1)
        wire(gate, memory)
        wire(clear, memory, 1)
        wire(gate, pulse)
        wire(memory, pulse, 1)
        wire(pulse, light)
      }
    },
  },
}
function buildDemo(name) {
  const g = demoLogic.example('Blank')
  g.name = name
  demonstrations[name].build(
    g,
    (...args) => demoLogic.addNode(g, ...args),
    (...args) => demoLogic.connect(g, ...args),
  )
  return g
}
if (typeof module !== 'undefined') module.exports = { buildDemo, demonstrations }
