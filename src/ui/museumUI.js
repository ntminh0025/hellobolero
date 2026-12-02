import { ROOMS, ARTIFACTS, GUIDED_STOPS } from '../data/museumLayout.js';
import { LESSONS } from '../data/historyData.js';
import { ARCHIVE_MEDIA, getMediaForRoom, getMediaSrc, searchWikimediaCommons } from '../data/archiveMedia.js';
import { drawFloorplan, hitTestFloorplan } from './mapRenderer.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createArchivalFallbackSvg(title) {
  const safe = esc(title.slice(0, 48));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340"><rect width="600" height="340" fill="#1e130e"/><rect x="14" y="14" width="572" height="312" fill="none" stroke="#c99a3b" stroke-width="2"/><text x="300" y="145" fill="#f0cf85" font-size="18" font-family="serif" text-anchor="middle">ẢNH TƯ LIỆU THAY THẾ (NGOẠI TUYẾN)</text><text x="300" y="182" fill="#e6dcc8" font-size="15" font-family="sans-serif" text-anchor="middle">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export class MuseumUI {
  constructor(engine, audio) {
    this.engine = engine;
    this.audio = audio;

    this.visitedArtifacts = new Set();
    this.visitedRooms = new Set(['main_hall']);
    this.guidedIndex = 0;
    this.guidedPlaying = false;
    this.guidedTimer = null;
    this.activeArtifact = null;
    this.activeLessonRoom = 'gian_1';

    this.cacheElements();
    this.bindUI();
    this.populateNavAndMap();
    this.setupMobileControls();
    this.updateProgressUI();
  }

  cacheElements() {
    this.el = {
      loadingScreen: document.getElementById('loading-screen'),
      loadingBar: document.getElementById('loading-bar'),
      loadingStatus: document.getElementById('loading-status'),
      welcomeOverlay: document.getElementById('welcome-overlay'),
      hudTop: document.getElementById('museum-hud-top'),
      hudBottom: document.getElementById('hud-bottom'),
      minimapWidget: document.getElementById('minimap-widget'),
      minimapCanvas: document.getElementById('minimap-canvas'),
      bigMapCanvas: document.getElementById('big-map-canvas'),
      crosshair: document.getElementById('crosshair'),
      interactPrompt: document.getElementById('interact-prompt'),
      interactLabel: document.getElementById('interact-label'),
      roomLabel: document.getElementById('current-room-label'),
      progressCounter: document.getElementById('progress-counter'),
      progressFill: document.getElementById('progress-fill'),
      pointerLockBtn: document.getElementById('btn-pointer-lock'),
      pointerLockLabel: document.getElementById('pointer-lock-label'),
      audioIcon: document.getElementById('audio-icon'),
      navDrawer: document.getElementById('nav-drawer'),
      navRoomList: document.getElementById('nav-room-list'),
      artifactPanel: document.getElementById('artifact-panel'),
      artifactEra: document.getElementById('artifact-era'),
      artifactTitle: document.getElementById('artifact-title'),
      artifactBody: document.getElementById('artifact-body'),
      btnToggleSpin: document.getElementById('btn-toggle-spin'),
      lessonModal: document.getElementById('lesson-modal'),
      lessonRoomTag: document.getElementById('lesson-room-tag'),
      lessonTitle: document.getElementById('lesson-title'),
      lessonTabs: document.getElementById('lesson-tabs'),
      lessonContent: document.getElementById('lesson-content'),
      mapModal: document.getElementById('map-modal'),
      mapRoomCards: document.getElementById('map-room-cards'),
      guidedDock: document.getElementById('guided-dock'),
      guidedTitle: document.getElementById('guided-title'),
      guidedSubtitle: document.getElementById('guided-subtitle'),
      btnGuidePlay: document.getElementById('btn-guide-play'),
      btnGuideVoice: document.getElementById('btn-guide-voice'),
      qualityModal: document.getElementById('quality-modal'),
      fallback2d: document.getElementById('fallback-2d'),
      fallbackContent: document.getElementById('fallback-content'),
      mobileControls: document.getElementById('mobile-controls'),
      joystickZone: document.getElementById('joystick-zone'),
      joystickKnob: document.getElementById('joystick-knob'),
      mobileLookZone: document.getElementById('mobile-look-zone'),
      mobileInspectBtn: document.getElementById('btn-mobile-inspect')
    };
  }

  setLoadingProgress(pct, text) {
    this.el.loadingBar.style.width = `${pct}%`;
    this.el.loadingStatus.textContent = text;
  }

  showWelcome() {
    this.el.loadingScreen.classList.add('fade-out');
    this.el.welcomeOverlay.classList.remove('hidden');
  }

  enterMuseumShell() {
    this.el.welcomeOverlay.classList.add('hidden');
    this.el.hudTop.classList.remove('hidden');
    this.el.hudBottom.classList.remove('hidden');
    this.el.minimapWidget.classList.remove('hidden');
    this.updateMobileVisibility();
  }

  updateMobileVisibility() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;
    const activeFree = this.engine.mode === 'free';
    this.el.mobileControls.classList.toggle('hidden', !(isTouch && activeFree));
  }

  bindUI() {
    document.getElementById('btn-start-tour')?.addEventListener('click', () => {
      this.enterMuseumShell();
      this.engine.teleportToRoom('main_hall');
    });

    // Top HUD
    document.getElementById('btn-home-logo').addEventListener('click', () => this.returnToMainHall());
    document.getElementById('btn-return-hall').addEventListener('click', () => this.returnToMainHall());

    document.getElementById('btn-nav-menu').addEventListener('click', () => {
      this.el.navDrawer.classList.toggle('hidden');
    });
    document.getElementById('btn-close-nav').addEventListener('click', () => {
      this.el.navDrawer.classList.add('hidden');
    });

    this.el.pointerLockBtn.addEventListener('click', () => {
      if (this.engine.mode !== 'free') {
        this.stopGuidedTour(true);
      }
      this.engine.togglePointerLock();
    });

    document.getElementById('btn-map').addEventListener('click', () => this.openMapModal());
    document.getElementById('btn-expand-map').addEventListener('click', () => this.openMapModal());
    document.getElementById('btn-close-map').addEventListener('click', () => {
      this.el.mapModal.classList.add('hidden');
    });

    document.getElementById('btn-audio').addEventListener('click', () => {
      const playing = this.audio.toggleAmbient();
      this.el.audioIcon.textContent = playing ? '🔊' : '🔇';
      document.getElementById('btn-audio').classList.toggle('active', playing);
    });

    document.getElementById('btn-quality').addEventListener('click', () => {
      this.el.qualityModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-quality').addEventListener('click', () => {
      this.el.qualityModal.classList.add('hidden');
    });

    document.querySelectorAll('.quality-opt[data-quality]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.quality;
        this.engine.applyQuality(q);
        document.querySelectorAll('.quality-opt[data-quality]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.el.qualityModal.classList.add('hidden');
      });
    });

    document.getElementById('btn-quality-2d').addEventListener('click', () => {
      this.el.qualityModal.classList.add('hidden');
      this.openFallback2D();
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => this.toggleFullscreen());

    // Nav Drawer Extra
    document.getElementById('btn-switch-guided').addEventListener('click', () => {
      this.el.navDrawer.classList.add('hidden');
      this.startGuidedTour(0);
    });
    document.getElementById('btn-switch-2d').addEventListener('click', () => {
      this.el.navDrawer.classList.add('hidden');
      this.openFallback2D();
    });

    // Artifact Panel
    document.getElementById('btn-close-artifact').addEventListener('click', () => this.engine.closeInspect());
    document.getElementById('btn-back-exhibit').addEventListener('click', () => this.engine.closeInspect());
    this.el.btnToggleSpin.addEventListener('click', () => {
      this.engine.autoSpinInspect = !this.engine.autoSpinInspect;
      this.el.btnToggleSpin.classList.toggle('active', this.engine.autoSpinInspect);
    });
    document.getElementById('btn-open-room-lesson').addEventListener('click', () => {
      const rId = this.activeArtifact?.roomId === 'main_hall' ? 'gian_1' : (this.activeArtifact?.roomId || 'gian_1');
      this.openLessonModal(rId, 'sections');
    });

    // Lesson Modal
    document.getElementById('btn-close-lesson').addEventListener('click', () => {
      this.el.lessonModal.classList.add('hidden');
    });

    // Guided Tour Controls
    document.getElementById('btn-guide-prev').addEventListener('click', () => {
      this.goToGuidedStop((this.guidedIndex - 1 + GUIDED_STOPS.length) % GUIDED_STOPS.length);
    });
    document.getElementById('btn-guide-next').addEventListener('click', () => {
      this.goToGuidedStop((this.guidedIndex + 1) % GUIDED_STOPS.length);
    });
    this.el.btnGuidePlay.addEventListener('click', () => {
      this.guidedPlaying = !this.guidedPlaying;
      this.el.btnGuidePlay.textContent = this.guidedPlaying ? '⏸ Tạm dừng' : '▶ Tiếp tục';
      if (this.guidedPlaying) this.scheduleNextStop();
      else clearTimeout(this.guidedTimer);
    });
    this.el.btnGuideVoice.addEventListener('click', () => {
      this.audio.voiceEnabled = !this.audio.voiceEnabled;
      this.el.btnGuideVoice.classList.toggle('guide-btn-main', this.audio.voiceEnabled);
      if (!this.audio.voiceEnabled) this.audio.stopSpeech();
      else {
        const stop = GUIDED_STOPS[this.guidedIndex];
        const art = ARTIFACTS.find((a) => a.id === stop.id);
        if (art) this.audio.speak(`${art.name}. ${art.summary}`);
      }
    });
    document.getElementById('btn-guide-detail').addEventListener('click', () => {
      const stop = GUIDED_STOPS[this.guidedIndex];
      this.guidedPlaying = false;
      clearTimeout(this.guidedTimer);
      this.el.btnGuidePlay.textContent = '▶ Tiếp tục';
      this.engine.inspectArtifact(stop.id);
    });
    document.getElementById('btn-guide-exit').addEventListener('click', () => {
      this.stopGuidedTour(true);
    });

    // 2D Fallback Return
    document.getElementById('btn-return-3d').addEventListener('click', () => {
      this.el.fallback2d.classList.add('hidden');
      this.enterMuseumShell();
    });

    // Big Map Canvas Click
    this.el.bigMapCanvas.addEventListener('click', (e) => {
      const hit = hitTestFloorplan(this.el.bigMapCanvas, e.clientX, e.clientY);
      if (!hit) return;
      this.el.mapModal.classList.add('hidden');
      this.stopGuidedTour(false);
      if (hit.type === 'room') {
        this.engine.teleportToRoom(hit.id);
      } else if (hit.type === 'artifact') {
        this.engine.inspectArtifact(hit.id);
      }
    });

    // Phím tắt toàn cục
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'KeyM') this.openMapModal();
      if (e.code === 'KeyH') this.returnToMainHall();
      if (e.code === 'KeyF') this.toggleFullscreen();
      if (e.code === 'Escape') {
        this.el.mapModal.classList.add('hidden');
        this.el.lessonModal.classList.add('hidden');
        this.el.qualityModal.classList.add('hidden');
        this.el.navDrawer.classList.add('hidden');
      }
    });
  }

  populateNavAndMap() {
    this.el.navRoomList.innerHTML = '';
    this.el.mapRoomCards.innerHTML = '';

    for (const r of ROOMS) {
      const btn = document.createElement('button');
      btn.className = 'nav-room-item';
      btn.dataset.roomId = r.id;
      btn.innerHTML = `<small>${esc(r.era)}</small><strong>${esc(r.name)}</strong>`;
      btn.addEventListener('click', () => {
        this.el.navDrawer.classList.add('hidden');
        this.stopGuidedTour(false);
        this.engine.teleportToRoom(r.id);
      });
      this.el.navRoomList.appendChild(btn);

      const mCard = document.createElement('button');
      mCard.className = 'map-room-card';
      mCard.innerHTML = `<small>${esc(r.era)}</small><strong>${esc(r.name)}</strong>`;
      mCard.addEventListener('click', () => {
        this.el.mapModal.classList.add('hidden');
        this.stopGuidedTour(false);
        this.engine.teleportToRoom(r.id);
      });
      this.el.mapRoomCards.appendChild(mCard);
    }
  }

  returnToMainHall() {
    this.stopGuidedTour(false);
    this.el.navDrawer.classList.add('hidden');
    this.el.lessonModal.classList.add('hidden');
    this.el.mapModal.classList.add('hidden');
    this.engine.teleportToRoom('main_hall');
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  onPointerLockChange(locked) {
    this.el.crosshair.classList.toggle('hidden', !locked);
    this.el.pointerLockBtn.classList.toggle('locked', locked);
    this.el.pointerLockLabel.textContent = locked ? 'Đang Khóa Chuột [ESC]' : 'Khóa Chuột [L]';
  }

  onHoverTarget(target) {
    this.el.crosshair.classList.toggle('targeting', Boolean(target));
    if (target) {
      this.el.interactPrompt.classList.remove('hidden');
      this.el.interactLabel.textContent = target.label;
      this.el.mobileInspectBtn.classList.remove('hidden');
      this.el.mobileInspectBtn.onclick = () => this.engine.triggerTarget(target);
    } else {
      this.el.interactPrompt.classList.add('hidden');
      this.el.mobileInspectBtn.classList.add('hidden');
    }
  }

  onRoomChange(room) {
    this.visitedRooms.add(room.id);
    this.el.roomLabel.textContent = room.name;
    document.querySelectorAll('.nav-room-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.roomId === room.id);
    });
    this.updateProgressUI();
  }

  onInspectArtifact(art) {
    this.activeArtifact = art;
    this.visitedArtifacts.add(art.id);
    this.visitedRooms.add(art.roomId);
    this.updateProgressUI();
    this.updateMobileVisibility();

    this.el.artifactEra.textContent = art.era;
    this.el.artifactTitle.textContent = art.name;

    const specsHtml = art.specs
      .map(
        (s) => `
      <div class="meta-box">
        <small>${esc(s.label)}</small>
        <span>${esc(s.value)}</span>
      </div>`
      )
      .join('');

    const mediaHtml = (art.mediaIds || [])
      .map((mid) => ARCHIVE_MEDIA[mid])
      .filter(Boolean)
      .map((m) => this.renderArchiveCardHtml(m))
      .join('');

    this.el.artifactBody.innerHTML = `
      <p class="artifact-summary">${esc(art.summary)}</p>
      <div class="artifact-meta-grid">${specsHtml}</div>
      <div class="excerpt-box"><strong>Trích nguyên văn tài liệu bài học:</strong>\n${esc(art.lessonExcerpt)}</div>
      ${mediaHtml}
    `;

    this.el.artifactPanel.classList.remove('hidden');
    this.el.minimapWidget.classList.add('hidden');
    this.el.hudBottom.classList.add('hidden');
  }

  onCloseInspect() {
    this.el.artifactPanel.classList.add('hidden');
    if (this.engine.mode !== 'guided') {
      this.el.minimapWidget.classList.remove('hidden');
      this.el.hudBottom.classList.remove('hidden');
    }
    this.updateMobileVisibility();
  }

  renderArchiveCardHtml(m) {
    const fallback = createArchivalFallbackSvg(m.title);
    const src = m.id?.startsWith('commons_') ? m.localSrc : getMediaSrc(m);
    return `
      <div class="archive-card">
        <img src="${esc(src)}" alt="${esc(m.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}';" />
        <div class="archive-caption">
          <strong>${esc(m.title)}</strong>
          <div>${esc(m.caption || '')}</div>
          <div>Tác giả: ${esc(m.author)} • Giấy phép: ${esc(m.license)}</div>
          <div>Nguồn: <a href="${esc(m.sourcePage)}" target="_blank" rel="noopener noreferrer">${esc(m.sourcePage)}</a></div>
        </div>
      </div>
    `;
  }

  openLessonModal(roomId = 'gian_1', initialTab = 'sections', highlightSection = 0) {
    const lesson = LESSONS[roomId] || LESSONS.gian_1;
    const room = ROOMS.find((r) => r.id === roomId) || ROOMS[1];
    this.activeLessonRoom = room.id;

    this.el.lessonRoomTag.textContent = room.name.toUpperCase();
    this.el.lessonTitle.textContent = lesson.lessonTitle;

    const tabs = [
      { id: 'sections', label: '📜 Toàn văn bài học' },
      { id: 'timeline', label: '⏳ Dòng thời gian' },
      { id: 'archive', label: '🖼 Ảnh tư liệu (Wikimedia)' },
      { id: 'artifacts', label: '🗿 Hiện vật 3D trong gian' }
    ];

    this.el.lessonTabs.innerHTML = '';
    tabs.forEach((t) => {
      const btn = document.createElement('button');
      btn.className = `lesson-tab ${t.id === initialTab ? 'active' : ''}`;
      btn.textContent = t.label;
      btn.addEventListener('click', () => this.openLessonModal(roomId, t.id, highlightSection));
      this.el.lessonTabs.appendChild(btn);
    });

    if (initialTab === 'sections') {
      const sectionsHtml = lesson.sections
        .map(
          (sec, idx) => `
        <article class="verbatim-section" id="sec-${esc(sec.id)}" ${idx === highlightSection ? 'style="border-color: var(--gold);"' : ''}>
          <h3>${esc(sec.title)}</h3>
          <div class="verbatim-block">${esc(sec.body)}</div>
        </article>`
        )
        .join('');

      this.el.lessonContent.innerHTML = `
        <div class="verbatim-intro">${esc(lesson.intro)}</div>
        ${sectionsHtml}
      `;
    } else if (initialTab === 'timeline') {
      const itemsHtml = lesson.timeline
        .map(
          (item) => `
        <div class="timeline-item">
          <div class="timeline-date">${esc(item.date)}</div>
          <div>${esc(item.text)}</div>
        </div>`
        )
        .join('');
      this.el.lessonContent.innerHTML = `<div class="timeline-grid">${itemsHtml}</div>`;
    } else if (initialTab === 'archive') {
      const roomMedia = getMediaForRoom(roomId);
      this.el.lessonContent.innerHTML = `
        <div class="commons-search-bar">
          <input id="commons-query" type="text" placeholder="Tìm thêm ảnh tư liệu trên Wikimedia Commons (VD: Dien Bien Phu 1954, Ho Chi Minh 1945)..." />
          <button id="btn-search-commons" class="btn-museum btn-gold">Tìm kiếm</button>
        </div>
        <div id="archive-results" class="archive-grid">
          ${roomMedia.map((m) => this.renderArchiveCardHtml(m)).join('')}
        </div>
      `;
      document.getElementById('btn-search-commons').addEventListener('click', async () => {
        const input = document.getElementById('commons-query');
        const box = document.getElementById('archive-results');
        const q = input.value.trim();
        if (!q) return;
        box.innerHTML = '<p>Đang truy vấn Wikimedia Commons API...</p>';
        try {
          const found = await searchWikimediaCommons(q, 6);
          if (!found.length) {
            box.innerHTML = '<p>Không tìm thấy ảnh tư liệu phù hợp. Vui lòng thử từ khóa khác.</p>';
            return;
          }
          box.innerHTML = found.map((m) => this.renderArchiveCardHtml(m)).join('');
        } catch (err) {
          box.innerHTML = `<p>Không thể kết nối Wikimedia Commons API (${esc(err.message)}). Vui lòng xem bộ tư liệu đã xác thực trong gian.</p>`;
        }
      });
    } else if (initialTab === 'artifacts') {
      const arts = ARTIFACTS.filter((a) => a.roomId === roomId);
      this.el.lessonContent.innerHTML = `
        <div class="archive-grid">
          ${arts
            .map(
              (a) => `
            <div class="fallback-card">
              <small style="color: var(--gold-light)">${esc(a.era)}</small>
              <h4 style="margin: 6px 0 8px">${esc(a.name)}</h4>
              <p style="font-size: 13px; color: var(--muted)">${esc(a.summary)}</p>
              <button class="btn-museum btn-gold btn-jump-art" data-art="${esc(a.id)}">Quan sát mô hình 3D</button>
            </div>`
            )
            .join('')}
        </div>
      `;
      this.el.lessonContent.querySelectorAll('.btn-jump-art').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.el.lessonModal.classList.add('hidden');
          this.engine.inspectArtifact(btn.dataset.art);
        });
      });
    }

    this.el.lessonModal.classList.remove('hidden');
  }

  openMapModal() {
    this.el.mapModal.classList.remove('hidden');
    drawFloorplan(this.el.bigMapCanvas, this.engine.getPlayerPose(), this.visitedArtifacts, true);
  }

  startGuidedTour(index = 0) {
    this.el.artifactPanel.classList.add('hidden');
    this.el.lessonModal.classList.add('hidden');
    this.el.hudBottom.classList.add('hidden');
    this.el.guidedDock.classList.remove('hidden');
    this.guidedPlaying = true;
    this.el.btnGuidePlay.textContent = '⏸ Tạm dừng';
    this.goToGuidedStop(index);
    this.updateMobileVisibility();
  }

  goToGuidedStop(index) {
    clearTimeout(this.guidedTimer);
    this.guidedIndex = index;
    const stop = GUIDED_STOPS[index];
    if (!stop) return;

    this.el.guidedTitle.textContent = stop.title;
    this.el.guidedSubtitle.textContent = `Điểm dừng ${index + 1} / ${GUIDED_STOPS.length} • ${stop.subtitle}`;

    this.engine.flyToGuidedStop(stop.id, (art) => {
      this.visitedArtifacts.add(art.id);
      this.visitedRooms.add(art.roomId);
      this.updateProgressUI();

      if (this.audio.voiceEnabled) {
        this.audio.speak(`${art.name}. ${art.summary}`);
      }
      if (this.guidedPlaying) {
        this.scheduleNextStop();
      }
    });
  }

  scheduleNextStop() {
    clearTimeout(this.guidedTimer);
    this.guidedTimer = setTimeout(() => {
      if (!this.guidedPlaying) return;
      const next = (this.guidedIndex + 1) % GUIDED_STOPS.length;
      this.goToGuidedStop(next);
    }, 9000);
  }

  stopGuidedTour(resumeFree = true) {
    clearTimeout(this.guidedTimer);
    this.guidedPlaying = false;
    this.audio.stopSpeech();
    this.el.guidedDock.classList.add('hidden');
    if (resumeFree) {
      this.el.hudBottom.classList.remove('hidden');
      this.el.minimapWidget.classList.remove('hidden');
      this.engine.resumeFreeFromCurrentPose();
      this.updateMobileVisibility();
    }
  }

  updateProgressUI() {
    const totalArt = ARTIFACTS.length;
    const seenArt = this.visitedArtifacts.size;
    const seenRooms = this.visitedRooms.size;
    this.el.progressCounter.textContent = `${seenArt} / ${totalArt} Hiện Vật • ${seenRooms} / ${ROOMS.length} Khu Vực`;
    this.el.progressFill.style.width = `${Math.round((seenArt / totalArt) * 100)}%`;
  }

  renderMinimap(pose) {
    if (!this.el.minimapWidget.classList.contains('hidden')) {
      drawFloorplan(this.el.minimapCanvas, pose, this.visitedArtifacts, false);
    }
    if (!this.el.mapModal.classList.contains('hidden')) {
      drawFloorplan(this.el.bigMapCanvas, pose, this.visitedArtifacts, true);
    }
  }

  setupMobileControls() {
    let joyPointerId = null;
    const maxR = 38;

    this.el.joystickZone.addEventListener('pointerdown', (e) => {
      joyPointerId = e.pointerId;
      this.el.joystickZone.setPointerCapture(e.pointerId);
    });

    this.el.joystickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      const rect = this.el.joystickZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      this.el.joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.engine.setJoystick(dx / maxR, -dy / maxR);
    });

    const resetJoy = (e) => {
      if (e.pointerId !== joyPointerId) return;
      joyPointerId = null;
      this.el.joystickKnob.style.transform = 'translate(-50%, -50%)';
      this.engine.setJoystick(0, 0);
    };
    this.el.joystickZone.addEventListener('pointerup', resetJoy);
    this.el.joystickZone.addEventListener('pointercancel', resetJoy);

    let lookPointerId = null;
    let lastLook = { x: 0, y: 0 };
    this.el.mobileLookZone.addEventListener('pointerdown', (e) => {
      lookPointerId = e.pointerId;
      lastLook = { x: e.clientX, y: e.clientY };
    });
    this.el.mobileLookZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== lookPointerId) return;
      const dx = e.clientX - lastLook.x;
      const dy = e.clientY - lastLook.y;
      lastLook = { x: e.clientX, y: e.clientY };
      this.engine.applyLookDelta(dx, dy);
    });
    const endLook = (e) => {
      if (e.pointerId === lookPointerId) lookPointerId = null;
    };
    this.el.mobileLookZone.addEventListener('pointerup', endLook);
    this.el.mobileLookZone.addEventListener('pointercancel', endLook);
  }

  openFallback2D() {
    this.engine.exitPointerLock();
    this.stopGuidedTour(false);
    this.el.welcomeOverlay.classList.add('hidden');
    this.el.fallback2d.classList.remove('hidden');

    const cards = ROOMS.filter((r) => r.id !== 'main_hall')
      .map((r) => {
        const arts = ARTIFACTS.filter((a) => a.roomId === r.id);
        return `
          <div class="fallback-card">
            <small style="color: var(--gold-light)">${esc(r.era)}</small>
            <h3 style="margin: 6px 0 10px; font-family: var(--font-display)">${esc(r.name)}</h3>
            <p style="font-size: 13px; color: var(--muted)">Số hiện vật 3D: ${arts.length} • Có toàn văn bài học, dòng thời gian & ảnh tư liệu xác thực.</p>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px;">
              <button class="btn-museum btn-primary btn-fb-lesson" data-room="${esc(r.id)}">📖 Đọc toàn văn</button>
              <button class="btn-museum btn-outline btn-fb-go" data-room="${esc(r.id)}">🏛 Vào gian 3D</button>
            </div>
          </div>
        `;
      })
      .join('');

    this.el.fallbackContent.innerHTML = `
      <div class="fallback-room-grid">${cards}</div>
      <div id="fb-lesson-stage"></div>
    `;

    this.el.fallbackContent.querySelectorAll('.btn-fb-lesson').forEach((btn) => {
      btn.addEventListener('click', () => this.openLessonModal(btn.dataset.room, 'sections'));
    });

    this.el.fallbackContent.querySelectorAll('.btn-fb-go').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.el.fallback2d.classList.add('hidden');
        this.enterMuseumShell();
        this.engine.teleportToRoom(btn.dataset.room);
      });
    });
  }
}
