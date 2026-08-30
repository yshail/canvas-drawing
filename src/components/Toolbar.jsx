/**
 * The button bar above the canvas. Pure UI - it holds no state of its own,
 * it just reports clicks back up to App.
 */

const TOOLS = [
  { id: 'line', label: 'Line' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
]

export default function Toolbar({ tool, onToolChange }) {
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
    </div>
  )
}
