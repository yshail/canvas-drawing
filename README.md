# 2D Drawing Tool

A small web-based drawing surface built with **React + Vite**. You can draw
lines, rectangles and circles, watch their dimensions update live while you
drag, select/move/delete what you have drawn, and export the drawing as JSON.

The drawing surface is a **raw `<svg>` element** — no Fabric.js, Konva, Paper.js
or any other drawing library.

## Running it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually <http://localhost:5173>).

To build for production:

```bash
npm run build
npm run preview
```

## How to use

| Action | How |
| --- | --- |
| Draw | Pick **Line**, **Rectangle** or **Circle**, then press and drag on the canvas |
| Select | Switch to **Select**, then click a shape (it turns red with a dashed outline) |
| Move | In **Select** mode, drag the selected shape |
| Delete | Select a shape, then press <kbd>Delete</kbd> / <kbd>Backspace</kbd>, or click **Delete** |
| Export | **Export JSON** downloads `drawing.json` |
| Import | **Import JSON** loads a previously exported file back onto the canvas |

A few deliberate choices:

- **Circles are drawn from the centre outwards** — the first click sets the
  centre, and how far you drag sets the radius.
- **Rectangles can be drawn in any direction.** Dragging up or left is
  normalised to a positive width/height, so the shape never inverts.
- **Units are canvas pixels**, shown to one decimal place.
- **The canvas fills the browser window**, so you get as much drawing room as
  your screen allows.

## Export format

`Export JSON` produces this shape, matching the format in the brief. The
internal `id` used for selection is stripped, and numbers are rounded to two
decimals:

```json
{
  "shapes": [
    { "type": "line", "x1": 40, "y1": 60, "x2": 220, "y2": 140 },
    { "type": "rectangle", "x": 80, "y": 200, "width": 150, "height": 90 },
    { "type": "circle", "cx": 400, "cy": 150, "r": 60 }
  ]
}
```

Import accepts the same format (and also a bare top-level array). Entries with
an unknown `type` or a non-numeric field are skipped rather than allowed to
corrupt the canvas, and the UI reports how many were skipped.

## Approach

The code is split so that state, rendering and UI are separate concerns —
there is no single giant event handler.

```
src/
  App.jsx                  all state + the interaction rules
  components/
    Toolbar.jsx            the buttons (no state of its own)
    Canvas.jsx             the <svg> surface
    ShapeView.jsx          how one shape is drawn
    DimensionLabel.jsx     a measurement drawn on the canvas
  utils/
    geometry.js            pure maths - no React, no DOM
    fileIO.js              JSON download / file reading
```

**State** — deliberately kept to a handful of `useState` values in `App.jsx`:
the array of finished `shapes`, the current `tool`, the in-progress `draft`
shape, and the `selectedId`. Two `useRef`s hold values that change constantly
during a drag (the point the drag started at, and the previous mouse position)
but that shouldn't themselves cause a re-render.

**Rendering** — because the canvas is SVG, every shape is just a JSX element in
a `.map()`. React re-renders the picture whenever state changes, so there is no
manual clear-and-repaint loop, and no hand-written hit-testing: clicking a
shape is an ordinary `onMouseDown` on the SVG element. Thin lines get an
invisible thick stroke on top of them so they are still easy to click.

**Geometry** — all the maths lives in `utils/geometry.js` as pure functions.
The same `buildShape()` builds both the live preview and the final shape, so
the preview can never disagree with what actually gets saved, and the same
`describeShape()` produces both the live label and the persistent one.

**Coordinates** — the `<svg>` has no `viewBox`, so one SVG unit is exactly one
CSS pixel and converting a mouse event is just
`clientX - svgBounds.left`. That avoids a whole class of off-by-scale bugs.

## Bonus features included

- **Import JSON** — load a previously exported drawing back onto the canvas.
- **Persistent dimension labels** — finished shapes keep a measurement next to
  them, toggleable with the "Show dimensions" checkbox.

## Known limitations / what I'd do differently with more time

- **No undo/redo.** With the current structure it would be a history array of
  `shapes` snapshots plus an index — the state is already immutable, so this is
  the next thing I'd add.
- **No resize handles.** A selected shape can be moved but not resized; you
  would need per-shape handles and a "which handle am I dragging" mode.
- **No pan/zoom or snapping.** Both would mean introducing a viewport
  transform and converting screen coordinates through it, rather than the
  current 1:1 mapping.
- **PNG export isn't included.** On SVG it means serialising the markup into a
  blob and painting it into an offscreen canvas — doable, but I preferred to
  spend the time making the core interactions correct.
- **Shapes are drawn in creation order**, so a newer shape always sits on top
  and there is no way to reorder or group them.
- **Resizing the window doesn't rescale the drawing.** The canvas is
  full-screen and shapes keep their pixel coordinates, so making the window
  smaller can push a shape out of view. Fixing it properly means introducing a
  viewport transform - the same groundwork pan/zoom would need.
- **Only mouse input.** There is no touch/pointer-event support, so it won't
  work on a tablet as-is; switching to Pointer Events would fix that.
- **The geometry is covered by manual checks, not a test suite.** With more
  time I'd add Vitest around `utils/geometry.js`, which is written as pure
  functions specifically so it is easy to test.
