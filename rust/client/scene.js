import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

function studio(renderer) {
  const env = new T.Scene();
  env.background = new T.Color(0x45464a);
  const box = (x, y, z, w, h, brightness, color = 0xffffff) => {
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(brightness),
        side: T.DoubleSide,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    env.add(panel);
  };
  box(-4, 5, 2, 4, 6, 4.8);
  box(4, 2, -3, 2, 5, 5);
  box(-4, 0, -3, 2, 6, 2.8);
  box(0, 5, 0, 7, 3, 2.8);
  box(4, -1, 3, 1, 4, 1.6);
  box(0, -4, 1, 6, 4, 1.4, 0xffe5d9);
  const pm = new T.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.04, 0.1, 30, { size: 128 });
  env.children.forEach((o) => {
    o.geometry.dispose();
    o.material.dispose();
  });
  pm.dispose();
  return tex;
}

export function mount(el, onLost, onMeet, getLevel) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(29, 1, 0.1, 50);
  cam.position.set(0, 0.15, 7.25);
  cam.lookAt(0, 0, 0);
  const env = studio(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.79;
  const root = new T.Group();
  scene.add(root);
  function physical(color, roughness = 0.32, metalness = 0.05, params = {}) {
    return new T.MeshPhysicalMaterial({ color, roughness, metalness, ...params });
  }
  const ceramic = physical(0xf6f5f0, 0.32, 0.06, { clearcoat: 0.18 });
  const edge = physical(0xb4b0aa, 0.31, 0.65);
  const light = physical(0xfefdf9, 0.31, 0.22);
  const dark = physical(0x242327, 0.36, 0.46);
  const orange = physical(0xff5423, 0.32, 0.27, { emissive: 0xf34718, emissiveIntensity: 0.22 });
  const glass = physical(0x090a10, 0.21, 0.12, {
    clearcoat: 0.4,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.55,
  });
  const eyeMat = new T.MeshBasicMaterial({ color: 0xfff9ed });
  const mouthMat = new T.MeshBasicMaterial({ color: 0xff7957 });
  function add(geo, mat, x = 0, y = 0, z = 0, p = root) {
    const obj = new T.Mesh(geo, mat);
    obj.position.set(x, y, z);
    p.add(obj);
    return obj;
  }
  const rounded = (w, h, d, r, mat, x, y, z) => add(new RoundedBoxGeometry(w, h, d, 7, r), mat, x, y, z);
  const disc = (r, h, mat, x, y, z) => {
    const mesh = add(new T.CylinderGeometry(r, r, h, 64), mat, x, y, z);
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  // Ceramic pocket speaker with two acoustic dials and a softly bowed glass face.
  rounded(2.19, 2.38, 1.62, 0.59, ceramic, 0, -0.02, 0);
  const back = rounded(2.165, 2.345, 1.45, 0.59, edge, 0, -0.02, -0.115);
  back.scale.z = 1.003;
  rounded(2.151, 2.336, 1.44, 0.588, ceramic, 0, -0.02, -0.143);
  const screen = (w, h, depth, mat) => {
    const geo = new RoundedBoxGeometry(w, h, 0.73, 16, 0.355);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) * 0.34 - 0.06 * x * x - 0.035 * y * y);
    }
    geo.computeVertexNormals();
    return add(geo, mat, 0, 0.14, depth);
  };
  screen(1.977, 1.558, 0.788, edge);
  screen(1.946, 1.533, 0.797, dark);
  screen(1.91, 1.5, 0.808, glass);
  const eyes = [];
  for (const s of [-1, 1]) {
    disc(0.362, 0.09, dark, s * 1.07, 0.092, -0.065);
    disc(0.333, 0.098, orange, s * 1.103, 0.092, -0.065);
    disc(0.3, 0.112, light, s * 1.13, 0.092, -0.065);
    disc(0.228, 0.013, ceramic, s * 1.192, 0.092, -0.065);
    // Directional aerials rise from the shell, offset behind the glass.
    const fin = rounded(0.335, 0.5, 0.43, 0.166, ceramic, s * 0.635, 1.115, -0.12);
    fin.rotation.z = -s * 0.26;
    const eye = rounded(0.12, 0.295, 0.065, 0.058, eyeMat, s * 0.34, 0.21, 0.936);
    eye.rotation.y = s * 0.05;
    eyes.push(eye);
  }
  const smile = add(
    new T.TubeGeometry(
      new T.QuadraticBezierCurve3(
        new T.Vector3(-0.121, -0.022, 0.936),
        new T.Vector3(0, -0.161, 0.938),
        new T.Vector3(0.121, -0.022, 0.936),
      ),
      28,
      0.019,
      12,
      false,
    ),
    mouthMat,
  );
  for (let n = -3; n <= 3; n++) {
    const h = 0.07 + 0.1 * Math.abs(Math.cos(n * 1.18));
    const slot = rounded(0.042, h, 0.028, 0.014, n === 0 ? orange : dark, n * 0.098, -0.815, 0.775);
    slot.rotation.x = 0.39;
  }
  for (let i = -2; i <= 2; i++)
    for (let j = -3; j <= 3; j++) {
      add(new T.SphereGeometry(0.028, 10, 8), dark, j * 0.129, i * 0.115, -0.85);
    }
  const key = new T.DirectionalLight(0xfffaf2, 1.05);
  key.position.set(-4, 6, 5);
  scene.add(key);
  const rim = new T.DirectionalLight(0xf5f8ff, 0.5);
  rim.position.set(4, 1, 1);
  scene.add(rim);
  const bounce = new T.DirectionalLight(0xffad90, 0.55);
  bounce.position.set(2, -4, 2);
  scene.add(bounce);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const inDialog = !!el.closest('[role="dialog"]');
  let volume = 0,
    turn = 0,
    drag = null,
    tx = 0,
    ty = 0,
    phase = 0,
    raf = 0,
    active = true,
    last = 0,
    disposed = false,
    blink = 0;
  const events = new AbortController();
  const listen = (o, key, f) => o.addEventListener(key, f, { signal: events.signal });
  const draw = (time) => {
    raf = 0;
    if (!active || disposed || document.hidden) return;
    if (!inDialog && document.body.style.overflow === 'hidden') return;
    const motion = !media.matches;
    const dt = Math.min(48, Math.max(1, time - last));
    last = time;
    if (motion) phase += dt * 0.001;
    const tap = blink > time ? Math.sin(((blink - time) / 450) * Math.PI) : 0;
    root.rotation.y +=
      (-0.24 +
        turn +
        tx * 0.28 +
        (motion && el.dataset.mood === 'thinking' ? 0.22 * Math.sin(phase * 4) : 0) -
        root.rotation.y) *
      (motion && !drag?.moved ? 1 - Math.exp(-dt / 95) : 1);
    root.rotation.x += (0.07 + ty * 0.15 - tap * 0.11 - root.rotation.x) * (motion ? 0.115 : 1);
    root.rotation.z = -0.085 + Math.sin(phase * 0.91) * 0.025 + tx * 0.035;
    root.position.y = -0.055 + Math.sin(phase * 1.55) * 0.066 + tap * 0.08;
    const lid = motion ? Math.max(0.07, Math.min(1, Math.abs(((phase + 1.55) % 4.8) - 2.4) * 9)) : 1;
    const mood = motion && el.dataset.mood;
    const listening = mood === 'listening',
      happy = mood === 'happy',
      thinking = mood === 'thinking';
    if (listening) root.rotation.z += 0.22;
    if (thinking) root.rotation.x -= 0.16;
    if (happy) root.position.y += Math.abs(Math.sin(phase * 5)) * 0.18;
    eyes.forEach((o, i) => {
      o.scale.y = lid * (happy ? 0.33 : listening ? 1.17 : thinking ? 0.72 : 1);
      o.rotation.z = happy ? (i ? -0.25 : 0.25) : 0;
      o.scale.x = happy ? 1.7 : 1;
      o.position.y = thinking ? 0.33 : 0.21;
    });
    volume += ((motion ? getLevel() : 0) - volume) * (1 - Math.exp(-dt / 44));
    smile.scale.y = (happy ? 1.5 : listening ? 0.6 : 1) + tap * 0.45 + volume * 1.22;
    smile.scale.x = (happy ? 1.6 : thinking ? 0.68 : 1) - volume * 0.28;
    orange.emissiveIntensity = 0.22 + volume * 0.65;
    renderer.render(scene, cam);
    if (motion) raf = requestAnimationFrame(draw);
  };
  const queue = () => {
    if (!raf && !disposed && active) raf = requestAnimationFrame(draw);
  };
  const resize = () => {
    const w = Math.round(el.clientWidth);
    if (!w) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 1024 / w));
    renderer.setSize(w, w, false);
    queue();
  };
  const bodyChanges = new MutationObserver(queue);
  if (!inDialog) bodyChanges.observe(document.body, { attributes: true, attributeFilter: ['style'] });
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  const io = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    queue();
  });
  io.observe(el);
  listen(media, 'change', () => {
    tx = ty = 0;
    queue();
  });
  listen(document, 'visibilitychange', queue);
  listen(window, 'pointermove', (e) => {
    if (!active || media.matches || e.pointerType !== 'mouse' || drag) return;
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
  });
  listen(el, 'pointerdown', (e) => {
    if (e.isPrimary && e.button === 0) {
      drag = { x: e.clientX, y: e.clientY, start: turn, moved: false };
      el.setPointerCapture(e.pointerId);
    }
  });
  listen(el, 'pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5 || drag.moved) {
      drag.moved = true;
      turn = drag.start + (dx * 6) / el.clientWidth;
      queue();
    }
  });
  listen(el, 'pointerup', (e) => {
    if (!drag || !e.isPrimary) return;
    if (!drag.moved && Math.abs(e.clientY - drag.y) < 10) onMeet();
    else turn = Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
    drag = null;
    queue();
  });
  listen(el, 'pointercancel', () => {
    drag = null;
    turn = 0;
    queue();
  });
  listen(el, 'pointerenter', () => {
    if (!media.matches) blink = performance.now() + 450;
  });
  listen(el, 'keydown', (e) => {
    if (['ArrowRight', 'ArrowLeft', 'Home'].includes(e.key)) {
      e.preventDefault();
      turn = e.key === 'Home' ? 0 : turn + ((e.key === 'ArrowRight' ? 1 : -1) * Math.PI) / 5;
      queue();
    }
  });
  listen(renderer.domElement, 'webglcontextlost', () => {
    disposed = true;
    onLost();
  });
  el.append(renderer.domElement);
  resize();
  root.rotation.y = -0.24;
  root.rotation.x = 0.07;
  return () => {
    disposed = true;
    events.abort();
    bodyChanges.disconnect();
    ro.disconnect();
    io.disconnect();
    cancelAnimationFrame(raf);
    root.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    env.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    renderer.forceContextLoss();
  };
}
