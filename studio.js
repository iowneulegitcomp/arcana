'use strict'
// The construction dialog edits a detached pattern until Inscribe commits it.
let draft = null
let innerPath = []
function diagram(block, animated = false) {
  const nodes = new Map(block.nodes.map((n) => [n.id, n]))
  const xs = block.nodes.map((n) => n.x)
  const ys = block.nodes.map((n) => n.y)
  const x = Math.min(...xs) - 85,
    y = Math.min(...ys) - 85
  const w = Math.max(...xs) - x + 85,
    h = Math.max(...ys) - y + 85
  const wires = block.wires
    .map((wire) => {
      const a = nodes.get(wire.from),
        b = nodes.get(wire.to)
      const path = routePath(port(a, 1, wire.output), port(b, 0, wire.input), wire.route)
      const color = signal(a.outputs[wire.output])
      return `<path class="${color}" d="${path}" fill="none" stroke="currentColor" stroke-width="2.4" pathLength="1"/>`
    })
    .join('')
  const runes = block.nodes.map((n) => drawNode(n, false)).join('')
  return `<svg class="diagram ${animated ? 'inscribing' : ''}" viewBox="${x} ${y} ${w} ${h}" aria-label="Formation diagram">${wires}${runes}</svg>`
}
function invalidateDraft() {
  draft = null
  $('inscribe').disabled = true
  $('preview').innerHTML = ''
  $('forge-message').textContent = ''
}
function startForge(manual = false) {
  pause()
  cancel()
  invalidateDraft()
  $('forge-title').textContent = manual ? 'Seal a formation' : 'Construct a rune'
  $('seal-name').value = manual ? '' : 'Four-bit adder'
  const pattern = $('pattern')
  if (manual) {
    const terminals = graph.nodes.filter((n) => selected.includes(n.id) && ['Input', 'Lamp'].includes(n.type))
    pattern.innerHTML =
      '<p>Choose the exposed ports. Unchecked inputs become constants. Unchecked lamps stay inside.</p><div class="port-list">' +
      terminals
        .map(
          (n) =>
            `<label><input type="checkbox" value="${n.id}" checked>${n.type === 'Input' ? 'In' : 'Out'} · ${escapeText(n.label)}</label>`,
        )
        .join('') +
      '</div>'
  } else {
    const seeds = { ...builtIns, ...graph.templates }
    pattern.innerHTML = `<div class="ingredients">
      <label>Seed<select id="seed">${Object.keys(seeds)
        .map((name) => '<option>' + escapeText(name) + '</option>')
        .join('')}</select></label>
      <label>Echo<input id="echo" type="number" value="4" min="1" max="32" step="1"></label>
      <label>Align<select id="align"><option>Circle</option><option>Line</option></select></label>
      <label>Bind output<select id="bind-out"></select></label>
      <label>To next input<select id="bind-in"></select></label>
      <label id="packing"><input id="packed" type="checkbox" checked>Pack 4-bit words</label>
    </div>
    <p>Each stage feeds the next. Other inputs are shared. Packed words split across four stages and combine their sums.</p>`
    $('seed').value = 'Full adder'
    const chooseSeed = () => {
      const name = $('seed').value
      const [inputs, outputs] = ports({ graph: seeds[name] })
      const options = (list) => list.map((v, i) => `<option value="${i}">${escapeText(v)}</option>`).join('')
      $('bind-in').innerHTML = options(inputs)
      $('bind-out').innerHTML = options(outputs)
      const isAdder = name === 'Full adder'
      $('bind-in').value = inputs.length - 1
      $('bind-out').value = outputs.length - 1
      $('packing').hidden = !isAdder
      $('packed').checked = isAdder
      $('seal-name').value = isAdder ? 'Four-bit adder' : 'Echo of ' + name.slice(0, 10)
    }
    $('seed').onchange = chooseSeed
    chooseSeed()
    $('echo').oninput = () => {
      if (Number($('echo').value) !== 4) $('packed').checked = false
    }
  }
  pattern.oninput = invalidateDraft
  pattern.onchange = invalidateDraft
  $('seal').onclick = () => {
    invalidateDraft()
    try {
      let block
      if (manual) {
        const exposed = new Set(
          [...pattern.querySelectorAll('input:checked')].map((input) => Number(input.value)),
        )
        block = selectedBlueprint(graph, selected, exposed)
      } else {
        const name = $('seed').value
        block = echoPattern(
          name,
          graph.templates[name] || builtIns[name],
          Number($('echo').value),
          Number($('bind-in').value),
          Number($('bind-out').value),
          $('align').value,
          $('packed').checked,
        )
      }
      simulate(block, graph.tick)
      const [inputs, outputs] = ports({ graph: block })
      const preview = diagram(block, true)
      $('preview').innerHTML = preview
      $('forge-message').textContent =
        inputs.join(', ') + ' → ' + outputs.join(', ') + ' · ' + checkSize(block) + ' runes'
      draft = blueprint(block)
      $('inscribe').disabled = false
    } catch (error) {
      $('forge-message').textContent = error.message
    }
  }
  $('forge').showModal()
}
$('construct').onclick = () => startForge()
$('exit-forge').onclick = () => $('forge').close()
$('inscribe').onclick = () => {
  const name = $('seal-name').value.trim()
  if (!draft) return
  if (
    !/^[a-z][a-z0-9 _-]{0,17}$/i.test(name) ||
    name in catalog ||
    name in graph.templates ||
    name in builtIns
  ) {
    $('forge-message').textContent = 'Choose a unique name of up to 18 letters, numbers or spaces.'
    return
  }
  try {
    checkEdit(graph, [], { ...graph.templates, [name]: draft })
  } catch (error) {
    $('forge-message').textContent = error.message
    return
  }
  checkpoint()
  graph.templates[name] = draft
  $('forge').close()
  palette()
  placing = name
  tool = 'pointer'
  render()
  message('Click the board to place ' + name)
}
function openInside(n) {
  pause()
  innerPath = [n]
  displayInside()
  $('interior').showModal()
}
function displayInside() {
  const block = innerPath.at(-1).graph
  $('path').textContent = innerPath.map((n) => n.label).join(' / ')
  $('inside-board').innerHTML = diagram(block)
  $('up').disabled = innerPath.length === 1
  $('inner-detail').textContent = 'Select a rune to see its signals. Select a seal to go deeper.'
  $('inside-board').onclick = (e) => {
    const target = e.target.closest('.rune')
    if (!target) return
    const n = block.nodes.find((n) => n.id === Number(target.dataset.id))
    if (n.graph) {
      innerPath.push(n)
      displayInside()
      return
    }
    const [inputs, outputs] = ports(n)
    const details = inputs.map((label, i) => label + ' = ' + display(n.inputs[i]))
    details.push(...outputs.map((label, i) => label + ' = ' + display(n.outputs[i])))
    $('inner-detail').textContent = n.label + ' · ' + details.join('   /   ')
  }
}
$('up').onclick = () => {
  innerPath.pop()
  displayInside()
}
$('exit-interior').onclick = () => $('interior').close()
$('expand').onclick = () => {
  const block = innerPath.at(-1).graph
  const copy = expandedCopy(
    graph,
    block,
    Math.max(0, ...graph.nodes.map((n) => n.x)) - Math.min(...block.nodes.map((n) => n.x)) + 180,
    0,
  )
  for (const n of copy.nodes) {
    if (n.type === 'Input') n.value = Number(Boolean(n.outputs[0]))
  }
  try {
    insertBlock(copy)
  } catch (error) {
    $('inner-detail').textContent = error.message
    return
  }
  $('interior').close()
  $('isolate').checked = false
  draw()
}
