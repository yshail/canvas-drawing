/**
 * The drawing surface itself - a raw <svg> element, no drawing library.
 *
 * Because every shape is just an SVG element, React re-renders the picture
 * for us whenever state changes. There is no manual repaint step.
 *
 * This component receives the mouse handlers from App rather than owning
 * any state, so the drawing rules all live in one place.
 */

import ShapeView from './ShapeView'
import DimensionLabel from './DimensionLabel'
import { describeShape, labelAnchor } from '../utils/geometry'

export default function Canvas({
  svgRef,
  shapes,
  draft,
  selectedId,
  cursor,
  tool,
  showLabels,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onShapeMouseDown,
}) {
  const isSelectMode = tool === 'select'

  return (
    <div className="canvas-wrap">
      <svg
        ref={svgRef}
        className={`canvas ${isSelectMode ? 'canvas--select' : 'canvas--draw'}`}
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

        {/* Finished shapes. In a drawing mode they ignore the mouse, so a new
            stroke that starts on top of an old shape still draws normally. */}
        <g pointerEvents={isSelectMode ? 'auto' : 'none'}>
          {shapes.map((shape) => (
            <ShapeView
              key={shape.id}
              shape={shape}
              selected={shape.id === selectedId}
              onMouseDown={(event) => onShapeMouseDown(event, shape)}
            />
          ))}
        </g>

        {/* Bonus: keep a measurement next to every finished shape. */}
        {showLabels &&
          shapes.map((shape) => {
            const point = labelAnchor(shape)
            return (
              <DimensionLabel
                key={`label-${shape.id}`}
                x={point.x}
                y={point.y}
                text={describeShape(shape)}
                highlight={shape.id === selectedId}
              />
            )
          })}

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
    </div>
  )
}
