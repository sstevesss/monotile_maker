# Monotile Sculptor

**Try it: <https://sstevesss.github.io/monotile_maker/>** (runs in your browser, nothing to install)

Monotile Sculptor is a toy for making tiles that fit together with no gaps and no overlaps, like the
drawings of M. C. Escher. You push, grow and carve a shape, and every copy of it across the pattern changes at
the same time, so the pattern always fits. Then you paint on it, and the painting repeats too.

## Progress

```
Overall      ██████████████████░░  70 of 76 phases (92%)

✅ Foundations: save format, tests, new layout, phones and pens      done
✅ Palettes, matching edges, My designs, share links, export         done
✅ Curve editing                                                     done
✅ All 17 kinds of repeating pattern                                 done
✅ The big paint update                                              done
✅ Brushes and stamps in and out as SVG files                        done
✅ UI review and redesign (including hotkeys)                        done
✅ New starter designs                                               done
✅ Whole-app speed review                                            done
✅ Old side menus moved into the new design                          done
✅ Hot ring, Explore, brush window and our own icons                 done
✅ Drawing with objects (cut, copy, paste, object list)              done
✅ Hexagon + triangle pairs                                          done
✅ Hexagon slide, half turns and flip-slides on triangles            done
✅ Three names on every repeat card (nickname, name, maths code)     done
✅ A link preview card with a 2-second loop                          done
✅ Holiday wrapping paper and more starter designs, in folds         done
🔶 Print-ready kits (laser sheets, multi-colour 3D)                  first version
🔶 The Unsculptables: fixed shapes made for painting                 eight exact tilings in
✅ Hexagon crossed flip-slides on triangles                          done
✅ Photos in tiles                                                   done (bending may come later)
✅ Spiral view: one centre, two centres or rings                     done
✅ Circle Limit disc and ball                                        done
✅ Further reading: credit for the ideas used                        done
✅ Strip patterns, with a free top and bottom, rings, long pictures  done
✅ Gradients easier to colour (pick an end, then any colour)        done
✅ Old gradients opened again to edit (double-click, Edit gradient) done
✅ A Text tool with everyday fonts                                   done (letters as outlines later)
✅ Rounder freehand lines, and tiles without hairlines               done
✅ Hidden 3D pictures (Magic Eye)                                    done
🔶 Explainers, and the app in a classroom                            "?" shows how a pattern is made; tiles to print and cut out
🔶 Maths review: published ideas worth using                         search done, trials next
⬜ Lightning review: sharper maths for bent pictures                 planned
✅ A livelier Circle Limit disc                                      done
✅ Platonic solids: draw on a cube, a pyramid and friends            done, with a sheet to cut and fold
🔶 Bauble kit: the ball laid flat to cut and fold                    in the app, to be folded in real card
✅ A first-time tour of a few features                                done
✅ A finer triangle grid (12 straight directions)                    done
🔶 A finer square grid (8 straight directions)                       step 1: three new kinds
```

Updated 2027-01-01 (a push keeps the crisp sides it does not touch, and stamps sit cleanly in their fills; crisp straight sides in Curves, with a gentle pull and guide lines, and painting that follows a moved corner smoothly; your painting goes along with every push, and Reset to roundest keeps your old design; pushed edges come out smooth from the start, and fills follow them; a livelier first screen, and a Surprise me that makes little creatures; your tile is kept when you change how it repeats; tiles to print, cut out and lay; press "?" and the pattern shows how it is made, drawing on solids, paper solids and baubles to cut and fold, a livelier disc, and arrows that show where a push comes out). The full plan, phase by phase, is in [ROADMAP.md](ROADMAP.md).

## What you can do

**Sculpt a tile**
- Push the edge of a tile with the mouse, a finger or a pen. Grow and Carve work like a brush, adding and removing bits.
- Smooth the shape step by step, or reset it to the roundest tile that still fits.
- Edit the outline as smooth curves with handles.
- Fit the tile to a shape you draw.
- Work with one tile, or with two different tiles that fit together.
- When you point at an edge, the matching edge on the neighbouring tile lights up, and so do turning points and
  mirror lines.

**Choose how it repeats**
- All 17 kinds of repeating pattern a flat surface can have (the "wallpaper groups"): slides, half turns,
  quarter turns, third and sixth turns, mirrors, and flips that also slide.
- These come on a square grid or a triangle grid. Kaleidoscope kinds mirror your painting inside the tile.
- Strips repeat one way only, like a border, and their top and bottom edges are free to shape (all seven kinds: slid, flip-slid, mirrored, turned and both ways; in the two Jumps the bottom is a mirror, so only the top is free). The Curved view bends a strip into a ring, and Share can save it as a long picture whose ends meet.
- A Stretch slider makes rectangles and rhombuses.
- A Curved view bends the whole pattern into a spiral, rings, a ball or a Circle Limit disc. You can still draw and sculpt on it, and save it as a picture.

**Paint**
- Brushes (smooth, soft, speckle), lines, rectangles, ellipses, triangles, polygons, stars, rounded rectangles, shapes
  clicked corner by corner, stamps, rainbow ink and an eraser.
- Type words onto a tile: five fonts, bold, italic, line spacing, Neon and Metallic, and change them later.
- Fill with a tolerance, or fill with a gradient: many colours, round or sweep shapes, repeats.
- Layers with opacity and blend modes. Select, move, resize, turn and slant strokes you have already painted, and drag, add or remove the corners of shapes.
- Palettes, including inks that follow each tile's own colour.
- Painting is stored as strokes, not pixels, so it stays sharp at any size and bends with the tile when you
  reshape it.

**Aperiodic tilings** (patterns that never repeat)
- The "hat" and "spectre" monotiles (single shapes that tile the plane but never repeat, found by Smith, Myers,
  Kaplan and Goodman-Strauss in 2023).
- Penrose rhombs, kite and dart, Ammann-Beenker and Ammann A2.
- Reshape their edges and doodle on them.

**Keep and share**
- My designs: a gallery saved in your browser.
- Share by link: the whole design is packed into the web address.
- Export pictures (up to print size), colouring pages, SVG, 3D-printable STL files and project files.
- Make a **Hidden 3D picture**: your pattern hides a heart, a word, your own drawing or the shape from a picture of yours. Look through it and the shape floats out, full screen or printed.
- Works on phones and tablets too: two fingers zoom, a two-finger tap undoes and a three-finger tap redoes. Hold a finger still for a quick wheel of colours and brushes.

Press `Ctrl+K` in the app to find anything by typing a word, and `?` to see the keyboard shortcuts or change them.

## How it works (for the curious)

- **Everything is one HTML file**, `index.html`, with no libraries and no server. It draws on an HTML canvas.
- **Why there are never gaps:** a tile is made of small grid cells (squares or triangles). Each cell stores which tile
  it belongs to and which copy of that tile. Copies are placed by the symmetry rules of the chosen repeat. Every
  cell always belongs to exactly one tile, so gaps and overlaps cannot happen.
- **Paint:** each stroke is kept as a small recipe (points, width, colour) and is shared by every copy it touches.
  When the tile is pushed or smoothed, the points of the recipe move with it.
- **Saving:** designs are saved in the browser (local storage and IndexedDB) and as small JSON files. Older
  saved files still open.

## Further reading

The people below did the hard thinking. They have no part in this project, and any mistakes in it are ours.

**Ideas this app builds on**
- [An aperiodic monotile](https://cs.uwaterloo.ca/~csk/hat/), Smith, Myers, Kaplan and Goodman-Strauss, 2023. The hat: the first single shape found that covers the plane but never repeats.
- [A chiral aperiodic monotile](https://arxiv.org/abs/2305.17743), Smith, Myers, Kaplan and Goodman-Strauss, 2023. The spectre, which never needs its mirror image. Our hat and spectre patterns follow their rules.
- [Penrose tilings](https://en.wikipedia.org/wiki/Penrose_tiling), Roger Penrose, 1970s. The rhombs, and the kite and dart.
- [Algebraic theory of Penrose's non-periodic tilings of the plane](<https://doi.org/10.1016/1385-7258(81)90016-0>), N. G. de Bruijn, Indagationes Mathematicae 84, 1981, 39-66. Five sets of parallel lines give the Penrose rhombs: one tile for each crossing. The picture on our card about patterns that never repeat builds on this. [Part II](<https://doi.org/10.1016/1385-7258(81)90017-2>) shows why no slide ever fits.
- [Ammann and Beenker tilings](https://en.wikipedia.org/wiki/Ammann%E2%80%93Beenker_tiling), Robert Ammann and F. P. M. Beenker. Patterns that never repeat, made of squares and rhombs.
- [The 17 kinds of repeat](https://en.wikipedia.org/wiki/Wallpaper_group), Evgraf Fedorov, 1891. The proof that a repeating pattern can only repeat in 17 ways. The Repeat cards are sorted by them.
- [Harmonice Mundi](https://en.wikipedia.org/wiki/Harmonice_Mundi), Johannes Kepler, 1619. His book on harmony, with a part on shapes that fit together. Some of the exact patterns in the app are in it.
- [Escher-like Spiral Tilings](https://isohedral.ca/escher-like-spiral-tilings/), Craig S. Kaplan, 2019. How to roll any repeating pattern into a spiral. Our spirals start from this idea.
- [Hyperbolization of Euclidean Ornaments](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v16i2r12), Martin von Gagern and Jürgen Richter-Gebert, 2009. Turning a flat pattern into one that fits a disc. Our disc builds on this and on the next one.
- [The Smooth Power of the “Neandertal Method”](https://arxiv.org/abs/2507.07569), Aaron Montag, Tim Reinhardt and Jürgen Richter-Gebert, 2025. A simple way to do it well, dot by dot. Its authors also made [pages to play with](https://mathvisuals.org/Hyperbolization/).
- [Fundamental Principles Governing the Patterning of Polyhedra](https://www.sd.polyu.edu.hk/iasdr/proceeding/papers/Fundamental%20Principles%20Governing%20the%20Patterning%20of%20Polyhedra.pdf), B. G. Thomas and M. A. Hann, IASDR conference, Hong Kong. Which kinds of repeat go round which solid with flat faces. Our Solid view builds on this.
- [Patterning by Projection: Tiling the Dodecahedron and other Solids](https://archive.bridgesmathart.org/2008/bridges2008-101.html), B. G. Thomas and M. A. Hann, Bridges 2008. Patterning the dodecahedron by carrying a pattern outwards from the twenty-sided solid inside it. The dodecahedron in our Solid view builds on this.
- [Displaying 3D Images: Algorithms for Single-Image Random-Dot Stereograms](https://researchcommons.waikato.ac.nz/handle/10289/47), Harold W. Thimbleby, Stuart Inglis and Ian H. Witten, IEEE Computer 27(10), 1994. How to make a picture that hides a shape, by joining the two points that the eyes see as one. Our Hidden 3D picture builds on this.
- [A Threshold Selection Method from Gray-Level Histograms](https://doi.org/10.1109/TSMC.1979.4310076), Nobuyuki Otsu, IEEE Transactions on Systems, Man, and Cybernetics 9(1), 1979, 62-66. A neat way to part a picture in two. Finding the shape in Your picture builds on this.
- [Auction Dynamics: A Volume Constrained MBO Scheme](https://ww3.math.ucla.edu/camreport/cam17-23.pdf), Matt Jacobs, Ekaterina Merkurjev and Selim Esedoğlu, Journal of Computational Physics 354, 2018. Smoothing shapes without letting one swallow another. Smooth step with two tiles builds on this.
- [The optimal relaxation parameter for the SOR method applied to the Poisson equation](https://arxiv.org/abs/2501.09995), Hossein Mahmoodi Darian, 2025. How far to overshoot so that repeated averaging settles soonest. How paint follows a changed tile uses its formula.
- [Mean value coordinates](<https://doi.org/10.1016/S0167-8396(03)00002-5>), Michael S. Floater, Computer Aided Geometric Design 20(1), 2003, 19-27. A way to say where a point sits inside a shape, so that it keeps its place when the shape changes. How paint follows a corner moved with Curves builds on this and on the next one.
- [Mean value coordinates for arbitrary planar polygons](https://doi.org/10.1145/1183287.1183295), Kai Hormann and Michael S. Floater, ACM Transactions on Graphics 25(4), 2006, 1424-1441. The same for any shape, dents and all.
- [Bandwidth-Efficient Rendering](https://community.arm.com/cfs-file/__key/communityserver-blogs-components-weblogfiles/00-00-00-20-66/siggraph2015_2D00_mmg_2D00_marius_2D00_notes.pdf), Marius Bjørge, SIGGRAPH 2015 course notes. A quick way to blur: shrink the picture and enlarge it again. The glow on iPhones and iPads builds on this.
- [Globes, Balls, and Robots From a Desktop Printer!](https://www.instructables.com/Globes-Balls-and-Robots-from-a-Desktop-Printer/), Patrick Gaston (Zippityboomba), Instructables, 2015. His tests that 12 petals in card make a good ball, with tapered tabs and tape inside. Our Paper bauble builds on these.

**If you want to know more**
- [Escher in The Palace](https://www.escherinhetpaleis.nl/en/about-escher/escher-today), a museum in The Hague. About M. C. Escher, whose fish, birds and Circle Limit prints made patterns like these famous.
- [Tilings and Patterns](https://en.wikipedia.org/wiki/Tilings_and_patterns), Branko Grünbaum and G. C. Shephard, 1987. The big book on the subject, with hundreds of pictures. This link is about the book.
- [The Mathematical Structure of Escher’s Print Gallery](https://pub.math.leidenuniv.nl/~smitbde/papers/2003-de_smit-lenstra-escher.pdf), B. de Smit and H. W. Lenstra Jr., 2003. The hidden spiral in Escher’s strangest picture, and what belongs in its empty middle.
- [An Algorithm to Generate Repeating Hyperbolic Patterns](https://www.d.umn.edu/~ddunham/dunisam07.pdf), Douglas Dunham. Drawing Circle Limit patterns by computer.
- [Creation of Hyperbolic Ornaments](https://mediatum.ub.tum.de/1210572), Martin von Gagern, 2014. A whole book on drawing patterns on a disc, live.
- [Autostereogram](https://doi.org/10.1117/12.19904), Christopher W. Tyler and Maureen B. Clarke, 1990. Where the single picture with a hidden shape in depth comes from.
- [The Design of Globe Gores](https://cartographicperspectives.org/index.php/journal/article/download/cp42-strebe/pdf), Daan Strebe, Cartographic Perspectives, 2002. What shape the petals of a globe can be, and why none is perfect.

## For developers

- The code lives in small pieces: `src/page.html` (markup and styles) and `src/js/NN-name.js` (the script, in
  order).
- `python build.py` joins them into `index.html`. Edit `src/`, never `index.html` directly.
- Checks need Python with Playwright and its Chromium (`pip install playwright`, then `playwright install chromium`).
  Then run:
  - `python tests/check.py`: the pass/fail checks, including fingerprints of shapes and paintings.
  - `python tests/bench.py`: the timings.
- `ROADMAP.md` lists what has been done and what is planned (notes on finished phases are in `ROADMAP-DONE.md`). `CLAUDE.md` has detailed notes on how the code is
  laid out.

## Why this exists

This project is a mix of two curiosities. One is about tilings: how far you can bend a shape and still have it cover
the plane. The other is about building software with an AI coding assistant. Almost all of the code was written
with Claude Code (Anthropic's AI coding tool), working from plain-language requests. The project is partly an
experiment in how far that way of working can go on something bigger than a toy. The test suite, the
roadmap and the `CLAUDE.md` notes are part of that experiment: they are how the work stays on track from one
session to the next.
