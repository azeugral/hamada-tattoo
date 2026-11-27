/* Fundo do site do Hamada: fumaça de tinta azul-noite se mexendo devagar atrás de tudo (WebGL a 40% da resolução, 25 qps, parado enquanto a página rola). */
(function () {
  var cv = document.createElement('canvas'); cv.className = 'fundo'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;
  var FS = 'precision mediump float;uniform vec2 r;uniform float t;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 p){float a=.5,s=0.;for(int k=0;k<5;k++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}' +
    'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y*1.7;' +
    'vec2 q=vec2(fb(p+vec2(0.,t*.035)),fb(p+vec2(5.2,1.3)-t*.03));' +
    'vec2 w=vec2(fb(p+2.8*q+vec2(1.7,9.2)+t*.045),fb(p+2.8*q+vec2(8.3,2.8)-t*.04));' +
    'float f=fb(p+2.4*w);' +
    'vec3 c=mix(vec3(.018,.026,.055),vec3(.045,.075,.19),smoothstep(.28,.78,f));' +
    'c=mix(c,vec3(.16,.3,.85),smoothstep(.6,.98,f)*clamp(length(q),0.,1.)*.55);' +
    'c+=vec3(.5,.8,1.)*pow(clamp(f*w.x*1.25,0.,1.),5.)*.22;' +
    'c*=1.-.45*smoothstep(.25,.95,length(uv-.5));' +
    'gl_FragColor=vec4(c,1.);}';
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  function sh(tp, src) { var o = gl.createShader(tp); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
  var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return;
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't');
  document.body.prepend(cv);
  var K = .4, rolando = 0, parado = matchMedia('(prefers-reduced-motion: reduce)').matches, ult = 0, t0 = performance.now();
  function tam() {
    var W = Math.max(2, Math.round(innerWidth * K)), H = Math.max(2, Math.round(innerHeight * K));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    gl.uniform2f(uR, W, H);
  }
  function desenha(ms) { gl.uniform1f(uT, 12 + (ms - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function laco(ms) {
    requestAnimationFrame(laco);
    if (document.hidden || ms - ult < 40 || ms - rolando < 220) return;
    ult = ms; desenha(ms);
  }
  addEventListener('scroll', function () { rolando = performance.now(); }, { passive: true });
  tam(); desenha(t0);
  addEventListener('resize', function () { tam(); desenha(performance.now()); });
  if (!parado) requestAnimationFrame(laco);
})();
