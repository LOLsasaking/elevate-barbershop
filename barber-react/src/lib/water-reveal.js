import * as THREE from 'three';

/**
 * WaterReveal — before/after image reveal driven by a GPU "wet trail" field.
 *
 * A low-res ping-pong simulation holds an energy field (0..1). The pointer
 * injects energy along its path; the field diffuses + decays each frame, so
 * moving the cursor paints a liquid trail that slowly "dries". The display
 * pass uses that field to (a) reveal the AFTER image where wet, (b) refract
 * both images by the field gradient, and (c) add ripple + specular shimmer.
 *
 * Idle  -> only the BEFORE image shows.
 * Hover -> wet liquid reveals the AFTER haircut; leave -> dries back.
 */

const SIM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const SIM_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPrev;
  uniform vec2 uMouse;       // 0..1 ; x<0 when pointer absent
  uniform vec2 uPrevMouse;
  uniform float uStrength;   // injection amount (presence + speed)
  uniform vec2 uTexel;       // 1 / simResolution
  uniform float uAspect;     // canvas w/h (keeps injection circular)
  uniform float uRadius;

  void main(){
    // PERSISTENT reveal: the field only ever grows. Painted pixels stay
    // revealed until the page reloads (no decay, no spread).
    float e = texture2D(uPrev, vUv).r;

    if (uMouse.x >= 0.0) {
      vec2 a = uPrevMouse, b = uMouse;
      vec2 pa = (vUv - a) * vec2(uAspect, 1.0);
      vec2 ba = (b - a) * vec2(uAspect, 1.0);
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
      float dist = length(pa - ba * h);
      float inj = smoothstep(uRadius, 0.0, dist) * uStrength;
      e = max(e, inj);
    }

    gl_FragColor = vec4(clamp(e, 0.0, 1.0), 0.0, 0.0, 1.0);
  }
`;

const DISP_VERT = SIM_VERT;

const DISP_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uBefore;
  uniform sampler2D uAfter;
  uniform sampler2D uField;
  uniform vec2 uResolution;
  uniform vec2 uImgSize;
  uniform vec2 uTexel;
  uniform float uTime;

  // object-fit: cover
  vec2 coverUv(vec2 uv){
    float ra = uResolution.x / uResolution.y;
    float ia = uImgSize.x / uImgSize.y;
    vec2 s = ra > ia ? vec2(1.0, ia / ra) : vec2(ra / ia, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main(){
    vec2 uv = coverUv(vUv);
    float e = texture2D(uField, vUv).r;

    // field gradient = water surface slope
    float ex = texture2D(uField, vUv + vec2(uTexel.x, 0.0)).r
             - texture2D(uField, vUv - vec2(uTexel.x, 0.0)).r;
    float ey = texture2D(uField, vUv + vec2(0.0, uTexel.y)).r
             - texture2D(uField, vUv - vec2(0.0, uTexel.y)).r;
    vec2 grad = vec2(ex, ey);

    float wet = smoothstep(0.02, 0.5, e);

    // Subtle standing-water shimmer. Kept TINY so the revealed AFTER image
    // stays sharp and clearly readable (no melting / streaking).
    vec2 ambient = vec2(sin(uv.y * 38.0 + uTime * 1.8),
                        cos(uv.x * 40.0 - uTime * 1.5)) * 0.0016 * wet;

    // gentle refraction only right at the wet boundary (where the field
    // gradient is non-zero); the interior of the pool is undistorted.
    vec2 edgeRefract = grad * 0.03;

    vec3 before = texture2D(uBefore, uv + grad * 0.012).rgb;
    vec3 after  = texture2D(uAfter,  uv + edgeRefract + ambient).rgb;

    float edge = smoothstep(0.04, 0.16, e);
    vec3 col = mix(before, after, edge);

    // bright water glint that traces the revealing edge
    float spec = pow(clamp(length(grad) * 4.0, 0.0, 1.0), 2.0);
    col += vec3(1.0, 0.94, 0.82) * spec * 0.35 * edge;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export class WaterReveal {
  constructor(canvas, { beforeUrl, afterUrl, onReady } = {}) {
    this.canvas = canvas;
    this.onReady = onReady;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(0x0a0907, 1);

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.PlaneGeometry(2, 2);

    // ---- simulation targets (ping-pong) ----
    this.rtOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
      type: THREE.UnsignedByteType,
    };
    this.rtA = new THREE.WebGLRenderTarget(2, 2, this.rtOpts);
    this.rtB = new THREE.WebGLRenderTarget(2, 2, this.rtOpts);

    this.simMat = new THREE.ShaderMaterial({
      vertexShader: SIM_VERT,
      fragmentShader: SIM_FRAG,
      uniforms: {
        uPrev: { value: null },
        uMouse: { value: new THREE.Vector2(-1, -1) },
        uPrevMouse: { value: new THREE.Vector2(-1, -1) },
        uStrength: { value: 0 },
        uTexel: { value: new THREE.Vector2() },
        uAspect: { value: 1 },
        uRadius: { value: 0.12 },
      },
    });
    this.simScene = new THREE.Scene();
    this.simScene.add(new THREE.Mesh(this.quad, this.simMat));

    this.dispMat = new THREE.ShaderMaterial({
      vertexShader: DISP_VERT,
      fragmentShader: DISP_FRAG,
      uniforms: {
        uBefore: { value: null },
        uAfter: { value: null },
        uField: { value: null },
        uResolution: { value: new THREE.Vector2() },
        uImgSize: { value: new THREE.Vector2(1448, 1086) },
        uTexel: { value: new THREE.Vector2() },
        uTime: { value: 0 },
      },
    });
    this.dispScene = new THREE.Scene();
    this.dispScene.add(new THREE.Mesh(this.quad, this.dispMat));

    // ---- pointer state ----
    this.mouse = new THREE.Vector2(-1, -1);
    this.prevMouse = new THREE.Vector2(-1, -1);
    this.target = new THREE.Vector2(-1, -1); // smoothed toward raw pointer
    this.present = false;
    this.speed = 0;
    this.interacted = false;
    this.autoT = 0;

    this._bindEvents();
    this._loadTextures(beforeUrl, afterUrl);

    this.clock = new THREE.Clock();
    this.tick = this.tick.bind(this);
  }

  _bindEvents() {
    const c = this.canvas;
    const toUv = (clientX, clientY) => {
      const r = c.getBoundingClientRect();
      const x = (clientX - r.left) / r.width;
      const y = 1.0 - (clientY - r.top) / r.height; // flip for GL
      return [x, y];
    };
    this._onMove = (e) => {
      const [x, y] = toUv(e.clientX, e.clientY);
      this.target.set(x, y);
      this.present = true;
      this.interacted = true;
    };
    this._onEnter = () => { this.present = true; };
    this._onLeave = () => { this.present = false; };

    c.addEventListener('pointermove', this._onMove, { passive: true });
    c.addEventListener('pointerenter', this._onEnter, { passive: true });
    c.addEventListener('pointerleave', this._onLeave, { passive: true });
    c.addEventListener('pointerdown', this._onMove, { passive: true });

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  _loadTextures(beforeUrl, afterUrl) {
    const loader = new THREE.TextureLoader();
    let pending = 2;
    const done = (tex, key) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      this.dispMat.uniforms[key].value = tex;
      if (key === 'uBefore' && tex.image) {
        this.dispMat.uniforms.uImgSize.value.set(tex.image.width, tex.image.height);
      }
      if (--pending === 0) {
        this.ready = true;
        this.resize();
        this.onReady && this.onReady();
      }
    };
    loader.load(beforeUrl, (t) => done(t, 'uBefore'));
    loader.load(afterUrl, (t) => done(t, 'uAfter'));
  }

  resize() {
    const w = this.canvas.clientWidth || this.canvas.parentElement.clientWidth;
    const h = this.canvas.clientHeight || this.canvas.parentElement.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);

    // simulation resolution: capped, aspect-correct
    const maxSim = 640;
    const aspect = w / h;
    let sw, sh;
    if (aspect >= 1) { sw = maxSim; sh = Math.round(maxSim / aspect); }
    else { sh = maxSim; sw = Math.round(maxSim * aspect); }
    sw = Math.max(2, sw); sh = Math.max(2, sh);

    this.rtA.setSize(sw, sh);
    this.rtB.setSize(sw, sh);
    this.simMat.uniforms.uTexel.value.set(1 / sw, 1 / sh);
    this.simMat.uniforms.uAspect.value = aspect;

    this.dispMat.uniforms.uResolution.value.set(w, h);
    this.dispMat.uniforms.uTexel.value.set(1 / sw, 1 / sh);

    // wipe the (re)allocated sim buffers to a true zero field — otherwise
    // undefined GPU memory would persist as a permanent fake reveal
    this._clearTargets();
  }

  _clearTargets() {
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.setRenderTarget(this.rtA); this.renderer.clear();
    this.renderer.setRenderTarget(this.rtB); this.renderer.clear();
    this.renderer.setRenderTarget(null);
    this.renderer.setClearColor(0x0a0907, 1);
  }

  start() {
    if (this._raf) return;
    this.clock.start();
    this._raf = requestAnimationFrame(this.tick);
  }

  stop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _autoPointer(dt) {
    // gentle automated reveal until the user takes over (discoverability)
    this.autoT += dt;
    const t = this.autoT * 0.6;
    const x = 0.5 + Math.sin(t) * 0.36;
    const y = 0.54 + Math.sin(t * 1.7) * 0.28;
    this.target.set(x, y);
    this.present = true;
  }

  tick() {
    this._raf = requestAnimationFrame(this.tick);
    if (!this.ready) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;

    // start clean on the "before" image; only the user paints the reveal
    if (!this.interacted) this.present = false;

    // smooth the pointer so trails are continuous even on fast moves
    if (this.present && this.target.x >= 0) {
      const prevX = this.mouse.x, prevY = this.mouse.y;
      if (this.mouse.x < 0) this.mouse.copy(this.target);
      this.prevMouse.copy(this.mouse);
      this.mouse.lerp(this.target, 0.35);
      if (prevX >= 0) {
        const dx = this.mouse.x - prevX, dy = this.mouse.y - prevY;
        this.speed = Math.min(Math.sqrt(dx * dx + dy * dy) * 14, 1);
      }
      this.simMat.uniforms.uMouse.value.copy(this.mouse);
      this.simMat.uniforms.uPrevMouse.value.copy(this.prevMouse);
      // full reveal under the brush; movement keeps the trail solid
      this.simMat.uniforms.uStrength.value = 1.0;
    } else {
      this.simMat.uniforms.uMouse.value.set(-1, -1);
      this.mouse.set(-1, -1);
      this.speed = 0;
    }

    // ---- simulation pass (A -> B) ----
    this.simMat.uniforms.uPrev.value = this.rtA.texture;
    this.renderer.setRenderTarget(this.rtB);
    this.renderer.render(this.simScene, this.camera);
    const tmp = this.rtA; this.rtA = this.rtB; this.rtB = tmp;

    // ---- display pass ----
    this.dispMat.uniforms.uField.value = this.rtA.texture;
    this.dispMat.uniforms.uTime.value = time;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.dispScene, this.camera);
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    this.rtA.dispose(); this.rtB.dispose();
    this.simMat.dispose(); this.dispMat.dispose();
    this.quad.dispose();
    this.renderer.dispose();
  }
}
