// ---------- tooltips ----------
const TIPS={
  spMm:'Fewer arms: fewer copies of the tile in one turn round the middle',spMp:'More arms: more copies of the tile in one turn round the middle',spNm:'Twist the other way: the arms lean less, then lean the other way',spNp:'More twist: the arms lean over more',spOff:'Go back to the flat pattern. Your design is the same either way',
  undo:'Step back one change',redo:'Bring back the change you undid',
  view:'Fit: put the view back (position, zoom and rotation). Your tile is not changed',newBtn:'New: a plain tile, a starter design, a surprise, a file or a link. What you have is kept',reset:'Start again from a plain tile. Undo brings the old one back',
  exportBtn:'Share and save: a link, pictures, prints, 3D files and project files',xSize:'How big the picture is, in pixels',xClose:'Close the export window (Esc)',xGo:'Save the file shown in the preview',share:'Copy a link that opens this design. The design travels inside the link; nothing is uploaded',designsBtn:'Your saved designs, kept in this browser: save, open, rename, copy and delete',gSaveNew:'Keep what is on screen as a new design, leaving the one it came from as it was',gUndoBtn:'Put the deleted design back',exploreBtn:'Variations of your tile, fitting a shape of your own, and replay',
  look:'Switch between light and dark',help:'Keyboard shortcuts',guides:'Hide or show the outlines, labels and mirror marks',zoomIn:'Zoom in',zoomOut:'Zoom out',zoomPct:'How big the pattern is shown',viewBtn:'Turn the view, show or hide outlines and mirror marks, and two effects for fun',
  fold:'Put the settings away',askYes:'Replace it (Undo still brings it back)',askNo:'Keep what you have',
  soften:'Smooth step: evens out the tile\'s shape a little each click, trimming spikes and filling notches, and turns Smooth edges up if the edge still shows steps. With two tiles, both keep their size. For curves you can move point by point, use Curves',
  brush:'How big an area Push, Grow and Carve affect',strength:'How far Push moves the tile for each bit you drag. 1 follows the pointer',one:'Stop edits from breaking a tile into separate bits',minSize:'Stop Push, Grow, Carve and smoothing from squeezing a tile smaller than a small brush (size 3). Only with more than one tile',
  sym:'How the copies are placed: slid, turned or mirrored',
  family:'Start from a known two-tile pattern. This replaces the current pair; Undo brings it back',
  balance:'How much of the shared area tile A gets. Resizes an unedited starting pair (not the checkerboards); also used by roundest and Fit my shape',fitWhich:'Which of the two tiles should look like your shape',which:'Which tiles go into SVG, PNG and 3D exports',
  angle:'Corner angle of the grid: 90 gives squares, 60 gives rhombuses. Only for Slide and Half turns',
  stretch:'Stretch the repeat: above 1 makes it taller, below 1 wider, so squares become rectangles. Art stretches with it. Not for quarter turns or triangles',
  round:'Replace your shape with the roundest tile for these settings',
  fxc:'Neon: how much of the line is solid. 100 is a crisp bright tube; lower, more of its width melts into glow; 0 is nothing but light, for glowing dots and bars',fxs:'Neon: how far the glow spreads. Metallic: how strongly it shines',night:'Darker tiles, so neon glows',nightKeep:'Keep night tiles in the saved design and its links. Off: it opens on the usual tiles',
  textFont:'The kind of letters. Another computer may have a slightly different font; the words keep the same size and place',
  textIn:'Your words. Enter starts a new line; Ctrl+Enter or Done keeps them',textFit:'Size the words to sit inside the tile they are on, and centre them there',textB:'Bold letters',textI:'Slanted letters (italic)',lsp:'Room between the lines',textOk:'Keep the words and pick them with Select (Ctrl+Enter)',textCancel:'Leave things as they were (Esc)',selText:'Type these words again, or change their font and colour',
  pen:'Size of the brush, eraser and stamps, and thickness of shape outlines. Change it while drawing too: the mouse wheel or [ and ]. Any time: Ctrl + wheel, or hold Ctrl and drag sideways. A pen presses bigger or smaller',
  op:'How strongly the paint covers what is under it; for the eraser, how much it rubs out (Shift+[ and Shift+])',
  soft:'How softly the Soft brush fades out at its edge',esoft:'How softly the eraser fades out at its edge',
  density:'How many speckles each move sprays',gcount:'How many times a sweep goes round',gsharp:'Soft: an even blend. Sharp: each change squeezed into a crisp edge',gstop:'How see-through the highlighted stop is',gradOk:'Blend through clean colours (blue to yellow stays bright instead of going grey)',tol:'How different a colour may be and still be filled: low stops at any change, high pours over soft shading and faint lines',mWidth:'How wide the last magic stroke is, compared with how you drew it',mLeaf:'How big its leaves are',mSpace:'How far apart its leaves are',mGap:'Space between copies of the piece, as a share of the piece length. Below zero they overlap',mLen:'Stretch or squash the piece along the stroke',bwName:'The brush\'s name in the gallery',bwSize:'How thick the lines you draw on the piece are',bwLen:'How long one piece is, in brush widths',bwGap:'Space between copies of the piece along the stroke. Below zero they overlap, later ones on top',steady:'Smooths out a shaky hand: the brush follows the pointer on a string this long',spectrum:'Pick a colour: hue across, vivid at the top',shade:'Lighter at the top, darker at the bottom',rainbow:'Cycle through rainbow colours as you paint',stampKind:'Which stamp to place',theme:'Colour scheme for the tiles. Your paint is not changed',surprise:'Make a random tile and colour scheme',jelly:'Make the pattern wobble. Click anywhere to stop',hex:'Type a hex colour code, such as #ff8800 or #f80',filled:'Fill shapes with colour instead of only outlining them',sides:'How many sides the polygon has',points:'How many points the star has',corner:'How round the corners are: a little, up to fully round ends',straighten:'Hold still for a moment at the end of a stroke to turn it into a straight line, or a circle or ellipse if it ends where it started',clear:'Remove all drawing from the tiles',
  lasso:'Sketch a shape on the canvas and get the closest tile to it',upload:'Pick a picture of a shape and get the closest tile to it',
  fitAgain:'Try the last shape again, on your tile as it is set now',lookBtn:'Your tile alone and dark: turn it, give it eyes, name it',apartBtn:'Cut your tile along the plain tiles behind it and watch the pieces make the plain shape',breedBtn:'See your tile worn smooth, zigzagged, spiky and five more ways, and keep the ones you like',wild:'How far each character goes. Where there is no room, it stops a little sooner',breedMore:'The same eight, with their bumps, arms and spikes in other places',chBack:'Take back the last one you kept',chStart:'Go back to the tile you came in with',chKeep:'Make the tile in the middle your tile',
  replay:'Animate the changes you have made since opening the page',
  smooth:'Round off edges on screen and in exports. The pixels are not changed',
  straight:'Draw edges that are within about a pixel of straight as true straight lines. The pixels are not changed',
  rot:'Turn the whole pattern on screen and in exports',zoom:'Make the pattern look bigger or smaller',
  lines:'Show or hide the lines between tiles',morph:'Preview edges changing from straight to your shape, left to right. Editing is paused',
  mm:'Real-world size for SVG, 3D and Print kit exports',
  depth:'How tall the 3D print is',
  
  save:'Save your tile and drawing to a file',open:'Open a design you saved earlier (any version, one tile, two tiles or aperiodic)',closeBreed:'Return to the editor (Esc)',
  fadeUi:'While you push, grow, carve, paint or doodle, the buttons and panel fade so you can see the whole pattern',pullUp:'Show the rest of the settings',lyop:'How strongly the highlighted layer shows over what is under it',lyBlend:'How the highlighted layer mixes with what is under it: Multiply darkens like ink, Screen lightens like light, Overlay adds contrast, Colour tints',
  wheelOn:'A finger held still on the drawing opens a ring with your last colours and brushes, the eraser and Undo',fingerPan:'After a pen has touched the drawing, one finger moves the view instead of drawing. The pen draws',
  lyAdd:'Add an empty layer above the highlighted one, and paint on it',lyMerge:'Join the highlighted layer into the one below it (its opacity and blend mode are given up)',lyDel:'Delete the highlighted layer and what is painted on it (asks first)',ghosts:'While painting, faint circles on every other copy show where the same paint lands. G hides all guides at once',pushShow:'While you push, grow or carve, show arrows or dots where the same change comes out on your tile',mirrorMarks:'Show a small M in the middle of each mirror edge (an edge that has to stay straight). G hides all guides at once',
  sculptBtn:'Sculpt: push, grow or carve the tile, or shape it with curves (1, 2, 3, 4). The icon shows which one is picked',
  cSmooth:'Make the curve run smoothly through the picked point (its two handles stay in line). Right-clicking the point switches it too',cSharp:'Turn a corner at the picked point. With Straight lines on, the lines beside it go straight; off, each handle moves on its own. Right-clicking the point switches it too',
  cRemove:'Remove the picked point; its partners go too (Delete, or double-click a point)',cStraight:'Make the picked side, and its partner, a straight line. With a corner picked, both sides that meet there',
  cTidy:'Go back to the fewest points that keep the shape',cLines:'A point added to a straight side makes a corner, and a dragged corner is pulled gently to level, upright, steps of 15 degrees and equal lengths. A straight side shows no handles while this is on: switch it off to bend one',cCells:'Show the outline of the cells the curve hands out, under the curve',
  cLock:'No adding or removing: stop clicks from adding points and stop points being removed. Dragging and nudging still work',
  cbSmooth:'Make the curve run smoothly through this point',cbSharp:'Turn a corner at this point; with Straight lines on, the lines beside it go straight',cbRemove:'Remove this point and its partners',patternBtn:'Pattern: how copies repeat, detail, tile colours and more',
  mixBase:'Pick a colour to start from. Matching tile colours are made from it',mixKind:'How the colours go together: opposites on the colour wheel, close neighbours, three evenly spaced, earthy and muted, or soft pastels',
  mixGo:'Make a random set of matching tile colours',helloStarters:'Open New, where the ready-made designs are',helloOk:'Close this note. It will not show again'
};
for(const [id,tip] of Object.entries(TIPS)){const el=$(id);(el.closest('label,.sl')||el).title=tip;if(el.closest('label,.sl'))el.title=tip;}
for(const [t,tip] of Object.entries({push:'Push: drag to bend and stretch the tile; the art moves with it',add:'Grow: drag outwards from a tile to spread it; the art stays put',remove:'Carve: drag over a tile to give some to its neighbour; the art stays put',curve:'Curves: drag points and handles; the matching edges follow',
    paint:'Paint on the tiles; every copy gets the same',pan:'Pan: drag to move the pattern around. Holding Space does too, with any tool'}))
  document.querySelector(`[data-tool=${t}]`).title=tip;
for(const [t,tip] of Object.entries({spray:'Speckle: sprays dots that build up where you linger',vine:'Vine: a magic brush. Draw a line and a stem with leaves grows along it',erase:'Eraser: rub out paint',fill:'Fill: pour colour into an area, up to the tile edge or your lines',
  text:'Text: tap the tile and type. The words repeat with the tile; on a mirrored copy they show in mirror writing',
  line:'Drag to draw a straight line',rect:'Drag to draw a rectangle',stamp:'Stamp: click to place a googly eye, smile, heart or star',ellipse:'Drag to draw an ellipse or circle',free:'Freehand shape: draw round it, and it closes when you let go (filled, or an outline)',tri:'Triangle: drag corner to corner',ngon:'Polygon: drag out from the middle; choose how many sides',star:'Star: drag out from the middle; choose how many points',round:'Rounded rectangle: drag corner to corner; choose how round its corners are',poly:'Corners: click once for each corner, then click the first one again to finish. Any shape, such as a lopsided triangle',pick:'Pick colour: click the pattern to take a colour. Holding Alt does too, with any tool but Select',select:'Select: pick strokes to move, resize, slant or turn them; every copy follows. Side handles slant, Alt+corner pulls one corner, dots move a shape\'s corners; double-click an edge adds a corner, double-click a corner takes it away',thread:'Follow the thread: tap a painted line to light up everything it joins across the pattern'}))
  document.querySelector(`[data-paint=${t}]`).title=tip;
$('photoBtn').title=$('photoBar').title=$('photoExp').title=PHOTO_TIP;
for(const [k,t] of [['l','Line up the lines on the left'],['','Centre the lines'],['r','Line up the lines on the right']])document.querySelector(`[data-tal="${k}"]`).title=t;
for(const [k,tip] of Object.entries({eye:'Googly eye: its pupil looks a random way',smile:'Smile',heart:'Heart',star:'Star'}))
  document.querySelector(`[data-stamp=${k}]`).title=tip+'. The size slider scales it';
Object.assign($('brushBtn'),{title:'Brush: draw freehand, smooth, soft or speckled'});
for(const [m,t] of [['i','Inside: a stroke stays on the shape it starts on, and shows on every shape of that kind, turned with it'],['f','Flow: a stroke runs across every shape it passes over, and shows on every shape of each kind (it may stop at an edge on the other copies)'],
  ['m','Matching: a stroke runs across every shape it passes, and shows only on shapes of the same kind facing the same way, so a line carries on across every edge'],['s','Spin: a stroke runs across every shape it passes and is turned all the way round the turning points of the pattern (sixths or quarters), so it carries on everywhere, like a kaleidoscope without mirrors']])document.querySelector(`[data-pmode=${m}]`).title=t;
document.querySelector('[data-brush=smooth]').title='Smooth: a line with a crisp edge';
document.querySelector('[data-brush=soft]').title='Soft: a line that fades out at its edge, like an airbrush';
document.querySelector('[data-fill=plain]').title='Plain: fill with one colour';
document.querySelector('[data-fill=gradient]').title='Gradient: press in an area and drag; the colour fades into the one you used before';
Object.assign($('gradBtn'),{title:'The gradient you fill with (shape it in the Gradient box, with the colours)'});
for(const [k,tip] of Object.entries({l:'Straight: the colours run along the line you drag',r:'Round: the colours spread out in circles from where you press',s:'Sweep: the colours go round where you press, like a clock hand',m:'Mirrored: the colours run out both ways from where you press'}))
  document.querySelector(`[data-gshape=${k}]`).title=tip;
for(const [k,tip] of Object.entries({o:'Once: past the ends, the end colours carry on',r:'Repeat: the gradient starts again past its end, as stripes or rings',b:'Back and forth: the gradient runs back and forth, with no hard seams'}))
  document.querySelector(`[data-grep=${k}]`).title=tip;
Object.assign($('selDel'),{title:'Delete the picked strokes, in every copy (Delete key)'});
document.querySelectorAll('[data-fx]').forEach(b=>b.title={flat:'Plain colour',neon:'Neon: the stroke glows in its own colour (night tiles help it show)',metal:'Metallic: bands of light and shade, like polished metal, in any colour'}[b.dataset.fx]);
Object.assign($('mShuffle'),{title:'Grow the leaves again in new, random places'});
Object.assign($('selGrad'),{title:'Change this gradient again: its handles come back and the Colour box shows its colours (or double-click it)'});
Object.assign($('selBrush'),{title:'Change the pattern brush of the picked strokes (other strokes keep theirs)'});
for(const [k,tip] of Object.entries({tap:'Click a stroke to pick it; Shift+click picks more, or takes one back',lasso:'Draw round strokes to pick every one mostly inside'}))document.querySelector(`[data-selby=${k}]`).title=tip;
Object.assign($('gradColour'),{title:'Show the colours to choose from; the one you click goes to the highlighted stop'});
Object.assign($('gradDel'),{title:'Take the highlighted colour out of the gradient (or press Delete). A gradient keeps at least two colours'});
Object.assign($('gradRev'),{title:'Turn the gradient round: the last colour comes first'});Object.assign($('gradPick'),{title:'Pick a colour for the highlighted stop from the pattern'});
Object.assign($('gradAuto'),{title:'Go back to a gradient from the colour in use to the one used before'});Object.assign($('saveGrad'),{title:'Keep this gradient on this device, under My gradients'});
Object.assign($('gradView'),{title:'Click to add a colour here (the colour in use)'});
Object.assign($('savePal'),{title:'Keep your recent colours as a palette of your own, on this device'});
Object.assign($('magicBtn'),{title:'Magic brushes: vine, and pattern brushes you make'});Object.assign($('shapesBtn'),{title:'Shapes: lines, rectangles, ellipses and freehand shapes'});Object.assign($('inkBtn'),{title:'The colour you paint with. Click to pick any colour'});
Object.assign($('popClose'),{title:'Close the colour picker (Esc)'});Object.assign($('dropper'),{title:'Pick a colour from the pattern'});
Object.assign($('hex'),{title:'The colour as a hex code, such as #2e5eaa'});Object.assign($('filled'),{title:'Fill the inside of shapes instead of only outlining them'});
document.querySelector('[data-view=one]').title='Show only the tile itself';document.querySelector('[data-view=spiral]').title='Bend the pattern into a spiral, a ball or a disc (a strip into a ring) that you can still draw, push and select on, and save as a picture';document.querySelector('[data-view=all]').title='Show the whole repeating pattern';

fresh(32,'p1',1);syncAngle();setSlider('smooth',smoothNew());
try{const p=localStorage.getItem('monotile');if(p)openProject(JSON.parse(p));}catch(e){fresh(32,'p1',1);setSlider('smooth',smoothNew());}
// a plain tile left at no smoothing looks the same with it (its sides are straight), and its first push then comes out clean
if(!val('smooth')&&plainNow())setSlider('smooth',smoothNew());
setTool('push');setView(false);showMode();
new ResizeObserver(redraw).observe($('main'));

