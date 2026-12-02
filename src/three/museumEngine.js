import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ROOMS, ARTIFACTS } from '../data/museumLayout.js';
import { buildMuseumArchitecture } from './museumArchitecture.js';
import { buildAllArtifacts } from './artifactBuilder.js';

const EYE_HEIGHT = 1.72;
const PLAYER_RADIUS = 0.5;
const WALK_SPEED = 6.2;
const SPRINT_SPEED = 9.4;

// Các nút đường nối thông giữa các phòng để Guided Tour di chuyển xuyên hành lang thật
const NAV_GRAPH = {
  main_hall: {
    pos: { x: 0, z: 30 },
    neighbors: {
      gian_1: [{ x: -14, z: 27 }, { x: -24, z: 27 }, { x: -29, z: 29.5 }],
      gian_4: [{ x: 14, z: 27 }, { x: 40, z: 27 }, { x: 40, z: 4 }, { x: 35, z: -3 }]
    }
  },
  gian_1: {
    pos: { x: -31, z: 31 },
    neighbors: {
      main_hall: [{ x: -29, z: 29.5 }, { x: -24, z: 27 }, { x: -14, z: 27 }],
      gian_2: [{ x: -31, z: 22.5 }, { x: -35.5, z: 18 }, { x: -36, z: 14 }, { x: -36, z: 4 }, { x: -31, z: -4 }]
    }
  },
  gian_2: {
    pos: { x: -31, z: -4 },
    neighbors: {
      gian_1: [{ x: -36, z: 4 }, { x: -36, z: 14 }, { x: -35.5, z: 18 }, { x: -31, z: 22.5 }],
      gian_3: [{ x: -29, z: -9 }, { x: -24, z: -9 }, { x: -14, z: -9 }]
    }
  },
  gian_3: {
    pos: { x: -4, z: -9 },
    neighbors: {
      gian_2: [{ x: -14, z: -9 }, { x: -24, z: -9 }, { x: -31, z: -4 }],
      gian_4: [{ x: 10, z: -9 }, { x: 18, z: -9 }, { x: 28, z: -9 }, { x: 34, z: -4 }]
    }
  },
  gian_4: {
    pos: { x: 35, z: -4 },
    neighbors: {
      gian_3: [{ x: 28, z: -9 }, { x: 18, z: -9 }, { x: 10, z: -9 }],
      main_hall: [{ x: 40, z: 4 }, { x: 40, z: 27 }, { x: 14, z: 27 }]
    }
  }
};

export class MuseumEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.quality = 'medium';
    this.mode = 'welcome'; // 'welcome' | 'free' | 'inspect' | 'guided'
    this.isPointerLocked = false;
    this.autoSpinInspect = true;

    this.yaw = 0;
    this.pitch = 0;
    this.playerPos = new THREE.Vector3(0, EYE_HEIGHT, 36.2);

    this.keys = new Set();
    this.joystickVec = { x: 0, y: 0 };
    this.isDraggingLook = false;
    this.dragMoved = 0;
    this.lastPointer = { x: 0, y: 0 };

    this.walkableRects = [];
    this.obstacleBoxes = [];
    this.interactiveMeshes = [];
    this.animatables = [];
    this.artifactRegistry = new Map();
    this.lightsByRoom = new Map();
    this.spotlightsByRoom = new Map();
    this.corridorLights = [];
    this.currentRoomId = 'main_hall';
    this.hoveredTarget = null;
    this.inspectedArtifactId = null;
    this.savedCameraState = null;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 18;

    this.activeTimeline = null;
    this.disposed = false;
  }

  init(onProgress) {
    onProgress?.(20, 'Khởi tạo trình kết xuất WebGL 3D...');

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x18100b);
    this.scene.fog = new THREE.FogExp2(0x18100b, 0.005);

    // Thu hẹp tỉ lệ near/far để tăng độ chính xác depth buffer và chặn Z-fighting
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.28,
      110
    );
    this.camera.rotation.order = 'YXZ';
    this.camera.position.copy(this.playerPos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.quality !== 'low',
      powerPreference: 'high-performance'
    });
    this.applyQuality(this.quality);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    // Tạo bản đồ phản xạ môi trường dịu vừa giúp kim loại có độ lì thực tế, không bị chói
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.4;
    pmrem.dispose();

    this.ambientLight = new THREE.AmbientLight(0xffe9ca, 0.45);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xfff1d8, 0x453123, 0.45);
    this.scene.add(this.hemiLight);

    this.camFillLight = new THREE.PointLight(0xfff0d4, 1.4, 10, 1.3);
    this.scene.add(this.camFillLight);

    this.inspectLight = new THREE.SpotLight(0xfff1d2, 0, 18, Math.PI / 4, 0.55, 1.15);
    this.scene.add(this.inspectLight);
    this.scene.add(this.inspectLight.target);

    onProgress?.(48, 'Dựng Sảnh Chính, hành lang và 4 gian triển lãm...');
    const arch = buildMuseumArchitecture(this.scene, this.quality);
    this.walkableRects = arch.walkableRects;
    this.interactiveMeshes.push(...arch.interactiveMeshes);
    this.animatables.push(...arch.animatables);
    this.lightsByRoom = arch.lightsByRoom;
    this.corridorLights = arch.corridorLights;

    onProgress?.(78, 'Bài trí 18 mô hình hiện vật 3D lịch sử...');
    const arts = buildAllArtifacts(this.scene, this.quality);
    this.obstacleBoxes = arts.obstacleBoxes;
    this.interactiveMeshes.push(...arts.interactiveMeshes);
    this.animatables.push(...arts.animatables);
    this.artifactRegistry = arts.artifactRegistry;
    this.spotlightsByRoom = arts.spotlightsByRoom;

    this.updateActiveRoomLights('main_hall');

    // OrbitControls dùng riêng khi kiểm tra xoay 360° hiện vật
    this.orbit = new OrbitControls(this.camera, this.canvas);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.08;
    this.orbit.enablePan = false;
    this.orbit.minDistance = 1.5;
    this.orbit.maxDistance = 7.5;
    this.orbit.maxPolarAngle = Math.PI * 0.48;
    this.orbit.enabled = false;

    this.bindEvents();
    onProgress?.(100, 'Hoàn tất không gian Bảo tàng Lịch sử Việt Nam!');

    this.animate();
  }

  applyQuality(level) {
    this.quality = level;
    if (!this.renderer) return;
    const dpr =
      level === 'high'
        ? Math.min(window.devicePixelRatio, 1.5)
        : level === 'medium'
          ? Math.min(window.devicePixelRatio, 1.15)
          : 0.9;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = level === 'high';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  updateActiveRoomLights(roomId) {
    const neighborRooms = {
      main_hall: new Set(['main_hall', 'gian_1', 'gian_4']),
      gian_1: new Set(['gian_1', 'main_hall', 'gian_2']),
      gian_2: new Set(['gian_2', 'gian_1', 'gian_3']),
      gian_3: new Set(['gian_3', 'gian_2', 'gian_4']),
      gian_4: new Set(['gian_4', 'gian_3', 'main_hall'])
    };
    const neighborCorrs = {
      main_hall: new Set(['corr_main_g1', 'corr_g4_main_b', 'corr_g4_main_corner']),
      gian_1: new Set(['corr_main_g1', 'corr_g1_g2']),
      gian_2: new Set(['corr_g1_g2', 'corr_g2_g3']),
      gian_3: new Set(['corr_g2_g3', 'corr_g3_g4']),
      gian_4: new Set(['corr_g3_g4', 'corr_g4_main_a', 'corr_g4_main_corner'])
    };

    const allowedRooms = neighborRooms[roomId] || new Set([roomId]);
    const allowedCorrs = neighborCorrs[roomId] || new Set();

    for (const [rId, list] of this.lightsByRoom.entries()) {
      const on = allowedRooms.has(rId);
      for (const l of list) l.visible = on;
    }
    for (const [rId, list] of this.spotlightsByRoom.entries()) {
      const on = rId === roomId;
      for (const l of list) l.visible = on;
    }
    for (const c of this.corridorLights) {
      c.light.visible = allowedCorrs.has(c.id);
    }
  }

  bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('pointerlockerror', this.onPointerLockError);

    this.canvas.addEventListener('pointerdown', this.onCanvasPointerDown);
    window.addEventListener('pointermove', this.onWindowPointerMove);
    window.addEventListener('pointerup', this.onWindowPointerUp);
    this.canvas.addEventListener('dblclick', this.onCanvasDoubleClick);
  }

  onResize = () => {
    if (!this.renderer || !this.camera) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  onKeyDown = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    const code = e.code;
    this.keys.add(code);

    if (code === 'KeyL' && this.mode === 'free') {
      this.togglePointerLock();
    } else if (code === 'KeyE' && this.mode === 'free') {
      if (this.hoveredTarget) {
        this.triggerTarget(this.hoveredTarget);
      }
    } else if (code === 'Escape' && this.mode === 'inspect') {
      this.closeInspect();
    }
  };

  onKeyUp = (e) => {
    this.keys.delete(e.code);
  };

  onPointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.canvas;
    this.callbacks.onPointerLockChange?.(this.isPointerLocked);
  };

  onPointerLockError = () => {
    this.isPointerLocked = false;
    this.callbacks.onPointerLockChange?.(false);
  };

  togglePointerLock(forceState) {
    if (this.mode !== 'free') return;
    const wantLock = typeof forceState === 'boolean' ? forceState : !this.isPointerLocked;
    if (wantLock) {
      try {
        const promise = this.canvas.requestPointerLock?.();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {});
        }
      } catch {
        // Không làm sập ứng dụng nếu trình duyệt chặn lock
      }
    } else if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  exitPointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }

  onCanvasDoubleClick = () => {
    if (this.mode === 'free' && !this.isPointerLocked) {
      this.togglePointerLock(true);
    }
  };

  onCanvasPointerDown = (e) => {
    if (this.mode === 'inspect') return;

    if (this.isPointerLocked) {
      if (e.button === 0 && this.hoveredTarget) {
        this.triggerTarget(this.hoveredTarget);
      }
      return;
    }

    if (this.mode === 'free' || this.mode === 'guided') {
      this.isDraggingLook = true;
      this.dragMoved = 0;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    }
  };

  onWindowPointerMove = (e) => {
    if (this.mode === 'inspect') return;

    if (this.isPointerLocked && this.mode === 'free') {
      const sensitivity = 0.0021;
      this.yaw -= e.movementX * sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * sensitivity, -1.25, 1.25);
      return;
    }

    if (this.isDraggingLook && this.mode === 'free') {
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.dragMoved += Math.abs(dx) + Math.abs(dy);
      this.lastPointer = { x: e.clientX, y: e.clientY };

      this.yaw -= dx * 0.0035;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0035, -1.25, 1.25);
    }

    // Hover highlight từ con trỏ chuột
    if (this.mode === 'free' && !this.isPointerLocked) {
      const ndc = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.updateHover(ndc);
    }
  };

  onWindowPointerUp = (e) => {
    if (!this.isDraggingLook) return;
    this.isDraggingLook = false;

    // Nhấp nhẹ (không kéo) -> chọn hiện vật hoặc bảng sử tại con trỏ
    if (this.dragMoved < 6 && (this.mode === 'free' || this.mode === 'guided')) {
      const ndc = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      if (hits.length > 0) {
        this.triggerTarget(hits[0].object.userData);
      }
    }
  };

  updateHover(ndc = new THREE.Vector2(0, 0)) {
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    const target = hits.length > 0 && hits[0].distance <= 14 ? hits[0].object.userData : null;

    if (target?.label !== this.hoveredTarget?.label) {
      this.hoveredTarget = target;
      this.callbacks.onHoverTarget?.(target);
    }
  }

  triggerTarget(targetData) {
    if (!targetData) return;
    if (targetData.interactType === 'artifact') {
      this.inspectArtifact(targetData.artifactId);
    } else if (targetData.interactType === 'board') {
      this.exitPointerLock();
      this.callbacks.onOpenBoard?.(targetData);
    }
  }

  setMode(newMode) {
    this.mode = newMode;
    if (newMode !== 'free') {
      this.exitPointerLock();
    }
    if (newMode !== 'inspect') {
      this.orbit.enabled = false;
      this.inspectLight.intensity = 0;
    }
  }

  resumeFreeFromCurrentPose() {
    this.activeTimeline?.kill();
    this.orbit.enabled = false;
    this.inspectLight.intensity = 0;
    this.mode = 'free';

    const euler = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ');
    this.yaw = euler.y;
    this.pitch = THREE.MathUtils.clamp(euler.x, -1.2, 1.2);

    const cx = this.camera.position.x;
    const cz = this.camera.position.z;
    if (this.isPointWalkable(cx, cz)) {
      this.playerPos.set(cx, EYE_HEIGHT, cz);
    } else {
      const room = ROOMS.find((r) => r.id === this.currentRoomId) || ROOMS[0];
      this.playerPos.set(room.spawn.x, EYE_HEIGHT, room.spawn.z);
    }
    this.camera.position.copy(this.playerPos);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.updateActiveRoomLights(this.currentRoomId);
  }

  applyLookDelta(dx, dy) {
    if (this.mode !== 'free') return;
    this.yaw -= dx * 0.0042;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0042, -1.2, 1.2);
  }

  setJoystick(x, y) {
    this.joystickVec = { x, y };
  }

  isPointWalkable(x, z) {
    // Kiểm tra 9 điểm quanh thân người chơi nằm trong hợp của các gian & hành lang
    const samples = [[0, 0]];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      samples.push([Math.cos(a) * PLAYER_RADIUS, Math.sin(a) * PLAYER_RADIUS]);
    }

    for (const [ox, oz] of samples) {
      const px = x + ox;
      const pz = z + oz;

      let insideAny = false;
      for (const r of this.walkableRects) {
        if (px >= r.minX && px <= r.maxX && pz >= r.minZ && pz <= r.maxZ) {
          insideAny = true;
          break;
        }
      }
      if (!insideAny) return false;

      for (const box of this.obstacleBoxes) {
        if (px >= box.minX && px <= box.maxX && pz >= box.minZ && pz <= box.maxZ) {
          return false;
        }
      }
    }
    return true;
  }

  detectCurrentRoom(x, z) {
    for (const r of ROOMS) {
      const b = r.bounds;
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
        return r.id;
      }
    }
    return this.currentRoomId;
  }

  teleportToRoom(roomId) {
    const room = ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    if (this.mode === 'inspect') {
      this.orbit.enabled = false;
      this.inspectLight.intensity = 0;
      this.inspectedArtifactId = null;
      this.callbacks.onCloseInspect?.();
    }

    this.activeTimeline?.kill();
    this.mode = 'free';
    this.playerPos.set(room.spawn.x, EYE_HEIGHT, room.spawn.z);
    this.yaw = room.spawn.yaw || 0;
    this.pitch = 0;
    this.camera.position.copy(this.playerPos);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    this.currentRoomId = room.id;
    this.updateActiveRoomLights(room.id);
    this.callbacks.onRoomChange?.(room);
  }

  /**
   * Di chuyển mượt camera đến hiện vật, bật đèn rọi & mở điều khiển xoay 360 độ.
   */
  inspectArtifact(artifactId) {
    const entry = this.artifactRegistry.get(artifactId);
    if (!entry) return;

    this.exitPointerLock();
    this.activeTimeline?.kill();

    if (this.mode !== 'inspect') {
      this.savedCameraState = {
        pos: this.camera.position.clone(),
        yaw: this.yaw,
        pitch: this.pitch,
        prevMode: this.mode === 'guided' ? 'guided' : 'free'
      };
    }

    this.mode = 'inspect';
    this.inspectedArtifactId = artifactId;

    const art = entry.data;
    const target = new THREE.Vector3(
      art.position.x + art.lookOffset.x,
      art.position.y + art.lookOffset.y,
      art.position.z + art.lookOffset.z
    );
    const camDest = new THREE.Vector3(
      art.position.x + art.inspectOffset.x,
      art.position.y + art.inspectOffset.y,
      art.position.z + art.inspectOffset.z
    );

    // Đèn spotlight làm nổi bật hiện vật
    this.inspectLight.position.set(art.position.x + 1.2, 5.8, art.position.z + 1.6);
    this.inspectLight.target.position.copy(target);
    this.inspectLight.intensity = 22;
    this.updateActiveRoomLights(art.roomId);

    this.orbit.enabled = false;
    this.orbit.target.copy(target);

    gsap.to(this.camera.position, {
      x: camDest.x,
      y: camDest.y,
      z: camDest.z,
      duration: 1.05,
      ease: 'power2.out',
      onUpdate: () => {
        this.camera.lookAt(target);
      },
      onComplete: () => {
        if (this.mode === 'inspect') {
          this.orbit.enabled = true;
          this.orbit.update();
        }
      }
    });

    this.callbacks.onInspectArtifact?.(art);
  }

  closeInspect() {
    if (this.mode !== 'inspect') return;
    this.orbit.enabled = false;
    this.inspectLight.intensity = 0;

    const entry = this.artifactRegistry.get(this.inspectedArtifactId);
    if (entry) {
      entry.modelPivot.rotation.y = 0;
    }
    this.inspectedArtifactId = null;

    const back = this.savedCameraState;
    const restoreMode = back?.prevMode || 'free';
    this.mode = restoreMode;

    if (back) {
      const dummyLook = new THREE.Vector3(
        back.pos.x - Math.sin(back.yaw) * 4,
        back.pos.y + Math.sin(back.pitch) * 4,
        back.pos.z - Math.cos(back.yaw) * 4
      );
      gsap.to(this.camera.position, {
        x: back.pos.x,
        y: back.pos.y,
        z: back.pos.z,
        duration: 0.75,
        ease: 'power2.inOut',
        onUpdate: () => {
          this.camera.lookAt(dummyLook);
        },
        onComplete: () => {
          this.playerPos.copy(back.pos);
          this.yaw = back.yaw;
          this.pitch = back.pitch;
          this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
        }
      });
    }

    this.updateActiveRoomLights(this.currentRoomId);
    this.callbacks.onCloseInspect?.();
  }

  /**
   * Tìm đường đi theo các hành lang nối thông cho chế độ Tham quan có hướng dẫn.
   */
  findRoomPath(fromRoomId, toRoomId) {
    if (fromRoomId === toRoomId) return [];
    const queue = [[fromRoomId]];
    const visited = new Set([fromRoomId]);

    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      if (curr === toRoomId) {
        const points = [];
        for (let i = 0; i < path.length - 1; i++) {
          const a = path[i];
          const b = path[i + 1];
          const segs = NAV_GRAPH[a]?.neighbors[b] || [];
          points.push(...segs);
          if (b !== toRoomId) points.push(NAV_GRAPH[b].pos);
        }
        return points;
      }
      const nextRooms = Object.keys(NAV_GRAPH[curr]?.neighbors || {});
      for (const nxt of nextRooms) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push([...path, nxt]);
        }
      }
    }
    return [];
  }

  flyToGuidedStop(artifactId, onArrived) {
    const art = ARTIFACTS.find((a) => a.id === artifactId);
    if (!art) return;

    this.exitPointerLock();
    this.orbit.enabled = false;
    this.activeTimeline?.kill();
    this.mode = 'guided';

    const startRoom = this.detectCurrentRoom(this.camera.position.x, this.camera.position.z);
    const corridorWaypoints = this.findRoomPath(startRoom, art.roomId);

    const destCam = new THREE.Vector3(
      art.position.x + art.inspectOffset.x * 1.05,
      Math.max(1.9, art.position.y + art.inspectOffset.y),
      art.position.z + art.inspectOffset.z * 1.05
    );
    const lookPoint = new THREE.Vector3(
      art.position.x + art.lookOffset.x,
      art.position.y + art.lookOffset.y,
      art.position.z + art.lookOffset.z
    );

    const tl = gsap.timeline({
      onComplete: () => {
        this.playerPos.copy(destCam);
        this.currentRoomId = art.roomId;
        this.updateActiveRoomLights(art.roomId);
        const room = ROOMS.find((r) => r.id === art.roomId);
        if (room) this.callbacks.onRoomChange?.(room);

        this.inspectLight.position.set(art.position.x + 1.1, 6.0, art.position.z + 1.2);
        this.inspectLight.target.position.copy(lookPoint);
        this.inspectLight.intensity = 20;
        onArrived?.(art);
      }
    });

    this.inspectLight.intensity = 0;

    if (corridorWaypoints.length > 0) {
      corridorWaypoints.forEach((wp) => {
        const nextPos = new THREE.Vector3(wp.x, 2.0, wp.z);
        tl.to(this.camera.position, {
          x: nextPos.x,
          y: nextPos.y,
          z: nextPos.z,
          duration: 1.15,
          ease: 'sine.inOut',
          onUpdate: () => {
            this.camera.lookAt(nextPos.x, 1.8, nextPos.z);
          }
        });
      });
    }

    tl.to(this.camera.position, {
      x: destCam.x,
      y: destCam.y,
      z: destCam.z,
      duration: corridorWaypoints.length > 0 ? 1.5 : 1.8,
      ease: 'power2.inOut',
      onUpdate: () => {
        this.camera.lookAt(lookPoint);
        this.playerPos.copy(this.camera.position);
      }
    });

    this.activeTimeline = tl;
  }

  getPlayerPose() {
    return {
      x: this.camera?.position.x ?? 0,
      z: this.camera?.position.z ?? 36,
      yaw: this.yaw,
      roomId: this.currentRoomId
    };
  }

  animate = () => {
    if (this.disposed) return;
    requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    for (const fn of this.animatables) {
      fn(elapsed, dt);
    }

    if (this.mode === 'welcome') {
      // Camera lướt nhẹ trong Sảnh Chính khi ở màn hình chào
      this.camera.position.set(
        Math.sin(elapsed * 0.22) * 3.8,
        2.6 + Math.sin(elapsed * 0.35) * 0.2,
        36.0 + Math.cos(elapsed * 0.18) * 1.4
      );
      this.camera.lookAt(0, 3.0, 18.5);
    } else if (this.mode === 'free') {
      this.updateFreeMovement(dt);
      if (this.isPointerLocked) {
        this.updateHover(new THREE.Vector2(0, 0));
      }
    } else if (this.mode === 'inspect') {
      this.orbit.update();
      if (this.autoSpinInspect && this.inspectedArtifactId) {
        const entry = this.artifactRegistry.get(this.inspectedArtifactId);
        if (entry) entry.modelPivot.rotation.y += dt * 0.38;
      }
    }

    if (this.camFillLight) {
      this.camFillLight.position.copy(this.camera.position);
    }

    this.renderer.render(this.scene, this.camera);
    this.callbacks.onFrame?.(this.getPlayerPose());
  };

  updateFreeMovement(dt) {
    let forward = 0;
    let strafe = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;

    forward += this.joystickVec.y;
    strafe += this.joystickVec.x;

    if (Math.abs(forward) > 0.01 || Math.abs(strafe) > 0.01) {
      const len = Math.hypot(forward, strafe);
      if (len > 1) {
        forward /= len;
        strafe /= len;
      }

      const speed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? SPRINT_SPEED : WALK_SPEED;
      const sinY = Math.sin(this.yaw);
      const cosY = Math.cos(this.yaw);

      // Hướng tiến theo yaw (-sinY, -cosY), hướng phải (cosY, -sinY)
      const dx = (-sinY * forward + cosY * strafe) * speed * dt;
      const dz = (-cosY * forward - sinY * strafe) * speed * dt;

      // Trượt theo trục X và trục Z độc lập để đi sát tường mượt mà
      const nextX = this.playerPos.x + dx;
      if (this.isPointWalkable(nextX, this.playerPos.z)) {
        this.playerPos.x = nextX;
      }
      const nextZ = this.playerPos.z + dz;
      if (this.isPointWalkable(this.playerPos.x, nextZ)) {
        this.playerPos.z = nextZ;
      }

      const detected = this.detectCurrentRoom(this.playerPos.x, this.playerPos.z);
      if (detected !== this.currentRoomId) {
        this.currentRoomId = detected;
        this.updateActiveRoomLights(detected);
        const room = ROOMS.find((r) => r.id === detected);
        if (room) this.callbacks.onRoomChange?.(room);
      }
    }

    this.camera.position.set(this.playerPos.x, EYE_HEIGHT, this.playerPos.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
