// The hero's liquid dissolve: two photographs drawn as WebGL textures, the old one warped into the new along a soft noise
// field. No library: one shader on one triangle. Rejects (and the reel simply shows the new photograph) when WebGL or an
// image is unavailable.

const VERT = `attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision mediump float;
varying vec2 uv;
uniform sampler2D a, b;
uniform float t;                 // 0 → 1
uniform vec2 ca, cb;             // each image's cover scale: how much of it shows on each axis
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 q) { return 0.5 * noise(q) + 0.3 * noise(q * 2.1) + 0.2 * noise(q * 4.3); }
vec2 cover(vec2 u, vec2 c) { return (u - 0.5) * c + 0.5; }
void main() {
  float n = fbm(uv * 3.0);
  // the edge sweeps through the noise field; a wide band keeps it soft, like ink spreading on wet paper
  float m = smoothstep(n - 0.25, n + 0.25, t * 1.5 - 0.25);
  vec2 drift = vec2(n - 0.5, n * 0.6 - 0.3) * 0.12;
  vec4 from = texture2D(a, cover(uv + drift * m, ca));
  vec4 to = texture2D(b, cover(uv - drift * (1.0 - m), cb));
  gl_FragColor = mix(from, to, m);
}`;

const load = (src: string) => new Promise<HTMLImageElement>((ok, fail) => {
  const img = new Image();
  img.decoding = "async";
  img.onload = () => ok(img);
  img.onerror = fail;
  img.src = src;
});

/**
 * Compiles the shader once (on Windows the first compile alone can take half a second), then plays any number of
 * dissolves on the same canvas. Throws when WebGL is unavailable; the caller then just shows the new photograph.
 */
const made = new WeakMap<HTMLCanvasElement, ReturnType<typeof build>>();
// one renderer per canvas: an effect that runs twice (React's development check) reuses it instead of a lost context
export const makeDissolve = (canvas: HTMLCanvasElement) => made.get(canvas) ?? made.set(canvas, build(canvas)).get(canvas)!;

function build(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false });
  if (!gl) throw new Error("no WebGL");
  const shader = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    return sh;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle covers the screen
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const textures = [gl.createTexture(), gl.createTexture()];
  const t = gl.getUniformLocation(prog, "t");
  gl.drawArrays(gl.TRIANGLES, 0, 3); // one draw now, so the driver finishes compiling before the first transition

  const texture = (img: HTMLImageElement, unit: number, name: string, scale: string, view: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(gl.getUniformLocation(prog, name), unit);
    // object-fit: cover, as the photographs sit everywhere else
    const r = img.naturalWidth / img.naturalHeight;
    gl.uniform2f(gl.getUniformLocation(prog, scale), r > view ? view / r : 1, r > view ? 1 : r / view);
  };

  return {
    async run(fromSrc: string, toSrc: string, ms: number, alive: () => boolean) {
      const [ia, ib] = await Promise.all([load(fromSrc), load(toSrc)]);
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const view = canvas.width / canvas.height;
      texture(ia, 0, "a", "ca", view);
      texture(ib, 1, "b", "cb", view);
      await new Promise<void>((done) => {
        const start = performance.now();
        const frame = (now: number) => {
          const x = Math.min(1, (now - start) / ms);
          gl.uniform1f(t, x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2); // ease in and out
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (x < 1 && alive()) requestAnimationFrame(frame); else done();
        };
        requestAnimationFrame(frame);
      });
    },
  };
}
