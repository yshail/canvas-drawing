/**
 * The button bar above the canvas. Pure UI - it holds no state of its own,
 * it just reports clicks back up to App.
 */

import { useRef } from 'react'

const TOOLS = [
  { id: 'select', label: 'Select' },
  { id: 'line', label: 'Line' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
]

export default function Toolbar({
  tool,
  onToolChange,
  onDelete,
  canDelete,
  onExport,
  onImport,
  onClear,
  shapeCount,
  showLabels,
  onToggleLabels,
}) {
  // The real <input type="file"> is hidden so we can show a normal button.
  const fileInputRef = useRef(null)

  function handleFileChosen(event) {
    const file = event.target.files[0]
    if (file) onImport(file)
    // Reset so picking the same file twice still fires onChange.
    event.target.value = ''
  }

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

      <div className="toolbar__group">
        <button type="button" onClick={onExport} disabled={shapeCount === 0}>
          Export JSON
        </button>
        <button type="button" onClick={() => fileInputRef.current.click()}>
          Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChosen}
          hidden
        />
      </div>

      <label className="toolbar__toggle">
        <input type="checkbox" checked={showLabels} onChange={onToggleLabels} />
        Show dimensions
      </label>

      <span className="toolbar__count">
        {shapeCount} {shapeCount === 1 ? 'shape' : 'shapes'}
      </span>
    </div>
  )
}
