# Parallax

A local Windows sketchbook for drawings, reference photos and feedback. Use the wheel to go from an overview down into a tiny detail, then sketch at the new scale. No login, network connection or cloud storage is required.

![The tideblade, a sample board with a scene inside the gem](screenshots/tideblade.png)

## Getting started

[Download Parallax.exe for Windows x64](https://github.com/JohnathonCurrie/Parallax/releases/latest/download/Parallax.exe) and run it. The app includes its .NET runtime and uses Microsoft Edge WebView2 Runtime. It runs in its own window and does not use any of your browser tabs.

- Draw immediately with the pen. Use the color buttons and width slider above the canvas.
- Hold **Space** and drag to move around. The wheel zooms at the pointer. A middle or right drag pans too.
- Choose **Explore a sample sketch** to open The tideblade on a separate board. Click pin **2** to jump into the lighthouse in the gem. Press **0** to fit the whole drawing again.
- Open the board name at the top left to create, rename or switch boards. Settings has per-board colors, plain, dotted and lined backgrounds, control scaling and a library backup.
- Paste images, drop image files or use **I**. Press **V** to select. Drag around a group, Shift-click to add or remove items, and drag the bottom-right square to resize. Double-click text with the selection tool to edit it.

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
| P, E | Draw, erase whole strokes |
| V, H | Select, pan |
| T, I | Text, images |
| C, F | Add feedback, open feedback |
| 0, 1 | Fit board, reset zoom |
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

Use **Settings → Back up all boards** to save a consistent copy. To restore it, close Parallax, move the existing `Library.sqlite` and any matching `-wal` and `-shm` files to a safe folder, then copy the backup into the data folder as `Library.sqlite` and reopen the app.

Ink paths and text redraw at the current scale. Photos have their original pixel resolution. There are no page edges. Zoom is bounded from 0.000001× to 10 billion×. Floating-point precision can limit editing at extreme distances or scales. The active board's object data resides in memory. A spatial index culls offscreen objects and the renderer skips subpixel details. Large numbers of visible items and high-resolution photos still take memory and rendering time.

## Build and test

Use Windows x64, .NET SDK 10, Node.js for the geometry tests, and WebView2 Runtime.

```powershell
node --test tests/geometry.test.js
dotnet publish -c Release -o dist
./tools/smoke.ps1 -Executable './bin/Release/net10.0-windows/win-x64/Parallax.exe'
./tools/smoke.ps1
```

The smoke test opens the packaged application with a separate library, exercises drawing, image imports, feedback, exports, storage and viewport rendering, and reopens it to verify persistence. It prepares the Windows clipboard formats in memory and leaves your clipboard alone. Test captures and databases stay in the ignored test output folder.
