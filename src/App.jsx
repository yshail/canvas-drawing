/**
 * 2D Drawing Tool
 *
 * All of the app's state lives here, and every mouse handler is defined
 * here too. The components below only render what they are given:
 *
 *   App.jsx        - state + interaction rules  (this file)
 *   Canvas.jsx     - the <svg> surface
 *   ShapeView.jsx  - how one shape looks
 *   Toolbar.jsx    - the buttons
 *   utils/         - the maths and the file handling
 */

import { useState, useRef, useEffect } from 'react'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import { buildShape, isTooSmall, moveShape, newId } from './utils/geometry'
import { exportShapesToJSON, importShapesFromJSON } from './utils/fileIO'
import './App.css'

export default function App() {
  // ---- state -------------------------------------------------------------
  const [shapes, setShapes] = useState([])        // every finished shape
  const [tool, setTool] = useState('line')        // select | line | rectangle | circle
  const [draft, setDraft] = useState(null)        // the shape being drawn right now
  const [selectedId, setSelectedId] = useState(null)
  const [cursor, setCursor] = useState(null)      // where to put the live label
  const [showLabels, setShowLabels] = useState(true)
  const [message, setMessage] = useState('')

  // ---- refs --------------------------------------------------------------
  // Refs hold values that change during a drag but shouldn't themselves
  // trigger a re-render.
  const svgRef = useRef(null)
  const startRef = useRef(null)    // where the current drawing drag began
  const dragRef = useRef(null)     // previous mouse point while moving a shape

  const selectedShape = shapes.find((shape) => shape.id === selectedId) || null

  // ---- helpers -----------------------------------------------------------

  /**
   * Convert a browser mouse event into canvas coordinates.
   * The <svg> has no viewBox, so 1 SVG unit === 1 CSS pixel and we only
   * need to subtract the canvas's position on the page.
   */
  function getPoint(event) {
    const bounds = svgRef.current.getBoundingClientRect()
    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    }
  }

  function deleteSelected() {
    if (selectedId === null) return
    setShapes((current) => current.filter((shape) => shape.id !== selectedId))
    setSelectedId(null)
  }

  // ---- mouse handlers ----------------------------------------------------

  function handleMouseDown(event) {
    const point = getPoint(event)

    if (tool === 'select') {
      // A click that reaches the canvas background means "nothing here",
      // so clear the selection. Clicks on a shape are caught by
      // handleShapeMouseDown and stopped before they get here.
      setSelectedId(null)
      return
    }

    // Start drawing: remember where we began and show a zero-size preview.
    startRef.current = point
    setDraft(buildShape(tool, point, point))
    setCursor(point)
  }

  function handleMouseMove(event) {
    const point = getPoint(event)
    setCursor(point)

    // 1) Drawing a new shape - rebuild the preview from start -> cursor.
    if (startRef.current) {
      setDraft(buildShape(tool, startRef.current, point))
      return
    }

    // 2) Dragging an existing shape - move it by however far the mouse
    //    moved since the last event.
    if (dragRef.current && selectedId !== null) {
      const dx = point.x - dragRef.current.x
      const dy = point.y - dragRef.current.y
      dragRef.current = point

      setShapes((current) =>
        current.map((shape) =>
          shape.id === selectedId ? moveShape(shape, dx, dy) : shape,
        ),
      )
    }
  }

  function handleMouseUp() {
    // Finish drawing: keep the shape unless it was just a stray click.
    if (draft) {
      if (!isTooSmall(draft)) {
        setShapes((current) => [...current, { id: newId(), ...draft }])
      }
      setDraft(null)
    }
    startRef.current = null
    dragRef.current = null
  }

  /** Mouse down on an existing shape (only reachable in Select mode). */
  function handleShapeMouseDown(event, shape) {
    if (tool !== 'select') return

    // Stop the canvas's own handler from immediately clearing the selection.
    event.stopPropagation()
    setSelectedId(shape.id)
    dragRef.current = getPoint(event)
  }

  // ---- toolbar actions ---------------------------------------------------

  function handleToolChange(nextTool) {
    setTool(nextTool)
    // Leaving Select mode drops the highlight, so it isn't left stranded.
    if (nextTool !== 'select') setSelectedId(null)
    setMessage('')
  }

  function handleImport(file) {
    importShapesFromJSON(file, (imported, error) => {
      if (!imported) {
        setMessage(error)
        return
      }
      setShapes(imported)
      setSelectedId(null)
      setMessage(error || `Loaded ${imported.length} shape(s).`)
    })
  }

  function handleClear() {
    setShapes([])
    setSelectedId(null)
    setMessage('')
  }

  // ---- keyboard ----------------------------------------------------------

  // Delete / Backspace removes the selected shape. This listens on the
  // window so it works no matter what is focused; the cleanup function
  // removes it again whenever the effect re-runs.
  useEffect(() => {
    if (selectedId === null) return

    function handleKeyDown(event) {
      if (event.key !== 'Delete' && event.key !== 'Backspace') return
      event.preventDefault()
      setShapes((current) => current.filter((shape) => shape.id !== selectedId))
      setSelectedId(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedId])

  // ---- render ------------------------------------------------------------

  return (
    <div className="app">
      <header className="app__header">
        <h1>2D Drawing Tool</h1>
        <p>
          Pick a tool, then press and drag on the canvas. Use <b>Select</b> to
          move a shape, and <kbd>Delete</kbd> to remove it.
        </p>
      </header>

      <Toolbar
        tool={tool}
        onToolChange={handleToolChange}
        onDelete={deleteSelected}
        canDelete={selectedShape !== null}
        onExport={() => exportShapesToJSON(shapes)}
        onImport={handleImport}
        onClear={handleClear}
        shapeCount={shapes.length}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((value) => !value)}
      />

      <Canvas
        svgRef={svgRef}
        shapes={shapes}
        draft={draft}
        selectedId={selectedId}
        cursor={cursor}
        tool={tool}
        showLabels={showLabels}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onShapeMouseDown={handleShapeMouseDown}
      />

      <footer className="app__footer">
        {message && <span className="app__message">{message}</span>}
        <span>
          Circles are drawn from the centre outwards. Units are canvas pixels.
        </span>
      </footer>
    </div>
  )
}
