/**
 * A small piece of text on the canvas showing a measurement.
 *
 * The white outline behind the text (paintOrder="stroke") keeps it readable
 * when it lands on top of a shape or the grid.
 */

export default function DimensionLabel({ x, y, text, highlight = false, anchor = 'middle' }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      className="dimension-label"
      fill={highlight ? '#2563eb' : '#334155'}
      stroke="#ffffff"
      strokeWidth={4}
      paintOrder="stroke"
      pointerEvents="none"
    >
      {text}
    </text>
  )
}
