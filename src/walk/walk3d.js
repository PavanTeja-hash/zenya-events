/* Zenya Events & Spaces: real-time 3D walkthrough (illustrative, not to scale).
   Layout taken from the venue's own photos: a turf lawn inside white garden walls with trees
   leaning over, a ceremony aisle of white chairs facing a floral arch, a grey paver walk on the
   right, a black-steel pergola with a translucent roof over patterned tiles and round dining
   tables hung with greens, and a white single-storey banquet hall with a full glass front,
   gloss floor, cove lighting and a stage wall.
   Assets: Poly Haven HDRIs (CC0), ez-tree (MIT) with Poly Haven / TextureCan bark (CC0),
   three.js example textures (MIT), procedural tile and plaster maps. */
import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  EffectComposer, RenderPass, EffectPass, BloomEffect, SMAAEffect, SMAAPreset,
  VignetteEffect, ToneMappingEffect, ToneMappingMode, DepthOfFieldEffect,
} from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/* Hotspots: facts from the venue's listing */
export const STOPS = [
  { key: 'gate', label: 'Arrive', anchor: [0, 2.2, 17.2], text: 'In from 4th Main Road, JP Nagar 4th Phase. The gate opens straight onto the garden.' },
  { key: 'lawn', label: 'The garden lawn', anchor: [-4.4, 1.2, 8.5], text: '80 seated or 100 standing. Room for an aisle, a stage and a dance floor, with parking close by.' },
  { key: 'pergola', label: 'Covered dining', anchor: [-5, 2.4, -5.5], text: 'A glass-roofed pergola beside the lawn for dinner outdoors, rain or shine. A service kitchen sits next to it for your caterer.' },
  { key: 'hall', label: 'Indoor banquet', anchor: [3, 2.2, -5.2], text: '100 seated or 120 standing, air-conditioned, with a sound system and microphones.' },
  { key: 'stage', label: 'The stage wall', anchor: [3, 2.0, -12.6], text: 'A clean wall for any backdrop. Outside decorators and your own DJ are welcome.' },
];

// camera rail (position, look-at)
const RAIL = [
  { p: [0.0, 1.62, 22.5], l: [0.0, 1.6, 12.0] },   // street, facing the gate
  { p: [0.0, 1.64, 16.0], l: [-0.6, 1.2, 4.0] },   // through the gate
  { p: [0.4, 1.68, 9.6], l: [-5.6, 1.4, 6.6] },    // the aisle and the arch
  { p: [-0.6, 1.7, 3.4], l: [-5.2, 1.4, -4.6] },   // turn to the pergola
  { p: [-3.6, 1.66, -2.6], l: [-5.0, 1.1, -9.0] }, // under the glass roof
  { p: [1.4, 1.64, -1.4], l: [3.0, 1.5, -10.0] },  // to the open glass door
  { p: [3.0, 1.64, -7.0], l: [3.0, 1.6, -14.0] },  // inside the hall, the stage
  { p: [3.4, 1.7, -9.4], l: [2.6, 1.6, -2.0] },    // turn back to the door
  { p: [2.4, 1.8, 0.6], l: [0.0, 1.5, 10.0] },     // out onto the lawn
  { p: [5.2, 4.4, 10.8], l: [0.6, 1.2, -6.0] },    // rise: the hall and the lawn lit at night
];

/* ------------------------------------------------------------------ */
export async function mount(root, opts = {}) {
  const tier = opts.tier || 'high';
  const hi = tier === 'high', lo = tier === 'low';
  const canvas = root.querySelector('canvas');
  const onLoad = opts.onLoad || (() => {});

  const disposables = new Set();
  const track = (o) => { disposables.add(o); return o; };

  /* renderer */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, hi ? 1.75 : tier === 'medium' ? 1.3 : 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = !lo;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.08, 240);
  camera.position.set(...RAIL[0].p);

  /* loading */
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, done, total) => onLoad((done / total) * 0.7);
  const tl = new THREE.TextureLoader(manager);
  const res = lo ? '512' : '1k';
  const tex = (name, srgb, repeat) => {
    const t = track(tl.load(`/assets/tex/${name}.webp`));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.repeat.set(repeat[0], repeat[1]);
    t.anisotropy = hi ? 8 : 4;
    return t;
  };
  const canvasTex = (w, h, draw, repeat, srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = track(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.repeat.set(repeat[0], repeat[1]); t.anisotropy = hi ? 8 : 4; return t;
  };
  const hdr = new HDRLoader(manager);
  const loadHDR = (n) => new Promise((ok, bad) => hdr.load(`/assets/hdri/${n}_${lo ? '512' : '1k'}.hdr`, ok, undefined, bad));
  const [hdrDay, hdrSunset, hdrNight] = await Promise.all([loadHDR('day'), loadHDR('sunset'), loadHDR('night')]);
  track(hdrDay); track(hdrSunset); track(hdrNight);

  /* sky: day -> golden hour -> night, blended from three Poly Haven HDRIs */
  const skyMat = track(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { tA: { value: hdrDay }, tB: { value: hdrSunset }, tC: { value: hdrNight }, mixT: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tA, tB, tC; uniform float mixT; varying vec3 vDir;
      vec2 eq(vec3 d){ return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y,-1.0,1.0)) * 0.31830989 + 0.5); }
      void main(){ vec2 uv = eq(normalize(vDir));
        vec3 a = texture2D(tA, uv).rgb, b = texture2D(tB, uv).rgb, c = texture2D(tC, uv).rgb * 1.6;
        vec3 col = mixT < 0.5 ? mix(a, b, mixT * 2.0) : mix(b, c, mixT * 2.0 - 1.0);
        gl_FragColor = vec4(col, 1.0); }`,
  }));
  const skyScene = new THREE.Scene();
  skyScene.add(new THREE.Mesh(track(new THREE.SphereGeometry(100, 48, 24)), skyMat));
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null, envT = -1;
  function updateEnv(t) {
    if (Math.abs(t - envT) < (lo ? 0.1 : 0.045)) return;
    envT = t; skyMat.uniforms.mixT.value = t;
    const rt = pmrem.fromScene(skyScene, 0, 0.1, 200, { size: lo ? 128 : 256 });
    scene.environment = rt.texture; scene.background = rt.texture;
    if (envRT) envRT.dispose(); envRT = rt;
  }
  scene.backgroundBlurriness = 0.1;
  scene.fog = new THREE.FogExp2(0xd8c8bc, 0.008);

  /* lights */
  const hemi = new THREE.HemisphereLight(0xfff1e6, 0x3a4a2a, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 3.4);
  sun.position.set(14, 18, 10); sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);
  if (!lo) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  }
  const moon = new THREE.DirectionalLight(0x9db4ff, 0); moon.position.set(-10, 20, 12); scene.add(moon);
  const warm = [];
  [[-1.5, 3.2, 10], [-4, 3.2, 4], [-5, 2.8, -5.5], [3, 3.6, -6], [3, 3.6, -11.5]].forEach(([x, y, z], i) => {
    if (lo && i % 2) return;
    const L = new THREE.PointLight(0xffc27a, 0, 12, 1.8); L.position.set(x, y, z); scene.add(L); warm.push(L);
  });
  // the hall's own light: a soft area of cove + downlights, always on
  const hallLight = new THREE.PointLight(0xfff4e8, 6, 14, 1.6); hallLight.position.set(3, 3.4, -8.5); scene.add(hallLight);

  /* materials */
  const M = {
    turf: track(new THREE.MeshStandardMaterial({ map: tex(`grass_color_${res}`, true, [14, 18]), normalMap: lo ? null : tex('grass_normal_1k', false, [14, 18]), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.92, color: 0xc8f0a8 })),
    plaster: track(new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.88, normalMap: tex('plaster_normal_512', false, [6, 2]), normalScale: new THREE.Vector2(0.5, 0.5) })),
    trim: track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })),
    paver: track(new THREE.MeshStandardMaterial({ map: tex(`stone_color_${res}`, true, [3, 14]), normalMap: tex('stone_normal_1k', false, [3, 14]), roughnessMap: tex('stone_rough_1k', false, [3, 14]), color: 0xb9b6b0, roughness: 1 })),
    steel: track(new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.45, metalness: 0.7 })),
    roofGlass: track(new THREE.MeshPhysicalMaterial({ color: 0xf2f6f8, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })),
    glass: track(new THREE.MeshPhysicalMaterial({ color: 0xcfdde2, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.22, envMapIntensity: 1.6, depthWrite: false })),
    frame: track(new THREE.MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.4, metalness: 0.6 })),
    hallFloor: track(new THREE.MeshPhysicalMaterial({ color: 0xece4d8, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, normalMap: tex('plaster_normal_512', false, [8, 8]), normalScale: new THREE.Vector2(0.06, 0.06) })),
    cloth: track(new THREE.MeshStandardMaterial({ color: 0xd8a640, roughness: 0.85 })),
    clothW: track(new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.85 })),
    gold: track(new THREE.MeshStandardMaterial({ color: 0xc9a14f, roughness: 0.35, metalness: 0.85 })),
    chairW: track(new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.4 })),
    wood: track(new THREE.MeshStandardMaterial({ map: tex('wood_color_1k', true, [4, 1]), roughnessMap: tex('wood_rough_1k', false, [4, 1]), bumpMap: tex('wood_bump_1k', false, [4, 1]), bumpScale: 0.02, color: 0xc9a07a })),
    led: track(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1dc, emissiveIntensity: 2.4 })),
    bulb: track(new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc46b, emissiveIntensity: 0, roughness: 0.2 })),
    wire: track(new THREE.MeshBasicMaterial({ color: 0x141414 })),
    pot: track(new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.6 })),
    gate: track(new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.5, metalness: 0.65 })),
    asphalt: track(new THREE.MeshStandardMaterial({ color: 0x3b3a37, roughness: 0.96, normalMap: tex('stone_normal_1k', false, [24, 8]), normalScale: new THREE.Vector2(0.8, 0.8) })),
    stageWall: track(new THREE.MeshStandardMaterial({ color: 0xf7efe9, roughness: 0.7 })),
  };
  // encaustic cement tiles under the pergola (procedural)
  M.tiles = track(new THREE.MeshStandardMaterial({
    roughness: 0.55,
    map: canvasTex(512, 512, (g, w) => {
      const s = w / 4;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const ox = x * s, oy = y * s;
        g.fillStyle = '#efeae1'; g.fillRect(ox, oy, s, s);
        g.strokeStyle = '#5c6670'; g.lineWidth = 6;
        g.beginPath(); g.arc(ox, oy, s * 0.5, 0, Math.PI / 2); g.stroke();
        g.beginPath(); g.arc(ox + s, oy + s, s * 0.5, Math.PI, Math.PI * 1.5); g.stroke();
        g.fillStyle = '#7d8a93';
        g.beginPath(); g.moveTo(ox + s / 2, oy + s * 0.22); g.lineTo(ox + s * 0.78, oy + s / 2); g.lineTo(ox + s / 2, oy + s * 0.78); g.lineTo(ox + s * 0.22, oy + s / 2); g.closePath(); g.fill();
        g.fillStyle = '#efeae1'; g.beginPath(); g.arc(ox + s / 2, oy + s / 2, s * 0.09, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.strokeRect(ox + 1, oy + 1, s - 2, s - 2);
      }
    }, [2.5, 3]),
  }));

  const colliders = [];
  const addCollider = (obj, pad = 0) => { obj.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(obj); b.expandByScalar(pad); colliders.push(b); return b; };
  const box = (w, h, d, mat, x, y, z, { shadow = true, collide = false, pad = 0.05 } = {}) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat); m.position.set(x, y, z);
    if (shadow) { m.castShadow = !lo; m.receiveShadow = true; }
    scene.add(m); if (collide) addCollider(m, pad); return m;
  };
  const dm = new THREE.Object3D();
  const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

  /* ground */
  const lawn = new THREE.Mesh(track(new THREE.PlaneGeometry(16.2, 19.2)), M.turf); lawn.rotation.x = -Math.PI / 2; lawn.position.set(-0.6, 0, 7.4); lawn.receiveShadow = true; scene.add(lawn);
  const walk = new THREE.Mesh(track(new THREE.PlaneGeometry(2.2, 34)), M.paver); walk.rotation.x = -Math.PI / 2; walk.position.set(6.9, 0.012, 0); walk.receiveShadow = true; scene.add(walk);
  const street = new THREE.Mesh(track(new THREE.PlaneGeometry(80, 20)), M.asphalt); street.rotation.x = -Math.PI / 2; street.position.set(0, -0.01, 27); street.receiveShadow = true; scene.add(street);
  const outer = new THREE.Mesh(track(new THREE.PlaneGeometry(160, 160)), track(new THREE.MeshStandardMaterial({ color: 0x2f3a26, roughness: 1 })));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.03; scene.add(outer);
  const apron = new THREE.Mesh(track(new THREE.PlaneGeometry(2.6, 1.6)), M.paver); apron.rotation.x = -Math.PI / 2; apron.position.set(0, 0.012, 16.9); scene.add(apron);

  /* white garden walls with a coping */
  const WALL_H = 2.6;
  const wall = (w, d, x, z) => {
    box(w, WALL_H, d, M.plaster, x, WALL_H / 2, z, { collide: true });
    box(w + 0.08, 0.07, d + 0.08, M.trim, x, WALL_H + 0.035, z, { shadow: false });
  };
  wall(0.3, 34, -8.85, 0);       // left
  wall(0.3, 34, 8.15, 0);        // right
  wall(7.4, 0.3, -5.0, 17.0);    // front left of gate
  wall(6.7, 0.3, 4.65, 17.0);    // front right of gate
  wall(17.3, 0.3, -0.35, -16.9); // back

  /* black steel gate, swinging in */
  const gateLeaves = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(s * 1.3, 0, 17.0); scene.add(pivot);
    const g = new THREE.Group(); g.position.x = -s * 0.65; pivot.add(g);
    const fr = (w, h, x, y) => { const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, 0.05)), M.gate); m.position.set(x, y, 0); m.castShadow = !lo; g.add(m); };
    fr(1.28, 0.06, 0, 0.12); fr(1.28, 0.06, 0, 2.1); fr(0.06, 2.0, -0.62, 1.11); fr(0.06, 2.0, 0.62, 1.11);
    for (let i = 1; i < 9; i++) fr(0.025, 1.96, -0.62 + i * 0.138, 1.11);
    return { pivot, s };
  });
  // sign on the street wall (the venue's script name)
  const signTex = canvasTex(1024, 300, (g) => {
    g.clearRect(0, 0, 1024, 300); g.fillStyle = '#ffffff'; g.textAlign = 'center';
    g.font = "italic 500 150px 'Cormorant Garamond', Georgia, serif"; g.fillText('Zenya', 512, 160);
    g.font = "600 40px 'Plus Jakarta Sans', Arial, sans-serif"; g.fillText('EVENTS  &  SPACES', 512, 240);
  });
  M.sign = track(new THREE.MeshStandardMaterial({ map: signTex, transparent: true, roughness: 0.4, metalness: 0.5, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0 }));
  const signPlate = box(3.1, 1.0, 0.04, track(new THREE.MeshStandardMaterial({ color: 0xb54d69, roughness: 0.5 })), -4.6, 1.55, 17.17, { shadow: false });
  const sign = new THREE.Mesh(track(new THREE.PlaneGeometry(3.0, 0.88)), M.sign); sign.position.set(-4.6, 1.55, 17.2); scene.add(sign);
  void signPlate;

  /* the banquet hall: white box, full glass front, gloss floor, cove lights, stage wall */
  const HX0 = -1.6, HX1 = 8.0, HZ0 = -16.6, HZ1 = -3.2, HH = 4.0;
  const hall = new THREE.Group(); scene.add(hall);
  box(HX1 - HX0, 0.12, HZ1 - HZ0, M.hallFloor, (HX0 + HX1) / 2, 0.06, (HZ0 + HZ1) / 2, { shadow: false }).receiveShadow = true;
  box(0.25, HH, HZ1 - HZ0, M.plaster, HX0, HH / 2, (HZ0 + HZ1) / 2, { collide: true });                 // left wall
  box(0.25, HH, HZ1 - HZ0, M.plaster, HX1 - 0.1, HH / 2, (HZ0 + HZ1) / 2, { collide: true });           // right wall
  box(HX1 - HX0, HH, 0.25, M.stageWall, (HX0 + HX1) / 2, HH / 2, HZ0 + 0.3, { collide: true });          // back (stage) wall
  const roof = box(HX1 - HX0 + 0.6, 0.35, HZ1 - HZ0 + 0.6, M.plaster, (HX0 + HX1) / 2, HH + 0.17, (HZ0 + HZ1) / 2); void roof;
  box(HX1 - HX0 + 0.7, 0.12, 0.2, M.trim, (HX0 + HX1) / 2, HH + 0.4, HZ1 + 0.32, { shadow: false });     // parapet edge
  // ceiling with a recessed cove: inner panel + LED strips + downlights
  box(HX1 - HX0 - 0.3, 0.08, HZ1 - HZ0 - 0.3, M.trim, (HX0 + HX1) / 2, HH - 0.05, (HZ0 + HZ1) / 2, { shadow: false });
  const coveW = HX1 - HX0 - 1.6, coveD = HZ1 - HZ0 - 1.8, cx = (HX0 + HX1) / 2, cz = (HZ0 + HZ1) / 2;
  [[coveW, 0.05, 0.05, cx, cz - coveD / 2], [coveW, 0.05, 0.05, cx, cz + coveD / 2], [0.05, 0.05, coveD, cx - coveW / 2, cz], [0.05, 0.05, coveD, cx + coveW / 2, cz]]
    .forEach(([w, h, d, x, z]) => box(w, h, d, M.led, x, HH - 0.14, z, { shadow: false }));
  const dlGeo = track(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16));
  const dls = new THREE.InstancedMesh(dlGeo, M.led, 24); let di = 0;
  for (let x = 0; x < 4; x++) for (let z = 0; z < 6; z++) { dm.position.set(HX0 + 1.4 + x * 2.2, HH - 0.1, HZ0 + 1.6 + z * 2.1); dm.rotation.set(0, 0, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); dls.setMatrixAt(di++, dm.matrix); }
  scene.add(dls);
  // stage: low riser with a fabric backdrop frame and two lit pillars
  box(5.6, 0.32, 2.2, M.wood, 3.2, 0.16, HZ0 + 1.6, { collide: true });
  box(5.0, 2.6, 0.06, track(new THREE.MeshStandardMaterial({ color: 0xf3d9e0, roughness: 0.95 })), 3.2, 1.62, HZ0 + 0.58, { shadow: false });
  [-1, 1].forEach((s) => { box(0.32, 2.7, 0.32, M.trim, 3.2 + s * 2.7, 1.35, HZ0 + 0.8, { collide: true }); box(0.06, 2.5, 0.06, M.led, 3.2 + s * 2.52, 1.4, HZ0 + 0.95, { shadow: false }); });
  // glass front: tall sliding panels in black frames, one slid open for us
  const gx0 = HX0 + 0.15, gx1 = HX1 - 0.2, nP = 6, pw = (gx1 - gx0) / nP;
  for (let i = 0; i < nP; i++) {
    const open = i === 2;
    const x = gx0 + pw * (i + 0.5) + (open ? pw * 0.92 : 0), z = HZ1 + (open ? -0.12 : 0);
    const g = new THREE.Mesh(track(new THREE.PlaneGeometry(pw - 0.06, HH - 0.25)), M.glass); g.position.set(x, (HH - 0.25) / 2 + 0.06, z); g.renderOrder = 2; scene.add(g);
    [[pw, 0.06, x, 0.09], [pw, 0.06, x, HH - 0.2]].forEach(([w, h, xx, y]) => box(w, h, 0.07, M.frame, xx, y, z, { shadow: false }));
    box(0.06, HH - 0.25, 0.07, M.frame, x - pw / 2 + 0.03, (HH - 0.25) / 2 + 0.06, z, { shadow: false });
    if (!open) { const c = new THREE.Box3(new THREE.Vector3(x - pw / 2, 0, z - 0.1), new THREE.Vector3(x + pw / 2, HH, z + 0.1)); colliders.push(c); }
  }
  box(HX1 - HX0, 0.25, 0.3, M.plaster, (HX0 + HX1) / 2, HH - 0.02, HZ1, { shadow: false });
  // planters along the glass
  const potGeo = track(new THREE.CylinderGeometry(0.28, 0.22, 0.6, 20));
  const potSpots = [[-8.2, 3.0], [7.4, -2.6], [7.2, 4], [7.2, 10], [-8.2, 12], [-8.2, -12]];
  potSpots.forEach(([x, z]) => { const m = new THREE.Mesh(potGeo, M.pot); m.position.set(x, 0.3, z); m.castShadow = !lo; scene.add(m); addCollider(m, 0.1); });

  /* the pergola: black steel frame, translucent sloped roof, tiles, round tables, hanging greens */
  const PX0 = -8.6, PX1 = -1.9, PZ0 = -14.8, PZ1 = -1.4;
  const ptiles = new THREE.Mesh(track(new THREE.PlaneGeometry(PX1 - PX0, PZ1 - PZ0)), M.tiles); ptiles.rotation.x = -Math.PI / 2; ptiles.position.set((PX0 + PX1) / 2, 0.015, (PZ0 + PZ1) / 2); ptiles.receiveShadow = true; scene.add(ptiles);
  const postGeo = track(new THREE.BoxGeometry(0.12, 3.2, 0.12));
  [PZ1, (PZ0 + PZ1) / 2, PZ0 + 0.4].forEach((z) => [PX1].forEach((x) => { const p = new THREE.Mesh(postGeo, M.steel); p.position.set(x, 1.6, z); p.castShadow = !lo; scene.add(p); addCollider(p, 0.2); }));
  const roofG = new THREE.Group(); roofG.position.set((PX0 + PX1) / 2, 3.25, (PZ0 + PZ1) / 2); roofG.rotation.z = -0.06; scene.add(roofG);
  const rp = new THREE.Mesh(track(new THREE.PlaneGeometry(PX1 - PX0 + 0.4, PZ1 - PZ0 + 0.4)), M.roofGlass); rp.rotation.x = -Math.PI / 2; roofG.add(rp);
  for (let i = 0; i <= 9; i++) { const r = new THREE.Mesh(track(new THREE.BoxGeometry(PX1 - PX0 + 0.4, 0.1, 0.06)), M.steel); r.position.set(0, -0.06, -(PZ1 - PZ0) / 2 + i * (PZ1 - PZ0) / 9); roofG.add(r); }
  [-1, 1].forEach((s) => { const b = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.16, PZ1 - PZ0 + 0.4)), M.steel); b.position.set(s * (PX1 - PX0) / 2, -0.08, 0); roofG.add(b); });
  // hanging greens: strands of leaf cards from the rafters (ash leaf texture)
  const leafTex = track(tl.load('/assets/trees/ash_color.webp')); leafTex.colorSpace = THREE.SRGBColorSpace;
  const leafMat = track(new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xb8d89a, roughness: 0.8 }));
  const leafGeo = track(new THREE.PlaneGeometry(0.22, 0.22));
  const nStr = lo ? 40 : 90, perStr = lo ? 6 : 9;
  const leavesIM = new THREE.InstancedMesh(leafGeo, leafMat, nStr * perStr); let li = 0;
  for (let s = 0; s < nStr; s++) {
    const x = PX0 + 0.4 + rnd() * (PX1 - PX0 - 0.8), z = PZ0 + 0.5 + rnd() * (PZ1 - PZ0 - 1);
    const len = 0.6 + rnd() * 1.1;
    for (let k = 0; k < perStr; k++) { dm.position.set(x + (rnd() - 0.5) * 0.12, 3.15 - (k / perStr) * len, z + (rnd() - 0.5) * 0.12); dm.rotation.set(rnd() * 0.6, rnd() * Math.PI, rnd() * 0.6); const sc = 0.7 + rnd() * 0.6; dm.scale.set(sc, sc, sc); dm.updateMatrix(); leavesIM.setMatrixAt(li++, dm.matrix); }
  }
  leavesIM.castShadow = !lo; scene.add(leavesIM);
  // round tables in mustard cloths with gold chairs
  const tableGeo = track(new THREE.CylinderGeometry(0.75, 0.86, 0.76, 40, 1, true));
  const topGeo = track(new THREE.CylinderGeometry(0.75, 0.75, 0.02, 40));
  const chairGeo = track(new RoundedBoxGeometry(0.4, 0.46, 0.04, 2, 0.015));
  const seatGeo = track(new RoundedBoxGeometry(0.42, 0.05, 0.4, 2, 0.02));
  const legGeo = track(new THREE.CylinderGeometry(0.014, 0.012, 0.46, 6));
  const cushion = track(new THREE.MeshStandardMaterial({ color: 0xf4ede2, roughness: 0.9 }));
  const chairBacks = new THREE.InstancedMesh(chairGeo, M.gold, 96), chairSeats = new THREE.InstancedMesh(seatGeo, cushion, 96), chairLegs = new THREE.InstancedMesh(legGeo, M.gold, 96 * 4); let ci = 0, cl = 0;
  const chairAt = (x, z, yaw) => {
    const fx = Math.sin(yaw), fz = Math.cos(yaw); // chair faces +forward
    dm.rotation.set(0, yaw, 0); dm.scale.set(1, 1, 1);
    dm.position.set(x - fx * 0.19, 0.74, z - fz * 0.19); dm.updateMatrix(); chairBacks.setMatrixAt(ci, dm.matrix);
    dm.position.set(x, 0.47, z); dm.updateMatrix(); chairSeats.setMatrixAt(ci++, dm.matrix);
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([a, b]) => {
      dm.position.set(x + a * Math.cos(yaw) + b * fx, 0.23, z - a * Math.sin(yaw) + b * fz); dm.updateMatrix(); chairLegs.setMatrixAt(cl++, dm.matrix);
    });
  };
  const table = (x, z, mat = M.cloth) => {
    const t = new THREE.Mesh(tableGeo, mat); t.position.set(x, 0.38, z); t.castShadow = !lo; scene.add(t);
    const tt = new THREE.Mesh(topGeo, mat); tt.position.set(x, 0.77, z); scene.add(tt);
    const vase = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 16, 12)), track(new THREE.MeshStandardMaterial({ color: 0xf1a7b8, roughness: 0.8 }))); vase.position.set(x, 0.9, z); scene.add(vase);
    addCollider(t, 0.65);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3, r = 1.05;
      chairAt(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)));
    }
  };
  [[-6.6, -4.2], [-4.0, -6.4], [-6.6, -9.0], [-4.0, -11.6], [-6.6, -13.4]].forEach(([x, z]) => table(x, z));
  // banquet rounds inside the hall, in white with blush centrepieces
  [[0.6, -8.0], [5.4, -8.0], [0.6, -11.2], [5.4, -11.2]].forEach(([x, z]) => table(x, z, M.clothW));
  chairBacks.count = chairSeats.count = ci; chairLegs.count = cl;
  [chairBacks, chairSeats, chairLegs].forEach((m) => { m.castShadow = !lo; m.receiveShadow = true; scene.add(m); });

  /* ceremony on the lawn: white chair rows facing a floral arch, petal aisle */
  const archG = new THREE.Group(); archG.position.set(-7.1, 0, 6.8); archG.rotation.y = Math.PI / 2; scene.add(archG);
  const archCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.4, 0, 0), new THREE.Vector3(-1.4, 2.1, 0), new THREE.Vector3(-0.8, 2.75, 0), new THREE.Vector3(0, 2.9, 0), new THREE.Vector3(0.8, 2.75, 0), new THREE.Vector3(1.4, 2.1, 0), new THREE.Vector3(1.4, 0, 0)]);
  archG.add(new THREE.Mesh(track(new THREE.TubeGeometry(archCurve, 60, 0.05, 8)), M.gold));
  const flowerGeo = track(new THREE.IcosahedronGeometry(0.09, 1));
  const fCols = [0xf7c6d3, 0xffffff, 0xe78aa5, 0xf4dbe2, 0xd65f84];
  const flowers = new THREE.InstancedMesh(flowerGeo, track(new THREE.MeshStandardMaterial({ roughness: 0.75 })), lo ? 260 : 520);
  for (let i = 0; i < flowers.count; i++) {
    const tt = rnd(); const pt = archCurve.getPoint(0.15 + tt * 0.7);
    dm.position.set(pt.x + (rnd() - 0.5) * 0.35, pt.y + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.35); dm.rotation.set(rnd() * 3, rnd() * 3, 0);
    const sc = 0.6 + rnd() * 0.9; dm.scale.set(sc, sc, sc); dm.updateMatrix(); flowers.setMatrixAt(i, dm.matrix);
    flowers.setColorAt(i, new THREE.Color(fCols[Math.floor(rnd() * fCols.length)]));
  }
  archG.add(flowers);
  addCollider(archG, 0.4);
  const wChairBack = track(new RoundedBoxGeometry(0.44, 0.48, 0.05, 2, 0.02));
  const wChairSeat = track(new RoundedBoxGeometry(0.46, 0.06, 0.44, 2, 0.02));
  const wLeg = track(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 6));
  const rows = 6, perSide = 3, nW = rows * perSide * 2;
  const wb = new THREE.InstancedMesh(wChairBack, M.chairW, nW), ws = new THREE.InstancedMesh(wChairSeat, M.chairW, nW), wl = new THREE.InstancedMesh(wLeg, M.chairW, nW * 4); let wi = 0, wli = 0;
  for (let r = 0; r < rows; r++) for (let side = -1; side <= 1; side += 2) for (let c = 0; c < perSide; c++) {
    const x = -5.2 + r * 0.95, z = 6.8 + side * (0.8 + c * 0.55);
    dm.rotation.set(0, Math.PI / 2, 0); dm.scale.set(1, 1, 1);
    dm.position.set(x + 0.2, 0.74, z); dm.updateMatrix(); wb.setMatrixAt(wi, dm.matrix);
    dm.position.set(x, 0.47, z); dm.updateMatrix(); ws.setMatrixAt(wi++, dm.matrix);
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([a, b]) => { dm.position.set(x + a, 0.23, z + b); dm.rotation.set(0, 0, 0); dm.updateMatrix(); wl.setMatrixAt(wli++, dm.matrix); });
  }
  [wb, ws].forEach((m) => { m.castShadow = !lo; m.receiveShadow = true; scene.add(m); }); scene.add(wl);
  colliders.push(new THREE.Box3(new THREE.Vector3(-5.6, 0, 4.9), new THREE.Vector3(0.2, 1.2, 8.7)));
  const petalMat = track(new THREE.MeshStandardMaterial({ color: 0xe9849f, roughness: 0.8, side: THREE.DoubleSide }));
  const petals = new THREE.InstancedMesh(track(new THREE.CircleGeometry(0.035, 6)), petalMat, lo ? 160 : 380);
  for (let i = 0; i < petals.count; i++) { dm.position.set(-6.4 + rnd() * 6.6, 0.012, 6.8 + (rnd() - 0.5) * 0.7); dm.rotation.set(-Math.PI / 2, 0, rnd() * 6); dm.scale.set(1, 1, 1); dm.updateMatrix(); petals.setMatrixAt(i, dm.matrix); }
  scene.add(petals);

  /* string lights: zigzag over the lawn, from wall to wall */
  const bulbGeo = track(new THREE.SphereGeometry(lo ? 0.045 : 0.05, 10, 8));
  const bulbs = [];
  const wires = new THREE.Group(); scene.add(wires);
  const catenary = (a, b, sag, n, drop = 0.14) => {
    const pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; const p = new THREE.Vector3().lerpVectors(a, b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); }
    const curve = new THREE.CatmullRomCurve3(pts);
    wires.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, n * 2, 0.007, 4)), M.wire));
    for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n); bulbs.push([p.x, p.y - drop, p.z, 1]); }
  };
  const zig = [[-8.7, 15], [8.0, 12], [-8.7, 9], [8.0, 6], [-8.7, 3], [8.0, 0.2]];
  for (let i = 0; i < zig.length - 1; i++) catenary(new THREE.Vector3(zig[i][0], 3.6, zig[i][1]), new THREE.Vector3(zig[i + 1][0], 3.6, zig[i + 1][1]), 0.6, lo ? 10 : 18);
  catenary(new THREE.Vector3(-8.6, 3.1, -1.4), new THREE.Vector3(-1.9, 3.1, -1.4), 0.25, lo ? 8 : 14, 0.08);
  const bulbMesh = new THREE.InstancedMesh(bulbGeo, M.bulb, bulbs.length);
  bulbs.forEach(([x, y, z, s], i) => { dm.position.set(x, y, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(s); dm.updateMatrix(); bulbMesh.setMatrixAt(i, dm.matrix); });
  scene.add(bulbMesh);

  /* trees: leaning over the walls from outside, plus potted shrubs (ez-tree, wind in the leaves) */
  onLoad(0.72);
  const { Tree } = await import('./ez-tree.js');
  const treeDefs = lo ? [['Oak Medium', 1.1], ['Pine Small', 1.0], ['Bush 1', 0.5]] : [['Oak Large', 0.6], ['Oak Medium', 0.95], ['Pine Small', 1.0], ['Ash Medium', 0.78], ['Bush 1', 0.5], ['Bush 2', 0.5]];
  const protos = {};
  for (let i = 0; i < treeDefs.length; i++) {
    const [name] = treeDefs[i];
    const t = new Tree(); t.options.seed = 2400 + i * 41; t.loadPreset(name);
    t.traverse((o) => { if (o.isMesh) { o.castShadow = !lo; o.receiveShadow = true; track(o.geometry); track(o.material); } });
    protos[name] = t;
    onLoad(0.72 + 0.22 * ((i + 1) / treeDefs.length));
    await new Promise((r) => setTimeout(r, 0));
  }
  // nothing may hang in the camera's way or inside the buildings
  const railPts = new THREE.CatmullRomCurve3(RAIL.map((r) => new THREE.Vector3(...r.p)), false, 'centripetal', 0.5).getSpacedPoints(260);
  const CLEAR2 = 3.0 * 3.0;
  const blocked = (v) => {
    if (v.x > HX0 - 0.4 && v.x < HX1 + 0.4 && v.z > HZ0 - 0.4 && v.z < HZ1 + 0.6 && v.y < HH + 0.6) return true; // inside the hall
    if (v.x > PX0 && v.x < PX1 + 0.3 && v.z > PZ0 && v.z < PZ1 + 0.3 && v.y < 3.6) return true;            // under the pergola roof
    for (let k = 0; k < railPts.length; k++) { const q = railPts[k]; const dx = v.x - q.x, dy = (v.y - q.y) * 0.8, dz = v.z - q.z; if (dx * dx + dy * dy + dz * dz < CLEAR2) return true; }
    return false;
  };
  const _v = new THREE.Vector3(), _c = new THREE.Vector3();
  function prune(tree) {
    tree.updateMatrixWorld(true);
    tree.traverse((m) => {
      if (!m.isMesh || !m.geometry || !m.geometry.index) return;
      const g = m.geometry, pos = g.attributes.position, idx = g.index.array, isLeaf = m.material && m.material.name === 'leaves';
      const step = isLeaf ? 6 : 3; const keep = []; let cut = 0;
      for (let i = 0; i < idx.length; i += step) {
        _c.set(0, 0, 0);
        for (let k = 0; k < 3; k++) { _v.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(m.matrixWorld); _c.add(_v); }
        _c.multiplyScalar(1 / 3);
        if (blocked(_c)) { cut++; continue; }
        for (let k = 0; k < step; k++) keep.push(idx[i + k]);
      }
      if (!cut) return;
      const ng = g.clone(); ng.setIndex(keep); ng.computeBoundingSphere(); track(ng); m.geometry = ng;
    });
  }
  const place = (name, x, z, s = 1, ry = 0) => {
    const p = protos[name]; if (!p) return null;
    const def = treeDefs.find((d) => d[0] === name); const base = def ? def[1] : 1;
    const c = p.clone(true); c.position.set(x, 0, z); c.scale.setScalar(base * s); c.rotation.y = ry;
    prune(c); scene.add(c);
    const r0 = name.startsWith('Oak') ? 0.9 : name.startsWith('Bush') ? 0.5 : 0.45;
    colliders.push(new THREE.Box3(new THREE.Vector3(x - r0 * s, 0, z - r0 * s), new THREE.Vector3(x + r0 * s, 4.5, z + r0 * s)));
    return c;
  };
  const big = lo ? 'Oak Medium' : 'Oak Large';
  place(big, -13.2, 13.5, 0.85, 0.4);  // behind the left wall, leaning over the aisle
  place(big, 11.2, 14.5, 0.9, 2.1);    // street corner
  place('Oak Medium', -11.2, -4.0, 1.0, 1.2);
  place('Oak Medium', 11.0, -8.5, 0.95, 4.0);
  place('Oak Medium', -2.5, 21.5, 0.8, 2.2);
  if (!lo) {
    place('Ash Medium', 10.8, 3.0, 0.8, 0.6);
    place('Pine Small', -12.0, -14.0, 0.6, 1.3); place('Pine Small', 6.0, -19.0, 0.55, 2.0);
  }
  potSpots.forEach(([x, z], i) => place(i % 2 ? 'Bush 2' : 'Bush 1', x, z, 0.8, i));

  onLoad(0.97);

  /* post processing */
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
  composer.addPass(new RenderPass(scene, camera));
  if (!lo) {
    const ao = new N8AOPostPass(scene, camera, 1, 1);
    ao.configuration.aoRadius = 1.4; ao.configuration.distanceFalloff = 0.8; ao.configuration.intensity = 2.2;
    ao.configuration.halfRes = !hi; ao.configuration.gammaCorrection = false;
    ao.setQualityMode(hi ? 'Medium' : 'Performance');
    composer.addPass(ao);
  }
  const lookTarget = new THREE.Vector3();
  let dof = null;
  if (hi) {
    dof = new DepthOfFieldEffect(camera, { worldFocusDistance: 6, worldFocusRange: 6, bokehScale: 0, resolutionScale: 0.5 });
    dof.target = lookTarget;
    composer.addPass(new EffectPass(camera, dof));
  }
  const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.9, luminanceSmoothing: 0.25, intensity: 0.6, radius: 0.68, levels: lo ? 5 : 8 });
  composer.addPass(new EffectPass(camera, bloom, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), new VignetteEffect({ offset: 0.32, darkness: 0.42 })));
  if (!lo) composer.addPass(new EffectPass(camera, new SMAAEffect({ preset: hi ? SMAAPreset.HIGH : SMAAPreset.MEDIUM })));

  /* camera rail */
  const posCurve = new THREE.CatmullRomCurve3(RAIL.map((r) => new THREE.Vector3(...r.p)), false, 'centripetal', 0.5);
  const lookCurve = new THREE.CatmullRomCurve3(RAIL.map((r) => new THREE.Vector3(...r.l)), false, 'centripetal', 0.5);
  function railClearance(samples = 600) {
    let min = Infinity, worst = null; const v = new THREE.Vector3();
    for (let i = 0; i <= samples; i++) {
      posCurve.getPoint(i / samples, v);
      for (const b of colliders) { const d = b.distanceToPoint(v); if (d < min) { min = d; worst = { t: +(i / samples).toFixed(3), at: v.toArray().map((n) => +n.toFixed(2)), box: [b.min.toArray().map((n) => +n.toFixed(2)), b.max.toArray().map((n) => +n.toFixed(2))] }; } }
    }
    return { min: +min.toFixed(3), worst };
  }
  const clearance = railClearance();

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    camera.aspect = w / h; camera.fov = camera.aspect < 0.75 ? 68 : camera.aspect < 1.2 ? 58 : 50; camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  /* state */
  let target = 0, prog = 0, lastMove = performance.now(), visible = true, running = true, raf = 0;
  let mouseX = 0, mouseY = 0, mx = 0, my = 0;
  const onPointer = (e) => { mouseX = e.clientX / window.innerWidth - 0.5; mouseY = e.clientY / window.innerHeight - 0.5; };
  window.addEventListener('pointermove', onPointer, { passive: true });
  const tmpV = new THREE.Vector3();
  const clock = new THREE.Timer(); clock.connect && clock.connect(document);
  let slowFrames = 0, scaleDown = 1;

  function applyTime(p) {
    const t = smooth(0.12, 0.92, p);           // 0 day, 0.5 golden hour, 1 night
    const night = smooth(0.5, 1, t), golden = 1 - Math.abs(t - 0.5) * 2;
    updateEnv(t);
    scene.environmentIntensity = lerp(1.0, 0.5, night);
    scene.backgroundIntensity = lerp(0.95, 0.7, night);
    sun.intensity = lerp(3.4, 0.0, smooth(0.35, 0.85, t));
    sun.color.setRGB(1, lerp(0.94, 0.66, golden), lerp(0.86, 0.42, golden));
    sun.position.set(14, lerp(18, 3, smooth(0, 0.85, t)), 10);
    moon.intensity = lerp(0, 0.35, night);
    hemi.intensity = lerp(0.5, 0.08, night);
    const lit = smooth(0.35, 0.75, t);
    M.bulb.emissiveIntensity = lerp(0.2, 9, lit);
    M.sign.emissiveIntensity = lerp(0, 0.9, lit);
    warm.forEach((L, i) => (L.intensity = lerp(0, lo ? 9 : 6, smooth(0.35 + i * 0.04, 0.8, t))));
    hallLight.intensity = lerp(5, 9, night);
    bloom.luminanceMaterial.threshold = lerp(0.92, 0.55, lit);
    bloom.intensity = lerp(0.45, 1.0, lit);
    scene.fog.color.setRGB(lerp(0.85, 0.06, night), lerp(0.79, 0.07, night), lerp(0.74, 0.1, night));
    scene.fog.density = lerp(0.008, 0.016, night);
    return night;
  }

  function poseAt(p, t, ox = 0, oy = 0) {
    posCurve.getPoint(p, camera.position);
    lookCurve.getPoint(p, lookTarget);
    camera.position.x += ox * 0.35; camera.position.y -= oy * 0.18;
    camera.lookAt(lookTarget);
    const open = smooth(0.03, 0.16, p);
    gateLeaves.forEach(({ pivot, s }) => (pivot.rotation.y = -s * open * 1.7));
    const night = applyTime(p);
    for (const k in protos) protos[k].update(t);
    return night;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible || !running) return;
    clock.update(); const dt = Math.min(0.05, clock.getDelta()); const t = clock.getElapsed();
    if (Math.abs(target - prog) > 0.3) prog = target; else prog += (target - prog) * (1 - Math.exp(-dt * 5));
    const p = clamp(prog, 0, 0.9999);
    if (Math.abs(target - prog) > 0.0005) lastMove = performance.now();
    mx += (mouseX - mx) * 0.05; my += (mouseY - my) * 0.05;
    const night = poseAt(p, t, mx, my);
    if (dof) { const want = performance.now() - lastMove > 650 ? 2.2 : 0; dof.bokehScale += (want - dof.bokehScale) * 0.08; }
    composer.render(dt);
    if (opts.onHotspots) {
      const w = canvas.clientWidth, h = canvas.clientHeight; const out = [];
      STOPS.forEach((s, i) => {
        tmpV.set(...s.anchor); const dist = tmpV.distanceTo(camera.position); tmpV.project(camera);
        const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 0.9 && Math.abs(tmpV.y) < 0.8 && dist < 22;
        out.push({ i, vis, x: ((tmpV.x + 1) / 2) * w, y: ((1 - tmpV.y) / 2) * h, dist });
      });
      opts.onHotspots(out, p, night);
    }
    if (dt > 0.034) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 90 && scaleDown > 0.6) { scaleDown -= 0.15; slowFrames = 0; renderer.setPixelRatio(Math.max(0.75, renderer.getPixelRatio() * 0.85)); resize(); }
  }
  onLoad(1);
  raf = requestAnimationFrame(frame);
  window.__walk = { clearance, colliders: colliders.length, tier };

  return {
    setProgress(v) { target = clamp(v); },
    setVisible(v) { visible = v; if (v) clock.update(); },
    renderAt(p, t) { running = false; target = prog = p; poseAt(clamp(p, 0, 0.9999), t); composer.render(1 / 30); },
    clearance,
    dispose() {
      running = false; cancelAnimationFrame(raf);
      ro.disconnect(); window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => { if (o.isMesh || o.isInstancedMesh) o.geometry && o.geometry.dispose(); });
      disposables.forEach((d) => { try { d.dispose(); } catch (e) { /* already gone */ } });
      if (envRT) envRT.dispose();
      pmrem.dispose(); composer.dispose(); renderer.dispose();
      try { renderer.forceContextLoss(); } catch (e) { /* fine */ }
    },
  };
}
