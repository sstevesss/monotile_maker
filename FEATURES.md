# What the app can do

Made by `tools/make_features.py` from `features/map.json` and the built page. Never edited by hand.
Search it, or ask: `python tools/feature.py your own words`.

## Index

- **The tile and its edges**: Push, Grow, Carve, Brush size (sculpt), Push strength, Curves, Straight lines (Curves), Smooth step, Smooth edges, Straighten near-straight edges, Keep each tile in one piece, Keep every tile at least brush size, Reset to roundest, Edges and rules, Matching edge, turning points and mirror marks, Show where a push comes out, Edges on a mirror line, Tiles that cannot be sculpted, The letters A and B
- **Kinds of repeat**: Two tiles, Pairs: ready two-tile patterns, Size of tile A (%), How the tiles repeat (Repeat), Kaleidoscopes, Exact shapes, Paint modes: Inside, Flow, Matching, Spin, Strips (friezes), Detail (Coarse, Medium, Fine), Corner angle, Stretch, Get mine back
- **Painting**: Paint, Brush (smooth and soft), Speckle, Size (paint), Opacity, Steadiness, Hold still to straighten, Eraser, Fill, Gradient fill, Shapes, Stamp, Text, Photo in a tile, Magic brushes: vine and pattern brushes, Make a brush, Reshape the last magic stroke
- **Objects, layers and clipboard**: Select and move, Cut, Copy, Paste, Duplicate, Objects list, To front, forward, back, to bottom, Group and Ungroup, Layers, Clear drawing
- **Colours and effects**: Colours and palettes, Inks that follow the tile colour, Pick a colour from the drawing, Rainbow ink, Effect: Neon, Metallic, Flat, Tile colours, Night tiles
- **Looking at it**: Hide or show guides (the eye), Tile outlines, View settings, Zoom, Pan and Fit, Turn the view, One tile or the whole pattern, Hide everything but the drawing, Jelly wobble, Metamorphosis, Look: what could it be?, Speed: what slows it down
- **Curved views**: Curved view (spiral), Ball view, Disc view (circle limit), Solid view
- **Never-repeating tiles**: Never repeating, Edge of a never-repeating tile, Hat to turtle shape, Doodle on never-repeating tiles, Colour the never-repeating tiles by
- **Saving and sharing**: Autosave: what is kept after a reload, My designs, Save a version and Duplicate, Back up all designs, Project file, Open a file, New, Undo and Redo, Link to this design, Add from a link or code, Drop a file on the page
- **Printing and exports**: Share and save, Pattern picture and tile picture (PNG), Colouring page, Tile outline (SVG), 3D print, Print kit, Cut-out tiles, Paper bauble, Paper solid, Long strip, Hidden 3D picture
- **Playing and learning**: Welcome note and first screen, Surprise me, No eyes, Explore, Eight characters, Take it apart, Fit my shape, Play my editing history, Follow the thread, Show me round (the tour), What am I looking at? (the ? button), Why does it work? (explainer cards), Further reading, Suggest an idea, The creature of a first visit
- **Keys, settings and devices**: Find anything, Keyboard shortcuts, Menu, Settings, Fade buttons while drawing, Ghost cursors on the other copies, Light or dark, Hot ring, Right-click swaps a pair, Fingers, pen and the quick wheel, Phone layout
- **Ideas underneath**: Cells, Outline, Strokes, Old painting

## The tile and its edges

- **Push** (push): Drag to bend and stretch an edge of the tile; the matching edges and the painting follow. Push strength starts 1.5 (0.5 to 4). Files 10, 17. Watch: A push lets a hand-edited curve (Curves) go; Undo brings it back. A side on a mirror line cannot be bent.
- **Grow** (grow): Drag outwards from a tile to spread it cell by cell; the paint stays where it is. Brush size starts 6 (1 to 12). Files 10. Watch: Unlike Push, paint does not move with Grow or Carve; only a bucket fill that reached the edge is stretched to reach the new one.
- **Carve** (carve): Drag over a tile to give some of it to its neighbour; the paint stays where it is. Files 10. Watch: With one tile the tile keeps its size: what is carved from one copy goes to another. Strips are the exception, where it can carve into the empty air.
- **Brush size (sculpt)** (brush-size-sculpt): How big an area Push, Grow and Carve affect. Brush size starts 6 (1 to 12). Files 17, 10. Also: reach radius area wide narrow push moves too much too little, sculpting circle too big, fine detail, size of the push circle.
- **Push strength** (push-strength): How far Push moves the tile for each bit you drag; 1 follows the pointer. Push strength starts 1.5 (0.5 to 4). Files 17, 10. Also: sensitivity too fast too slow push overshoots weak strong, jumps too far, barely moves, gentler.
- **Curves** (curves): Edit the tile's edges as points and handles; the matching edges follow, the cells are handed out to suit the curve, and the painting keeps its place inside the outline. Files 11c, 11e.
- **Straight lines (Curves)** (straight-sides): In Curves a straight side stays straight while its corners move, a point added to it makes a sharp corner, and a dragged corner is pulled gently to level, upright, 15 degree steps and equal lengths, with a light guide line and a ring on what it...
- **Smooth step** (smooth-step): Each click evens out the tile's shape a little, trimming spikes and filling notches, and turns Smooth edges up to 8 if it was lower. Files 11.
- **Smooth edges** (smooth-edges): Rounds off the drawn line of the tile's edges on screen and in exports; a new tile starts at 8. Smooth edges starts 8 (0 to 40). Files 06. Watch: At 0 the edges show the cell steps: that is the slider, not a fault. A file saved without a number opens at 0.
- **Straighten near-straight edges** (straighten-edges): Draws edges that are within about a pixel of straight as truly straight lines. Files 06, 16. Watch: Only the drawing changes; the cells do not.
- **Keep each tile in one piece** (keep-one-piece): Stops edits from breaking a tile into separate bits. Files 03, 14. Watch: With it off a push may leave a tile in bits; the painting follows either way (since 2026-12-31).
- **Keep every tile at least brush size** (min-size): Stops Push, Grow, Carve and smoothing from squeezing a tile smaller than a small brush. Files 03. Watch: Only counts when there is more than one tile.
- **Reset to roundest** (reset-round): Replaces your shape with the roundest tile for these settings. Files 12, 17. Watch: One Undo step, no question asked. The round tile becomes a design of its own; the old one stays in My designs (since 2026-12-31).
- **Edges and rules** (rules-popup): A pop-up with the edge settings: keep in one piece, minimum size, Smooth edges, straighten and Reset to roundest. Files 28d, 28c. Also: where is the smoothing slider, edge options, shape settings, edge settings, sculpt options.
- **Matching edge, turning points and mirror marks** (sculpt-marks): With a sculpt tool, pointing at an edge shows the edge it must match, numbered turning points, mirror lines and a small M on mirror edges. Files 11b. Watch: Drawn on screen only, never in saved pictures.
- **Show where a push comes out** (push-arrows): While you push, grow or carve, arrows or dots show where the same change comes out on the tile, and a line says why nothing moved. Files 11b2.
- **Edges on a mirror line** (mirror-edge): A side lying on a mirror line must stay straight, so pushing it does nothing; other sides can move. Files 11b, 11b2. Watch: Pick a kind of repeat from Slide and turn (no mirrors) if every edge should move.
- **Tiles that cannot be sculpted** (locked-shape): With one tile the kaleidoscopes (Mirror boxes, the 6-way, 8-way and 12-way ones: pmm, p4m, qp4m, p3m1, p6m, fp6m) and all exact shapes are fixed: paint them only. Files 03, 28d.
- **The letters A and B** (ab-labels): With two tiles, an A and a B mark which tile is which. On screen only, never in saved pictures. Files 07. Watch: Not shown in the Curved view or Metamorphosis. Moves below an eye stamp so it does not sit on it.

## Kinds of repeat

- **Two tiles** (two-tiles): Makes the pattern from two different shapes, A and B, instead of one. Files 19, 13. Watch: Switching One tile and Two tiles keeps each design; strips and p4m, p6m have one tile only.
- **Pairs: ready two-tile patterns** (pairs): Starts a known two-tile pattern (Diamond checkerboard, Big and small squares, Octagons and squares, Circles and stars, Wave strips, Hexagons and triangles, Triangle checkerboard, Hexagons and diamonds) replacing the current pair. Files 13.
- **Size of tile A (%)** (tile-a-size): How much of the shared area tile A gets; it resizes an unedited starting pair and is used by Reset to roundest and Fit my shape. Size of tile A (%) starts 50 (20 to 80). Files 13. Watch: Does not resize a sculpted pair or the checkerboards.
- **How the tiles repeat (Repeat)** (repeat-library): The library of kinds of repeat, with picture cards, tabs, search, Detail, corner angle and Stretch. Files 28d, 28b, 17.
- **Kaleidoscopes** (kaleidoscopes): Kinds where every edge is a mirror. In the 8-way and 12-way ones what you paint is also mirrored inside the tile, shown by dashed lines. Files 03, 11b.
- **Exact shapes** (exact-shapes): Tilings of true straight-sided polygons (Kepler, Cairo and others) that can be painted but not reshaped. Files 02d. Also: perfect polygons crisp straight sides archimedean hexagon square dodecagon, no pixel steps, true polygons, ruler straight, Cairo, Kepler.
- **Paint modes: Inside, Flow, Matching, Spin** (paint-modes): On exact shapes, says where a stroke goes: cut at its shape, running across shapes, per copy, or turned six ways. Files 02d. Watch: Only on exact shapes. The mode belongs to the stroke: switching changes new strokes only.
- **Strips (friezes)** (strips): Seven kinds that repeat one way only, in one row with a free top and bottom. Files 02e. Also: border frieze ribbon band washi bookmark one row, single line pattern, footprints, long border, one row pattern, edging.
- **Detail (Coarse, Medium, Fine)** (detail): How many cells the tile is made of: Coarse, Medium or Fine; finer gives finer shaping. Files 17, 02. Also: resolution pixels finer coarser, blocky jagged steps, more precise, squares too big, fine coarse.
- **Corner angle** (corner-angle): Leans the repeat: 90 degrees gives squares, lower gives rhombuses; only for Slides only and Half turns. Corner angle starts 90 (15 to 90). Files 05, 01.
- **Stretch** (stretch): Stretches the whole repeat and its paint: above 1 taller, below 1 wider. Stretch starts 1 (0.5 to 2). Files 05, 01, 02. Watch: Not for quarter turns or triangle kinds.
- **Get mine back** (get-mine-back): After a new kind of repeat replaces a tile you worked on, a button puts yours back. Files 17, 04. Watch: Stays for five edits of the new kind. Not on never-repeating tiles or during the tour. Yours is also in My designs.

## Painting

- **Paint** (paint): Draw on a tile and every copy gets the same, turned or mirrored with it. Files 08b, 17b, 17. Also: draw doodle decorate colour in, shows in every tile, mirrored writing, decoration, add colour to the tile, draw on it, pattern on the pieces.
- **Brush (smooth and soft)** (brush): Freehand drawing with a smooth or soft-edged line. Soft edge starts 50 (5 to 100). Files 17b, 08b. Also: pencil pen marker freehand line scribble draw, draw a line, doodle.
- **Speckle** (speckle): Sprays dots as you move; going slowly or back over a place builds them up (a still pointer adds none). Density starts 100 (25 to 300). Files 08b, 17b. Also: spray airbrush spatter dots texture grain, spray can, grainy.
- **Size (paint)** (pen-size): Width of the brush, eraser and stamps and thickness of shape outlines; also [ and ], the wheel while drawing, or Ctrl+drag. Size starts 1.2 (0.3 to 6). Files 17b, 08b. Also: line too thick too thin, bigger smaller brush, width, pressure, thickness, fat line, thin line.
- **Opacity** (opacity): How strongly new paint covers what is under it; for the eraser, how much it rubs out. Opacity starts 100 (5 to 100). Files 17b, 08b. Watch: Stamps ignore it.
- **Steadiness** (steadiness): Smooths a shaky hand: the line trails the pointer as if on a string. Steadiness starts 0 (0 to 100). Files 08b. Also: wobbly shaky jittery lines, stabiliser, lag behind the pointer, shaky hand, smoother lines.
- **Hold still to straighten** (hold-straighten): Hold still at the end of a stroke and it becomes a straight line, or a circle or ellipse if closed. Files 08b, 17b. Watch: Brush and eraser only.
- **Eraser** (eraser): Rubs out paint where you drag. Soft edge starts 0 (0 to 100). Files 08b. Watch: It rubs out paint, not the tile shape; right-click swaps to and from it. Also: rub out remove delete part of a drawing mistake, rubber, undo part of a line, get rid of a mark.
- **Fill** (fill): Pours a colour or gradient into an area, up to the tile edge or your lines. Tolerance starts 25 (0 to 100). Files 08b, 14b. Also: bucket paint flood colour a region, leaks, gap left unfilled, white sliver wedge at the edge, paint bucket, fill an area, colour leaked, white gap.
- **Gradient fill** (gradient): A fill that blends between colours: straight, round or sweeping, once, repeated or back and forth, with handles to drag on the pattern. Times round starts 6 (2 to 24). Files 08d, 17d.
- **Shapes** (shapes): Draws lines, rectangles, ellipses, triangles, polygons, stars, rounded boxes, click-by-click corners and freehand shapes. Sides starts 6 (3 to 12). Files 08i, 08b.
- **Stamp** (stamp): Click to place a googly eye, smile, heart or star. A stamp of your own (made in Make a brush) is picked in the brush library. Files 08b, 17f. Watch: A push moves a stamp but does not change its size. Also: sticker eyes face emoji creature, googly eyes, add a face.
- **Text** (text): Tap the tile and type; the words repeat with the tile. Fonts: Plain, Serif, Round, Typewriter, Hand. Line spacing starts 1.2 (0.5 to 2.5). Files 08l. Watch: A mirrored copy shows mirror writing. Not for never-repeating tiles.
- **Photo in a tile** (photo): Puts a picture from your computer into the tile, so it shows in every copy; move and turn it with Select. Files 08k. Watch: Photos are left out of share links; save a project file to send them. At most 8 different photos in a design.
- **Magic brushes: vine and pattern brushes** (pattern-brush): Brushes that grow a leafy vine or repeat a little piece (rope, braid, ribbon, hearts and more) along your stroke. Files 08b, 17e. Also: decorative border chain rope leaves magic brush library gallery, vine, hearts, ants, decorative line.
- **Make a brush** (own-brush): A window to draw your own piece, or load an SVG, and paint with it repeated along a stroke or as a single stamp. Line size starts 8 (1 to 40). Files 17e, 17f, 17g, 17h. Watch: Keys wait while this window is open. Save and use keeps the brush; Try it does not.
- **Reshape the last magic stroke** (magic-reshape): Sliders that change the width, leaves, gap and piece length of the vine or pattern stroke drawn last. Width % starts 100 (30 to 300). Files 17b, 17e. Watch: Acts on the last magic stroke only, and shows only while a magic brush is in hand.

## Objects, layers and clipboard

- **Select and move** (select): Pick painted strokes, stamps, words or photos to move, resize, slant or turn them; every copy follows. Files 08e. Watch: Moves paint, not the tile. Double-click an edge adds a corner; Alt with a corner pulls one corner.
- **Cut, Copy, Paste, Duplicate** (clipboard): Cut, copy, paste or duplicate the picked strokes, here or into another design. Files 08h. Watch: The Old painting cannot be copied, only strokes.
- **Objects list** (objects-list): Every stroke on the layer as a list, to find, pick, rename, hide or show, group and restack. Files 08j, 17i. Watch: A hidden object is left out everywhere, also in saved pictures, until shown again.
- **To front, forward, back, to bottom** (restack): Moves the picked objects in front of or behind others on the same layer. Files 08j. Also: drawing is underneath, covered hidden behind another, stacking order z-order, bring to front, send to back, on top.
- **Group and Ungroup** (group-objects): Ties picked objects together so they move, hide and stack as one. Files 08j. Also: join combine several strokes move together, split apart, stick together, move as one, ungroup.
- **Layers** (layers): Separate sheets of paint with their own opacity, blend mode (Normal, Multiply, Screen, Overlay, Darken, Lighten, Colour) and visibility; add, merge or delete them. Layer opacity starts 100 (0 to 100). Files 08a, 17c.
- **Clear drawing** (clear-drawing): Rubs out everything painted; the shape stays and Undo brings the paint back. Files 17. Also: delete all paint wipe empty remove everything, drawing gone, rub everything out, start the painting again.

## Colours and effects

- **Colours and palettes** (colours): The paint colour: ready palettes, picker, hex code, recent colours, your own palettes, and colours that follow the tile. Files 17b, 06b. Watch: Choosing a colour changes new paint, not strokes already drawn (except a gradient being edited).
- **Inks that follow the tile colour** (follow-ink): See-through white and black inks that show each copy's own tile colour lighter or darker. Files 06b. Also: paint colour differs per tile, shade tint, changes when theme changes, lighter and darker ink, different on each copy, shading.
- **Pick a colour from the drawing** (picker): Click the pattern to take that colour as the paint colour; holding Alt does too. Files 17b, 08b. Also: eyedropper dropper sample match copy a colour, get that exact colour.
- **Rainbow ink** (rainbow): The paint colour changes along the line as you draw. Files 17b, 08b. Watch: Choosing another colour ends it. Also: multicolour changing colours cycle, colours change along the line, multicoloured.
- **Effect: Neon, Metallic, Flat** (effects): New strokes glow like a neon tube or shine like metal; Flat turns the effect off. Glow starts 50 (0 to 100). Files 08b, 08c, 17b. Also: glow light shiny gold silver copper shine, blurry halo, night sign, neon, metallic, glowing.
- **Tile colours** (tile-colours): The colour scheme of the tiles: themes (Classic, Pastel, Ocean, Sunset, Forest, Neon, Greyscale, Paper), your own mix from one colour (Opposites, Neighbours, Three-way, Earthy, Soft; Random picks both), and night tiles. Files 06b, 07, 28d.
- **Night tiles** (night-tiles): Dark tiles so bright and neon paint glows. Files 07, 17b. Watch: Saved in the design only while Save them with the design is on. Also: dark tiles black background, everything went dark, neon does not glow, tiles went black, glow in the dark.

## Looking at it

- **Hide or show guides (the eye)** (eye-button): Hides or shows outlines, A/B labels, mirror marks and other guides on screen. Files 28, 07. Watch: Outlines hidden with the eye are also left out of saved pictures of the pattern; the colouring page always has them.
- **Tile outlines** (tile-outlines): The lines between tiles, on screen and in saved pictures of the pattern. Files 07. Watch: Both this switch and the eye must be on for lines to show or be saved.
- **View settings** (view-popup): A pop-up with zoom, turning, outlines, marks, Curved view, Jelly wobble and Metamorphosis. Files 28d. Also: display options where is rotate and zoom, display menu, rotate and zoom controls.
- **Zoom, Pan and Fit** (zoom-pan): Zoom with the wheel, pinch or buttons; drag with Pan, Space or the middle button; Fit puts the view back. Zoom starts 32 (10 to 90). Files 05, 17, 28. Watch: Fit changes only the view, never the tile.
- **Turn the view** (rotate-view): Turns the whole pattern on screen and in exports. Rotate view (degrees) starts 0 (-180 to 180). Files 05, 35. Watch: The turn also shows in exported pictures. Also: rotate tilt angle sideways upside down crooked, turn the screen, sideways view, level it.
- **One tile or the whole pattern** (one-tile-view): Shows only the tile itself, without the copies around it. Files 17, 07. Watch: Only the screen: exports still give the whole pattern. A stroke must start on the shown tile.
- **Hide everything but the drawing** (bare-page): Hides every button and panel; the same key or Show buttons brings them back. Files 35. Also: all buttons vanished disappeared menus gone, full screen clean screenshot focus, toolbars gone, only the drawing.
- **Jelly wobble** (jelly): Makes the pattern wobble for fun; click anywhere to stop. Files 18. Also: animation wiggle moving shaking, wobble, jiggle, bouncy.
- **Metamorphosis** (metamorphosis): Previews the edges changing from straight to your shape, left to right, like an Escher strip. Files 18, 07. Watch: Editing is paused while it is on, and a saved picture shows the metamorphosis too.
- **Look: what could it be?** (look-window): Shows your tile alone and dark, to turn it, add eyes and smiles, push it a little and name it. lookSize starts 4 (1 to 12). Files 28h. Watch: The name goes to the design; eyes and marks stay on the tile.
- **Speed: what slows it down** (speed): What makes the app slow or jerky, and what helps. Watch: Figures are from a headless browser without a graphics card (2026-12-31). Detail made little difference there; layers were not measured.

## Curved views

- **Curved view (spiral)** (curved-view): Bends the flat pattern into a spiral, ball, disc or solid (a strip into a ring) that you can draw on and save as a picture. Files 07b. Watch: The design is not changed: Flat view brings the pattern back.
- **Ball view** (ball): The pattern on a turnable ball; drag beside it to turn it, on it to use the tool in hand. Files 07b. Watch: Turning the ball is not in Undo; Fit resets the turn. Not for strips (they become a ring). Also: globe sphere planet 3d round, wrap round a ball.
- **Disc view (circle limit)** (disc): The pattern shrinking toward the rim of a disc, with a slider for how many tiles meet. spMeet starts 1 (0 to 3). Files 07a, 07b. Watch: Near the rim tiles are smaller than a pixel: zoom in before drawing there.
- **Solid view** (solid): The pattern wrapped round a tetrahedron, cube, octahedron, icosahedron or dodecahedron, to turn and draw on. Files 07c. Watch: A solid is greyed when the kind of repeat has no turns that fit it; exact shapes and strips have none. It picks its own colours.

## Never-repeating tiles

- **Never repeating** (never-repeating): A separate editor for tilings that never repeat (Spectre, Hat to turtle, Penrose rhombs, Penrose kite and dart, Ammann-Beenker, Ammann A2); only side shapes change, never the layout. Files 27a, 27g.
- **Edge of a never-repeating tile** (aper-edge): Shape one side by dragging its dots or with the Push tool, or pick a ready-made edge (Straight, Wave, Bump, Hook, Zigzag, Square notch) or a random one; every tile follows. Files 27c, 27d, 27d2.
- **Hat to turtle shape** (hat-shape): Slides the hat tile's proportions, 10 to 80: 30 is the turtle, 60 the hat. Shape (30 turtle, 60 hat) starts 60 (10 to 80). Files 22, 27g. Also: einstein morph slider proportions, hat to turtle, shape slider.
- **Doodle on never-repeating tiles** (aper-doodle): Draw on a tile and every tile of that shape gets the same, with the paint panel's brushes, colours and effects. Files 08g, 27b, 27e. Watch: No fill, text, stamps, shapes, select or layers there.
- **Colour the never-repeating tiles by** (aper-colours): Picks the colour theme, and what decides each tile's colour: the way it faces, its cluster family, or to pick out the odd ones. Files 27b, 27g.

## Saving and sharing

- **Autosave: what is kept after a reload** (autosave): The design on screen is kept in this browser as you work and comes back after a reload; each editor and tile count has its own copy. Files 16, 30.
- **My designs** (my-designs): A gallery of your designs kept in this browser: open, rename, duplicate, delete with Undo, and save versions. Files 30. Watch: A design becomes an entry only once it has been changed. Entries live in this browser only.
- **Save a version and Duplicate** (save-version): Save a version keeps a copy of this moment; Duplicate keeps the old design and carries on in a new copy. Files 30.
- **Back up all designs** (backup): Saves every design in My designs as one file; opening that file adds them back. Files 30, 16. Watch: Holds designs only: your own brushes, palettes, gradients and settings are not in it.
- **Project file** (saved-file): Saves the whole design, paint and photos included, to a file that can be opened again. Files 16, 32. Also: save to disk download json send to someone keep forever, download my design, send a file, keep on disk.
- **Open a file** (open-file): Opens a saved project or a backup, in whichever editor it belongs to. Files 16. Watch: A newer, foreign or damaged file changes nothing and says why. Also: load import restore, file will not open, damaged, newer version, open a saved file, import design.
- **New** (new): Starts a plain tile, a ready-made design, a surprise, a fitted shape, a file or a link; what you had is kept. Files 34, 29b, 17. Watch: Starting something new does not ask: the old design stays in My designs (if it had been changed) and one Undo brings it back.
- **Undo and Redo** (undo): Steps back one change or brings it back; two-finger tap undoes and three-finger tap redoes on touch. Files 04. Watch: Zoom, pan and colours picked for tiles are not steps, and history is gone after a reload.
- **Link to this design** (share-link): A link with the design inside it, to copy and send; nothing is uploaded. Files 31. Also: url send to a friend web address, photo missing from link, link too long, painting dropped, send a link, share with a friend, link broken.
- **Add from a link or code** (share-code): Paste a link or code someone sent: a design, brush, palette or gradient; also gives yours to send. Files 33, 31. Also: import shared brush palette paste code, paste a code, someone sent me a brush, import palette.
- **Drop a file on the page** (drop-file): Drag a file onto the page: a saved design opens (a backup adds its designs), a picture goes into the tile as a photo, an SVG opens Make a brush. Files 17f, 16, 08k.

## Printing and exports

- **Share and save** (share-window): One window for every way out: links, pictures, prints, vector and 3D files and project files, with a preview. Files 32. Watch: There is no Print button: save a picture, SVG or PDF and print that file.
- **Pattern picture and tile picture (PNG)** (picture-export): Saves a picture of the pattern in a chosen size, or one of each tile with a see-through background. Files 32, 18. Watch: Outlines appear in it only while Tile outlines and the eye are both on.
- **Colouring page** (colouring-page): Black outlines on white, A4 or Letter, to print and colour in. Files 32, 18. Watch: Keep my drawing keeps lines, stamps, words and photos but leaves out bucket fills and the Old painting.
- **Tile outline (SVG)** (svg-export): One of each tile as a vector file in millimetres, with its colour and painting, for cutting machines and drawing apps. Starting square edge (mm) starts 50 (10 to 300). Files 15, 27f, 08c.
- **3D print** (printing-3d): A solid tile or a cookie-cutter wall as an STL file. Height (mm) starts 8 (1 to 40). Files 15, 27f. Watch: No check covers how the files behave in a slicer. Not for strips. Also: stl cookie cutter printer slicer physical tile, 3D print.
- **Print kit** (print-kit): Fills a laser sheet or a 3D printer bed with whole tiles: one cut file, or a 3D file with a colour per kind of tile. Gap between tiles (mm) starts 3 (1 to 10). Files 32b. Watch: Repeating tiles only; not for strips.
- **Cut-out tiles** (cut-out): A two-page PDF to print: the tile many times over to cut out with scissors, and how they fit together. Files 32i, 32f. Watch: Repeating tiles only. With my painting off prints outlines with a cat on each.
- **Paper bauble** (bauble): A sheet of card to print, cut, fold and glue into a ball with your pattern on it. Ball size (mm) starts 75 (40 to 110). Files 32g, 32f. Watch: Repeating tiles only, not strips. Print at full size; the sheet has a 100 mm check.
- **Paper solid** (solid-kit): A sheet of card to cut, fold and glue into a cube or another solid with your pattern on it. Edge length (mm) starts 60 (20 to 170). Files 32h, 32f. Watch: Repeating tiles only, not strips or exact shapes, and only kinds with turns that fit a solid.
- **Long strip** (long-strip): A long, low picture of a strip for washi tape, a bookmark, an A4 page border or your own size, with ends that meet. Files 32c. Watch: Offered for strips only. Also: tape bookmark border print frieze banner, washi tape, long thin picture.
- **Hidden 3D picture** (hidden-3d): A magic-eye picture made from your pattern that hides your tile, a heart, star, cat, word, drawing or your own picture. Dots apart starts 105 (60 to 150). Files 32d, 32e.

## Playing and learning

- **Welcome note and first screen** (welcome): A first visit opens on a creature with a note offering Surprise me, the tour, ready-made designs or a plain tile. The creature is not saved or an Undo step until something changes. Files 44, 29b.
- **Surprise me** (surprise): Makes a random creature-like tile with new colours and eyes. Files 18b, 18. Watch: Undo brings back what you had, colours and sliders too. Also: random generate inspire idea lucky, random tile, give me an idea, roll the dice.
- **No eyes** (eyes-off): Takes the eye stamps off a surprise or Look creature, as one Undo step. Files 18b. Watch: Shown beside Another and in Find anything only while there are eyes. Also: remove the eyes googly face take eyes away, remove eyes, no face, delete the eyes.
- **Explore** (explore): A pop-up with Eight characters, Look, Photo, Take it apart, Fit my shape and replay. Files 28d. Also: more things to do with my tile, fun extras, play menu.
- **Eight characters** (characters): Shows your tile eight ways (worn smooth, zigzagged, spiky and more); keep the ones you like. A little to a lot starts 7 (1 to 10). Files 14b, 14. Also: variations mutations breed alternatives random shapes, mutate, eight versions.
- **Take it apart** (take-apart): Cuts your tile along the plain tiles behind it and moves the pieces to make the plain shape. From your tile to the plain shape starts 0 (0 to 1000). Files 28f. Also: puzzle dissection proof same area animation pieces, pieces fly apart, why same area.
- **Fit my shape** (fit-shape): Draw an outline or give a picture of a shape and get the closest tile to it. Files 13b, 12. Watch: It may switch to another kind of repeat; Get mine back returns the old tile. Not for strips.
- **Play my editing history** (replay): Animates the changes made since the page was opened. Files 14. Watch: Only this visit and only the last 150 steps; history is not kept over a reload. Repeating tiles only. No check covers it.
- **Follow the thread** (thread): Tap a painted line to light up everything it joins across the pattern. Files 08f. Watch: A novelty; Esc turns it off. Also: connected lines loop maze glow pulse, follow the line, connected path, glowing loop.
- **Show me round (the tour)** (tour): A four-step first-time tour that lights one control at a time; your own design comes back afterwards. Files 41. Watch: While it runs, presses outside the lit part are stopped; Esc or Skip ends it.
- **What am I looking at? (the ? button)** (explain-show): Plays how your tile gets to every other place in the pattern. Files 43. Watch: A press on the drawing only ends it; it never changes the design. On never-repeating tiles and on the Ball, ? opens an explainer card instead.
- **Why does it work? (explainer cards)** (explain-cards): Small cards with pictures about why the pattern repeats, why a side will not move, or why there are only 17 ways. Files 42. Also: maths reason theory wallpaper groups explanation, why does it work, maths explanation.
- **Further reading** (further-reading): The people whose ideas the app is built on, with links. Files 35. Watch: README has the same list: change both together. Also: credits sources authors who made this references, who invented this.
- **Suggest an idea** (ideas): Opens the app's ideas board on GitHub in a new tab. Files 28d, 40. Watch: A small note offering it comes up once, a minute after the first press of a first visit. Also: feedback bug report feature request contact, suggest something, report a problem.
- **The creature of a first visit** (first-creature): A first visit opens on the same creature every time: its sides grow from straight to curved, then the eyes pop in. Files 44. Watch: Not saved, and no Undo step, until something changes. Any press or key ends the growing; reduced motion skips it.

## Keys, settings and devices

- **Find anything** (find): Type a word (Ctrl+K or /) to find and run any command, kind, brush, colour theme or setting. Files 36, 35. Also: search where is the button, cannot find an option, command palette, where is it, command list.
- **Keyboard shortcuts** (keys): Lists every key and lets you change them or turn single keys off. Files 35. Watch: Keys wait while a window or a question is open. The same list (COMMANDS) feeds the keys, this window, Find anything, the keys named in tooltips (keyTips) and the menu.
- **Menu** (menu): Clear drawing, save a version, open a file, settings, light or dark, tour, help, reading and the ideas board. Files 28d, 28. Also: three lines hamburger more options, three dots.
- **Settings** (settings): How the app behaves: fade buttons while drawing, ghost cursors, straighten, ? buttons, finger and pen options. Files 28d, 28c. Also: preferences options, turn things off.
- **Fade buttons while drawing** (fade-buttons): Buttons and panels fade while you push, grow, carve, paint or doodle. Files 17. Also: menus disappear when drawing, toolbar vanishes, see-through buttons, toolbar disappears while drawing, faded menus.
- **Ghost cursors on the other copies** (ghost-cursors): While painting, faint circles on every other copy show where the same paint lands. Files 17b. Also: extra rings circles following my pointer, circles following the mouse, copies of my pointer.
- **Light or dark** (light-dark): Switches the app's look between light and dark. Files 28. Watch: This is the buttons and page; tile colours are a separate setting. Also: dark mode theme of the interface white screen too bright, theme of the buttons.
- **Hot ring** (hot-ring): Eight slots of your own brushes and tools on the drawing; tap Q to show it, hold Q to pick by sliding. Files 39. Also: radial wheel favourites quick palette circle on the screen, favourite tools, ring of buttons, quick switch.
- **Right-click swaps a pair** (right-click): On the drawing, right-click swaps brush and eraser, Grow and Carve, filled and outline, plain and gradient fill, smooth and sharp point. Files 28e. Watch: Tools without a pair do nothing; the browser's own menu never shows on the drawing.
- **Fingers, pen and the quick wheel** (touch): Pinch zooms, two fingers pan, a two-finger tap undoes; a finger held still opens a wheel of colours, brushes and Undo. A pen's side button opens the wheel on a phone and the hot ring on a bigger screen. Files 38, 28.
- **Phone layout** (phone): At 700 px wide or less the tools are a bottom bar (Sculpt, Brush, Eraser, Repeat, Share) with a pull-up sheet for settings; the Menu (top left) holds the rest. Files 37, 28, 17. Watch: On a computer the side panel is never shown; its controls sit in bars and pop-ups.

## Ideas underneath

- **Cells** (cells): A tile is made of small squares or triangles, each knowing its tile and copy, so gaps and overlaps cannot happen. Files 02, 03. Watch: Never change a grid's base order: saved files hold one entry per cell in that order.
- **Outline** (outline): The line round each tile, traced from the cells and then smoothed; what is drawn and exported. Files 06. Watch: outlinesNow keeps the last result: anything new the outline depends on goes into its key. Also: edge shape border contour, border of the tile, edge line.
- **Strokes** (paint-strokes): Paint is kept as strokes drawn sharp at any size, shared by every copy; Push and smoothing move them with the tile. Files 08b, 09. Also: recipes vector paint, drawing moved or distorted after changing the shape, drawing data, moved after push, saved strokes.
- **Old painting** (old-painting): Pixel paint from older designs, kept as a bottom layer and drawn as before. Files 08, 08a. Watch: The eraser rubs it out when the design has only one layer, or while Old painting is the row picked in Layers.
