# Phase 22, research and paper test: the bauble kit (2026-12-22)

Nothing was built into the app. The test sheet is `mockups/bauble-test.pdf`, made by `python tools/make_bauble_sheet.py`.

## Recommendation

**12 petals that grow from the bottom cap** (page 1 of the PDF), with small glue teeth on one side of each petal and a
separate 12-sided lid. Ball 75 mm across, A4 portrait.

This changes the owner's hunch of petals joined at the middle. Both make exactly the same ball, because the petals are
the same shape. They differ only in how they are held on the sheet:

| | From the bottom cap (page 1) | Joined at the middle (page 2) |
|---|---|---|
| Pieces | 2 (flower, lid) | 3 (strip, two lids) |
| Room for glue teeth | Good: petals spread apart. 3 teeth a seam | Poor: petals nearly touch. No tooth fits between 3.5 and about 28 mm from the middle |
| Gluing | Close petals upwards from a fixed base, lid last | 24 loose ends; both ends need a lid |
| Bottom | Built in, lines up by itself | Separate lid to line up |
| Biggest ball on A4 | About 77 mm (the flower is nearly as wide as the page) | About 85 mm on landscape (worked out, not drawn) |
| Grain of the card | Cannot suit every petal | Can run one way for all 12 (an advantage) |

Page 2 is in the PDF so the owner can compare by hand if page 1 disappoints.

## How round each layout comes out

A paper petal bends only one way. So it lies on a cylinder that touches the ball down the petal's middle, and two
neighbours cross in a flat curve. The flat half width is `w(s) = R tan(180/N) cos(s/R)` (s = distance from the equator
along the middle). The two edges of a seam are then the same curve, with no stretching or gap. Around the equator the
ball is a regular N-sided shape.

For a 75 mm ball (R = 37.5 mm), how much farther the seam is from the middle than the petal's centre line is:

| Petals | Bump, % of radius | mm | Pattern widened at a seam | Seams |
|---|---|---|---|---|
| 6 | 15.5 | 5.8 | 33 % | 6 |
| 8 | 8.2 | 3.1 | 17 % | 8 |
| **12** | **3.5** | **1.3** | **7 %** | 12 |
| 16 | 2.0 | 0.7 | 4 % | 16 |

6 looks like a nut, 8 is clearly faceted, 12 reads as a ball, 16 is a little rounder for a third more work and petals only
15 mm wide. 12 is the choice; the maker can offer 8 to 16.

These figures are for ideal paper. Real card may belly out or kink a little between seams.

## What makers say (added 2026-12-23)
The owner asked for real testimony instead of waiting for a paper test. Pages opened and read:
- **Patrick Gaston (Zippityboomba), "Globes, Balls, and Robots From a Desktop Printer!", 2015**, https://www.instructables.com/Globes-Balls-and-Robots-from-a-Desktop-Printer/ . Hollow card balls, 12 petals, no core inside, home printer,
  even a tree ornament. Second prize in a papercraft contest; the photos show plainly round balls with faint seams. Card of at least 80 lb. Over 30 minutes to cut one by knife. Slotted tabs, no glue; masking tape inside closes the gaps near the equator.
- **The same maker's earlier "Paper Globe: 12-gore Pattern", 2015**, https://www.instructables.com/Paper-Globe-1/ : with 6 petals "nothing like a sphere"; two people posted that they made the 12 version. Tip: taper each tab a little.
- **Moon and planet globes, University of Kentucky observatory**, https://observatory.as.uky.edu/sites/default/files/Assembly%20Instructions.pdf : glued flaps in two halves, "not ... perfect, just handsome".

**What it settles:** 12 petals in card make a good ball. **What it does not:** none of them is our exact layout (petals from a flat bottom cap, a lid, glue teeth, 75 mm). They build two halves and join them.
**For the maker:** taper the teeth; suggest tape inside; keep teeth close to the equator, where gaps show; say that it takes half an hour or more to cut. Credit Gaston in Further reading if his tips are used; his templates are not copied (his page shows a Creative Commons non-commercial, share-alike badge).

## The three kinds of layout

1. **Petals joined at the middle** (interrupted sinusoidal). Round: as the table. About 2.1 m of edge to cut for 12
   petals (the same for the next kind). Weak point: glue teeth, as above.
2. **Petals from one pole** (globe gores as a rosette). Same roundness and pattern fit. Recommended.
3. **Shapes from the pattern's own symmetry** (polyhedron nets). Corner-to-face bump: cube and octahedron about 73 %,
   icosahedron and dodecahedron 25.8 %, football (32 faces) 9.3 %. Far less round than 12 petals, though the flat faces
   are easy to fold and glue (an icosahedron has 11 glued edges). **The bigger problem:** the app's Ball view is not a
   ball tiling. It wraps the flat pattern round like a map (a Mercator wrap), so it repeats only round the axis and has
   no icosahedron or football symmetry to follow. This layout only makes sense if the app one day gets true ball tilings.

The sinusoidal *map* formula itself (half width `R (π/N) cos(s/R)`, the true width of the slice) is slightly narrower
than the one used here (`R tan(π/N) cos(s/R)`, 2.3 % wider at 12). The wider one is what a petal bent one way needs for
its edges to meet round a ball of radius R. I worked this out here; I did not find or check a published source for it.

## Caps, teeth, card

- **Caps:** petals stop at 65° from the equator. Hole 33 mm across the corners, big enough for a fingertip to press
  seams. The lids are flat 12-gons whose sides are exactly as long as the petal ends (8.49 mm), with teeth that fold in.
  So the ball has a small flat at top and bottom (3.5 mm below a true ball) and is 68 mm tall by 75 wide. A domed cap
  would be rounder; try flat first.
- **The pattern at the caps:** the Ball view shrinks tiles towards the poles (half size at 60°, 42 % at 65°), and the
  cap cuts off the pinched part only partly. On a flat lid the pattern also bends by up to about 20 % near its rim.
- **Teeth: yes.** Without them there is nothing to glue except the card's own edge. They go under the neighbouring petal,
  grey on the sheet, 3 to 6 mm deep, with at least 1 mm of room for scissors.
- **Card: 160 to 200 gsm.** This is my judgement, not from a test or a source. Heavier card will fight the curve on
  petals this small; thin paper will sag between the seams. Curling each petal over a pencil first should help.
- **Hanger:** make a hole at the lid's little circle and thread a knotted ribbon before gluing the lid.

## Notes for building it into the app later

- Every pixel or point goes: spot on the petal → place in space → straight out from the middle → latitude and longitude
  → the Ball view's `flat = (a + ib) k`. `PATTERN` in the script does this from one flat rendering.
- The test's page 3 uses the Cats starter, 6 repeats round (the app's own good-value rule chose a tilt of n = -2).
- Lining seams up with mirror or turn lines is possible when the repeat count round the ball divides well into the petal
  count. Not tried.
- An SVG export would want the pattern as a clipped picture per petal, or as bent vector outlines.

## Credit and sources

Nothing was copied, and no code came from anywhere. Gores are a very old globe-making method; the shape and numbers here
were worked out from the geometry. For Further reading (modest, as background, not "builds on"):

| Source | What I could check |
|---|---|
| [Globe Gores, Abraham Parrish, Library of Congress blog, 2025](https://blogs.loc.gov/maps/2025/03/globe-gores/) | Opened. History of gores, including Coronelli's 24 gores plus two polar caps |
| [Making a model globe, Museum of the History of Science, Oxford](https://www.hsm.ox.ac.uk/sites/default/files/Instructions-for-making-a-model-globe.pdf) | Opened and read. 12 gores pasted on a 10 cm ball |
| [Sinusoidal maps, zompist.com](https://www.zompist.com/howto3.htm) | Opened. Width of a gore is cos(latitude); cut, leave joined at the equator, tape |
| [Interruption (map projection), Wikipedia](https://en.wikipedia.org/wiki/Interruption_(map_projection)) | Opened. Names both forms: along the equator, and polar "rosettes" |
| [The Design of Globe Gores, daan Strebe, Mapthematics](https://www.mapthematics.com/Downloads/Gores.pdf) | **Only title and author.** The text could not be read here. Worth reading before the maker is built |
| [Unfolding the Earth: Myriahedral Projections, J. van Wijk](https://vanwijk.win.tue.nl/myriahedral) | Page opened, paper not read. Unfolding a many-faced globe; not used |
| [Cassini globe ornament, Esri ArcGIS blog](https://www.esri.com/arcgis-blog/products/arcgis-pro/mapping/make-this-cassini-globe-ornament-please/) | **Refused (403).** A search summary says: 6 gores with tabs on card, 12 suggested as rounder |
| [3D paper ball ornaments, Jessica Jones](https://howaboutorange.blogspot.com/2011/11/how-to-make-3d-paper-ball-ornaments.html) | Opened. A different build (slotted shapes, no glue); not used |

Also refused: the research summary of "The Design of Globe Gores" on tableau.com (403).

## The checks run

The script stops if any of these fail.

- Seam edges: 86.087 mm on both sides, difference 0.000000 mm, gap in space after folding 0.000000 mm (both layouts).
  Latitude lines and the wave meet at every seam to 0.000000 mm. These are exact by the maths, so they prove the sheet
  is drawn as designed, not that real card behaves.
- Lid side 8.493 mm, petal end 8.493 mm.
- Scissor room round teeth: 1.15 mm at least (page 1), 1.76 mm (page 2).
- PDF: three A4 pages, the 100 mm ruler measures 100.00 mm inside the file.
- Page 3 was also folded up on the computer (a throwaway script, not committed), painting the 3D shape from the sheet's
  own pixels: pattern and caps ran on across the seams.

## Not tested, and still weak

- **Nothing was printed, cut, folded or glued.** Only the owner can judge that.
- Only one size (75 mm), 12 petals and A4. Letter paper is not handled.
- The lid's teeth fold inside the petal ends and the last ones are hard to press.
- Top and bottom are visibly flat.
- Petal tips are narrow (8.5 mm) and carry both a lid tooth and, on one side, part of a seam.
- Page 2 has long stretches with no tooth; it is a comparison, not a finished layout.
