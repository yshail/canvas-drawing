/**
 * The drawing surface itself - a raw <svg> element, no drawing library.
 *
 * Because every shape is just an SVG element, React re-renders the picture
 * for us whenever state changes. There is no manual repaint step.
 */

import ShapeView from './ShapeView'
import DimensionLabel from './DimensionLabel'
import { describeShape } from '../utils/geometry'

export default function Canvas({
  svgRef,
  shapes,
  draft,
  cursor,
  onMouseDown,
  onMouseMove,
  onMouseUp,
}) {
  return (
    <svg
      ref={svgRef}
      className="canvas canvas--draw"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      // If the mouse leaves mid-drag we finish the action rather than
      // leaving the canvas stuck in "still drawing" state.
      onMouseLeave={onMouseUp}
    >
      <defs>
        <pattern id="grid" width={20} height={20} patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e8edf3" strokeWidth={1} />
        </pattern>
      </defs>

      <rect width="100%" height="100%" fill="url(#grid)" />

      <g pointerEvents="none">
        {shapes.map((shape) => (
          <ShapeView key={shape.id} shape={shape} />
        ))}
      </g>

      {/* The live preview, plus its dimensions next to the cursor. */}
      {draft && <ShapeView shape={draft} isDraft />}
      {draft && cursor && (
        <DimensionLabel
          x={cursor.x + 14}
          y={cursor.y - 14}
          text={describeShape(draft)}
          highlight
          anchor="start"
        />
      )}
    </svg>
  )
}
