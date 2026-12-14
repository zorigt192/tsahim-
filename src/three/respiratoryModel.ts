import * as THREE from 'three';

export interface RespiratorySystem {
  group: THREE.Group;
  update: (dt: number, elapsed: number, active: boolean) => void;
  dispose: () => void;
}

export function createRespiratoryModel(isSoftwareGl: boolean): RespiratorySystem {
  const group = new THREE.Group();
  group.position.set(60, 4, 0);

  const disposablesGeo: THREE.BufferGeometry[] = [];
  const disposablesMat: THREE.Material[] = [];

  // Dark scientific studio enclosure around (60, 4, 0)
  const backdrop = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x051022,
      side: THREE.BackSide,
    })
  );
  disposablesGeo.push(backdrop.geometry);
  disposablesMat.push(backdrop.material);
  group.add(backdrop);

  // Subtle floor grid ring beneath anatomical model
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 2.95, 48),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = -3.3;
  disposablesGeo.push(baseRing.geometry);
  disposablesMat.push(baseRing.material);
  group.add(baseRing);

  // 0. Realistic Transparent 3D Human Body Shell (Torso, Shoulders, Neck & Head Silhouette)
  const bodyShellMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.14,
        roughness: 0.2,
        metalness: 0.1,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.15,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
  disposablesMat.push(bodyShellMat);

  // Sculpted Torso Profile via LatheGeometry
  const torsoProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -3.1),
    new THREE.Vector2(1.75, -3.05),
    new THREE.Vector2(1.68, -2.0),
    new THREE.Vector2(1.88, -1.1),
    new THREE.Vector2(2.38, 0.25),
    new THREE.Vector2(2.65, 1.35), // broad shoulders
    new THREE.Vector2(1.45, 2.05), // trapezius taper
    new THREE.Vector2(0.62, 2.38), // neck base
    new THREE.Vector2(0.58, 3.05), // upper neck
    new THREE.Vector2(0.01, 3.12),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 32);
  torsoGeo.scale(1.0, 1.0, 0.62);
  disposablesGeo.push(torsoGeo);

  const torsoMesh = new THREE.Mesh(torsoGeo, bodyShellMat);
  torsoMesh.renderOrder = 6;
  group.add(torsoMesh);

  // Sculpted Translucent Human Head
  const headGeo = new THREE.SphereGeometry(0.86, 24, 20);
  headGeo.scale(0.84, 1.12, 0.92);
  disposablesGeo.push(headGeo);
  const headMesh = new THREE.Mesh(headGeo, bodyShellMat);
  headMesh.position.set(0, 3.88, 0.05);
  headMesh.renderOrder = 6;
  group.add(headMesh);

  // Subtle anatomical ribcage wireframe guide rings inside torso
  const ribMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.18,
  });
  disposablesMat.push(ribMat);
  for (let r = 0; r < 5; r++) {
    const rad = 1.95 - r * 0.11;
    const ribGeo = new THREE.TorusGeometry(rad, 0.018, 6, 36);
    ribGeo.rotateX(Math.PI / 2);
    ribGeo.scale(1.0, 1.0, 0.56);
    disposablesGeo.push(ribGeo);
    const rib = new THREE.Mesh(ribGeo, ribMat);
    rib.position.y = 0.85 - r * 0.45;
    group.add(rib);
  }

  // 1. Trachea & Cartilage Rings extending cleanly toward nasal/oral airway
  const airwayMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.38,
    metalness: 0.1,
  });
  disposablesMat.push(airwayMat);

  const tracheaGeo = new THREE.CylinderGeometry(0.22, 0.25, 2.8, 16);
  disposablesGeo.push(tracheaGeo);
  const trachea = new THREE.Mesh(tracheaGeo, airwayMat);
  trachea.position.y = 2.15;
  group.add(trachea);

  const ringGeo = new THREE.TorusGeometry(0.255, 0.032, 8, 18);
  ringGeo.rotateX(Math.PI / 2);
  disposablesGeo.push(ringGeo);
  for (let r = 0; r < 11; r++) {
    const ring = new THREE.Mesh(ringGeo, airwayMat);
    ring.position.y = 0.95 + r * 0.24;
    group.add(ring);
  }

  // 2. Left & Right Bronchial Trees
  const branchCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.85, 0),
      new THREE.Vector3(-0.7, 0.35, 0),
      new THREE.Vector3(-1.35, -0.3, 0.05),
      new THREE.Vector3(-1.65, -0.95, 0.1),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, 0.35, 0),
      new THREE.Vector3(-1.05, 0.65, -0.1),
      new THREE.Vector3(-1.45, 0.85, 0),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.85, 0),
      new THREE.Vector3(0.7, 0.35, 0),
      new THREE.Vector3(1.35, -0.3, 0.05),
      new THREE.Vector3(1.65, -0.95, 0.1),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.7, 0.35, 0),
      new THREE.Vector3(1.05, 0.65, -0.1),
      new THREE.Vector3(1.45, 0.85, 0),
    ]),
  ];

  for (const curve of branchCurves) {
    const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.11, 10, false);
    disposablesGeo.push(tubeGeo);
    const branch = new THREE.Mesh(tubeGeo, airwayMat);
    group.add(branch);
  }

  // 3. Translucent Sculpted Left & Right Lung Lobes
  const lungProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -1.55),
    new THREE.Vector2(1.05, -1.45),
    new THREE.Vector2(1.18, -0.6),
    new THREE.Vector2(1.02, 0.4),
    new THREE.Vector2(0.68, 1.15),
    new THREE.Vector2(0.24, 1.55),
    new THREE.Vector2(0.01, 1.65),
  ];
  const lungGeo = new THREE.LatheGeometry(lungProfile, 24);
  lungGeo.scale(0.88, 1.0, 0.68);
  disposablesGeo.push(lungGeo);

  const lungMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.38,
        roughness: 0.25,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.36,
        roughness: 0.18,
        clearcoat: 1.0,
        depthWrite: false,
      });
  disposablesMat.push(lungMat);

  const leftLung = new THREE.Mesh(lungGeo, lungMat);
  leftLung.position.set(-1.18, -0.15, 0);
  leftLung.rotation.z = 0.08;
  leftLung.renderOrder = 4;
  group.add(leftLung);

  const rightLung = new THREE.Mesh(lungGeo, lungMat);
  rightLung.position.set(1.18, -0.15, 0);
  rightLung.rotation.z = -0.08;
  rightLung.renderOrder = 4;
  group.add(rightLung);

  // 4. Stylized Heart & Cardiovascular Vessels (Clean, non-graphic educational representation)
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: 0x9a3412,
    emissiveIntensity: 0.38,
    roughness: 0.35,
    metalness: 0.15,
  });
  const vesselMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.4,
    metalness: 0.15,
  });
  disposablesMat.push(heartMat, vesselMat);

  const heartGroup = new THREE.Group();
  heartGroup.position.set(0.18, -0.45, 0.28);

  const heartCoreGeo = new THREE.SphereGeometry(0.42, 18, 16);
  heartCoreGeo.scale(0.85, 1.15, 0.8);
  disposablesGeo.push(heartCoreGeo);
  const heartCore = new THREE.Mesh(heartCoreGeo, heartMat);
  heartGroup.add(heartCore);

  const aortaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.3, 0),
    new THREE.Vector3(0.05, 0.72, 0.05),
    new THREE.Vector3(-0.22, 0.78, -0.08),
    new THREE.Vector3(-0.26, 0.1, -0.18),
  ]);
  const aortaGeo = new THREE.TubeGeometry(aortaCurve, 18, 0.09, 10, false);
  disposablesGeo.push(aortaGeo);
  heartGroup.add(new THREE.Mesh(aortaGeo, vesselMat));
  group.add(heartGroup);

  // 5. Animated Polluted PM2.5 Particles inhaled from outside head -> trachea -> lungs & vessels
  const particleGeo = new THREE.SphereGeometry(0.058, 10, 8);
  const particleMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf97316,
    emissiveIntensity: 1.6,
  });
  disposablesGeo.push(particleGeo);
  disposablesMat.push(particleMat);

  const pathLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 3.85, 1.3),
    new THREE.Vector3(0, 3.7, 0.45),
    new THREE.Vector3(0, 2.2, 0),
    new THREE.Vector3(0, 1.0, 0),
    new THREE.Vector3(-0.65, 0.35, 0),
    new THREE.Vector3(-1.3, -0.45, 0.06),
    new THREE.Vector3(-0.35, -0.45, 0.22),
  ]);
  const pathRight = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 3.85, 1.3),
    new THREE.Vector3(0, 3.7, 0.45),
    new THREE.Vector3(0, 2.2, 0),
    new THREE.Vector3(0, 1.0, 0),
    new THREE.Vector3(0.65, 0.35, 0),
    new THREE.Vector3(1.3, -0.45, 0.06),
    new THREE.Vector3(0.35, -0.45, 0.22),
  ]);

  const tracerCount = 30;
  const tracers: { mesh: THREE.Mesh; offset: number; useLeft: boolean }[] = [];
  for (let i = 0; i < tracerCount; i++) {
    const m = new THREE.Mesh(particleGeo, particleMat);
    group.add(m);
    tracers.push({
      mesh: m,
      offset: i / tracerCount,
      useLeft: i % 2 === 0,
    });
  }

  const tmpPos = new THREE.Vector3();

  return {
    group,
    update: (_dt, elapsed, active) => {
      group.visible = active;
      if (!active) return;

      // Subtle breathing lung cycle & rhythmic heartbeat
      const breath = 1 + Math.sin(elapsed * 1.45) * 0.045;
      leftLung.scale.set(breath, 1 + (breath - 1) * 0.6, breath);
      rightLung.scale.set(breath, 1 + (breath - 1) * 0.6, breath);

      const beat = 1 + Math.pow(Math.max(0, Math.sin(elapsed * 3.8)), 6) * 0.09;
      heartGroup.scale.setScalar(beat);

      for (const tr of tracers) {
        const t = (elapsed * 0.24 + tr.offset) % 1;
        const curve = tr.useLeft ? pathLeft : pathRight;
        curve.getPointAt(t, tmpPos);
        tr.mesh.position.copy(tmpPos);
      }
    },
    dispose: () => {
      for (const g of disposablesGeo) g.dispose();
      for (const m of disposablesMat) m.dispose();
    },
  };
}
