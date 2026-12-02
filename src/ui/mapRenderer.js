import { ROOMS, CORRIDORS, ARTIFACTS } from '../data/museumLayout.js';

const WORLD_BOUNDS = {
  minX: -52,
  maxX: 56,
  minZ: -30,
  maxZ: 44
};

const MINIMAP_SHORT = {
  main_hall: 'Sảnh Chính',
  gian_1: 'Gian 1',
  gian_2: 'Gian 2',
  gian_3: 'Gian 3',
  gian_4: 'Gian 4'
};

const ROOM_COLORS = {
  main_hall: { fill: 'rgba(182, 134, 48, 0.25)', stroke: '#e3be6a' },
  gian_1: { fill: 'rgba(165, 36, 30, 0.28)', stroke: '#e87c74' },
  gian_2: { fill: 'rgba(63, 97, 69, 0.30)', stroke: '#93c79b' },
  gian_3: { fill: 'rgba(84, 96, 76, 0.30)', stroke: '#cfd8a8' },
  gian_4: { fill: 'rgba(42, 108, 128, 0.30)', stroke: '#8bd6eb' }
};

function worldToCanvas(wx, wz, canvasW, canvasH, pad = 16) {
  const spanX = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
  const spanZ = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ;
  const scale = Math.min((canvasW - pad * 2) / spanX, (canvasH - pad * 2) / spanZ);
  const offsetX = (canvasW - spanX * scale) / 2;
  const offsetY = (canvasH - spanZ * scale) / 2;
  return {
    x: offsetX + (wx - WORLD_BOUNDS.minX) * scale,
    y: offsetY + (wz - WORLD_BOUNDS.minZ) * scale,
    scale
  };
}

export function drawFloorplan(canvas, playerPose, visitedSet, interactive = false) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#100a07';
  ctx.fillRect(0, 0, W, H);

  // Vẽ hành lang nối thông
  for (const c of CORRIDORS) {
    const p1 = worldToCanvas(c.bounds.minX, c.bounds.minZ, W, H);
    const p2 = worldToCanvas(c.bounds.maxX, c.bounds.maxZ, W, H);
    ctx.fillStyle = 'rgba(212, 166, 74, 0.14)';
    ctx.strokeStyle = 'rgba(212, 166, 74, 0.45)';
    ctx.lineWidth = 1;
    ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
    ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
  }

  // Vẽ 5 gian phòng
  for (const r of ROOMS) {
    const p1 = worldToCanvas(r.bounds.minX, r.bounds.minZ, W, H);
    const p2 = worldToCanvas(r.bounds.maxX, r.bounds.maxZ, W, H);
    const style = ROOM_COLORS[r.id] || ROOM_COLORS.main_hall;
    const isCurrent = playerPose?.roomId === r.id;

    ctx.fillStyle = style.fill;
    ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);

    ctx.strokeStyle = isCurrent ? '#ffe294' : style.stroke;
    ctx.lineWidth = isCurrent ? 2.4 : 1.3;
    ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);

    ctx.fillStyle = '#f4efe6';
    ctx.font = interactive ? '600 13px "Be Vietnam Pro", "Segoe UI", sans-serif' : '700 10.5px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = interactive ? r.shortName : (MINIMAP_SHORT[r.id] || r.shortName);
    ctx.fillText(label, (p1.x + p2.x) / 2, p1.y + (interactive ? 20 : 12));
  }

  // Vẽ vị trí hiện vật
  for (const art of ARTIFACTS) {
    const pt = worldToCanvas(art.position.x, art.position.z, W, H);
    const seen = visitedSet?.has(art.id);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, interactive ? 5.5 : 2.6, 0, Math.PI * 2);
    ctx.fillStyle = seen ? '#6ce09e' : '#f0cf85';
    ctx.fill();

    if (interactive) {
      ctx.strokeStyle = '#1b110b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Vẽ vị trí và hướng nhìn của người tham quan
  if (playerPose) {
    const pl = worldToCanvas(playerPose.x, playerPose.z, W, H);
    const dirX = -Math.sin(playerPose.yaw || 0);
    const dirZ = -Math.cos(playerPose.yaw || 0);

    // Nón góc nhìn
    ctx.save();
    ctx.translate(pl.x, pl.y);
    const angle = Math.atan2(dirZ, dirX);
    ctx.fillStyle = 'rgba(255, 207, 92, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, interactive ? 26 : 15, angle - 0.45, angle + 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, interactive ? 6.5 : 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcf5c';
    ctx.fill();
    ctx.strokeStyle = '#8c1d18';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

export function hitTestFloorplan(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const cx = ((clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((clientY - rect.top) / rect.height) * canvas.height;

  // Kiểm tra nhấn trúng hiện vật
  for (const art of ARTIFACTS) {
    const pt = worldToCanvas(art.position.x, art.position.z, canvas.width, canvas.height);
    if (Math.hypot(cx - pt.x, cy - pt.y) <= 13) {
      return { type: 'artifact', id: art.id };
    }
  }

  // Kiểm tra nhấn trúng gian phòng
  for (const r of ROOMS) {
    const p1 = worldToCanvas(r.bounds.minX, r.bounds.minZ, canvas.width, canvas.height);
    const p2 = worldToCanvas(r.bounds.maxX, r.bounds.maxZ, canvas.width, canvas.height);
    if (cx >= p1.x && cx <= p2.x && cy >= p1.y && cy <= p2.y) {
      return { type: 'room', id: r.id };
    }
  }

  return null;
}
