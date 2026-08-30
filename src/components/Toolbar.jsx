/**
 * The button bar above the canvas. Pure UI - it holds no state of its own,
 * it just reports clicks back up to App.
 */

const TOOLS = [
  { id: 'select', label: 'Select' },
  { id: 'line', label: 'Line' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
]

export default function Toolbar({ tool, onToolChange, onDelete, canDelete, onClear, shapeCount }) {
  return (
    <div className="toolbar">
      <div className="toolbar__group">
        {TOOLS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tool-button ${tool === item.id ? 'is-active' : ''}`}
            onClick={() => onToolChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="toolbar__group">
        <button type="button" onClick={onDelete} disabled={!canDelete}>
          Delete
        </button>
        <button type="button" onClick={onClear} disabled={shapeCount === 0}>
          Clear all
        </button>
      </div>

      <span className="toolbar__count">
        {shapeCount} {shapeCount === 1 ? 'shape' : 'shapes'}
      </span>
    </div>
  )
}
