'use strict'
const routeTypes = ['Auto', 'Curve', 'Arc', 'Radial']
const radiusOf = (p) => Math.hypot(p.x, p.y)
const angleOf = (p) => Math.atan2(p.y, p.x)
function polar(radius, angle) {
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
}
function snapPoint(at, scale = 1) {
  let nearest
  let distance = 12 / scale
  for (const radius of [112, 180, 235, 279, 315]) {
    const slots = Math.max(8, 4 * Math.floor((2 * Math.PI * radius) / 400))
    const interval = (2 * Math.PI) / slots
    const point = polar(radius, Math.round(angleOf(at) / interval) * interval)
    const gap = Math.hypot(point.x - at.x, point.y - at.y)
    if (gap < distance) {
      nearest = point
      distance = gap
    }
  }
  const p = nearest || { x: Math.round(at.x / 10) * 10, y: Math.round(at.y / 10) * 10 }
  return { x: Math.round(p.x), y: Math.round(p.y) }
}
function curve(a, b) {
  const middle = (a.x + b.x) / 2
  const bend = Math.abs(b.x - a.x) < 25 ? Math.max(a.x, b.x) + 65 : middle
  return `M${a.x} ${a.y} C${bend} ${a.y} ${bend} ${b.y} ${b.x} ${b.y}`
}
function routePath(a, b, mode = 'Auto') {
  const ra = radiusOf(a),
    rb = radiusOf(b)
  const start = angleOf(a),
    end = angleOf(b)
  const angle = Math.atan2(Math.sin(end - start), Math.cos(end - start))
  if (mode === 'Auto') {
    if (Math.min(ra, rb) < 60 || Math.abs(angle) > 1.4 || Math.abs(ra - rb) > 65) return curve(a, b)
    mode = 'Arc'
  }
  if (mode === 'Curve') return curve(a, b)
  if (mode === 'Radial') return `M${a.x} ${a.y} L0 0 L${b.x} ${b.y}`
  const r = mode === 'Arc' ? Math.max(ra, rb) : Math.min(ra, rb)
  const from = polar(r, start),
    to = polar(r, end)
  return `M${a.x} ${a.y} L${from.x} ${from.y} A${r} ${r} 0 0 ${+(angle >= 0)} ${to.x} ${to.y} L${b.x} ${b.y}`
}
if (typeof module !== 'undefined') module.exports = { snapPoint, routePath, polar, routeTypes }
