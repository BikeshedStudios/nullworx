/**
 * Aquarium refraction — one small WebGL2 surface over the one decoded
 * background video. The fragment pass samples the same video texture with
 * bevel-weighted refraction and a restrained spectral edge inside the DOM
 * glass panels. PHOSPHOR 07 also uses this same surface for the optional
 * resolution mark field, so the finale never asks for a second WebGL context.
 * Text and controls are never rendered here.
 */
import {
  PHOSPHOR_CYAN,
  PHOSPHOR_DEFAULTS,
  type PhosphorParams,
} from "@/components/phosphor/renderer/phosphor-compositor";
import { PHOSPHOR_MARK_GLSL } from "@/components/phosphor/renderer/phosphor-mark-language";

export type RefractionPanel = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  liquid?: boolean;
  resolution?: boolean;
};

type RefractionOptions = {
  onContextLost?: () => void;
};

type VideoFrameCallbackVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (
    callback: (now: number, metadata: { mediaTime: number }) => void,
  ) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uVideo;
uniform float uVideoAspect;
uniform float uVideoScale;
uniform float uVideoShift;
uniform float uBevelPx;
uniform vec4 uPanels[6];
uniform float uPanelRadii[6];
uniform float uPanelLiquid[6];
uniform float uPanelResolution[6];
uniform int uPanelCount;
uniform float uResolutionOpen;
uniform float uFluidTime;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform int uPhosphorMode;
uniform float uPhosphorReveal;
uniform float uPhosphorCell;
uniform float uTone;
uniform float uBlack;
uniform float uHighlights;
uniform float uGlow;
uniform vec3 uCyan;
uniform vec3 uViolet;

out vec4 outColor;

${PHOSPHOR_MARK_GLSL}

vec3 sourceAt(vec2 screenUv) {
  // Undo the CSS plate's cover transform so the canvas matches the DOM video
  // and poster exactly. The plate moves slightly slower than the page.
  vec2 transformed = (screenUv - 0.5 - vec2(0.0, uVideoShift)) / uVideoScale + 0.5;
  float viewAspect = uResolution.x / uResolution.y;
  if (uVideoAspect > viewAspect) {
    transformed.x = 0.5 + (transformed.x - 0.5) * (viewAspect / uVideoAspect);
  } else {
    transformed.y = 0.5 + (transformed.y - 0.5) * (uVideoAspect / viewAspect);
  }
  return texture(uVideo, clamp(transformed, vec2(0.0015), vec2(0.9985))).rgb;
}

float phosphorGlow(vec2 screenUv) {
  vec2 px = 1.0 / uResolution;
  float sum = 0.0;
  vec2 nearA = screenUv + vec2(5.0 * px.x, 0.0);
  vec2 nearB = screenUv - vec2(5.0 * px.x, 0.0);
  vec2 nearC = screenUv + vec2(0.0, 5.0 * px.y);
  vec2 nearD = screenUv - vec2(0.0, 5.0 * px.y);
  vec2 farA = screenUv + vec2(12.0 * px.x, 0.0);
  vec2 farB = screenUv - vec2(12.0 * px.x, 0.0);
  vec2 farC = screenUv + vec2(0.0, 12.0 * px.y);
  vec2 farD = screenUv - vec2(0.0, 12.0 * px.y);
  sum += phosphorToneOf(phosphorLuma709(sourceAt(nearA))) * 0.28;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(nearB))) * 0.28;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(nearC))) * 0.28;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(nearD))) * 0.28;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(farA))) * 0.12;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(farB))) * 0.12;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(farC))) * 0.12;
  sum += phosphorToneOf(phosphorLuma709(sourceAt(farD))) * 0.12;
  return sum / 1.6;
}

vec3 phosphorResolution(vec2 screenUv, vec2 screenPx) {
  vec2 cell = floor(screenPx / uPhosphorCell);
  vec2 local = fract(screenPx / uPhosphorCell);
  vec2 cellUv = ((cell + 0.5) * uPhosphorCell) / uResolution;
  vec3 naturalPixel = sourceAt(screenUv);
  vec3 cellColor = sourceAt(cellUv);
  float tone = phosphorToneOf(phosphorLuma709(cellColor));
  float t = phosphorDitheredTone(tone, cell);
  float mark = phosphorMarkCoverageFromT(t, local, uPhosphorCell);

  float aspect = uResolution.x / uResolution.y;
  vec2 rel = (screenPx / uResolution - 0.5) * vec2(aspect, 1.0);
  float sweep = length(rel) / length(vec2(aspect, 1.0) * 0.5);
  float front = mix(-0.15, 1.15, uPhosphorReveal);
  float mask = 1.0 - smoothstep(front - 0.02, front + 0.10, sweep);
  float ring = 1.0 - smoothstep(0.0, 0.10, abs(sweep - front));

  // Keep the local colour of the fish and coral. The base remains violet and
  // the marks lift the photographed colour rather than replacing it with cyan.
  vec3 tinted = mix(cellColor, cellColor * vec3(0.94, 0.86, 1.12), 0.30);
  vec3 base = tinted * (0.30 + 0.10 * tone) + uViolet * 0.045;
  vec3 markColor = tinted * (0.90 + 0.35 * t);
  markColor = mix(markColor, vec3(1.0), smoothstep(0.84, 1.0, tone) * 0.12);
  markColor = mix(markColor, uCyan, 0.10 * smoothstep(0.72, 0.98, tone));
  float glow = phosphorGlow(screenUv);
  vec3 interpreted = base + markColor * mark;
  interpreted += (uViolet * 0.06 + uCyan * 0.018) * glow * uGlow;

  vec3 result = mix(naturalPixel, interpreted, mask);
  result += uCyan * ring * 0.05;
  return clamp(result, 0.0, 1.0);
}

float roundedBox(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

void main() {
  vec2 screenPx = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 screenUv = screenPx / uResolution;
  vec3 color = sourceAt(screenUv);
  if (uPhosphorMode == 1) {
    color = phosphorResolution(screenUv, screenPx);
  }

  for (int index = 0; index < 6; index++) {
    if (index >= uPanelCount) break;
    vec4 panel = uPanels[index];
    vec2 halfSize = panel.zw * 0.5;
    vec2 center = panel.xy + halfSize;
    vec2 p = screenPx - center;
    float radius = min(uPanelRadii[index], min(halfSize.x, halfSize.y));
    float inside = roundedBox(p, halfSize, radius);
    if (inside >= 0.0) continue;

    float liquid = uPanelLiquid[index];
    float resolutionPanel = uPanelResolution[index];
    float liquidMotion = mix(1.0, smoothstep(0.04, 0.30, uResolutionOpen), resolutionPanel);
    float fluidWave = sin((screenPx.x * 0.78 + screenPx.y * 0.38) * 0.015 + uFluidTime * 1.7)
      * cos((screenPx.y * 0.95 - screenPx.x * 0.31) * 0.011 - uFluidTime * 1.25);
    float edge = max(0.0, -inside + fluidWave * 4.0 * liquid * liquidMotion);
    float delta = 1.0;
    vec2 gradient = vec2(
      roundedBox(p + vec2(delta, 0.0), halfSize, radius) -
        roundedBox(p - vec2(delta, 0.0), halfSize, radius),
      roundedBox(p + vec2(0.0, delta), halfSize, radius) -
        roundedBox(p - vec2(0.0, delta), halfSize, radius)
    );
    vec2 normal = normalize(gradient + 0.00001);
    float bevel = smoothstep(0.0, uBevelPx, edge);

    // Refraction is concentrated at the polished shoulder. The centre gets a
    // restrained lensing term; liquid panes add a wider lens and a viscous
    // displacement field without altering the rectangular aperture.
    vec2 lens = (screenPx - center) * mix(0.008, 0.024, liquid);
    vec2 offsetPx = normal * ((1.0 - bevel) * uBevelPx * 0.38) + lens;
    vec2 dispersionPx =
      normal * ((1.0 - bevel) * uBevelPx * 0.16) + (screenPx - center) * mix(0.0025, 0.0045, liquid);

    vec2 pointerPx = uPointer * uResolution;
    vec2 pointerVec = screenPx - pointerPx;
    float pointerDistance = length(pointerVec);
    vec2 pointerDir = pointerVec / max(pointerDistance, 0.0001);
    float pointerRadius = max(52.0, min(halfSize.x, halfSize.y) * 0.35);
    float pointerPulse = exp(-pow(pointerDistance / pointerRadius, 2.0)) * uPointerStrength * liquid;
    float pointerRing = sin(pointerDistance * 0.038 - uFluidTime * 3.2)
      * exp(-pointerDistance / max(110.0, pointerRadius)) * uPointerStrength * liquid;
    float viscous = (1.0 - smoothstep(0.0, uBevelPx * 1.8, edge)) * liquid * liquidMotion;
    offsetPx += normal * viscous * fluidWave * uBevelPx * 0.24;
    offsetPx += pointerDir * pointerPulse * 16.0 + normal * pointerRing * 5.0;
    dispersionPx += pointerDir * pointerPulse * 3.2 + normal * pointerRing * 1.6;

    vec2 sampleUv = (screenPx + offsetPx) / uResolution;
    float red = sourceAt((screenPx + offsetPx + dispersionPx) / uResolution).r;
    float green = sourceAt(sampleUv).g;
    float blue = sourceAt((screenPx + offsetPx - dispersionPx) / uResolution).b;
    vec3 glass = vec3(red, green, blue);

    // A polished top-left bevel catches the scene; the opposite shoulder
    // carries a quiet dark edge. Liquid panes add a white shoulder glint and a
    // moving viscous highlight that follows the shared video clock.
    float light = dot(normal, normalize(vec2(-0.45, -0.75)));
    float rimWidth = uBevelPx * (1.0 + 0.35 * fluidWave * liquid * liquidMotion);
    float rim = 1.0 - smoothstep(0.0, rimWidth, edge);
    float spec = smoothstep(0.15, 0.9, light) * rim;
    float shade = smoothstep(0.15, 0.9, -light) * rim;
    glass += vec3(0.74, 0.65, 1.0) * spec * mix(0.10, 0.16, liquid);
    glass += vec3(0.95, 0.97, 1.0) * spec * liquid * 0.24;
    glass += vec3(0.70, 0.82, 1.0) * max(pointerRing, 0.0) * liquid * 0.06;
    glass += vec3(0.95, 0.98, 1.0) * pointerPulse * liquid * 0.06;
    glass *= 1.0 - shade * mix(0.18, 0.11, liquid);

    color = glass;
    break;
  }

  outColor = vec4(color, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export class AquariumRefraction {
  private readonly canvas: HTMLCanvasElement;
  private readonly video: VideoFrameCallbackVideo;
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly videoTexture: WebGLTexture;
  private readonly vertexArray: WebGLVertexArrayObject;
  private readonly uniforms: {
    resolution: WebGLUniformLocation | null;
    video: WebGLUniformLocation | null;
    videoAspect: WebGLUniformLocation | null;
    videoScale: WebGLUniformLocation | null;
    videoShift: WebGLUniformLocation | null;
    bevel: WebGLUniformLocation | null;
    panels: WebGLUniformLocation | null;
    radii: WebGLUniformLocation | null;
    panelLiquid: WebGLUniformLocation | null;
    panelResolution: WebGLUniformLocation | null;
    panelCount: WebGLUniformLocation | null;
    resolutionOpen: WebGLUniformLocation | null;
    fluidTime: WebGLUniformLocation | null;
    pointer: WebGLUniformLocation | null;
    pointerStrength: WebGLUniformLocation | null;
    phosphorMode: WebGLUniformLocation | null;
    phosphorReveal: WebGLUniformLocation | null;
    phosphorCell: WebGLUniformLocation | null;
    tone: WebGLUniformLocation | null;
    black: WebGLUniformLocation | null;
    highlights: WebGLUniformLocation | null;
    glow: WebGLUniformLocation | null;
    cyan: WebGLUniformLocation | null;
    violet: WebGLUniformLocation | null;
  };
  private readonly resizeObserver: ResizeObserver;
  private readonly onContextLost: () => void;
  private readonly handleContextLost = (event: Event) => {
    event.preventDefault();
    this.contextLost = true;
    this.cancelScheduledFrame();
    this.onContextLost();
  };

  private panels: RefractionPanel[] = [];
  private panelData = new Float32Array(6 * 4);
  private panelRadii = new Float32Array(6);
  private panelLiquid = new Float32Array(6);
  private panelResolution = new Float32Array(6);
  private panelCount = 0;
  private pointerX = 0.5;
  private pointerY = 0.5;
  private pointerStrength = 0;
  private resolutionOpen = 0;
  private parallaxPx = 0;
  private phosphorMode = 0;
  private phosphorReveal = 0;
  private phosphorParams: PhosphorParams = { ...PHOSPHOR_DEFAULTS };
  private cssWidth = 1;
  private cssHeight = 1;
  private bufferWidth = 1;
  private bufferHeight = 1;
  private suspended = false;
  private disposed = false;
  private contextLost = false;
  private started = false;
  private raf = 0;
  private videoFrameHandle: number | null = null;
  private fallbackTimer = 0;
  private pendingUpload = true;
  private uploadedSource = "";
  private uploadedTime = -1;
  private frames = 0;
  private videoFrames = 0;
  private uploads = 0;
  private rendererName = "unknown";
  private readonly renderer = () => {
    this.raf = 0;
    if (this.suspended || this.disposed || this.contextLost) return;
    if (!this.resize()) return;
    this.uploadVideo();
    const gl = this.gl;
    gl.viewport(0, 0, this.bufferWidth, this.bufferHeight);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vertexArray);

    const aspect =
      this.video.videoWidth && this.video.videoHeight
        ? this.video.videoWidth / this.video.videoHeight
        : 16 / 9;
    gl.uniform2f(this.uniforms.resolution, this.bufferWidth, this.bufferHeight);
    gl.uniform1f(this.uniforms.videoAspect, aspect);
    gl.uniform1f(this.uniforms.videoScale, 1.06);
    gl.uniform1f(this.uniforms.videoShift, this.parallaxPx / Math.max(1, this.cssHeight));
    gl.uniform1f(this.uniforms.bevel, 17 * (this.bufferWidth / Math.max(1, this.cssWidth)));
    gl.uniform1i(this.uniforms.phosphorMode, this.phosphorMode);
    gl.uniform1f(this.uniforms.phosphorReveal, this.phosphorReveal);
    gl.uniform1f(
      this.uniforms.phosphorCell,
      Math.max(1.2, 2.4 / Math.max(0.7, this.phosphorParams.density)) *
        (this.bufferWidth / Math.max(1, this.cssWidth)),
    );
    gl.uniform1f(this.uniforms.tone, this.phosphorParams.tone);
    gl.uniform1f(this.uniforms.black, this.phosphorParams.black);
    gl.uniform1f(this.uniforms.highlights, this.phosphorParams.highlights);
    gl.uniform1f(this.uniforms.glow, this.phosphorParams.glow);
    gl.uniform3f(this.uniforms.cyan, PHOSPHOR_CYAN[0], PHOSPHOR_CYAN[1], PHOSPHOR_CYAN[2]);
    gl.uniform3f(this.uniforms.violet, 0.20, 0.11, 0.34);
    gl.uniform1f(this.uniforms.resolutionOpen, this.resolutionOpen);
    gl.uniform1f(this.uniforms.fluidTime, Number.isFinite(this.video.currentTime) ? this.video.currentTime : 0);
    gl.uniform2f(this.uniforms.pointer, this.pointerX, this.pointerY);
    gl.uniform1f(this.uniforms.pointerStrength, this.pointerStrength);
    this.updatePanelUniforms();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
    gl.uniform1i(this.uniforms.video, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    this.frames += 1;
    this.canvas.dataset.rendererFrames = String(this.frames);
    this.canvas.dataset.videoFrames = String(this.videoFrames);
    this.canvas.dataset.uploads = String(this.uploads);
    this.canvas.dataset.renderer = this.rendererName;
    this.canvas.dataset.phosphorMode = String(this.phosphorMode);
    this.canvas.dataset.phosphorReveal = this.phosphorReveal.toFixed(3);
  };

  constructor(canvas: HTMLCanvasElement, video: HTMLVideoElement, options: RefractionOptions = {}) {
    this.canvas = canvas;
    this.video = video as VideoFrameCallbackVideo;
    this.onContextLost = options.onContextLost ?? (() => {});
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("WebGL2 is unavailable.");
    this.gl = gl;
    const program = createProgram(gl);
    if (!program) throw new Error("Could not compile the aquarium refraction shader.");
    this.program = program;

    const vertexArray = gl.createVertexArray();
    if (!vertexArray) throw new Error("Could not allocate a vertex array.");
    this.vertexArray = vertexArray;

    const texture = gl.createTexture();
    if (!texture) throw new Error("Could not allocate the video texture.");
    this.videoTexture = texture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255]),
    );
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    this.rendererName = debug
      ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));

    this.uniforms = {
      resolution: gl.getUniformLocation(program, "uResolution"),
      video: gl.getUniformLocation(program, "uVideo"),
      videoAspect: gl.getUniformLocation(program, "uVideoAspect"),
      videoScale: gl.getUniformLocation(program, "uVideoScale"),
      videoShift: gl.getUniformLocation(program, "uVideoShift"),
      bevel: gl.getUniformLocation(program, "uBevelPx"),
      panels: gl.getUniformLocation(program, "uPanels[0]") ?? gl.getUniformLocation(program, "uPanels"),
      radii: gl.getUniformLocation(program, "uPanelRadii[0]") ?? gl.getUniformLocation(program, "uPanelRadii"),
      panelLiquid: gl.getUniformLocation(program, "uPanelLiquid[0]") ?? gl.getUniformLocation(program, "uPanelLiquid"),
      panelResolution: gl.getUniformLocation(program, "uPanelResolution[0]") ?? gl.getUniformLocation(program, "uPanelResolution"),
      panelCount: gl.getUniformLocation(program, "uPanelCount"),
      resolutionOpen: gl.getUniformLocation(program, "uResolutionOpen"),
      fluidTime: gl.getUniformLocation(program, "uFluidTime"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      pointerStrength: gl.getUniformLocation(program, "uPointerStrength"),
      phosphorMode: gl.getUniformLocation(program, "uPhosphorMode"),
      phosphorReveal: gl.getUniformLocation(program, "uPhosphorReveal"),
      phosphorCell: gl.getUniformLocation(program, "uPhosphorCell"),
      tone: gl.getUniformLocation(program, "uTone"),
      black: gl.getUniformLocation(program, "uBlack"),
      highlights: gl.getUniformLocation(program, "uHighlights"),
      glow: gl.getUniformLocation(program, "uGlow"),
      cyan: gl.getUniformLocation(program, "uCyan"),
      violet: gl.getUniformLocation(program, "uViolet"),
    };

    canvas.addEventListener("webglcontextlost", this.handleContextLost, false);
    this.video.addEventListener("playing", this.onPlaying);
    this.video.addEventListener("pause", this.onPause);
    this.video.addEventListener("seeked", this.onVideoChanged);
    this.video.addEventListener("loadeddata", this.onVideoChanged);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.requestDraw();
    });
    this.resizeObserver.observe(canvas);

    this.resize();
  }

  private readonly onPlaying = () => {
    this.pendingUpload = true;
    this.scheduleVideoFrame();
    this.requestDraw();
  };

  private readonly onPause = () => {
    this.pendingUpload = true;
    this.requestDraw();
  };

  private readonly onVideoChanged = () => {
    this.pendingUpload = true;
    this.requestDraw();
  };

  private scheduleVideoFrame() {
    if (this.disposed || this.suspended) return;
    if (this.videoFrameHandle === null && typeof this.video.requestVideoFrameCallback === "function") {
      this.videoFrameHandle = this.video.requestVideoFrameCallback(() => {
        this.videoFrameHandle = null;
        if (this.disposed || this.suspended) return;
        this.videoFrames += 1;
        this.pendingUpload = true;
        this.requestDraw();
        this.scheduleVideoFrame();
      });
      return;
    }
    if (typeof this.video.requestVideoFrameCallback !== "function" && !this.fallbackTimer) {
      this.fallbackTimer = window.setTimeout(() => {
        this.fallbackTimer = 0;
        if (this.disposed || this.suspended) return;
        this.videoFrames += 1;
        this.pendingUpload = true;
        this.requestDraw();
        if (!this.video.paused) this.scheduleVideoFrame();
      }, 33);
    }
  }

  private cancelVideoFrame() {
    if (this.videoFrameHandle !== null && typeof this.video.cancelVideoFrameCallback === "function") {
      this.video.cancelVideoFrameCallback(this.videoFrameHandle);
    }
    this.videoFrameHandle = null;
    if (this.fallbackTimer) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = 0;
    }
  }

  private cancelScheduledFrame() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const maxPixels = 1_450_000;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const areaScale = Math.min(1, Math.sqrt(maxPixels / (width * height)));
    const scale = Math.max(0.5, Math.min(dpr, 1.5) * areaScale);
    const bufferWidth = Math.max(1, Math.round(width * scale));
    const bufferHeight = Math.max(1, Math.round(height * scale));
    this.cssWidth = width;
    this.cssHeight = height;
    if (this.canvas.width !== bufferWidth || this.canvas.height !== bufferHeight) {
      this.canvas.width = bufferWidth;
      this.canvas.height = bufferHeight;
    }
    this.bufferWidth = bufferWidth;
    this.bufferHeight = bufferHeight;
    return this.bufferWidth > 1 && this.bufferHeight > 1;
  }

  private uploadVideo() {
    const video = this.video;
    if (video.readyState < 2) return;
    const source = video.currentSrc;
    const time = video.currentTime;
    if (
      !this.pendingUpload &&
      source === this.uploadedSource &&
      Math.abs(time - this.uploadedTime) < 0.0005
    ) {
      return;
    }
    const gl = this.gl;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    this.pendingUpload = false;
    this.uploadedSource = source;
    this.uploadedTime = time;
    this.uploads += 1;
  }

  private updatePanelUniforms() {
    const gl = this.gl;
    const scaleX = this.bufferWidth / Math.max(1, this.cssWidth);
    const scaleY = this.bufferHeight / Math.max(1, this.cssHeight);
    const scale = Math.min(scaleX, scaleY);
    const count = Math.min(6, this.panels.length);
    for (let index = 0; index < 6; index += 1) {
      const panel = this.panels[index];
      const offset = index * 4;
      if (index < count && panel) {
        this.panelData[offset] = panel.x * scaleX;
        this.panelData[offset + 1] = panel.y * scaleY;
        this.panelData[offset + 2] = panel.width * scaleX;
        this.panelData[offset + 3] = panel.height * scaleY;
        this.panelRadii[index] = panel.radius * scale;
        this.panelLiquid[index] = panel.liquid ? 1 : 0;
        this.panelResolution[index] = panel.resolution ? 1 : 0;
      } else {
        this.panelData[offset] = 0;
        this.panelData[offset + 1] = 0;
        this.panelData[offset + 2] = 0;
        this.panelData[offset + 3] = 0;
        this.panelRadii[index] = 0;
        this.panelLiquid[index] = 0;
        this.panelResolution[index] = 0;
      }
    }
    if (this.uniforms.panels) gl.uniform4fv(this.uniforms.panels, this.panelData);
    if (this.uniforms.radii) gl.uniform1fv(this.uniforms.radii, this.panelRadii);
    if (this.uniforms.panelLiquid) gl.uniform1fv(this.uniforms.panelLiquid, this.panelLiquid);
    if (this.uniforms.panelResolution) gl.uniform1fv(this.uniforms.panelResolution, this.panelResolution);
    if (this.uniforms.panelCount) gl.uniform1i(this.uniforms.panelCount, count);
    this.panelCount = count;
  }

  setPanels(panels: RefractionPanel[]) {
    this.panels = panels.slice(0, 6);
    this.updatePanelUniforms();
    this.requestDraw();
  }

  setParallax(px: number) {
    if (Math.abs(px - this.parallaxPx) < 0.01) return;
    this.parallaxPx = px;
    this.requestDraw();
  }

  /** Keep the time shimmer off while the resolution composition is held. */
  setResolutionOpen(value: number) {
    const next = Math.min(1, Math.max(0, value));
    if (Math.abs(next - this.resolutionOpen) < 0.0005) return;
    this.resolutionOpen = next;
    this.requestDraw();
  }

  /** Normalized viewport pointer; the liquid pass is a visual enhancement only. */
  setPointer(x: number, y: number, strength: number) {
    const nextX = Math.min(1, Math.max(0, x));
    const nextY = Math.min(1, Math.max(0, y));
    const nextStrength = Math.min(1.5, Math.max(0, strength));
    if (
      Math.abs(nextX - this.pointerX) < 0.0005 &&
      Math.abs(nextY - this.pointerY) < 0.0005 &&
      Math.abs(nextStrength - this.pointerStrength) < 0.0005
    ) {
      return;
    }
    this.pointerX = nextX;
    this.pointerY = nextY;
    this.pointerStrength = nextStrength;
    this.requestDraw();
  }

  /** Drive the single shared surface's resolution pass from the page scroll. */
  setPhosphor(mode: number, reveal: number) {
    const nextMode = mode === 1 ? 1 : 0;
    const nextReveal = Math.min(1, Math.max(0, reveal));
    if (nextMode === this.phosphorMode && Math.abs(nextReveal - this.phosphorReveal) < 0.0005) {
      return;
    }
    this.phosphorMode = nextMode;
    this.phosphorReveal = nextReveal;
    this.requestDraw();
  }

  setSuspended(value: boolean) {
    if (this.suspended === value) return;
    this.suspended = value;
    if (value) {
      this.cancelScheduledFrame();
      this.cancelVideoFrame();
      this.canvas.dataset.rendererFrames = String(this.frames);
    } else {
      this.pendingUpload = true;
      this.scheduleVideoFrame();
      this.requestDraw();
    }
  }

  requestDraw() {
    if (this.raf || this.disposed || this.suspended || this.contextLost) return;
    this.raf = requestAnimationFrame(this.renderer);
  }

  start() {
    if (this.started || this.disposed) return;
    this.started = true;
    this.pendingUpload = true;
    if (!this.video.paused) this.scheduleVideoFrame();
    this.requestDraw();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelScheduledFrame();
    this.cancelVideoFrame();
    this.video.removeEventListener("playing", this.onPlaying);
    this.video.removeEventListener("pause", this.onPause);
    this.video.removeEventListener("seeked", this.onVideoChanged);
    this.video.removeEventListener("loadeddata", this.onVideoChanged);
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost, false);
    this.resizeObserver.disconnect();
    const gl = this.gl;
    if (!this.contextLost) {
      gl.deleteTexture(this.videoTexture);
      gl.deleteVertexArray(this.vertexArray);
      gl.deleteProgram(this.program);
    }
    // The context is left to the canvas so a material switch can reuse it;
    // calling WEBGL_lose_context here would poison the canvas for a later
    // refract pass. The browser releases the context with the canvas.
  }
}
