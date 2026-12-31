# Parallax

A local Windows sketchbook for drawings, reference photos and feedback. Use the wheel to go from an overview down into a tiny detail, then sketch at the new scale. No login, network connection or cloud storage is required.

![The tideblade, a sample board with a scene inside the gem](screenshots/tideblade.png)

## Getting started

[Download Parallax.exe for Windows x64](https://github.com/JohnathonCurrie/Parallax/releases/latest/download/Parallax.exe) and run it. The app includes its .NET runtime and uses Microsoft Edge WebView2 Runtime. It runs in its own window and does not use any of your browser tabs.

- Draw immediately with the pen. The cursor ring shows the size of the brush on the board. Open **Brush** or press **B** to try smoothing, spacing and the optional trailing tip on a sample curve.
- Open **Shapes** in the left toolbar or press **L** for a line, **R** for a rectangle or **O** for an ellipse. Hold **Shift** while dragging to snap a line to the nearest 45° angle, draw a square or draw a circle. Press or release Shift during a drag to preview either result.
- Shapes are editable vector outlines. Draw inside them with **P**, or select the outline with **V** to move, resize or recolor it. The interior stays open for other artwork.
- Hold **Space** and drag to move around. The wheel zooms at the pointer. A middle or right drag pans too.
- Click **Fit board** or press **Home** or **0** to recover the overview from any depth. Click the zoom number or press **1** to restore 100% at the current center. Zoom labels such as **4.9M×** show magnification at large scales.
- Choose **Explore a sample sketch** to open The tideblade on a separate board. Click pin **2** to jump into the lighthouse in the gem. Press **0** to fit the whole drawing again.
- Open the board name at the top left to create, rename or switch boards. In **Settings → Appearance**, choose Dark (the default) or Light and adjust interface size. The size changes when you release the slider. **Canvas settings** controls the background, grid texture and grid color for each board independently.
- Paste images, drop image files or use **I**. Double-click text with the selection tool to edit it. The narrow arrow attached to the toolbar hides or shows the drawing controls.

The **Selection** and **Shapes** menus open to the right and remember your last choice. Use the arrow keys and Enter to choose, or Escape to cancel. The Discord button in Settings only displays a “Coming Soon” message.

![Light interface with the Selection menu and Appearance settings](screenshots/light.png)

## Pen and selection

**Smoothing** reduces little wobbles while keeping the start and end of the stroke under the pointer. Try 35% to start. Leave **Trailing tip** off for immediate drawing, or turn it on for a short follow delay. **Spacing** measures the distance between brush marks relative to their diameter. At 1% the line is continuous. Try 180% for separated dots. Zooming in preserves the spacing.

**Select new strokes** is on by default. While using the pen or shape tools, hold either **Alt** key and drag to move the last stroke or shape. Drawing over it normally creates another object.

Open **Selection** on the left, or press **V** for a rectangle, **M** for a circle or oval, or **A** for the lasso. Drag from empty space. Hold **Shift** to make a square or circle. All three tools select only whole objects inside the outline. A crossing stroke stays intact. Shift-click to add or remove items. Drag selected artwork to move it. Drag any of the eight handles to stretch the selection, or hold **Shift** to preserve its proportions. **Settings → Selection settings → Lasso outline** switches between the artwork contour and a rectangular frame without changing which objects are selected.

To find the app in Windows Search, place a shortcut to Parallax.exe in your Start menu. For a source build, run `./tools/start-menu.ps1` after publishing locally to register the executable for your Windows account.

## Discuss one detail in a chat

1. Zoom to the level of detail you want to discuss. Press **C**, click on the detail and write your request.
2. In **Feedback**, choose **Copy for chat**. Parallax puts a close-up centered on the pin, its number and your request into one image. Paste it into any conversation that accepts images. **Copy view** also lets you copy or save the whole viewport without the app controls.
3. Click a request to return to its location and zoom. **Resolve** records an optional change note in **History**. You can reopen a request from there.

Parallax does not read other apps, send messages or synchronize with a chat account. A pin marks a position on the board. It stays there if the artwork moves. History stores the request and resolution note. Its preview shows the current artwork.

![Feedback at 145× inside the gem](screenshots/feedback.png)

[See the image prepared by Copy for chat](screenshots/chat.png)

## Shortcuts

| Shortcut | Action |
| --- | --- |
| P, E | Draw, erase whole strokes or shape outlines |
| L, R, O | Line, rectangle, ellipse |
| Shift while drawing a shape | Snap in 45° steps, square, circle |
| B | Brush settings |
| [ / ] or Ctrl + wheel | Decrease or increase brush size |
| Alt + drag | Move the newest stroke or shape |
| V, M, A, H | Rectangle selection, oval selection, lasso, pan |
| Shift + resize | Keep proportions |
| T, I | Text, images |
| C, F | Add feedback, open feedback |
| 0 or Home, 1 | Fit board, reset zoom |
| +, − | Zoom in, zoom out |
| Ctrl+A, Ctrl+D | Select all artwork, duplicate selection |
| Arrows, Shift+Arrows | Move the selection or view in small or large steps |
| Delete | Remove selection |
| Ctrl+Z, Ctrl+Y | Undo, redo within this board session |
| Ctrl+S | Save now |
| Ctrl+Enter | Save text or feedback |
| Esc, ? | Cancel or close, shortcuts |

## Storage and limits

New libraries live under `%LOCALAPPDATA%\Parallax`. If you used Inkwell 1.0.0, Parallax continues to use your existing `%LOCALAPPDATA%\Inkwell` library and preferences in place. The SQLite library stores each drawing object independently with lossless Brotli compression. Image imports retain their original bytes, and identical images share one copy. Unreferenced image storage is reclaimed for reuse when the app starts again. Pasted images use the format supplied by the clipboard.

Use **Settings → Storage → Back up all boards** to save a consistent copy. To restore it, close Parallax, move the existing `Library.sqlite` and any matching `-wal` and `-shm` files to a safe folder, then copy the backup into the data folder as `Library.sqlite` and reopen the app.

## Deep zoom

The canvas has no page edges. Its practical zoom range is 0.000001× to 10²⁴⁰×. As you zoom in, Parallax switches to high-precision fixed-point positions for small offsets. Each stroke keeps its control points in its own local coordinates. The renderer clips long curves and calculates coverage near the visible edges of very large strokes and shapes. A spatial index skips offscreen artwork and subpixel details.

Shapes store their geometry and style. Freehand strokes use differences between successive coordinates only when every original value can be reconstructed exactly, then use Brotli compression. Existing artwork is read directly and gets the newer encoding when edited. Before using a different PC to open a backup saved with this version, update Parallax on that PC too.

The active board's object data resides in memory. Large numbers of visible items and high-resolution photos still take memory and rendering time. Photographs retain their original pixel resolution. At extreme magnification the display of older edges and text is approximate. The stored artwork is preserved.

## Build and test

Use Windows x64, .NET SDK 10, Node.js for the geometry tests, and WebView2 Runtime.

```powershell
node --test tests/geometry.test.js tests/drawing.test.js
dotnet publish -c Release -o dist
./tools/smoke.ps1 -Executable './bin/Release/net10.0-windows/win-x64/Parallax.exe'
./tools/smoke.ps1
```

The smoke test opens the packaged application with a separate library, exercises drawing, image imports, feedback, exports, storage and viewport rendering, and reopens it to verify persistence. It prepares the Windows clipboard formats in memory and leaves your clipboard alone. Test captures and databases stay in the ignored test output folder.

## Credits and copyright

© 2026 Johnathon Currie. All rights reserved. See [credits and rights](NOTICE.md) and [third-party notices](web/notices.txt).
