export type Point = { x: number; y: number }

const EPSILON = 1e-6
const MAX_STEP = 12
const WAYPOINT_COST = 0.01

const subtract = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y })
const along = (origin: Point, vector: Point, t: number): Point => ({ x: origin.x + vector.x * t, y: origin.y + vector.y * t })
const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y)

function project(point: Point, a: Point, b: Point) {
  const edge = subtract(b, a)
  const size = dot(edge, edge)
  return along(a, edge, size ? Math.max(0, Math.min(1, dot(subtract(point, a), edge) / size)) : 0)
}

function inside(point: Point, ring: Point[]) {
  let result = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]
    const b = ring[j]
    if ((a.y > point.y) !== (b.y > point.y) && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) result = !result
  }
  return result
}

const edgesOf = (ring: Point[]) => ring.map((point, i): [Point, Point] => [point, ring[(i + 1) % ring.length]])

const touches = (point: Point, [a, b]: [Point, Point]) => distance(point, project(point, a, b)) <= EPSILON

export function createNavigation(boundary: Point[], obstacles: Point[][] = []) {
  const rings = [boundary, ...obstacles]
  const edges = rings.flatMap(edgesOf)

  const onRing = (point: Point, ring: Point[]) => edgesOf(ring).some((edge) => touches(point, edge))

  const contains = (point: Point): boolean =>
    (onRing(point, boundary) || inside(point, boundary)) && obstacles.every((ring) => onRing(point, ring) || !inside(point, ring))

  const nearest = (point: Point): Point => {
    if (contains(point)) return { x: point.x, y: point.y }
    return edges
      .map(([a, b]) => project(point, a, b))
      .filter(contains)
      .reduce((best, candidate) => (distance(point, candidate) < distance(point, best) ? candidate : best))
  }

  const reach = (from: Point, to: Point) => {
    const path = subtract(to, from)
    const size = dot(path, path)
    if (!size) return 1
    const cuts = [1]
    for (const [a, b] of edges) {
      const edge = subtract(b, a)
      const offset = subtract(a, from)
      const denominator = cross(path, edge)
      if (Math.abs(denominator) > EPSILON) {
        const t = cross(offset, edge) / denominator
        const u = cross(offset, path) / denominator
        if (t > 0 && t < 1 && u >= -EPSILON && u <= 1 + EPSILON) cuts.push(t)
      } else {
        for (const end of [a, b]) {
          const t = dot(subtract(end, from), path) / size
          if (t > 0 && t < 1) cuts.push(t)
        }
      }
    }
    let last = 0
    for (const t of cuts.sort((a, b) => a - b)) {
      if (!contains(along(from, path, (last + t) / 2)) || !contains(along(from, path, t))) return last
      last = t
    }
    return 1
  }

  const step = (from: Point, delta: Point): Point => {
    const start = nearest(from)
    const length = Math.hypot(delta.x, delta.y)
    if (!length) return start
    const move = along({ x: 0, y: 0 }, delta, Math.min(1, MAX_STEP / length))
    const advance = reach(start, along(start, move, 1))
    const stop = along(start, move, advance)
    if (advance === 1) return stop
    let best = stop
    for (const wall of edges) {
      const edge = subtract(wall[1], wall[0])
      const size = dot(edge, edge)
      if (!size || !touches(stop, wall)) continue
      const slide = along({ x: 0, y: 0 }, edge, ((1 - advance) * dot(move, edge)) / size)
      const end = along(stop, slide, reach(stop, along(stop, slide, 1)))
      if (dot(subtract(end, best), move) > EPSILON) best = end
    }
    return best
  }

  const route = (from: Point, to: Point): Point[] => {
    const start = nearest(from)
    const goal = nearest(to)
    const nodes = [start, ...rings.flat().filter(contains), goal]
    const target = nodes.length - 1
    const cost = nodes.map((_, i) => (i ? Infinity : 0))
    const previous: number[] = []
    const pending = new Set(nodes.map((_, i) => i))
    const estimate = (i: number) => cost[i] + distance(nodes[i], goal)

    while (pending.size) {
      let current = -1
      for (const i of Array.from(pending)) if (current < 0 || estimate(i) < estimate(current)) current = i
      if (current === target || cost[current] === Infinity) break
      pending.delete(current)
      for (const next of Array.from(pending)) {
        const total = cost[current] + distance(nodes[current], nodes[next]) + WAYPOINT_COST
        if (total < cost[next] && reach(nodes[current], nodes[next]) === 1) {
          cost[next] = total
          previous[next] = current
        }
      }
    }

    if (cost[target] === Infinity) return []
    const path: Point[] = []
    for (let i = target; i > 0; i = previous[i]) path.unshift({ x: nodes[i].x, y: nodes[i].y })
    if (distance(from, start) > EPSILON) path.unshift(start)
    return path.filter((point, i) => distance(i ? path[i - 1] : from, point) > EPSILON)
  }

  return { contains, step, route }
}
