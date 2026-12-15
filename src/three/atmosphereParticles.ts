import * as THREE from 'three';
import { CityWorld } from './cityBuilder';
import { createSoftParticleTexture } from './proceduralTextures';

export interface AtmosphereSystem {
  smokePoints: THREE.Points;
  dustPoints: THREE.Points;
  wildfirePoints: THREE.Points;
  acidRainPoints: THREE.Points;
  volumetricCanopy: THREE.Group;
  greenhouseDome: THREE.Group;
  microCutaway: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    smogLevel: number,
    dustLevel: number,
    microActive: boolean,
    showGlobalMolecules: boolean,
    wildfireLevel: number,
    acidRainLevel: number,
    greenhouseLevel: number
  ) => void;
  dispose: () => void;
}

function createMicroLabelSprite(title: string, subtitle: string, accentHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(6, 16, 31, 0.9)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(12, 12, 488, 152, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 74);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '25px sans-serif';
    ctx.fillText(subtitle, 256, 124);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.2, 1.1, 1);
  return sprite;
}

function createBondCylinder(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  mat: THREE.Material
): { mesh: THREE.Mesh; geo: THREE.CylinderGeometry } {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(0.055, 0.055, len, 8);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return { mesh, geo };
}

export function createAtmosphereSystem(world: CityWorld): AtmosphereSystem {
  const spriteTex = createSoftParticleTexture();
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [spriteTex];

  // 1. Valley Smoke & Industrial Plumes
  const smokeCount = 560;
  const smokePositions = new Float32Array(smokeCount * 3);
  const smokeVelocities = new Float32Array(smokeCount * 3);
  const smokeLife = new Float32Array(smokeCount);
  const smokeMaxLife = new Float32Array(smokeCount);

  const allSmokeOrigins = [
    ...world.gerSmokeOrigins,
    ...world.plantSmokeOrigins,
    ...world.vehicleExhaustOrigins,
  ];

  const resetSmokeParticle = (i: number, initialPhase = false) => {
    const srcIdx = i % allSmokeOrigins.length;
    const origin = allSmokeOrigins[srcIdx];
    const isPlant =
      srcIdx >= world.gerSmokeOrigins.length &&
      srcIdx < world.gerSmokeOrigins.length + world.plantSmokeOrigins.length;
    const isExhaust = srcIdx >= world.gerSmokeOrigins.length + world.plantSmokeOrigins.length;

    smokePositions[i * 3] =
      origin.x + (Math.random() - 0.5) * (isPlant ? 0.55 : isExhaust ? 0.4 : 0.28);
    smokePositions[i * 3 + 1] = origin.y + (initialPhase ? Math.random() * 6.0 : 0);
    smokePositions[i * 3 + 2] =
      origin.z + (Math.random() - 0.5) * (isPlant ? 0.55 : isExhaust ? 0.4 : 0.28);

    smokeVelocities[i * 3] = (Math.random() - 0.3) * 0.72;
    smokeVelocities[i * 3 + 1] = isPlant
      ? 1.15 + Math.random() * 0.65
      : isExhaust
      ? 0.35 + Math.random() * 0.3
      : 0.68 + Math.random() * 0.48;
    smokeVelocities[i * 3 + 2] = 0.22 + (Math.random() - 0.5) * 0.52;

    smokeMaxLife[i] = isPlant ? 7.5 : isExhaust ? 4.2 : 6.0;
    smokeLife[i] = initialPhase ? Math.random() * smokeMaxLife[i] : 0;
  };

  for (let i = 0; i < smokeCount; i++) {
    resetSmokeParticle(i, true);
  }

  const smokeGeo = new THREE.BufferGeometry();
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3));
  disposableGeos.push(smokeGeo);

  const smokeMat = new THREE.PointsMaterial({
    map: spriteTex,
    color: 0x94a3b8,
    size: 3.6,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  disposableMats.push(smokeMat);
  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  smokePoints.frustumCulled = false;

  // 1b. Wildfire Smoke & Orange Ember Column (Scene 2 & Scene 5)
  const fireCount = 160;
  const firePos = new Float32Array(fireCount * 3);
  const fireLife = new Float32Array(fireCount);
  const resetFire = (i: number, init = false) => {
    const origins = world.wildfireOrigins.length
      ? world.wildfireOrigins
      : [new THREE.Vector3(-26, 2, -16)];
    const o = origins[i % origins.length];
    firePos[i * 3] = o.x + (Math.random() - 0.5) * 2.2;
    firePos[i * 3 + 1] = o.y + (init ? Math.random() * 10 : 0);
    firePos[i * 3 + 2] = o.z + (Math.random() - 0.5) * 2.2;
    fireLife[i] = init ? Math.random() * 5.0 : 0;
  };
  for (let i = 0; i < fireCount; i++) resetFire(i, true);
  const fireGeo = new THREE.BufferGeometry();
  fireGeo.setAttribute('position', new THREE.BufferAttribute(firePos, 3));
  disposableGeos.push(fireGeo);
  const fireMat = new THREE.PointsMaterial({
    map: spriteTex,
    color: 0xd97706,
    size: 3.8,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  disposableMats.push(fireMat);
  const wildfirePoints = new THREE.Points(fireGeo, fireMat);
  wildfirePoints.frustumCulled = false;

  // 1c. Volumetric Winter / Urban Smog Canopy
  const volumetricCanopy = new THREE.Group();
  const smogLayers: { mesh: THREE.Mesh; baseX: number; speed: number; mat: THREE.MeshBasicMaterial }[] = [];
  const layerGeo = new THREE.PlaneGeometry(58, 36);
  layerGeo.rotateX(-Math.PI / 2);
  disposableGeos.push(layerGeo);

  for (let l = 0; l < 4; l++) {
    const lMat = new THREE.MeshBasicMaterial({
      map: spriteTex,
      color: l % 2 === 0 ? 0x64748b : 0x94a3b8,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(lMat);
    const mesh = new THREE.Mesh(layerGeo, lMat);
    const bx = (l - 1.5) * 9;
    mesh.position.set(bx, 4.8 + l * 1.15, (l % 2 === 0 ? -1 : 1) * 2.5);
    volumetricCanopy.add(mesh);
    smogLayers.push({ mesh, baseX: bx, speed: 0.2 + l * 0.06, mat: lMat });
  }

  // 2. Road, Construction & Agricultural Dust Particles
  const dustCount = 260;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustPhase = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const origin =
      world.dustOrigins[i % Math.max(1, world.dustOrigins.length)] || new THREE.Vector3(0, 0.5, 0);
    dustPositions[i * 3] = origin.x + (Math.random() - 0.5) * 26;
    dustPositions[i * 3 + 1] = origin.y + Math.random() * 2.8;
    dustPositions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 14;
    dustPhase[i] = Math.random() * Math.PI * 2;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  disposableGeos.push(dustGeo);

  const dustMat = new THREE.PointsMaterial({
    map: spriteTex,
    color: 0xd97706,
    size: 1.25,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  disposableMats.push(dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.frustumCulled = false;

  // 2b. Acid Rain Particles (Scene 5 Environmental Consequences)
  const rainCount = 420;
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 48;
    rainPos[i * 3 + 1] = 1 + Math.random() * 18;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  disposableGeos.push(rainGeo);
  const rainMat = new THREE.PointsMaterial({
    color: 0xfbbf24,
    size: 0.24,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  disposableMats.push(rainMat);
  const acidRainPoints = new THREE.Points(rainGeo, rainMat);
  acidRainPoints.frustumCulled = false;

  // 2c. Greenhouse Thermal Trapping Layer (distinct visual for Climate Change vs Air Pollution)
  const greenhouseGroup = new THREE.Group();
  const domeGeo = new THREE.SphereGeometry(32, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.44);
  const domeMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.08,
    wireframe: true,
    depthWrite: false,
  });
  disposableGeos.push(domeGeo);
  disposableMats.push(domeMat);
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.position.y = -2;
  greenhouseGroup.add(domeMesh);

  // Infrared upward/trapped thermal rays
  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    transparent: true,
    opacity: 0.65,
  });
  disposableMats.push(rayMat);
  const irArrows: THREE.Mesh[] = [];
  const irGeo = new THREE.ConeGeometry(0.28, 1.3, 8);
  disposableGeos.push(irGeo);
  for (let i = 0; i < 8; i++) {
    const arrow = new THREE.Mesh(irGeo, rayMat);
    arrow.position.set(-16 + i * 4.5, 11 + (i % 2) * 2.2, (i % 3 - 1) * 6);
    arrow.rotation.x = Math.PI; // pointing back down (trapped heat)
    greenhouseGroup.add(arrow);
    irArrows.push(arrow);
  }
  greenhouseGroup.visible = false;

  // 3. Scene 3 Scientific 3D Cutaway: PM10, PM2.5 & 4 Major Gaseous Pollutants
  const microCutaway = new THREE.Group();
  microCutaway.position.set(0, 30, 0);

  const microBackdrop = new THREE.Mesh(
    new THREE.SphereGeometry(24, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x051022,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.95,
    })
  );
  disposableGeos.push(microBackdrop.geometry);
  disposableMats.push(microBackdrop.material);
  microCutaway.add(microBackdrop);

  // PM10 Hero Sphere
  const heroPm10Geo = new THREE.IcosahedronGeometry(0.88, 2);
  const heroPm10Mat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.78,
    metalness: 0.12,
  });
  disposableGeos.push(heroPm10Geo);
  disposableMats.push(heroPm10Mat);

  const heroPm10 = new THREE.Mesh(heroPm10Geo, heroPm10Mat);
  heroPm10.position.set(-4.3, 1.8, 1.8);
  microCutaway.add(heroPm10);

  const pm10Badge = createMicroLabelSprite('PM10', 'Том ширхэгт (10 мкм)', '#94a3b8');
  pm10Badge.position.set(-4.3, 3.25, 1.8);
  disposableMats.push(pm10Badge.material);
  if (pm10Badge.material.map) disposableTexs.push(pm10Badge.material.map);
  microCutaway.add(pm10Badge);

  // PM2.5 Hero Sphere (exact 1/4 diameter)
  const heroPm25Geo = new THREE.SphereGeometry(0.22, 20, 16);
  const heroPm25Mat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 1.55,
    roughness: 0.2,
    metalness: 0.1,
  });
  disposableGeos.push(heroPm25Geo);
  disposableMats.push(heroPm25Mat);

  const heroPm25 = new THREE.Mesh(heroPm25Geo, heroPm25Mat);
  heroPm25.position.set(-0.2, 1.8, 1.8);
  microCutaway.add(heroPm25);

  const pm25Badge = createMicroLabelSprite('PM2.5', 'Нарийн тоосонцор (2.5 мкм)', '#fb923c');
  pm25Badge.position.set(-0.2, 3.25, 1.8);
  disposableMats.push(pm25Badge.material);
  if (pm25Badge.material.map) disposableTexs.push(pm25Badge.material.map);
  microCutaway.add(pm25Badge);

  // 4 Gaseous Molecular Models (toggled in global documentary mode)
  const moleculesGroup = new THREE.Group();
  microCutaway.add(moleculesGroup);

  const atomGeo = new THREE.SphereGeometry(0.26, 18, 14);
  disposableGeos.push(atomGeo);

  const matNitrogen = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3, metalness: 0.2 });
  const matOxygen = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.2 });
  const matSulfur = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.2 });
  const matOzone = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const matCarbon = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.3 });
  const matBond = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.4 });
  disposableMats.push(matNitrogen, matOxygen, matSulfur, matOzone, matCarbon, matBond);

  const moleculeEntries: { grp: THREE.Group; baseY: number; phase: number }[] = [];

  const addTriatomic = (
    pos: [number, number, number],
    centerMat: THREE.Material,
    outerMat: THREE.Material,
    title: string,
    sub: string,
    accent: string,
    phase: number
  ) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    const pC = new THREE.Vector3(0, 0.12, 0);
    const pL = new THREE.Vector3(-0.56, -0.22, 0);
    const pR = new THREE.Vector3(0.56, -0.22, 0);

    const aC = new THREE.Mesh(atomGeo, centerMat);
    aC.position.copy(pC);
    const aL = new THREE.Mesh(atomGeo, outerMat);
    aL.scale.setScalar(0.84);
    aL.position.copy(pL);
    const aR = new THREE.Mesh(atomGeo, outerMat);
    aR.scale.setScalar(0.84);
    aR.position.copy(pR);

    const b1 = createBondCylinder(pC, pL, matBond);
    const b2 = createBondCylinder(pC, pR, matBond);
    disposableGeos.push(b1.geo, b2.geo);

    g.add(aC, aL, aR, b1.mesh, b2.mesh);

    const badge = createMicroLabelSprite(title, sub, accent);
    badge.position.set(0, -1.25, 0);
    disposableMats.push(badge.material);
    if (badge.material.map) disposableTexs.push(badge.material.map);
    g.add(badge);

    moleculesGroup.add(g);
    moleculeEntries.push({ grp: g, baseY: pos[1], phase });
  };

  // NO2 (top-right)
  addTriatomic([3.9, 1.8, 1.8], matNitrogen, matOxygen, 'NO₂', 'Азотын давхар исэл', '#60a5fa', 0.2);
  // SO2 (bottom-left)
  addTriatomic([-4.3, -1.5, 1.8], matSulfur, matOxygen, 'SO₂', 'Хүхрийн давхар исэл', '#facc15', 1.4);
  // O3 (bottom-center)
  addTriatomic([-0.2, -1.5, 1.8], matOzone, matOzone, 'O₃', 'Газрын түвшний озон', '#38bdf8', 2.6);

  // CO diatomic (bottom-right)
  const coGroup = new THREE.Group();
  coGroup.position.set(3.9, -1.5, 1.8);
  const pC = new THREE.Vector3(-0.36, 0, 0);
  const pO = new THREE.Vector3(0.36, 0, 0);
  const coC = new THREE.Mesh(atomGeo, matCarbon);
  coC.position.copy(pC);
  const coO = new THREE.Mesh(atomGeo, matOxygen);
  coO.position.copy(pO);
  const coBond = createBondCylinder(pC, pO, matBond);
  disposableGeos.push(coBond.geo);
  const coBadge = createMicroLabelSprite('CO', 'Нүүрстөрөгчийн дутуу исэл', '#f87171');
  coBadge.position.set(0, -1.25, 0);
  disposableMats.push(coBadge.material);
  if (coBadge.material.map) disposableTexs.push(coBadge.material.map);
  coGroup.add(coC, coO, coBond.mesh, coBadge);
  moleculesGroup.add(coGroup);
  moleculeEntries.push({ grp: coGroup, baseY: -1.5, phase: 3.7 });

  // Ambient floating PM10 & PM2.5 particles in background
  const pm10Geo = new THREE.IcosahedronGeometry(0.48, 0);
  disposableGeos.push(pm10Geo);
  const pm10Meshes: { mesh: THREE.Mesh; basePos: THREE.Vector3; speed: number; phase: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(pm10Geo, heroPm10Mat);
    const bx = ((i % 4) - 1.5) * 4.0 + (Math.random() - 0.5) * 1.4;
    const by = (Math.floor(i / 4) - 1.5) * 2.2 + (Math.random() - 0.5) * 0.8;
    const bz = -2.8 - Math.random() * 4.5;
    m.position.set(bx, by, bz);
    microCutaway.add(m);
    pm10Meshes.push({
      mesh: m,
      basePos: new THREE.Vector3(bx, by, bz),
      speed: 0.45 + (i % 5) * 0.1,
      phase: i * 0.7,
    });
  }

  const pm25Geo = new THREE.SphereGeometry(0.12, 14, 12);
  disposableGeos.push(pm25Geo);
  const pm25Count = 84;
  const pm25Inst = new THREE.InstancedMesh(pm25Geo, heroPm25Mat, pm25Count);
  const pm25Meta: { x: number; y: number; z: number; vx: number; phase: number }[] = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pm25Count; i++) {
    pm25Meta.push({
      x: (Math.random() - 0.5) * 16,
      y: (Math.random() - 0.5) * 8.5,
      z: -1.8 - Math.random() * 6.5,
      vx: 0.7 + Math.random() * 0.95,
      phase: Math.random() * Math.PI * 2,
    });
  }
  pm25Inst.frustumCulled = false;
  microCutaway.add(pm25Inst);

  const smogColorDirty = new THREE.Color(0x94a3b8);
  const smogColorAmber = new THREE.Color(0x64748b);
  const smogColorClean = new THREE.Color(0xe0f2fe);

  return {
    smokePoints,
    dustPoints,
    wildfirePoints,
    acidRainPoints,
    volumetricCanopy,
    greenhouseDome: greenhouseGroup,
    microCutaway,
    update: (
      dt,
      elapsed,
      smogLevel,
      dustLevel,
      microActive,
      showGlobalMolecules,
      wildfireLevel,
      acidRainLevel,
      greenhouseLevel
    ) => {
      smokeMat.opacity = Math.max(0.0, smogLevel * 0.58);
      smokeMat.color
        .copy(smogColorClean)
        .lerp(smogColorDirty, Math.min(1, smogLevel * 1.25))
        .lerp(smogColorAmber, Math.max(0, smogLevel - 0.5) * 0.35);

      const pos = smokeGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < smokeCount; i++) {
        smokeLife[i] += dt;
        if (smokeLife[i] >= smokeMaxLife[i]) {
          resetSmokeParticle(i, false);
          continue;
        }
        const idx3 = i * 3;
        const py = smokePositions[idx3 + 1];
        const ceiling = smogLevel > 0.35 ? 6.9 : 16.0;
        const vy = py > ceiling ? smokeVelocities[idx3 + 1] * 0.12 : smokeVelocities[idx3 + 1];
        smokePositions[idx3] += smokeVelocities[idx3] * dt;
        smokePositions[idx3 + 1] += vy * dt;
        smokePositions[idx3 + 2] += smokeVelocities[idx3 + 2] * dt;
      }
      pos.needsUpdate = true;

      // Wildfire smoke column
      fireMat.opacity = wildfireLevel * 0.62;
      world.fireGlowLight.intensity = wildfireLevel * (3.2 + Math.sin(elapsed * 8) * 0.8);
      if (wildfireLevel > 0.05) {
        const fPos = fireGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < fireCount; i++) {
          fireLife[i] += dt;
          if (fireLife[i] >= 5.0) {
            resetFire(i, false);
            continue;
          }
          firePos[i * 3] += dt * 1.3; // spreads eastward across region
          firePos[i * 3 + 1] += dt * 1.65;
          firePos[i * 3 + 2] += dt * 0.35;
        }
        fPos.needsUpdate = true;
      }

      // Volumetric winter/urban smog canopy
      volumetricCanopy.visible = smogLevel > 0.08 && !microActive;
      if (volumetricCanopy.visible) {
        for (let l = 0; l < smogLayers.length; l++) {
          const layer = smogLayers[l];
          layer.mat.opacity = Math.max(0, smogLevel * (0.24 - l * 0.03));
          layer.mesh.position.x = layer.baseX + Math.sin(elapsed * layer.speed + l) * 3.2;
        }
      }

      // Dust layer
      dustMat.opacity = dustLevel * 0.48;
      const dPos = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        dustPositions[i * 3] += dt * (1.25 + (i % 3) * 0.3);
        dustPositions[i * 3 + 1] += Math.sin(elapsed * 2 + dustPhase[i]) * dt * 0.35;
        if (dustPositions[i * 3] > 28) dustPositions[i * 3] = -28;
      }
      dPos.needsUpdate = true;

      // Acid rain layer
      acidRainPoints.visible = acidRainLevel > 0.05;
      rainMat.opacity = acidRainLevel * 0.72;
      if (acidRainPoints.visible) {
        const rPos = rainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < rainCount; i++) {
          rainPos[i * 3 + 1] -= dt * 15.5;
          rainPos[i * 3] += dt * 1.8;
          if (rainPos[i * 3 + 1] < 0.2) {
            rainPos[i * 3 + 1] = 18 + Math.random() * 2;
            rainPos[i * 3] = (Math.random() - 0.5) * 48;
          }
        }
        rPos.needsUpdate = true;
      }

      // Greenhouse thermal trapping dome
      greenhouseGroup.visible = greenhouseLevel > 0.05;
      if (greenhouseGroup.visible) {
        domeMat.opacity = greenhouseLevel * 0.14;
        rayMat.opacity = greenhouseLevel * 0.7;
        for (let i = 0; i < irArrows.length; i++) {
          irArrows[i].position.y = 10.5 - ((elapsed * 1.8 + i * 0.6) % 4.5);
        }
      }

      // Micro cutaway (Scene 3)
      microCutaway.visible = microActive;
      moleculesGroup.visible = showGlobalMolecules;
      if (microActive) {
        if (showGlobalMolecules) {
          heroPm10.position.set(-4.3, 1.8 + Math.sin(elapsed * 1.1) * 0.12, 1.8);
          pm10Badge.position.set(-4.3, 3.25, 1.8);
          heroPm25.position.set(-0.2, 1.8 + Math.sin(elapsed * 1.8) * 0.14, 1.8);
          pm25Badge.position.set(-0.2, 3.25, 1.8);
        } else {
          heroPm10.position.set(-2.2, 0.25 + Math.sin(elapsed * 1.1) * 0.12, 2.2);
          pm10Badge.position.set(-2.2, 1.85, 2.2);
          heroPm25.position.set(1.9, 0.25 + Math.sin(elapsed * 1.8) * 0.14, 2.2);
          pm25Badge.position.set(1.9, 1.6, 2.2);
        }

        heroPm10.rotation.y += dt * 0.45;
        heroPm10.rotation.x += dt * 0.25;

        for (const entry of moleculeEntries) {
          entry.grp.position.y = entry.baseY + Math.sin(elapsed * 1.3 + entry.phase) * 0.16;
        }

        for (const item of pm10Meshes) {
          item.mesh.rotation.x += dt * 0.35;
          item.mesh.rotation.y += dt * 0.45;
          item.mesh.position.y =
            item.basePos.y + Math.sin(elapsed * item.speed + item.phase) * 0.25 - 0.3;
        }
        for (let i = 0; i < pm25Count; i++) {
          const m = pm25Meta[i];
          m.x += m.vx * dt;
          if (m.x > 8.0) m.x = -8.0;
          const yy = m.y + Math.sin(elapsed * 1.4 + m.phase) * 0.35;
          dummy.position.set(m.x, yy, m.z);
          dummy.scale.setScalar(1.0);
          dummy.updateMatrix();
          pm25Inst.setMatrixAt(i, dummy.matrix);
        }
        pm25Inst.instanceMatrix.needsUpdate = true;
        pm25Inst.computeBoundingSphere();
      }
    },
    dispose: () => {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}
