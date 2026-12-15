import * as THREE from 'three';
import {
  createBuildingFacadeTexture,
  createRoadTexture,
  createSolarPanelTexture,
} from './proceduralTextures';

export interface CityWorld {
  root: THREE.Group;
  gerSmokeOrigins: THREE.Vector3[];
  plantSmokeOrigins: THREE.Vector3[];
  vehicleExhaustOrigins: THREE.Vector3[];
  wildfireOrigins: THREE.Vector3[];
  dustOrigins: THREE.Vector3[];
  fireGlowLight: THREE.PointLight;
  vehicles: {
    group: THREE.Group;
    bodyMat: THREE.MeshStandardMaterial;
    cabinMat: THREE.MeshStandardMaterial;
    laneZ: number;
    dir: 1 | -1;
    speed: number;
    baseColor: THREE.Color;
    evColor: THREE.Color;
  }[];
  windRotors: THREE.Group[];
  treesInstanced: THREE.InstancedMesh;
  treeBaseMatrices: THREE.Matrix4[];
  cleanGroup: THREE.Group;
  terrainMat: THREE.MeshStandardMaterial;
  riverMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function groundHeightAt(x: number, z: number): number {
  const valleyDist = Math.max(0, Math.abs(z) - 10);
  const northBoost = z < -10 ? 0.055 * Math.pow(Math.abs(z) - 10, 1.55) : 0;
  const southBoost = z > 12 ? 0.075 * Math.pow(z - 12, 1.52) : 0;
  const ridgeWave =
    Math.sin(x * 0.09 + 0.5) * Math.cos(z * 0.08) * Math.min(1, valleyDist / 16) * 2.6 +
    Math.sin(x * 0.21 - z * 0.14) * Math.min(1, valleyDist / 22) * 1.1;
  const flankLift = Math.max(0, Math.abs(x) - 34) * 0.16;
  return Math.max(0, northBoost + southBoost + ridgeWave + flankLift);
}

function buildCompositeGer(
  feltMat: THREE.MeshStandardMaterial,
  woodMat: THREE.MeshStandardMaterial,
  roofMat: THREE.MeshStandardMaterial,
  metalMat: THREE.MeshStandardMaterial
): THREE.Group {
  const ger = new THREE.Group();

  // 1. Foundation base ring
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.15, 0.12, 18), woodMat);
  base.position.y = 0.06;
  base.receiveShadow = true;
  ger.add(base);

  // 2. Cylindrical felt wall
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.72, 18), feltMat);
  wall.position.y = 0.48;
  wall.castShadow = true;
  wall.receiveShadow = true;
  ger.add(wall);

  // 3. Conical roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.14, 0.62, 18), roofMat);
  roof.position.y = 1.15;
  roof.castShadow = true;
  ger.add(roof);

  // 4. Toono crown ring
  const toono = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16), woodMat);
  toono.rotation.x = Math.PI / 2;
  toono.position.y = 1.44;
  ger.add(toono);

  // 5. Painted wooden door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.14), woodMat);
  door.position.set(0, 0.36, 1.02);
  ger.add(door);

  // 6. Stove chimney pipe
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.72, 8), metalMat);
  chimney.position.set(0.28, 1.56, -0.1);
  ger.add(chimney);

  return ger;
}

function buildCompositeTower(
  width: number,
  depth: number,
  height: number,
  facadeMat: THREE.MeshStandardMaterial,
  podiumMat: THREE.MeshStandardMaterial,
  trimMat: THREE.MeshStandardMaterial
): THREE.Group {
  const tower = new THREE.Group();

  // 1. Stone podium
  const podiumH = Math.min(1.6, height * 0.22);
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.12, podiumH, depth * 1.12),
    podiumMat
  );
  podium.position.y = podiumH / 2;
  podium.castShadow = true;
  podium.receiveShadow = true;
  tower.add(podium);

  // 2. Main shaft
  const shaftH = height - podiumH;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(width, shaftH, depth), facadeMat);
  shaft.position.y = podiumH + shaftH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  tower.add(shaft);

  // 3. Rooftop cornice rim
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.04, 0.18, depth * 1.04),
    trimMat
  );
  rim.position.y = height + 0.09;
  tower.add(rim);

  // 4. Rooftop mechanical unit
  const mech = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.45, 0.45, depth * 0.45),
    podiumMat
  );
  mech.position.y = height + 0.38;
  tower.add(mech);

  return tower;
}

function buildCompositeVehicle(
  bodyMat: THREE.MeshStandardMaterial,
  cabinMat: THREE.MeshStandardMaterial,
  wheelMat: THREE.MeshStandardMaterial,
  lightMat: THREE.MeshStandardMaterial,
  isBus: boolean
): THREE.Group {
  const v = new THREE.Group();
  const len = isBus ? 2.4 : 1.35;
  const w = isBus ? 0.68 : 0.58;
  const h = isBus ? 0.56 : 0.28;

  // 1. Chassis body
  const body = new THREE.Mesh(new THREE.BoxGeometry(len, h, w), bodyMat);
  body.position.y = 0.22 + h / 2;
  body.castShadow = true;
  v.add(body);

  // 2. Cabin / upper glass section
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(len * (isBus ? 0.88 : 0.56), isBus ? 0.34 : 0.22, w * 0.9),
    cabinMat
  );
  cabin.position.y = 0.22 + h + (isBus ? 0.12 : 0.11);
  v.add(cabin);

  // 3-6. Four wheels
  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelOffsets: [number, number][] = [
    [-len * 0.32, w * 0.5],
    [len * 0.32, w * 0.5],
    [-len * 0.32, -w * 0.5],
    [len * 0.32, -w * 0.5],
  ];
  for (const [wx, wz] of wheelOffsets) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(wx, 0.14, wz);
    v.add(wheel);
  }

  // 7. Front headlights strip
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, w * 0.72), lightMat);
  head.position.set(len * 0.5, 0.3, 0);
  v.add(head);

  return v;
}

export function buildCityWorld(maxAnisotropy: number): CityWorld {
  const root = new THREE.Group();
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];

  const facadeTex = createBuildingFacadeTexture(maxAnisotropy);
  const roadTex = createRoadTexture(maxAnisotropy);
  const solarTex = createSolarPanelTexture(maxAnisotropy);
  disposableTexs.push(facadeTex, roadTex, solarTex);

  // 1. Sculpted Valley & Surrounding Mountains Terrain
  const terrainGeo = new THREE.PlaneGeometry(140, 120, 96, 84);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = groundHeightAt(x, z);
    posAttr.setY(i, y);

    if (y > 6.5) {
      cTmp.setHex(0xe2e8f0); // snow-dusted mountain ridges
    } else if (y > 2.2) {
      cTmp.setHex(0x94a3b8); // foothills
    } else {
      cTmp.setHex(0x475569); // winter valley floor
    }
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  disposableGeos.push(terrainGeo);

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.05,
  });
  disposableMats.push(terrainMat);

  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  root.add(terrain);

  // 2. Tuul River winding through southern valley
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-60, 0.14, 9.2),
    new THREE.Vector3(-25, 0.14, 7.6),
    new THREE.Vector3(0, 0.14, 9.6),
    new THREE.Vector3(26, 0.14, 7.8),
    new THREE.Vector3(60, 0.14, 9.4),
  ]);
  const riverGeo = new THREE.TubeGeometry(riverCurve, 48, 1.35, 8, false);
  riverGeo.scale(1, 0.08, 1);
  disposableGeos.push(riverGeo);

  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.18,
    metalness: 0.35,
  });
  disposableMats.push(riverMat);

  const river = new THREE.Mesh(riverGeo, riverMat);
  river.receiveShadow = true;
  root.add(river);

  // 3. Paved City Avenues
  const roadGeo = new THREE.PlaneGeometry(3.2, 86);
  roadGeo.rotateX(-Math.PI / 2);
  roadGeo.rotateY(Math.PI / 2);
  disposableGeos.push(roadGeo);

  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.82,
    metalness: 0.06,
  });
  disposableMats.push(roadMat);

  const road1 = new THREE.Mesh(roadGeo, roadMat);
  road1.position.set(0, 0.06, 2.2);
  road1.receiveShadow = true;
  root.add(road1);

  const road2 = new THREE.Mesh(roadGeo, roadMat);
  road2.position.set(0, 0.06, -4.6);
  road2.receiveShadow = true;
  root.add(road2);

  // 4. Ger District on Northern Foothills (26 composite Gers)
  const feltMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88, metalness: 0.02 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8, metalness: 0.04 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72, metalness: 0.08 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.8 });
  disposableMats.push(feltMat, roofMat, woodMat, metalMat);

  const gerSmokeOrigins: THREE.Vector3[] = [];
  const dustOrigins: THREE.Vector3[] = [];

  for (let i = 0; i < 26; i++) {
    const gx = -24 + (i % 9) * 5.8 + ((i * 7) % 3) * 0.6;
    const gz = -11.5 - Math.floor(i / 9) * 3.8 - (i % 2) * 0.8;
    const gy = groundHeightAt(gx, gz);
    const ger = buildCompositeGer(feltMat, woodMat, roofMat, metalMat);
    ger.position.set(gx, gy, gz);
    ger.rotation.y = ((i * 1.3) % 0.6) - 0.3;
    root.add(ger);
    gerSmokeOrigins.push(new THREE.Vector3(gx + 0.28, gy + 1.92, gz - 0.1));
    if (i % 3 === 0) {
      dustOrigins.push(new THREE.Vector3(gx, gy + 0.2, gz + 1.6));
    }
  }

  // 5. Downtown Urban Skyline Towers
  const facadeMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    roughness: 0.35,
    metalness: 0.45,
  });
  const podiumMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.75,
    metalness: 0.15,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.7,
  });
  disposableMats.push(facadeMat, podiumMat, trimMat);

  const towerSpecs: [number, number, number, number, number][] = [
    [-12, -1.2, 2.2, 2.0, 5.4],
    [-8.5, -1.0, 2.6, 2.2, 7.8],
    [-4.8, -1.3, 2.4, 2.4, 9.6],
    [-1.2, -1.1, 3.0, 2.6, 11.4],
    [2.8, -1.4, 2.5, 2.2, 8.8],
    [6.4, -1.0, 2.8, 2.4, 10.2],
    [10.2, -1.2, 2.2, 2.0, 6.8],
    [14.0, -1.3, 2.4, 2.0, 5.2],
    [-10.5, 5.2, 2.0, 1.8, 4.8],
    [-6.2, 5.4, 2.4, 2.0, 6.4],
    [-2.0, 5.0, 2.6, 2.2, 7.2],
    [2.4, 5.3, 2.2, 2.0, 5.9],
    [6.8, 5.1, 2.4, 2.0, 6.6],
    [11.2, 5.2, 2.0, 1.8, 4.6],
    [-15.5, -7.8, 2.2, 1.8, 4.2],
    [-9.5, -7.9, 2.0, 1.8, 5.1],
    [4.5, -7.8, 2.2, 2.0, 5.5],
    [10.8, -7.9, 2.4, 1.8, 4.7],
  ];

  for (const [bx, bz, bw, bd, bh] of towerSpecs) {
    const by = groundHeightAt(bx, bz);
    const tower = buildCompositeTower(bw, bd, bh, facadeMat, podiumMat, trimMat);
    tower.position.set(bx, by, bz);
    root.add(tower);
  }

  // 6. Composite Thermal Power Plant (West-Southwest Industrial Zone)
  const plantGroup = new THREE.Group();
  const px = -22;
  const pz = 5.4;
  const py = groundHeightAt(px, pz);
  plantGroup.position.set(px, py, pz);

  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 3.8), podiumMat);
  hall.position.y = 1.3;
  hall.castShadow = true;
  hall.receiveShadow = true;
  plantGroup.add(hall);

  const boiler = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.8, 2.8), metalMat);
  boiler.position.set(-0.6, 1.9, 0);
  boiler.castShadow = true;
  plantGroup.add(boiler);

  const plantSmokeOrigins: THREE.Vector3[] = [];
  const stackOffsets = [-1.4, 1.4];
  for (const sx of stackOffsets) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 8.6, 14), podiumMat);
    stack.position.set(sx, 4.3, -0.4);
    stack.castShadow = true;
    plantGroup.add(stack);

    const warnBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.47, 0.85, 14),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.2 })
    );
    warnBand.position.set(sx, 7.8, -0.4);
    plantGroup.add(warnBand);

    plantSmokeOrigins.push(new THREE.Vector3(px + sx, py + 8.7, pz - 0.4));
  }

  // Hyperbolic cooling tower beside industrial complex
  const coolingTower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.75, 4.8, 16),
    podiumMat
  );
  coolingTower.position.set(4.5, 2.4, 0.2);
  coolingTower.castShadow = true;
  plantGroup.add(coolingTower);
  plantSmokeOrigins.push(new THREE.Vector3(px + 4.5, py + 4.9, pz + 0.2));

  root.add(plantGroup);

  // 6b. Construction Site with Composite Tower Crane (East Industrial Edge)
  const craneGroup = new THREE.Group();
  const cx = 18.5;
  const cz = 6.2;
  const cy = groundHeightAt(cx, cz);
  craneGroup.position.set(cx, cy, cz);

  const craneMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.4 });
  const earthDustMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.92 });
  disposableMats.push(craneMat, earthDustMat);

  const sitePad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 4.4), earthDustMat);
  sitePad.position.y = 0.1;
  craneGroup.add(sitePad);

  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.42, 7.6, 0.42), craneMat);
  mast.position.set(-1.4, 3.8, 0);
  mast.castShadow = true;
  craneGroup.add(mast);

  const jib = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.32, 0.36), craneMat);
  jib.position.set(1.2, 7.4, 0);
  craneGroup.add(jib);

  const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 0.6), podiumMat);
  counterWeight.position.set(-2.4, 7.3, 0);
  craneGroup.add(counterWeight);

  root.add(craneGroup);
  dustOrigins.push(new THREE.Vector3(cx, cy + 0.4, cz));

  // 6c. Agricultural Farmland Plots (Northeast Valley)
  const farmMat = new THREE.MeshStandardMaterial({ color: 0x785a3a, roughness: 0.95 });
  const cropRowMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 });
  disposableMats.push(farmMat, cropRowMat);

  const farmGroup = new THREE.Group();
  const fx = 22.5;
  const fz = -9.5;
  farmGroup.position.set(fx, groundHeightAt(fx, fz), fz);

  const fieldBed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 5.2), farmMat);
  fieldBed.position.y = 0.07;
  farmGroup.add(fieldBed);
  for (let r = -2; r <= 2; r++) {
    const row = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 0.35), cropRowMat);
    row.position.set(0, 0.18, r * 0.95);
    farmGroup.add(row);
  }
  root.add(farmGroup);
  dustOrigins.push(new THREE.Vector3(fx, groundHeightAt(fx, fz) + 0.3, fz));

  // 6d. Conifer Forest & Wildfire Zone (Northwest Mountain Foothills)
  const wildfireOrigins: THREE.Vector3[] = [];
  const forestGroup = new THREE.Group();
  const burntMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.8,
    roughness: 0.4,
  });
  disposableMats.push(burntMat, emberMat);

  const fTreeGeo = new THREE.ConeGeometry(0.6, 2.2, 7);
  fTreeGeo.translate(0, 1.1, 0);
  disposableGeos.push(fTreeGeo);

  for (let i = 0; i < 16; i++) {
    const wx = -29 + (i % 4) * 2.1;
    const wz = -15.5 - Math.floor(i / 4) * 2.0;
    const wy = groundHeightAt(wx, wz);
    const isBurning = i % 3 === 0;
    const tree = new THREE.Mesh(fTreeGeo, isBurning ? burntMat : cropRowMat);
    tree.position.set(wx, wy, wz);
    forestGroup.add(tree);
    if (isBurning) {
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), emberMat);
      ember.position.set(wx, wy + 0.45, wz);
      forestGroup.add(ember);
      wildfireOrigins.push(new THREE.Vector3(wx, wy + 1.0, wz));
    }
  }
  const fireGlowLight = new THREE.PointLight(0xf97316, 0, 22, 1.5);
  fireGlowLight.position.set(-26, groundHeightAt(-26, -18) + 2.5, -18);
  forestGroup.add(fireGlowLight);
  root.add(forestGroup);

  // 7. Vehicles along the main avenues
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.1 });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.9,
  });
  disposableMats.push(wheelMat, lightMat);

  const vehicleExhaustOrigins: THREE.Vector3[] = [];
  const vehicles: CityWorld['vehicles'] = [];
  for (let i = 0; i < 12; i++) {
    const isBus = i % 3 === 0;
    const baseColor = new THREE.Color(isBus ? 0x64748b : i % 2 === 0 ? 0x475569 : 0x94a3b8);
    const evColor = new THREE.Color(isBus ? 0x10b981 : 0x38bdf8);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: baseColor.clone(),
      roughness: 0.32,
      metalness: 0.55,
    });
    const cabinMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.8,
    });
    disposableMats.push(bodyMat, cabinMat);

    const vGroup = buildCompositeVehicle(bodyMat, cabinMat, wheelMat, lightMat, isBus);
    const laneZ = i % 2 === 0 ? 1.55 : 2.85;
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const vx = -34 + i * 6.2;
    vGroup.position.set(vx, 0.07, laneZ);
    if (dir === -1) vGroup.rotation.y = Math.PI;
    root.add(vGroup);
    if (i % 2 === 0) {
      vehicleExhaustOrigins.push(new THREE.Vector3(vx, 0.38, laneZ));
    }

    vehicles.push({
      group: vGroup,
      bodyMat,
      cabinMat,
      laneZ,
      dir,
      speed: isBus ? 3.8 : 5.2 + (i % 3) * 0.7,
      baseColor,
      evColor,
    });
  }

  // 8. Clean Energy, Green Infrastructure & Monitoring Stations (revealed in Scene 5–6)
  const cleanGroup = new THREE.Group();
  cleanGroup.visible = false;
  root.add(cleanGroup);

  const whiteSteelMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.65,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.2,
    metalness: 0.55,
  });
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.4,
    metalness: 0.3,
  });
  disposableMats.push(whiteSteelMat, solarMat, emeraldMat);

  // Wind turbines along southern sunlit ridge
  const windRotors: THREE.Group[] = [];
  const turbineCoords: [number, number][] = [
    [-26, 17],
    [-14, 18.5],
    [-2, 17.5],
    [10, 18.2],
    [22, 17.2],
  ];
  for (const [tx, tz] of turbineCoords) {
    const ty = groundHeightAt(tx, tz);
    const turbine = new THREE.Group();
    turbine.position.set(tx, ty, tz);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.35, 12), podiumMat);
    pad.position.y = 0.17;
    turbine.add(pad);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 7.6, 12), whiteSteelMat);
    mast.position.y = 3.9;
    mast.castShadow = true;
    turbine.add(mast);

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 1.35), whiteSteelMat);
    nacelle.position.set(0, 7.75, 0.15);
    turbine.add(nacelle);

    const rotor = new THREE.Group();
    rotor.position.set(0, 7.75, 0.85);
    for (let b = 0; b < 3; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.05), whiteSteelMat);
      blade.position.y = 1.55;
      bladeWrap.add(blade);
      rotor.add(bladeWrap);
    }
    turbine.add(rotor);
    windRotors.push(rotor);
    cleanGroup.add(turbine);
  }

  // Solar photovoltaic arrays on sunlit terrace
  for (let s = 0; s < 10; s++) {
    const sx = 18 + (s % 5) * 2.6;
    const sz = -7.2 - Math.floor(s / 5) * 2.6;
    const sy = groundHeightAt(sx, sz);

    const array = new THREE.Group();
    array.position.set(sx, sy, sz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.65, 8), metalMat);
    post.position.y = 0.32;
    array.add(post);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.35), solarMat);
    panel.position.y = 0.68;
    panel.rotation.x = 0.45;
    panel.castShadow = true;
    array.add(panel);
    cleanGroup.add(array);
  }

  // Air Quality Monitoring Stations (composite mast + louver sensor + solar cap)
  const stationCoords: [number, number][] = [
    [-14, 0.2],
    [0, 3.8],
    [15, 0.2],
  ];
  for (const [mx, mz] of stationCoords) {
    const my = groundHeightAt(mx, mz);
    const station = new THREE.Group();
    station.position.set(mx, my, mz);

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, 0.55), whiteSteelMat);
    cabinet.position.y = 0.5;
    station.add(cabinet);

    const sensorMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 8), metalMat);
    sensorMast.position.y = 1.8;
    station.add(sensorMast);

    const sensorHead = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 12), emeraldMat);
    sensorHead.position.y = 2.7;
    station.add(sensorHead);

    cleanGroup.add(station);
  }

  // 9. Instanced Green Trees along boulevards & hillsides (animated scale in Scene 5–6)
  const treeCount = 120;
  const treeGeo = new THREE.ConeGeometry(0.55, 1.85, 7);
  treeGeo.translate(0, 0.92, 0);
  disposableGeos.push(treeGeo);

  const treeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
  });
  disposableMats.push(treeMat);

  const treesInstanced = new THREE.InstancedMesh(treeGeo, treeMat, treeCount);
  treesInstanced.castShadow = true;
  const treeBaseMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();
  const treePalette = [0x059669, 0x10b981, 0x047857, 0x15803d];

  for (let i = 0; i < treeCount; i++) {
    let tx: number;
    let tz: number;
    if (i < 50) {
      // Boulevard green belts
      tx = -26 + (i % 25) * 2.2;
      tz = i < 25 ? 0.4 : 4.2;
    } else {
      // Foothill & river park belts
      const k = i - 50;
      tx = -30 + (k % 14) * 4.5 + (k % 3) * 0.8;
      tz = k % 2 === 0 ? 11.4 + Math.floor(k / 14) * 1.9 : -9.2 - Math.floor(k / 14) * 1.8;
    }
    const ty = groundHeightAt(tx, tz);
    const scale = 0.85 + ((i * 17) % 30) / 100;
    dummy.position.set(tx, ty, tz);
    dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();

    treeBaseMatrices.push(dummy.matrix.clone());
    treesInstanced.setMatrixAt(i, dummy.matrix);
    treesInstanced.setColorAt(i, new THREE.Color(treePalette[i % treePalette.length]));
  }
  treesInstanced.instanceMatrix.needsUpdate = true;
  if (treesInstanced.instanceColor) treesInstanced.instanceColor.needsUpdate = true;
  treesInstanced.computeBoundingSphere();
  cleanGroup.add(treesInstanced);

  // 10. Green Park Lawns along Tuul River & City Center (Scene 5-6)
  const parkMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.88,
    metalness: 0.02,
  });
  disposableMats.push(parkMat);
  const parkGeo = new THREE.PlaneGeometry(54, 4.4);
  parkGeo.rotateX(-Math.PI / 2);
  disposableGeos.push(parkGeo);

  const riverPark = new THREE.Mesh(parkGeo, parkMat);
  riverPark.position.set(0, 0.09, 12.2);
  riverPark.receiveShadow = true;
  cleanGroup.add(riverPark);

  const centralPark = new THREE.Mesh(parkGeo, parkMat);
  centralPark.position.set(0, 0.09, -9.8);
  centralPark.receiveShadow = true;
  cleanGroup.add(centralPark);

  return {
    root,
    gerSmokeOrigins,
    plantSmokeOrigins,
    vehicleExhaustOrigins,
    wildfireOrigins,
    dustOrigins,
    fireGlowLight,
    vehicles,
    windRotors,
    treesInstanced,
    treeBaseMatrices,
    cleanGroup,
    terrainMat,
    riverMat,
    dispose: () => {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}
