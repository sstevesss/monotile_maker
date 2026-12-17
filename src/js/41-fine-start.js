// ---------- fine grid test version: start-up (phase 13 prototype; only with ?fine or window.FINE_GRID) ----------
// Opens a fresh tile of the fine grid at the middle size (?fine=p6 opens sixth turns), one tile. Nothing is saved while it is on
// (keepLocal, galleryAuto and galleryFlush return early), so a later normal visit never meets a kind of repeat it does not know.
if(FINE_ON){
  const kind=/[?&]fine=p6\b/.test(location.search)?'fp6':'fp3';
  fresh(FINE.sizes[1],kind,1);$('sym').value=kind;$('species').value=1;syncAngle();
  cache=null;pristine=copy(S);refresh();
  say('Test version: fine triangles. Nothing here is saved.',true);
}
