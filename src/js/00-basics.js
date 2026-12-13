const $=id=>document.getElementById(id), cv=$('c'), ctx=cv.getContext('2d');
const mod=(a,n)=>((a%n)+n)%n;
// a picture no longer needed gives its memory back now, instead of whenever the browser gets round to it (phones run out).
// One pixel, not none: drawing a canvas of no size is an error.
const letGoCv=c=>{if(c)c.width=c.height=1;};

