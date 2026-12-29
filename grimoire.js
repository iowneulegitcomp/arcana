'use strict'
const applications = {
  AND: 'Combine two conditions to open a lock. NAND inverts the result.',
  OR: 'Accept either of two keys. NOR inverts the result.',
  NOT: 'Invert a switch before combining it with AND.',
  XOR: 'Use XOR for the sum bit and AND for the carry in a half adder.',
  XNOR: 'Compare two single bits for equality. XOR detects a mismatch.',
  NAND: 'Invert a conjunction. Connect both inputs to the same source to make NOT.',
  NOR: 'Invert a disjunction. Connect both inputs to the same source to make NOT.',
  Counter: 'Drive a Ring with the count or use Split to read its four bits.',
  Latch: 'Record an event until Reset. Both inputs high produce X.',
  Clock: 'Drive a Counter, Register or FlipFlop. Each pair of ticks makes a full cycle.',
  Register: 'Feed the sum of an Add back into the data input to accumulate a running total.',
  FlipFlop: 'Chain four cells on one Clock to make a shift register.',
  RAM: 'Write a value into one of 16 cells. Use a Counter to read them in order.',
  Via: 'Connect a clock on Solar to a counter on Tidal. Pick a destination in the inspector.',
  Lamp: 'Expose a result when sealing a formation. A lamp displays the complete word.',
  Input: 'Expose a control when sealing a formation. Click it to switch between 0 and 1.',
  Constant: 'Use a value from 0 to 15 as a comparison target or an operand.',
  Ring: 'Use a Counter for Count to fill the ring. Offset moves the start clockwise.',
  Add: 'Connect Sum to a Register and Carry to a warning lamp.',
  Greater: 'Compare a counter against a limit to trigger a timer.',
  Equal: 'Recognize an address or detect when a sequence reaches a particular number.',
  Bus: 'Join four switches into a word. Split reverses the operation.',
  Split: 'Extract bits from a word to drive separate lamps or selectors.',
  Mux: 'Choose between two arithmetic results. Demux routes a signal in the opposite direction.',
  Demux: 'Route one signal to one of two outputs. Chain two levels for four outputs.',
}
function grimoire() {
  const content = $('book-content')
  const types = [
    ...Object.keys(catalog),
    ...new Set([...Object.keys(builtIns), ...Object.keys(graph.templates)]),
  ]
  content.innerHTML =
    '<div class="line"><label>Rune<select id="entry">' +
    types.map((type) => '<option>' + escapeText(type) + '</option>').join('') +
    '</select></label><button id="use-rune">Place rune</button></div><div id="entry-detail"></div>'
  function describe() {
    const type = $('entry').value
    const block = graph.templates[type] || builtIns[type]
    const [inputs, outputs, description] = ports({ type, graph: block })
    const timing = memoryTypes.includes(type)
      ? 'Samples on ticks'
      : type === 'Clock'
        ? 'Alternates on ticks'
        : block
          ? 'Follows the enclosed circuit'
          : 'Updates immediately'
    const logic = groups['Logic gates'].includes(type)
    $('entry-detail').innerHTML =
      '<div class="title">' +
      icon(type) +
      escapeText(type) +
      '</div><p>' +
      escapeText(description) +
      '</p>' +
      '<div class="line">Inputs <span>' +
      escapeText(inputs.join(', ') || 'None') +
      '</span></div>' +
      '<div class="line">Outputs <span>' +
      escapeText(outputs.join(', ') || 'None') +
      '</span></div>' +
      '<div class="line">Timing <span>' +
      timing +
      '</span></div>' +
      '<p>' +
      escapeText(
        applications[type] ||
          formations[type]?.purpose ||
          'Place this seal and choose View formation to inspect its internal wiring.',
      ) +
      '</p>' +
      (logic ? '<div id="switches"></div><div id="law-result"></div>' : '')
    if (logic) {
      const signals = inputs.map(() => 0)
      const update = () => {
        $('law-result').innerHTML =
          '<p>Output ' + value(gate(type, signals)[0]) + '</p>' + truth({ type, inputs: signals })
      }
      for (const [i, name] of inputs.entries()) {
        const button = document.createElement('button')
        button.textContent = name + ' = 0'
        button.onclick = () => {
          signals[i] = 1 - signals[i]
          button.textContent = name + ' = ' + signals[i]
          update()
        }
        $('switches').append(button)
      }
      update()
    }
  }
  $('entry').onchange = describe
  $('use-rune').onclick = () => {
    $('grimoire').close()
    cancel()
    placing = $('entry').value
    tool = 'pointer'
    draw()
    message('Click the board to place ' + placing)
  }
  describe()
}
const exercises = [
  ['AND gate', 'Make both inputs high to light Q.', (g) => g.nodes.at(-1).outputs[0] === 1],
  [
    'Half adder',
    'Make 1 + 1 produce a carry and a zero sum.',
    (g) => g.nodes.at(-1).outputs[0] === 1 && g.nodes.at(-2).outputs[0] === 0,
  ],
  [
    'Full adder',
    'Add three ones. Sum and Carry should both light.',
    (g) => g.nodes.slice(-2).every((n) => n.outputs[0] === 1),
  ],
  [
    'SR latch',
    'Step with Set high. Turn Set off and step again to keep Q high.',
    (g) => g.tick >= 2 && g.nodes[0].value === 0 && g.nodes.at(-1).outputs[0] === 1,
  ],
  ['Layered counter', 'Step until the Astral lamp reads 3.', (g) => g.nodes.at(-1).outputs[0] === 3],
  [
    'Carry cascade',
    'Add a carry to 9 + 7. The nested seal should output 1 with a carry.',
    (g) => g.nodes.at(-2).outputs[0] === 1 && g.nodes.at(-1).outputs[0] === 1,
  ],
  [
    'Construct a rune',
    'Use the full-adder seed. Echo four times, bind Carry to Carry in, choose Circle and pack the words. Seal, then Inscribe.',
  ],
]
function lesson(index = 0) {
  const content = $('book-content')
  const [name, task, complete] = exercises[index]
  content.innerHTML =
    '<label>Exercise<select id="lesson">' +
    exercises.map(([n], i) => '<option value="' + i + '">' + escapeText(n) + '</option>').join('') +
    '</select></label><p>' +
    task +
    '</p><div id="practice"></div><div id="practice-tools"></div><p id="result" role="status"></p>'
  $('lesson').value = index
  $('lesson').onchange = (e) => lesson(Number(e.target.value))
  if (!complete) {
    $('practice-tools').innerHTML = '<button id="practice-forge">Construct rune</button>'
    $('practice-forge').onclick = () => {
      $('grimoire').close()
      startForge()
    }
    return
  }
  const g = freshProject(name)
  function update() {
    simulate(g, g.tick)
    $('practice').innerHTML = diagram(g)
    $('result').textContent = complete(g) ? 'Solved. Try the next exercise.' : 'Tick ' + g.tick
    $('result').className = complete(g) ? 'high' : ''
  }
  for (const n of g.nodes.filter((n) => n.type === 'Input')) {
    const button = document.createElement('button')
    button.textContent = n.label + ' = ' + n.value
    button.onclick = () => {
      n.value = 1 - n.value
      button.textContent = n.label + ' = ' + n.value
      update()
    }
    $('practice-tools').append(button)
  }
  const advance = document.createElement('button')
  advance.textContent = 'Step'
  advance.onclick = () => {
    simulate(g, ++g.tick, true)
    update()
  }
  $('practice-tools').append(advance)
  const next = document.createElement('button')
  next.textContent = 'Next exercise'
  next.onclick = () => lesson(index + 1)
  $('practice-tools').append(next)
  update()
}
$('book').onclick = () => {
  pause()
  grimoire()
  $('grimoire').showModal()
}
$('laws').onclick = grimoire
$('lessons').onclick = () => lesson()
$('close-book').onclick = () => $('grimoire').close()
