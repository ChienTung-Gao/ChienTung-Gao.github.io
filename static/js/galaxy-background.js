/**
 * Galaxy background for the academic site.
 * Adapted from the Galaxy component by David Haz (DavidHDev/react-bits).
 * MIT License. Copyright (c) David Haz.
 * The React wrapper and demo controls are not included.
 */

var VERTEX = "#version 300 es\nin vec2 aPosition;\nvoid main() {\n gl_Position = vec4(aPosition, 0.0, 1.0);\n}";
var FRAGMENT = "#version 300 es\nprecision highp float;\nprecision highp int;\nuniform float uTime;\nuniform vec2 uResolution;\nuniform vec2 uFocal;\nuniform vec2 uRotation;\nuniform float uGloss;\nuniform float uDepth;\nuniform float uDensity;\nuniform float uHueShift;\nuniform float uSpeed;\nuniform vec2 uMouse;\nuniform float uStarGlow;\nuniform float uFlareGain;\nuniform float uSquash;\nuniform float uSaturation;\nuniform float uMouseRepulsion;\nuniform float uTwinkleIntensity;\nuniform float uRotationAngle;\nuniform float uRepulsionStrength;\nuniform float uMouseActiveFactor;\nuniform float uAutoCenterRepulsion;\nuniform int uLayers;\nuniform vec3 uColors[4];\nuniform int uColorCount;\nuniform float uWarp;\nuniform float uReveal;\nuniform float uMode;\nuniform vec3 uBackground;\nuniform float uOpacity;\nout vec4 outColor;\n\n#define STAR_COLOR_CUTOFF 0.2\n#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)\n#define PERIOD 3.0\n\nfloat Hash21(vec2 p) {\n p = fract(p * vec2(123.34, 456.21));\n p += dot(p, p + 45.32);\n return fract(p.x * p.y);\n}\n\nfloat tri(float x) {\n return abs(fract(x) * 2.0 - 1.0);\n}\n\nfloat tris(float x) {\n float t = fract(x);\n return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));\n}\n\nfloat trisn(float x) {\n float t = fract(x);\n return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;\n}\n\nvec3 hsv2rgb(vec3 c) {\n vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);\n vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);\n return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);\n}\n\nfloat Star(vec2 uv, float flare, vec2 radial, float invReach) {\n#ifdef WARP\n float along = dot(uv, radial);\n float d = sqrt(max(dot(uv, uv) - uSquash * along * along, 0.0));\n#else\n float d = length(uv);\n#endif\n float m = uStarGlow / d;\n float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));\n m += rays * flare * uFlareGain;\n uv *= MAT45;\n rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));\n m += rays * 0.3 * flare * uFlareGain;\n m *= smoothstep(1.0, 0.2, d * invReach);\n#ifdef WARP\n m *= mix(1.0, smoothstep(1.0, 0.55, length(uv) * invReach), min(uWarp * 4.0, 1.0));\n#endif\n return m;\n}\n\nvec3 StarLayer(vec2 uv, vec2 radial, vec2 repelAt, float pushCells, float spread) {\n vec3 col = vec3(0.0);\n vec2 gv = fract(uv) - 0.5;\n vec2 id = floor(uv);\n for (int y = -1; y <= 1; y++) {\n for (int x = -1; x <= 1; x++) {\n vec2 offset = vec2(float(x), float(y));\n vec2 si = id + offset;\n float seed = Hash21(si);\n float size = fract(seed * 345.32);\n float glossLocal = tri(uGloss / (PERIOD * seed + 1.0));\n float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;\n\n#ifdef PALETTE\n float pick = Hash21(si + 7.0) * float(uColorCount);\n vec3 base = uColors[int(min(floor(pick), float(uColorCount - 1)))];\n#else\n float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;\n float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;\n float grn = min(red, blu) * seed;\n vec3 base = vec3(red, grn, blu);\n float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;\n hue = fract(hue + uHueShift / 360.0);\n float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;\n float val = max(max(base.r, base.g), base.b);\n base = hsv2rgb(vec3(hue, sat, val));\n#endif\n\n vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;\n vec2 shift = vec2(0.0);\n float invReach = 1.0;\n#ifdef REPEL\n vec2 away = si + 0.5 + pad - repelAt;\n float dist = length(away);\n float q = dist * spread;\n float cells = pushCells * exp(-q * q);\n float moved = cells * inversesqrt(1.0 + cells * cells * 2.78);\n shift = away * (moved / max(dist, 0.0001));\n invReach = 1.0 / (1.0 - moved);\n#endif\n float star = Star(gv - offset - pad - shift, flareSize, radial, invReach);\n float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;\n twinkle = mix(1.0, twinkle, uTwinkleIntensity);\n col += star * twinkle * size * base;\n }\n }\n return col;\n}\n\nvoid main() {\n vec2 focalPx = uFocal * uResolution;\n vec2 uv = (gl_FragCoord.xy - focalPx) / uResolution.y;\n vec2 mouseNorm = uMouse - vec2(0.5);\n\n vec2 repelAt = vec2(0.0);\n float strength = 0.0;\n float push = 0.0;\n if (uAutoCenterRepulsion > 0.0) {\n strength = uAutoCenterRepulsion;\n push = strength * 0.05;\n } else if (uMouseRepulsion > 0.5) {\n repelAt = (uMouse * uResolution - focalPx) / uResolution.y;\n strength = max(uRepulsionStrength, 0.0);\n push = strength * 0.05 * uMouseActiveFactor;\n } else {\n uv += mouseNorm * 0.1 * uMouseActiveFactor;\n }\n float radius = 0.16 + 0.04 * strength;\n\n vec2 radial = length(uv) > 0.0001 ? normalize(uv) : vec2(1.0, 0.0);\n float angle = uRotationAngle;\n uv = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * uv;\n uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;\n radial = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * radial;\n radial = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * radial;\n repelAt = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * repelAt;\n repelAt = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * repelAt;\n\n vec3 col = vec3(0.0);\n float layers = float(uLayers);\n for (int k = 0; k < 8; k++) {\n if (k >= uLayers) break;\n float i = float(k) / layers;\n float depth = fract(i + uDepth);\n float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);\n float fade = depth * smoothstep(1.0, 0.9, depth);\n vec2 offset = vec2(i * 453.32);\n col += StarLayer(uv * scale + offset, radial, repelAt * scale + offset, push * scale, 1.0 / (scale * radius)) * fade;\n }\n col *= uReveal;\n\n if (uMode > 1.5) {\n vec3 lit = col * smoothstep(0.0, 0.3, length(col));\n float energy = max(max(lit.r, lit.g), lit.b);\n vec3 tint = lit / max(energy, 0.0001);\n vec3 ink = tint * (0.16 / max(dot(tint, vec3(0.2126, 0.7152, 0.0722)), 0.16));\n float coverage = pow(min(energy * 1.3, 1.0), 1.3) * 0.92 * uOpacity;\n outColor = uMode > 2.5 ? vec4(ink * coverage, coverage) : vec4(mix(uBackground, ink, coverage), 1.0);\n } else if (uMode > 0.5) {\n float alpha = min(smoothstep(0.0, 0.3, length(col)), 1.0) * uOpacity;\n outColor = vec4(col * alpha, alpha);\n } else {\n outColor = vec4(mix(uBackground, col, uOpacity), 1.0);\n }\n}";

(function () {
  var MAX_COLORS = 4;
  var INTRO_SECONDS = 2.2;
  var clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)); };
  var keyOf = function (palette, repel, warp) { return (palette ? 4 : 0) + (repel ? 2 : 0) + (warp ? 1 : 0); };

  if (!document.body) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrow = window.innerWidth < 700;
  var root = document.createElement("div");
  root.id = "galaxy-bg";
  root.setAttribute("aria-hidden", "true");
  var canvas = document.createElement("canvas");
  root.appendChild(canvas);
  document.body.appendChild(root);

  var gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false
  });
  if (!gl) {
    root.remove();
    return;
  }

  var settings = {
    focal: [0.5, 0.5],
    rotation: [1, 0],
    starSpeed: 0.5,
    density: narrow ? 0.7 : 1,
    hueShift: 140,
    speed: 1,
    mouseInteraction: true,
    glowIntensity: 0.3,
    saturation: 0,
    mouseRepulsion: true,
    repulsionStrength: 2,
    twinkleIntensity: 0.3,
    rotationSpeed: 0.1,
    autoCenterRepulsion: 0,
    lightMode: !document.documentElement.classList.contains("dark"),
    palette: [],
    starSize: 1,
    flareIntensity: 1,
    layers: narrow ? 3 : 4,
    reverse: false,
    clickWarp: true,
    intro: true,
    backgroundColor: null,
    opacity: 0.9,
    dpr: narrow ? 1.25 : 1.5
  };

  var parallel = gl.getExtension("KHR_parallel_shader_compile");
  var programs = new Map();
  var start = function (palette, repel, warp) {
    var defines = (palette ? "#define PALETTE\n" : "") + (repel ? "#define REPEL\n" : "") + (warp ? "#define WARP\n" : "");
    var program = gl.createProgram();
    var vertexShader = gl.createShader(gl.VERTEX_SHADER);
    var fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(vertexShader, VERTEX);
    gl.shaderSource(fragmentShader, FRAGMENT.replace("\n", "\n" + defines));
    gl.compileShader(vertexShader);
    gl.compileShader(fragmentShader);
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return program;
  };
  var finish = function (program) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return null;
    }
    var uniforms = {};
    var count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < count; i++) {
      var info = gl.getActiveUniform(program, i);
      if (info) uniforms[info.name.replace("[0]", "")] = gl.getUniformLocation(program, info.name);
    }
    return { program: program, uniforms: uniforms };
  };
  var entry = function (palette, repel, warp) {
    var key = keyOf(palette, repel, warp);
    var found = programs.get(key);
    if (!found) {
      found = { program: start(palette, repel, warp), linked: null, done: false };
      programs.set(key, found);
    }
    return found;
  };
  var variant = function (palette, repel, warp, wait) {
    var found = entry(palette, repel, warp);
    if (!found.done && found.program) {
      if (!wait && parallel && !gl.getProgramParameter(found.program, parallel.COMPLETION_STATUS_KHR)) return null;
      found.linked = finish(found.program);
      found.done = true;
    }
    return found.linked;
  };
  if (!variant(false, false, false, true)) {
    root.remove();
    return;
  }

  var buffer = gl.createBuffer();
  var vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  var pointer = { x: 0.5, y: 0.5, inside: false };
  var state = {
    time: 0,
    gloss: 0,
    depth: 0,
    angle: 0,
    mx: 0.5,
    my: 0.5,
    active: 0,
    boost: 0,
    reveal: settings.intro && !reduce ? 0 : 1
  };
  var raf = 0;
  var last = 0;
  var visible = true;

  var render = function () {
    var mode = settings.lightMode ? 3 : 1;
    var reveal = state.reveal;
    var repel = settings.autoCenterRepulsion > 0 || (settings.mouseRepulsion && settings.repulsionStrength > 0 && state.active > 0);
    var warp = state.boost > 0;
    var base = variant(false, false, false, true);
    if (!base) return;
    var program = (repel || warp ? variant(false, repel, warp, false) : null) || base;
    var u = program.uniforms;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program.program);
    gl.bindVertexArray(vao);
    gl.uniform1f(u.uTime, state.time);
    gl.uniform2f(u.uResolution, canvas.width, canvas.height);
    gl.uniform2f(u.uFocal, settings.focal[0], settings.focal[1]);
    gl.uniform2f(u.uRotation, settings.rotation[0], settings.rotation[1]);
    gl.uniform1f(u.uGloss, state.gloss);
    gl.uniform1f(u.uDepth, state.depth);
    gl.uniform1f(u.uDensity, settings.density);
    gl.uniform1f(u.uHueShift, settings.hueShift);
    gl.uniform1f(u.uSpeed, settings.speed);
    gl.uniform2f(u.uMouse, state.mx, state.my);
    var stretch = 1 + state.boost * 5;
    gl.uniform1f(u.uStarGlow, (0.05 * settings.glowIntensity * settings.starSize) / Math.pow(stretch, 0.6));
    gl.uniform1f(u.uFlareGain, settings.glowIntensity * settings.flareIntensity);
    gl.uniform1f(u.uSquash, 1 - 1 / (stretch * stretch));
    gl.uniform1f(u.uSaturation, settings.saturation);
    gl.uniform1f(u.uMouseRepulsion, settings.mouseRepulsion ? 1 : 0);
    gl.uniform1f(u.uTwinkleIntensity, settings.twinkleIntensity);
    gl.uniform1f(u.uRotationAngle, state.angle);
    gl.uniform1f(u.uRepulsionStrength, settings.repulsionStrength);
    gl.uniform1f(u.uMouseActiveFactor, state.active);
    gl.uniform1f(u.uAutoCenterRepulsion, settings.autoCenterRepulsion);
    gl.uniform1i(u.uLayers, settings.layers);
    gl.uniform3fv(u.uColors, new Float32Array(MAX_COLORS * 3));
    gl.uniform1i(u.uColorCount, 0);
    gl.uniform1f(u.uWarp, state.boost);
    var fade = Math.min(1, reveal / 0.35);
    gl.uniform1f(u.uReveal, fade * fade * (3 - 2 * fade));
    gl.uniform1f(u.uMode, mode);
    gl.uniform3fv(u.uBackground, new Float32Array([1, 1, 1]));
    gl.uniform1f(u.uOpacity, settings.opacity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  var frame = function (now) {
    raf = 0;
    if (!visible || document.hidden) return;
    var dt = last ? clamp((now - last) / 1000, 0.0005, 0.05) : 1 / 60;
    last = now;
    var motion = reduce ? 0 : 1;
    if (settings.intro && !reduce && state.reveal < 1) {
      state.reveal = Math.min(1, state.reveal + dt / INTRO_SECONDS);
      state.boost = Math.max(state.boost, Math.pow(1 - state.reveal, 2) * 1.4);
    } else {
      state.reveal = 1;
    }
    var flight = (settings.starSpeed / 10) * (settings.reverse ? -1 : 1);
    state.time += dt * motion;
    state.gloss += dt * flight * motion;
    state.depth += dt * flight * settings.speed * motion * (1 + state.boost * 14);
    state.angle += dt * settings.rotationSpeed * motion;
    state.boost *= Math.exp(-dt * 1.3);
    if (state.boost < 0.001) state.boost = 0;
    var follow = 1 - Math.exp(-dt / 0.325);
    var engaged = settings.mouseInteraction && pointer.inside && !reduce;
    if (engaged) {
      state.mx += (pointer.x - state.mx) * follow;
      state.my += (pointer.y - state.my) * follow;
    }
    var target = engaged ? 1 : 0;
    state.active += (target - state.active) * follow;
    if (Math.abs(target - state.active) < 0.001) state.active = target;
    render();
    var busy = motion > 0 || state.boost > 0 || state.active !== target || state.reveal < 1;
    if (busy) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  var wake = function () {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  var resize = function () {
    var width = Math.max(1, root.clientWidth);
    var height = Math.max(1, root.clientHeight);
    var ratio = Math.min(settings.dpr || window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    render();
    wake();
  };
  var locate = function (event) {
    var rect = root.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    pointer.x = x / Math.max(1, rect.width);
    pointer.y = 1 - y / Math.max(1, rect.height);
  };

  new ResizeObserver(resize).observe(root);
  new IntersectionObserver(function (entries) {
    visible = entries.some(function (entry) { return entry.isIntersecting; });
    if (visible) { last = 0; wake(); }
  }).observe(root);
  window.addEventListener("pointermove", function (event) { locate(event); wake(); }, { passive: true });
  window.addEventListener("pointerdown", function (event) {
    locate(event);
    if (!pointer.inside || !settings.clickWarp || reduce) return;
    state.boost = Math.min(1.6, state.boost + 1);
    wake();
  }, { passive: true });
  window.addEventListener("pointerup", function (event) {
    if (event.pointerType !== "mouse") pointer.inside = false;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () { pointer.inside = false; });
  document.addEventListener("visibilitychange", function () { last = 0; wake(); });
  var applyLook = function () {
    var dark = document.documentElement.classList.contains("dark");
    settings.lightMode = !dark;
    settings.glowIntensity = dark ? 0.3 : 0.16;
    settings.starSize = dark ? 1 : 0.7;
    settings.flareIntensity = dark ? 1 : 0.35;
    settings.opacity = dark ? 1 : 0.6;
  };
  applyLook();
  new MutationObserver(function () {
    applyLook();
    wake();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  entry(false, false, true);
  entry(false, true, false);
  entry(false, true, true);
  resize();
})();
