# Explore literature scan: strips, spirals and rings, curved spaces

Date of search: 2026-12-20. Research only; nothing in the repository was changed except this file.

**How to read the evidence marks.** Each source says how it was read:
- **READ** = I had the text of the paper itself in front of me (I turned the PDF into text and read it).
- **READ (via summary)** = the page tool opened the whole page and sent back an answer to my questions, not the page word for word. I trust it for what it quotes (numbers, formulas named, licences) but it is one step removed.
- **PART** = I read only some pages or sections.
- **SEEN** = I saw only a search result, an abstract or a web listing. Treat as unchecked.
- **MEMORY** = general knowledge I did not check in a source in this session. Marked "(memory)" or "(our reasoning)" in the text.

Some sites refused or failed (Springer, core.ac.uk, the Notices site, large PDFs over 10 MB). Those are listed at the end.

---

## 0. Top five for the owner (arXiv and recent work first)

| # | What it is, in one plain sentence | Is the construction written out so we could build from the paper alone? | Code or data published? (link, language, licence) | Effort guess |
|---|---|---|---|---|
| 1 | **Spiral tilings from any periodic tiling**, by Craig Kaplan (blog post, with a web tool): pick one translation of the repeat pattern, turn it to point straight up with length 2π, then apply the complex exponential `e^z`. The result is a seamless spiral of tiles that get smaller towards the middle. (READ (via summary)) | **Yes for the main step** (two lines of recipe). The optional extra step (a Möbius map to get two "centres") is only described in words; Kaplan says the choice of coefficients hardly matters. | Yes: interactive tool at isohedral.ca/other/Spirals/ and source in the `spirals` folder of **tactile-js** (JavaScript), https://github.com/isohedral/tactile-js . Licence on the repository page: **BSD-3-Clause** (seen). Kaplan also says in a comment all his code is BSD-3. Code not opened or run by me. | **Small to medium.** The app already holds the lattice vectors of every pattern. We would add: choose a repeat vector (a,b), map each drawn tile through `exp`. Hard parts: drawing speed when tiles shrink to tiny sizes near the centre, and what to do with mirrors (see section 2). |
| 2 | **The Droste/exponential transform** (de Smit, Bridges 2005; de Smit and Lenstra, Notices of the AMS 2003): a picture that repeats at smaller size inside itself is the same thing as a wallpaper pattern seen through `exp`. Escher's *Print Gallery* is that picture, with a twist. A "Dehn twist" slider moves smoothly between straight and curved worlds. (READ for the 2003 article; PART for the 2005 paper) | **Yes.** The 2003 article gives the exact numbers: scale factor 256, rotation 157.6255960832… degrees, shrink 22.5836845286…, and the lattice formula. The 2005 paper explains pull-back and push-forward step by step. | No code seen. The Leiden project page exists (https://pub.math.leidenuniv.nl/~smitbde/escherdroste/ , seen in a search only). Do not assume a licence. | **Medium.** Pull back by `exp` and push forward by a different lattice are the same map family as #1. The new part is the twist (a shear of the lattice), which lets the user slide between "flat" and "curved". |
| 3 | **Hyperbolization of Euclidean ornaments** ("Neandertal method", Montag, Reinhardt, Richter-Gebert, arXiv 2507.07569, 2025; earlier von Gagern and Richter-Gebert, 2009): turns an ordinary wallpaper pattern into an Escher "Circle Limit" style picture by a conformal map (angle-keeping map), solved with a simple pixel-averaging loop that suits a graphics card. (READ (via summary) for 2025; SEEN for 2009) | **Mostly.** Core idea, pixel update rule and pseudocode are given. Convergence proof is only sketched (a companion paper is "in preparation"). 15 of 17 groups handled by the main method; the pure-translation and pure-half-turn groups (○ and 2222) rely on a conjectured extension. | The method is in the **iOrnament** app (App Store) and an online playground, https://mathvisuals.org/Hyperbolization (names seen in the paper summary; I did not open the playground). **No open-source code or code licence stated.** The paper text is CC BY-NC-SA 4.0 (non-commercial, share-alike) (per summary). | **Large.** About a million unknowns per fundamental region; needs a solver plus a per-pixel lookup. A cheaper cousin: for triangle-group tilings only, draw by mirror-folding (see section 3). |
| 4 | **Escher tile deformation in closed form** (Chen and Kim, SIGGRAPH 2025, arXiv 2506.23388): drag a handle on a tile and a formula, not an iterative solver, gives a smooth, symmetric shift of the whole pattern with no gaps or overlaps, for all 17 groups, in real time. (READ (via summary)) | **Partly.** Weight formulas for square, hexagonal and slanted lattices are explicit. Missing: the table of which symmetric copies of the handle appear for each group, any pseudocode, and some formulas look ambiguous. | **None found** (no code, no demo link on the arXiv page). Paper itself only under arXiv's standard licence. | **Medium.** We already do "drag one edge, all copies follow" with exact lattice copies. What it might add: a smooth falloff so a drag bends the *interior art* and the edge together. It is a different feel (smooth warp) from our current exact edge push, so it is a design choice, not a fix. |
| 5 | **Quadrilateral spiral tilings** (Chirag Mehta, Bridges 2021): choose how many tiles in each spiral arm (K clockwise, A counter-clockwise), an angle and a shrink ratio, and the equations give the quadrilateral so the two arms meet and match exactly. Also shows Escher's "Path of Life I" as a true spiral. (READ in full) | **Mostly.** Equations (1) to (7) are in the paper (my text extraction lost some symbols; the printed PDF has them). A Desmos file is mentioned with a reference number but I did not see its web address. | Desmos file only, "freely available" (no licence seen). | **Small to medium.** It makes a *new kind of tile shape* (a four-sided tile that shrinks), not a wallpaper pattern; fits the "similarity tilings" idea. Needs a new grid type whose cells shrink, which our "integer lattice" core model does not support. So really **medium to large** if done inside the current model, small as a standalone viewer. |

The rest of the shortlist (rows 6 to 10), with the same columns, is in section 4.

---

## 1. Strip patterns (the seven frieze groups)

### Key results in plain words

- There are exactly **seven** ways a repeating strip pattern can be symmetric. The seven are the same in every notation; only the names differ. Table checked against the Wikipedia page "Frieze group" (READ (via summary)):

| IUC (crystallography) | Orbifold | Conway "footsteps" | What it contains |
|---|---|---|---|
| p1 (also written p111) | ∞∞ | hop | slide only |
| p11g (also p1a1) | ∞× | step | glide reflection (flip then slide) |
| p1m1 | \*∞∞ | sidle | slide + mirrors across the strip (vertical mirror lines) |
| p2 (also p112) | 22∞ | spinning hop | slide + half turns |
| p2mg (also pma2) | 2\*∞ | spinning sidle | glide + half turns + vertical mirrors |
| p11m (also pm11) | ∞\* | jump | slide + a mirror along the middle of the strip |
| p2mm (also pmm2) | \*22∞ | spinning jump | all of the above |

- **Name clash to watch (two sources differ).** Wikipedia calls the vertical-mirror group `p1m1` and the horizontal-mirror group `p11m`. In Stettner's Bridges 2010 paper (READ), the third pattern is described as having a *horizontal* mirror and still gets the plain label "pm11/p1m1" style names; his list of patterns that fit on a Möbius band (p1m1, p1a1, pmm2, pma2) therefore cannot be matched to the Wikipedia names without redrawing his figures. Our editor should show a small picture next to each name, not rely on the letters.
- Only **four** of the seven are different as abstract groups (Wikipedia): two are just a single slide or glide, four need two generators, and one needs three.
- **Link to the sphere and to rosettes.** The seven frieze groups are the seven "axial" families of 3D point groups (cyclic and dihedral families) with the order n made infinite (Wikipedia, READ (via summary); Schönflies names C∞, S∞, C∞v, D∞, D∞d, C∞h, D∞h). Wrap a strip round a cylinder so the pattern repeats n times and you get the finite group of a ring or bracelet. The seven finite families on the sphere (with the 7 polyhedral groups, 14 types in total) come from the same list (memory, and the Wikipedia "List of spherical symmetry groups" page, SEEN). Rosette groups (turn-only Cn, and Dn with mirrors) are the groups of flat motifs with no slide (Stettner, READ).
- **Cylinder and Möbius band.** Stettner (READ) shows that gluing the ends of a strip gives a cylinder (the slide) or a Möbius band (a glide). Some frieze types fit a single twisted Möbius strip, others only a cylinder. This is useful for bracelets, tape and printing by rolling a stencil.
- **Which strip edges are free** (our reasoning, not from a source): think of one tile that fills the full strip height. The two long edges of the strip (top and bottom) are free to take any shape only when no symmetry swaps top for bottom or locks them together. A **glide** (p11g, p2mg) and a **horizontal mirror** (p11m, p2mm) swap top and bottom, so the shape of one long edge decides the other. In `p1`, `p2` and `p1m1` the long edges are independent when the tile is cut as a full-height cell. The short ends (left and right) always pair up by the slide, or by mirror or half turn, so they follow the usual "push one, the partner follows" rule. This should be tested before it is put in a brief.
- **Crafts.** Frieze patterns turn up in border strips on buildings, pottery, needlepoint, railings (Washburn and Crowe, via a search snippet, SEEN) and in indigenous textiles with all seven types shown (Regina "Frieze Designs in Indigenous Art" page, SEEN). Hargittai and Lengyel on the seven groups in Hungarian embroidery appears in Stettner's reference list (not opened). I found nothing solid on beadwork or weaving classifications; a search snippet pointed to South African beadwork (SEEN, no detail).
- **Coloured and two-sided bands.** The standard tool for a strip where colours swap under some symmetries is "colour symmetry": Washburn and Crowe's book (SEEN) treats coloured friezes. I did not open any source on two-sided (front/back) bands beyond Stettner's Möbius discussion. Gap.
- **Trap: the word "frieze" in recent mathematics.** On arXiv, "frieze patterns" most often means *Conway-Coxeter friezes* (rows of whole numbers from triangulations), a different subject. A search result titled "Frieze patterns and aperiodic tilings of the plane" (arXiv 2607.21348, SEEN) is of that kind. Do not mix it up with symmetry strips.

### Most useful sources
- Stettner 2010 (READ): shows cylinder, Möbius and quotient spaces of all seven.
- Wikipedia "Frieze group" (READ (via summary)): names and notations table.
- Conway and Huson, "The orbifold notation for two-dimensional groups" (2002) (SEEN only; PDF link redirected and was not opened): the origin of the orbifold names.
- Conway, Burgiel and Goodman-Strauss, *The Symmetries of Things* (2008) (SEEN via Wikipedia and MathWorld): the book that names the footsteps.
- Washburn and Crowe, *Symmetries of Culture* (1988; Dover reissue 2020) (SEEN).

### Existing software
Nothing in my results was a strip-pattern *editor* with an edge you can drag. I did not search this thoroughly; only general results appeared. Gap in my search, not proof of a gap in the world.

### Algorithms and cost
- **Cheap, a view of what we have:** a frieze is a wallpaper pattern with only one slide direction. A strip is a clip of an existing group with the second lattice direction made very long. Our exact-copy model (`S.h`) should fit; only the cell shape (a long thin cell) and the group list change. (our reasoning)
- **Ring or bracelet:** wrap by `exp` or by polar coordinates. A true ring with n repeats is a quotient of the strip, so it is the same tile list with n copies placed on a circle and an optional shrink towards the middle (links to section 2).
- **Needs new maths:** very little for flat strips; two-sided/colour bands need colour-permutation data per group (not in our file format today).

### Open gaps a tool like this could fill
A strip editor where the long edges are dragged, with a live wrap-to-ring preview and a "print on a roll" export. Nothing found does this (not exhaustively searched).

---

## 2. Spirals and rings

### Key results in plain words

**Equal-sized tiles in a spiral (no shrinking).**
- Voderberg's 1936 tile is a non-convex nine-sided shape whose copies spiral round a centre; the first figure had an error corrected in 1937 (Wikipedia "Voderberg tiling", SEEN via search). Grünbaum and Shephard, *Tilings and Patterns* (1987), section 9.5, is the standard chapter on spiral tilings (SEEN via search). I did not open it.
- **Klaassen (2017, *Mathematics Magazine*, "How to define a spiral tiling?")** gave the first exact definition, answering a question from the late 1970s (SEEN via search and via Klaassen 2021 intro). Two kinds: an **L-tiling** (the tiling splits into "arms", and a thread runs once through each tile of an arm and winds endlessly round a point) and an **S-tiling** (L plus a rule that neighbours inside an arm never look like neighbours across two arms) (READ in Klaassen 2021, PART).
- **Klaassen 2021 (arXiv 2106.02827, Elemente der Mathematik 2022), READ (PART):** Grünbaum and Shephard guessed that some spirals are "psychological" (in the eye of the viewer, from colouring). Klaassen gives an algorithm that cuts a tiling along classes of tile pairs and looks for a path through every tile of each arm. A Python implementation exists but no link or licence appears in the text I read.
- **Duero, Klaassen and Santos, "Spirals in Periodic Tilings"** (SEEN via search snippet only, not opened): proves a *periodic* tiling can never be an S-tiling, but there are periodic isohedral (one-type-of-tile-position) tilings that are L-spirable. Treat as unchecked.
- **Klaassen 2016 (arXiv 1509.06297), READ (via summary):** five- and six-sided convex tiles with n-fold rotation produce monohedral tilings that, for n above 1, are n-armed spirals. **The construction is NOT written out** (no coordinates, only figures and angle conditions). Do not plan to build from it alone.
- **Rao's pentagon list.** Exhaustive search (Rao 2017, arXiv 1708.00274) says there are 15 families of convex pentagons that tile (SEEN via search; Hales checked it, per a CNRS summary, SEEN). A 2020 arXiv paper (2005.08470) reports pentagon types forming two-fold spirals, one also tiling periodically (SEEN only; not opened).
- **Spiral by a single monotile with a dendrite.** arXiv 1903.01158 describes a hexagon-based aperiodic monotile whose tilings fill the plane in a spiral way (SEEN only; a 2019 paper, before the hat).

**Tiles that shrink to the middle (similarity or logarithmic spirals).**
- **The core fact (READ, Kaplan's post and de Smit):** the map `w = e^z` turns a wallpaper pattern into a pattern that shrinks and turns round a point, and every angle is kept (the map is conformal). A lattice translation `a·v1 + b·v2`, scaled to be `2πi`, becomes "one full turn round the centre". Then arms: `a` arms one way and `b` the other (Kaplan, READ (via summary)). Kaplan credits Robert Dixon (1992) for the "antiMercator" map and says it was likely known earlier, possibly via Grünbaum.
- **Escher's whirlpools and *Path of Life*.** Mehta (READ) re-draws *Path of Life I* as a true spiral. Escher's own prints are circle-packed rings, not true logarithmic spirals. A search result mentions a paper that shows *Path of Life III* is conformally related to a bird-and-fish tessellation (SEEN, could not open).
- **Droste effect** (de Smit and Lenstra 2003, READ): a picture that contains a smaller copy of itself corresponds to a doubly-repeating pattern under `exp`. In the Notices article, the picture's period is a complex number with `λ = exp(2πi·log 256 / (2πi + log 256))` (READ), and the lattice is `Z·2πi/4 + Z·log 4` for the pulled-back picture (READ). Escher's own sketch was an 8-fold-spaced grid of 256.
- **A 2021 *Visual Computer* paper** (Ouyang, Chung, Bailey, Nicolas, Gdawiec, "Generation of advanced Escher-like spiral tessellations") uses conformal maps to turn wallpaper motifs into spirals (SEEN only; Springer redirected me and core.ac.uk refused).
- **Doyle spirals** (Bobenko and Hoffmann, arXiv math/0005245, Experimental Mathematics 2001, PART): circle packings where each circle touches six others, with the same rule as `exp`. All of this family is described explicitly; Java applets existed (not likely to run now). Useful if we ever want circles, not polygon tiles.
- **Fathauer's book *Tessellations: Mathematics, Art, and Recreation*** (2020/2021) has chapters on rosettes, spirals and fractal tilings (SEEN via publisher listing).

**Which wallpaper groups survive `exp`, and with which vector as the turn (our reasoning, to be tested; Kaplan only says "any periodic tiling", with a lattice vector `a·v1 + b·v2` as the turn):**
- Any of the 17 can be *pulled back* from a spiral only if it has a translation along the chosen "turn" direction; every lattice has such vectors, so the turn vector is any lattice vector `a·v1 + b·v2` (that is Kaplan's choice).
- **What the result remembers.** A *translation* of the lattice becomes a rotation-plus-shrink of the spiral. Lines of constant `Re z` become circles round the centre, so a mirror in such a line becomes an **inversion** (swap inside and outside of a circle). A mirror line **across** the turn direction (constant `Im z`) becomes a mirror along a ray from the centre. A half turn `z → −z` becomes `w → c/w`, again an inversion type swap of centre and infinity (de Smit 2005 says a half-turn gives a point symmetry in the pull-back and that pushing forward removes it; READ). Four-fold and six-fold turns of the lattice do **not** keep the turn direction unless the chosen vector is itself turned into another lattice vector, so they become a lattice-relabelling, not a visible rotation (our reasoning).
- Practical consequence: a spiral editor can keep **all translations-only structure** of any group and the **ray mirrors**; mirrors across the other way and half turns become "swap centre and infinity" and make the *two-centre* look Kaplan gets with his Möbius step. This is a hypothesis; we should test it by drawing before promising it.

### Most useful sources (spirals)
1. Kaplan, "Escher-like Spiral Tilings" (post and tool): https://isohedral.ca/?p=2008 (READ (via summary)).
2. de Smit and Lenstra, "The Mathematical Structure of Escher's Print Gallery", Notices AMS 50(4), 2003: https://pub.math.leidenuniv.nl/~smitbde/papers/2003-de_smit-lenstra-escher.pdf (READ).
3. de Smit, "The Droste-effect and the exponential transform", Bridges 2005: https://pub.math.leidenuniv.nl/~smitbde/papers/bridges-2005-desmit.pdf (PART).
Also: Mehta (Bridges 2021): https://archive.bridgesmathart.org/2021/bridges2021-135.html (READ).

### Existing software
- Kaplan's web tool (BSD-3 source) makes spirals from 81 isohedral types (post, READ (via summary)). It lacks: freely drawn art in the tile and our 17-group list with mirrors.
- Mehta's Desmos file (SEEN only).
- Leiden's Droste programs (C++ by Batenburg, per a Leiden page seen in a search result) are not public as far as I saw.

### Algorithms and cost
- **Cheap:** the `exp` map is a *view* of our existing pattern: take each drawn shape in the lattice coordinates, send points through `e^z`, draw. Straight edges become curves (arcs of logarithmic spirals), so shapes need many points per edge. Paint made with strokes (`S.art`) can be mapped point by point. Photos and bitmaps need a per-pixel reverse lookup (`log` on each screen pixel, then read the tile), which is how de Smit's examples are made.
- **Trap:** tiles shrink without limit towards the centre; draw only a band of scale levels, and stop when a tile is smaller than a pixel.
- **Needs new maths:** equal-sized spirals (Voderberg-like) are genuinely different and mostly come from tile-specific constructions with no general recipe. The twist slider (de Smit 2005) needs a lattice shear, easy, but the rule for which twists give a nice picture needs a check.

### Open gaps
A spiral view that works on *any* pattern the user has drawn (art included) and lets them choose the turn vector and add the twist slider. Kaplan's tool is isohedral-only; I found nothing with free drawing.

---

## 3. Curved spaces

### Key results in plain words

- **Hyperbolic plane basics (Dunham, READ (PART)):** `{p,q}` means regular p-sided tiles with q at each corner. It is hyperbolic when `(p−2)(q−2) > 4`. Escher used the **Poincaré disk** picture. *Circle Limit I and IV* sit on `{6,4}`; *II and III* on `{8,3}`. Fish backbones in *Circle Limit III* are **not** straight lines of the geometry but curves at constant distance from one (equidistant curves). Dunham's "layer by layer" replication (fix a first ring of tiles, then add tiles round exposed edges and corners) is a general recursion for any convex polygon fundamental region, not just regular ones. The 1980s Pascal pseudocode has a known error; a corrected version is in his later "Hyperbolic Symmetry" paper (stated in the paper I read; I did not open the later one).
- **Hyperbolization (von Gagern and Richter-Gebert 2009; Montag et al. 2025):** a flat ornament is mapped *conformally* (angles kept, area shrinks towards the edge) to the disk, using the Schwarz reflection principle to extend across mirrors. In the 2025 paper the mapping is found by averaging neighbour pixels until the picture settles (READ (via summary)). It is the first method I saw that treats **all 17 flat groups**, with caveats (see Top 5, #3).
- **Fast drawing.** Two quite different methods appear:
  1. **Mirror folding in a shader** (Roice Nelson's ICERM slides, and Matt Zucker's Wythoff explorer named there; SEEN via a search snippet): for each screen pixel, reflect it across the sides of the triangle `(p,q,r)` repeatedly until it lands in the base triangle, then read colour. Cost is a few reflections per pixel. This is **our reasoning**; I did not open the slides. It only works for **reflection-triangle groups** (all tiles mirror-symmetric), i.e. a "paint in the base triangle" tool.
  2. **Neighbour tables** (Thurn, Schrauth, Erdmenger, arXiv 2508.04765, READ (via summary)): builds the whole tiling of cells layer by layer with a cheap rule per cell (about 10 to 20 ns per cell for the combinatorics; coordinates about 230 to 375 ns per cell). Python package *hypertiling*; I did not check its licence. Good for simulations, not what a small editor needs.
- **Escher-style deformable tiles on other surfaces.** Kaplan's 2002 thesis (SEEN; the page lists a table-of-contents entry "Non-Euclidean Escherization"; the chapter file was over 10 MB and would not open) and Kaplan and Salesin's "Escherization" (SIGGRAPH 2000) and "Dihedral Escherization" (2004) (SEEN via search). I could not verify what the non-Euclidean section actually achieves.
- **Spherical.** The spherical symmetry groups are the finite 3D groups: **seven infinite families** (cyclic and dihedral kinds, orbifold notation `nn, *nn, n*, n×, 22n, 2*n, *22n`) plus **seven** more from the tetrahedron, octahedron and icosahedron, **14 in total** (Wikipedia list and Conway notation pages; I read only a search summary, SEEN; the count "14" I did not see stated in a source. It is the standard result, memory). Escher carved maple and beechwood spheres; Dunham notes the "angels and devils" ball has only D2 symmetry in practice because figures sit at different depths (Dunham, Bridges 2009 snippet, SEEN). A construction kit for Escher spheres by Yen and Séquin is mentioned in Kaplan's thesis (SEEN). Sarah Hart's Gresham lecture transcript on Escher and Coxeter discusses the carving (SEEN).
- **Frieze patterns in the hyperbolic plane:** Garner 1974 (SEEN in a search snippet) reports nine types. Not opened.
- **Aperiodic tiles in non-flat planes.** Böröczky 1974 gave a weakly aperiodic hyperbolic monotile; Goodman-Strauss 2005 gave strongly aperiodic hyperbolic tiles (both per the hat paper and Wikipedia, SEEN).
- **Soft cells** (Domokos, Goriely, Horváth, Regős; arXiv 2402.04190, PNAS Nexus 2024; READ (via summary)): shapes with the fewest possible sharp corners that still tile. In the plane the minimum is **two corners**. "Edge bending": at each sharp corner choose a line and bend the edges to line up with it, using the *same* line at corners that meet. This works under a proven condition and is a conjecture beyond. It can break the property that all tiles are the same shape. Related, not about curved space, but about **curved-edge tiles**, which is what our edge dragging produces.

### Existing software (what it does and lacks)
| Tool | What it does | Lacks / note | Licence |
|---|---|---|---|
| **KaleidoTile** (Jeff Weeks, Geometry Games) | Smooths polyhedra into tilings of the sphere, plane or hyperbolic plane (store listing, SEEN). | Not a tile-shape editor (as described). | Free on iOS/macOS; no licence seen. |
| **Tiling Viewer** (Jaap Scherphuis) | Java viewer with a tree of built-in tilings and sliders for tile shape (listing, SEEN). | Viewer only. | Not checked. |
| **Curvascope** (zenzicubic, GitHub) | Online viewer of regular hyperbolic tilings in several models (SEEN). | Regular `{p,q}` only. | Not checked. |
| **hypertiling** (Python) | Generates hyperbolic lattices with millions of vertices (SEEN, and READ (via summary) in the arXiv paper). | A library for physics, not an editor. | Not stated in the paper. |
| **iOrnament** (Richter-Gebert) | Hyperbolizes flat ornaments (per the 2025 paper summary). | Closed source as far as I saw. | App; not open source (nothing stated). |
| **Marcel Morales "Tiling"** | Click points to build a tiling, with a hyperbolic option (SEEN). | Old; says not for commercial use. | Non-commercial. |
| **Dunham's programs** | Pattern replication over `{p,q}` and general polygons (paper, READ PART). | Source not seen as a download. | Not seen. |

### Printing on balls or nets
I found nothing specific on printing seamlessly on balls or polyhedron nets beyond Escher's carved spheres and the Yen and Séquin kit (SEEN). Gap in my search.

### Which are cheap and which are new maths
- **Cheap (a view of the flat design):**
  - *Ring/bracelet and cylinder views* of strips (section 1).
  - *Sphere or polyhedron nets for the groups with no translations*: a **spherical** version of rotation groups needs only the finite point groups (cyclic and dihedral for "ring" sphere versions). A flat design with only rotations and mirrors can be mapped to the sphere by simple stereographic projection **only if the flat design has a fixed point group**, which wallpaper patterns do not (they have a lattice). So spherical views of arbitrary wallpaper patterns need *tile-by-tile* re-fitting, not a simple projection (our reasoning).
- **Moderate:** triangle-group painting with mirror-folding in a shader for `*pqr`-type groups (a "paint one base triangle" mode). Both flat and spherical and hyperbolic cases are the same code with different mirror positions.
- **Needs new maths or research:** keeping the drag-the-edge behaviour in hyperbolic and spherical tilings. For tilings built from a polygon with paired edges, a dragged edge must be copied by the group's isometries. That is just the same pairing we do in the flat case, but the pairing isometries are hyperbolic. Shape quality (the tile edge should not self-cross in disk coordinates) is harder; I found no published method other than Kaplan's thesis (unopened).

### Surprises and traps
- Conformal ("angle-keeping") hyperbolization does **not** keep tile **sizes**: tiles near the rim become tiny, and the amount depends on a modulus chosen for the cell (the paper suggests energy minimization; 2025 summary).
- Hyperbolization is **not** just "wrap a flat pattern on the disk". A flat pattern keeps its lattice; the disk has a different group. The new group has the *same orbifold type with different cone angles* (our reasoning), so the picture is a re-fitting.
- In the Dunham paper the check for hyperbolic is `(p−2)(q−2) > 4`; a summary tool printed `(p−1)(q−1) > 4` by mistake when I probed it. I verified `(p−2)(q−2) > 4` in the paper itself.
- The hat paper and Wikipedia agree on facts about hyperbolic aperiodic tiles; I found no reported aperiodic *monotile* in the hyperbolic plane that is also chiral (no source found, not proof it doesn't exist).

### Most useful sources (curved spaces)
1. Montag, Reinhardt, Richter-Gebert 2025, https://arxiv.org/abs/2507.07569 (READ (via summary)).
2. Dunham, "An algorithm to generate repeating hyperbolic patterns" (ISAMA-style paper on his site), https://www.d.umn.edu/~ddunham/dunisam07.pdf (READ (PART); the year 2007 is only from the file name).
3. Kaplan's thesis page, https://cs.uwaterloo.ca/~csk/other/phd/ (SEEN; chapters listed; non-Euclidean content unconfirmed).

### Open gaps
No tool seen lets the user *draw and drag* a tile edge in the hyperbolic plane or on a ball with all copies following, then export a print layout. Dunham's replication and the 2025 conformal method give the maths for the copies; the live-drag part would be new.

---

## 4. The rest of the shortlist (rows 6 to 10) and other arXiv finds

| # | What it is, in one plain sentence | Written out so we could build from the paper alone? | Code or data? | Effort guess |
|---|---|---|---|---|
| 6 | **Generative Escher Meshes** (Aigerman and Groueix, arXiv 2309.14564, 2023): an optimiser that reshapes a tile and paints it from a text prompt so it still tiles, using "orbifold Tutte embedding" so the mesh stays valid. (READ (via summary), about 80% of the page) | Yes in method; the weights-as-parameters idea is clear. Not a drag tool: 30 minutes on a big graphics card per tile. | GitHub: https://github.com/ThibaultGROUEIX/GenerativeEscherMeshes (Python); **no licence stated in the paper text**; I did not open the repository. | **Large**, and only the *mesh-validity idea* is worth borrowing: a way to keep a deformed tile a valid tile for any of 17 groups. |
| 7 | **Soft cells** (Domokos et al., arXiv 2402.04190, 2024): rounding the corners of tiles so almost none are left, "edge bending". (READ (via summary)) | Words and figures only; no pseudocode; a proof only under a condition. | None found. | **Medium.** Could be a "round the corners" mode for Voronoi-type tiles; effect on all-tiles-the-same property is a known risk. |
| 8 | **Chiral aperiodic monotile**, Tile(1,1) and the Spectre (Smith, Myers, Kaplan, Goodman-Strauss, arXiv 2305.17743, 2024). (READ (via summary)) | Combinatorial rules in figures; no vertex coordinates in the paper; the tool does it. We **already have spectre** in the app. | Source (`spectreviz.tar.gz`), **BSD 3-Clause**; images and animation CC BY 4.0; page https://cs.uwaterloo.ca/~csk/spectre/ (READ (via summary)). | Done in our app; nothing new unless we add "morph hat to turtle". |
| 9 | **Thurn et al. 2025** (arXiv 2508.04765): fast neighbour lookup for hyperbolic tilings. (READ (via summary)) | Pseudocode partly garbled in the appendix; check the real code. | Python **hypertiling** (Numba); licence not stated in the paper. | **Large** and mostly not needed for an editor. |
| 10 | **Bobenko and Hoffmann 2000/2001** (arXiv math/0005245): all conformally symmetric hexagonal circle packings, generalising Doyle spirals. (PART) | They say the family is "described explicitly"; I read the introduction and parts of it, not the formulas. | Java applets (not likely to run today); no licence seen. | **Medium**, if we want a "circle spiral" pattern as a novelty. Low lasting interest likely (see the owner's note on novelty features). |

Other arXiv papers I saw in search results and **did not open** (SEEN only; listed so you can pick them up):
- Homochiral inflation for Tile(1,1), arXiv 2502.15608; a tiling algorithm for Tile(1,1), arXiv 2406.05236.
- Akiyama and Araki, alternative proof of an aperiodic monotile, arXiv 2307.12322.
- Smith, Myers, Kaplan, Goodman-Strauss, "An aperiodic monotile", arXiv 2303.10798 (the hat).
- Kaplan-adjacent: "Planar aperiodic tile sets: from Wang tiles to the Hat and Spectre", arXiv 2310.06759.
- Tilings of the plane by 8-fold and 12-fold quasicrystal families: arXiv 1608.08215 (Ammann patterns with inflation rules), 2205.13973 (Ammann bars, octagonal), 2010.01879 (planar Rosa substitutions for 2n-fold symmetry). None opened; no interactive generator found in my one search.
- Sugimoto, "Convex pentagonal monotiles in the 15 Type families", arXiv 2501.07090.
- Flow Symmetrization for Parameterized Constrained Diffeomorphisms, arXiv 2312.06317 (fits tiles to a target shape for the nine isohedral classes it names; abstract only).
- Tileable Surfaces, arXiv 2507.11281 (title only).
- "Holonomy: a virtual environment based on hyperbolic space", arXiv 2409.05460 (title only).

**Not found:** controllable-density or size-gradient tilings of a kind with a stated algorithm; tiles that tile both the plane and a spiral (one claim in a search result, arXiv 2005.08470, is not opened); new *spherical or hyperbolic monotile* papers from 2020 onward (one search only; nothing relevant turned up); Gailiunas and "Stock and Wichmann" on odd spiral tilings (searched once, nothing returned; the names may be misspelled); phyllotaxis tilings.

---

## 5. What should change our thinking

1. **Spirals are almost free on top of what we have.** Kaplan's recipe is two lines (turn a lattice vector to vertical, apply `exp`). It works from any periodic tiling, so it is a *view* of every design the editor already holds. The BSD-3 JavaScript exists to check our own output against.
2. **The "Print Gallery" idea is the same map with a twist slider.** A shear of the lattice moves smoothly between straight and curved worlds. That makes a strong demo and uses the same code as #1.
3. **The hard, new research is hyperbolization of arbitrary designs.** The 2025 paper makes it feasible but the code is closed (app only), the proof is incomplete and two groups use a conjecture. Count it as a project, not a feature. The cheap cousin is mirror-folding for triangle groups.
4. **The closed-form tile-deformation paper (Chen and Kim 2025) is aimed at the exact thing we do** (drag, all copies follow, 17 groups). It adds smooth interior warp; no code. We should read it fully before the next brief on the drag feel.
5. **Strips are a smaller step than they look, but the names are a trap:** two common notations swap which of `p1m1` and `p11m` means which mirror; the word "frieze" on arXiv mostly means a different (Conway-Coxeter) subject.

---

## 6. Source list (author, title, year, link seen; why it is worth reading)

**Strips and notation**
1. Wikipedia, "Frieze group": https://en.wikipedia.org/wiki/Frieze_group (READ (via summary)). Table of all names; link to axial point groups.
2. Stettner, "Playing with the Möbius Band", Bridges 2010: https://static1.bridgesmathart.org/2010/cdrom/proceedings/105/paper_105.pdf (READ). Cylinder, Möbius band and quotient spaces of the seven frieze groups.
3. Conway and Huson, "The Orbifold Notation for Two-Dimensional Groups", 2002: https://sites.uwm.edu/ancel/files/2017/04/Conway-Huson.Orbifold-Notation-for-2-Dimensional-Groups.2002-r5dr47.pdf (SEEN; redirect not followed). Origin of the notation.
4. Conway, Burgiel, Goodman-Strauss, *The Symmetries of Things*, 2008 (SEEN via https://en.wikipedia.org/wiki/The_Symmetries_of_Things). The footstep names.
5. Washburn and Crowe, *Symmetries of Culture*, 1988: https://www.wikipedia.org/wiki/Symmetries_of_Culture:_Theory_and_Practice_of_Plane_Pattern_Analysis (SEEN). Frieze and colour symmetry in crafts.
6. Regina "Frieze Designs in Indigenous Art": https://mathcentral.uregina.ca/RR/database/RR.09.01/mcdonald1 (SEEN). All seven types in textiles.
7. Wikipedia "List of spherical symmetry groups": https://en.wikipedia.org/wiki/List_of_spherical_symmetry_groups (SEEN). The finite groups on a ball.

**Spirals and rings**
8. Kaplan, "Escher-like Spiral Tilings" (blog and tool): https://isohedral.ca/?p=2008 (READ (via summary)). The two-step recipe; licence note in comments.
9. tactile-js (Kaplan): https://github.com/isohedral/tactile-js (page seen; BSD-3-Clause). JavaScript library with a `spirals` folder.
10. de Smit and Lenstra, "The Mathematical Structure of Escher's Print Gallery", Notices AMS 2003: https://pub.math.leidenuniv.nl/~smitbde/papers/2003-de_smit-lenstra-escher.pdf (READ). Exact numbers and the exp/lattice argument.
11. de Smit, "The Droste-effect and the exponential transform", Bridges 2005: https://pub.math.leidenuniv.nl/~smitbde/papers/bridges-2005-desmit.pdf (PART). Plain steps and the Dehn twist.
12. Leiden project page "Escher and the Droste effect": https://pub.math.leidenuniv.nl/~smitbde/escherdroste/ (SEEN).
13. Mehta, "Quadrilateral Spiral Tilings and Escheresque Art", Bridges 2021: https://archive.bridgesmathart.org/2021/bridges2021-135.html (READ). Equations for matching spiral arms.
14. Klaassen, "Is the spiral effect psychological?", arXiv 2106.02827, 2021: https://arxiv.org/abs/2106.02827 (READ, PART). Definitions of spiral tilings and a detection algorithm.
15. Klaassen, "Rotationally symmetric tilings with convex pentagons and hexagons", arXiv 1509.06297, 2016: https://arxiv.org/abs/1509.06297 (READ (via summary)). Spiral families, figures only.
16. Duero, Klaassen, Santos, "Spirals in Periodic Tilings": https://cdm.ucalgary.ca/article/view/71829 (SEEN; the PDF over 10 MB). Proves a periodic tiling is never an S-tiling.
17. Bobenko and Hoffmann, "Conformally symmetric circle packings", arXiv math/0005245, 2000: https://arxiv.org/abs/math/0005245 (PART). Doyle spirals and their generalisation.
18. Ouyang, Chung, Bailey, Nicolas, Gdawiec, "Generation of advanced Escher-like spiral tessellations", *The Visual Computer*, 2021: https://link.springer.com/article/10.1007/s00371-021-02232-0 (SEEN only). Conformal spirals from wallpaper motifs.
19. Wikipedia "Voderberg tiling": https://en.wikipedia.org/wiki/Voderberg_tiling (SEEN). History and the 1937 correction.
20. Fathauer, *Tessellations: Mathematics, Art, and Recreation*, 2020: https://www.routledge.com/Tessellations-Mathematics-Art-and-Recreation/Fathauer/p/book/9780367185961 (SEEN). Chapters on rosettes, spirals, fractals.
21. Grünbaum and Shephard, *Tilings and Patterns*, 1987, section 9.5 (SEEN via search; no link).

**Curved spaces**
22. Montag, Reinhardt, Richter-Gebert, "The Smooth Power of the 'Neandertal Method'", arXiv 2507.07569, 2025: https://arxiv.org/abs/2507.07569 (READ (via summary)). Current best method for hyperbolizing flat ornaments.
23. von Gagern and Richter-Gebert, "Hyperbolization of Euclidean Ornaments", Electronic Journal of Combinatorics 16(2), R12, 2009: https://www.combinatorics.org/ojs/index.php/eljc/article/view/v16i2r12 (SEEN; the PDF over 10 MB). The first full method.
24. Dunham, "An Algorithm to Generate Repeating Hyperbolic Patterns": https://www.d.umn.edu/~ddunham/dunisam07.pdf (READ, PART). Escher's Circle Limit tilings and a general polygon replication.
25. Thurn, Schrauth, Erdmenger, "Hyperbolic Tiling Neighborhoods in O(1) time", arXiv 2508.04765, 2025: https://arxiv.org/abs/2508.04765 (READ (via summary)). Fast table building.
26. Kaplan, "Computer Graphics and Geometric Ornamental Design", PhD thesis, University of Washington, 2002: https://cs.uwaterloo.ca/~csk/other/phd/ (SEEN; chapter PDFs too big to open).
27. Kaplan and Salesin, "Escherization", SIGGRAPH 2000, and "Dihedral Escherization", 2004: https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_salesin_2004.pdf (SEEN).
28. Domokos, Goriely, Horváth, Regős, "Soft cells and the geometry of seashells", arXiv 2402.04190, PNAS Nexus 2024: https://arxiv.org/abs/2402.04190 (READ (via summary)).
29. Chen and Kim, "Escher Tile Deformation via Closed-Form Solution", arXiv 2506.23388, 2025: https://arxiv.org/abs/2506.23388 (READ (via summary)).
30. Aigerman and Groueix, "Generative Escher Meshes", arXiv 2309.14564, 2023: https://arxiv.org/abs/2309.14564 (READ (via summary)).
31. Smith, Myers, Kaplan, Goodman-Strauss, "A chiral aperiodic monotile", arXiv 2305.17743, 2024: https://arxiv.org/abs/2305.17743 (READ (via summary)). Page and BSD-3 source: https://cs.uwaterloo.ca/~csk/spectre/.
32. Smith, Myers, Kaplan, Goodman-Strauss, "An aperiodic monotile", arXiv 2303.10798: https://arxiv.org/abs/2303.10798 (SEEN). Mentions Böröczky (1974) hyperbolic weakly aperiodic tile.
33. KaleidoTile: https://www.geometrygames.org/KaleidoTile/ (SEEN). Tilings of sphere, plane, hyperbolic plane.
34. Tiling Viewer: https://jaapsch.net/tilings/applet.htm (SEEN).
35. Hart, Gresham College lecture transcript on Escher and Coxeter: https://www.gresham.ac.uk/sites/default/files/2017-06-05_SarahHart_EscherCoxeterTranscriptFINAL.pdf (SEEN). Carved spheres.
36. Dunham, Bridges 2009 paper: https://www.d.umn.edu/~ddunham/bridges09.pdf (SEEN via snippet). Remarks on Escher's carved ball symmetry.
37. Rao, "Exhaustive search of convex pentagons which tile the plane", arXiv 1708.00274 (SEEN, no link opened).

---

## 7. What I could not open or check

- Springer (Ouyang et al.), core.ac.uk PDFs, the AMS Notices site: refused (403) or redirected to a login.
- Too large for my page tool (over 10 MB): Kaplan's thesis chapters, the von Gagern 2009 paper, Duero et al., and the full Chen and Kim PDF (I read its HTML version).
- Voderberg, Goldberg, Gailiunas, Stock and Wichmann: only the Voderberg page was seen; the others returned nothing in one search.
- Phyllotaxis tilings, quasicrystal *interactive* tools, printing on polyhedra nets, and software for strip patterns: not found or not searched deeply.
- Code pages: I only looked at the licence line of tactile-js and the Spectre page. I did not download, run or copy any code.

## 8. Count

Opened with my own text of the paper or page (READ, including PART): **7** (de Smit–Lenstra 2003, de Smit 2005 [part], Dunham [part], Klaassen 2021 [part], Mehta 2021, Stettner 2010, Bobenko–Hoffmann [part]).
Opened as a full page through the page tool, which answered my questions (READ (via summary)): **11** (Wikipedia frieze group, Wikipedia Droste effect, Montag et al., Chen and Kim, Thurn et al., Kaplan's spiral post, tactile-js repository page, Generative Escher Meshes, Klaassen 2016, soft cells, chiral monotile paper and its page).
Seen only in search results, listings or abstracts: about **30** (everything marked SEEN).
