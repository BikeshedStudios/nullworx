import { createGlyphAtlas, type GlyphAtlas } from "@/components/white-journey/original-ascii/glyphAtlas";
import { PHOSPHOR_MARK_GLSL } from "@/components/phosphor/renderer/phosphor-mark-language";

export type PhosphorTreatment = "glyph" | "halftone";

export type PhosphorParams = {
  treatment: PhosphorTreatment;
  density: number;
  tone: number;
  black: number;
  highlights: number;
  glow: number;
};

export type PhosphorMetrics = {
  treatment: PhosphorTreatment;
  ready: boolean;
  bufferWidth: number;
  bufferHeight: number;
  cssWidth: number;
  cssHeight: number;
  renderFrames: number;
  videoFrames: number;
  uploads: number;
  videoTime: number;
  videoReadyState: number;
  videoPaused: boolean;
  videoWidth: number;
  videoHeight: number;
  webglRenderer: string;
  contextLost: boolean;
};

// Gate A owner-selected look, fixed 2026-12-16 from the live audition.
export const PHOSPHOR_DEFAULTS: PhosphorParams = {
  treatment: "halftone",
  density: 1.25,
  tone: 1.1,
  black: 0.18,
  highlights: 0,
  glow: 1,
};

const RAMP = " .:-+*=%@#";
export const PHOSPHOR_CYAN = [0.396, 0.863, 1] as const;
export const PHOSPHOR_BACKGROUND = [0.0118, 0.0118, 0.0196] as const;

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uVideo;
uniform sampler2D uAtlas;
uniform float uVideoAspect;
uniform float uAtlasCols;
uniform float uAtlasInner;
uniform float uAtlasPad;
uniform int uCharCount;
uniform int uMode;
uniform float uCell;
uniform float uGlyphCell;
uniform float uTone;
uniform float uBlack;
uniform float uHighlights;
uniform float uGlow;
uniform vec3 uCyan;
uniform vec3 uBackground;
uniform float uContain;

out vec4 fragColor;

${PHOSPHOR_MARK_GLSL}

vec2 mapUv(vec2 screenUv) {
  float viewportAspect = uResolution.x / uResolution.y;
  if (uContain > 0.5) {
    vec2 size = vec2(1.0);
    if (viewportAspect < uVideoAspect) size.y = viewportAspect / uVideoAspect;
    else size.x = uVideoAspect / viewportAspect;
    return (screenUv - 0.5) / size + 0.5;
  }
  vec2 fit = vec2(1.0);
  if (viewportAspect < uVideoAspect) fit.x = viewportAspect / uVideoAspect;
  else fit.y = uVideoAspect / viewportAspect;
  return (screenUv - 0.5) * fit + 0.5;
}

vec4 sourceAt(vec2 screenUv) {
  vec2 uv = mapUv(screenUv);
  float valid = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  return vec4(texture(uVideo, clamp(uv, vec2(0.0015), vec2(0.9985))).rgb, valid);
}

float glowTone(vec2 screenUv) {
  vec2 px = 1.0 / uResolution;
  float sum = 0.0;
  float weight = 0.0;

  vec2 nearA = screenUv + vec2(5.0 * px.x, 0.0);
  vec2 nearB = screenUv - vec2(5.0 * px.x, 0.0);
  vec2 nearC = screenUv + vec2(0.0, 5.0 * px.y);
  vec2 nearD = screenUv - vec2(0.0, 5.0 * px.y);
  vec2 farA = screenUv + vec2(12.0 * px.x, 0.0);
  vec2 farB = screenUv - vec2(12.0 * px.x, 0.0);
  vec2 farC = screenUv + vec2(0.0, 12.0 * px.y);
  vec2 farD = screenUv - vec2(0.0, 12.0 * px.y);

  vec4 nA = sourceAt(nearA);
  vec4 nB = sourceAt(nearB);
  vec4 nC = sourceAt(nearC);
  vec4 nD = sourceAt(nearD);
  vec4 fA = sourceAt(farA);
  vec4 fB = sourceAt(farB);
  vec4 fC = sourceAt(farC);
  vec4 fD = sourceAt(farD);

  sum += phosphorToneOf(phosphorLuma709(nA.rgb)) * nA.a * 0.28;
  sum += phosphorToneOf(phosphorLuma709(nB.rgb)) * nB.a * 0.28;
  sum += phosphorToneOf(phosphorLuma709(nC.rgb)) * nC.a * 0.28;
  sum += phosphorToneOf(phosphorLuma709(nD.rgb)) * nD.a * 0.28;
  sum += phosphorToneOf(phosphorLuma709(fA.rgb)) * fA.a * 0.12;
  sum += phosphorToneOf(phosphorLuma709(fB.rgb)) * fB.a * 0.12;
  sum += phosphorToneOf(phosphorLuma709(fC.rgb)) * fC.a * 0.12;
  sum += phosphorToneOf(phosphorLuma709(fD.rgb)) * fD.a * 0.12;
  weight = 1.6;
  return sum / weight;
}

void main() {
  vec2 screenPx = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 screenUv = screenPx / uResolution;

  float cellPx = uMode == 0 ? uGlyphCell : uCell;
  vec2 cell = floor(screenPx / cellPx);
  vec2 local = fract(screenPx / cellPx);
  vec2 cellUv = ((cell + 0.5) * cellPx) / uResolution;

  vec4 center = sourceAt(cellUv);
  float tone = center.a > 0.5 ? phosphorToneOf(phosphorLuma709(center.rgb)) : 0.0;

  vec3 color = uBackground;
  float glow = glowTone(screenUv);
  color += uCyan * glow * uGlow * 0.85;

  if (uMode == 0) {
    int count = max(uCharCount, 1);
    int glyphIndex = int(clamp(floor(tone * float(count)), 0.0, float(count - 1)));
    vec2 slot = vec2(local.x * uAtlasInner + uAtlasPad, local.y * uAtlasInner + uAtlasPad);
    vec2 atlasUv = vec2((float(glyphIndex) + slot.x) / uAtlasCols, slot.y);
    float coverage = texture(uAtlas, atlasUv).a;
    float brightness = 0.8 + 0.2 * tone;
    color += uCyan * coverage * brightness;
  } else {
    float t = phosphorDitheredTone(tone, cell);
    float mark = phosphorMarkCoverageFromT(t, local, cellPx);
    vec3 markColor = uCyan;
    float brightness = 0.8 + 0.2 * t;
    color += markColor * mark * brightness;
  }

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not allocate a shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "Unknown shader error";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERT);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!program) throw new Error("Could not allocate a program.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? "Unknown program error";
    gl.deleteProgram(program);
    throw new Error(log);
  }
  return program;
}

const MAX_PIXELS = 1280 * 720;
const MAX_DIMENSION = 1280;

/** One WebGL2 compositor and one video texture for both Gate A treatments. */
export class PhosphorCompositor {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly uniforms: Record<string, WebGLUniformLocation | null>;
  private readonly videoTexture: WebGLTexture;
  private atlas: GlyphAtlas;
  private atlasCell = -1;
  private params: PhosphorParams = { ...PHOSPHOR_DEFAULTS };
  private video: HTMLVideoElement | null = null;
  private videoFrameHandle: number | null = null;
  private raf = 0;
  private pendingUpload = true;
  private uploadedTime = Number.NaN;
  private uploadedSource = "";
  private disposed = false;
  private suspended = false;
  private contain = false;
  private cssWidth = 1;
  private cssHeight = 1;
  private width = 1;
  private height = 1;
  private renderFrames = 0;
  private videoFrames = 0;
  private uploads = 0;
  private contextLost = false;
  private rendererName = "unknown";
  private readonly resizeObserver: ResizeObserver;
  private readonly onContextLost: () => void;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    options: { onContextLost?: () => void } = {},
  ) {
    this.onContextLost = options.onContextLost ?? (() => {});
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
      premultipliedAlpha: false,
    });
    if (!gl) throw new Error("WebGL 2 is unavailable in this browser.");
    this.gl = gl;
    this.program = createProgram(gl);
    const vao = gl.createVertexArray();
    if (!vao) throw new Error("Could not allocate a vertex array.");
    this.vao = vao;
    const names = [
      "uResolution", "uVideo", "uAtlas", "uVideoAspect", "uAtlasCols", "uAtlasInner",
      "uAtlasPad", "uCharCount", "uMode", "uCell", "uGlyphCell", "uTone", "uBlack",
      "uHighlights", "uGlow", "uCyan", "uBackground", "uContain",
    ];
    this.uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(this.program, name)]));
    this.videoTexture = this.createVideoTexture();
    this.atlas = createGlyphAtlas(gl, RAMP, 8, 1.5, true);
    this.atlasCell = 8;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    this.rendererName = debug
      ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.requestDraw();
    });
    this.resizeObserver.observe(canvas);
    canvas.addEventListener("webglcontextlost", this.handleContextLost);
    canvas.addEventListener("webglcontextrestored", this.handleContextRestored);
    this.resize();
    this.raf = 0;
    this.render = this.render.bind(this);
    this.requestDraw();
  }

  private createVideoTexture(): WebGLTexture {
    const gl = this.gl;
    const texture = gl.createTexture();
    if (!texture) throw new Error("Could not allocate the video texture.");
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return texture;
  }

  private ensureAtlas() {
    const cell = Math.max(5, 8 / Math.max(0.7, this.params.density));
    if (Math.abs(cell - this.atlasCell) < 0.02) return;
    const next = createGlyphAtlas(this.gl, RAMP, cell, 1.5, true);
    this.gl.deleteTexture(this.atlas.texture);
    this.atlas = next;
    this.atlasCell = cell;
  }

  private readonly handleContextLost = (event: Event) => {
    event.preventDefault();
    this.contextLost = true;
    this.cancelVideoFrame();
    this.onContextLost();
  };

  private readonly handleContextRestored = () => {
    // The audition fails closed; a refresh creates a fresh compositor.
  };

  setParams(params: PhosphorParams) {
    this.params = { ...params };
    this.ensureAtlas();
    this.requestDraw();
  }

  setVideo(video: HTMLVideoElement) {
    this.video = video;
    this.pendingUpload = true;
    this.uploadedTime = Number.NaN;
    this.video.addEventListener("seeked", this.handleSeeked);
    this.video.addEventListener("loadeddata", this.handleSeeked);
    this.video.addEventListener("playing", this.handlePlaying);
    this.video.addEventListener("pause", this.handlePause);
    this.queueVideoFrame();
    this.requestDraw(true);
  }

  private readonly handleSeeked = () => {
    this.pendingUpload = true;
    this.requestDraw(true);
  };

  private readonly handlePlaying = () => {
    this.queueVideoFrame();
    this.requestDraw(true);
  };

  private readonly handlePause = () => {
    this.requestDraw(true);
  };

  private cancelVideoFrame() {
    const video = this.video as (HTMLVideoElement & { cancelVideoFrameCallback?: (handle: number) => void }) | null;
    if (video && this.videoFrameHandle !== null && typeof video.cancelVideoFrameCallback === "function") {
      video.cancelVideoFrameCallback(this.videoFrameHandle);
    }
    this.videoFrameHandle = null;
  }

  private queueVideoFrame() {
    const video = this.video as (HTMLVideoElement & {
      requestVideoFrameCallback?: (callback: (now: number, metadata: { mediaTime: number }) => void) => number;
    }) | null;
    if (this.suspended || this.disposed || !video || this.videoFrameHandle !== null || typeof video.requestVideoFrameCallback !== "function") return;
    this.videoFrameHandle = video.requestVideoFrameCallback(() => {
      this.videoFrameHandle = null;
      this.videoFrames += 1;
      if (this.disposed || this.suspended) return;
      this.pendingUpload = true;
      this.requestDraw(true);
      this.queueVideoFrame();
    });
  }

  setSuspended(value: boolean) {
    if (this.suspended === value) return;
    this.suspended = value;
    if (value) this.cancelVideoFrame();
    else {
      this.queueVideoFrame();
      this.requestDraw(true);
    }
  }

  requestDraw(upload = false) {
    if (this.disposed) return;
    if (upload) this.pendingUpload = true;
    if (!this.raf) this.raf = requestAnimationFrame(this.render);
  }

  private uploadVideo() {
    const video = this.video;
    if (!video || video.readyState < 2) return;
    const sourceChanged = video.currentSrc !== this.uploadedSource;
    if (!this.pendingUpload && !sourceChanged && video.currentTime === this.uploadedTime) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      this.uploads += 1;
    } catch {
      gl.bindTexture(gl.TEXTURE_2D, null);
      return;
    }
    this.uploadedTime = video.currentTime;
    this.uploadedSource = video.currentSrc;
    this.pendingUpload = false;
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, rect.width || window.innerWidth);
    const cssHeight = Math.max(1, rect.height || window.innerHeight);
    this.cssWidth = cssWidth;
    this.cssHeight = cssHeight;
    this.contain = cssWidth < 700 && cssHeight > cssWidth;
    const areaScale = Math.min(1, Math.sqrt(MAX_PIXELS / (cssWidth * cssHeight)));
    const dimensionScale = Math.min(1, MAX_DIMENSION / Math.max(cssWidth, cssHeight));
    const scale = Math.min(areaScale, dimensionScale);
    const width = Math.max(1, Math.round(cssWidth * scale));
    const height = Math.max(1, Math.round(cssHeight * scale));
    if (canvasSizeChanged(this.canvas, width, height)) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.width = width;
    this.height = height;
  }

  private render() {
    this.raf = 0;
    if (this.disposed || this.contextLost) return;
    this.resize();
    this.uploadVideo();
    const gl = this.gl;
    const video = this.video;
    const aspect = video && video.videoWidth && video.videoHeight
      ? video.videoWidth / video.videoHeight
      : 16 / 9;
    gl.viewport(0, 0, this.width, this.height);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    const u = this.uniforms;
    gl.uniform2f(u.uResolution, this.width, this.height);
    gl.uniform1f(u.uVideoAspect, aspect);
    gl.uniform1f(u.uAtlasCols, this.atlas.columns);
    gl.uniform1f(u.uAtlasInner, this.atlas.inner);
    gl.uniform1f(u.uAtlasPad, this.atlas.pad);
    gl.uniform1i(u.uCharCount, Array.from(RAMP).length);
    gl.uniform1i(u.uMode, this.params.treatment === "glyph" ? 0 : 1);
    gl.uniform1f(u.uCell, Math.max(1.5, 2.4 / Math.max(0.7, this.params.density)));
    gl.uniform1f(u.uGlyphCell, Math.max(5, 8 / Math.max(0.7, this.params.density)));
    gl.uniform1f(u.uTone, this.params.tone);
    gl.uniform1f(u.uBlack, this.params.black);
    gl.uniform1f(u.uHighlights, this.params.highlights);
    gl.uniform1f(u.uGlow, this.params.glow);
    gl.uniform3f(u.uCyan, PHOSPHOR_CYAN[0], PHOSPHOR_CYAN[1], PHOSPHOR_CYAN[2]);
    gl.uniform3f(u.uBackground, PHOSPHOR_BACKGROUND[0], PHOSPHOR_BACKGROUND[1], PHOSPHOR_BACKGROUND[2]);
    gl.uniform1f(u.uContain, this.contain ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas.texture);
    gl.uniform1i(u.uAtlas, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
    gl.uniform1i(u.uVideo, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    this.renderFrames += 1;
  }

  metrics(): PhosphorMetrics {
    const video = this.video;
    return {
      treatment: this.params.treatment,
      ready: Boolean(video && video.readyState >= 2 && this.renderFrames > 0),
      bufferWidth: this.width,
      bufferHeight: this.height,
      cssWidth: this.cssWidth,
      cssHeight: this.cssHeight,
      renderFrames: this.renderFrames,
      videoFrames: this.videoFrames,
      uploads: this.uploads,
      videoTime: video?.currentTime ?? 0,
      videoReadyState: video?.readyState ?? 0,
      videoPaused: video?.paused ?? true,
      videoWidth: video?.videoWidth ?? 0,
      videoHeight: video?.videoHeight ?? 0,
      webglRenderer: this.rendererName,
      contextLost: this.contextLost,
    };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.cancelVideoFrame();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener("webglcontextlost", this.handleContextLost);
    this.canvas.removeEventListener("webglcontextrestored", this.handleContextRestored);
    if (this.video) {
      this.video.removeEventListener("seeked", this.handleSeeked);
      this.video.removeEventListener("loadeddata", this.handleSeeked);
      this.video.removeEventListener("playing", this.handlePlaying);
      this.video.removeEventListener("pause", this.handlePause);
    }
    const gl = this.gl;
    gl.deleteTexture(this.atlas.texture);
    gl.deleteTexture(this.videoTexture);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }
}

function canvasSizeChanged(canvas: HTMLCanvasElement, width: number, height: number) {
  return canvas.width !== width || canvas.height !== height;
}
