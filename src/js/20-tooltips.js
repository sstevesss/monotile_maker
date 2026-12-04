// ---------- tooltips ----------
const TIPS={
  undo:'Step back one change (Ctrl+Z)',redo:'Bring back the change you undid (Ctrl+Shift+Z)',
  view:'Put rotation and zoom back to normal. Your tile is not changed',reset:'Start again from a plain tile. Undo brings the old one back',
  soften:'Change the tile itself: trim small spikes and fill small notches',
  brush:'How big an area Push, Grow and Carve affect',strength:'How far Push moves the tile for each bit you drag. 1 follows the pointer',one:'Stop edits from breaking a tile into separate bits',
  sym:'How the copies are placed: slid, turned or mirrored. Changing this starts a new tile',
  family:'Start from a known two-tile pattern. This replaces the current pair; Undo brings it back',
  balance:'How much of the shared area tile A gets. Resizes an unedited starting pair; also used by roundest and silhouettes',fitWhich:'Which of the two tiles should look like your shape',which:'Which tiles go into SVG, PNG and 3D exports',
  angle:'Corner angle of the starting grid: 90 gives squares, 60 gives rhombuses',
  detail:'Pixels along each side of the repeat (triangles, on the triangle grid). Higher is finer but slower',
  round:'Replace your shape with the roundest tile for these settings',
  pen:'Size of the pencil, eraser and spray, and thickness of shape outlines',spectrum:'Pick a colour: hue across, vivid at the top',shade:'Lighter at the top, darker at the bottom',rainbow:'Cycle through rainbow colours as you paint',stampKind:'Which stamp to place',theme:'Colour scheme for the tiles. Your paint is not changed',surprise:'Make a random tile and colour scheme',jelly:'Make the pattern wobble. Click anywhere to stop',wallSize:'Size of the wallpaper picture',wall:'Save the pattern as a wallpaper-sized picture',colouring:'Save a black and white outline page to print and colour in',hex:'Type a hex colour code, such as #ff8800 or #f80',filled:'Fill rectangles and ellipses with colour instead of only outlining them',clear:'Remove all drawing from the tiles',
  lasso:'Sketch a shape on the canvas and get the closest tile to it',upload:'Pick a picture of a shape and get the closest tile to it',
  breedBtn:'Show random variations of your tile to choose from',wild:'How different each mutation is from your current tile',
  replay:'Animate the changes you have made since opening the page',puzzle:'Start a plain tile and try to push it into a target shape',quit:'Hide the target and stop scoring',
  smooth:'Round off edges on screen and in exports. The pixels are not changed',
  straight:'Draw edges that are within about a pixel of straight as true straight lines. The pixels are not changed',
  rot:'Turn the whole pattern on screen and in exports',zoom:'Make the pattern look bigger or smaller',
  lines:'Show or hide the lines between tiles',morph:'Preview edges changing from straight to your shape, left to right. Editing is paused',
  mm:'Real-world size for SVG and 3D exports',svg:'Save the tile as a scalable vector outline',png:'Save one tile as a picture with a transparent background',
  pattern:'Save a picture of the pattern as shown on screen',depth:'How tall the 3D print is',
  stl:'Save a solid 3D tile (STL file in a zip)',cutter:'Save a thin-walled outline for cutting (STL file in a zip)',
  save:'Save your tile and drawing to a file',open:'Load a project file you saved earlier',closeBreed:'Return to the editor'
};
for(const [id,tip] of Object.entries(TIPS)){const el=$(id);(el.closest('label,.sl')||el).title=tip;if(el.closest('label,.sl'))el.title=tip;}
for(const [t,tip] of Object.entries({push:'Drag to bend and stretch the tile',add:'Drag outwards from a tile to add pixels to it',remove:'Drag over a tile to take pixels away'}))
  document.querySelector(`[data-tool=${t}]`).title=tip;
for(const [t,tip] of Object.entries({pencil:'Freehand drawing',spray:'Spray paint dots',erase:'Rub out paint',fill:'Fill an area with colour, up to the tile edge or your lines',
  line:'Drag to draw a straight line',rect:'Drag to draw a rectangle',stamp:'Click to place a stamp. The size slider scales it',ellipse:'Drag to draw an ellipse or circle',pick:'Click the canvas to copy a colour'}))
  document.querySelector(`[data-paint=${t}]`).title=tip;
[...$('tabs').children].forEach(b=>b.title={Shape:'Edit the tile and how it repeats',Draw:'Decorate the tiles',Explore:'Silhouettes, mutations, replay and puzzle',View:'Change how the pattern looks',Export:'Save pictures, 3D files and projects'}[b.textContent]);

fresh(32,'p1',1);syncAngle();
try{const p=localStorage.getItem('monotile');if(p)openProject(JSON.parse(p));}catch(e){fresh(32,'p1',1);}
$('tabs').children[0].click();setTool('push');showMode();
new ResizeObserver(redraw).observe($('main'));

