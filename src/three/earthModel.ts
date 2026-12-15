import * as THREE from 'three';

export interface EarthSystem {
  group: THREE.Group;
  update: (dt: number, elapsed: number, active: boolean, cleanMode: boolean) => void;
  dispose: () => void;
}

function createEarthSurfaceTextures(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const w = 1024;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#0c2d48');
  oceanGrad.addColorStop(0.2, '#0b3b68');
  oceanGrad.addColorStop(0.5, '#0e4d82');
  oceanGrad.addColorStop(0.8, '#0b3b68');
  oceanGrad.addColorStop(1, '#0c2d48');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Ocean is smoother (darker roughness)
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, w, h);

  // Stylized photorealistic continent silhouettes (Americas, Eurasia, Africa, Australia)
  const continents: [number, number, number, number, string][] = [
    // North America
    [220, 140, 120, 75, '#2d5a3c'],
    [250, 195, 65, 50, '#4f6d42'],
    // South America
    [310, 315, 58, 92, '#285e3a'],
    [322, 355, 42, 48, '#3b6f47'],
    // Europe
    [535, 130, 68, 42, '#3d6944'],
    // Africa
    [545, 250, 76, 90, '#6a7848'],
    [548, 210, 68, 40, '#9c8657'], // Sahara ochre
    // Asia
    [680, 145, 165, 85, '#3b6440'],
    [710, 185, 95, 45, '#7c7852'], // Central Asian steppe & plateau
    [775, 210, 65, 45, '#2f5d3b'],
    // Australia
    [825, 345, 58, 38, '#93734d'],
    // Greenland
    [380, 65, 48, 30, '#cbd5e1'],
  ];

  for (const [cx, cy, rx, ry, col] of continents) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 2; a += 0.22) {
      const jitter = 0.82 + 0.25 * Math.sin(a * 5 + cx * 0.05) * Math.cos(a * 3 + cy * 0.03);
      const px = Math.cos(a) * rx * jitter;
      const py = Math.sin(a) * ry * jitter;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Land is rougher (brighter roughness)
    rCtx.save();
    rCtx.translate(cx, cy);
    rCtx.fillStyle = '#cfcfcf';
    rCtx.beginPath();
    for (let a = 0; a < Math.PI * 2; a += 0.22) {
      const jitter = 0.82 + 0.25 * Math.sin(a * 5 + cx * 0.05) * Math.cos(a * 3 + cy * 0.03);
      const px = Math.cos(a) * rx * jitter;
      const py = Math.sin(a) * ry * jitter;
      if (a === 0) rCtx.moveTo(px, py);
      else rCtx.lineTo(px, py);
    }
    rCtx.closePath();
    rCtx.fill();
    rCtx.restore();
  }

  // Polar ice caps
  const northCap = ctx.createLinearGradient(0, 0, 0, 48);
  northCap.addColorStop(0, '#f8fafc');
  northCap.addColorStop(1, 'rgba(248,250,252,0)');
  ctx.fillStyle = northCap;
  ctx.fillRect(0, 0, w, 48);

  const southCap = ctx.createLinearGradient(0, h - 55, 0, h);
  southCap.addColorStop(0, 'rgba(248,250,252,0)');
  southCap.addColorStop(1, '#f8fafc');
  ctx.fillStyle = southCap;
  ctx.fillRect(0, h - 55, w, 55);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

function createCloudTexture(isSmogOverlay: boolean): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const count = isSmogOverlay ? 36 : 95;
  for (let i = 0; i < count; i++) {
    const x = ((i * 73) % w);
    const y = isSmogOverlay
      ? 65 + ((i * 37) % 110) // mid-latitude industrial belts
      : 20 + ((i * 41) % (h - 40));
    const r = isSmogOverlay ? 24 + (i % 4) * 10 : 14 + (i % 5) * 9;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    if (isSmogOverlay) {
      grad.addColorStop(0, 'rgba(180, 140, 100, 0.55)');
      grad.addColorStop(0.55, 'rgba(120, 125, 138, 0.32)');
      grad.addColorStop(1, 'rgba(100, 116, 139, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      grad.addColorStop(0.6, 'rgba(226, 232, 240, 0.2)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function createEarthModel(): EarthSystem {
  const group = new THREE.Group();
  group.position.set(0, 96, 0);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];

  // Deep Space Enclosure & Starfield
  const starCount = 900;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const rad = 42 + Math.random() * 24;
    starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
    starPos[i * 3 + 2] = rad * Math.cos(phi);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 0.22,
    transparent: true,
    opacity: 0.85,
  });
  disposableGeos.push(starGeo);
  disposableMats.push(starMat);
  group.add(new THREE.Points(starGeo, starMat));

  // Local Sun Directional Highlight for Earth
  const spaceSun = new THREE.DirectionalLight(0xfffbeb, 2.4);
  spaceSun.position.set(22, 10, 18);
  group.add(spaceSun);

  const spaceFill = new THREE.AmbientLight(0x1e3a5f, 0.55);
  group.add(spaceFill);

  // Core Earth Sphere
  const { map, roughnessMap } = createEarthSurfaceTextures();
  disposableTexs.push(map, roughnessMap);

  const earthGeo = new THREE.SphereGeometry(7.2, 48, 36);
  const earthMat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    roughness: 0.85,
    metalness: 0.08,
  });
  disposableGeos.push(earthGeo);
  disposableMats.push(earthMat);

  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.rotation.y = -1.7; // Frame Eurasia & Pacific cleanly
  earthMesh.rotation.z = 0.16; // Axial tilt
  group.add(earthMesh);

  // Rotating Cloud Canopy
  const cloudTex = createCloudTexture(false);
  disposableTexs.push(cloudTex);
  const cloudGeo = new THREE.SphereGeometry(7.35, 40, 30);
  const cloudMat = new THREE.MeshStandardMaterial({
    map: cloudTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    roughness: 0.9,
  });
  disposableGeos.push(cloudGeo);
  disposableMats.push(cloudMat);
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  group.add(cloudMesh);

  // Regional Atmospheric Smog Layer (visible in Scene 1, disappears in Scene 7)
  const smogTex = createCloudTexture(true);
  disposableTexs.push(smogTex);
  const smogGeo = new THREE.SphereGeometry(7.44, 36, 26);
  const smogMat = new THREE.MeshBasicMaterial({
    map: smogTex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  disposableGeos.push(smogGeo);
  disposableMats.push(smogMat);
  const smogMesh = new THREE.Mesh(smogGeo, smogMat);
  group.add(smogMesh);

  // Blue Atmospheric Halo Rim
  const haloGeo = new THREE.SphereGeometry(7.85, 36, 26);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.18,
    side: THREE.BackSide,
    depthWrite: false,
  });
  disposableGeos.push(haloGeo);
  disposableMats.push(haloMat);
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  group.add(haloMesh);

  let smogOpacity = 0.75;

  return {
    group,
    update: (dt, _elapsed, active, cleanMode) => {
      group.visible = active;
      if (!active) return;

      earthMesh.rotation.y += dt * 0.055;
      cloudMesh.rotation.y += dt * 0.075;
      smogMesh.rotation.y += dt * 0.062;

      const targetSmog = cleanMode ? 0.0 : 0.78;
      smogOpacity = THREE.MathUtils.damp(smogOpacity, targetSmog, 2.5, dt);
      smogMat.opacity = smogOpacity;
      smogMesh.visible = smogOpacity > 0.02;
      haloMat.opacity = cleanMode ? 0.28 : 0.14;
    },
    dispose: () => {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}
