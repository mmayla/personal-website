// A star field drawn with raw WebGL: one draw call, one buffer per attribute.
// Stars fly through an endless tunnel as the page scrolls, gather into the
// shape of the page title during the intro, and bend away from the cursor.

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aHome;    // position in the field (world units)
  attribute vec4 aTarget;  // xy: title position in NDC at scroll 0, z: 1 if used, w: delay
  attribute vec3 aSeed;    // x: size, y: twinkle phase, z: color

  uniform vec3 uCam;
  uniform float uAspect;
  uniform float uFocal;
  uniform float uDepth;
  uniform float uNear;
  uniform float uPx;       // device pixels per NDC unit, vertically
  uniform float uDpr;
  uniform float uTime;
  uniform float uIntro;    // 0..1: stars gather into the title
  uniform float uRelease;  // 0..1: stars leave the title as the page scrolls
  uniform float uScroll;   // page scroll in NDC units
  uniform vec2 uMouse;     // cursor in NDC, far away when there is none

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 rel = aHome - uCam;
    // Wrap depth so the tunnel never runs out.
    float d = mod(-rel.z - uNear, uDepth) + uNear;
    vec2 field = vec2(rel.x * uFocal / uAspect, rel.y * uFocal) / d;

    // Gravitational lens: stars near the cursor are pushed outward.
    vec2 toStar = field - uMouse;
    vec2 corr = vec2(toStar.x * uAspect, toStar.y);
    float r2 = dot(corr, corr);
    vec2 dir = corr / max(sqrt(r2), 1e-4);
    field += vec2(dir.x / uAspect, dir.y) * 0.06 * exp(-r2 / 0.03);

    float form = smoothstep(aTarget.w, aTarget.w + 0.45, uIntro);
    float leave = smoothstep(aTarget.w * 0.6, aTarget.w * 0.6 + 0.4, uRelease);
    float m = aTarget.z * form * (1.0 - leave);

    vec2 title = aTarget.xy + vec2(0.0, uScroll);
    gl_Position = vec4(mix(field, title, m), 0.0, 1.0);

    float fieldSize = clamp(aSeed.x * uFocal / d * uPx, 1.0 * uDpr, 6.0 * uDpr);
    gl_PointSize = mix(fieldSize, 2.4 * uDpr, m);

    float twinkle = 0.72 + 0.28 * sin(uTime * (1.2 + aSeed.y) + aSeed.y * 6.2831);
    float fade = smoothstep(uNear, uNear + 30.0, d)
      * (1.0 - smoothstep(uDepth * 0.55, uDepth + uNear, d));
    vAlpha = mix(fade, 0.9, m) * twinkle;

    vec3 warm = vec3(1.0, 0.92, 0.95);
    vec3 cold = vec3(0.72, 0.84, 1.0);
    vec3 gold = vec3(1.0, 0.86, 0.55);
    vColor = aSeed.z < 0.7 ? mix(warm, cold, aSeed.z / 0.7) : mix(warm, gold, (aSeed.z - 0.7) / 0.3);
    vColor = mix(vColor, gold, m * 0.35);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.0, 1.0, r);
    a *= a * vAlpha;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

const DEPTH = 1400;
const NEAR = 2;
const SPREAD = 650;
const FOCAL = 1 / Math.tan((60 * Math.PI) / 180 / 2);
// World units the camera travels from the top of the page to the bottom.
const FLIGHT = 2600;
const DRIFT_SPEED = 5;
const INTRO_SECONDS = 2.4;

export interface SkyOptions {
  canvas: HTMLCanvasElement;
  title: HTMLElement;
  seed: number;
  /** Gather the stars into the title. Off for reduced motion. */
  intro: boolean;
  animate: boolean;
  onFormed?: () => void;
  onFrame?: (state: { progress: number }) => void;
}

export interface Sky {
  /** Speed up the intro after the visitor interacts. */
  skipIntro(): void;
  warp(): void;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed to compile");
  }
  return shader;
}

/**
 * Points (in CSS pixels, relative to the top of the page) covered by the
 * title's text, drawn word by word where the browser laid each word out.
 */
function sampleTitle(el: HTMLElement, width: number, height: number) {
  const node = el.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return [];

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  const style = getComputedStyle(el);
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";

  const text = node.textContent ?? "";
  const range = document.createRange();
  for (const match of text.matchAll(/\S+/g)) {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    const rect = range.getBoundingClientRect();
    const metrics = ctx.measureText(match[0]);
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;
    const baseline = rect.top + (rect.height - ascent - descent) / 2 + ascent;
    // Stretch to the laid-out width in case canvas and CSS measure differently.
    ctx.save();
    ctx.translate(rect.left, baseline + window.scrollY);
    ctx.scale(rect.width / Math.max(metrics.width, 1), 1);
    ctx.fillText(match[0], 0, 0);
    ctx.restore();
  }

  const { data } = ctx.getImageData(0, 0, width, height);
  const points: [number, number][] = [];
  const step = 2;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 128) points.push([x, y]);
    }
  }
  return points;
}

export function startSky(options: SkyOptions): Sky | null {
  const { canvas, title, seed } = options;
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const small = window.innerWidth < 700;
  const count = small ? 1500 : 2600;
  const rand = mulberry32(seed);

  const home = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    home[i * 3] = (rand() * 2 - 1) * SPREAD;
    home[i * 3 + 1] = (rand() * 2 - 1) * SPREAD;
    home[i * 3 + 2] = -rand() * DEPTH;
    seeds[i * 3] = 0.6 + rand() * rand() * 2.2;
    seeds[i * 3 + 1] = rand();
    seeds[i * 3 + 2] = rand();
  }
  const targets = new Float32Array(count * 4);

  function attribute(name: string, data: Float32Array, size: number) {
    const buffer = gl!.createBuffer();
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.STATIC_DRAW);
    const location = gl!.getAttribLocation(program, name);
    gl!.enableVertexAttribArray(location);
    gl!.vertexAttribPointer(location, size, gl!.FLOAT, false, 0, 0);
    return buffer;
  }
  attribute("aHome", home, 3);
  attribute("aSeed", seeds, 3);
  const targetBuffer = attribute("aTarget", targets, 4);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    cam: u("uCam"),
    aspect: u("uAspect"),
    focal: u("uFocal"),
    depth: u("uDepth"),
    near: u("uNear"),
    px: u("uPx"),
    dpr: u("uDpr"),
    time: u("uTime"),
    intro: u("uIntro"),
    release: u("uRelease"),
    scroll: u("uScroll"),
    mouse: u("uMouse"),
  };
  gl.uniform1f(uniforms.focal, FOCAL);
  gl.uniform1f(uniforms.depth, DEPTH);
  gl.uniform1f(uniforms.near, NEAR);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0.012, 0.014, 0.03, 1);

  let width = 0;
  let height = 0;

  function placeTargets() {
    targets.fill(0);
    if (options.intro) {
      const points = sampleTitle(title, width, height);
      const used = Math.min(points.length, Math.floor(count * 0.55));
      // Pick an even random subset of the covered pixels.
      for (let i = points.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [points[i], points[j]] = [points[j], points[i]];
      }
      for (let i = 0; i < used; i++) {
        const [x, y] = points[i];
        const nx = (x / width) * 2 - 1;
        targets[i * 4] = nx;
        targets[i * 4 + 1] = 1 - (y / height) * 2;
        targets[i * 4 + 2] = 1;
        // Sweep in from the left, with some scatter.
        targets[i * 4 + 3] = ((nx + 1) / 2) * 0.35 + rand() * 0.2;
      }
    }
    gl!.bindBuffer(gl!.ARRAY_BUFFER, targetBuffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, targets, gl!.STATIC_DRAW);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform1f(uniforms.aspect, width / height);
    gl!.uniform1f(uniforms.px, canvas.height / 2);
    gl!.uniform1f(uniforms.dpr, dpr);
    placeTargets();
  }

  const mouse = { x: 10, y: 10, tx: 10, ty: 10 };
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.tx = (e.clientX / width) * 2 - 1;
      mouse.ty = 1 - (e.clientY / height) * 2;
      if (mouse.x > 5) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => {
    mouse.tx = mouse.x = 10;
    mouse.ty = mouse.y = 10;
  });

  let intro = options.intro ? 0 : 1;
  let introSpeed = 1;
  let introStarted = false;
  let formed = !options.intro;
  let drift = 0;
  let warp = 0;
  let progress = 0;
  let last = performance.now();
  const start = last;
  let frameId = 0;

  function render(now: number) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;

    const scrollY = window.scrollY;
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const target = Math.min(scrollY / max, 1);
    if (options.animate) {
      if (introStarted && intro < 1) {
        intro = Math.min(intro + (dt / INTRO_SECONDS) * introSpeed, 1);
      }
      if (!formed && intro > 0.8) {
        formed = true;
        options.onFormed?.();
      }
      progress += (target - progress) * Math.min(dt * 4, 1);
      warp *= Math.exp(-dt * 1.2);
      drift += dt * (DRIFT_SPEED + warp);
      mouse.x += (mouse.tx - mouse.x) * Math.min(dt * 8, 1);
      mouse.y += (mouse.ty - mouse.y) * Math.min(dt * 8, 1);
    } else {
      progress = 0;
    }

    gl!.uniform3f(uniforms.cam, mouse.x < 5 ? mouse.x * 12 : 0, mouse.y < 5 ? mouse.y * 12 : 0, -(drift + progress * FLIGHT));
    gl!.uniform1f(uniforms.time, options.animate ? (now - start) / 1000 : 0);
    gl!.uniform1f(uniforms.intro, intro);
    gl!.uniform1f(uniforms.release, Math.min(scrollY / (window.innerHeight * 0.45), 1));
    gl!.uniform1f(uniforms.scroll, (scrollY / height) * 2);
    gl!.uniform2f(uniforms.mouse, options.animate ? mouse.x : 10, options.animate ? mouse.y : 10);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.drawArrays(gl!.POINTS, 0, count);

    options.onFrame?.({ progress });
  }

  function loop(now: number) {
    render(now);
    frameId = requestAnimationFrame(loop);
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      if (!options.animate) render(performance.now());
    }, 120);
  });

  resize();
  if (options.animate) {
    // Wait for the title's font so the stars gather into the right shape.
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ]).then(() => {
      placeTargets();
      introStarted = true;
    });
    document.addEventListener("visibilitychange", () => {
      cancelAnimationFrame(frameId);
      if (!document.hidden) {
        last = performance.now();
        frameId = requestAnimationFrame(loop);
      }
    });
    frameId = requestAnimationFrame(loop);
  } else {
    render(performance.now());
  }

  return {
    skipIntro() {
      introStarted = true;
      introSpeed = 5;
    },
    warp() {
      warp = 900;
    },
  };
}
