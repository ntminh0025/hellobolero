import { MuseumEngine } from './three/museumEngine.js';
import { AudioManager } from './ui/audioManager.js';
import { MuseumUI } from './ui/museumUI.js';

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('museum-canvas');
  const audio = new AudioManager();

  let ui = null;
  const engine = new MuseumEngine(canvas, {
    onPointerLockChange: (locked) => ui?.onPointerLockChange(locked),
    onHoverTarget: (target) => ui?.onHoverTarget(target),
    onRoomChange: (room) => ui?.onRoomChange(room),
    onInspectArtifact: (art) => ui?.onInspectArtifact(art),
    onCloseInspect: () => ui?.onCloseInspect(),
    onOpenBoard: (boardData) => {
      ui?.openLessonModal(boardData.lessonRoom, boardData.mode || 'sections', boardData.sectionIndex ?? 0);
    },
    onFrame: (pose) => ui?.renderMinimap(pose)
  });

  const lowEnd = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  if (lowEnd || window.innerWidth <= 820) {
    engine.quality = 'medium';
  }

  ui = new MuseumUI(engine, audio);

  // Chờ font tiếng Việt sẵn sàng (tối đa 900ms nếu ngoại tuyến) trước khi vẽ bảng 3D
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 900))
    ]);
  }

  if (!isWebGLAvailable()) {
    ui.setLoadingProgress(100, 'Thiết bị không hỗ trợ WebGL — đang mở chế độ 2D/2.5D dự phòng...');
    setTimeout(() => {
      document.getElementById('loading-screen').classList.add('fade-out');
      ui.openFallback2D();
    }, 350);
    return;
  }

  try {
    engine.init((pct, msg) => ui.setLoadingProgress(pct, msg));
    setTimeout(() => ui.showWelcome(), 300);
  } catch (err) {
    console.error('Lỗi khởi tạo không gian 3D:', err);
    ui.setLoadingProgress(100, 'Không thể khởi tạo WebGL 3D — chuyển sang chế độ 2D/2.5D.');
    setTimeout(() => {
      document.getElementById('loading-screen').classList.add('fade-out');
      ui.openFallback2D();
    }, 450);
  }
});
