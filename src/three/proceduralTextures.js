import * as THREE from 'three';

const VI_FONT_BODY = '"Be Vietnam Pro", "Segoe UI", Tahoma, Arial, sans-serif';
const VI_FONT_DISPLAY = '"Be Vietnam Pro", "Segoe UI", Tahoma, Arial, sans-serif';

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

/**
 * Tạo bề mặt kim loại sơn quân sự / hợp kim có vân xước, đinh tán và độ nhám PBR thực tế.
 */
export function createMetalSurfaceTextures(baseHex = '#4b5c3e', streakHex = '#37442d', wearHex = '#6d7e5e') {
  const size = 512;
  const { canvas: cMap, ctx } = createCanvas(size, size);
  const { canvas: cRough, ctx: rctx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bctx } = createCanvas(size, size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#929292';
  rctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Hạt sơn mịn & vân xước kim loại
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 4 + Math.random() * 24;
    ctx.fillStyle = i % 3 === 0 ? wearHex : streakHex;
    ctx.globalAlpha = 0.08 + Math.random() * 0.1;
    ctx.fillRect(x, y, len, 1.4);

    rctx.fillStyle = i % 2 === 0 ? '#686868' : '#b8b8b8';
    rctx.globalAlpha = 0.14;
    rctx.fillRect(x, y, len, 1.5);
  }
  ctx.globalAlpha = 1;
  rctx.globalAlpha = 1;

  // Đường ghép tấm thép & hàng đinh tán
  ctx.strokeStyle = streakHex;
  ctx.lineWidth = 2;
  bctx.strokeStyle = '#3c3c3c';
  bctx.lineWidth = 3;
  [128, 256, 384].forEach((pos) => {
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();

    bctx.beginPath();
    bctx.moveTo(0, pos);
    bctx.lineTo(size, pos);
    bctx.moveTo(pos, 0);
    bctx.lineTo(pos, size);
    bctx.stroke();

    for (let k = 16; k < size; k += 32) {
      bctx.fillStyle = '#d4d4d4';
      bctx.beginPath();
      bctx.arc(k, pos - 9, 2.5, 0, Math.PI * 2);
      bctx.arc(k, pos + 9, 2.5, 0, Math.PI * 2);
      bctx.fill();
    }
  });

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap, bumpMap };
}

/**
 * Tạo vân gỗ tự nhiên cho cột đình, bục lễ đài, thùng xe và khung tre.
 */
export function createWoodGrainTextures(baseHex = '#59331d', darkHex = '#3a1f10') {
  const size = 512;
  const { canvas: cMap, ctx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bctx } = createCanvas(size, size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    const wave = Math.sin(y * 0.04) * 14;
    ctx.strokeStyle = y % 6 === 0 ? darkHex : 'rgba(255,220,175,0.08)';
    ctx.lineWidth = 1.2 + Math.random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
    ctx.stroke();

    bctx.strokeStyle = y % 6 === 0 ? '#555555' : '#9c9c9c';
    bctx.lineWidth = 1.4;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/**
 * Tạo bề mặt vải bạt dệt thô cho bạt xe tải, bao thồ gạo và rèm vải.
 */
export function createCanvasWeaveTextures(baseHex = '#7c745a') {
  const size = 256;
  const { canvas: cMap, ctx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bctx } = createCanvas(size, size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#7c7c7c';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(i, 0, 2, size);
    ctx.fillRect(0, i, size, 2);

    bctx.fillStyle = i % 8 === 0 ? '#5e5e5e' : '#a4a4a4';
    bctx.fillRect(i, 0, 2, size);
    bctx.fillRect(0, i, size, 2);
  }

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  return { map, bumpMap };
}

/**
 * Tạo đá hoa cương sáng cho bệ trưng bày giúp hiện vật nổi bật rõ ràng.
 */
export function createMarbleTextures(baseHex = '#4f4338', veinHex = '#7a6957') {
  const size = 512;
  const { canvas: cMap, ctx } = createCanvas(size, size);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2.5, 2.5);
  }

  ctx.strokeStyle = veinHex;
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 14; i++) {
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (Math.random() - 0.5) * 140;
      y += (Math.random() - 0.5) * 140;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return { map };
}

/**
 * Tạo số hiệu quân sự in sơn khuôn (VD: 843, 4324).
 */
export function createStencilTexture(text, bgHex = '#455739', fgHex = '#f5f0dc') {
  const w = 256;
  const h = 128;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = fgHex;
  ctx.font = `700 72px ${VI_FONT_BODY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo hoa văn mặt Trống đồng Đông Sơn (màu + bản đồ nổi bumpMap).
 */
export function createDongSonDrumTextures() {
  const size = 1024;
  const { canvas: colorCanvas, ctx } = createCanvas(size, size);
  const { canvas: bumpCanvas, ctx: bctx } = createCanvas(size, size);

  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
  grad.addColorStop(0, '#dfb04a');
  grad.addColorStop(0.45, '#a47e32');
  grad.addColorStop(0.85, '#6b5426');
  grad.addColorStop(1, '#4d3e20');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#555555';
  bctx.fillRect(0, 0, size, size);

  const drawRing = (r, lineW = 3, color = '#f0cc75', bump = '#e2e2e2') => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    bctx.strokeStyle = bump;
    bctx.lineWidth = lineW + 2;
    bctx.beginPath();
    bctx.arc(cx, cy, r, 0, Math.PI * 2);
    bctx.stroke();
  };

  const rays = 14;
  ctx.fillStyle = '#fae090';
  bctx.fillStyle = '#ffffff';
  ctx.beginPath();
  bctx.beginPath();
  for (let i = 0; i < rays * 2; i++) {
    const a = (i * Math.PI) / rays;
    const rad = i % 2 === 0 ? 115 : 46;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) {
      ctx.moveTo(x, y);
      bctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      bctx.lineTo(x, y);
    }
  }
  ctx.closePath();
  bctx.closePath();
  ctx.fill();
  bctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#ecc262';
  ctx.fill();

  [124, 145, 195, 250, 315, 385, 445, 485].forEach((r, idx) => {
    drawRing(r, idx % 2 === 0 ? 4 : 2.5);
  });

  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const x = cx + Math.cos(a) * 170;
    const y = cy + Math.sin(a) * 170;
    ctx.fillStyle = '#f5da93';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = '#eaeaea';
    bctx.beginPath();
    bctx.arc(x, y, 7, 0, Math.PI * 2);
    bctx.fill();
  }

  const birds = 16;
  for (let i = 0; i < birds; i++) {
    const a = (i / birds) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 350, cy + Math.sin(a) * 350);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = '#fae090';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(28, 0);
    ctx.lineTo(6, 7);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    bctx.save();
    bctx.translate(cx + Math.cos(a) * 350, cy + Math.sin(a) * 350);
    bctx.rotate(a + Math.PI / 2);
    bctx.fillStyle = '#ffffff';
    bctx.beginPath();
    bctx.moveTo(-24, 0);
    bctx.lineTo(0, -10);
    bctx.lineTo(28, 0);
    bctx.lineTo(6, 7);
    bctx.lineTo(-10, 14);
    bctx.closePath();
    bctx.fill();
    bctx.restore();
  }

  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * 452;
    const y1 = cy + Math.sin(a) * 452;
    const x2 = cx + Math.cos(a + 0.03) * 480;
    const y2 = cy + Math.sin(a + 0.03) * 480;
    ctx.strokeStyle = '#eec972';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    bctx.strokeStyle = '#dcdcdc';
    bctx.lineWidth = 3;
    bctx.beginPath();
    bctx.moveTo(x1, y1);
    bctx.lineTo(x2, y2);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

export function createStoneTileTexture(baseHex = '#4a3728', lineHex = '#6c533e', accentHex = '#c99a3b') {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,245,220,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.34;
  ctx.fillRect(size / 2 - 8, size / 2 - 8, 16, 16);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHeritageFriezeTexture(bgColor = '#6e2820', goldColor = '#f0cc75') {
  const w = 1024;
  const h = 192;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 12, w, h - 24);

  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 3;
  for (let x = 32; x < w; x += 128) {
    ctx.beginPath();
    ctx.arc(x + 32, h / 2, 26, Math.PI, 0);
    ctx.arc(x + 84, h / 2, 26, 0, Math.PI);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + 58, h / 2, 7, 0, Math.PI * 2);
    ctx.fillStyle = goldColor;
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapText(ctx, text, maxWidth) {
  const paragraphs = text.split('\n');
  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(' ');
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function drawFittedText(ctx, text, x, y, maxWidth, startSize, weight = 700, font = VI_FONT_DISPLAY) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${font}`;
  while (ctx.measureText(text).width > maxWidth && size > 15) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${font}`;
  }
  ctx.fillText(text, x, y);
}

/**
 * Bảng hiệu & biển tên hiện vật tự động co chữ vừa khung để không bao giờ bị mất chữ hai đầu.
 */
export function createSignTexture({
  title,
  subtitle = '',
  bg = '#2d1812',
  border = '#e3b859',
  textColor = '#fff2d0',
  width = 1024,
  height = 256
}) {
  const { canvas, ctx } = createCanvas(width, height);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, width - 20, height - 20);
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, width - 44, height - 44);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxW = width - 92;

  if (subtitle) {
    ctx.fillStyle = '#f0cc75';
    drawFittedText(ctx, subtitle, width / 2, height * 0.30, maxW, Math.round(height * 0.14), 600, VI_FONT_BODY);

    ctx.fillStyle = textColor;
    // Cho phép xuống 2 dòng nếu tiêu đề quá dài
    ctx.font = `700 ${Math.round(height * 0.21)}px ${VI_FONT_DISPLAY}`;
    if (ctx.measureText(title).width > maxW) {
      const lines = wrapText(ctx, title, maxW);
      if (lines.length >= 2) {
        drawFittedText(ctx, lines[0], width / 2, height * 0.57, maxW, Math.round(height * 0.16), 700, VI_FONT_DISPLAY);
        drawFittedText(ctx, lines.slice(1).join(' '), width / 2, height * 0.77, maxW, Math.round(height * 0.16), 700, VI_FONT_DISPLAY);
      } else {
        drawFittedText(ctx, title, width / 2, height * 0.66, maxW, Math.round(height * 0.2), 700, VI_FONT_DISPLAY);
      }
    } else {
      ctx.fillText(title, width / 2, height * 0.66);
    }
  } else {
    ctx.fillStyle = textColor;
    drawFittedText(ctx, title, width / 2, height * 0.5, maxW, Math.round(height * 0.28), 700, VI_FONT_DISPLAY);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo mặt bảng trưng bày lịch sử rõ nét, không lỗi dấu tiếng Việt và không chạm viền.
 */
export function createExhibitBoardTexture({ tag, title, snippet, theme = 'warm' }) {
  const w = 1024;
  const h = 768;
  const { canvas, ctx } = createCanvas(w, h);

  const palettes = {
    warm: { bg: '#2f1c14', card: '#3d251b', border: '#e3b859', tag: '#b62a23', text: '#fff5e6' },
    moss: { bg: '#213124', card: '#2b402f', border: '#dfb357', tag: '#456f4c', text: '#f6f2e9' },
    steel: { bg: '#242a2d', card: '#31383c', border: '#e3b859', tag: '#a2241e', text: '#f7f3ea' },
    ivory: { bg: '#303c42', card: '#f6f0e4', border: '#c4943a', tag: '#1e586b', text: '#1d150f' }
  };
  const p = palettes[theme] || palettes.warm;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = p.card;
  ctx.fillRect(26, 26, w - 52, h - 52);

  ctx.strokeStyle = p.border;
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  // Tag header pill tự động co theo độ rộng chữ
  const tagText = tag.toUpperCase();
  ctx.font = `700 21px ${VI_FONT_BODY}`;
  const tagW = Math.min(w - 140, ctx.measureText(tagText).width + 44);
  ctx.fillStyle = p.tag;
  ctx.fillRect(62, 58, tagW, 42);
  ctx.fillStyle = '#fff5e0';
  ctx.fillText(tagText, 84, 86);

  // Tiêu đề dùng font tiếng Việt chuẩn (Be Vietnam Pro)
  ctx.fillStyle = theme === 'ivory' ? '#8c1d18' : '#f5d78d';
  ctx.font = `700 34px ${VI_FONT_DISPLAY}`;
  const titleLines = wrapText(ctx, title, w - 136);
  let y = 148;
  for (const l of titleLines.slice(0, 2)) {
    ctx.fillText(l, 62, y);
    y += 44;
  }

  // Đường kẻ phân cách
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(62, y + 6);
  ctx.lineTo(w - 62, y + 6);
  ctx.stroke();

  // Nội dung chính giới hạn an toàn trước thanh đáy
  ctx.fillStyle = p.text;
  ctx.font = `400 23px ${VI_FONT_BODY}`;
  y += 46;
  const maxBodyY = h - 118;
  const bodyLines = wrapText(ctx, snippet, w - 136);
  for (const l of bodyLines) {
    if (y > maxBodyY) break;
    ctx.fillText(l, 62, y);
    y += 35;
  }

  // Thanh chân bảng nổi bật
  ctx.fillStyle = theme === 'ivory' ? 'rgba(30, 88, 107, 0.12)' : 'rgba(227, 184, 89, 0.14)';
  ctx.fillRect(46, h - 98, w - 92, 48);
  ctx.fillStyle = theme === 'ivory' ? '#1e586b' : '#f5d78d';
  ctx.font = `600 22px ${VI_FONT_BODY}`;
  ctx.fillText('▶ Nhấn vào bảng trưng bày để đọc toàn văn tài liệu lịch sử', 66, h - 67);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVietnamFlagTexture() {
  const w = 900;
  const h = 600;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.fillStyle = '#da251d';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const outerR = h * 0.3;
  const innerR = (outerR * Math.sin(Math.PI / 10)) / Math.sin((7 * Math.PI) / 10);
  ctx.fillStyle = '#ffcd00';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
