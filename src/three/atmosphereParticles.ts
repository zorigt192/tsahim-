import * as THREE from 'three';
import { CityWorld } from './cityBuilder';
import { createSoftParticleTexture } from './proceduralTextures';

export interface AtmosphereSystem {
  smokePoints: THREE.Points;
  dustPoints: THREE.Points;
  volumetricCanopy: THREE.Group;
  microCutaway: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    smogLevel: number,
    dustLevel: number,
    microActive: boolean
  ) => void;
  dispose: () => void;
}

function createMicroLabelSprite(title: string, subtitle: string, accentHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(6, 16, 31, 0.88)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(12, 12, 488, 152, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 76);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '26px sans-serif';
    ctx.fillText(subtitle, 256, 124);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.4, 1.18, 1);
  return sprite;
}

export function createAtmosphereSystem(world: CityWorld): AtmosphereSystem {
  const spriteTex = createSoftParticleTexture();
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [spriteTex];

  // 1. Valley Smoke & Inversion Canopy Particles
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

    smokePositions[i * 3] = origin.x + (Math.random() - 0.5) * (isPlant ? 0.55 : isExhaust ? 0.4 : 0.28);
    smokePositions[i * 3 + 1] = origin.y + (initialPhase ? Math.random() * 6.0 : 0);
    smokePositions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * (isPlant ? 0.55 : isExhaust ? 0.4 : 0.28);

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

  // 1b. Volumetric Winter Inversion Smog Layers (soft drifting gray clouds trapped over valley)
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

  // 2. Road & Soil Dust Particles (Scene 2 "Тоосжилт")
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

  // 3. Scene 3 Scientific 3D Cutaway: Accurate Relative Sizing (PM10 diameter = 4x PM2.5 diameter)
  const microCutaway = new THREE.Group();
  microCutaway.position.set(0, 30, 0);

  const microBackdrop = new THREE.Mesh(
    new THREE.SphereGeometry(22, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x051022,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.94,
    })
  );
  disposableGeos.push(microBackdrop.geometry);
  disposableMats.push(microBackdrop.material);
  microCutaway.add(microBackdrop);

  // Foreground Reference Scale Comparison Pair (Exact 4:1 diameter ratio)
  const heroPm10Geo = new THREE.IcosahedronGeometry(0.92, 2);
  const heroPm10Mat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.78,
    metalness: 0.12,
  });
  disposableGeos.push(heroPm10Geo);
  disposableMats.push(heroPm10Mat);

  const heroPm10 = new THREE.Mesh(heroPm10Geo, heroPm10Mat);
  heroPm10.position.set(-2.2, 0.25, 2.2);
  microCutaway.add(heroPm10);

  const pm10RingGeo = new THREE.TorusGeometry(1.16, 0.028, 8, 40);
  const pm10RingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
  disposableGeos.push(pm10RingGeo);
  disposableMats.push(pm10RingMat);
  const pm10Ring = new THREE.Mesh(pm10RingGeo, pm10RingMat);
  pm10Ring.position.copy(heroPm10.position);
  microCutaway.add(pm10Ring);

  const pm10Badge = createMicroLabelSprite('PM10', '10 мкм · Бүдүүн ширхэгт', '#38bdf8');
  pm10Badge.position.set(-2.2, 2.15, 2.2);
  disposableMats.push(pm10Badge.material);
  if (pm10Badge.material.map) disposableTexs.push(pm10Badge.material.map);
  microCutaway.add(pm10Badge);

  // Exact 1/4th diameter PM2.5 hero sphere (0.92 / 4 = 0.23 radius)
  const heroPm25Geo = new THREE.SphereGeometry(0.23, 20, 16);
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
  heroPm25.position.set(1.9, 0.25, 2.2);
  microCutaway.add(heroPm25);

  const pm25RingGeo = new THREE.TorusGeometry(0.42, 0.022, 8, 32);
  const pm25RingMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72 });
  disposableGeos.push(pm25RingGeo);
  disposableMats.push(pm25RingMat);
  const pm25Ring = new THREE.Mesh(pm25RingGeo, pm25RingMat);
  pm25Ring.position.copy(heroPm25.position);
  microCutaway.add(pm25Ring);

  const pm25Badge = createMicroLabelSprite('PM2.5', '2.5 мкм · 4 дахин жижиг', '#fb923c');
  pm25Badge.position.set(1.9, 1.75, 2.2);
  disposableMats.push(pm25Badge.material);
  if (pm25Badge.material.map) disposableTexs.push(pm25Badge.material.map);
  microCutaway.add(pm25Badge);

  // Ambient floating PM10 rough particles (radius 0.48)
  const pm10Geo = new THREE.IcosahedronGeometry(0.48, 0);
  disposableGeos.push(pm10Geo);
  const pm10Meshes: { mesh: THREE.Mesh; basePos: THREE.Vector3; speed: number; phase: number }[] = [];

  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(pm10Geo, heroPm10Mat);
    const bx = ((i % 4) - 1.5) * 3.6 + (Math.random() - 0.5) * 1.4;
    const by = (Math.floor(i / 4) - 1.5) * 2.1 + (Math.random() - 0.5) * 0.8;
    const bz = -2.2 - Math.random() * 4.5;
    m.position.set(bx, by, bz);
    microCutaway.add(m);
    pm10Meshes.push({
      mesh: m,
      basePos: new THREE.Vector3(bx, by, bz),
      speed: 0.45 + (i % 5) * 0.1,
      phase: i * 0.7,
    });
  }

  // Ambient floating PM2.5 glowing particles (radius 0.12 = exact 1/4th of 0.48)
  const pm25Geo = new THREE.SphereGeometry(0.12, 14, 12);
  disposableGeos.push(pm25Geo);
  const pm25Count = 84;
  const pm25Inst = new THREE.InstancedMesh(pm25Geo, heroPm25Mat, pm25Count);
  const pm25Meta: { x: number; y: number; z: number; vx: number; phase: number }[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < pm25Count; i++) {
    pm25Meta.push({
      x: (Math.random() - 0.5) * 14,
      y: (Math.random() - 0.5) * 7.5,
      z: -1.5 - Math.random() * 6.5,
      vx: 0.7 + Math.random() * 0.95,
      phase: Math.random() * Math.PI * 2,
    });
  }
  pm25Inst.frustumCulled = false;
  microCutaway.add(pm25Inst);

  // Subtle airflow guide ribbons
  const streamMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.25,
  });
  disposableMats.push(streamMat);
  for (let s = -2; s <= 2; s++) {
    const pts: THREE.Vector3[] = [];
    for (let t = -8; t <= 8; t += 1) {
      pts.push(new THREE.Vector3(t, s * 1.4 + Math.sin(t * 0.45 + s) * 0.35, -3.5 + (s % 2)));
    }
    const sGeo = new THREE.BufferGeometry().setFromPoints(pts);
    disposableGeos.push(sGeo);
    microCutaway.add(new THREE.Line(sGeo, streamMat));
  }

  const smogColorDirty = new THREE.Color(0x94a3b8);
  const smogColorAmber = new THREE.Color(0x64748b);
  const smogColorClean = new THREE.Color(0xe0f2fe);

  return {
    smokePoints,
    dustPoints,
    volumetricCanopy,
    microCutaway,
    update: (dt, elapsed, smogLevel, dustLevel, microActive) => {
      // Update valley smoke & plumes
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

      // Update volumetric winter gray smog canopy
      volumetricCanopy.visible = smogLevel > 0.08 && !microActive;
      if (volumetricCanopy.visible) {
        for (let l = 0; l < smogLayers.length; l++) {
          const layer = smogLayers[l];
          layer.mat.opacity = Math.max(0, smogLevel * (0.24 - l * 0.03));
          layer.mesh.position.x = layer.baseX + Math.sin(elapsed * layer.speed + l) * 3.2;
        }
      }

      // Update dust layer
      dustMat.opacity = dustLevel * 0.48;
      const dPos = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        dustPositions[i * 3] += dt * (1.25 + (i % 3) * 0.3);
        dustPositions[i * 3 + 1] += Math.sin(elapsed * 2 + dustPhase[i]) * dt * 0.35;
        if (dustPositions[i * 3] > 28) dustPositions[i * 3] = -28;
      }
      dPos.needsUpdate = true;

      // Update Scene 3 Micro Cutaway
      microCutaway.visible = microActive;
      if (microActive) {
        heroPm10.rotation.y += dt * 0.45;
        heroPm10.rotation.x += dt * 0.25;
        heroPm10.position.y = 0.25 + Math.sin(elapsed * 1.1) * 0.12;
        pm10Ring.position.y = heroPm10.position.y;

        heroPm25.position.y = 0.25 + Math.sin(elapsed * 1.8 + 1.2) * 0.16;
        pm25Ring.position.y = heroPm25.position.y;

        for (const item of pm10Meshes) {
          item.mesh.rotation.x += dt * 0.35;
          item.mesh.rotation.y += dt * 0.45;
          item.mesh.position.y =
            item.basePos.y + Math.sin(elapsed * item.speed + item.phase) * 0.25 - 0.3;
        }
        for (let i = 0; i < pm25Count; i++) {
          const m = pm25Meta[i];
          m.x += m.vx * dt;
          if (m.x > 7.5) m.x = -7.5;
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
