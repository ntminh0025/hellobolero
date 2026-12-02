import * as THREE from 'three';
import { ARTIFACTS } from '../data/museumLayout.js';
import {
  createDongSonDrumTextures,
  createSignTexture,
  createMetalSurfaceTextures,
  createWoodGrainTextures,
  createCanvasWeaveTextures,
  createMarbleTextures,
  createStencilTexture
} from './proceduralTextures.js';

// Bộ vật liệu PBR tái sử dụng giúp mô hình kim loại, gỗ, vải bạt, đá chân thực
function createMaterialLibrary() {
  const oliveArmor = createMetalSurfaceTextures('#4a5b3c', '#303b26', '#6c7f5b');
  const darkIron = createMetalSurfaceTextures('#35393c', '#1e2123', '#565d62');
  const bareAlum = createMetalSurfaceTextures('#c8d2d9', '#99a5ae', '#eef4f8');
  const vintagePaint = createMetalSurfaceTextures('#2b3137', '#1a1e22', '#4c5660');
  const woodOak = createWoodGrainTextures('#754728', '#4a2914');
  const woodBamboo = createWoodGrainTextures('#b89252', '#82622f');
  const canvasCloth = createCanvasWeaveTextures('#8c8264');
  const redVelvet = createCanvasWeaveTextures('#a61f18');
  const marbleBase = createMarbleTextures('#3c3229', '#5e5042');
  const marbleCap = createMarbleTextures('#52463a', '#706152');

  return {
    oliveArmorMat: new THREE.MeshStandardMaterial({
      map: oliveArmor.map,
      roughnessMap: oliveArmor.roughnessMap,
      bumpMap: oliveArmor.bumpMap,
      bumpScale: 0.018,
      roughness: 0.58,
      metalness: 0.45
    }),
    gunMetalMat: new THREE.MeshStandardMaterial({
      map: darkIron.map,
      roughnessMap: darkIron.roughnessMap,
      bumpMap: darkIron.bumpMap,
      bumpScale: 0.015,
      roughness: 0.42,
      metalness: 0.78
    }),
    alumMat: new THREE.MeshStandardMaterial({
      map: bareAlum.map,
      roughnessMap: bareAlum.roughnessMap,
      bumpMap: bareAlum.bumpMap,
      bumpScale: 0.012,
      roughness: 0.28,
      metalness: 0.88
    }),
    vintageCarMat: new THREE.MeshStandardMaterial({
      map: vintagePaint.map,
      roughnessMap: vintagePaint.roughnessMap,
      roughness: 0.28,
      metalness: 0.65
    }),
    chromeMat: new THREE.MeshStandardMaterial({
      color: 0xe6ecf0,
      roughness: 0.16,
      metalness: 0.94
    }),
    brassMat: new THREE.MeshStandardMaterial({
      color: 0xdba948,
      roughness: 0.28,
      metalness: 0.85
    }),
    oakMat: new THREE.MeshStandardMaterial({
      map: woodOak.map,
      bumpMap: woodOak.bumpMap,
      bumpScale: 0.022,
      roughness: 0.62,
      metalness: 0.06
    }),
    bambooMat: new THREE.MeshStandardMaterial({
      map: woodBamboo.map,
      bumpMap: woodBamboo.bumpMap,
      bumpScale: 0.018,
      roughness: 0.72,
      metalness: 0.04
    }),
    canvasMat: new THREE.MeshStandardMaterial({
      map: canvasCloth.map,
      bumpMap: canvasCloth.bumpMap,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.02
    }),
    velvetMat: new THREE.MeshStandardMaterial({
      map: redVelvet.map,
      bumpMap: redVelvet.bumpMap,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide
    }),
    tireMat: new THREE.MeshStandardMaterial({
      color: 0x202122,
      roughness: 0.88,
      metalness: 0.06
    }),
    marbleBodyMat: new THREE.MeshStandardMaterial({
      map: marbleBase.map,
      roughness: 0.48,
      metalness: 0.08
    }),
    marbleTopMat: new THREE.MeshStandardMaterial({
      map: marbleCap.map,
      roughness: 0.35,
      metalness: 0.1
    }),
    glassMat: new THREE.MeshStandardMaterial({
      color: 0x8bc1d6,
      roughness: 0.14,
      metalness: 0.35,
      transparent: true,
      opacity: 0.52
    })
  };
}

function createDioramaTray(width, depth, rimH, mats) {
  const tray = new THREE.Group();
  const wallT = 0.09;
  // Nền gỗ chắc chắn bên dưới sa bàn (đỉnh ở y = 0.04)
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, depth), mats.oakMat);
  bottom.position.y = 0.02;
  tray.add(bottom);

  const nRim = new THREE.Mesh(new THREE.BoxGeometry(width + wallT * 2, rimH, wallT), mats.oakMat);
  nRim.position.set(0, rimH / 2, -depth / 2 - wallT / 2);
  const sRim = new THREE.Mesh(new THREE.BoxGeometry(width + wallT * 2, rimH, wallT), mats.oakMat);
  sRim.position.set(0, rimH / 2, depth / 2 + wallT / 2);
  const wRim = new THREE.Mesh(new THREE.BoxGeometry(wallT, rimH, depth), mats.oakMat);
  wRim.position.set(-width / 2 - wallT / 2, rimH / 2, 0);
  const eRim = new THREE.Mesh(new THREE.BoxGeometry(wallT, rimH, depth), mats.oakMat);
  eRim.position.set(width / 2 + wallT / 2, rimH / 2, 0);

  tray.add(nRim, sRim, wRim, eRim);
  return tray;
}

function tagInteractive(obj, artifact) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData = {
        interactType: 'artifact',
        artifactId: artifact.id,
        label: artifact.name
      };
    }
  });
}

function createPedestal(artifact, mats) {
  const { width, depth, height } = artifact.pedestal;
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.16, depth + 0.3), mats.marbleBodyMat);
  base.position.y = 0.08;
  g.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height - 0.24, depth), mats.marbleBodyMat);
  body.position.y = 0.16 + (height - 0.24) / 2;
  g.add(body);

  const topRim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.05, depth + 0.08), mats.brassMat);
  topRim.position.y = height - 0.055;
  g.add(topRim);

  // Mặt đá tối ấm chống chói giúp hiện vật và sa bàn nổi bật tự nhiên
  const topPad = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.04, depth - 0.14), mats.marbleTopMat);
  topPad.position.y = height - 0.01;
  g.add(topPad);

  const plaqueTex = createSignTexture({
    title: artifact.name,
    subtitle: artifact.era,
    bg: '#24150e',
    border: '#e5b858',
    textColor: '#fff2d0',
    width: 1024,
    height: 220
  });
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(width * 0.9, 2.4), 0.48),
    new THREE.MeshBasicMaterial({ map: plaqueTex })
  );
  plaque.position.set(0, Math.min(height * 0.62, 0.56), depth / 2 + 0.015);
  g.add(plaque);

  return g;
}

function buildDongSonDrumModel(animatables) {
  const g = new THREE.Group();
  const { map, bumpMap } = createDongSonDrumTextures();

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xb0873c,
    roughness: 0.32,
    metalness: 0.86
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.04,
    roughness: 0.3,
    metalness: 0.82
  });

  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.98, 0.0),
    new THREE.Vector2(0.95, 0.25),
    new THREE.Vector2(0.76, 0.65),
    new THREE.Vector2(0.74, 1.0),
    new THREE.Vector2(1.06, 1.32),
    new THREE.Vector2(1.08, 1.46),
    new THREE.Vector2(0.0, 1.46)
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), bronzeMat);
  g.add(body);

  const topDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.085, 1.085, 0.03, 48), faceMat);
  topDisc.position.y = 1.465;
  g.add(topDisc);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 18, Math.PI), bronzeMat);
    ear.position.set(Math.cos(a) * 0.92, 1.08, Math.sin(a) * 0.92);
    ear.rotation.y = -a + Math.PI / 2;
    ear.rotation.z = -Math.PI / 2;
    g.add(ear);
  }

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const frog = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), bronzeMat);
    frog.scale.set(1.3, 0.72, 1.0);
    frog.position.set(Math.cos(a) * 0.96, 1.5, Math.sin(a) * 0.96);
    frog.rotation.y = -a;
    g.add(frog);
  }

  animatables.push((elapsed) => {
    g.rotation.y = elapsed * 0.14;
  });
  return g;
}

function buildMuseumMapModel(mats) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 2.0), mats.oakMat);
  board.position.y = 0.04;
  g.add(board);

  const scale = 0.021;
  const blocks = [
    { x: 0, z: 28, w: 28, d: 24, h: 12, color: 0xe3b859 },
    { x: -36, z: 26, w: 24, d: 24, h: 9.5, color: 0xb62a23 },
    { x: -36, z: -9, w: 24, d: 26, h: 10, color: 0x4b704e },
    { x: 2, z: -12, w: 32, d: 28, h: 11.5, color: 0x6f7e65 },
    { x: 40, z: -9, w: 24, d: 26, h: 10.5, color: 0x3b7d94 },
    { x: -19, z: 27, w: 10, d: 6, h: 6, color: 0x9c7640 },
    { x: -36, z: 9, w: 6, d: 10, h: 6, color: 0x9c7640 },
    { x: -19, z: -9, w: 10, d: 6, h: 6, color: 0x9c7640 },
    { x: 23, z: -9, w: 10, d: 6, h: 6, color: 0x9c7640 },
    { x: 40, z: 14, w: 6, d: 20, h: 6, color: 0x9c7640 },
    { x: 27, z: 27, w: 26, d: 6, h: 6, color: 0x9c7640 }
  ];

  for (const b of blocks) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(b.w * scale, b.h * scale, b.d * scale),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.35, metalness: 0.3 })
    );
    m.position.set((b.x - 2) * scale, 0.08 + (b.h * scale) / 2, (b.z - 6) * scale);
    g.add(m);
  }
  return g;
}

function buildBaDinhPodium(mats) {
  const g = new THREE.Group();
  const whiteWoodMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.58, metalness: 0.05 });

  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(3.2 - i * 0.22, 0.12, 2.2 - i * 0.2),
      mats.oakMat
    );
    step.position.y = 0.06 + i * 0.12;
    g.add(step);
  }

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.72, 1.5), whiteWoodMat);
  body.position.y = 0.72;
  g.add(body);

  const drape = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.56, 1.54), mats.velvetMat);
  drape.position.y = 0.65;
  g.add(drape);

  // Thảm đỏ bậc lên lễ đài
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.38, 0.65), mats.velvetMat);
  carpet.position.set(0, 0.2, 0.96);
  g.add(carpet);

  [-1.05, 1.05].forEach((x) => {
    [-0.58, 0.58].forEach((z) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.55, 14), mats.velvetMat);
      col.position.set(x, 1.48, z);
      g.add(col);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 14), mats.brassMat);
      collar.position.set(x, 1.05, z);
      g.add(collar);
    });
  });

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 1.85), whiteWoodMat);
  canopy.position.y = 2.26;
  g.add(canopy);

  const valance = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.2, 1.88), mats.velvetMat);
  valance.position.y = 2.12;
  g.add(valance);

  const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.26), mats.oakMat);
  lectern.position.set(0, 1.32, 0.55);
  g.add(lectern);

  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 10), mats.chromeMat);
  mic.position.set(0, 1.66, 0.55);
  g.add(mic);

  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), mats.brassMat);
  star.position.set(0, 2.45, 0.78);
  g.add(star);

  return g;
}

function buildMicLoudspeaker(mats) {
  const g = new THREE.Group();
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xa89266,
    roughness: 0.36,
    metalness: 0.76,
    side: THREE.DoubleSide
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.08, 24), mats.gunMetalMat);
  base.position.set(-0.22, 0.04, 0);
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.05, 16), mats.chromeMat);
  pole.position.set(-0.22, 0.56, 0);
  g.add(pole);

  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 20, Math.PI), mats.chromeMat);
  yoke.rotation.z = Math.PI;
  yoke.position.set(-0.22, 1.15, 0);
  g.add(yoke);

  const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.17, 18), mats.chromeMat);
  micBody.position.set(-0.22, 1.16, 0);
  g.add(micBody);

  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.07, 18), mats.gunMetalMat);
  standBase.position.set(0.32, 0.035, 0);
  g.add(standBase);

  const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.85, 14), mats.gunMetalMat);
  standStem.position.set(0.32, 0.46, 0);
  g.add(standStem);

  const hornPts = [
    new THREE.Vector2(0.05, 0),
    new THREE.Vector2(0.08, 0.22),
    new THREE.Vector2(0.22, 0.48),
    new THREE.Vector2(0.32, 0.62)
  ];
  const horn = new THREE.Mesh(new THREE.LatheGeometry(hornPts, 28), hornMat);
  horn.rotation.x = Math.PI / 2;
  horn.position.set(0.32, 0.94, -0.22);
  g.add(horn);

  return g;
}

function buildVintageCar1945(mats) {
  const g = new THREE.Group();

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.34, 1.05), mats.vintageCarMat);
  chassis.position.y = 0.36;
  g.add(chassis);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.38, 0.88), mats.vintageCarMat);
  hood.position.set(0.68, 0.62, 0);
  g.add(hood);

  // Vè bánh xe cong đặc trưng xe cổ 1940s
  [-0.5, 0.5].forEach((z) => {
    [0.82, -0.82].forEach((x) => {
      const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 16, 1, false, 0, Math.PI), mats.vintageCarMat);
      fender.rotation.x = Math.PI / 2;
      fender.rotation.z = -Math.PI / 2;
      fender.position.set(x, 0.28, z);
      g.add(fender);
    });
  });

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.52, 0.96), mats.vintageCarMat);
  cabin.position.set(-0.34, 0.76, 0);
  g.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.88), mats.glassMat);
  windshield.position.set(0.26, 0.78, 0);
  windshield.rotation.z = 0.25;
  g.add(windshield);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.56), mats.chromeMat);
  grille.position.set(1.18, 0.56, 0);
  g.add(grille);

  [-0.36, 0.36].forEach((z) => {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 14), mats.chromeMat);
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(1.14, 0.56, z);
    g.add(lamp);
  });

  [
    [0.82, 0.56],
    [0.82, -0.56],
    [-0.82, 0.56],
    [-0.82, -0.56]
  ].forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 22), mats.tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, 0.26, wz);
    g.add(tire);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.155, 16), mats.chromeMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.26, wz);
    g.add(hub);
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), mats.chromeMat);
  pole.position.set(1.12, 0.92, 0.38);
  g.add(pole);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.015), mats.velvetMat);
  flag.position.set(1.01, 1.02, 0.38);
  g.add(flag);

  return g;
}

function buildDienBienPhuTerrain(mats) {
  const g = new THREE.Group();
  const W = 3.7;
  const D = 2.7;

  // Khay gỗ bảo tàng bao quanh kín khít không hở mép đồi
  g.add(createDioramaTray(W, D, 0.26, mats));

  // Khối địa hình đóng kín (BoxGeometry nhiều phân đoạn chỉ nâng mặt đỉnh, thành bên dựng kín xuống đáy)
  const segX = 52;
  const segZ = 40;
  const geo = new THREE.BoxGeometry(W - 0.02, 0.5, D - 0.02, segX, 1, segZ);
  const pos = geo.attributes.position;
  const colors = [];

  const valleyCol = new THREE.Color(0x4f6838);
  const slopeCol = new THREE.Color(0x374f28);
  const ridgeCol = new THREE.Color(0x6c593c);
  const soilSideCol = new THREE.Color(0x473828);

  const sampleHeight = (x, z) => {
    const nx = x / (W * 0.5);
    const nz = z / (D * 0.5);
    const edgeFade = Math.max(0, 1 - Math.pow(Math.max(Math.abs(nx), Math.abs(nz)), 6));
    const dist = Math.sqrt((nx * 1.1) ** 2 + (nz * 1.15) ** 2);

    // Lòng chảo Mường Thanh bằng phẳng ở trung tâm (dist < 0.42), dãy núi bao quanh
    let h = 0.1;
    if (dist > 0.38) {
      const hill = (dist - 0.38) * 0.68;
      const ridges = Math.sin(x * 2.8 + 0.5) * Math.cos(z * 2.6) * 0.12 + Math.cos(x * 4.5 - z * 3.2) * 0.05;
      h += Math.max(0, hill + ridges) * (0.45 + 0.55 * edgeFade);
    }
    return Math.min(0.62, Math.max(0.09, h));
  };

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    if (y > 0) {
      const h = sampleHeight(x, z);
      pos.setY(i, h);
      const c = h < 0.16 ? valleyCol : h < 0.36 ? slopeCol : ridgeCol;
      colors.push(c.r, c.g, c.b);
    } else {
      pos.setY(i, 0.045);
      colors.push(soilSideCol.r, soilSideCol.g, soilSideCol.b);
    }
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.03 })
  );
  g.add(terrain);

  // Sông Nậm Rốm uốn lượn gọn bên trong lòng chảo
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.11, -1.18),
    new THREE.Vector3(0.14, 0.11, -0.45),
    new THREE.Vector3(-0.08, 0.11, 0.35),
    new THREE.Vector3(0.22, 0.11, 1.18)
  ]);
  const river = new THREE.Mesh(
    new THREE.TubeGeometry(riverCurve, 28, 0.042, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x357ca3, roughness: 0.25, metalness: 0.25 })
  );
  river.scale.y = 0.22;
  g.add(river);

  // Cầu Mường Thanh bắc qua sông Nậm Rốm
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.09), mats.gunMetalMat);
  bridge.position.set(0.03, 0.135, -0.04);
  g.add(bridge);

  // Đường băng sân bay Mường Thanh
  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.025, 0.92),
    new THREE.MeshStandardMaterial({ color: 0x6b6760, roughness: 0.82 })
  );
  runway.position.set(-0.28, 0.115, -0.08);
  g.add(runway);

  // La bàn đồng gắn gọn trên thành khay gỗ
  const compass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 16), mats.brassMat);
  compass.position.set(W / 2 - 0.22, 0.28, D / 2 + 0.045);
  g.add(compass);

  // Các cụm cứ điểm chiến dịch (Him Lam, Độc Lập, Đồi A1, Hầm Đờ Caxtơri)
  const nodes = [
    { x: 0.86, z: -0.76, color: 0xd9352b, isHQ: false },
    { x: -0.46, z: -0.88, color: 0xd9352b, isHQ: false },
    { x: 0.48, z: 0.36, color: 0xd9352b, isHQ: false },
    { x: -0.04, z: 0.08, color: 0xe3b848, isHQ: true }
  ];
  for (const n of nodes) {
    const ny = sampleHeight(n.x, n.z);
    const bunker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.1, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: n.color, roughness: 0.55 })
    );
    bunker.position.set(n.x, ny + 0.03, n.z);
    g.add(bunker);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), mats.brassMat);
    mast.position.set(n.x, ny + 0.15, n.z);
    g.add(mast);

    const pennant = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.06, 0.012),
      n.isHQ ? mats.brassMat : mats.velvetMat
    );
    pennant.position.set(n.x + 0.05, ny + 0.21, n.z);
    g.add(pennant);
  }

  return g;
}

function buildHowitzer105mm(mats) {
  const g = new THREE.Group();

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.38, 14), mats.oliveArmorMat);
  axle.rotation.x = Math.PI / 2;
  axle.position.set(0.25, 0.34, 0);
  g.add(axle);

  [-0.68, 0.68].forEach((z) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 24), mats.tireMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(0.25, 0.34, z);
    g.add(wheel);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.175, 16), mats.oliveArmorMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.25, 0.34, z);
    g.add(rim);

    // 6 bu-lông moay-ơ bánh pháo
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.19, 6), mats.gunMetalMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(0.25 + Math.cos(a) * 0.11, 0.34 + Math.sin(a) * 0.11, z);
      g.add(bolt);
    }
  });

  [-1, 1].forEach((side) => {
    const trail = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.1), mats.oliveArmorMat);
    trail.position.set(-0.62, 0.19, side * 0.42);
    trail.rotation.y = side * 0.34;
    trail.rotation.z = 0.15;
    g.add(trail);

    const spade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.14), mats.gunMetalMat);
    spade.position.set(-1.38, 0.1, side * 0.71);
    g.add(spade);
  });

  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.1), mats.oliveArmorMat);
  shield.position.set(0.34, 0.66, 0);
  shield.rotation.z = 0.18;
  g.add(shield);

  const recoil = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.85, 18), mats.oliveArmorMat);
  recoil.rotation.z = Math.PI / 2 - 0.25;
  recoil.position.set(0.38, 0.66, 0);
  g.add(recoil);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.08, 1.78, 20), mats.gunMetalMat);
  barrel.rotation.z = Math.PI / 2 - 0.25;
  barrel.position.set(0.76, 0.85, 0);
  g.add(barrel);

  // Hòm đạn gỗ & vỏ đạn đồng 105mm trưng bày bên cạnh
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.28), mats.oakMat);
  crate.position.set(-0.55, 0.11, 0.86);
  g.add(crate);

  for (let s = 0; s < 3; s++) {
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.32, 12), mats.brassMat);
    shell.position.set(-0.68 + s * 0.12, 0.16, 0.65);
    g.add(shell);
  }

  return g;
}

function buildCargoBicycle(mats) {
  const g = new THREE.Group();

  [-0.56, 0.56].forEach((x) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 12, 32), mats.tireMat);
    rim.position.set(x, 0.35, 0);
    g.add(rim);

    const metalRim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.012, 8, 28), mats.chromeMat);
    metalRim.position.set(x, 0.35, 0);
    g.add(metalRim);

    for (let s = 0; s < 8; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.58, 4), mats.chromeMat);
      spoke.position.set(x, 0.35, 0);
      spoke.rotation.z = (s / 8) * Math.PI;
      g.add(spoke);
    }

    // Chắn bùn
    const fender = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 6, 16, Math.PI * 0.9), mats.gunMetalMat);
    fender.position.set(x, 0.35, 0);
    fender.rotation.z = 0.2;
    g.add(fender);
  });

  const addBar = (p1, p2, r = 0.018, mat = mats.gunMetalMat) => {
    const curve = new THREE.LineCurve3(new THREE.Vector3(...p1), new THREE.Vector3(...p2));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, r, 8, false), mat);
    g.add(mesh);
  };

  addBar([-0.56, 0.35, 0], [-0.05, 0.35, 0]);
  addBar([-0.05, 0.35, 0], [-0.15, 0.82, 0]);
  addBar([-0.15, 0.82, 0], [0.35, 0.82, 0]);
  addBar([0.35, 0.82, 0], [-0.05, 0.35, 0]);
  addBar([0.35, 0.82, 0], [0.56, 0.35, 0]);
  addBar([-0.56, 0.35, 0], [-0.15, 0.78, 0]);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.14), mats.oakMat);
  saddle.position.set(-0.18, 0.88, 0);
  g.add(saddle);

  addBar([0.35, 0.82, 0], [0.32, 0.98, 0]);
  addBar([0.32, 0.98, -0.22], [0.32, 0.98, 0.22]);
  // Tay ngai tre dài gia cố
  addBar([0.32, 0.98, 0.18], [0.3, 1.5, 0.18], 0.018, mats.bambooMat);

  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.62), mats.bambooMat);
  rack.position.set(-0.22, 0.76, 0);
  g.add(rack);

  [-0.24, 0.24].forEach((z) => {
    const sack = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.42, 6, 14), mats.canvasMat);
    sack.rotation.z = Math.PI / 2;
    sack.position.set(-0.24, 0.62, z);
    g.add(sack);
  });

  const topSack = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.46, 6, 14), mats.canvasMat);
  topSack.rotation.z = Math.PI / 2;
  topSack.position.set(-0.24, 0.92, 0);
  g.add(topSack);

  return g;
}

function buildMilitaryTruck({ isZil = false, mats }) {
  const g = new THREE.Group();

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 0.95), mats.gunMetalMat);
  frame.position.y = 0.34;
  g.add(frame);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.88), mats.oliveArmorMat);
  hood.position.set(0.96, 0.64, 0);
  g.add(hood);

  // Lưới tản nhiệt nan kim loại
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), mats.gunMetalMat);
    slat.position.set(1.4, 0.64, i * 0.12);
    g.add(slat);
  }

  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.76, 0.96), mats.oliveArmorMat);
  cab.position.set(0.24, 0.84, 0);
  g.add(cab);

  const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.84), mats.glassMat);
  win.position.set(0.61, 0.98, 0);
  g.add(win);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.35, 1.06), mats.oakMat);
  bed.position.set(-0.88, 0.62, 0);
  g.add(bed);

  const tarp = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 1.54, 16, 1, false, 0, Math.PI), mats.canvasMat);
  tarp.rotation.z = Math.PI / 2;
  tarp.rotation.y = Math.PI / 2;
  tarp.position.set(-0.88, 0.78, 0);
  g.add(tarp);

  const xs = isZil ? [0.95, -0.58, -1.24] : [0.92, -0.92];
  xs.forEach((wx) => {
    [-0.5, 0.5].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 20), mats.tireMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.28, wz);
      g.add(wheel);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.175, 12), mats.oliveArmorMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.28, wz);
      g.add(hub);
    });
  });

  [-0.32, 0.32].forEach((z) => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe9ab })
    );
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(1.4, 0.58, z);
    g.add(lamp);
  });

  return g;
}

function buildTankT54(animatables, mats) {
  const g = new THREE.Group();

  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.46, 1.34), mats.oliveArmorMat);
  lowerHull.position.y = 0.5;
  g.add(lowerHull);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 1.48), mats.oliveArmorMat);
  upperDeck.position.set(-0.08, 0.78, 0);
  g.add(upperDeck);

  const glacis = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 1.42), mats.oliveArmorMat);
  glacis.position.set(1.24, 0.62, 0);
  glacis.rotation.z = -0.45;
  g.add(glacis);

  const wheelXs = [1.05, 0.46, 0.0, -0.46, -0.96];
  [-0.7, 0.7].forEach((z) => {
    const trackBelt = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.5, 0.24), mats.gunMetalMat);
    trackBelt.position.set(0, 0.32, z);
    g.add(trackBelt);

    wheelXs.forEach((wx) => {
      const roadWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.27, 18), mats.oliveArmorMat);
      roadWheel.rotation.x = Math.PI / 2;
      roadWheel.position.set(wx, 0.27, z);
      g.add(roadWheel);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.285, 10), mats.gunMetalMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.27, z);
      g.add(hub);
    });
  });

  const turret = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.oliveArmorMat);
  turret.scale.set(1.25, 0.72, 1.05);
  turret.position.set(0.08, 0.88, 0);
  g.add(turret);

  // Số hiệu 843 hai bên tháp pháo
  const numTex = createStencilTexture('843', '#425236', '#f7f2dc');
  [-0.71, 0.71].forEach((z) => {
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.18),
      new THREE.MeshBasicMaterial({ map: numTex })
    );
    badge.position.set(0.05, 1.12, z);
    badge.rotation.y = z > 0 ? 0 : Math.PI;
    g.add(badge);
  });

  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.38), mats.oliveArmorMat);
  mantlet.position.set(0.86, 1.08, 0);
  g.add(mantlet);

  const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 2.25, 18), mats.oliveArmorMat);
  gun.rotation.z = Math.PI / 2;
  gun.position.set(1.9, 1.1, 0);
  g.add(gun);

  const boreEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 18), mats.oliveArmorMat);
  boreEvac.rotation.z = Math.PI / 2;
  boreEvac.position.set(2.72, 1.1, 0);
  g.add(boreEvac);

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.14, 16), mats.oliveArmorMat);
  cupola.position.set(-0.08, 1.38, 0.24);
  g.add(cupola);

  // Khúc gỗ cứu lầy sau thân xe đặc trưng T-54
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.38, 12), mats.oakMat);
  log.rotation.x = Math.PI / 2;
  log.position.set(-1.35, 0.65, 0);
  g.add(log);

  [-0.36, 0.36].forEach((z) => {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.52, 14), mats.oliveArmorMat);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(-1.38, 0.88, z);
    g.add(drum);
  });

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.82, 8), mats.gunMetalMat);
  mast.position.set(-0.22, 1.65, -0.25);
  g.add(mast);

  const flagGroup = new THREE.Group();
  flagGroup.position.set(-0.22, 1.9, -0.25);
  const topHalf = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.14), mats.velvetMat);
  topHalf.position.set(-0.23, 0.07, 0);
  const botHalf = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1d68b2, roughness: 0.65, side: THREE.DoubleSide })
  );
  botHalf.position.set(-0.23, -0.07, 0);
  const starFront = new THREE.Mesh(new THREE.CircleGeometry(0.055, 5), mats.brassMat);
  starFront.position.set(-0.23, 0, 0.014);
  const starBack = new THREE.Mesh(new THREE.CircleGeometry(0.055, 5), mats.brassMat);
  starBack.rotation.y = Math.PI;
  starBack.position.set(-0.23, 0, -0.014);
  flagGroup.add(topHalf, botHalf, starFront, starBack);
  g.add(flagGroup);

  animatables.push((elapsed) => {
    flagGroup.rotation.y = Math.sin(elapsed * 3.5) * 0.14;
  });

  return g;
}

function buildMig21(mats) {
  const g = new THREE.Group();
  const greenCone = new THREE.MeshStandardMaterial({ color: 0x356940, roughness: 0.45, metalness: 0.25 });
  const starMat = new THREE.MeshStandardMaterial({ color: 0xd9251d, roughness: 0.4 });

  const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.25, 14), mats.gunMetalMat);
  pylon.position.y = 0.62;
  g.add(pylon);

  const jet = new THREE.Group();
  jet.position.y = 1.32;
  jet.rotation.z = 0.18;
  jet.rotation.x = -0.1;

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 3.0, 24), mats.alumMat);
  fuselage.rotation.z = Math.PI / 2;
  jet.add(fuselage);

  const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 10, 22), mats.chromeMat);
  intakeRing.rotation.y = Math.PI / 2;
  intakeRing.position.x = 1.5;
  jet.add(intakeRing);

  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 18), greenCone);
  noseCone.rotation.z = -Math.PI / 2;
  noseCone.position.x = 1.56;
  jet.add(noseCone);

  // Ống pitot mũi máy bay
  const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.38, 8), mats.chromeMat);
  pitot.rotation.z = Math.PI / 2;
  pitot.position.set(1.75, -0.14, 0);
  jet.add(pitot);

  // Số hiệu 4324 trên mũi MiG-21
  const codeTex = createStencilTexture('4324', '#c8d2d9', '#c9221c');
  [-0.22, 0.22].forEach((z) => {
    const code = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.14), new THREE.MeshBasicMaterial({ map: codeTex }));
    code.position.set(1.05, 0.02, z);
    code.rotation.y = z > 0 ? 0 : Math.PI;
    jet.add(code);
  });

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), mats.glassMat);
  canopy.scale.set(2.2, 0.75, 0.78);
  canopy.position.set(0.62, 0.21, 0);
  jet.add(canopy);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.45, 0.15);
  wingShape.lineTo(-0.85, 1.22);
  wingShape.lineTo(-1.05, 1.22);
  wingShape.lineTo(-1.05, 0.15);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.035, bevelEnabled: false });
  const rightWing = new THREE.Mesh(wingGeo, mats.alumMat);
  rightWing.rotation.x = Math.PI / 2;
  rightWing.position.y = 0.01;
  jet.add(rightWing);

  const leftWing = new THREE.Mesh(wingGeo, mats.alumMat);
  leftWing.rotation.x = -Math.PI / 2;
  leftWing.position.y = -0.025;
  jet.add(leftWing);

  // Giá treo tên lửa đối không dưới hai cánh
  [-0.68, 0.68].forEach((z) => {
    const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 10), mats.chromeMat);
    missile.rotation.z = Math.PI / 2;
    missile.position.set(-0.45, -0.08, z);
    jet.add(missile);
  });

  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.65, 0.18);
  tailShape.lineTo(-1.35, 0.85);
  tailShape.lineTo(-1.55, 0.85);
  tailShape.lineTo(-1.42, 0.18);
  tailShape.closePath();
  const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.03, bevelEnabled: false }), mats.alumMat);
  tail.position.z = -0.015;
  jet.add(tail);

  [-0.225, 0.225].forEach((z) => {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 14), starMat);
    ins.rotation.x = Math.PI / 2;
    ins.position.set(-0.2, 0.04, z);
    jet.add(ins);
  });

  g.add(jet);
  return g;
}

function buildUH1Helicopter(animatables, mats) {
  const g = new THREE.Group();

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.95, 12), mats.gunMetalMat);
  stand.position.y = 0.48;
  g.add(stand);

  const heli = new THREE.Group();
  heli.position.y = 1.15;
  heli.rotation.z = -0.08;

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.72), mats.oliveArmorMat);
  heli.add(body);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), mats.oliveArmorMat);
  nose.scale.set(1.25, 0.76, 0.96);
  nose.position.set(0.84, -0.03, 0);
  heli.add(nose);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.68), mats.glassMat);
  windshield.position.set(0.76, 0.06, 0);
  windshield.rotation.z = -0.35;
  heli.add(windshield);

  // Động cơ & ống xả turbine trên nóc
  const engineCowling = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.75, 14), mats.oliveArmorMat);
  engineCowling.rotation.z = Math.PI / 2;
  engineCowling.position.set(-0.22, 0.34, 0);
  heli.add(engineCowling);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.28, 12), mats.gunMetalMat);
  exhaust.rotation.z = Math.PI / 2;
  exhaust.position.set(-0.68, 0.34, 0);
  heli.add(exhaust);

  const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.55, 14), mats.oliveArmorMat);
  tailBoom.rotation.z = Math.PI / 2;
  tailBoom.position.set(-1.45, 0.12, 0);
  heli.add(tailBoom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.05), mats.oliveArmorMat);
  tailFin.position.set(-2.12, 0.3, 0);
  tailFin.rotation.z = 0.3;
  heli.add(tailFin);

  [-0.36, 0.36].forEach((z) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.65, 10), mats.gunMetalMat);
    skid.rotation.z = Math.PI / 2;
    skid.position.set(0.18, -0.48, z);
    heli.add(skid);

    [-0.32, 0.46].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), mats.gunMetalMat);
      strut.position.set(sx, -0.34, z * 0.85);
      heli.add(strut);
    });
  });

  const rotorHub = new THREE.Group();
  rotorHub.position.set(0.05, 0.44, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.25, 12), mats.gunMetalMat);
  rotorHub.add(mast);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.02, 0.14), mats.gunMetalMat);
  blade.position.y = 0.11;
  rotorHub.add(blade);
  heli.add(rotorHub);

  const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.05), mats.gunMetalMat);
  tailRotor.position.set(-2.18, 0.42, 0.07);
  heli.add(tailRotor);

  animatables.push((elapsed) => {
    rotorHub.rotation.y = elapsed * 2.1;
    tailRotor.rotation.x = elapsed * 5.0;
  });

  g.add(heli);
  return g;
}

function buildTruongSonMap(mats) {
  const g = new THREE.Group();
  const seaMat = new THREE.MeshStandardMaterial({ color: 0x1d4a57, roughness: 0.3, metalness: 0.25 });
  const landMat = new THREE.MeshStandardMaterial({ color: 0x5d784b, roughness: 0.78 });
  const trailMat = new THREE.MeshStandardMaterial({ color: 0xf2b544, emissive: 0x99580c, emissiveIntensity: 0.5 });
  const arrowMat = new THREE.MeshStandardMaterial({ color: 0xe63b30, emissive: 0x7a120d, emissiveIntensity: 0.45 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.032, 2.18), seaMat);
  base.position.y = 0.06;
  g.add(base);
  g.add(createDioramaTray(3.2, 2.2, 0.12, mats));

  const sPts = [
    [-0.1, -0.95], [0.22, -0.78], [0.08, -0.52], [-0.05, -0.22],
    [0.14, 0.08], [0.26, 0.42], [0.05, 0.72], [-0.25, 0.95]
  ];
  const shape = new THREE.Shape();
  shape.moveTo(sPts[0][0] - 0.32, sPts[0][1]);
  sPts.forEach(([x, z]) => shape.lineTo(x + 0.22, z));
  [...sPts].reverse().forEach(([x, z]) => shape.lineTo(x - 0.26, z));
  shape.closePath();

  const land = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 }),
    landMat
  );
  land.rotation.x = Math.PI / 2;
  land.position.y = 0.15;
  g.add(land);

  const dmz = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.035), mats.brassMat);
  dmz.position.set(0.05, 0.16, -0.15);
  g.add(dmz);

  const trailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.18, -0.45),
    new THREE.Vector3(-0.18, 0.2, -0.05),
    new THREE.Vector3(0.02, 0.2, 0.35),
    new THREE.Vector3(-0.08, 0.18, 0.75)
  ]);
  const trail = new THREE.Mesh(new THREE.TubeGeometry(trailCurve, 24, 0.03, 8, false), trailMat);
  g.add(trail);

  [
    { x: 0.16, z: 0.45 },
    { x: 0.2, z: 0.02 },
    { x: -0.02, z: 0.8 }
  ].forEach((pt) => {
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.19, 10), arrowMat);
    marker.position.set(pt.x, 0.24, pt.z);
    g.add(marker);
  });

  return g;
}

function buildNavalShip1975(mats) {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c6a72, roughness: 0.42, metalness: 0.52 });

  const hullShape = new THREE.Shape();
  hullShape.moveTo(1.5, 0);
  hullShape.lineTo(0.85, 0.32);
  hullShape.lineTo(-1.35, 0.28);
  hullShape.lineTo(-1.35, -0.28);
  hullShape.lineTo(0.85, -0.32);
  hullShape.closePath();

  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03 }),
    hullMat
  );
  hull.rotation.x = Math.PI / 2;
  hull.position.y = 0.38;
  g.add(hull);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 0.48), mats.oakMat);
  deck.position.set(0.02, 0.41, 0);
  g.add(deck);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.42), hullMat);
  bridge.position.set(-0.55, 0.62, 0);
  g.add(bridge);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.65, 10), mats.chromeMat);
  mast.position.set(-0.48, 1.05, 0);
  g.add(mast);

  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.34), mats.gunMetalMat);
  hatch.position.set(0.32, 0.48, 0);
  g.add(hatch);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.02), mats.velvetMat);
  flag.position.set(-1.28, 0.68, 0);
  g.add(flag);

  return g;
}

function buildVietnamSovereigntyMap(mats) {
  const g = new THREE.Group();
  const seaMat = new THREE.MeshStandardMaterial({ color: 0x1b5c78, roughness: 0.25, metalness: 0.25 });
  const landMat = new THREE.MeshStandardMaterial({ color: 0x6b8c52, roughness: 0.7 });
  const borderMat = new THREE.MeshStandardMaterial({ color: 0xdd3b2e, emissive: 0x6b140e });

  const sea = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.036, 2.78), seaMat);
  sea.position.y = 0.062;
  g.add(sea);
  g.add(createDioramaTray(3.5, 2.8, 0.13, mats));

  const sPts = [
    [-0.75, -1.05], [-0.35, -0.88], [-0.48, -0.56], [-0.58, -0.25],
    [-0.36, 0.1], [-0.25, 0.45], [-0.48, 0.78], [-0.78, 1.02]
  ];
  const shape = new THREE.Shape();
  shape.moveTo(sPts[0][0] - 0.32, sPts[0][1]);
  sPts.forEach(([x, z]) => shape.lineTo(x + 0.24, z));
  [...sPts].reverse().forEach(([x, z]) => shape.lineTo(x - 0.24, z));
  shape.closePath();

  const mainland = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 }),
    landMat
  );
  mainland.rotation.x = Math.PI / 2;
  mainland.position.y = 0.2;
  g.add(mainland);

  [
    [0.52, -0.18], [0.64, -0.12], [0.58, -0.26]
  ].forEach(([ix, iz]) => {
    const isl = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.15, 8), mats.brassMat);
    isl.position.set(ix, 0.15, iz);
    g.add(isl);
  });

  [
    [0.85, 0.52], [0.98, 0.62], [0.76, 0.7], [1.06, 0.48], [0.92, 0.76]
  ].forEach(([ix, iz]) => {
    const isl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 8), mats.brassMat);
    isl.position.set(ix, 0.15, iz);
    g.add(isl);
  });

  const phuQuoc = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 10), mats.brassMat);
  phuQuoc.position.set(-1.12, 0.13, 0.92);
  g.add(phuQuoc);

  const northArc = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.04), borderMat);
  northArc.position.set(-0.55, 0.22, -1.04);
  g.add(northArc);

  const swArc = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.04), borderMat);
  swArc.position.set(-0.92, 0.22, 0.78);
  swArc.rotation.y = 0.6;
  g.add(swArc);

  return g;
}

function buildTruongSaStele(animatables, mats) {
  const g = new THREE.Group();
  const seaMat = new THREE.MeshStandardMaterial({ color: 0x1c6987, roughness: 0.22, metalness: 0.25 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf0eae0, roughness: 0.55 });

  const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.18, 28), seaMat);
  islandBase.position.y = 0.09;
  g.add(islandBase);

  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 0.16, 8), stoneMat);
  terrace.position.y = 0.26;
  g.add(terrace);

  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2 - i * 0.02, 0.22 - i * 0.02, 0.34, 18),
      i % 2 === 0 ? stoneMat : mats.velvetMat
    );
    seg.position.set(-0.28, 0.5 + i * 0.34, -0.05);
    g.add(seg);
  }

  const lanternRoom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.22, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff3b2 })
  );
  lanternRoom.position.set(-0.28, 1.82, -0.05);
  g.add(lanternRoom);

  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 14), mats.velvetMat);
  dome.position.set(-0.28, 2.0, -0.05);
  g.add(dome);

  const stele = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.14), stoneMat);
  stele.position.set(0.36, 0.8, 0.15);
  g.add(stele);

  const starBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), mats.brassMat);
  starBadge.position.set(0.36, 1.38, 0.15);
  g.add(starBadge);

  animatables.push((elapsed) => {
    starBadge.rotation.y = elapsed * 0.8;
  });

  return g;
}

function buildModernPatrolAndTower(animatables, mats) {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.3, metalness: 0.2 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1a5f94, roughness: 0.35, metalness: 0.3 });

  const sea = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.5), blueMat);
  sea.position.y = 0.03;
  g.add(sea);

  const shipHull = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 0.36), whiteMat);
  shipHull.position.set(-0.38, 0.18, 0.25);
  g.add(shipHull);

  const shipStripe = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.385), blueMat);
  shipStripe.position.set(-0.38, 0.18, 0.25);
  g.add(shipStripe);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.28), whiteMat);
  cabin.position.set(-0.32, 0.42, 0.25);
  g.add(cabin);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 1.75, 6), mats.glassMat);
  tower.position.set(0.68, 0.94, -0.25);
  g.add(tower);

  const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 1.95, 6), mats.brassMat);
  rib.position.set(0.68, 1.02, -0.25);
  g.add(rib);

  const lotusCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), mats.brassMat);
  lotusCrown.position.set(0.68, 2.04, -0.25);
  g.add(lotusCrown);

  animatables.push((elapsed) => {
    lotusCrown.rotation.y = elapsed * 0.7;
  });

  return g;
}

/**
 * Tạo toàn bộ hiện vật 3D lên bệ trưng bày cùng đèn rọi spotlight sáng rõ và vùng va chạm.
 */
export function buildAllArtifacts(scene, quality = 'medium') {
  const container = new THREE.Group();
  container.name = 'MuseumArtifacts';

  const mats = createMaterialLibrary();
  const obstacleBoxes = [];
  const interactiveMeshes = [];
  const animatables = [];
  const artifactRegistry = new Map();
  const spotlightsByRoom = new Map();

  for (const art of ARTIFACTS) {
    const group = new THREE.Group();
    group.name = `Artifact_${art.id}`;
    group.position.set(art.position.x, art.position.y, art.position.z);

    const pedestal = createPedestal(art, mats);
    group.add(pedestal);

    let model;
    switch (art.modelType) {
      case 'dong_son_drum':
        model = buildDongSonDrumModel(animatables);
        break;
      case 'museum_map_model':
        model = buildMuseumMapModel(mats);
        break;
      case 'ba_dinh_podium':
        model = buildBaDinhPodium(mats);
        break;
      case 'mic_loudspeaker':
        model = buildMicLoudspeaker(mats);
        break;
      case 'vintage_car_1945':
        model = buildVintageCar1945(mats);
        break;
      case 'dien_bien_phu_terrain':
        model = buildDienBienPhuTerrain(mats);
        break;
      case 'howitzer_105mm':
        model = buildHowitzer105mm(mats);
        break;
      case 'cargo_bicycle':
        model = buildCargoBicycle(mats);
        break;
      case 'supply_truck_1950':
        model = buildMilitaryTruck({ isZil: false, mats });
        break;
      case 'tank_t54':
        model = buildTankT54(animatables, mats);
        break;
      case 'mig21':
        model = buildMig21(mats);
        break;
      case 'uh1_helicopter':
        model = buildUH1Helicopter(animatables, mats);
        break;
      case 'truong_son_truck':
        model = buildMilitaryTruck({ isZil: true, mats });
        break;
      case 'truong_son_map':
        model = buildTruongSonMap(mats);
        break;
      case 'naval_ship_1975':
        model = buildNavalShip1975(mats);
        break;
      case 'vietnam_sovereignty_map':
        model = buildVietnamSovereigntyMap(mats);
        break;
      case 'truong_sa_stele':
        model = buildTruongSaStele(animatables, mats);
        break;
      case 'modern_patrol_and_tower':
        model = buildModernPatrolAndTower(animatables, mats);
        break;
      default:
        model = new THREE.Group();
    }

    const modelPivot = new THREE.Group();
    modelPivot.position.y = art.pedestal.height + 0.025;
    modelPivot.scale.setScalar(art.scale || 1.0);
    modelPivot.add(model);
    group.add(modelPivot);

    tagInteractive(group, art);
    group.traverse((c) => {
      if (c.isMesh) interactiveMeshes.push(c);
    });

    let spotlight = null;
    if (quality !== 'low') {
      spotlight = new THREE.SpotLight(0xfff0d0, 26, 18, Math.PI / 4.5, 0.55, 1.2);
      spotlight.position.set(art.position.x + 1.0, art.position.y + 6.2, art.position.z + 1.4);
      spotlight.target.position.set(art.position.x, art.position.y + art.pedestal.height + 0.5, art.position.z);
      container.add(spotlight);
      container.add(spotlight.target);
      if (!spotlightsByRoom.has(art.roomId)) spotlightsByRoom.set(art.roomId, []);
      spotlightsByRoom.get(art.roomId).push(spotlight);
    }

    obstacleBoxes.push({
      id: art.id,
      minX: art.position.x - art.pedestal.width / 2 - 0.15,
      maxX: art.position.x + art.pedestal.width / 2 + 0.15,
      minZ: art.position.z - art.pedestal.depth / 2 - 0.15,
      maxZ: art.position.z + art.pedestal.depth / 2 + 0.15
    });

    container.add(group);
    artifactRegistry.set(art.id, {
      data: art,
      group,
      modelPivot,
      spotlight
    });
  }

  scene.add(container);
  return {
    container,
    obstacleBoxes,
    interactiveMeshes,
    animatables,
    artifactRegistry,
    spotlightsByRoom
  };
}
