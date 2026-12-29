'use strict'
const persistenceLogic =
  typeof module === 'undefined' ? { catalog, ports, simulate, maxMarks, newRing } : require('./logic')
const persistenceRoutes = typeof module === 'undefined' ? routeTypes : require('./geometry').routeTypes
function validate(root) {
  const { catalog, ports, simulate, maxMarks, newRing } = persistenceLogic
  if (root.version !== undefined && root.version !== 1) throw Error('Unsupported circuit version')
  root.ring ??= newRing()
  const integer = (v, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= 0 && v <= max
  const word = (v) => v === null || integer(v, 15)
  const validName = (v) =>
    typeof v === 'string' &&
    v.length > 0 &&
    v.length <= 64 &&
    !Object.hasOwn(Object.prototype, v) &&
    v !== 'current'
  let count = 0
  function check(g, depth) {
    if (depth > 12 || !Array.isArray(g.nodes) || !Array.isArray(g.wires) || (count += g.nodes.length) > 4000)
      throw Error()
    const nodes = new Map()
    for (const n of g.nodes) {
      if (
        !integer(n.id) ||
        nodes.has(n.id) ||
        !validName(n.type) ||
        typeof n.label !== 'string' ||
        n.label.length > 20 ||
        !Number.isFinite(n.x) ||
        !Number.isFinite(n.y) ||
        Math.abs(n.x) > 1e6 ||
        Math.abs(n.y) > 1e6 ||
        !integer(n.layer, 2) ||
        !integer(n.rotation, 3) ||
        (n.angle !== undefined && (!Number.isFinite(n.angle) || Math.abs(n.angle) > Math.PI * 2)) ||
        !word(n.value) ||
        !word(n.q) ||
        !word(n.edge) ||
        !Array.isArray(n.ram) ||
        n.ram.length !== 16 ||
        !n.ram.every(word)
      )
        throw Error()
      if (n.type === 'Via' ? !integer(n.target, 2) || n.target === n.layer : n.target !== undefined)
        throw Error()
      if (n.private !== undefined && (n.type !== 'Lamp' || typeof n.private !== 'boolean')) throw Error()
      if (Object.hasOwn(catalog, n.type)) {
        if (n.graph || (n.type === 'Input' && !integer(n.value, 1))) throw Error()
      } else {
        check(n.graph, depth + 1)
        if (
          ports(n)
            .slice(0, 2)
            .some((list) => !list.length || list.length > 4)
        )
          throw Error()
      }
      nodes.set(n.id, n)
    }
    const driven = new Set()
    for (const w of g.wires) {
      const from = nodes.get(w.from),
        to = nodes.get(w.to)
      const destination = w.to + ':' + w.input
      if (
        !from ||
        !to ||
        !integer(w.input, ports(to)[0].length - 1) ||
        !integer(w.output, ports(from)[1].length - 1) ||
        (w.route !== undefined && !persistenceRoutes.includes(w.route)) ||
        driven.has(destination) ||
        (from.target ?? from.layer) !== to.layer
      )
        throw Error()
      driven.add(destination)
    }
  }
  if (
    !validName(root.name) ||
    !integer(root.tick) ||
    !integer(root.next) ||
    !root.templates ||
    Array.isArray(root.templates) ||
    typeof root.templates !== 'object'
  )
    throw Error()
  if (root.ring !== undefined) {
    const { count, manual, progress, automatic } = root.ring
    if (
      !integer(count, maxMarks) ||
      !count ||
      !integer(progress, count) ||
      typeof automatic !== 'boolean' ||
      !Array.isArray(manual) ||
      manual.length > count ||
      !manual.every((i) => integer(i, count - 1)) ||
      new Set(manual).size !== manual.length
    )
      throw Error()
  }
  check(root, 0)
  if (root.nodes.some((n) => n.id >= root.next)) throw Error()
  for (const [name, block] of Object.entries(root.templates)) {
    if (!validName(name) || name in catalog) throw Error()
    check(block, 1)
    if (
      ports({ graph: block })
        .slice(0, 2)
        .some((list) => !list.length || list.length > 4)
    )
      throw Error()
  }
  simulate(root, root.tick)
  return root
}

function omitSignals(key, value) {
  return (key === 'inputs' || key === 'outputs') && Array.isArray(value) ? undefined : value
}
function encodeBoard(board, pretty = false) {
  return JSON.stringify({ ...board, version: 1 }, omitSignals, pretty ? 2 : 0)
}
if (typeof module !== 'undefined') module.exports = { validate, encodeBoard }
