/**
 * TwinnyRobot3D.js — Standalone, zero-neon, studio-lit procedural 3D robot module (Three.js r188).
 *
 * Designed for direct workspace reuse (no React dependency):
 *
 *   import { createTwinnyRobot, PAINT_FINISHES, CAMERA_PRESETS } from './TwinnyRobot3D.js';
 *
 *   const robot = createTwinnyRobot(document.getElementById('stage'), {
 *     paint: 'titanium',        // 'titanium' | 'oxblood' | 'graphite' | 'pearl'
 *     inspect: true,            // enable OrbitControls (drag to rotate 360°, wheel to zoom)
 *     mode: 'qa',               // 'qa' | 'brain' | 'interview' | 'salary' | 'roadmap'
 *     isSpeaking: false,        // animate vocal louver shutters & optics
 *   });
 *
 *   robot.setPaintFinish('oxblood');
 *   robot.setCameraPreset('wires');
 *   robot.setSpeaking(true);
 *   robot.dispose();
 *
 * Aesthetic & Engineering Notes:
 * - Zero neon lights or glow bloom: all lighting comes from physical studio softboxes via PMREMGenerator.
 * - Realistic automotive clearcoat metallic paint with procedural micro-flake roughness & bump maps.
 * - Brushed aluminum/titanium hardware, knurled ear dials, instanced chrome hex-socket bolts.
 * - 3 dynamic telescoping hydraulic neck pistons that extend/compress as the head pitches & yaws.
 * - 12 curved braided & silicone-jacketed cables (TubeGeometry) routed into real brass crimp ferrules.
 * - Dual multi-blade camera-lens optical eyes inside a curved smoked-sapphire glass visor.
 * - Internal rotating brushed-brass escapement gears behind a glass chest inspection window.
 * - Mechanical aluminum vocal louver blades behind the chin guard that articulate while speaking.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const PAINT_FINISHES = {
  titanium: {
    id: 'titanium',
    name: 'Liquid Titanium',
    swatch: '#9FA8AE',
    shellColor: 0xadb5ba,
    shellMetalness: 0.9,
    shellRoughness: 0.24,
    secondaryColor: 0x2f353b,
    trimColor: 0xc29863,
    cablePrimary: 0x222528,
    cableAccentA: 0x7c3b28,
    cableAccentB: 0x9c7244,
    cableAccentC: 0x3f4c58,
  },
  oxblood: {
    id: 'oxblood',
    name: 'Heritage Oxblood',
    swatch: '#6E1E2B',
    shellColor: 0x6e1e2b,
    shellMetalness: 0.68,
    shellRoughness: 0.22,
    secondaryColor: 0x262c32,
    trimColor: 0xc8ad82,
    cablePrimary: 0x1d2226,
    cableAccentA: 0x7c3430,
    cableAccentB: 0xa8865c,
    cableAccentC: 0x45525e,
  },
  graphite: {
    id: 'graphite',
    name: 'Liquid Graphite',
    swatch: '#2E343B',
    shellColor: 0x2c323a,
    shellMetalness: 0.92,
    shellRoughness: 0.2,
    secondaryColor: 0x454c54,
    trimColor: 0xb98a5b,
    cablePrimary: 0x181a1d,
    cableAccentA: 0x7a422d,
    cableAccentB: 0x8f6b47,
    cableAccentC: 0x525a64,
  },
  pearl: {
    id: 'pearl',
    name: 'Pearl Alabaster',
    swatch: '#E5DFD3',
    shellColor: 0xe6dfd3,
    shellMetalness: 0.32,
    shellRoughness: 0.26,
    secondaryColor: 0x32393e,
    trimColor: 0xb28751,
    cablePrimary: 0x24282b,
    cableAccentA: 0x843e2c,
    cableAccentB: 0x9f7443,
    cableAccentC: 0x47555f,
  },
};

export const CAMERA_PRESETS = {
  hero: { id: 'hero', label: 'Hero', pos: [1.75, 0.42, 6.55], target: [0, -0.14, 0] },
  optics: { id: 'optics', label: 'Optics', pos: [0.38, 0.72, 2.75], target: [0, 0.62, 0.42] },
  wires: { id: 'wires', label: 'Neck Wires', pos: [2.05, -0.05, 2.45], target: [0, -0.06, 0.05] },
  chest: { id: 'chest', label: 'Chest Gears', pos: [-0.42, -0.68, 2.45], target: [0, -0.72, 0.45] },
  back: { id: 'back', label: 'Rear Harness', pos: [-1.75, 0.35, -4.95], target: [0, -0.12, 0] },
};

/* ---------- Procedural PBR Canvas Texture Generators (zero external assets) ---------- */

function createMetallicFlakeMaps(trackTex) {
  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');
  rctx.fillStyle = '#3c3c3c';
  rctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Fine deterministic automotive metallic flake grain
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 6500; i += 1) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const v = 42 + Math.floor(rand() * 44);
    rctx.fillStyle = `rgb(${v},${v},${v})`;
    rctx.fillRect(x, y, 2, 2);
    const bv = 104 + Math.floor(rand() * 48);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 1, 1);
  }

  const roughMap = trackTex(new THREE.CanvasTexture(roughCanvas));
  roughMap.wrapS = THREE.RepeatWrapping;
  roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(3, 3);

  const bumpMap = trackTex(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  return { roughMap, bumpMap };
}

function createBrushedMetalMap(trackTex, repeatX = 2, repeatY = 2) {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, w, h);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < h; y += 1) {
    const shade = 108 + Math.floor(rand() * 42);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, w, 1);
    if (rand() > 0.65) {
      const streak = 90 + Math.floor(rand() * 76);
      ctx.fillStyle = `rgb(${streak},${streak},${streak})`;
      ctx.fillRect(Math.floor(rand() * w), y, 40 + Math.floor(rand() * 90), 1);
    }
  }
  const tex = trackTex(new THREE.CanvasTexture(canvas));
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createBraidedCableMaps(trackTex) {
  const s = 128;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = s;
  colorCanvas.height = s;
  const cctx = colorCanvas.getContext('2d');
  cctx.fillStyle = '#202326';
  cctx.fillRect(0, 0, s, s);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = s;
  bumpCanvas.height = s;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, s, s);

  // Diagonal woven nylon/carbon sleeve pattern
  const step = 16;
  for (let y = -s; y < s * 2; y += step) {
    for (let x = -s; x < s * 2; x += step) {
      cctx.strokeStyle = '#393e44';
      cctx.lineWidth = 4;
      cctx.beginPath();
      cctx.moveTo(x, y);
      cctx.lineTo(x + step, y + step);
      cctx.stroke();

      bctx.strokeStyle = '#d8d8d8';
      bctx.lineWidth = 4.5;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + step, y + step);
      bctx.stroke();

      cctx.strokeStyle = '#2a2e33';
      cctx.lineWidth = 3.5;
      cctx.beginPath();
      cctx.moveTo(x + step, y);
      cctx.lineTo(x, y + step);
      cctx.stroke();

      bctx.strokeStyle = '#a8a8a8';
      bctx.lineWidth = 3.5;
      bctx.beginPath();
      bctx.moveTo(x + step, y);
      bctx.lineTo(x, y + step);
      bctx.stroke();
    }
  }

  const colorMap = trackTex(new THREE.CanvasTexture(colorCanvas));
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(8, 2);

  const bumpMap = trackTex(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 2);
  return { colorMap, bumpMap };
}

function createCorrugatedBumpMap(trackTex) {
  const w = 64;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  for (let x = 0; x < w; x += 1) {
    const wave = Math.sin((x / w) * Math.PI * 16) * 0.5 + 0.5;
    const v = Math.floor(60 + wave * 185);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1, h);
  }
  const tex = trackTex(new THREE.CanvasTexture(canvas));
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

function createDialFaceTexture(trackTex) {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#171b1e';
  ctx.fillRect(0, 0, s, s);

  const cx = s / 2;
  const cy = s / 2;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 240);
  grad.addColorStop(0, '#242a2f');
  grad.addColorStop(1, '#111417');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 245, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(194,152,99,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 215, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i += 1) {
    const ang = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    const r0 = major ? 186 : 198;
    const r1 = 212;
    ctx.strokeStyle = major ? '#e3c79c' : 'rgba(220,224,226,0.42)';
    ctx.lineWidth = major ? 3.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  ctx.fillStyle = '#d3c2a6';
  ctx.font = '600 22px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TWINNY · MK-IV', cx, cy + 128);
  ctx.fillStyle = 'rgba(220,225,228,0.55)';
  ctx.font = '500 14px ui-monospace, monospace';
  ctx.fillText('CHRONO CORE · UNIT 01', cx, cy - 112);

  const tex = trackTex(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(trackTex) {
  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 12, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = trackTex(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Custom Realistic Studio Softbox Environment (Zero Neon!) ---------- */

function buildStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x16191c);

  const panelDisposables = [];
  const addPanel = (color, intensity, pos, rot, size) => {
    const geo = new THREE.PlaneGeometry(size[0], size[1]);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(m);
    panelDisposables.push(geo, mat);
  };

  // Large overhead photographic softbox (gives smooth horizontal sheen across helmet & visor)
  addPanel(0xfaf6ef, 3.8, [0, 7.5, 1.5], [Math.PI / 2, 0, 0], [16, 8]);
  // Front-left warm key strip light (creates signature liquid-metal automotive reflection band)
  addPanel(0xfff4e4, 4.4, [-7.2, 2.2, 6.2], [0, Math.PI / 4, 0], [4.5, 11]);
  // Front-right crisp cool-daylight fill softbox (separates titanium contours)
  addPanel(0xdce6ee, 2.9, [8.0, 1.4, 5.2], [0, -Math.PI / 3.2, 0], [5.5, 10]);
  // Side narrow razor rim cards (highlight ear hubs, chrome neck pistons & braided cables)
  addPanel(0xffe6cc, 3.6, [-9.0, 0.8, -3.5], [0, Math.PI / 2.2, 0], [2.4, 12]);
  addPanel(0xe5edf2, 3.2, [9.0, 1.0, -4.0], [0, -Math.PI / 2.2, 0], [2.8, 12]);
  // Back overhead rim bar
  addPanel(0xfff0dd, 3.0, [0, 5.2, -8.5], [0.35, 0, 0], [14, 2.8]);
  // Subtle dark-warm studio bounce floor
  addPanel(0x46423d, 0.9, [0, -6.5, 0], [-Math.PI / 2, 0, 0], [22, 22]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(envScene, 0.035);
  panelDisposables.forEach((d) => d.dispose());
  pmrem.dispose();
  return envRT;
}

/* ---------- Gear Geometry Helper (for real rotating chest escapement) ---------- */

function createGearGeometry(outerR, innerR, teeth, thickness) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.72;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR * 0.38, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/* ---------- Main Factory Function ---------- */

export function createTwinnyRobot(container, initialOptions = {}) {
  const opts = {
    paint: initialOptions.paint || 'titanium',
    inspect: Boolean(initialOptions.inspect),
    mode: initialOptions.mode || 'qa',
    isSpeaking: Boolean(initialOptions.isSpeaking),
    reducedMotion:
      initialOptions.reducedMotion ??
      (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  };

  const width = Math.max(240, container.clientWidth || 360);
  const height = Math.max(240, container.clientHeight || 440);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const disposables = [];
  const trackGeo = (g) => { disposables.push(g); return g; };
  const trackMat = (m) => { disposables.push(m); return m; };
  const trackTex = (t) => { disposables.push(t); return t; };

  const scene = new THREE.Scene();
  const envRT = buildStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.25;

  const camera = new THREE.PerspectiveCamera(33, width / height, 0.1, 45);
  camera.position.set(...CAMERA_PRESETS.hero.pos);

  // Subtle physical studio key/rim/fill lighting (zero neon saturation)
  const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.2);
  keyLight.position.set(-4.5, 5.2, 5.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 2.8;
  keyLight.shadow.camera.bottom = -2.8;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd9e4ec, 0.9);
  fillLight.position.set(5.2, 2.2, 3.8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffead2, 1.55);
  rimLight.position.set(0.4, 3.2, -5.0);
  scene.add(rimLight);

  const bounceLight = new THREE.HemisphereLight(0xf3eee6, 0x26292c, 0.42);
  scene.add(bounceLight);

  // Optional 360° OrbitControls (active on Inspector / Twinny Command Center)
  let controls = null;
  if (opts.inspect) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 1.65;
    controls.maxDistance = 9.2;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.update();
  } else {
    camera.lookAt(...CAMERA_PRESETS.hero.target);
  }

  // Procedural maps
  const flakeMaps = createMetallicFlakeMaps(trackTex);
  const brushedMap = createBrushedMetalMap(trackTex, 3, 2);
  const braidMaps = createBraidedCableMaps(trackTex);
  const corrugatedMap = createCorrugatedBumpMap(trackTex);
  const dialMap = createDialFaceTexture(trackTex);
  const shadowMap = createContactShadowTexture(trackTex);

  const finish = PAINT_FINISHES[opts.paint] || PAINT_FINISHES.titanium;

  // Materials — real automotive clearcoat, brushed titanium, mirror chrome, brass, rubber & braided wires
  const paintMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: finish.shellColor,
    metalness: finish.shellMetalness,
    roughness: finish.shellRoughness,
    roughnessMap: flakeMaps.roughMap,
    bumpMap: flakeMaps.bumpMap,
    bumpScale: 0.0045,
    clearcoat: 1.0,
    clearcoatRoughness: 0.055,
    envMapIntensity: 1.3,
  }));

  const secondaryMetalMat = trackMat(new THREE.MeshStandardMaterial({
    color: finish.secondaryColor,
    metalness: 0.84,
    roughness: 0.36,
    bumpMap: brushedMap,
    bumpScale: 0.006,
  }));

  const brushedAlumMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xc2c8cc,
    metalness: 0.94,
    roughness: 0.26,
    bumpMap: brushedMap,
    bumpScale: 0.007,
  }));

  const chromeMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: 0xe8ecf0,
    metalness: 1.0,
    roughness: 0.07,
    clearcoat: 0.6,
    clearcoatRoughness: 0.04,
  }));

  const brassMat = trackMat(new THREE.MeshStandardMaterial({
    color: finish.trimColor,
    metalness: 0.94,
    roughness: 0.24,
    bumpMap: brushedMap,
    bumpScale: 0.004,
  }));

  const copperMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xb87042,
    metalness: 0.95,
    roughness: 0.28,
    bumpMap: brushedMap,
    bumpScale: 0.004,
  }));

  const darkRubberMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1a1d20,
    metalness: 0.06,
    roughness: 0.78,
  }));

  const braidedMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: braidMaps.colorMap,
    bumpMap: braidMaps.bumpMap,
    bumpScale: 0.022,
    metalness: 0.28,
    roughness: 0.56,
  }));

  const corrugatedMat = trackMat(new THREE.MeshStandardMaterial({
    color: finish.cablePrimary,
    bumpMap: corrugatedMap,
    bumpScale: 0.032,
    metalness: 0.14,
    roughness: 0.62,
  }));

  const cableRedMat = trackMat(new THREE.MeshStandardMaterial({
    color: finish.cableAccentA,
    metalness: 0.1,
    roughness: 0.42,
  }));

  const cableCopperMat = trackMat(new THREE.MeshStandardMaterial({
    color: finish.cableAccentB,
    metalness: 0.78,
    roughness: 0.34,
    bumpMap: braidMaps.bumpMap,
    bumpScale: 0.015,
  }));

  const cableSlateMat = trackMat(new THREE.MeshStandardMaterial({
    color: finish.cableAccentC,
    metalness: 0.22,
    roughness: 0.48,
  }));

  const visorGlassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: 0x0b0e11,
    metalness: 0.05,
    roughness: 0.04,
    transmission: 0.72,
    thickness: 0.18,
    ior: 1.56,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.55,
  }));

  const lensGlassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: 0x111920,
    metalness: 0.0,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 0.45, // subtle real camera lens AR coating (NOT neon!)
    iridescenceIOR: 1.38,
    envMapIntensity: 1.6,
  }));

  // Very subtle practical tungsten filament glint inside camera lenses (zero neon glow!)
  const pilotLampMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf6e6c8,
    emissive: 0xdcb478,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.1,
  }));

  const dialFaceMat = trackMat(new THREE.MeshStandardMaterial({
    map: dialMap,
    metalness: 0.35,
    roughness: 0.55,
  }));

  /* ---------- Fastener Helper (Instanced Chrome Hex Bolts) ---------- */
  const boltMatrices = [];
  const boltDummy = new THREE.Object3D();
  const pushBolt = (parentPos, localPos, normalVec, scale = 1) => {
    boltDummy.position.set(
      parentPos[0] + localPos[0],
      parentPos[1] + localPos[1],
      parentPos[2] + localPos[2]
    );
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(...normalVec).normalize());
    boltDummy.quaternion.copy(q);
    boltDummy.scale.setScalar(scale);
    boltDummy.updateMatrix();
    boltMatrices.push(boltDummy.matrix.clone());
  };

  /* ---------- Root Robot Assembly ---------- */
  const root = new THREE.Group();
  scene.add(root);

  // Soft studio contact shadow underneath pedestal
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.4, 3.4)),
    trackMat(new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }))
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.69;
  root.add(shadowPlane);

  /* ---------- 1. Heavy Machined Turntable Pedestal ---------- */
  const pedestal = new THREE.Group();
  pedestal.position.y = -1.52;
  root.add(pedestal);

  const pedProfile = [
    new THREE.Vector2(0.0, -0.17),
    new THREE.Vector2(0.84, -0.17),
    new THREE.Vector2(0.86, -0.13),
    new THREE.Vector2(0.79, -0.02),
    new THREE.Vector2(0.76, 0.04),
    new THREE.Vector2(0.60, 0.08),
    new THREE.Vector2(0.55, 0.16),
    new THREE.Vector2(0.0, 0.16),
  ];
  const pedBase = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(pedProfile, 48)), secondaryMetalMat);
  pedBase.castShadow = true;
  pedBase.receiveShadow = true;
  pedestal.add(pedBase);

  const pedBrassRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.77, 0.017, 14, 64)), brassMat);
  pedBrassRing.rotation.x = Math.PI / 2;
  pedBrassRing.position.y = 0.04;
  pedestal.add(pedBrassRing);

  const pedChromeLip = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.555, 0.012, 12, 48)), chromeMat);
  pedChromeLip.rotation.x = Math.PI / 2;
  pedChromeLip.position.y = 0.155;
  pedestal.add(pedChromeLip);

  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    pushBolt([0, -1.52, 0], [Math.cos(a) * 0.67, 0.072, Math.sin(a) * 0.67], [0, 1, 0], 1.15);
  }

  /* ---------- 2. Upper Torso Chassis, Split Clearcoat Armor & Chest Chrono Gears ---------- */
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = -0.80;
  root.add(torsoGroup);

  // Dark machined inner spine block
  const innerCore = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.36, 1.02, 32)), secondaryMetalMat);
  innerCore.scale.set(1.36, 1, 0.84);
  innerCore.castShadow = true;
  innerCore.receiveShadow = true;
  torsoGroup.add(innerCore);

  // Central waist coupling mount to pedestal
  const waistColumn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 0.32, 32)), brushedAlumMat);
  waistColumn.position.y = -0.58;
  torsoGroup.add(waistColumn);
  const waistClamp = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.30, 0.025, 14, 40)), chromeMat);
  waistClamp.rotation.x = Math.PI / 2;
  waistClamp.position.y = -0.49;
  torsoGroup.add(waistClamp);

  // Sculpted tapered metallic torso armor shell (LatheGeometry — sleek, continuous, zero protruding hemispheres)
  const torsoArmorProfile = [
    new THREE.Vector2(0.0, -0.50),
    new THREE.Vector2(0.36, -0.50),
    new THREE.Vector2(0.45, -0.34),
    new THREE.Vector2(0.56, -0.08),
    new THREE.Vector2(0.64, 0.18),
    new THREE.Vector2(0.62, 0.34),
    new THREE.Vector2(0.52, 0.44),
    new THREE.Vector2(0.34, 0.46),
  ];
  const outerArmor = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(torsoArmorProfile, 48)), paintMat);
  outerArmor.scale.set(1.22, 1.0, 0.80);
  outerArmor.castShadow = true;
  outerArmor.receiveShadow = true;
  torsoGroup.add(outerArmor);

  // Subtle dark recessed chest frame ring behind the front chrono port
  const chestInsetPad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.36, 0.08, 40)), secondaryMetalMat);
  chestInsetPad.rotation.x = Math.PI / 2;
  chestInsetPad.position.set(0, 0.08, 0.48);
  torsoGroup.add(chestInsetPad);

  // Slim angled side pectoral armor trims flanking the open center chrono window
  [-1, 1].forEach((side) => {
    const flankPlate = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.11, 0.34, 8, 16)), secondaryMetalMat);
    flankPlate.position.set(side * 0.46, 0.10, 0.34);
    flankPlate.rotation.z = side * -0.26;
    flankPlate.rotation.y = side * 0.48;
    flankPlate.scale.set(1.0, 1.0, 0.55);
    torsoGroup.add(flankPlate);

    // Side beveled scapula rear plates
    const rearPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.40, 0.50, 0.24)), paintMat);
    rearPlate.position.set(side * 0.34, 0.14, -0.36);
    rearPlate.rotation.y = side * 0.26;
    rearPlate.rotation.x = -0.10;
    rearPlate.castShadow = true;
    torsoGroup.add(rearPlate);

    // Brass manifold block on clavicle where neck braided wires terminate
    const manifold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.10, 0.22)), brushedAlumMat);
    manifold.position.set(side * 0.44, 0.44, 0.06);
    manifold.rotation.z = side * -0.18;
    torsoGroup.add(manifold);

    // Exposed vertical aluminum heatsink fins neatly tucked along outer flanks
    for (let f = 0; f < 4; f += 1) {
      const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.28, 0.20)), brushedAlumMat);
      fin.position.set(side * (0.64 + f * 0.028), -0.14, -0.02);
      torsoGroup.add(fin);
    }

    // Chest armor hex bolts positioned cleanly around center chrono port
    pushBolt([0, -0.80, 0], [side * 0.43, 0.28, 0.40], [side * 0.55, 0.2, 0.82], 0.95);
    pushBolt([0, -0.80, 0], [side * 0.39, -0.14, 0.42], [side * 0.5, -0.1, 0.85], 0.95);
  });

  // Curved clavicle bridge trim
  const clavicleArc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.56, 0.042, 16, 48, Math.PI)), brushedAlumMat);
  clavicleArc.rotation.x = Math.PI / 2 + 0.14;
  clavicleArc.rotation.z = Math.PI;
  clavicleArc.position.set(0, 0.44, 0.06);
  torsoGroup.add(clavicleArc);

  // Rear battery pack / cooling drum for 360° visual richness
  const backPack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.64, 24)), brushedAlumMat);
  backPack.position.set(0, 0.1, -0.52);
  backPack.castShadow = true;
  torsoGroup.add(backPack);
  const backPackTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.25, 0.018, 12, 32)), brassMat);
  backPackTrim.rotation.x = Math.PI / 2;
  backPackTrim.position.set(0, 0.28, -0.52);
  torsoGroup.add(backPackTrim);
  const backPackTrim2 = backPackTrim.clone();
  backPackTrim2.position.y = -0.08;
  torsoGroup.add(backPackTrim2);

  // Chest Chrono Inspection Window — completely unobstructed right on front centerline!
  const portGroup = new THREE.Group();
  portGroup.position.set(0, 0.08, 0.53);
  torsoGroup.add(portGroup);

  const portBezel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.30, 0.09, 40)), brushedAlumMat);
  portBezel.rotation.x = Math.PI / 2;
  portGroup.add(portBezel);

  const portBrassLip = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.245, 0.018, 14, 48)), brassMat);
  portBrassLip.position.z = 0.044;
  portGroup.add(portBrassLip);

  const dialBack = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.232, 48)), dialFaceMat);
  dialBack.position.z = 0.016;
  portGroup.add(dialBack);

  // Rotating brass main escapement gear + secondary steel pinion gear
  const mainGear = new THREE.Mesh(trackGeo(createGearGeometry(0.145, 0.115, 16, 0.018)), brassMat);
  mainGear.position.set(-0.04, -0.02, 0.032);
  portGroup.add(mainGear);

  const pinionGear = new THREE.Mesh(trackGeo(createGearGeometry(0.082, 0.062, 10, 0.02)), chromeMat);
  pinionGear.position.set(0.105, 0.075, 0.035);
  portGroup.add(pinionGear);

  // Subtle bridge bar & central jewel cap
  const gearCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.028, 20)), copperMat);
  gearCap.rotation.x = Math.PI / 2;
  gearCap.position.set(-0.04, -0.02, 0.044);
  portGroup.add(gearCap);

  // Curved glass cover over the chrono window
  const portGlass = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.238, 48)), trackMat(new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.0,
    roughness: 0.04,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  })));
  portGlass.position.z = 0.056;
  portGroup.add(portGlass);

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    pushBolt([0, -0.80, 0.53], [Math.cos(a) * 0.268, 0.08 + Math.sin(a) * 0.268, 0.042], [0, 0, 1], 0.65);
  }

  /* ---------- 3. Articulated Shoulder Ball-Joints, Closed Clearcoat Pauldrons & Flex Conduits ---------- */
  const shoulders = [];
  [-1, 1].forEach((side) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(side * 0.86, 0.22, 0);

    // Solid titanium collar axle linking torso tightly to shoulder ball joint
    const armBridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.16, 0.44, 24)), secondaryMetalMat);
    armBridge.rotation.z = Math.PI / 2;
    armBridge.position.set(side * -0.22, 0, 0);
    sGroup.add(armBridge);

    // Polished chrome ball joint
    const ball = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.21, 32, 24)), chromeMat);
    sGroup.add(ball);

    // Machined brass retaining flange around ball joint
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.215, 0.025, 14, 36)), brassMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = side * -0.08;
    sGroup.add(ring);

    // Solid closed sculpted metallic clearcoat pauldron armor hugging the shoulder joint
    const pauldronOuter = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.23, 0.26, 12, 28)), paintMat);
    pauldronOuter.rotation.z = side * -0.34;
    pauldronOuter.scale.set(0.86, 1.0, 1.08);
    pauldronOuter.position.set(side * 0.12, 0.01, 0);
    pauldronOuter.castShadow = true;
    pauldronOuter.receiveShadow = true;
    sGroup.add(pauldronOuter);

    // Brushed aluminum inset band & dark chamfered lower cuff on shoulder
    const trimBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.20, 0.018, 12, 32)), brushedAlumMat);
    trimBand.rotation.x = Math.PI / 2;
    trimBand.rotation.y = side * -0.34;
    trimBand.position.set(side * 0.15, -0.08, 0);
    sGroup.add(trimBand);

    const trim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.145, 0.165, 0.26, 28)), brushedAlumMat);
    trim.rotation.z = side * -0.18;
    trim.position.set(side * 0.20, -0.24, 0);
    sGroup.add(trim);

    const rubberBoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.135, 0.12, 0.18, 22)), corrugatedMat);
    rubberBoot.position.set(side * 0.22, -0.42, 0);
    sGroup.add(rubberBoot);

    // Brass collar cap below rubber boot
    const elbowCap = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.125, 0.016, 10, 28)), brassMat);
    elbowCap.rotation.x = Math.PI / 2;
    elbowCap.position.set(side * 0.22, -0.50, 0);
    sGroup.add(elbowCap);

    // External curved braided flex hose looping tightly from torso socket to shoulder hub
    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * -0.28, -0.26, 0.20),
      new THREE.Vector3(side * -0.12, -0.42, 0.26),
      new THREE.Vector3(side * 0.08, -0.34, 0.19),
      new THREE.Vector3(side * 0.14, -0.18, 0.10),
    ]);
    const loopCable = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(loopCurve, 24, 0.030, 12, false)), braidedMat);
    sGroup.add(loopCable);

    // Secondary copper sensor lead beneath rear shoulder
    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * -0.28, -0.16, -0.20),
      new THREE.Vector3(side * -0.12, -0.30, -0.25),
      new THREE.Vector3(side * 0.08, -0.22, -0.18),
    ]);
    const leadCable = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(leadCurve, 20, 0.014, 10, false)), cableCopperMat);
    sGroup.add(leadCable);

    [loopCurve.getPoint(0), loopCurve.getPoint(1)].forEach((pt) => {
      const ferrule = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.052, 16)), brassMat);
      ferrule.position.copy(pt);
      sGroup.add(ferrule);
    });

    torsoGroup.add(sGroup);
    shoulders.push({ group: sGroup, baseY: 0.22, side });
  });

  /* ---------- 4. Articulated Neck Spine & 3 Dynamic Hydraulic Chrome Pistons ---------- */
  const neckCollar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.44, 0.12, 36)), secondaryMetalMat);
  neckCollar.position.y = -0.22;
  root.add(neckCollar);

  const neckSpine = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.19, 0.56, 24)), brushedAlumMat);
  neckSpine.position.y = 0.02;
  root.add(neckSpine);

  // Stacked dark machined vertebra discs along central spine
  for (let i = 0; i < 4; i += 1) {
    const disc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.185, 0.022, 10, 32)), darkRubberMat);
    disc.rotation.x = Math.PI / 2;
    disc.position.y = -0.12 + i * 0.10;
    root.add(disc);
  }

  /* ---------- 5. Articulated Head, Split Metallic Helmet, Visor, Camera Optics & Vocal Louvers ---------- */
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0);
  root.add(headGroup);

  // Inner dark metallic chassis skull
  const innerSkull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.76, 36, 28)), secondaryMetalMat);
  innerSkull.scale.set(1.03, 0.92, 0.96);
  headGroup.add(innerSkull);

  // Glossy metallic clearcoat cranial helmet (upper shell + split seam + crown ridge)
  const craniumShell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.82, 48, 36)), paintMat);
  craniumShell.scale.set(1.05, 0.94, 0.99);
  craniumShell.castShadow = true;
  craniumShell.receiveShadow = true;
  headGroup.add(craniumShell);

  // Center brushed aluminum sensor crest running over crown
  const crownCrest = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.825, 0.036, 14, 48, Math.PI * 0.72)), brushedAlumMat);
  crownCrest.rotation.y = Math.PI / 2;
  crownCrest.rotation.z = Math.PI * 0.14;
  crownCrest.scale.set(0.98, 0.93, 1.0);
  headGroup.add(crownCrest);

  // Subtle dark machined panel seam groove around helmet crown
  const seamGroove = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.84, 0.009, 8, 64)), darkRubberMat);
  seamGroove.rotation.x = Math.PI / 2 - 0.14;
  seamGroove.position.set(0, 0.14, -0.02);
  seamGroove.scale.set(1.04, 0.97, 1);
  headGroup.add(seamGroove);

  // Curved sculpted jaw / chin guard seamlessly blending into rounded helmet contour
  const jawGuard = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.20, 0.48, 12, 24)), paintMat);
  jawGuard.rotation.z = Math.PI / 2;
  jawGuard.rotation.x = 0.22;
  jawGuard.scale.set(0.86, 1.0, 0.92);
  jawGuard.position.set(0, -0.50, 0.48);
  jawGuard.castShadow = true;
  headGroup.add(jawGuard);

  // Recessed machined speaker aperture bezel holding 6 physical aluminum louver blades
  const mouthFrame = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.09, 0.36, 8, 18)), secondaryMetalMat);
  mouthFrame.rotation.z = Math.PI / 2;
  mouthFrame.rotation.x = 0.22;
  mouthFrame.scale.set(0.9, 1.0, 0.45);
  mouthFrame.position.set(0, -0.495, 0.65);
  headGroup.add(mouthFrame);

  const vocalLouvers = [];
  for (let i = 0; i < 6; i += 1) {
    const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.016, 0.04)), brushedAlumMat);
    blade.position.set(0, -0.545 + i * 0.020, 0.678 + i * 0.004);
    blade.rotation.x = 0.22;
    headGroup.add(blade);
    vocalLouvers.push(blade);
  }

  // Side machined rotary ear hubs with knurled rings, copper coil & miniature sensor masts
  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.87, 0.01, -0.02);

    const earBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.31, 0.16, 36)), brushedAlumMat);
    earBase.rotation.z = Math.PI / 2;
    earGroup.add(earBase);

    const earCopperCoil = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.225, 0.026, 14, 36)), copperMat);
    earCopperCoil.rotation.y = Math.PI / 2;
    earCopperCoil.position.x = side * 0.04;
    earGroup.add(earCopperCoil);

    const earCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 32)), secondaryMetalMat);
    earCap.rotation.z = Math.PI / 2;
    earCap.position.x = side * 0.09;
    earGroup.add(earCap);

    const earBrassDot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20)), brassMat);
    earBrassDot.rotation.z = Math.PI / 2;
    earBrassDot.position.x = side * 0.145;
    earGroup.add(earBrassDot);

    // Knurled micro-notches around ear dial
    for (let k = 0; k < 12; k += 1) {
      const ka = (k / 12) * Math.PI * 2;
      const notch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.02, 0.024)), darkRubberMat);
      notch.position.set(side * 0.01, Math.cos(ka) * 0.285, Math.sin(ka) * 0.285);
      notch.rotation.x = ka;
      earGroup.add(notch);
    }

    // Short precision brass-tipped telemetry whip antenna (subtle & realistic)
    const antStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.022, 0.44, 12)), chromeMat);
    antStem.position.set(side * 0.02, 0.36, -0.14);
    antStem.rotation.z = side * -0.12;
    earGroup.add(antStem);
    const antTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 16, 12)), brassMat);
    antTip.position.set(side * 0.045, 0.58, -0.14);
    earGroup.add(antTip);

    // Rear lower skull cable anchor ferrule
    const skullSocket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.08, 16)), brassMat);
    skullSocket.position.set(side * -0.28, -0.44, -0.22);
    skullSocket.rotation.x = 0.4;
    earGroup.add(skullSocket);

    headGroup.add(earGroup);
  });

  // Recessed Faceplate Housing behind Curved Smoked-Sapphire Visor
  const faceHousing = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.71, 36, 28)), darkRubberMat);
  faceHousing.scale.set(1.02, 0.68, 0.46);
  faceHousing.position.set(0, -0.02, 0.46);
  headGroup.add(faceHousing);

  // Outer machined aluminum bezel frame around visor opening
  const visorBezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.64, 0.036, 16, 56)), brushedAlumMat);
  visorBezel.scale.set(1.12, 0.72, 0.7);
  visorBezel.position.set(0, -0.01, 0.58);
  headGroup.add(visorBezel);

  // Dual Real Machined Camera-Lens Optical Eyes (cursor tracking + aperture iris blink!)
  const eyeAssemblies = [];
  [-1, 1].forEach((side) => {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.255, 0.03, 0.71);

    // Dark anodized lens barrel
    const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.155, 0.17, 0.16, 32)), secondaryMetalMat);
    barrel.rotation.x = Math.PI / 2;
    eyePivot.add(barrel);

    // Stepped brass aperture bezel
    const apertureRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.135, 0.014, 12, 32)), brassMat);
    apertureRing.position.z = 0.072;
    eyePivot.add(apertureRing);

    // Inner chrome focus ring
    const focusRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.095, 0.011, 12, 32)), chromeMat);
    focusRing.position.z = 0.078;
    eyePivot.add(focusRing);

    // Curved reflective camera lens element (AR iridescence sheen — zero neon!)
    const lens = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.092, 24, 18)), lensGlassMat);
    lens.scale.set(1, 1, 0.42);
    lens.position.z = 0.064;
    eyePivot.add(lens);

    // Subtle tiny tungsten optical pilot ring (very restrained warmth)
    const pilot = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.042, 0.006, 8, 24)), pilotLampMat);
    pilot.position.z = 0.088;
    eyePivot.add(pilot);

    // Articulated upper & lower metallic shutter eyelids (smooth physical blink!)
    const topLid = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)), secondaryMetalMat);
    topLid.position.z = 0.02;
    topLid.rotation.x = -Math.PI * 0.46; // open
    eyePivot.add(topLid);

    headGroup.add(eyePivot);
    eyeAssemblies.push({ group: eyePivot, topLid, focusRing });
  });

  // Curved smoked-sapphire glass visor over optical assembly
  const visorGlass = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.695, 42, 32)), visorGlassMat);
  visorGlass.scale.set(1.04, 0.67, 0.44);
  visorGlass.position.set(0, -0.01, 0.585);
  headGroup.add(visorGlass);

  // Micro nose bridge sensor lens between eyes
  const bridgeCam = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.06, 18)), chromeMat);
  bridgeCam.rotation.x = Math.PI / 2;
  bridgeCam.position.set(0, 0.03, 0.785);
  headGroup.add(bridgeCam);

  /* ---------- 6. Dynamic Hydraulic Neck Pistons (Track head motion live!) ---------- */
  const pistonConfigs = [
    { baseLocal: new THREE.Vector3(-0.27, -0.24, 0.14), topLocal: new THREE.Vector3(-0.34, -0.34, 0.16) },
    { baseLocal: new THREE.Vector3(0.27, -0.24, 0.14), topLocal: new THREE.Vector3(0.34, -0.34, 0.16) },
    { baseLocal: new THREE.Vector3(0, -0.25, -0.28), topLocal: new THREE.Vector3(0, -0.38, -0.36) },
  ];

  const pistons = pistonConfigs.map((cfg) => {
    const outerSleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.048, 0.34, 18)), secondaryMetalMat);
    const chromeRod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 16)), chromeMat);
    const brassCollar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.056, 0.038, 18)), brassMat);
    const baseMount = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 14, 12)), brassMat);
    const topMount = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 14, 12)), brassMat);
    root.add(outerSleeve, chromeRod, brassCollar, baseMount, topMount);
    return { cfg, outerSleeve, chromeRod, brassCollar, baseMount, topMount };
  });

  const vBase = new THREE.Vector3();
  const vTop = new THREE.Vector3();
  const vDir = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);

  const updatePistons = () => {
    headGroup.updateMatrixWorld(true);
    pistons.forEach((p) => {
      vBase.copy(p.cfg.baseLocal);
      vBase.y += torsoGroup.position.y + 0.80;
      vTop.copy(p.cfg.topLocal).applyMatrix4(headGroup.matrixWorld);
      vDir.subVectors(vTop, vBase);
      const len = vDir.length();
      if (len < 0.001) return;
      const dirNorm = vDir.clone().divideScalar(len);
      const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dirNorm);

      p.baseMount.position.copy(vBase);
      p.topMount.position.copy(vTop);

      p.outerSleeve.position.copy(vBase).addScaledVector(dirNorm, Math.min(len * 0.4, 0.16));
      p.outerSleeve.quaternion.copy(quat);

      p.brassCollar.position.copy(vBase).addScaledVector(dirNorm, Math.min(len * 0.4, 0.16) + 0.165);
      p.brassCollar.quaternion.copy(quat);

      p.chromeRod.position.copy(vBase).addScaledVector(dirNorm, len * 0.55);
      p.chromeRod.quaternion.copy(quat);
    });
  };

  /* ---------- 7. Exposed Multi-Color Realistic Braided Wires & Insulated Cables ---------- */
  const cableSpecs = [
    // Heavy main braided hydraulic power trunks (left & right)
    { mat: braidedMat, r: 0.036, pts: [[-0.44, 0.36, -0.05], [-0.56, 0.08, -0.08], [-0.62, -0.22, 0.06], [-0.46, -0.35, 0.12]] },
    { mat: braidedMat, r: 0.036, pts: [[0.44, 0.36, -0.05], [0.56, 0.08, -0.08], [0.62, -0.22, 0.06], [0.46, -0.35, 0.12]] },
    // Corrugated dark flex conduits flanking rear spine
    { mat: corrugatedMat, r: 0.032, pts: [[-0.26, 0.32, -0.30], [-0.34, 0.04, -0.44], [-0.28, -0.28, -0.38], [-0.18, -0.52, -0.46]] },
    { mat: corrugatedMat, r: 0.032, pts: [[0.26, 0.32, -0.30], [0.34, 0.04, -0.44], [0.28, -0.28, -0.38], [0.18, -0.52, -0.46]] },
    // Terracotta-red silicone sensor signal wires
    { mat: cableRedMat, r: 0.014, pts: [[-0.40, 0.32, 0.08], [-0.52, 0.05, 0.22], [-0.48, -0.22, 0.24], [-0.38, -0.34, 0.16]] },
    { mat: cableRedMat, r: 0.014, pts: [[0.40, 0.32, 0.08], [0.52, 0.05, 0.22], [0.48, -0.22, 0.24], [0.38, -0.34, 0.16]] },
    // Brushed copper braided coaxial leads
    { mat: cableCopperMat, r: 0.017, pts: [[-0.36, 0.34, -0.14], [-0.48, 0.02, -0.24], [-0.54, -0.26, -0.10], [-0.42, -0.36, 0.02]] },
    { mat: cableCopperMat, r: 0.017, pts: [[0.36, 0.34, -0.14], [0.48, 0.02, -0.24], [0.54, -0.26, -0.10], [0.42, -0.36, 0.02]] },
    // Slate-blue/steel insulated data harness wires routing down back drum
    { mat: cableSlateMat, r: 0.015, pts: [[-0.14, 0.28, -0.36], [-0.18, -0.02, -0.52], [-0.10, -0.36, -0.54], [-0.08, -0.58, -0.50]] },
    { mat: cableSlateMat, r: 0.015, pts: [[0.14, 0.28, -0.36], [0.18, -0.02, -0.52], [0.10, -0.36, -0.54], [0.08, -0.58, -0.50]] },
  ];

  const neckWiresGroup = new THREE.Group();
  root.add(neckWiresGroup);
  cableSpecs.forEach((spec) => {
    const curve = new THREE.CatmullRomCurve3(spec.pts.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 32, spec.r, 12, false)), spec.mat);
    tube.castShadow = true;
    neckWiresGroup.add(tube);

    // Brass crimp ferrules at both ends of every wire
    [curve.getPoint(0), curve.getPoint(1)].forEach((pt) => {
      const ferrule = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(spec.r * 1.48, spec.r * 1.48, 0.055, 14)), brassMat);
      ferrule.position.copy(pt);
      neckWiresGroup.add(ferrule);
    });
  });

  // Finalize Instanced Chrome Hex-Socket Bolts (single draw call!)
  if (boltMatrices.length) {
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 6));
    const boltMesh = new THREE.InstancedMesh(boltGeo, chromeMat, boltMatrices.length);
    boltMatrices.forEach((m, i) => boltMesh.setMatrixAt(i, m));
    boltMesh.instanceMatrix.needsUpdate = true;
    root.add(boltMesh);
  }

  /* ---------- Runtime State & Smooth Camera Preset Interpolation ---------- */
  const pointer = { x: 0, y: 0 };
  const state = {
    mode: opts.mode,
    isSpeaking: opts.isSpeaking,
    presetTargetPos: null,
    presetTargetLook: null,
  };

  const onPointerMove = (e) => {
    const r = container.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    pointer.y = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
  };
  const onPointerLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
  };
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);

  // Cancel camera glide immediately when user drags manually
  if (controls) {
    controls.addEventListener('start', () => {
      state.presetTargetPos = null;
      state.presetTargetLook = null;
    });
  }

  const resize = () => {
    const w = Math.max(200, container.clientWidth || 360);
    const h = Math.max(200, container.clientHeight || 440);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const timer = new THREE.Timer();
  timer.connect(document);

  let blinkTimer = 3.0;
  let blinkProgress = 0;

  const animate = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();

    // Smoothly glide camera preset transitions
    if (state.presetTargetPos && state.presetTargetLook) {
      camera.position.lerp(state.presetTargetPos, 0.085);
      if (controls) {
        controls.target.lerp(state.presetTargetLook, 0.085);
        controls.update();
      } else {
        camera.lookAt(state.presetTargetLook);
      }
      if (camera.position.distanceTo(state.presetTargetPos) < 0.025) {
        state.presetTargetPos = null;
        state.presetTargetLook = null;
      }
    } else if (controls) {
      controls.update();
    }

    if (!opts.reducedMotion) {
      const px = pointer.x;
      const py = pointer.y;
      const speaking = state.isSpeaking;
      const modeSpeed = state.mode === 'brain' ? 1.9 : speaking ? 1.45 : 1.0;

      // Subtle heavy-machinery breathing lift on torso & shoulders
      const breathe = Math.sin(t * 1.15) * 0.022;
      torsoGroup.position.y = -0.80 + breathe;
      shoulders.forEach((s) => {
        s.group.position.y = s.baseY + Math.sin(t * 1.15 + s.side * 0.4) * 0.015;
      });

      // Articulated head tracks cursor (or subtle gentle idle sweep in Inspect mode)
      const idleYaw = opts.inspect ? Math.sin(t * 0.45) * 0.14 : 0;
      const targetYaw = (opts.inspect ? idleYaw : px * 0.38) + (state.mode === 'roadmap' ? Math.sin(t * 0.85) * 0.12 : 0);
      const targetPitch = opts.inspect ? Math.sin(t * 0.35) * 0.04 : py * 0.22;
      headGroup.position.y = 0.68 + breathe * 1.15;
      headGroup.rotation.y += (targetYaw - headGroup.rotation.y) * 0.065;
      headGroup.rotation.x += (targetPitch - headGroup.rotation.x) * 0.065;
      headGroup.rotation.z += ((speaking ? Math.sin(t * 3.4) * 0.032 : Math.sin(t * 0.55) * 0.012) - headGroup.rotation.z) * 0.07;

      // Subtle neck cable flex matching head turn
      neckWiresGroup.rotation.y = headGroup.rotation.y * 0.22;

      // Dual camera lens eyes focus & track pointer inside curved visor
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkProgress = 1;
        blinkTimer = 3.2 + Math.random() * 3.4;
      }
      blinkProgress = Math.max(0, blinkProgress - dt * 5.2);
      const lidClose = Math.sin(blinkProgress * Math.PI);

      eyeAssemblies.forEach((eye) => {
        eye.group.rotation.y += ((px * 0.24) - eye.group.rotation.y) * 0.12;
        eye.group.rotation.x += ((py * 0.18) - eye.group.rotation.x) * 0.12;
        eye.focusRing.rotation.z = t * (speaking ? 1.4 : 0.35);
        eye.topLid.rotation.x = -Math.PI * 0.46 + lidClose * (Math.PI * 0.42);
      });

      // Physical tungsten pilot warmth pulses softly only while speaking
      pilotLampMat.emissiveIntensity = speaking ? 0.85 + Math.sin(t * 10) * 0.25 : 0.42;

      // Physical aluminum vocal louvers articulate mechanically during speech
      vocalLouvers.forEach((blade, i) => {
        const openAmt = speaking
          ? Math.abs(Math.sin(t * 10.5 + i * 0.72)) * 0.58 + 0.08
          : 0.05;
        blade.rotation.x = 0.22 + openAmt;
      });

      // Rotating real internal brass sternum gears (meshed counter-rotation!)
      mainGear.rotation.z = t * 0.55 * modeSpeed;
      pinionGear.rotation.z = -t * 0.55 * (16 / 10) * modeSpeed;
    }

    // Recompute exact 3D hydraulic neck piston orientations & lengths every frame
    updatePistons();
    renderer.render(scene, camera);
  };

  // Frame 0 immediate render so there is zero blank flash on first paint
  updatePistons();
  renderer.render(scene, camera);
  renderer.setAnimationLoop(animate);

  /* ---------- Public Imperative API ---------- */
  return {
    setPaintFinish(paintId) {
      const f = PAINT_FINISHES[paintId] || PAINT_FINISHES.titanium;
      paintMat.color.setHex(f.shellColor);
      paintMat.metalness = f.shellMetalness;
      paintMat.roughness = f.shellRoughness;
      secondaryMetalMat.color.setHex(f.secondaryColor);
      brassMat.color.setHex(f.trimColor);
      cableRedMat.color.setHex(f.cableAccentA);
      cableCopperMat.color.setHex(f.cableAccentB);
      cableSlateMat.color.setHex(f.cableAccentC);
    },
    setMode(mode) {
      state.mode = mode || 'qa';
    },
    setSpeaking(val) {
      state.isSpeaking = Boolean(val);
    },
    setCameraPreset(presetId) {
      const preset = CAMERA_PRESETS[presetId] || CAMERA_PRESETS.hero;
      state.presetTargetPos = new THREE.Vector3(...preset.pos);
      state.presetTargetLook = new THREE.Vector3(...preset.target);
    },
    resetView() {
      state.presetTargetPos = new THREE.Vector3(...CAMERA_PRESETS.hero.pos);
      state.presetTargetLook = new THREE.Vector3(...CAMERA_PRESETS.hero.target);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      ro.disconnect();
      timer.dispose();
      controls?.dispose();
      disposables.forEach((d) => d.dispose?.());
      envRT.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    },
  };
}
