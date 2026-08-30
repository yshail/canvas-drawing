/**
 * 2D Drawing Tool
 *
 * All of the app's state lives here, and every mouse handler is defined
 * here too. The components below only render what they are given.
 */

import { useState, useRef } from 'react'
import Toolbar from './components/Toolbar'
import Canvas from './components/Canvas'
import { buildShape, isTooSmall, newId } from './utils/geometry'
import './App.css'

export default function App() {
  // ---- state -------------------------------------------------------------
  const [shapes, setShapes] = useState([])   // every finished shape
  const [tool, setTool] = useState('line')   // line | rectangle | circle
  const [draft, setDraft] = useState(null)   // the shape being drawn right now
  const [cursor, setCursor] = useState(null) // where to put the live label

  // ---- refs --------------------------------------------------------------
  const svgRef = useRef(null)
  const startRef = useRef(null) // where the current drawing drag began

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

  // ---- mouse handlers ----------------------------------------------------

  function handleMouseDown(event) {
    const point = getPoint(event)
    // Start drawing: remember where we began and show a zero-size preview.
    startRef.current = point
    setDraft(buildShape(tool, point, point))
    setCursor(point)
  }

  function handleMouseMove(event) {
    const point = getPoint(event)
    setCursor(point)

    // Rebuild the preview from the start point to the cursor.
    if (startRef.current) {
      setDraft(buildShape(tool, startRef.current, point))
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
  }

  // ---- render ------------------------------------------------------------

  return (
    <div className="app">
      <header className="app__header">
        <h1>2D Drawing Tool</h1>
        <p>Pick a tool, then press and drag on the canvas.</p>
      </header>

      <Toolbar tool={tool} onToolChange={setTool} />

      <Canvas
        svgRef={svgRef}
        shapes={shapes}
        draft={draft}
        cursor={cursor}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />

      <footer className="app__footer">
        <span>
          Circles are drawn from the centre outwards. Units are canvas pixels.
        </span>
      </footer>
    </div>
  )
}
