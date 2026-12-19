// ---------- exact shapes test version: start-up (phase 16 step 2 prototype; only with ?fixed=kepler or window.FIXED_GRID) ----------
// Opens Kepler's 4.6.12 (02d): a 12-sided shape, a hexagon and a square, fixed and exact. Nothing is saved while it is on (keepLocal,
// galleryAuto and galleryFlush return early, Save and links say no), so the owner's own autosave and My designs stay as they were.
if(FIXED_ON){
  fresh(FIXED.P,'kepler',3);$('sym').value='kepler';syncAngle();
  setTool('paint');setSlider('zoom',45);
  cache=null;pristine=copy(S);refresh();
  say('Test version: exact shapes (Kepler). Paint the shapes: they cannot be reshaped. Nothing here is saved.',true);
}
