// the compressed map alone as a fragment shader, 1600 x 1000, in headless Chromium's software WebGL (no graphics card here).
// node mockups/lightning/webgl.js
'use strict';
const sh = require('./shapes.js'), M = require('./maps.js'), { open } = require('./page.js');
(async () => {
  const cases = [['wobbly', s => M.aaaLS(s, 20), 1e-5], ['heart', s => M.lightning(s, 30, 40), 1e-5], ['cat', s => M.hybrid(s, 30, 32), 1e-4]];
  const { browser, page } = await open();
  for (const [name, make, tol] of cases) {
    const shape = sh[name](), r = M.compress(shape, make(shape).f, tol, name === 'cat' ? 50 : 90).r, q = r.f32;
    const out = await page.evaluate(({ m, Z, F }) => {
      const c = document.createElement('canvas'); c.width = 1600; c.height = 1000; const gl = c.getContext('webgl2');
      const vs = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}';
      const fs = `#version 300 es
precision highp float;uniform vec4 uZ[${m}];uniform vec2 uF[${m}];out vec4 o;
void main(){vec2 z=(gl_FragCoord.xy-vec2(800.0,500.0))/450.0,n=vec2(0),d=vec2(0);
for(int k=0;k<${m};k++){vec2 a=z-uZ[k].xy;float s=max(dot(a,a),1e-30);vec2 c=vec2(a.x,-a.y)/s,w=uZ[k].zw,t=vec2(w.x*c.x-w.y*c.y,w.x*c.y+w.y*c.x),f=uF[k];d+=t;n+=vec2(t.x*f.x-t.y*f.y,t.x*f.y+t.y*f.x);}
vec2 v=vec2(n.x*d.x+n.y*d.y,n.y*d.x-n.x*d.y)/dot(d,d);o=vec4(v*0.5+0.5,0,1);}`;
      const prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return { error: gl.getShaderInfoLog(s) }; gl.attachShader(prog, s); }
      gl.linkProgram(prog); gl.useProgram(prog);
      gl.uniform4fv(gl.getUniformLocation(prog, 'uZ'), Z); gl.uniform2fv(gl.getUniformLocation(prog, 'uF'), F);
      const px = new Uint8Array(4), times = [];
      for (let i = 0; i < 8; i++) { const t = performance.now(); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - t); }
      times.sort((a, b) => a - b);
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      return { median: times[4], renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '?' };
    }, { m: r.m, Z: Array.from({ length: r.m }, (_, k) => [q.zr[k], q.zi[k], q.wr[k], q.wi[k]]).flat(), F: Array.from({ length: r.m }, (_, k) => [q.fr[k], q.fi[k]]).flat() });
    console.log(name, r.m, 'terms:', out.error || `median ${out.median.toFixed(0)} ms a frame (every pixel of 1600x1000); renderer: ${out.renderer}`);
  }
  await browser.close();
})();
