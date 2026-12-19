import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { PaletteTheme } from '../lib/phrases';
import { buildPortraitTextures } from '../lib/portrait';
import { buildTextAtlas } from '../lib/textAtlas';

export type InteractionMode = 'bloom' | 'orbit' | 'pin';

export interface SpotEventPayload {
  clientX: number;
  clientY: number;
  uvX: number;
  uvY: number;
  isDown: boolean;
  spawnPhrase: boolean;
  forcePin?: boolean;
}

export interface LovePortraitSceneHandle {
  replayFilm: () => void;
  triggerBurst: () => void;
  pulseAtClient: (clientX: number, clientY: number, emitCount?: number) => void;
  resetView: () => void;
}

interface LovePortraitSceneProps {
  mode: InteractionMode;
  palette: PaletteTheme;
  onSpotMove?: (payload: SpotEventPayload) => void;
  onSpotEnd?: () => void;
  onFirstInteract?: () => void;
}

const TRAIL_LEN = 14;
const BURST_COUNT = 820;
const AMBIENT_COUNT = 380;

// Reusable module-scope math objects (zero GC in render loop)
const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _hitPoint = new THREE.Vector3();
const _plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const _invMat = new THREE.Matrix4();
const _localHit = new THREE.Vector3();

const PORTRAIT_VERTEX = /* glsl */ `
  uniform sampler2D uDepthTex;
  uniform float uTime;
  uniform float uReliefScale;
  uniform vec2 uSpotUv;
  uniform float uSpotPower;
  uniform vec3 uTrail[${TRAIL_LEN}];

  varying vec2 vUv;
  varying float vBump;
  varying float vTrailEnergy;

  void main() {
    vUv = uv;
    float depth = texture2D(uDepthTex, uv).r;

    // Gentle living breath
    float breath = sin(uTime * 0.85 + uv.y * 2.5) * 0.018;

    // Local bloom ripple under finger/spotlight
    vec2 diff = uv - uSpotUv;
    diff.x *= 0.692;
    float d = length(diff);
    float spotBump = exp(-d * d * 24.0) * uSpotPower;
    float ripple = sin(d * 34.0 - uTime * 6.5) * exp(-d * 9.0) * uSpotPower * 0.028;

    float trailE = spotBump;
    for (int i = 0; i < ${TRAIL_LEN}; i++) {
      vec3 tp = uTrail[i];
      if (tp.z > 0.01) {
        vec2 td = uv - tp.xy;
        td.x *= 0.692;
        float tdist = length(td);
        trailE = max(trailE, exp(-tdist * tdist * 34.0) * tp.z * 0.82);
      }
    }

    vBump = depth;
    vTrailEnergy = clamp(trailE, 0.0, 1.0);

    vec3 pos = position;
    pos.z += (depth - 0.35) * uReliefScale + breath + spotBump * 0.19 + ripple + trailE * 0.07;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PORTRAIT_FRAGMENT = /* glsl */ `
  uniform sampler2D uPortraitTex;
  uniform sampler2D uMosaicTex;
  uniform sampler2D uColorSeedTex;
  uniform float uTime;
  uniform float uAspect;
  uniform vec2 uSpotUv;
  uniform float uSpotPower;
  uniform float uFilmGlow;
  uniform vec3 uTrail[${TRAIL_LEN}];
  uniform vec3 uC1;
  uniform vec3 uC2;
  uniform vec3 uC3;
  uniform vec3 uC4;

  varying vec2 vUv;
  varying float vBump;
  varying float vTrailEnergy;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec3 samplePalette(float t) {
    float s = fract(t) * 4.0;
    if (s < 1.0) return mix(uC1, uC2, s);
    if (s < 2.0) return mix(uC2, uC3, s - 1.0);
    if (s < 3.0) return mix(uC3, uC4, s - 2.0);
    return mix(uC4, uC1, s - 3.0);
  }

  void main() {
    // Accumulate spotlight + fading silk trail glow
    vec2 sDiff = vUv - uSpotUv;
    sDiff.x *= uAspect;
    float sDist = length(sDiff);

    float spotMask = exp(-sDist * sDist * 15.0) * uSpotPower;
    float haloMask = exp(-sDist * sDist * 5.2) * uSpotPower;

    float trailMask = 0.0;
    float trailCore = 0.0;
    for (int i = 0; i < ${TRAIL_LEN}; i++) {
      vec3 tp = uTrail[i];
      if (tp.z > 0.01) {
        vec2 td = vUv - tp.xy;
        td.x *= uAspect;
        float tDist = length(td);
        float w = exp(-tDist * tDist * 26.0) * tp.z;
        trailMask = max(trailMask, w);
        trailCore = max(trailCore, exp(-tDist * tDist * 70.0) * tp.z);
      }
    }

    float bloomMask = clamp(max(spotMask * 1.18, trailMask * 0.96) + uFilmGlow * 0.35, 0.0, 1.0);

    // Subtle magnifying lens pinch directly under the finger
    vec2 sampleUv = vUv;
    float magPull = exp(-sDist * sDist * 22.0) * uSpotPower * 0.085;
    sampleUv -= (vUv - uSpotUv) * magPull;

    vec3 pSample = texture2D(uPortraitTex, sampleUv).rgb;
    float lum = pSample.r;
    float edge = pSample.g;
    float vig = pSample.b;

    // Woven multilingual fabric at two layered depths for endless zoom detail
    vec2 mUv1 = vec2(sampleUv.x * 2.55, sampleUv.y * 3.70);
    // Gentle organic horizontal row breathing under touch
    mUv1.x += sin(sampleUv.y * 42.0 + uTime * 2.2) * 0.008 * bloomMask;
    float glyph1 = texture2D(uMosaicTex, mUv1).r;
    vec3 seed1 = texture2D(uColorSeedTex, mUv1).rgb;

    vec2 mUv2 = vec2(sampleUv.x * 5.10 + 0.21, sampleUv.y * 7.40 + 0.13);
    float glyph2 = texture2D(uMosaicTex, mUv2).r;

    // Combine primary crisp phrases + subtle fine background whisper phrases
    float woven = clamp(glyph1 * 1.08 + glyph2 * 0.36 * (0.45 + 0.55 * (1.0 - lum)), 0.0, 1.0);

    // Soft halo behind lit letters using slight multi-tap offset
    float haloTex = (
      texture2D(uMosaicTex, mUv1 + vec2(0.0032, 0.0)).r +
      texture2D(uMosaicTex, mUv1 - vec2(0.0032, 0.0)).r +
      texture2D(uMosaicTex, mUv1 + vec2(0.0, 0.0032)).r +
      texture2D(uMosaicTex, mUv1 - vec2(0.0, 0.0032)).r
    ) * 0.25;

    // Monochrome portrait value driven directly by Palak's photo luminance & edges
    float portraitBase = pow(max(0.0001, clamp(lum * vig, 0.0, 1.0)), 0.92);
    float sketchLine = smoothstep(0.18, 0.72, edge) * vig * 0.36;

    // Crisp monochrome silver-ivory letters forming Palak's unmistakably smiling face
    float monoIntensity = woven * (0.11 + portraitBase * 1.18 + sketchLine * 0.55);
    // Keep very delicate hint of smooth photographic tone so eyes, smile & necklace stay razor-clear
    float photoSub = portraitBase * 0.17 + sketchLine * 0.14;
    vec3 monoColor = vec3(0.95, 0.93, 0.97) * (monoIntensity + photoSub);

    // Soft ambient shimmer sparkle sweeping slowly even when untouched
    float idleWave = 0.5 + 0.5 * sin(uTime * 1.15 - sampleUv.y * 3.8 + sampleUv.x * 2.2);
    float idleShimmer = pow(max(0.0001, idleWave), 5.0) * portraitBase * woven * 0.28;
    monoColor += mix(uC1, uC2, 0.5) * idleShimmer;

    // Per-phrase vibrant prism bloom color under spotlight & drag trail
    float huePhase = seed1.r + uTime * 0.08 + sampleUv.y * 0.35 + sampleUv.x * 0.22;
    vec3 prismColor = samplePalette(huePhase);
    vec3 whiteHot = vec3(1.0, 0.97, 0.99);

    // Diamond glitter flecks embedded directly in the woven letters
    vec2 cell = floor(mUv1 * vec2(26.0, 38.0));
    float ch = hash21(cell);
    float twinkle = pow(max(0.0001, 0.5 + 0.5 * sin(uTime * (5.5 + ch * 8.0) + ch * 62.8)), 10.0);
    float microGlitter = twinkle * (glyph1 + glyph2 * 0.5) * (0.28 * vig + bloomMask * 1.65);

    // Radiant bloom glow over letters when touched/dragged
    float litLetter = woven * (0.58 + portraitBase * 0.95 + bloomMask * 0.65);
    vec3 bloomLetters = mix(prismColor, whiteHot, clamp(spotMask * 0.42 + trailCore * 0.35 + microGlitter * 0.4, 0.0, 0.85)) * litLetter * 1.48;
    vec3 bloomHalo = prismColor * (haloTex * 0.68 + 0.18 * (0.45 + portraitBase)) * bloomMask;

    // Soft glowing aura around the spotlight center (like the golden/rose lens flare in the video)
    vec3 auraCol = mix(uC1, uC2, 0.5 + 0.5 * sin(uTime * 1.6 + sDiff.x * 5.0)) * haloMask * (0.28 + portraitBase * 0.22);

    vec3 finalCol = mix(monoColor, bloomLetters + bloomHalo, bloomMask);
    finalCol += auraCol;
    finalCol += mix(whiteHot, prismColor, 0.45) * microGlitter * 0.92;

    // Subtle filmic edge vignette so the canvas blends effortlessly into #07050b obsidian
    float outerX = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
    float outerY = smoothstep(0.0, 0.055, vUv.y) * smoothstep(1.0, 0.945, vUv.y);
    float frameFade = outerX * outerY;
    vec3 bg = vec3(0.027, 0.020, 0.043);
    finalCol = mix(bg, finalCol, 0.16 + 0.84 * frameFade);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const STAR_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.55 + 0.45 * sin(uTime * (2.5 + fract(aPhase) * 4.5) + aPhase * 6.2831);
    vAlpha = aAlpha * twinkle;
    vColor = aColor;
    gl_PointSize = aSize * uPixelRatio * (5.8 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    if (d > 0.5) discard;

    // Crisp 4-point diamond glitter star + radiant soft bokeh core
    float core = exp(-d * d * 24.0);
    float crossX = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 4.8);
    float crossY = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 4.8);
    float star = clamp(core + (crossX + crossY) * 0.72, 0.0, 1.0);

    vec3 col = mix(vColor, vec3(1.0, 0.99, 1.0), core * 0.7);
    gl_FragColor = vec4(col, star * vAlpha);
  }
`;

export const LovePortraitScene = forwardRef<LovePortraitSceneHandle, LovePortraitSceneProps>(
  function LovePortraitScene({ mode, palette, onSpotMove, onSpotEnd, onFirstInteract }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const modeRef = useRef<InteractionMode>(mode);
    const paletteRef = useRef<PaletteTheme>(palette);
    const callbacksRef = useRef({ onSpotMove, onSpotEnd, onFirstInteract });
    const controlsApiRef = useRef<{
      replayFilm: () => void;
      triggerBurst: () => void;
      pulseAtClient: (clientX: number, clientY: number, emitCount?: number) => void;
      resetView: () => void;
    } | null>(null);

    modeRef.current = mode;
    paletteRef.current = palette;
    callbacksRef.current = { onSpotMove, onSpotEnd, onFirstInteract };

    useImperativeHandle(ref, () => ({
      replayFilm: () => controlsApiRef.current?.replayFilm(),
      triggerBurst: () => controlsApiRef.current?.triggerBurst(),
      pulseAtClient: (x, y, n) => controlsApiRef.current?.pulseAtClient(x, y, n),
      resetView: () => controlsApiRef.current?.resetView(),
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // Detect software WebGL from GPU renderer string (never UA)
      const isSoftwareGl = (() => {
        try {
          const probeCanvas = document.createElement('canvas');
          const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
          if (!gl) return true;
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param) || '');
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let disposed = false;
      let frameId = 0;

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x07050b, 1);

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.touchAction = 'none';
      container.appendChild(canvas);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x07050b);
      scene.fog = new THREE.FogExp2(0x07050b, 0.085);

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 40);

      // World portrait dimensions matching Palak's cropped portrait ratio
      const portraitW = 3.6;
      const portraitH = 5.2;

      const computeFitZ = (vw: number, vh: number) => {
        const aspect = vw / Math.max(1, vh);
        const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
        const distH = (portraitH * 0.52) / Math.tan(halfFov);
        const distW = (portraitW * 0.52) / (Math.tan(halfFov) * aspect);
        // Frame slightly closer on vertical phones so Palak fills the phone viewport lushly
        return Math.max(distH, distW) * (aspect < 0.72 ? 0.96 : 1.03);
      };

      let fitZ = computeFitZ(width, height);
      camera.position.set(0, 0, fitZ);
      renderer.setSize(width, height, false);

      // Group holding portrait + floating 3D tunnel phrases + glitter particles
      const heroGroup = new THREE.Group();
      scene.add(heroGroup);

      // Build procedural text atlas immediately, then refresh once Google Fonts finish loading
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      let textAtlas = buildTextAtlas(maxAniso);

      // Placeholder white/dark textures until Palak's portrait finishes loading
      const fallbackData = new Uint8Array([120, 40, 200, 255]);
      const emptyTex = new THREE.DataTexture(fallbackData, 1, 1);
      emptyTex.needsUpdate = true;

      // Persistent 14-point trail uniform
      const trailUniforms = Array.from({ length: TRAIL_LEN }, () => new THREE.Vector3(0.5, 0.5, 0));

      const portraitMat = new THREE.ShaderMaterial({
        uniforms: {
          uPortraitTex: { value: emptyTex },
          uDepthTex: { value: emptyTex },
          uMosaicTex: { value: textAtlas.mosaicTex },
          uColorSeedTex: { value: textAtlas.colorSeedTex },
          uTime: { value: 0 },
          uAspect: { value: portraitW / portraitH },
          uReliefScale: { value: 0.48 },
          uSpotUv: { value: new THREE.Vector2(0.5, 0.5) },
          uSpotPower: { value: 0 },
          uFilmGlow: { value: 0 },
          uTrail: { value: trailUniforms },
          uC1: { value: new THREE.Color(...paletteRef.current.c1) },
          uC2: { value: new THREE.Color(...paletteRef.current.c2) },
          uC3: { value: new THREE.Color(...paletteRef.current.c3) },
          uC4: { value: new THREE.Color(...paletteRef.current.c4) },
        },
        vertexShader: PORTRAIT_VERTEX,
        fragmentShader: PORTRAIT_FRAGMENT,
        side: THREE.FrontSide,
      });

      const portraitGeo = new THREE.PlaneGeometry(portraitW, portraitH, 96, 138);
      const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
      heroGroup.add(portraitMesh);

      // Soft subtle dark rim plane behind portrait for depth feel when orbiting
      const backGeo = new THREE.PlaneGeometry(portraitW * 1.06, portraitH * 1.06, 1, 1);
      const backMat = new THREE.MeshBasicMaterial({
        color: 0x0b0712,
        transparent: true,
        opacity: 0.9,
      });
      const backPlane = new THREE.Mesh(backGeo, backMat);
      backPlane.position.z = -0.35;
      heroGroup.add(backPlane);

      // 3D floating hero phrase sprites that shine brightly during zoom-in tunnel (like video intro/outro)
      const tunnelSprites: Array<{
        sprite: THREE.Sprite;
        basePos: THREE.Vector3;
        phase: number;
      }> = [];
      const tunnelGroup = new THREE.Group();
      heroGroup.add(tunnelGroup);

      textAtlas.heroTextures.forEach((tex, i) => {
        const sMat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(sMat);
        const angle = (i / textAtlas.heroTextures.length) * Math.PI * 2;
        const radius = i % 3 === 0 ? 0.35 : 0.78 + (i % 2) * 0.45;
        const bx = Math.cos(angle) * radius * 0.95;
        const by = Math.sin(angle) * radius * 1.15;
        const bz = 0.42 + (i % 4) * 0.36;
        sprite.position.set(bx, by, bz);
        sprite.scale.set(1.55, 0.39, 1);
        tunnelGroup.add(sprite);
        tunnelSprites.push({ sprite, basePos: new THREE.Vector3(bx, by, bz), phase: i * 0.8 });
      });

      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (disposed) return;
          const fresh = buildTextAtlas(maxAniso);
          portraitMat.uniforms.uMosaicTex.value = fresh.mosaicTex;
          portraitMat.uniforms.uColorSeedTex.value = fresh.colorSeedTex;
          tunnelSprites.forEach((entry, idx) => {
            const mat = entry.sprite.material as THREE.SpriteMaterial;
            if (fresh.heroTextures[idx]) {
              mat.map = fresh.heroTextures[idx];
              mat.needsUpdate = true;
            }
          });
          textAtlas.dispose();
          textAtlas = fresh;
        });
      }

      // Ambient twinkling diamond dust floating in 3D space
      const ambPos = new Float32Array(AMBIENT_COUNT * 3);
      const ambCol = new Float32Array(AMBIENT_COUNT * 3);
      const ambSize = new Float32Array(AMBIENT_COUNT);
      const ambAlpha = new Float32Array(AMBIENT_COUNT);
      const ambPhase = new Float32Array(AMBIENT_COUNT);

      for (let i = 0; i < AMBIENT_COUNT; i++) {
        ambPos[i * 3] = (Math.random() - 0.5) * portraitW * 1.35;
        ambPos[i * 3 + 1] = (Math.random() - 0.5) * portraitH * 1.25;
        ambPos[i * 3 + 2] = -0.25 + Math.random() * 1.85;
        ambSize[i] = 6 + Math.random() * 14;
        ambAlpha[i] = 0.25 + Math.random() * 0.65;
        ambPhase[i] = Math.random() * 10;
        const c = i % 3 === 0 ? paletteRef.current.c1 : i % 3 === 1 ? paletteRef.current.c2 : paletteRef.current.c3;
        ambCol[i * 3] = 0.55 + c[0] * 0.45;
        ambCol[i * 3 + 1] = 0.55 + c[1] * 0.45;
        ambCol[i * 3 + 2] = 0.55 + c[2] * 0.45;
      }

      const ambGeo = new THREE.BufferGeometry();
      ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
      ambGeo.setAttribute('aColor', new THREE.BufferAttribute(ambCol, 3));
      ambGeo.setAttribute('aSize', new THREE.BufferAttribute(ambSize, 1));
      ambGeo.setAttribute('aAlpha', new THREE.BufferAttribute(ambAlpha, 1));
      ambGeo.setAttribute('aPhase', new THREE.BufferAttribute(ambPhase, 1));

      const ambMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: dpr },
        },
        vertexShader: STAR_VERTEX,
        fragmentShader: STAR_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const ambPoints = new THREE.Points(ambGeo, ambMat);
      ambPoints.frustumCulled = false;
      heroGroup.add(ambPoints);

      // Interactive dynamic glitter burst pool (zero-GC ring buffer)
      const bPos = new Float32Array(BURST_COUNT * 3);
      const bVel = new Float32Array(BURST_COUNT * 3);
      const bLife = new Float32Array(BURST_COUNT);
      const bMaxLife = new Float32Array(BURST_COUNT);
      const bSize = new Float32Array(BURST_COUNT);
      const bAlpha = new Float32Array(BURST_COUNT);
      const bCol = new Float32Array(BURST_COUNT * 3);
      const bPhase = new Float32Array(BURST_COUNT);
      let bCursor = 0;

      for (let i = 0; i < BURST_COUNT; i++) {
        bPos[i * 3 + 2] = -50;
        bLife[i] = 0;
        bMaxLife[i] = 1;
        bAlpha[i] = 0;
        bSize[i] = 12;
        bPhase[i] = Math.random() * 10;
      }

      const burstGeo = new THREE.BufferGeometry();
      burstGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
      burstGeo.setAttribute('aColor', new THREE.BufferAttribute(bCol, 3));
      burstGeo.setAttribute('aSize', new THREE.BufferAttribute(bSize, 1));
      burstGeo.setAttribute('aAlpha', new THREE.BufferAttribute(bAlpha, 1));
      burstGeo.setAttribute('aPhase', new THREE.BufferAttribute(bPhase, 1));

      const burstPoints = new THREE.Points(burstGeo, ambMat);
      burstPoints.frustumCulled = false;
      heroGroup.add(burstPoints);

      const emitGlitterAtUv = (uvX: number, uvY: number, count: number, spread = 0.22) => {
        const lx = (uvX - 0.5) * portraitW;
        const ly = (uvY - 0.5) * portraitH;
        const pal = paletteRef.current;
        const colors = [pal.c1, pal.c2, pal.c3, pal.c4, [1, 0.98, 0.96] as [number, number, number]];

        for (let i = 0; i < count; i++) {
          const idx = bCursor;
          bCursor = (bCursor + 1) % BURST_COUNT;
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * spread;
          bPos[idx * 3] = lx + Math.cos(angle) * r;
          bPos[idx * 3 + 1] = ly + Math.sin(angle) * r;
          bPos[idx * 3 + 2] = 0.26 + Math.random() * 0.42;

          const speed = 0.14 + Math.random() * 0.55;
          bVel[idx * 3] = Math.cos(angle) * speed;
          bVel[idx * 3 + 1] = Math.sin(angle) * speed + 0.22;
          bVel[idx * 3 + 2] = 0.08 + Math.random() * 0.34;

          const life = 0.75 + Math.random() * 1.15;
          bLife[idx] = life;
          bMaxLife[idx] = life;
          bSize[idx] = 10 + Math.random() * 20;
          bAlpha[idx] = 1;

          const c = colors[Math.floor(Math.random() * colors.length)];
          bCol[idx * 3] = c[0];
          bCol[idx * 3 + 1] = c[1];
          bCol[idx * 3 + 2] = c[2];
        }
      };

      const pushTrailUv = (uvX: number, uvY: number, strength = 1.0) => {
        for (let i = TRAIL_LEN - 1; i > 0; i--) {
          trailUniforms[i].copy(trailUniforms[i - 1]);
        }
        trailUniforms[0].set(uvX, uvY, strength);
      };

      // Load Palak's photo texture asynchronously
      let disposePortrait: (() => void) | null = null;
      buildPortraitTextures(maxAniso).then((bundle) => {
        if (disposed) {
          bundle.dispose();
          return;
        }
        portraitMat.uniforms.uPortraitTex.value = bundle.portraitTex;
        portraitMat.uniforms.uDepthTex.value = bundle.depthTex;
        disposePortrait = bundle.dispose;
      });

      // Interaction & cinematic camera state
      let zoomFactor = 1.0; // 1.0 = full fit, 0.22 = super close-up into letters
      let targetZoom = 1.0;
      let rotY = 0;
      let rotX = 0;
      let targetRotY = 0;
      let targetRotX = 0;

      const spotTarget = new THREE.Vector2(0.5, 0.56);
      const spotCurrent = new THREE.Vector2(0.5, 0.56);
      let spotPowerTarget = 0;
      let spotPowerCurrent = 0;
      let trailEmitAccum = 0;
      let phraseEmitAccum = 0;
      let lastPhraseClientX = -999;
      let lastPhraseClientY = -999;
      let lastTapTime = 0;
      let interactedOnce = false;

      // Cinematic intro choreography (matches video: close-up letters -> zoom out to portrait -> glowing sweep)
      let filmActive = !prefersReducedMotion;
      let filmTime = 0;
      const FILM_DURATION = 9.2;

      const cancelFilm = () => {
        if (filmActive) filmActive = false;
        if (!interactedOnce) {
          interactedOnce = true;
          callbacksRef.current.onFirstInteract?.();
        }
      };

      // Active pointers for pinch-to-zoom & smooth dragging
      const activePointers = new Map<number, { x: number; y: number }>();
      let prevPinchDist = 0;
      let isPointerDown = false;
      let lastDragX = 0;
      let lastDragY = 0;

      const raycastUv = (clientX: number, clientY: number): THREE.Vector2 | null => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_ndc, camera);
        // Intersect plane aligned with heroGroup's front
        _plane.set(new THREE.Vector3(0, 0, 1).applyQuaternion(heroGroup.quaternion), 0);
        if (_raycaster.ray.intersectPlane(_plane, _hitPoint)) {
          _invMat.copy(heroGroup.matrixWorld).invert();
          _localHit.copy(_hitPoint).applyMatrix4(_invMat);
          const u = THREE.MathUtils.clamp(_localHit.x / portraitW + 0.5, 0, 1);
          const v = THREE.MathUtils.clamp(_localHit.y / portraitH + 0.5, 0, 1);
          return new THREE.Vector2(u, v);
        }
        return null;
      };

      const applySpotAtClient = (
        clientX: number,
        clientY: number,
        isDown: boolean,
        allowSpawn: boolean,
        forcePin = false
      ) => {
        const uv = raycastUv(clientX, clientY);
        if (!uv) return;
        spotTarget.copy(uv);
        spotPowerTarget = 1.0;

        // Subtle dreamy parallax tilt toward finger in bloom/pin mode
        if (modeRef.current !== 'orbit') {
          targetRotY = THREE.MathUtils.clamp((uv.x - 0.5) * 0.24, -0.18, 0.18);
          targetRotX = THREE.MathUtils.clamp(-(uv.y - 0.5) * 0.16, -0.14, 0.14);
        }

        const nowDist = Math.hypot(clientX - lastPhraseClientX, clientY - lastPhraseClientY);
        if (isDown && (trailEmitAccum > 0.04 || forcePin)) {
          pushTrailUv(uv.x, uv.y, 1.0);
          emitGlitterAtUv(uv.x, uv.y, forcePin ? 28 : 9, forcePin ? 0.30 : 0.16);
          trailEmitAccum = 0;
        }

        const shouldSpawn =
          allowSpawn && (forcePin || (isDown && (nowDist > 86 || phraseEmitAccum > 0.34)));

        if (shouldSpawn) {
          lastPhraseClientX = clientX;
          lastPhraseClientY = clientY;
          phraseEmitAccum = 0;
        }

        callbacksRef.current.onSpotMove?.({
          clientX,
          clientY,
          uvX: uv.x,
          uvY: uv.y,
          isDown,
          spawnPhrase: shouldSpawn,
          forcePin,
        });
      };

      const handlePointerDown = (e: PointerEvent) => {
        cancelFilm();
        canvas.setPointerCapture(e.pointerId);
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          return;
        }

        isPointerDown = true;
        lastDragX = e.clientX;
        lastDragY = e.clientY;

        // Double-tap zoom toggle
        const now = performance.now();
        if (now - lastTapTime < 280) {
          targetZoom = targetZoom < 0.65 ? 1.0 : 0.44;
        }
        lastTapTime = now;

        if (modeRef.current === 'bloom') {
          applySpotAtClient(e.clientX, e.clientY, true, true, false);
          const uv = raycastUv(e.clientX, e.clientY);
          if (uv) emitGlitterAtUv(uv.x, uv.y, 24, 0.28);
        } else if (modeRef.current === 'pin') {
          applySpotAtClient(e.clientX, e.clientY, true, true, true);
        }
      };

      const handlePointerMove = (e: PointerEvent) => {
        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        // Two-finger pinch zoom works in every mode!
        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          if (prevPinchDist > 8) {
            const ratio = prevPinchDist / Math.max(8, dist);
            targetZoom = THREE.MathUtils.clamp(targetZoom * ratio, 0.24, 1.38);
          }
          prevPinchDist = dist;
          return;
        }

        if (modeRef.current === 'orbit' && isPointerDown) {
          const dx = e.clientX - lastDragX;
          const dy = e.clientY - lastDragY;
          lastDragX = e.clientX;
          lastDragY = e.clientY;
          targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.0065, -0.78, 0.78);
          targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.0052, -0.52, 0.52);
          return;
        }

        if (isPointerDown) {
          applySpotAtClient(e.clientX, e.clientY, true, modeRef.current === 'bloom', false);
        } else if (e.pointerType === 'mouse' && modeRef.current === 'bloom') {
          // Gentle hover glow on desktop mouse
          applySpotAtClient(e.clientX, e.clientY, false, false, false);
        }
      };

      const handlePointerUp = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) prevPinchDist = 0;
        if (activePointers.size === 0) {
          isPointerDown = false;
          spotPowerTarget = 0;
          if (modeRef.current !== 'orbit') {
            targetRotY = 0;
            targetRotX = 0;
          }
          callbacksRef.current.onSpotEnd?.();
        }
      };

      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        cancelFilm();
        const delta = e.deltaY * 0.0009;
        targetZoom = THREE.MathUtils.clamp(targetZoom + delta, 0.24, 1.38);
      };

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      };

      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
      canvas.addEventListener('pointerleave', handlePointerUp);
      canvas.addEventListener('wheel', handleWheel, { passive: false });
      canvas.addEventListener('webglcontextlost', handleContextLost, false);

      // Expose imperative controls to React shell
      controlsApiRef.current = {
        replayFilm: () => {
          filmActive = true;
          filmTime = 0;
          targetRotX = 0;
          targetRotY = 0;
          spotPowerTarget = 0.95;
          emitGlitterAtUv(0.5, 0.56, 65, 0.65);
        },
        triggerBurst: () => {
          cancelFilm();
          const spots: Array<[number, number]> = [
            [0.48, 0.60],
            [0.54, 0.48],
            [0.36, 0.52],
            [0.64, 0.58],
            [0.48, 0.30],
            [0.50, 0.72],
          ];
          spots.forEach(([sx, sy]) => {
            pushTrailUv(sx, sy, 1.0);
            emitGlitterAtUv(sx, sy, 58, 0.42);
          });
          spotTarget.set(0.5, 0.55);
          spotPowerTarget = 1.0;
          setTimeout(() => {
            if (!isPointerDown) spotPowerTarget = 0;
          }, 950);
        },
        pulseAtClient: (clientX: number, clientY: number, emitCount = 10) => {
          cancelFilm();
          const uv = raycastUv(clientX, clientY);
          if (!uv) return;
          spotTarget.copy(uv);
          spotPowerTarget = 1.0;
          pushTrailUv(uv.x, uv.y, 1.0);
          emitGlitterAtUv(uv.x, uv.y, emitCount, 0.22);
        },
        resetView: () => {
          targetZoom = 1.0;
          targetRotX = 0;
          targetRotY = 0;
        },
      };

      // Responsive resize handler
      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        fitZ = computeFitZ(w, h);
        renderer.setSize(w, h, false);
      });
      resizeObserver.observe(container);

      // Software WebGL GPU-sync pacing helper
      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 85);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      let lastTime = performance.now();
      let elapsed = 0;
      let filmTrailTimer = 0;

      const tick = () => {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;
        trailEmitAccum += dt;
        phraseEmitAccum += dt;

        // Smooth palette color transitions
        const pal = paletteRef.current;
        const u = portraitMat.uniforms;
        u.uC1.value.lerp(new THREE.Color(...pal.c1), Math.min(1, dt * 4));
        u.uC2.value.lerp(new THREE.Color(...pal.c2), Math.min(1, dt * 4));
        u.uC3.value.lerp(new THREE.Color(...pal.c3), Math.min(1, dt * 4));
        u.uC4.value.lerp(new THREE.Color(...pal.c4), Math.min(1, dt * 4));

        // Decay fading trail
        for (let i = 0; i < TRAIL_LEN; i++) {
          if (trailUniforms[i].z > 0) {
            trailUniforms[i].z = Math.max(0, trailUniforms[i].z - dt * 0.42);
          }
        }

        // Cinematic intro sequence matching the video flow
        let filmGlow = 0;
        if (filmActive) {
          filmTime += dt;
          if (filmTime < 1.9) {
            // Super tight close-up glowing multilingual letters
            targetZoom = 0.25;
            targetRotY = Math.sin(filmTime * 0.65) * 0.06;
            targetRotX = Math.cos(filmTime * 0.5) * 0.04;
            spotTarget.set(0.5 + Math.sin(filmTime * 1.1) * 0.14, 0.55 + Math.cos(filmTime * 0.9) * 0.09);
            spotPowerTarget = 0.95;
            filmGlow = 0.95;
          } else if (filmTime < 4.5) {
            // Smooth dramatic zoom-out unveiling Palak's full 3D portrait
            const t = (filmTime - 1.9) / 2.6;
            const eased = 1 - Math.pow(1 - t, 3);
            targetZoom = THREE.MathUtils.lerp(0.25, 1.0, eased);
            targetRotY = Math.sin(t * Math.PI) * 0.11;
            targetRotX = 0;
            spotPowerTarget = THREE.MathUtils.lerp(0.95, 0.22, eased);
            filmGlow = THREE.MathUtils.lerp(0.95, 0.0, eased);
          } else if (filmTime < FILM_DURATION) {
            // Graceful glowing spotlight visits eyes -> smile -> pendant -> hair -> cheek
            const p = (filmTime - 4.5) / (FILM_DURATION - 4.5);
            const sx = 0.49 + Math.sin(p * Math.PI * 2.4) * 0.20;
            const sy = 0.56 + Math.cos(p * Math.PI * 1.8) * 0.18;
            spotTarget.set(sx, sy);
            spotPowerTarget = 0.92;
            targetZoom = 1.0 - Math.sin(p * Math.PI) * 0.14;
            targetRotY = (sx - 0.5) * 0.22;
            targetRotX = -(sy - 0.5) * 0.12;
            filmTrailTimer += dt;
            if (filmTrailTimer > 0.09) {
              filmTrailTimer = 0;
              pushTrailUv(sx, sy, 0.9);
              emitGlitterAtUv(sx, sy, 6, 0.16);
            }
          } else {
            filmActive = false;
            targetZoom = 1.0;
            targetRotX = 0;
            targetRotY = 0;
            spotPowerTarget = 0;
          }
        }

        // Exponential damping for silky weight & momentum
        zoomFactor = THREE.MathUtils.damp(zoomFactor, targetZoom, 4.2, dt);
        rotY = THREE.MathUtils.damp(rotY, targetRotY, 5.5, dt);
        rotX = THREE.MathUtils.damp(rotX, targetRotX, 5.5, dt);
        spotCurrent.x = THREE.MathUtils.damp(spotCurrent.x, spotTarget.x, 12.0, dt);
        spotCurrent.y = THREE.MathUtils.damp(spotCurrent.y, spotTarget.y, 12.0, dt);
        spotPowerCurrent = THREE.MathUtils.damp(spotPowerCurrent, spotPowerTarget, 6.2, dt);

        heroGroup.rotation.y = rotY;
        heroGroup.rotation.x = rotX;
        camera.position.z = fitZ * zoomFactor;
        camera.lookAt(0, 0, 0);

        // Update shader uniforms
        u.uTime.value = elapsed;
        u.uSpotUv.value.copy(spotCurrent);
        u.uSpotPower.value = spotPowerCurrent;
        u.uFilmGlow.value = THREE.MathUtils.damp(u.uFilmGlow.value, filmGlow, 3.8, dt);

        // Fade in 3D floating hero phrase tunnel when zoomed tightly in (just like video!)
        const zoomTunnelAlpha = THREE.MathUtils.clamp((0.68 - zoomFactor) / 0.34, 0, 1);
        tunnelSprites.forEach(({ sprite, basePos, phase }) => {
          const mat = sprite.material as THREE.SpriteMaterial;
          mat.opacity = zoomTunnelAlpha * (0.55 + 0.35 * Math.sin(elapsed * 1.4 + phase));
          sprite.position.x = basePos.x + Math.sin(elapsed * 0.45 + phase) * 0.08;
          sprite.position.y = basePos.y + Math.cos(elapsed * 0.38 + phase) * 0.07;
        });

        // Update ambient starlight & dynamic burst glitter physics
        ambMat.uniforms.uTime.value = elapsed;
        for (let i = 0; i < BURST_COUNT; i++) {
          if (bLife[i] > 0) {
            bLife[i] -= dt;
            const ratio = Math.max(0, bLife[i] / bMaxLife[i]);
            bPos[i * 3] += bVel[i * 3] * dt;
            bPos[i * 3 + 1] += bVel[i * 3 + 1] * dt;
            bPos[i * 3 + 2] += bVel[i * 3 + 2] * dt;
            bVel[i * 3] *= 0.96;
            bVel[i * 3 + 1] = bVel[i * 3 + 1] * 0.96 + dt * 0.14;
            bVel[i * 3 + 2] *= 0.96;
            bAlpha[i] = ratio * ratio;
          } else {
            bAlpha[i] = 0;
          }
        }
        (burstGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        (burstGeo.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
        (burstGeo.attributes.aColor as THREE.BufferAttribute).needsUpdate = true;
        (burstGeo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      // Pre-warm shaders once on real GPUs
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
        canvas.removeEventListener('pointerleave', handlePointerUp);
        canvas.removeEventListener('wheel', handleWheel);
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        portraitGeo.dispose();
        portraitMat.dispose();
        backGeo.dispose();
        backMat.dispose();
        ambGeo.dispose();
        burstGeo.dispose();
        ambMat.dispose();
        emptyTex.dispose();
        textAtlas.dispose();
        if (disposePortrait) disposePortrait();
        tunnelSprites.forEach(({ sprite }) => sprite.material.dispose());
        renderer.dispose();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
        controlsApiRef.current = null;
      };
    }, []);

    return (
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full overflow-hidden bg-[#07050b]"
        aria-label="Interactive 3D typographic portrait of Palak"
      />
    );
  }
);
