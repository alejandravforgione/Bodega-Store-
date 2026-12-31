/**
 * BODEGA STUDIO — Visor de Producto + Turntable 360° (Drive / Local)
 * Muestra controles 360° (arrastre, slider y auto-giro) ÚNICAMENTE cuando existen
 * URLs válidas en frames360 y el primer frame carga correctamente.
 */
window.BodegaTurntable = class BodegaTurntable {
  constructor(containerEl, item) {
    this.container = containerEl;
    this.item = item;

    this.frames = Array.isArray(item.frames360) ? item.frames360.filter(Boolean) : [];
    this.framesCount = this.frames.length;

    this.currentFrame = 0;
    this.currentAngle = 0;
    this.isAutoRotating = false;
    this.autoTimer = null;
    this.framesAvailable = false;
    this.loadedFrames = new Map();

    this.dragStartX = 0;
    this.dragStartAngle = 0;
    this.isDragging = false;

    this._renderStaticCover();
    if (this.framesCount > 0) {
      this._probeAndLoadFrames();
    }
  }

  _renderStaticCover() {
    const cover = this.item.coverImage || '';
    this.container.innerHTML = `
      <div class="space-y-2">
        <div class="relative w-full aspect-square rounded-lg overflow-hidden bg-[#F2F2F2] border border-[#E5E5E5] flex items-center justify-center">
          <img id="tt-static-cover" src="${cover}" alt="${this.item.title}" class="w-full h-full object-cover ${cover ? '' : 'hidden'}">
          <div id="tt-static-placeholder" class="${cover ? 'hidden' : ''} w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F0F0F0] text-[#666666]">
            <svg class="w-8 h-8 mb-2 text-[#999999]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
            <span class="text-xs font-medium text-[#111111]">Vista previa no disponible</span>
          </div>
        </div>
      </div>
    `;

    const imgEl = this.container.querySelector('#tt-static-cover');
    const phEl = this.container.querySelector('#tt-static-placeholder');
    if (imgEl && cover) {
      imgEl.addEventListener('error', () => {
        imgEl.classList.add('hidden');
        phEl?.classList.remove('hidden');
      });
    }
  }

  _probeAndLoadFrames() {
    const firstSrc = this.frames[0];
    if (!firstSrc) return;

    const probe = new Image();
    probe.onload = () => {
      this.framesAvailable = true;
      this.loadedFrames.set(0, firstSrc);
      this._renderTurntableUI();
      this._bindEvents();
      this._updateView();

      for (let i = 1; i < this.framesCount; i++) {
        const src = this.frames[i];
        if (!src) continue;
        const fImg = new Image();
        fImg.onload = () => this.loadedFrames.set(i, src);
        fImg.src = src;
      }
    };

    probe.onerror = () => {
      this.framesAvailable = false;
    };

    probe.src = firstSrc;
  }

  _renderTurntableUI() {
    const firstPath = this.frames[0];

    this.container.innerHTML = `
      <div class="space-y-2.5">
        <div id="tt-stage" class="turntable-stage relative w-full aspect-square rounded-lg overflow-hidden flex items-center justify-center">
          <img id="tt-photo" src="${firstPath}" alt="${this.item.title}" class="w-full h-full object-contain pointer-events-none select-none">

          <div class="absolute top-3 left-3 px-2 py-1 rounded bg-white/90 border border-[#E5E5E5] text-[11px] text-[#111111] font-medium pointer-events-none">
            Vista 360° · Arrastra para girar
          </div>
          <div id="tt-angle-pill" class="absolute top-3 right-3 px-2 py-1 rounded bg-white/90 border border-[#E5E5E5] text-[11px] text-[#666666] tabular-nums pointer-events-none">
            0° · 01/${String(this.framesCount).padStart(2, '0')}
          </div>
        </div>

        <div class="flex items-center gap-3 px-1">
          <button id="tt-autoplay-btn" type="button" class="btn-gallery-secondary px-2.5 py-1.5 rounded text-xs flex-shrink-0 flex items-center gap-1.5">
            <span id="tt-autoplay-icon">▶</span>
            <span id="tt-autoplay-text">Auto-girar</span>
          </button>

          <input id="tt-slider" type="range" min="0" max="359" value="0" aria-label="Ángulo de rotación 360 grados"
                 class="turntable-range flex-1">

          <span id="tt-slider-readout" class="text-[11px] text-[#666666] tabular-nums w-10 text-right">0°</span>
        </div>
      </div>
    `;

    this.stageEl = this.container.querySelector('#tt-stage');
    this.photoEl = this.container.querySelector('#tt-photo');
    this.anglePill = this.container.querySelector('#tt-angle-pill');
    this.sliderEl = this.container.querySelector('#tt-slider');
    this.sliderReadout = this.container.querySelector('#tt-slider-readout');
    this.autoBtn = this.container.querySelector('#tt-autoplay-btn');
    this.autoIcon = this.container.querySelector('#tt-autoplay-icon');
    this.autoText = this.container.querySelector('#tt-autoplay-text');
  }

  setAngle(angleDeg) {
    if (!this.framesAvailable || this.framesCount === 0) return;
    const normalized = ((Math.round(angleDeg) % 360) + 360) % 360;
    this.currentAngle = normalized;
    this.currentFrame = Math.floor((normalized / 360) * this.framesCount) % this.framesCount;
    this._updateView();
  }

  _updateView() {
    if (!this.framesAvailable) return;
    const angleText = `${this.currentAngle}°`;
    const frameStr = String(this.currentFrame + 1).padStart(2, '0');
    const totalStr = String(this.framesCount).padStart(2, '0');

    if (this.sliderEl && document.activeElement !== this.sliderEl) {
      this.sliderEl.value = String(this.currentAngle);
    }
    if (this.sliderReadout) this.sliderReadout.textContent = angleText;
    if (this.anglePill) this.anglePill.textContent = `${angleText} · ${frameStr}/${totalStr}`;

    const targetSrc = this.loadedFrames.get(this.currentFrame) || this.frames[this.currentFrame];
    if (this.photoEl && targetSrc && this.photoEl.getAttribute('src') !== targetSrc) {
      this.photoEl.src = targetSrc;
    }
  }

  toggleAutoRotate() {
    if (this.isAutoRotating) {
      this.stopAutoRotate();
    } else {
      this.startAutoRotate();
    }
  }

  startAutoRotate() {
    if (!this.framesAvailable || this.isAutoRotating) return;
    this.isAutoRotating = true;
    if (this.autoIcon) this.autoIcon.textContent = '❚❚';
    if (this.autoText) this.autoText.textContent = 'Pausar';

    this.autoTimer = setInterval(() => {
      this.setAngle(this.currentAngle + 6);
    }, 55);
  }

  stopAutoRotate() {
    this.isAutoRotating = false;
    if (this.autoTimer) {
      clearInterval(this.autoTimer);
      this.autoTimer = null;
    }
    if (this.autoIcon) this.autoIcon.textContent = '▶';
    if (this.autoText) this.autoText.textContent = 'Auto-girar';
  }

  _bindEvents() {
    if (!this.stageEl) return;

    this.stageEl.addEventListener('pointerdown', (e) => {
      this.stopAutoRotate();
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartAngle = this.currentAngle;
      this.stageEl.setPointerCapture(e.pointerId);
    });

    this.stageEl.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.dragStartX;
      const deltaAngle = (dx / 260) * 360;
      this.setAngle(this.dragStartAngle + deltaAngle);
    });

    const stopDrag = () => {
      this.isDragging = false;
    };
    this.stageEl.addEventListener('pointerup', stopDrag);
    this.stageEl.addEventListener('pointercancel', stopDrag);

    this.sliderEl?.addEventListener('input', (e) => {
      this.stopAutoRotate();
      this.setAngle(Number(e.target.value));
    });

    this.autoBtn?.addEventListener('click', () => {
      this.toggleAutoRotate();
    });
  }

  destroy() {
    this.stopAutoRotate();
  }
};
