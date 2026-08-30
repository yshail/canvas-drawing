/**
 * All the pure maths for the drawing tool.
 *
 * Nothing in this file knows about React or the DOM - every function just
 * takes numbers/shapes in and returns numbers/shapes out. That keeps the
 * geometry easy to reason about (and easy to test) on its own.
 *
 * Shape formats (these are also exactly what we export to JSON):
 *   line      { type: 'line',      x1, y1, x2, y2 }
 *   rectangle { type: 'rectangle', x, y, width, height }
 *   circle    { type: 'circle',    cx, cy, r }
 *
 * Shapes stored in React state also carry an extra `id` so we can tell them
 * apart when selecting/moving/deleting. The `id` is stripped on export.
 */

/** Every shape needs a unique id. A simple counter is enough here. */
let idCounter = 0
export function newId() {
  idCounter += 1
  return idCounter
}

/** Straight-line distance between two points (Pythagoras). */
export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1
  const dy = y2 - y1
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * Angle of a line in degrees, measured anti-clockwise from "east".
 * Screen y grows downward, so we flip it (y1 - y2) to get the angle a
 * human expects: dragging up gives a positive angle.
 */
export function angleInDegrees(x1, y1, x2, y2) {
  return (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI
}

/**
 * Turn any two corners into a top-left + positive width/height rectangle.
 * Without this, dragging up or left would produce negative sizes and SVG
 * would refuse to render the rect.
 */
export function normalizeRect(x1, y1, x2, y2) {
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    width: Math.abs(x2 - x1),
    height: Math.abs(y2 - y1),
  }
}

/**
 * Build a shape from the point where the drag started and the current
 * cursor point. Used for both the live preview and the final shape, so the
 * preview is guaranteed to match what actually gets saved.
 *
 * No `id` is added here - App adds one only when the shape is committed.
 */
export function buildShape(tool, start, end) {
  if (tool === 'line') {
    return { type: 'line', x1: start.x, y1: start.y, x2: end.x, y2: end.y }
  }

  if (tool === 'rectangle') {
    return { type: 'rectangle', ...normalizeRect(start.x, start.y, end.x, end.y) }
  }

  if (tool === 'circle') {
    // First point is the centre, the drag distance is the radius.
    return {
      type: 'circle',
      cx: start.x,
      cy: start.y,
      r: distance(start.x, start.y, end.x, end.y),
    }
  }

  return null
}

/**
 * A plain click (no drag) would otherwise leave an invisible zero-size shape
 * on the canvas, so we throw those away.
 */
const MIN_SIZE = 2
export function isTooSmall(shape) {
  if (!shape) return true
  if (shape.type === 'line') {
    return distance(shape.x1, shape.y1, shape.x2, shape.y2) < MIN_SIZE
  }
  if (shape.type === 'rectangle') {
    // A deliberately thin rectangle is fine, so only drop it if BOTH sides
    // are tiny.
    return shape.width < MIN_SIZE && shape.height < MIN_SIZE
  }
  if (shape.type === 'circle') {
    return shape.r < MIN_SIZE
  }
  return true
}

/** Move a shape by (dx, dy). Returns a new object - never mutates. */
export function moveShape(shape, dx, dy) {
  if (shape.type === 'line') {
    return {
      ...shape,
      x1: shape.x1 + dx,
      y1: shape.y1 + dy,
      x2: shape.x2 + dx,
      y2: shape.y2 + dy,
    }
  }
  if (shape.type === 'rectangle') {
    return { ...shape, x: shape.x + dx, y: shape.y + dy }
  }
  if (shape.type === 'circle') {
    return { ...shape, cx: shape.cx + dx, cy: shape.cy + dy }
  }
  return shape
}

/** Smallest box that contains the shape - used to draw the selection outline. */
export function boundingBox(shape) {
  if (shape.type === 'line') {
    return normalizeRect(shape.x1, shape.y1, shape.x2, shape.y2)
  }
  if (shape.type === 'rectangle') {
    return { x: shape.x, y: shape.y, width: shape.width, height: shape.height }
  }
  if (shape.type === 'circle') {
    return {
      x: shape.cx - shape.r,
      y: shape.cy - shape.r,
      width: shape.r * 2,
      height: shape.r * 2,
    }
  }
  return { x: 0, y: 0, width: 0, height: 0 }
}

/** Round to 1 decimal place, as the brief asks for 1-2 decimals. */
function format(value) {
  return value.toFixed(1)
}

/**
 * The dimension text for a shape. The same function feeds both the live
 * label while drawing and the persistent label on finished shapes, so the
 * two can never disagree.
 */
export function describeShape(shape) {
  if (!shape) return ''

  if (shape.type === 'line') {
    const length = distance(shape.x1, shape.y1, shape.x2, shape.y2)
    const angle = angleInDegrees(shape.x1, shape.y1, shape.x2, shape.y2)
    return `${format(length)} u  ∠${format(angle)}°`
  }

  if (shape.type === 'rectangle') {
    return `${format(shape.width)} × ${format(shape.height)} u`
  }

  if (shape.type === 'circle') {
    return `r ${format(shape.r)} u  (d ${format(shape.r * 2)} u)`
  }

  return ''
}

/** Where to park the persistent label so it sits just above the shape. */
export function labelAnchor(shape) {
  const GAP = 8

  if (shape.type === 'line') {
    return {
      x: (shape.x1 + shape.x2) / 2,
      y: (shape.y1 + shape.y2) / 2 - GAP,
    }
  }
  if (shape.type === 'rectangle') {
    return { x: shape.x + shape.width / 2, y: shape.y - GAP }
  }
  if (shape.type === 'circle') {
    return { x: shape.cx, y: shape.cy - shape.r - GAP }
  }
  return { x: 0, y: 0 }
}
