/* =========================================================
   3D scene: a security core (extruded shield inside a fresnel
   sphere and wireframe shell) wrapped in a network of 243
   connector nodes, orbit rings, data packets and a starfield.
   Scroll moves the core between sections; hovering a connector
   category lights up its nodes.
   ========================================================= */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function initScene(canvas, { reduced, CONNECTORS, catColor }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const DPR = Math.min(devicePixelRatio, 1.75);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(0x04060c, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060c, 0.035);
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 0, 22);

  const CYAN = new THREE.Color('#00e5ff');
  const VIOLET = new THREE.Color('#8b5cff');
  const MAGENTA = new THREE.Color('#ff3d9a');

  // Lights for the metal shield
  scene.add(new THREE.AmbientLight(0x223355, 1.2));
  const l1 = new THREE.PointLight(0x00e5ff, 60, 30); l1.position.set(4, 3, 5); scene.add(l1);
  const l2 = new THREE.PointLight(0x8b5cff, 60, 30); l2.position.set(-4, -2, 4); scene.add(l2);
  const l3 = new THREE.PointLight(0xff3d9a, 25, 30); l3.position.set(0, -4, -3); scene.add(l3);

  const root = new THREE.Group();   // moved per section
  const spin = new THREE.Group();   // continuous rotation + mouse
  root.add(spin);
  scene.add(root);

  /* ----- Shield core ----- */
  const s = new THREE.Shape();
  s.moveTo(0, 1.25);
  s.quadraticCurveTo(0.55, 1.0, 1.0, 1.05);
  s.lineTo(1.0, 0.2);
  s.quadraticCurveTo(0.95, -0.85, 0, -1.35);
  s.quadraticCurveTo(-0.95, -0.85, -1.0, 0.2);
  s.lineTo(-1.0, 1.05);
  s.quadraticCurveTo(-0.55, 1.0, 0, 1.25);
  const hole = new THREE.Path();
  hole.moveTo(0.14, -0.5);
  hole.lineTo(0.08, 0.117);
  hole.absarc(0, 0.3, 0.2, -1.159, Math.PI + 1.159, false);
  hole.lineTo(-0.14, -0.5);
  hole.closePath();
  s.holes.push(hole);
  const shieldGeo = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 4, curveSegments: 24 });
  shieldGeo.center();
  const shield = new THREE.Mesh(shieldGeo, new THREE.MeshStandardMaterial({ color: 0x0b1630, metalness: 0.85, roughness: 0.28, emissive: 0x00131c }));
  const shieldEdges = new THREE.LineSegments(new THREE.EdgesGeometry(shieldGeo, 25), new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.9 }));
  shield.add(shieldEdges);
  // glowing keyhole plug
  const keyGlow = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshBasicMaterial({ color: CYAN }));
  keyGlow.position.set(0, 0.3, 0); // behind the hole, visible through it
  shield.add(keyGlow);
  shield.scale.setScalar(0.95);
  spin.add(shield);

  // Fresnel energy sphere
  const fresnelMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    uniforms: { uTime: { value: 0 }, uA: { value: CYAN }, uB: { value: VIOLET } },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uA; uniform vec3 uB;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
        float scan = smoothstep(0.0, 0.04, abs(fract(vP.y * 1.2 - uTime * 0.25) - 0.5) - 0.46);
        vec3 c = mix(uA, uB, f);
        gl_FragColor = vec4(c * (f * 1.4 + scan * 0.25), f * 0.9 + scan * 0.08);
      }`,
  });
  const fresnel = new THREE.Mesh(new THREE.SphereGeometry(1.9, 64, 64), fresnelMat);
  spin.add(fresnel);

  // Wireframe geodesic shell
  const shell = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.35, 1)),
    new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.35 })
  );
  spin.add(shell);

  /* ----- Connector network: 243 nodes on a Fibonacci sphere ----- */
  const N = CONNECTORS.reduce((a, c) => a + c[2], 0);
  const R = 3.6;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cat = new Float32Array(N), size = new Float32Array(N), phase = new Float32Array(N);
  // Group nodes by category in contiguous latitude bands so a highlight reads as a region
  let idx = 0;
  const golden = Math.PI * (3 - Math.sqrt(5));
  CONNECTORS.forEach((c, ci) => {
    const color = new THREE.Color(catColor(ci));
    for (let k = 0; k < c[2]; k++, idx++) {
      const y = 1 - (idx / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * idx;
      pos.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], idx * 3);
      col.set([color.r, color.g, color.b], idx * 3);
      cat[idx] = ci;
      size[idx] = 0.9 + Math.random() * 0.9;
      phase[idx] = Math.random() * Math.PI * 2;
    }
  });
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  nodeGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  nodeGeo.setAttribute('aCat', new THREE.BufferAttribute(cat, 1));
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  const nodeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uHL: { value: -1 }, uHLmix: { value: 0 }, uPix: { value: DPR }, uDim: { value: 1 } },
    vertexShader: `
      attribute vec3 aColor; attribute float aCat; attribute float aSize; attribute float aPhase;
      uniform float uTime; uniform float uHL; uniform float uHLmix; uniform float uPix;
      varying vec3 vC; varying float vA;
      void main(){
        float on = 1.0 - step(0.5, abs(aCat - uHL));
        float k = mix(1.0, mix(0.35, 2.4, on), uHLmix);
        vec3 p = position * (1.0 + 0.025 * sin(uTime * 1.6 + aPhase) + on * uHLmix * 0.12);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * k * uPix * (34.0 / -mv.z) * (0.85 + 0.3 * sin(uTime * 2.3 + aPhase));
        gl_Position = projectionMatrix * mv;
        vC = aColor; vA = mix(1.0, mix(0.18, 1.0, on), uHLmix);
      }`,
    fragmentShader: `
      uniform float uDim; varying vec3 vC; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = pow(smoothstep(0.5, 0.0, d), 1.7);
        gl_FragColor = vec4(vC * (0.7 + a), a * vA * uDim);
      }`,
  });
  const nodes = new THREE.Points(nodeGeo, nodeMat);

  // Edges: each node to its 2 nearest neighbours, plus spokes to the core
  const v = (i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const lp = [], lc = [];
  for (let i = 0; i < N; i++) {
    const a = v(i);
    const near = [];
    for (let j = 0; j < N; j++) if (j !== i) near.push([a.distanceToSquared(v(j)), j]);
    near.sort((x, y) => x[0] - y[0]);
    for (let n = 0; n < 2; n++) {
      const b = v(near[n][1]);
      lp.push(a.x, a.y, a.z, b.x, b.y, b.z);
      lc.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2], col[i * 3], col[i * 3 + 1], col[i * 3 + 2]);
    }
    if (i % 9 === 0) {
      const c = a.clone().multiplyScalar(0.62);
      lp.push(a.x, a.y, a.z, c.x, c.y, c.z);
      lc.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2], 0, 0.3, 0.4);
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
  const network = new THREE.Group();
  network.add(nodes, lines);
  spin.add(network);

  /* ----- Orbit rings with travelling packets ----- */
  const rings = [];
  [[4.6, 0.9, 0.2, CYAN], [5.2, -0.5, 1.1, VIOLET], [5.8, 1.4, -0.6, MAGENTA]].forEach(([r, rx, rz, c], i) => {
    const g = new THREE.Group();
    g.rotation.set(rx, 0, rz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 220), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45 }));
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    // dashed tick marks
    const ticks = [];
    for (let k = 0; k < 72; k++) {
      const t = (k / 72) * Math.PI * 2;
      const r1 = r + (k % 6 === 0 ? 0.18 : 0.07);
      ticks.push(Math.cos(t) * r, 0, Math.sin(t) * r, Math.cos(t) * r1, 0, Math.sin(t) * r1);
    }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
    g.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.35 })));
    const packets = [];
    for (let k = 0; k < 3; k++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: c }));
      p.userData.off = (k / 3) * Math.PI * 2;
      g.add(p); packets.push(p);
    }
    rings.push({ g, r, packets, speed: 0.25 + i * 0.12, dir: i % 2 ? -1 : 1 });
    root.add(g);
  });

  /* ----- Starfield + dust ----- */
  const starN = 2600;
  const sp = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    const r = 18 + Math.random() * 60;
    const t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    sp.set([r * Math.sin(p) * Math.cos(t), r * Math.sin(p) * Math.sin(t), r * Math.cos(p)], i * 3);
  }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x8fb4ff, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false }));
  scene.add(stars);

  // Grid floor far below for depth
  const grid = new THREE.GridHelper(120, 80, 0x0a3a55, 0x0a1a2e);
  grid.position.y = -9;
  grid.material.transparent = true; grid.material.opacity = 0.35;
  scene.add(grid);

  /* ----- Post-processing ----- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.7, 0.5, 0.22);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ----- Section choreography ----- */
  // x, y, scale, dim, spread (network expansion), tiltX
  const STATES = {
    hero:        [3.9, 0.0, 0.82, 0.9, 0.0, 0.0],
    about:       [-3.6, 0.2, 0.8, 0.75, 0.0, 0.3],
    socpilot:    [3.9, -0.3, 0.7, 0.6, 0.15, -0.2],
    experience:  [-4.2, 0.0, 0.7, 0.55, 0.0, 0.4],
    projects:    [0.0, 0.0, 1.5, 0.32, 0.4, 0.0],
    connectors:  [3.4, 0.0, 1.05, 1.0, 0.25, 0.15],
    arsenal:     [-3.8, 0.0, 0.85, 0.55, 0.0, -0.3],
    contact:     [0.0, 0.4, 1.25, 0.8, 0.6, 0.0],
  };
  const sectionEls = Object.keys(STATES).map((id) => [id, document.getElementById(id)]).filter(([, el]) => el);
  const cur = { x: 3.3, y: 0, s: 1, dim: 1, spread: 0, tilt: 0 };
  let target = [...STATES.hero];
  const pickSection = () => {
    let best = 'hero', bestD = Infinity;
    const mid = innerHeight / 2;
    for (const [id, el] of sectionEls) {
      const r = el.getBoundingClientRect();
      if (r.top < mid && r.bottom > mid) { best = id; break; }
      const d = Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < bestD) { bestD = d; best = id; }
    }
    target = [...STATES[best]];
    if (innerWidth < 960) { target[0] = 0; target[2] *= 0.75; target[3] *= best === 'hero' ? 0.55 : 0.45; if (best === 'hero') target[1] = -1.6; }
  };
  addEventListener('scroll', pickSection, { passive: true });
  pickSection();

  /* ----- Interaction ----- */
  let hl = -1;
  addEventListener('conn-highlight', (e) => { hl = e.detail; if (hl >= 0) nodeMat.uniforms.uHL.value = hl; });
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

  const onResize = () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
    bloom.setSize(innerWidth, innerHeight);
    pickSection();
  };
  addEventListener('resize', onResize);

  /* ----- Loop ----- */
  const clock = new THREE.Clock();
  let camZ = 24, camTarget = 14;
  const speed = reduced ? 0.15 : 1;
  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const k = 1 - Math.pow(0.0025, dt); // frame-rate independent easing

    cur.x += (target[0] - cur.x) * k;
    cur.y += (target[1] - cur.y) * k;
    cur.s += (target[2] - cur.s) * k;
    cur.dim += (target[3] - cur.dim) * k;
    cur.spread += (target[4] - cur.spread) * k;
    cur.tilt += (target[5] - cur.tilt) * k;
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;

    root.position.set(cur.x, cur.y, 0);
    root.scale.setScalar(cur.s);
    root.rotation.x = cur.tilt;

    spin.rotation.y = t * 0.12 * speed + mouse.x * 0.5;
    spin.rotation.x = mouse.y * 0.3;
    shield.rotation.y = Math.sin(t * 0.6 * speed) * 0.6 - spin.rotation.y * 0.6;
    shield.position.y = Math.sin(t * 1.2 * speed) * 0.08;
    shell.rotation.y = -t * 0.2 * speed;
    shell.rotation.z = t * 0.07 * speed;
    network.scale.setScalar(1 + cur.spread * 0.35);
    network.rotation.y = t * 0.05 * speed;

    rings.forEach(({ g, r, packets, speed: sp2, dir }) => {
      g.rotation.y += dt * sp2 * 0.3 * dir * speed;
      packets.forEach((p) => {
        const a = t * sp2 * dir * speed + p.userData.off;
        p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      });
      g.children[0].material.opacity = 0.45 * cur.dim;
    });

    const hlTarget = hl >= 0 ? 1 : 0;
    nodeMat.uniforms.uHLmix.value += (hlTarget - nodeMat.uniforms.uHLmix.value) * k;
    nodeMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uDim.value = cur.dim;
    fresnelMat.uniforms.uTime.value = t;
    fresnel.material.opacity = cur.dim;
    lines.material.opacity = 0.16 * cur.dim * (1 - nodeMat.uniforms.uHLmix.value * 0.5);
    shell.material.opacity = 0.35 * cur.dim;
    bloom.strength = 0.35 + 0.4 * cur.dim;

    stars.rotation.y = t * 0.008;
    stars.rotation.x = scrollY * 0.00008;
    grid.position.z = (t * 1.2 * speed) % 1.5;

    camZ += (camTarget - camZ) * k * 0.6;
    camera.position.set(mouse.x * 0.6, -mouse.y * 0.4, camZ);
    camera.lookAt(0, 0, 0);

    composer.render();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    intro() { camTarget = 12.5; },
  };
}
