/**
 * Draws a single shape as SVG.
 *
 * This component is "dumb": it only decides how a shape looks. All the
 * decisions about what is selected or being dragged happen in App.
 */

import { boundingBox } from '../utils/geometry'

const COLORS = {
  normal: '#1f2937',   // slate - a finished shape
  selected: '#e11d48', // red   - the selected shape
  draft: '#2563eb',    // blue  - the live preview while drawing
}

export default function ShapeView({ shape, selected = false, isDraft = false, onMouseDown }) {
  const stroke = isDraft ? COLORS.draft : selected ? COLORS.selected : COLORS.normal
  const strokeWidth = selected ? 3 : 2

  // The preview is dashed so it reads as "not finished yet".
  const dash = isDraft ? '6 4' : undefined

  let body

  if (shape.type === 'line') {
    body = (
      <>
        {/* A thick transparent line on top of the visible one, so a thin
            line is still easy to click in Select mode. */}
        <line
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
          stroke="transparent"
          strokeWidth={14}
        />
        <line
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
      </>
    )
  } else if (shape.type === 'rectangle') {
    body = (
      <rect
        x={shape.x}
        y={shape.y}
        width={shape.width}
        height={shape.height}
        // "transparent" (not "none") so clicks inside the shape count too.
        fill="transparent"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
      />
    )
  } else if (shape.type === 'circle') {
    body = (
      <circle
        cx={shape.cx}
        cy={shape.cy}
        r={shape.r}
        fill="transparent"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
      />
    )
  } else {
    return null
  }

  const box = selected ? boundingBox(shape) : null

  return (
    <g onMouseDown={onMouseDown} className={onMouseDown ? 'shape-hit' : undefined}>
      {body}

      {/* Dashed outline around the selected shape. */}
      {box && (
        <rect
          x={box.x - 6}
          y={box.y - 6}
          width={box.width + 12}
          height={box.height + 12}
          fill="none"
          stroke={COLORS.selected}
          strokeWidth={1}
          strokeDasharray="4 4"
          pointerEvents="none"
        />
      )}
    </g>
  )
}
