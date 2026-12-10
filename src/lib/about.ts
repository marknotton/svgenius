// ── About: version history and credits ──────────────────────────────────────
// Add an entry to HISTORY whenever package.json's version goes up.

export const APP_VERSION = __APP_VERSION__

export interface Release {
  version: string
  date: string
  notes: string[]
}

export const HISTORY: Release[] = [
  {
    version: "1.5.0",
    date: "10 December 2026",
    notes: [
      "Save changes now writes your edits back to the original files on disk (desktop app). The dialog counts only the files that really changed, and says so with a Close button when nothing did. Pasted and browser files stay in the app",
      "Right-click a file, or a folder in the tree, to Save changes or Export just that one (or that folder's files)",
      "Find & replace and Attribute rules show how many SVGs each rule matches, with a button that filters the list to those files",
      "Keep folder structure moved into the Export dialog and the File names panel, in sync with Settings",
      "Search always includes related words; the Related toggle is gone",
      "Recent projects: right-click to remove a single entry",
      "Fixed a Save prompt appearing on reopening a recent project before anything was open",
      "Responsive file-list toolbar: labels collapse to icons and the view controls fold into a View drawer when the list is narrow",
      "Flattening and trimming drop no-op transforms such as translate(0 0) scale(1 1)"
    ]
  },
  {
    version: "1.4.1",
    date: "26 November 2026",
    notes: [
      "With a design principle, the checkerboard draws one square per grid cell (24 across for a 24 × 24 grid), so keylines line up with the squares. In the list, the inspector, Quick Edit and the editor",
      "Editor: Grid and Keylines buttons (beside zoom) draw the file's design principle over the canvas",
      "Editor snapping: ▾ beside the magnet picks what it snaps to: other shapes, keylines, the grid and whole pixels. Works when moving shapes, dragging points and resizing from the handles. Hold Shift to snap while it's off, ⌘ to drag freely while it's on",
      "Editor Align: with a design principle, Align to can be its live area or any keyline, as well as the viewBox or the selection",
      "Direct select: drag a box across several paths to pick all their points, then drag any of them to move them together. Arrow keys nudge, Shift-click adds or drops a point, Esc lets go",
      "Editor: the shape guide has the same shape picker as the list"
    ]
  },
  {
    version: "1.4.0",
    date: "25 November 2026",
    notes: [
      "Quick Edit (Space, the Quick Edit button or right-click): one file at a time, big, over a design principle's grid. Arrows or numpad 8 4 6 2 move it, + and − scale it, Q and W page with a slide, R resets, hold E to see it before tuning, hold T to hide the overlay",
      "Quick Edit steps of 1, 0.1 or 0.01 (or your own), Shift for ten times. D-pad and scale buttons, undo and redo, copy from the previous file, and ⌘C / ⌘V to copy and paste a position and scale as JSON",
      "Quick Edit: drag the artwork to move it, or switch to rotate and drag to turn it. Snapping to the reference, the centre and the grid (hold Alt to go free), and turn steps of 1° to 90°",
      "Quick Edit: scale and rotate around a pivot (artwork centre, canvas centre, any artwork corner or edge, or anywhere you drag it). Steps can be one grid cell of the design principle",
      "Quick Edit: fit width, height or both (keeping the aspect ratio or stretching) and align nine ways, to the canvas, the live area or any keyline. Mask by a keyline or the live area as well as the shapes",
      "Quick Edit: Apply to all selected, with a confirmation and one undo step. The full editor and Quick Edit switch like tabs",
      "Smart Sizing (preset › Design principle): every file is sorted as square, tall or wide by its artwork, then sized and centred in that shape's keyline in one go. Each group shows how many files it holds, rules pick its keyline and whether it fits inside, by height or by width, and rows show a Keyline tag that explains why. Each rule and Otherwise shows how many SVGs it placed, with arrows to step through them in the list. Quick Edit still has the last word",
      "Customise this file: each settings heading shows how many of its settings differ from the preset, with a button to put just that section back. Revert all, next to Customise this file, drops the file's own settings so it follows its preset again. Both can be undone from the toast",
      "⌘S saves straight back to the open project, even after a reload, with no Save dialog or Replace prompt. ⇧⌘S is Save As",
      "Alignment keylines on design principles: reference-only guides (a centre circle, diagonals, centre lines, rectangles or your own lines), drawn fainter than the keylines. Never used for Smart Sizing or masks. Material gets a 10 centre circle, diagonals and centre lines; Lucide, Font Awesome and Meta get diagonals and centre lines. Shown in Quick Edit, the keyline explorer, and on list previews with their own toggle beside the guides button. Each one, and each keyline, can have its own line style (solid, dashed or dotted), width, colour and opacity",
      "The Tuned tag (placed in Quick Edit) is now amber, and filterable: Status › Tuned in Quick Edit in the filters, or is:tuned / -is:tuned in the search",
      "Export as zip: the export menu can save everything (or everything, then clear the list) as one .zip, keeping folders when Keep folder structure is on",
      "Keyline explorer: the design principle drawn big, with each keyline and the live area to hover or pin, its size, ratio and corner radius, and which Smart Sizing group uses it",
      "Square tolerance in Settings (±10% to start) decides when a file counts as square rather than tall or wide, for filters, search and Smart Sizing. A preset can set its own",
      "Shape filters: square, tall or wide, by the artwork or by the viewBox. In search, shape:tall, vb:wide and -shape:square",
      "Rows: Edit and Quick Edit buttons next to Show in Finder and Open in app",
      "Smart Sizing: one card per shape with its picture, file count, where it goes and how it's sized. ViewBox (whole canvas) is always there as a place to go, alongside the keylines and the live area",
      "Smart Sizing advanced rules: If the artwork's (or viewBox's) shape, aspect ratio (typed as 3:2), width or height (% of the canvas or viewBox units) is less than, more than, about or between… then where it goes and how it's sized. Each rule reads back as a plain sentence, runs before the shape cards, drags to reorder and shows how many files it caught",
      "Smart Sizing tabs: Square, Tall and Wide each have their own rules (only that shape's files reach them) and an Otherwise. Rules for all shapes sit below. Order: the shape's rules, then all-shapes rules, then its Otherwise",
      "Smart Sizing: Stretch to fit fills a keyline exactly, out of proportion if need be. Advanced rules can compare with a keyline instead of a number, e.g. artwork wider than the Portrait keyline → Landscape, stretch to fit",
      "Shape guides and clips follow the design principle: the circle, squircle and the rest fill its live area (the triangle by height, keeping its shape), on the list, the inspector and Quick Edit",
      "Design principle guides on the list: one button draws each preset's grid, live area and keylines over every preview",
      "Show in Finder and Open in app ask first and name the app that will open (Don't ask again turns it off; Settings turns it back on)",
      "A file's Quick Edit placement is now applied last, after trim and optical centring, so the preset can't move it again. Quick Edit lists what the preset does first",
      "Design principles (Settings, or Manage… in the Config tab): a brand's canvas, live area, keylines, stroke and radius, with per-file variations by name or handle. Starts with Material Design (MUI), Material Symbols, Lucide (shadcn/ui), Font Awesome, Meta and an app icon squircle. Import and export as JSON",
      "Presets can fit every file to a design principle: centred and scaled into its live area or the keyline that matches the icon's shape",
      "Edit contents: Scale takes px as well as ×, like Edit viewBox. Pick W or H and the artwork is sized exactly",
      "Shape guide: circle, squircle, rounded square, rounded triangle or rounded hexagon, for the guide and clip everywhere (list, editor and Quick Edit)"
    ]
  },
  {
    version: "1.3.0",
    date: "23 November 2026",
    notes: [
      "Paste SVG code: the new Add button (and the start screen) offers Files, Folder or Paste code. The clipboard is read straight away, previewed and named from the markup",
      "⌘V anywhere outside a text field opens SVG on the clipboard in the paste view. File › Add SVGs… is ⌘⇧O",
      "Pasted markup is checked and repaired where it can be: missing xmlns, unquoted attributes, data URIs, SVG inside HTML. Errors say where and why",
      "A bare <symbol> becomes a proper SVG, a sprite splits into one SVG per symbol, and a missing viewBox is measured from the artwork",
      "Scripts and event handlers are stripped, and very large pastes ask before they're processed"
    ]
  },
  {
    version: "1.2.2",
    date: "20 November 2026",
    notes: [
      "Updates: when an update can't install, the reason shows under Details, with the fix when macOS has the app locked. If only the restart fails, it says to quit and reopen",
      "Download links fetch the right installer straight away: the .dmg on a Mac, the setup .exe on Windows"
    ]
  },
  {
    version: "1.2.1",
    date: "20 November 2026",
    notes: [
      "Start screen lists recent projects, files and folders (desktop), with Clear history",
      "Until there are files, the sidebar is greyed out: scroll around for a look, Advanced still switches",
      "Settings panels get a footer of section icons: the one in view lights up, and a click glides there",
      "Editor: switching files clears the panels instantly, then fills them in. The file counter sits before the two arrows, joined like undo and redo",
      "Desktop editor: undo and redo live in the Edit menu and shortcuts, not the header",
      "\"Own settings\" is now \"Custom settings\", and the sticky section headings no longer leave a sliver above them"
    ]
  },
  {
    version: "1.2.0",
    date: "20 November 2026",
    notes: [
      "Sort, next to Filters: by file name, folder, size, saving, viewBox size, node count, last updated or preset, either way round, and group by flag colour on top. It sorts whatever search and filters leave. Size, viewBox and nodes can sort by the optimised (After) or original (Before) markup",
      "Quitting with unsaved project changes says how many changes would be lost",
      "No published release yet counts as up to date, instead of \"Couldn't check for updates\"",
      "Editor: the file arrows match the height of the buttons beside them"
    ]
  },
  {
    version: "1.1.0",
    date: "20 November 2026",
    notes: [
      "A new brand colour: magenta #AF307D, from the app icon to every accent",
      "Desktop app updates itself: About checks for a new version, and on launch you're offered Update now, Skip this release or Later",
      "SVGenius menu: Check for Updates…",
      "Projects: New Project (⌘N) picks where to save straight away. A project with unsaved changes shows a dot, and quitting, closing or opening another asks to Save, Don't save or Cancel. Lists that aren't a project are never asked about"
    ]
  },
  {
    version: "1.0.1",
    date: "19 November 2026",
    notes: [
      "List view shows each file's node count, before and after",
      "Previews lose the faint accent outline and the box around trimmed artwork",
      "Filters only offer flags that are in use, and hide Flag altogether when nothing is flagged",
      "Editor: Align and Pathfinder live in the toolbar. Click to open them like Fill and Stroke, or pin them to keep them showing",
      "Editor: double-click a selected item to switch to Direct select, drag layers out of a group (pull left as you drop), and the After tooltip mentions holding C to peek",
      "Editor: the tool hint in the header is gone"
    ]
  },
  {
    version: "1.0.0",
    date: "19 November 2026",
    notes: [
      "First proper release: a Mac .dmg (Apple silicon and Intel) and Windows installers on GitHub Releases",
      "The Mac app is called SVGenius everywhere, from the Dock to the menu bar",
      "Fresh README with screenshots, install steps and credits"
    ]
  },
  {
    version: "0.13.0",
    date: "19 November 2026",
    notes: [
      "Export one optimised SVG from a file's right-click menu",
      "Snapping works with both tools, for whole paths and single points too, and a drag sticks to its own row or column until you pull clear",
      "Copy, cut and paste in the editor: pasted items land in place and flash in Layers",
      "Layers: show or hide all and lock or unlock all, every id and class after the name, and a resizable panel",
      "Fill and stroke panels float free of the left toolbar, and the tool status floats over the canvas instead of pushing it down",
      "Greyed-out toolbar buttons still say what they do, and why they're off. Delete sits last",
      "Zoom shows 52× past 999%, and 100% is labelled as actual size",
      "Settings: a colour for the circle guide. The List/Compare button names the view it switches to"
    ]
  },
  {
    version: "0.12.0",
    date: "19 November 2026",
    notes: [
      "Projects: save everything in the list (files, edits, flags, settings and presets) as a .svgenius file and open it again later. ⌘S, ⇧⌘S and ⌘O, or the Project button",
      "Editor zoom: ⌘ and the wheel or a pinch zooms at the pointer, ⌘+ and ⌘−, Fit (⌘0) and 100% (⌘1), and Space-drag pans",
      "Previous and next file arrows in the editor, and hold C to peek at the optimised result",
      "Layers have an eye to hide things in the editor, and the eye, lock and delete icons are always there, bigger, without shifting",
      "Deleting a point selects the next one, so you can keep pressing Delete",
      "Toolbar buttons are bigger, show their tips quickly, and include the circle guide and clip. The left toolbar stacks its groups properly",
      "Rows: a double-click hint, Show in Finder next to Open in your app (new icon), a subtler selected colour, and dimensions are no longer cut off",
      "Clicking a row's \u201cExports as\u201d name shows it in File names. The Optimise button counts how many are done, and the export arrow is bigger",
      "Undo works after a Revert, outside the editor too"
    ]
  },
  {
    version: "0.11.1",
    date: "19 November 2026",
    notes: [
      "The app icon sits on the brand accent, #E1AB59, with only a hint of gradient. Every size, the web icons and the in-app logo match"
    ]
  },
  {
    version: "0.11.0",
    date: "19 November 2026",
    notes: [
      "Editor fill and stroke tools: solid, linear and radial gradient fills, stroke colour, width, caps and corners",
      "Moving items snaps to the edges and centres of other items and the viewBox, with guide lines. The magnet turns it off, ⌘ moves freely",
      "The editor toolbar runs full width, and Settings can dock it on the left",
      "Undo and redo keep what was selected; the transform box follows the item while dragging",
      "Align to the viewBox or the selection, with a switch above the align buttons",
      "Filters for everyone; the markup editor and double-click to open are in Advanced mode, and Open in editor is in every row's menu"
    ]
  },
  {
    version: "0.10.2",
    date: "19 November 2026",
    notes: [
      "The VectorCraft note under the editor preview wraps like a sentence, with a tighter line height",
      "On narrower windows the code panel gives way, so the preview never drops below 280px",
      "The checkerboard button sits last and works with your own background colour too: its squares become a shade of that colour"
    ]
  },
  {
    version: "0.10.1",
    date: "19 November 2026",
    notes: [
      "One preview background for the whole app: sun, moon, a checkerboard toggle and an ink drop for a solid colour, in the list's toolbar and the editor, always in step",
      "The editor's Duplicate, Delete, Group, Ungroup, Break apart, Convert to path and Stroke to path buttons are icons, with their names and shortcuts on hover"
    ]
  },
  {
    version: "0.10.0",
    date: "19 November 2026",
    notes: [
      "Align: left, centre, right, top, middle and bottom. One element lines up with the canvas, several with each other (or the canvas, from ···)",
      "Distribute (in ···): spread three or more evenly by their centres, or give them equal gaps",
      "Pathfinder: Unite, Minus front, Intersect and Exclude on two or more shapes. The result is one path with the top shape's paint (the bottom one's for Minus front)",
      "Lock layers from the padlock in the layers tree or the right-click menu. Locked layers, and anything inside a locked group, can't be selected, moved or edited, and clicks go through to what's underneath"
    ]
  },
  {
    version: "0.9.1",
    date: "19 November 2026",
    notes: [
      "Pressing on a path with Direct select no longer leaves every point selected afterwards, so the point menu and Delete act on the points you picked. The menu also says when it's about to change several points",
      "The editor has its own background: light or dark, and from ▾ the checkerboard on or off, or a solid colour from the picker or a hex value",
      "The tool label shows its shortcut, Select (V) or Direct select (A)",
      "The VectorCraft note has new wording and a bigger close button",
      "File sidebar: Settings for this file and Customise this file (was Advanced customisation) sit above the markup, which fills what's left without hiding anything",
      "Settings: each group has a divider, a clearer heading and a line saying what it covers"
    ]
  },
  {
    version: "0.9.0",
    date: "19 November 2026",
    notes: [
      "Two tools in the editor, like a vector app: Select (V) for whole elements and Direct select (A) for a path's points",
      "Select puts a box round the selection: drag its handles to scale (Shift keeps proportions, Alt scales from the centre) or the knob on top to rotate (Shift snaps to 15°). Plain paths take the change into their points, everything else gets a transform",
      "Right-click a point (or several) to convert it to a line, curve, quadratic and more, add a point after it, switch it between absolute and relative, or delete it",
      "Alt- or ⌘-click a point to flip it between corner and smooth, and Delete removes selected points rather than the whole path",
      "Clicking an element's tag name in the code selects the whole element, ready to delete or cut",
      "The VectorCraft note moves under the preview, with a close button that this device remembers"
    ]
  },
  {
    version: "0.8.0",
    date: "19 November 2026",
    notes: [
      "The top bar is gone. The logo (click it for About), the desktop app link and Settings sit at the bottom left of the footer, and Advanced sits at the right of the sidebar's tabs. The Mac app keeps a slim empty strip for its window buttons",
      "Editor: drag to resize the code panel and the path tools, and a layout switch (top right) moves them along the bottom for wide artwork",
      "Refreshing the page brings you back to the same file, with the editor open if it was",
      "Points on H and V lines (common in Illustrator exports) can now move sideways as well as up and down",
      "The sidebar's markup box fills the spare height, and Expand is now an Open editor button",
      "Filters: Add rule is a proper button under the last rule",
      "Wording: Inspect is now List view, CSS is now Inject CSS, and Edit contents comes before Edit viewBox",
      "Each row's checkbox and flag are stacked, the canvas hint is crisp, and toggles with an info tooltip no longer show a second, native tooltip on top"
    ]
  },
  {
    version: "0.7.3",
    date: "19 November 2026",
    notes: [
      "Arrow keys move only the selected points on a path, not the whole shape",
      "The editor now says what it is: a basic tool for tidying markup. For real artwork it points to VectorCraft, a free, fuller vector editor (not affiliated)"
    ]
  },
  {
    version: "0.7.2",
    date: "19 November 2026",
    notes: [
      "Responsive layout: on narrow windows and phones the settings panel becomes a drawer along the bottom. Drag its handle to resize it, double-click to tuck it away",
      "The top bar, toolbar, file cards and footer tighten up on small screens, and the footer stacks into three rows",
      "The editor goes full screen on a phone, with the canvas, layers and code stacked"
    ]
  },
  {
    version: "0.7.1",
    date: "19 November 2026",
    notes: [
      "⌘-shortcuts work in the desktop app: they now go through the app's menus, with a new Object menu for the editor's tools",
      "⌘A selects every file in the list, or every shape in the editor",
      "Layers select like Finder: Shift-click for a range, ⌘-click to add or remove one",
      "Break apart (⇧⌘B) splits a path that draws several shapes into one path per shape, in a group",
      "Path tools sit under the code at a fixed height, and clicking in the code no longer drops the selection"
    ]
  },
  {
    version: "0.7.0",
    date: "18 November 2026",
    notes: [
      "Select several elements in the editor: ⌘-click or Shift-click shapes and layers, or drag a box over empty canvas (⌘A selects every shape)",
      "Drag the selection to move it, or nudge it with the arrow keys (Shift for 10)",
      "Bulk tools on a toolbar, the right-click menu and shortcuts: duplicate (⌘D), delete, group (⌘G), ungroup (⇧⌘G), bring forward and send backward (⌘] ⌘[), convert to path and stroke to path"
    ]
  },
  {
    version: "0.6.1",
    date: "18 November 2026",
    notes: [
      "Undo and redo in the expanded editor cover every change: typing, dragging points, nudges and layer edits",
      "Preview CSS now styles the expanded editor's previews too, :root custom properties included",
      "Hovering a layer highlights its shape on the canvas",
      "The editor preview shows the SVG's own canvas with no padding around it",
      "The title bar stays usable while a dialog is open",
      "No more \"No SVGs found there\" message when the desktop app starts"
    ]
  },
  {
    version: "0.6.0",
    date: "18 November 2026",
    notes: [
      "Drag across a path's points to select several, then drag them or nudge them with the arrow keys",
      "Press on the selected path to move all of it",
      "Right-click a layer to duplicate, convert, move or delete it, or drag layers to reorder them",
      "Clicking empty canvas clears the selection instead of picking the whole SVG",
      "The CSS bar says when a selector stops matching after optimising, and which SVGO plugin is the likely cause",
      "About lists the tools that inspired SVGenius"
    ]
  },
  {
    version: "0.5.0",
    date: "18 November 2026",
    notes: [
      "Layers in the expanded editor: every element as a tree you can fold, select and delete",
      "Path tools: drag a path's points and handles, edit its commands, Reverse it, or switch it between absolute and relative",
      "Convert to path for rectangles, circles, ellipses, lines and polygons",
      "Very heavy files (over 3 MB or 15,000 elements) aren't previewed or optimised until you choose Render anyway"
    ]
  },
  {
    version: "0.4.1",
    date: "18 November 2026",
    notes: [
      "Files saved in another app reload straight away (desktop), keeping your settings and flags",
      "Apply optimisation in the expanded editor turns the optimised markup into the editable version",
      "Double-click a file to open the expanded editor",
      "The SVGO plugins show in the simple view too"
    ]
  },
  {
    version: "0.4.0",
    date: "18 November 2026",
    notes: [
      "A simpler first view: an Advanced switch reveals the viewBox and contents tools, rules, every plugin, filters, import and export, and Beta tools",
      "The expanded editor always shows a preview you can click; picking a shape selects its markup so Delete removes it",
      "Preview CSS now overrides inline styles too, so it works on the After preview",
      "Before and after previews always show side by side",
      "Open a file in your default SVG app (desktop)",
      "Fixes: the clipped Strokes become cut-outs row, a joined circle guide and clip control, and an explanation for Flatten transforms"
    ]
  },
  {
    version: "0.3.1",
    date: "18 November 2026",
    notes: ["A bigger app icon"]
  },
  {
    version: "0.3.0",
    date: "18 November 2026",
    notes: [
      "Beta: Optical centring moves artwork so its visual weight sits in the middle, with a strength slider",
      "Auto precision finds the fewest decimal places each file can keep without looking different",
      "Dark mode: follows your system, or pick Light or Dark in Settings",
      "White text on orange buttons, and the app icon's star nudged left so it looks centred"
    ]
  },
  {
    version: "0.2.0",
    date: "18 November 2026",
    notes: [
      "About section with version history and credits",
      "The browser version remembers your files, edits and flags after a refresh",
      "No file limit in the browser any more",
      "Fixed the browser page shifting and leaving a tall gap under the footer",
      "Info tips flip above their button when there's no room below",
      "File sidebar: simpler settings, with Advanced customisation for one-off settings",
      "A loading notice while the code editor starts, and it now warms up in the background"
    ]
  },
  {
    version: "0.1.0",
    date: "18 November 2026",
    notes: [
      "First public release, on the desktop (macOS, Windows) and in the browser",
      "Installable web app that works offline, hosted free on GitHub Pages",
      "Exports download as a zip in the browser, keeping folder structure",
      "Live and Optimise together in one footer control",
      "Brand orange, tidier rows and a clickable info tip"
    ]
  },
  {
    version: "Preview builds",
    date: "17–18 November 2026",
    notes: [
      "Advanced filters, colour flags and checkbox selection",
      "Exact trim bounds, Monaco code editor and an Inspect picker",
      "Report dialog in plain English, plus Beta geometry tools (flatten transforms, cut-outs, merge paths)",
      "Export and clear, file name options, sizes in px or %",
      "Real path merging and edge-to-edge trim",
      "Settings window, per-file settings, gallery view and true-aspect previews",
      "Live updates, file inspector, size and trim controls",
      "Find and replace, preview CSS, attribute rules and third-party SVGO plugins",
      "The first bulk SVGO optimiser"
    ]
  }
]

export interface Credit {
  name: string
  url: string
  licence: string
  what: string
}

export const CREDITS: Credit[] = [
  { name: "SVGO", url: "https://github.com/svg/svgo", licence: "MIT", what: "The optimiser at the heart of the app. Every plugin in the settings is SVGO's." },
  { name: "Paper.js", url: "http://paperjs.org", licence: "MIT", what: "Vector geometry: exact trim bounds, flattening transforms, cut-outs and merging paths." },
  { name: "Monaco Editor", url: "https://microsoft.github.io/monaco-editor/", licence: "MIT", what: "The code editor, the same one that powers VS Code." },
  { name: "React", url: "https://react.dev", licence: "MIT", what: "The user interface." },
  { name: "Tauri", url: "https://tauri.app", licence: "MIT / Apache-2.0", what: "The small, fast desktop app shell, with Rust for file access." },
  { name: "fflate", url: "https://github.com/101arrowz/fflate", licence: "MIT", what: "Zips up exports in the browser." },
  { name: "Vite", url: "https://vite.dev", licence: "MIT", what: "Builds and bundles the app." },
  { name: "TypeScript", url: "https://www.typescriptlang.org", licence: "Apache-2.0", what: "The language the app is written in." },
  { name: "Rust and Serde", url: "https://serde.rs", licence: "MIT / Apache-2.0", what: "The desktop side: scanning folders, reading and writing files." },
  { name: "CSSTree and CSSO", url: "https://github.com/csstree/csstree", licence: "MIT", what: "Parse and minify the CSS inside SVGs, via SVGO." },
  { name: "GitHub Pages and Actions", url: "https://pages.github.com", licence: "Service", what: "Free hosting for the browser version and builds for the desktop app." },
  { name: "Playwright", url: "https://playwright.dev", licence: "Apache-2.0", what: "Used to test the app and take the README screenshots." }
]

/** Tools whose ideas shaped SVGenius. No code is borrowed from them */
export const INSPIRATION: Credit[] = [
  { name: "SVG Path Editor", url: "https://github.com/Yqnn/svg-path-editor", licence: "by Yqnn · AGPL-3.0", what: "The path tools: the command list, draggable points and handles, absolute and relative switching, and Reverse." },
  { name: "Inkscape", url: "https://inkscape.org", licence: "GPL-2.0+", what: "Its XML editor and layers panel inspired the layers tree you can select, reorder and duplicate from." },
  { name: "Browser developer tools", url: "https://developer.chrome.com/docs/devtools", licence: "Chromium / Firefox", what: "The Inspect picker: hover the artwork, click a shape, land on its markup." },
  { name: "VectorCraft", url: "https://getartcraft.com/apps/vectorcraft", licence: "Free · not affiliated", what: "SVGenius's editor is a basic tool for tidying markup, not an art tool. For drawing and richer vector work, VectorCraft is a free, fuller editor." },
  { name: "SVGOMG", url: "https://github.com/jakearchibald/svgomg", licence: "by Jake Archibald · MIT", what: "The original friendly face for SVGO, with live before and after previews." }
]
