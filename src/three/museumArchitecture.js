import * as THREE from 'three';
import { ROOMS, CORRIDORS, EXHIBIT_BOARDS } from '../data/museumLayout.js';
import { LESSONS } from '../data/historyData.js';
import { getMediaForRoom, getMediaSrc } from '../data/archiveMedia.js';
import {
  createStoneTileTexture,
  createHeritageFriezeTexture,
  createSignTexture,
  createExhibitBoardTexture,
  createVietnamFlagTexture,
  createWoodGrainTextures
} from './proceduralTextures.js';

const WALL_THICKNESS = 0.45;

/**
 * Xây dựng tường có chừa sẵn khoảng trống cổng đi thông giữa các phòng và hành lang.
 */
function buildWallWithPortals({
  group,
  axis, // 'x' (tường chạy theo X ở vị trí Z cố định) | 'z' (tường chạy theo Z ở vị trí X cố định)
  fixedCoord,
  start,
  end,
  height,
  portals = [],
  material,
  trimMaterial
}) {
  const sorted = [...portals].sort((a, b) => a.center - b.center);
  let cursor = start;

  for (const p of sorted) {
    const pStart = p.center - p.width / 2;
    const pEnd = p.center + p.width / 2;

    if (pStart > cursor + 0.05) {
      const segLen = pStart - cursor;
      const segCenter = (cursor + pStart) / 2;
      addWallBlock(group, axis, fixedCoord, segCenter, segLen, height, 0, material);
    }

    // Phần tường phía trên cửa (lintel)
    const lintelH = height - p.height;
    if (lintelH > 0.05) {
      addWallBlock(group, axis, fixedCoord, p.center, p.width, lintelH, p.height, material);
    }

    // Khung cổng kiến trúc Việt Nam & bảng chỉ dẫn phía trên cổng
    buildPortalFrame(group, axis, fixedCoord, p, trimMaterial);
    cursor = pEnd;
  }

  if (end > cursor + 0.05) {
    const segLen = end - cursor;
    const segCenter = (cursor + end) / 2;
    addWallBlock(group, axis, fixedCoord, segCenter, segLen, height, 0, material);
  }
}

function addWallBlock(group, axis, fixedCoord, spanCenter, spanLen, blockHeight, yBottom, material) {
  const geo =
    axis === 'x'
      ? new THREE.BoxGeometry(spanLen, blockHeight, WALL_THICKNESS)
      : new THREE.BoxGeometry(WALL_THICKNESS, blockHeight, spanLen);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(
    axis === 'x' ? spanCenter : fixedCoord,
    yBottom + blockHeight / 2,
    axis === 'x' ? fixedCoord : spanCenter
  );
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  group.add(mesh);
}

function buildPortalFrame(group, axis, fixedCoord, portal, trimMat) {
  const frameGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b1e12, roughness: 0.6, metalness: 0.1 });
  const pillarGeo = new THREE.BoxGeometry(0.42, portal.height, 0.72);
  const plinthGeo = new THREE.BoxGeometry(0.6, 0.35, 0.88);

  [-1, 1].forEach((side) => {
    const offset = side * (portal.width / 2 + 0.12);
    const pillar = new THREE.Mesh(pillarGeo, woodMat);
    pillar.position.set(offset, portal.height / 2, 0);
    pillar.castShadow = true;
    frameGroup.add(pillar);

    const plinth = new THREE.Mesh(plinthGeo, trimMat);
    plinth.position.set(offset, 0.175, 0);
    frameGroup.add(plinth);
  });

  // Đà ngang giật cấp kiểu mái đình cách điệu (tách rõ độ sâu & chiều cao để tránh Z-fighting)
  const beam1 = new THREE.Mesh(new THREE.BoxGeometry(portal.width + 1.2, 0.3, 0.88), woodMat);
  beam1.position.set(0, portal.height + 0.16, 0);
  frameGroup.add(beam1);

  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(portal.width + 1.9, 0.22, 1.04), trimMat);
  beam2.position.set(0, portal.height + 0.44, 0);
  frameGroup.add(beam2);

  // Biển chỉ dẫn phía trên cổng (tách hẳn 2 mặt khỏi thân tường để không xung đột chiều sâu)
  if (portal.label) {
    const signTex = createSignTexture({
      title: portal.label,
      bg: '#24130d',
      border: '#d4a64a',
      textColor: '#f8e6be',
      width: 1024,
      height: 160
    });
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.72,
      metalness: 0.08,
      emissive: 0x3a2408,
      emissiveIntensity: 0.14
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(portal.width * 0.88, 0.82, 0.62), signMat);
    signBoard.position.set(0, portal.height + 1.06, 0);
    frameGroup.add(signBoard);
  }

  frameGroup.position.set(
    axis === 'x' ? portal.center : fixedCoord,
    0,
    axis === 'x' ? fixedCoord : portal.center
  );
  if (axis === 'z') {
    frameGroup.rotation.y = Math.PI / 2;
  }
  group.add(frameGroup);
}

/**
 * Tạo cột gỗ truyền thống trên chân tảng đá.
 */
function createTraditionalColumn(x, z, height, woodMat, stoneMat, goldMat) {
  const col = new THREE.Group();
  col.position.set(x, 0, z);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.48, 8), stoneMat);
  plinth.position.y = 0.24;
  plinth.receiveShadow = true;
  col.add(plinth);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 8, 20), goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.5;
  col.add(ring);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, height - 1.1, 16), woodMat);
  shaft.position.y = 0.48 + (height - 1.1) / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  col.add(shaft);

  // Đấu củng / đầu cột cách điệu
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 1.15), woodMat);
  cap.position.y = height - 0.42;
  col.add(cap);

  const capGold = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.3), goldMat);
  capGold.position.y = height - 0.18;
  col.add(capGold);

  return col;
}

/**
 * Tạo bảng trưng bày bài học có thể nhấn để đọc toàn văn.
 */
function createExhibitBoardMesh(boardConfig, interactiveMeshes) {
  const lesson = LESSONS[boardConfig.lessonRoom];
  let tag = 'TƯ LIỆU LỊCH SỬ';
  let snippet = '';

  if (boardConfig.kind === 'welcome') {
    tag = 'GIỚI THIỆU BẢO TÀNG';
    snippet =
      'Chào mừng bạn đến với Bảo tàng Lịch sử Việt Nam Ảo 3D.\nKhông gian gồm Sảnh Chính và 4 Gian triển lãm kết nối thông nhau qua hành lang kiến trúc truyền thống Việt Nam.\nDi chuyển tự do bằng WASD/Mũi tên, khóa chuột bằng phím [L] và nhấn vào hiện vật hoặc bảng trưng bày để khám phá.';
  } else if (boardConfig.kind === 'guide') {
    tag = 'HƯỚNG DẪN THAM QUAN';
    snippet =
      '• Đi sang trái: Gian 1 (Cách mạng tháng 8 năm 1945) → Gian 2 (Chống Pháp 1945–1954) → Gian 3 (Chống Mỹ 1954–1975) → Gian 4 (Bảo vệ Tổ quốc 1975–nay).\n• Hoặc đi sang phải vào thẳng Gian 4 & Bài học lịch sử.\n• Nhấn vào từng mô hình 3D để xoay 360° và xem tư liệu Wikimedia Commons.';
  } else if (boardConfig.mode === 'timeline' && lesson) {
    tag = 'DÒNG THỜI GIAN LỊCH SỬ';
    snippet = lesson.timeline
      .slice(0, 5)
      .map((t) => `${t.date}: ${t.text}`)
      .join('\n');
  } else if (lesson) {
    const sec = lesson.sections[boardConfig.sectionIndex || 0] || lesson.sections[0];
    tag = lesson.era;
    snippet = sec.body.split('\n').slice(0, 8).join('\n');
  }

  const theme = boardConfig.roomId === 'gian_4' ? 'ivory' : boardConfig.roomId === 'gian_2' ? 'moss' : boardConfig.roomId === 'gian_3' ? 'steel' : 'warm';
  const tex = createExhibitBoardTexture({
    tag,
    title: boardConfig.title,
    snippet,
    theme
  });

  const group = new THREE.Group();
  group.position.set(boardConfig.pos.x, boardConfig.pos.y, boardConfig.pos.z);
  group.rotation.y = boardConfig.rotY;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0xb88b36, roughness: 0.35, metalness: 0.72 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(4.45, 3.3, 0.14), frameMat);
  frame.castShadow = true;
  group.add(frame);

  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.82,
    metalness: 0.02,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.05
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.08), faceMat);
  face.position.z = 0.095;
  face.userData = {
    interactType: 'board',
    boardId: boardConfig.id,
    lessonRoom: boardConfig.lessonRoom,
    sectionIndex: boardConfig.sectionIndex ?? 0,
    mode: boardConfig.mode || 'sections',
    label: boardConfig.title
  };
  interactiveMeshes.push(face);
  group.add(face);

  // Đèn rọi tranh phía trên bảng
  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.35), frameMat);
  lampArm.position.set(0, 1.82, 0.22);
  group.add(lampArm);

  const lampGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.05, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xffe4a0 })
  );
  lampGlow.position.set(0, 1.77, 0.32);
  group.add(lampGlow);

  return group;
}

/**
 * Treo các khung ảnh tư liệu lịch sử xác thực lên tường từng gian.
 */
function buildArchivalPictureWall(room, group, texLoader, interactiveMeshes) {
  const mediaList = getMediaForRoom(room.id);
  if (!mediaList.length) return;

  const { minX, maxX, minZ, maxZ } = room.bounds;
  const slotsByRoom = {
    gian_1: [
      { x: -41, z: 37.65, rotY: Math.PI },
      { x: -31, z: 37.65, rotY: Math.PI },
      { x: -47.65, z: 32, rotY: Math.PI / 2 },
      { x: -47.65, z: 20, rotY: Math.PI / 2 }
    ],
    gian_2: [
      { x: -42, z: -21.65, rotY: 0 },
      { x: -30, z: -21.65, rotY: 0 },
      { x: -47.65, z: -15, rotY: Math.PI / 2 },
      { x: -47.65, z: -3, rotY: Math.PI / 2 }
    ],
    gian_3: [
      { x: -9, z: -25.65, rotY: 0 },
      { x: -3.5, z: -25.65, rotY: 0 },
      { x: 7.5, z: -25.65, rotY: 0 },
      { x: 13, z: -25.65, rotY: 0 },
      { x: -3, z: 1.65, rotY: Math.PI },
      { x: 7, z: 1.65, rotY: Math.PI }
    ],
    gian_4: [
      { x: 33.5, z: -21.65, rotY: 0 },
      { x: 46.5, z: -21.65, rotY: 0 },
      { x: 51.65, z: -15.5, rotY: -Math.PI / 2 }
    ]
  };

  const slots = slotsByRoom[room.id] || [];
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc99a3b, roughness: 0.38, metalness: 0.65 });

  mediaList.slice(0, slots.length).forEach((media, idx) => {
    const slot = slots[idx];
    const frameGroup = new THREE.Group();
    frameGroup.position.set(slot.x, 2.55, slot.z);
    frameGroup.rotation.y = slot.rotY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 0.12), goldMat);
    frameGroup.add(frame);

    const mat = new THREE.MeshStandardMaterial({
      color: 0xeae2d3,
      roughness: 0.84,
      metalness: 0.02
    });
    texLoader.load(
      getMediaSrc(media),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
      },
      undefined,
      () => {
        // Fallback giữ màu giấy cổ nếu thiếu file
      }
    );

    const photo = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 1.94), mat);
    photo.position.z = 0.085;
    photo.userData = {
      interactType: 'board',
      lessonRoom: room.id,
      mode: 'archive',
      mediaId: media.id,
      label: `Ảnh tư liệu: ${media.title}`
    };
    interactiveMeshes.push(photo);
    frameGroup.add(photo);

    // Bảng tên nhỏ dưới ảnh (rộng & tự co chữ chuẩn tiếng Việt)
    const plaqueTex = createSignTexture({
      title: media.title,
      subtitle: `Nguồn: Wikimedia Commons • ${media.license}`,
      bg: '#231610',
      border: '#d9ad4f',
      textColor: '#fff2d2',
      width: 1024,
      height: 220
    });
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(2.86, 0.62),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, -1.5, 0.075);
    frameGroup.add(plaque);

    group.add(frameGroup);
  });

  // Tránh biến unused warnings
  void minX; void maxX; void minZ; void maxZ;
}

/**
 * Xây dựng toàn bộ công trình kiến trúc Bảo tàng 3D (Sảnh chính, 4 Gian và Hành lang nối thông).
 */
export function buildMuseumArchitecture(scene, quality = 'medium') {
  const root = new THREE.Group();
  root.name = 'MuseumArchitecture';

  const walkableRects = [];
  const interactiveMeshes = [];
  const animatables = [];
  const lightsByRoom = new Map();
  const corridorLights = [];

  const texLoader = new THREE.TextureLoader();
  const woodGrain = createWoodGrainTextures('#5c341d', '#3b1f10');

  const stoneBaseMat = new THREE.MeshStandardMaterial({
    color: 0x7c7060,
    roughness: 0.72,
    metalness: 0.08
  });

  // 1. Tạo từng gian phòng độc lập
  for (const room of ROOMS) {
    const { minX, maxX, minZ, maxZ, height } = room.bounds;
    const width = maxX - minX;
    const depth = maxZ - minZ;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    walkableRects.push({
      id: room.id,
      minX,
      maxX,
      minZ,
      maxZ
    });

    const roomGroup = new THREE.Group();
    roomGroup.name = `Room_${room.id}`;

    const floorTex = createStoneTileTexture(
      `#${room.palette.floor.toString(16).padStart(6, '0')}`,
      '#6d5642',
      `#${room.palette.trim.toString(16).padStart(6, '0')}`
    );
    floorTex.repeat.set(Math.round(width / 3.2), Math.round(depth / 3.2));

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: room.id === 'gian_4' ? 0.34 : 0.42,
      metalness: 0.14
    });

    const wallMat = new THREE.MeshStandardMaterial({
      color: room.palette.wall,
      roughness: 0.78,
      metalness: 0.05
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: room.palette.trim,
      roughness: 0.32,
      metalness: 0.78
    });

    const woodMat = new THREE.MeshStandardMaterial({
      map: woodGrain.map,
      bumpMap: woodGrain.bumpMap,
      bumpScale: 0.02,
      roughness: 0.56,
      metalness: 0.08
    });

    const ceilingMat = new THREE.MeshStandardMaterial({
      color: room.palette.ceiling,
      roughness: 0.8,
      metalness: 0.05
    });

    // Sàn nhà
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(cx, 0, cz);
    floor.receiveShadow = true;
    roomGroup.add(floor);

    // Trần nhà (giật cấp rỗng, không đè mặt phẳng lên nhau để loại bỏ Z-fighting)
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(cx, height, cz);
    roomGroup.add(ceiling);

    // Giếng trời hắt sáng nghệ thuật nằm cách trần 0.14m và được viền bởi 4 thanh khung gỗ rời
    const cofferW = width * 0.54;
    const cofferD = depth * 0.54;
    const barThick = 0.42;
    const barH = 0.34;
    const barY = height - barH / 2 - 0.02;

    const rimN = new THREE.Mesh(new THREE.BoxGeometry(cofferW + barThick * 2, barH, barThick), woodMat);
    rimN.position.set(cx, barY, cz - cofferD / 2 - barThick / 2);
    const rimS = new THREE.Mesh(new THREE.BoxGeometry(cofferW + barThick * 2, barH, barThick), woodMat);
    rimS.position.set(cx, barY, cz + cofferD / 2 + barThick / 2);
    const rimW = new THREE.Mesh(new THREE.BoxGeometry(barThick, barH, cofferD), woodMat);
    rimW.position.set(cx - cofferW / 2 - barThick / 2, barY, cz);
    const rimE = new THREE.Mesh(new THREE.BoxGeometry(barThick, barH, cofferD), woodMat);
    rimE.position.set(cx + cofferW / 2 + barThick / 2, barY, cz);
    roomGroup.add(rimN, rimS, rimW, rimE);

    const skylightMat = new THREE.MeshBasicMaterial({
      color: room.id === 'gian_4' ? 0xf6ebd2 : 0xedd6a4
    });
    const skylight = new THREE.Mesh(new THREE.PlaneGeometry(cofferW - 0.04, cofferD - 0.04), skylightMat);
    skylight.rotation.x = Math.PI / 2;
    skylight.position.set(cx, height - 0.14, cz);
    roomGroup.add(skylight);

    // Hai vì kèo gỗ nằm hoàn toàn phía ngoài giếng trời (không cắt xuyên qua khung trần)
    [minZ + depth * 0.14, maxZ - depth * 0.14].forEach((bz) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.34, 0.4), woodMat);
      beam.position.set(cx, height - 0.48, bz);
      roomGroup.add(beam);
    });

    // Đường diềm phù điêu Lý - Trần dọc chân trần (tách 6cm khỏi mặt tường)
    const friezeTex = createHeritageFriezeTexture(
      `#${room.palette.accent.toString(16).padStart(6, '0')}`,
      '#e5be67'
    );
    friezeTex.repeat.set(4, 1);
    const friezeMat = new THREE.MeshStandardMaterial({
      map: friezeTex,
      roughness: 0.68,
      metalness: 0.18
    });

    const friezeN = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.8, 0.82), friezeMat);
    friezeN.position.set(cx, height - 1.12, minZ + 0.29);
    roomGroup.add(friezeN);

    const friezeS = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.8, 0.82), friezeMat);
    friezeS.rotation.y = Math.PI;
    friezeS.position.set(cx, height - 1.12, maxZ - 0.29);
    roomGroup.add(friezeS);

    // 4 Bức tường có đục cửa nối thông sang các gian khác
    const portalsByWall = {
      north: room.portals.filter((p) => p.wall === 'north'),
      south: room.portals.filter((p) => p.wall === 'south'),
      west: room.portals.filter((p) => p.wall === 'west'),
      east: room.portals.filter((p) => p.wall === 'east')
    };

    buildWallWithPortals({
      group: roomGroup,
      axis: 'x',
      fixedCoord: minZ,
      start: minX,
      end: maxX,
      height,
      portals: portalsByWall.north,
      material: wallMat,
      trimMaterial: trimMat
    });

    buildWallWithPortals({
      group: roomGroup,
      axis: 'x',
      fixedCoord: maxZ,
      start: minX,
      end: maxX,
      height,
      portals: portalsByWall.south,
      material: wallMat,
      trimMaterial: trimMat
    });

    buildWallWithPortals({
      group: roomGroup,
      axis: 'z',
      fixedCoord: minX,
      start: minZ,
      end: maxZ,
      height,
      portals: portalsByWall.west,
      material: wallMat,
      trimMaterial: trimMat
    });

    buildWallWithPortals({
      group: roomGroup,
      axis: 'z',
      fixedCoord: maxX,
      start: minZ,
      end: maxZ,
      height,
      portals: portalsByWall.east,
      material: wallMat,
      trimMaterial: trimMat
    });

    // Hệ cột đình truyền thống 4 góc & hai bên tạo chiều sâu kiến trúc
    const colPositions = [
      [minX + 2.2, minZ + 2.2],
      [maxX - 2.2, minZ + 2.2],
      [minX + 2.2, maxZ - 2.2],
      [maxX - 2.2, maxZ - 2.2]
    ];
    for (const [colX, colZ] of colPositions) {
      roomGroup.add(createTraditionalColumn(colX, colZ, height, woodMat, stoneBaseMat, trimMat));
    }

    // Chi tiết kiến trúc đặc thù theo từng gian
    buildRoomSpecificDecor(room, roomGroup, woodMat, trimMat, animatables);

    // Ánh sáng cân bằng, tránh chói và chỉ bật đèn phòng lân cận để tối ưu FPS
    const roomLight = new THREE.PointLight(
      room.palette.ambient,
      room.palette.ambientIntensity * 44,
      Math.max(width, depth) * 1.65,
      1.25
    );
    roomLight.position.set(cx, height - 1.35, cz);
    if (quality === 'high') {
      roomLight.castShadow = true;
      roomLight.shadow.mapSize.set(512, 512);
    }
    roomGroup.add(roomLight);
    lightsByRoom.set(room.id, [roomLight]);

    // Khung ảnh tư liệu lịch sử treo tường
    buildArchivalPictureWall(room, roomGroup, texLoader, interactiveMeshes);

    root.add(roomGroup);
  }

  // 2. Xây dựng hệ thống hành lang nối thông giữa các gian
  for (const corr of CORRIDORS) {
    const { minX, maxX, minZ, maxZ, height } = corr.bounds;
    const width = maxX - minX;
    const depth = maxZ - minZ;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    walkableRects.push({
      id: corr.id,
      minX,
      maxX,
      minZ,
      maxZ
    });

    const cGroup = new THREE.Group();
    cGroup.name = `Corridor_${corr.id}`;

    const floorTex = createStoneTileTexture(
      '#544030',
      '#786049',
      '#e3b859'
    );
    floorTex.repeat.set(Math.max(1, Math.round(width / 2.5)), Math.max(1, Math.round(depth / 2.5)));

    const cFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.4, metalness: 0.12 })
    );
    cFloor.rotation.x = -Math.PI / 2;
    cFloor.position.set(cx, 0, cz);
    cFloor.receiveShadow = true;
    cGroup.add(cFloor);

    // Dải thảm đỏ - viền đồng dẫn hướng ở giữa hành lang
    const isEW = width > depth;
    const runner = new THREE.Mesh(
      new THREE.PlaneGeometry(isEW ? width : 1.25, isEW ? 1.25 : depth),
      new THREE.MeshStandardMaterial({ color: 0x99241d, roughness: 0.65 })
    );
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(cx, 0.012, cz);
    cGroup.add(runner);

    const cCeil = new THREE.Mesh(
      new THREE.PlaneGeometry(width, depth),
      new THREE.MeshStandardMaterial({ color: 0x38251a, roughness: 0.8 })
    );
    cCeil.rotation.x = Math.PI / 2;
    cCeil.position.set(cx, height, cz);
    cGroup.add(cCeil);

    const cWallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(corr.wallColor).offsetHSL(0, 0, 0.14),
      roughness: 0.78
    });
    const open = new Set(corr.openEnds);

    if (!open.has('north')) addWallBlock(cGroup, 'x', minZ, cx, width, height, 0, cWallMat);
    if (!open.has('south')) addWallBlock(cGroup, 'x', maxZ, cx, width, height, 0, cWallMat);
    if (!open.has('west')) addWallBlock(cGroup, 'z', minX, cz, depth, height, 0, cWallMat);
    if (!open.has('east')) addWallBlock(cGroup, 'z', maxX, cz, depth, height, 0, cWallMat);

    // Đèn hắt ấm dọc hành lang (cắt bật theo vị trí phòng để giảm lag)
    const cLight = new THREE.PointLight(0xffebc8, 22, 20, 1.25);
    cLight.position.set(cx, height - 0.7, cz);
    cGroup.add(cLight);
    corridorLights.push({ id: corr.id, light: cLight });

    const lampStrip = new THREE.Mesh(
      new THREE.BoxGeometry(isEW ? width * 0.6 : 0.4, 0.08, isEW ? 0.4 : depth * 0.6),
      new THREE.MeshBasicMaterial({ color: 0xf6dfa8 })
    );
    lampStrip.position.set(cx, height - 0.08, cz);
    cGroup.add(lampStrip);

    root.add(cGroup);
  }

  // 3. Đặt toàn bộ bảng trưng bày bài học & dòng thời gian trong 5 khu vực
  for (const board of EXHIBIT_BOARDS) {
    root.add(createExhibitBoardMesh(board, interactiveMeshes));
  }

  scene.add(root);

  return {
    root,
    walkableRects,
    interactiveMeshes,
    animatables,
    lightsByRoom,
    corridorLights
  };
}

function buildRoomSpecificDecor(room, group, woodMat, goldMat, animatables) {
  const { minX, maxX, minZ, maxZ, height } = room.bounds;
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;

  if (room.id === 'main_hall') {
    // Hàng cột phụ bề thế hai bên Sảnh Chính
    [-6.2, 6.2].forEach((x) => {
      [21, 33].forEach((z) => {
        group.add(
          createTraditionalColumn(
            x,
            z,
            height,
            woodMat,
            new THREE.MeshStandardMaterial({ color: 0x5c5346, roughness: 0.75 }),
            goldMat
          )
        );
      });
    });

    // Bức hoành tráng phía Bắc Sảnh Chính: "BẢO TÀNG LỊCH SỬ VIỆT NAM"
    const heroPanel = new THREE.Mesh(
      new THREE.BoxGeometry(15.2, 7.6, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x5b120f, roughness: 0.55, metalness: 0.18 })
    );
    heroPanel.position.set(0, 4.6, minZ + 0.35);
    group.add(heroPanel);

    const borderHero = new THREE.Mesh(new THREE.BoxGeometry(15.6, 7.95, 0.24), goldMat);
    borderHero.position.set(0, 4.6, minZ + 0.28);
    group.add(borderHero);

    const bannerTex = createSignTexture({
      title: 'BẢO TÀNG LỊCH SỬ VIỆT NAM',
      subtitle: 'VIETNAM HISTORY VIRTUAL MUSEUM',
      bg: '#6d1511',
      border: '#e5be67',
      textColor: '#fff1cc',
      width: 1536,
      height: 360
    });
    const bannerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(13.6, 3.2),
      new THREE.MeshStandardMaterial({
        map: bannerTex,
        emissive: 0x4b2406,
        emissiveMap: bannerTex,
        emissiveIntensity: 0.35,
        roughness: 0.35
      })
    );
    bannerMesh.position.set(0, 6.3, minZ + 0.54);
    group.add(bannerMesh);

    // Quốc kỳ Việt Nam tung bay trang trọng phía bên phải bức tường chính
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 6.2, 12), goldMat);
    pole.position.set(5.4, 3.3, minZ + 1.15);
    group.add(pole);

    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), goldMat);
    finial.position.set(5.4, 6.48, minZ + 1.15);
    group.add(finial);

    const flagGeo = new THREE.PlaneGeometry(3.3, 2.2, 20, 12);
    const flagTex = createVietnamFlagTexture();
    const flagMat = new THREE.MeshStandardMaterial({
      map: flagTex,
      side: THREE.DoubleSide,
      roughness: 0.55
    });
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(3.75, 5.15, minZ + 1.15);
    flagMesh.castShadow = true;
    group.add(flagMesh);

    const basePos = flagGeo.attributes.position.array.slice();
    let lastFlagTick = 0;
    animatables.push((elapsed) => {
      // Giảm tần suất cập nhật cờ để mượt FPS và chỉ tính lại vertex khi có biến đổi rõ rệt
      if (elapsed - lastFlagTick < 0.032) return;
      lastFlagTick = elapsed;
      const pos = flagGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = basePos[i * 3];
        const by = basePos[i * 3 + 1];
        const dist = (1.65 - bx) / 3.3;
        const wave = Math.sin(elapsed * 3.1 + bx * 2.4 + by * 0.9) * 0.16 * Math.max(0, dist);
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
    });

    // Vòng tròn đá khảm đồng dưới Trống đồng trung tâm (nâng 0.025 tránh Z-fighting sàn)
    const medallion = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.6, 48),
      new THREE.MeshStandardMaterial({ color: 0xc99a3b, roughness: 0.42, metalness: 0.62, side: THREE.DoubleSide })
    );
    medallion.rotation.x = -Math.PI / 2;
    medallion.position.set(0, 0.025, 23.5);
    group.add(medallion);
  }

  if (room.id === 'gian_2') {
    // Thanh xà dốc hai bên tường kiểu lán chiến khu Việt Bắc (tránh giao cắt với trần & giếng trời)
    for (let i = -1; i <= 1; i += 2) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 22), woodMat);
      slope.position.set(cx + i * 8.6, height - 1.55, cz);
      slope.rotation.z = -i * 0.2;
      group.add(slope);
    }
  }

  if (room.id === 'gian_3') {
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 4.1, 48),
      goldMat
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(2, 0.025, -12);
    group.add(centerRing);
  }

  if (room.id === 'gian_4') {
    const lotusGroup = new THREE.Group();
    lotusGroup.position.set(cx, height - 0.68, cz);
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xe3be6a,
      emissive: 0x453110,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.65
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.4, 4), petalMat);
      petal.rotation.z = Math.PI / 2;
      petal.rotation.y = a;
      petal.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2);
      lotusGroup.add(petal);
    }
    group.add(lotusGroup);
  }
}
