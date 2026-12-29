'use strict'
const formationLogic = typeof module !== 'undefined' ? require('./logic') : { example, addNode, connect }
// Each recipe builds an editable example. The same wiring becomes a reusable rune.
const formations = {
  'Three-key lock': {
    purpose: 'Unlocks only for the key pattern 101.',
    try: 'Click C to unlock. Toggle B to lock it again.',
    build(node, link) {
      const a = node('Input', -260, -140, 'A', 1)
      const b = node('Input', -260, 0, 'B')
      const c = node('Input', -260, 140, 'C')
      const invert = node('NOT', -100, 0)
      const pair = node('AND', 45, -80)
      const match = node('AND', 190, 0)
      link(b, invert)
      link(a, pair)
      link(invert, pair, 1)
      link(pair, match)
      link(c, match, 1)
      link(match, node('Lamp', 340, 0, 'Unlocked'))
    },
  },
  'Parity alarm': {
    purpose: 'Detects an odd number of active bits across four inputs.',
    try: 'Click any bit to raise the alarm. Flip another bit to silence it.',
    build(node, link) {
      const bits = [0, 1, 2, 3].map((i) => node('Input', -230, 240 - i * 160, 'Bit ' + i))
      const upper = node('XOR', -55, -120)
      const lower = node('XOR', -55, 120)
      const parity = node('XOR', 100, 0)
      link(bits[3], upper)
      link(bits[2], upper, 1)
      link(bits[1], lower)
      link(bits[0], lower, 1)
      link(upper, parity)
      link(lower, parity, 1)
      link(parity, node('Lamp', 260, 0, 'Odd'))
    },
  },
  'Shift register': {
    purpose: 'Moves a bit through four memory cells on each rising edge.',
    try: 'Step once, turn Data off, then Run. Watch the 1 travel from Q0 to Q3.',
    build(node, link) {
      const data = node('Input', -340, -70, 'Data', 1)
      const clock = node('Clock', -340, 110)
      let previous = data
      for (let i = 0; i < 4; i++) {
        const x = -185 + i * 160
        const cell = node('FlipFlop', x, -50, 'D' + i)
        link(previous, cell)
        link(clock, cell, 1)
        link(cell, node('Lamp', x, -230, 'Q' + i))
        previous = cell
      }
    },
  },
  'Rune sequencer': {
    purpose: 'Cycles a single active signal through four outputs using a counter and two selector bits.',
    try: 'Run to cycle through the lamps. Toggle Hold to freeze the pattern.',
    build(node, link) {
      const clock = node('Clock', -350, -110)
      const hold = node('Input', -350, 110, 'Hold')
      const enabled = node('NOT', -220, 110)
      const pulse = node('AND', -220, -110)
      const count = node('Counter', -85, -110)
      const split = node('Split', -85, 110)
      const one = node('Constant', 55, -210, 'One', 1)
      const selector = node('Demux', 55, 0)
      link(hold, enabled)
      link(clock, pulse)
      link(enabled, pulse, 1)
      link(pulse, count)
      link(count, split)
      link(one, selector)
      link(split, selector, 1, 1)
      for (let i = 0; i < 2; i++) {
        const branch = node('Demux', 195, i ? 135 : -135)
        link(selector, branch, 0, i)
        link(split, branch, 1, 0)
        for (let j = 0; j < 2; j++) {
          const index = 2 * i + j
          link(branch, node('Lamp', 335, -240 + 160 * index, 'Stage ' + index), 0, j)
        }
      }
    },
  },
  'Memory vault': {
    purpose: 'Stores a 4-bit word at either of two addresses. A Via carries the readout to Tidal.',
    try: 'Step to store 9. Turn Write off, switch Address, then switch back to read 9.',
    build(node, link) {
      const address = node('Input', -270, -240, 'Address')
      const data = node('Constant', -270, -80, 'Data', 9)
      const write = node('Input', -270, 80, 'Write', 1)
      const clock = node('Clock', -270, 240)
      const ram = node('RAM', -70, 0)
      const via = node('Via', 90, 0)
      const lamp = node('Lamp', 250, 0, 'Readout', 0, 1)
      ;[address, data, write, clock].forEach((source, i) => link(source, ram, i))
      link(ram, via)
      link(via, lamp)
    },
  },
  'Four-mode ALU': {
    purpose: 'Two mode bits select addition, equality, greater-than or the low four bits of A + B + 1.',
    try: 'Set Mode 1 and Mode 0 to 00 for sum, 01 for equal, 10 for greater, or 11 for sum + 1. Select A or B to change its value.',
    build(node, link) {
      const a = node('Constant', -350, -240, 'A', 9)
      const b = node('Constant', -350, -80, 'B', 7)
      const low = node('Input', -350, 80, 'Mode 0')
      const high = node('Input', -350, 240, 'Mode 1')
      const sum = node('Add', -180, -240)
      const equal = node('Equal', -180, -80)
      const greater = node('Greater', -180, 80)
      const extra = node('Add', -20, 240, 'Increment')
      const one = node('Constant', -180, 240, 'One', 1)
      for (const operation of [sum, equal, greater]) {
        link(a, operation)
        link(b, operation, 1)
      }
      link(sum, extra)
      link(one, extra, 1)
      const upper = node('Mux', 115, -145)
      const lower = node('Mux', 115, 115)
      const result = node('Mux', 245, 0)
      link(sum, upper)
      link(equal, upper, 1)
      link(greater, lower)
      link(extra, lower, 1)
      link(low, upper, 2)
      link(low, lower, 2)
      link(upper, result)
      link(lower, result, 1)
      link(high, result, 2)
      link(result, node('Lamp', 380, 0, 'Result'))
      link(sum, node('Lamp', 380, -240, 'Sum carry'), 0, 1)
    },
  },
}

function buildExample(name) {
  const graph = formationLogic.example('Blank')
  graph.name = name
  function node(type, x, y, label = type, value = 0, layer = 0) {
    const rune = formationLogic.addNode(graph, type, x, y, label, layer)
    rune.value = value
    return rune
  }
  formations[name].build(node, (...args) => formationLogic.connect(graph, ...args))
  return graph
}
function formationTemplate(name) {
  const { nodes, wires } = buildExample(name)
  // Expose the demo's word sources and clocks as input ports on the reusable version.
  for (const n of nodes) {
    if (n.type === 'Clock' || (n.type === 'Constant' && n.label !== 'One')) {
      n.type = 'Input'
      n.value = 0
    }
  }
  return { nodes, wires }
}
if (typeof module !== 'undefined') {
  module.exports = { formations, buildExample, formationTemplate }
}
