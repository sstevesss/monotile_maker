const {chromium}=require('playwright'),fs=require('fs');
module.exports=async(fn,patch)=>{let h=fs.readFileSync('/home/user/monotile_maker/index.html','utf8');
 if(patch)h=patch(h);
 // expose an eval that reaches the page's shared scope
 h=h.replace(/<\/script>\s*<\/body>/,m=>'window.__ev=s=>eval(s);window.noIdeaTip=1;\n'+m);
 const F='/tmp/w/page'+process.pid+'.html';fs.writeFileSync(F,h);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:809,height:850}});
 p.on('pageerror',e=>console.log('ERR',String(e).slice(0,300)));
 await p.addInitScript('window.keepPanel=true');await p.goto('file://'+F);await p.waitForTimeout(400);
 try{await fn(p)}finally{await b.close()}};
