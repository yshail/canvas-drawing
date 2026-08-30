/**
 * Saving the drawing to a JSON file and loading one back in.
 *
 * Kept out of the components so App only has to say "export these shapes"
 * without caring about Blobs and FileReaders.
 */

import { newId } from './geometry'

const VALID_TYPES = ['line', 'rectangle', 'circle']

/** The fields we keep per shape type, in the order the brief shows them. */
const FIELDS = {
  line: ['x1', 'y1', 'x2', 'y2'],
  rectangle: ['x', 'y', 'width', 'height'],
  circle: ['cx', 'cy', 'r'],
}

/** Strip the internal `id` and round the numbers before writing them out. */
function toExportFormat(shape) {
  const out = { type: shape.type }
  FIELDS[shape.type].forEach((field) => {
    out[field] = Number(shape[field].toFixed(2))
  })
  return out
}

/** Download the current drawing as `drawing.json`. */
export function exportShapesToJSON(shapes) {
  const data = { shapes: shapes.map(toExportFormat) }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })

  // The standard "make a temporary link and click it" download trick.
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'drawing.json'
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * Check one entry from an imported file. We only accept known types where
 * every expected field is a real number, so a malformed file can't put a
 * broken shape (NaN width, missing radius) onto the canvas.
 */
function parseShape(raw) {
  if (!raw || !VALID_TYPES.includes(raw.type)) return null

  const shape = { id: newId(), type: raw.type }
  for (const field of FIELDS[raw.type]) {
    const value = Number(raw[field])
    if (!Number.isFinite(value)) return null
    shape[field] = value
  }
  return shape
}

/**
 * Read a user-picked .json file and hand back the shapes it contains.
 * `onDone(shapes, error)` - error is a string when something went wrong.
 */
export function importShapesFromJSON(file, onDone) {
  const reader = new FileReader()

  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result)
      const list = Array.isArray(data) ? data : data.shapes

      if (!Array.isArray(list)) {
        onDone(null, 'That file has no "shapes" array.')
        return
      }

      const shapes = list.map(parseShape).filter(Boolean)
      const skipped = list.length - shapes.length
      onDone(shapes, skipped > 0 ? `Skipped ${skipped} unreadable shape(s).` : null)
    } catch {
      onDone(null, 'That file is not valid JSON.')
    }
  }

  reader.onerror = () => onDone(null, 'Could not read that file.')
  reader.readAsText(file)
}
