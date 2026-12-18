// ---------- fine square grid test version: start-up (phase 15 prototype; only with ?finesq or window.FINESQ_GRID) ----------
// Opens a fresh tile of the fine square grid at the middle size, one tile: quarter turns (?finesq=p4d: the diamond start,
// ?finesq=p4m: the kaleidoscope). Nothing is saved while it is on (keepLocal, galleryAuto and galleryFlush return early), so a later
// normal visit never meets a kind of repeat it does not know.
if(FINESQ_ON){
  const kind=/[?&]finesq=p4m\b/.test(location.search)?'qp4m':/[?&]finesq=p4d\b/.test(location.search)?'qp4d':'qp4';
  fresh(FINESQ.sizes[1],kind,1);$('sym').value=kind;$('species').value=1;syncAngle();
  cache=null;pristine=copy(S);refresh();
  say('Test version: fine squares. Nothing here is saved.',true);
}
