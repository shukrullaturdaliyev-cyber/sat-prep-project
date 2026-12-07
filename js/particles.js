/* particles.js — turns a photo into a cloud of particles you can brush with the cursor.
 *
 * The technique is from "Interactive Particles" by Bruno Imbrizi, published on Codrops:
 * https://github.com/brunoimbrizi/interactive-particles  (Codrops licence: free to
 * integrate into a site, not to resell as-is). The original runs on Three.js, GSAP and
 * glslify. This file is a rewrite in plain WebGL with no libraries, because the site has
 * no build step and loads nothing from a CDN at runtime.
 *
 * How it works, in four steps:
 *   1. The photo is drawn small (about 300x200) onto a 2D canvas and read back pixel by
 *      pixel. Every pixel brighter than a threshold becomes one particle; dark pixels are
 *      thrown away, so a 60,000-pixel photo gives maybe 40,000 particles.
 *   2. All of them are drawn in ONE draw call. The GPU is given a single square (four
 *      corners) plus three per-particle values -- where its pixel sits, a seed number and
 *      a direction -- and told to repeat the square once per particle. That is instancing.
 *   3. The vertex shader moves each square: a little random jitter, a depth offset from
 *      simplex noise so the cloud breathes, and a size taken from how bright its pixel is.
 *      The square is then turned to face the camera so every particle looks round.
 *   4. The cursor paints a white trail onto a tiny 64x64 canvas. That canvas is uploaded
 *      every frame as a texture, and the shader reads it: where the trail is bright, the
 *      particle is pushed outwards along its own direction. The trail fades with age, so
 *      the cloud settles back by itself.
 *
 * Simplex noise in the shader is by Ian McEwan / Ashima Arts (MIT).
 */
(function (global) {
  'use strict';

  // --- shaders -------------------------------------------------------------
  // Written in GLSL ES 1.00 on purpose: WebGL 2 accepts it too, so one source serves both.

  const NOISE = `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }`;

  const VERT = `
  precision highp float;

  attribute vec3 position;   // one corner of the square, -0.5 .. 0.5
  attribute vec2 offset;     // which pixel of the photo this particle is
  attribute float pindex;    // flat pixel number, used as a random seed
  attribute float angle;     // the direction the cursor pushes this particle

  uniform mat4 uProjection;
  uniform mat4 uModelView;
  uniform float uTime;
  uniform float uRandom;
  uniform float uDepth;
  uniform float uSize;
  uniform float uPush;
  uniform vec2 uTextureSize;
  uniform sampler2D uTexture;
  uniform sampler2D uTouch;

  varying vec2 vPUv;
  varying vec2 vUv;
  varying float vRad;
  uniform float uRampScale;
  ${NOISE}

  float random(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    vUv = position.xy + 0.5;                 // 0..1 across the square, for the round mask
    vec2 puv = offset / uTextureSize;        // 0..1 across the photo
    vPUv = puv;

    // 0 at the middle of the picture, 1 at its corners. The colour ramp rides on this,
    // which is what gives the same bright core and warm rim as the planet in the hero.
    vRad = clamp(length(offset - uTextureSize * 0.5) / (0.5 * length(uTextureSize)) * uRampScale, 0.0, 1.0);

    // How bright this particle's pixel is. Brightness drives its size.
    vec4 colA = texture2D(uTexture, puv);
    float grey = colA.r * 0.21 + colA.g * 0.71 + colA.b * 0.07;

    vec3 displaced = vec3(offset, 0.0);

    // A fixed, per-particle nudge so the grid never looks like a grid.
    displaced.xy += vec2(random(pindex) - 0.5, random(offset.x + pindex) - 0.5) * uRandom;

    // Depth that drifts with time, which is what makes the cloud breathe.
    float rndz = (random(pindex) + snoise(vec2(pindex * 0.1, uTime * 0.1)));
    displaced.z += rndz * (random(pindex) * 2.0 * uDepth);

    // Centre the photo on the origin.
    displaced.xy -= uTextureSize * 0.5;

    // The cursor trail, read out of the little 64x64 texture.
    float t = texture2D(uTouch, puv).r;
    displaced.z += t * uPush * rndz;
    displaced.x += cos(angle) * t * uPush * rndz;
    displaced.y += sin(angle) * t * uPush * rndz;

    float psize = (snoise(vec2(uTime, pindex) * 0.5) + 2.0);
    psize *= max(grey, 0.2);
    psize *= uSize;

    // Size the square in view space, after the camera transform, so it always
    // faces the camera and keeps the same size whatever its depth rotation.
    vec4 mvPosition = uModelView * vec4(displaced, 1.0);
    mvPosition.xyz += position * psize;
    gl_Position = uProjection * mvPosition;
  }`;

  const FRAG = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec3 uC0;        // colour at the centre
  uniform vec3 uC1;        // colour half way out
  uniform vec3 uC2;        // colour at the rim
  uniform float uRamp;     // 0 = keep the picture's own greys, 1 = use the three colours
  uniform float uGain;     // brightness, needed because glow mode adds light up

  varying vec2 vPUv;
  varying vec2 vUv;
  varying float vRad;

  void main() {
    vec4 colA = texture2D(uTexture, vPUv);
    float grey = colA.r * 0.21 + colA.g * 0.71 + colA.b * 0.07;
    vec3 ramp = vRad < 0.5 ? mix(uC0, uC1, vRad * 2.0) : mix(uC1, uC2, (vRad - 0.5) * 2.0);
    vec3 color = mix(vec3(grey), ramp * grey, uRamp) * uGain;

    // Square geometry, round particle: fade the alpha out towards the corners.
    float dist = 0.5 - distance(vUv, vec2(0.5));
    float a = smoothstep(0.0, 0.3, dist);

    // Premultiplied, so the canvas composites correctly over any page background.
    gl_FragColor = vec4(color * a, a);
  }`;

  const DEFAULTS = {
    src: null,          // a photo URL, or an <img>/<canvas> already in hand
    text: null,         // instead of a photo: draw this text and dissolve that
    font: '400 170px "Instrument Serif", Georgia, serif',
    sourceWidth: 460,   // size of the canvas the text is drawn on
    sourceHeight: 190,
    size: 1,            // multiplier on particle size: below 1 gives a dustier look
    maxPixels: 60000,   // source is sampled down to at most this many pixels
    threshold: 34,      // pixels with red below this are dropped (same value as the original)
    fov: 50,
    cameraZ: 300,
    fit: 'cover',       // 'cover' fills the canvas, 'height' matches the original demo
    maxDpr: 1.5,        // pixel ratio ceiling: this is fill-rate bound, not detail bound
    touchSize: 64,
    maxAge: 120,        // frames a trail point lives for
    touchRadius: 0.15,
    push: 20,           // how far the cursor shoves a particle, in photo pixels
    palette: null,      // ['#centre', '#middle', '#rim'] -- unset keeps the source's own greys
    rampScale: 1,       // stretches or tightens that gradient
    glow: false,        // add light where particles overlap, the way the hero's planet glows
    gain: 1,            // brightness; turn it down when glow is on
    intro: 1.0,         // seconds
    onReady: null,
    onFail: null,
  };

  // --- small helpers -------------------------------------------------------

  const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);
  const easeOutSine = (t) => Math.sin(t * Math.PI / 2);
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);

  // '#e0623a' -> [0.878, 0.384, 0.227]
  function rgb(hex) {
    const h = String(hex).replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function perspective(out, fovDeg, aspect, near, far) {
    const f = 1 / Math.tan((fovDeg * Math.PI / 180) / 2), nf = 1 / (near - far);
    out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = (far + near) * nf; out[11] = -1;
    out[12] = 0; out[13] = 0; out[14] = 2 * far * near * nf; out[15] = 0;
  }

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error('shader: ' + log);
    }
    return s;
  }

  function program(gl, vert, frag) {
    const p = gl.createProgram(), vs = compile(gl, gl.VERTEX_SHADER, vert), fs = compile(gl, gl.FRAGMENT_SHADER, frag);
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error('link: ' + log);
    }
    return p;
  }

  // The cursor trail. A 64x64 2D canvas with a white blob per trail point,
  // each fading in and then out over its life, uploaded as a texture each frame.
  function makeTrail(size, maxAge, radius) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const trail = [];

    function add(x, y) {
      let force = 0;
      const last = trail[trail.length - 1];
      if (last) {
        const dx = last.x - x, dy = last.y - y;
        force = Math.min((dx * dx + dy * dy) * 10000, 1);   // fast move, strong push
      }
      trail.push({ x, y, age: 0, force });
      if (trail.length > 400) trail.shift();
    }

    function draw(p) {
      const px = p.x * size, py = p.y * size;
      const early = maxAge * 0.3;
      const intensity = (p.age < early
        ? easeOutSine(p.age / early)
        : easeOutSine(1 - (p.age - early) / (maxAge - early))) * p.force;
      if (intensity <= 0) return;
      const r = size * radius * intensity;
      const g = ctx.createRadialGradient(px, py, r * 0.25, px, py, r);
      g.addColorStop(0, 'rgba(255,255,255,0.2)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.fillStyle = g;
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function update() {
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, size, size);
      for (let i = trail.length - 1; i >= 0; i--) {
        if (++trail[i].age > maxAge) trail.splice(i, 1);
      }
      for (let i = 0; i < trail.length; i++) draw(trail[i]);
      return trail.length;
    }

    update();
    return { canvas, add, update, count: () => trail.length };
  }

  // Draws text white-on-black so the glyphs, and nothing else, become particles.
  function drawText(o) {
    const c = document.createElement('canvas');
    c.width = o.sourceWidth;
    c.height = o.sourceHeight;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = o.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(o.text, c.width / 2, c.height / 2);
    return c;
  }

  // --- the one public call -------------------------------------------------

  function mount(canvas, options) {
    const o = Object.assign({}, DEFAULTS, options || {});
    let dead = false;
    const handle = { ok: false, reason: null, destroy: () => { dead = true; } };

    const fail = (why) => {
      handle.reason = why;
      dead = true;
      if (o.onFail) o.onFail(why);
      return handle;
    };

    if (!o.src && !o.text) return fail('nothing to draw');
    // Text is already small; only photos need sampling down.
    if (o.text && !(options && options.maxPixels)) o.maxPixels = o.sourceWidth * o.sourceHeight;
    try {
      if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return fail('reduced motion');
      }
    } catch (e) { /* matchMedia missing: carry on */ }

    const attrs = { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' };
    let gl = null, gl2 = false;
    try {
      gl = canvas.getContext('webgl2', attrs);
      gl2 = !!gl;
      if (!gl) gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    } catch (e) { /* fall through */ }
    if (!gl) return fail('no webgl');

    let ext = null;
    if (!gl2) {
      ext = gl.getExtension('ANGLE_instanced_arrays');
      if (!ext) return fail('no instancing');
    }
    // The vertex shader reads two textures. Some old mobile GPUs allow none.
    if (gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 2) return fail('no vertex textures');

    const divisor = gl2 ? (i, d) => gl.vertexAttribDivisor(i, d) : (i, d) => ext.vertexAttribDivisorANGLE(i, d);
    const drawMany = gl2
      ? (n, count) => gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0, count)
      : (n, count) => ext.drawElementsInstancedANGLE(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0, count);

    const ramp = (o.palette && o.palette.length === 3 ? o.palette : ['#ffffff', '#ffffff', '#ffffff']).map(rgb);

    let prog;
    try { prog = program(gl, VERT, FRAG); } catch (e) { return fail(e.message); }

    const A = {
      position: gl.getAttribLocation(prog, 'position'),
      offset: gl.getAttribLocation(prog, 'offset'),
      pindex: gl.getAttribLocation(prog, 'pindex'),
      angle: gl.getAttribLocation(prog, 'angle'),
    };
    const U = {};
    for (const n of ['uProjection', 'uModelView', 'uTime', 'uRandom', 'uDepth', 'uSize', 'uPush',
      'uTextureSize', 'uTexture', 'uTouch', 'uC0', 'uC1', 'uC2', 'uRamp', 'uGain', 'uRampScale']) {
      U[n] = gl.getUniformLocation(prog, n);
    }

    // State filled in once the photo has loaded.
    let photoW = 0, photoH = 0, count = 0;
    let bPos = null, bIdx = null, bOffset = null, bIndex = null, bAngle = null;
    let texPhoto = null, texTouch = null, trail = null;
    let raf = 0, started = 0, uTime = 0, lastFrame = 0;
    let viewW = 0, viewH = 0, scale = 1;
    let visible = true, running = false;
    const proj = new Float32Array(16), mv = new Float32Array(16);

    // Three ways to say what to dissolve: a URL, an element already loaded, or some text.
    const ready = (source) => { if (!dead) { try { build(source); } catch (e) { fail(e.message); } } };
    if (o.text) {
      const fonts = global.document && document.fonts;
      // Wait for the web font, but never hang on it.
      const go = () => ready(drawText(o));
      if (fonts && fonts.ready) Promise.race([fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(go, go);
      else go();
    } else if (typeof o.src !== 'string') {
      ready(o.src);
    } else {
      const img = new Image();
      img.decoding = 'async';
      img.onerror = () => fail('image did not load');
      img.onload = () => ready(img);
      img.src = o.src;
    }

    function build(source) {
      const srcW = source.naturalWidth || source.width, srcH = source.naturalHeight || source.height;
      if (!srcW || !srcH) throw new Error('source has no size');

      // 1. Sample the source down and read its pixels. The vertical flip puts row 0 at the
      //    bottom, which matches WebGL's texture origin, so nothing is upside down later.
      const s = Math.min(1, Math.sqrt(o.maxPixels / (srcW * srcH)));
      photoW = Math.max(2, Math.round(srcW * s));
      photoH = Math.max(2, Math.round(srcH * s));

      const flat = document.createElement('canvas');
      flat.width = photoW; flat.height = photoH;
      const fctx = flat.getContext('2d');
      fctx.scale(1, -1);
      fctx.drawImage(source, 0, 0, photoW, -photoH);
      const data = fctx.getImageData(0, 0, photoW, photoH).data;

      // 2. One particle per bright pixel.
      const total = photoW * photoH;
      let n = 0;
      for (let i = 0; i < total; i++) if (data[i * 4] > o.threshold) n++;
      if (n < 32) throw new Error('photo too dark for the threshold');
      count = n;

      const offsets = new Float32Array(n * 2), indices = new Float32Array(n), angles = new Float32Array(n);
      let k = 0;
      for (let i = 0; i < total; i++) {
        if (data[i * 4] <= o.threshold) continue;
        offsets[k * 2] = i % photoW;
        offsets[k * 2 + 1] = Math.floor(i / photoW);
        indices[k] = i;
        angles[k] = Math.random() * Math.PI;
        k++;
      }

      // 3. The square that gets repeated, and the per-particle buffers.
      bPos = buffer(new Float32Array([-0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 0]));
      bIdx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 2, 1, 2, 3, 1]), gl.STATIC_DRAW);
      bOffset = buffer(offsets);
      bIndex = buffer(indices);
      bAngle = buffer(angles);

      // 4. Textures: the photo, and the cursor trail.
      texPhoto = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texPhoto);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat);

      trail = makeTrail(o.touchSize, o.maxAge, o.touchRadius);
      texTouch = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texTouch);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail.canvas);

      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      // Premultiplied alpha. With glow on, colour is added instead of covering what is
      // under it, so where particles overlap they brighten -- the hero planet's look.
      if (o.glow) gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      resize();
      listen();
      handle.ok = true;
      handle.particles = count;
      handle.sampled = photoW + 'x' + photoH;
      handle.webgl = gl2 ? 2 : 1;
      handle.frames = 0;
      started = 0;
      if (o.onReady) o.onReady(handle);
      wake();
    }

    function buffer(arr) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      return b;
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(global.devicePixelRatio || 1, o.maxDpr);
      viewW = Math.max(1, Math.round(r.width * dpr));
      viewH = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== viewW) canvas.width = viewW;
      if (canvas.height !== viewH) canvas.height = viewH;

      const aspect = viewW / viewH;
      perspective(proj, o.fov, aspect, 1, 10000);

      // How tall the world is at the plane the photo sits on.
      const fovHeight = 2 * Math.tan((o.fov * Math.PI / 180) / 2) * o.cameraZ;
      const byHeight = fovHeight / photoH;
      scale = o.fit === 'cover' ? Math.max(byHeight, (fovHeight * aspect) / photoW) : byHeight;

      mv.fill(0);
      mv[0] = scale; mv[5] = scale; mv[10] = 1; mv[14] = -o.cameraZ; mv[15] = 1;
    }

    // Cursor position -> which pixel of the photo it is over. The photo is a flat
    // rectangle square-on to the camera, so this is plain arithmetic; no ray casting.
    function pointToUv(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
      const ndcY = -(((clientY - r.top) / r.height) * 2 - 1);
      const fovHeight = 2 * Math.tan((o.fov * Math.PI / 180) / 2) * o.cameraZ;
      const worldY = ndcY * fovHeight / 2;
      const worldX = ndcX * (fovHeight * (r.width / r.height)) / 2;
      const u = worldX / (photoW * scale) + 0.5;
      const v = worldY / (photoH * scale) + 0.5;
      if (u < 0 || u > 1 || v < 0 || v > 1) return null;
      return [u, v];
    }

    function onMove(e) {
      const uv = pointToUv(e.clientX, e.clientY);
      if (uv) { trail.add(uv[0], uv[1]); wake(); }
    }

    function onTouchMove(e) {
      if (!e.touches || !e.touches.length) return;
      const uv = pointToUv(e.touches[0].clientX, e.touches[0].clientY);
      if (uv) { trail.add(uv[0], uv[1]); wake(); }   // no preventDefault: the page must still scroll
    }

    const onVisibility = () => { if (document.hidden) stop(); else wake(); };
    let ro = null, io = null;

    function listen() {
      canvas.addEventListener('pointermove', onMove, { passive: true });
      canvas.addEventListener('touchmove', onTouchMove, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      if (global.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(canvas); }
      else global.addEventListener('resize', resize);
      // Only burn frames while the section is actually on screen.
      if (global.IntersectionObserver) {
        io = new IntersectionObserver((entries) => {
          visible = entries[entries.length - 1].isIntersecting;
          if (visible) wake(); else stop();
        }, { threshold: 0 });
        io.observe(canvas);
      }
    }

    function unlisten() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('visibilitychange', onVisibility);
      if (ro) ro.disconnect(); else global.removeEventListener('resize', resize);
      if (io) io.disconnect();
    }

    function wake() {
      if (dead || running || !visible || document.hidden || !handle.ok) return;
      running = true;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function frame(now) {
      if (dead) return;
      raf = 0;
      if (!canvas.isConnected) { stop(); return; }   // the page moved on
      handle.frames++;
      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0.016;
      lastFrame = now;
      if (!started) started = now;
      uTime += dt;

      const elapsed = (now - started) / 1000;

      // The intro: the cloud arrives from depth and settles. Same numbers as the original.
      const t1 = easeOutQuad(clamp01(elapsed / o.intro));
      const t2 = easeOutQuad(clamp01(elapsed / (o.intro * 1.5)));
      const uSize = (0.5 + 1.0 * t1) * o.size;
      const uRandom = 1.0 + 1.0 * t1;
      const uDepth = 40.0 + (4.0 - 40.0) * t2;

      const live = trail.update();
      gl.bindTexture(gl.TEXTURE_2D, texTouch);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail.canvas);

      gl.viewport(0, 0, viewW, viewH);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      bind(A.position, bPos, 3, 0);
      bind(A.offset, bOffset, 2, 1);
      bind(A.pindex, bIndex, 1, 1);
      bind(A.angle, bAngle, 1, 1);

      gl.uniformMatrix4fv(U.uProjection, false, proj);
      gl.uniformMatrix4fv(U.uModelView, false, mv);
      gl.uniform1f(U.uTime, uTime);
      gl.uniform1f(U.uRandom, uRandom);
      gl.uniform1f(U.uDepth, uDepth);
      gl.uniform1f(U.uSize, uSize);
      gl.uniform1f(U.uPush, o.push);
      gl.uniform2f(U.uTextureSize, photoW, photoH);
      gl.uniform3f(U.uC0, ramp[0][0], ramp[0][1], ramp[0][2]);
      gl.uniform3f(U.uC1, ramp[1][0], ramp[1][1], ramp[1][2]);
      gl.uniform3f(U.uC2, ramp[2][0], ramp[2][1], ramp[2][2]);
      gl.uniform1f(U.uRamp, o.palette ? 1 : 0);
      gl.uniform1f(U.uGain, o.gain);
      gl.uniform1f(U.uRampScale, o.rampScale);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texPhoto);
      gl.uniform1i(U.uTexture, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texTouch);
      gl.uniform1i(U.uTouch, 1);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      drawMany(6, count);

      // The noise drift never stops, so keep drawing while on screen.
      // (`live` is kept so a future "settle and idle" mode has the trail count to hand.)
      void live;
      if (running) raf = requestAnimationFrame(frame);
    }

    function bind(loc, buf, size, div) {
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      divisor(loc, div);
    }

    handle.destroy = function () {
      if (dead) return;
      dead = true;
      stop();
      unlisten();
      for (const b of [bPos, bIdx, bOffset, bIndex, bAngle]) if (b) gl.deleteBuffer(b);
      for (const t of [texPhoto, texTouch]) if (t) gl.deleteTexture(t);
      if (prog) gl.deleteProgram(prog);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      handle.ok = false;
    };

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (dead) return;          // we dropped it ourselves in destroy()
      stop();
      handle.ok = false;
      if (o.onFail) o.onFail('context lost');
    });

    return handle;
  }

  global.Particles = { mount };
})(typeof window !== 'undefined' ? window : globalThis);
