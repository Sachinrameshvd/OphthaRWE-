import './styles/cinematic.css';
import { OphthaExperience } from './scenes/OphthaExperience';
import { SoundEngine } from './audio/SoundEngine';
import { RetinalScanHUD } from './components/RetinalScanHUD';
import { DosingSimulatorModal } from './components/DosingSimulatorModal';
import { ZKSandboxModal } from './components/ZKSandboxModal';
import { CopilotTrialModal } from './components/CopilotTrialModal';
import { FederatedHospitalModal } from './components/FederatedHospitalModal';
import { createArchitectureDrawer } from './components/ArchitectureDrawer';
import { CHAPTERS } from './data/storyChapters';

function initShowcase() {
  const app = document.getElementById('app');
  if (!app) return;
  if ((window as any).__OPHTHA_SHOWCASE_INIT__) return;
  (window as any).__OPHTHA_SHOWCASE_INIT__ = true;

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  const soundEngine = new SoundEngine();
  const unlockAudio = () => soundEngine.init();
  window.addEventListener('pointerdown', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });
  window.addEventListener('wheel', unlockAudio, { once: true, passive: true });
  const scanHud = new RetinalScanHUD();
  const dosingModal = new DosingSimulatorModal();
  const zkModal = new ZKSandboxModal();
  const copilotModal = new CopilotTrialModal();
  const archDrawer = createArchitectureDrawer();

  let experience: OphthaExperience | null = null;
  const federatedModal = new FederatedHospitalModal(() => {
    soundEngine.playFedAvgPulse();
    experience?.triggerSwarmSync();
  });

  document.body.appendChild(scanHud.element);
  document.body.appendChild(dosingModal.element);
  document.body.appendChild(zkModal.element);
  document.body.appendChild(copilotModal.element);
  document.body.appendChild(federatedModal.element);
  document.body.appendChild(archDrawer.element);

  let currentChapter = 0;
  let isAutoTour = false;
  let autoTourTimer: any = null;
  let isFreeOrbit = false;
  let isMuted = false;
  let isCrisisActive = true;

  app.innerHTML = `
    <div id="webgl-canvas-container"></div>
    <div class="cinema-vignette"></div>

    <div class="hud-layer">
      <div class="hud-top">
        <a href="#" class="hud-brand" id="brand-home-link" title="OphthaPRO Home">
          <div class="hud-brand-symbol">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <div class="hud-brand-info">
            <div class="hud-brand-title">OPHTHA<span class="hud-brand-version">PRO 2.0</span></div>
            <div class="hud-brand-subtitle">IRIS-RWE RETINAL DIGITAL TWIN</div>
          </div>
        </a>

        <nav class="hud-stepper">
          ${CHAPTERS.map(
            (chap, idx) => `
            <button class="hud-stepper-btn ${idx === 0 ? 'active' : ''}" data-jump="${idx}" title="Jump to ${chap.headline}">
              <span class="stepper-num">${chap.phaseNumber}</span>
              <span>${chap.shortName}</span>
            </button>
          `
          ).join('')}
        </nav>

        <div class="hud-utilities">
          <button id="hud-audio-btn" class="hud-action-btn active" title="Toggle Spatial Audio">
            <div class="eq-bars"><span></span><span></span><span></span></div>
            <span>Audio</span>
          </button>

          <button id="hud-autotour-btn" class="hud-action-btn" title="Start Guided Tour">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <span>Tour</span>
          </button>
        </div>
      </div>

      <div class="hud-bottom">
        <div class="hud-telemetry-pill">
          <span class="telemetry-beacon"></span>
          <span class="telemetry-text">RETFOUND-ViT &bull; 18.4ms ONNX &bull; ROC-AUC 0.942 &bull; 12 HOSPITAL NODES</span>
        </div>

        <div class="hud-nav-guide">
          <div class="hud-phase-counter">
            <span id="hud-phase-num">01</span> / 07
          </div>
          <div class="hud-progress-track">
            <div id="hud-progress-fill" class="hud-progress-fill"></div>
          </div>
          <div class="hud-key-hints">
            <span>&uarr;</span><span>&darr;</span> Scroll or Keys
          </div>
        </div>
      </div>
    </div>

    <div class="scroll-runway">
      ${CHAPTERS.map(
        (chap, idx) => `
        <div class="chapter-overlay ${chap.alignment === 'right' ? 'align-right' : chap.alignment === 'center' ? 'align-center' : ''}" data-chapter="${idx}">
          <div class="editorial-card">
            <div class="card-eyebrow">
              <span class="eyebrow-dot"></span>
              <span>${chap.tag}</span>
            </div>

            <h1 class="card-headline">${chap.headline}</h1>
            <p class="card-subhead">${chap.subhead}</p>

            ${
              chap.highlightBadge
                ? `
              <div class="card-badge badge-${chap.highlightBadge.type}">
                <div class="badge-label">${chap.highlightBadge.label}</div>
                <div class="badge-text">${chap.highlightBadge.text}</div>
              </div>
            `
                : ''
            }

            <div class="card-hero-stats">
              ${chap.heroStats
                .map(
                  (st) => `
                <div class="hero-stat ${st.colorClass || 'cyan'}">
                  <div class="hero-stat-val">${st.value}</div>
                  <div class="hero-stat-lbl">${st.label}</div>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="card-specs-grid">
              ${chap.specs
                .map(
                  (sp) => `
                <div class="spec-item">
                  <div class="spec-label">${sp.label}</div>
                  <div class="spec-value ${sp.colorClass || ''}">${sp.value}</div>
                </div>
              `
                )
                .join('')}
            </div>

            <button class="card-cta-btn" data-action="${chap.actionType}" data-chapter-idx="${idx}">
              ${chap.actionBtnText}
            </button>
          </div>
        </div>
      `
      ).join('')}
    </div>
  `;

  const container = document.getElementById('webgl-canvas-container');
  if (container) {
    experience = new OphthaExperience(container);
    experience.focusChapter(0);
  }

  const chapterEls = Array.from(document.querySelectorAll('.chapter-overlay')) as HTMLElement[];
  const stepperBtns = Array.from(document.querySelectorAll('.hud-stepper-btn')) as HTMLElement[];
  const phaseNumEl = document.getElementById('hud-phase-num');
  const progressFillEl = document.getElementById('hud-progress-fill');

  function activateChapter(idx: number, scrollToIt = false) {
    if (idx < 0 || idx >= CHAPTERS.length) return;
    currentChapter = idx;

    stepperBtns.forEach((btn, i) => btn.classList.toggle('active', i === idx));
    chapterEls.forEach((el, i) => {
      el.classList.toggle('active', i === idx);
      el.classList.toggle('visible', i === idx);
    });

    if (phaseNumEl) phaseNumEl.textContent = CHAPTERS[idx].phaseNumber;
    if (progressFillEl) progressFillEl.style.width = `${((idx + 1) / CHAPTERS.length) * 100}%`;

    experience?.focusChapter(idx);
    soundEngine.playTransitionChime(idx);

    if (scrollToIt) {
      window.scrollTo({ top: idx * window.innerHeight, behavior: 'smooth' });
    }
  }

  activateChapter(0, false);

  stepperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.init();
      const idx = Number(btn.dataset.jump);
      activateChapter(idx, true);
    });
  });

  document.querySelectorAll('.card-cta-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.init();
      const action = (btn as HTMLElement).dataset.action;
      if (action === 'next_phase') activateChapter(Math.min(CHAPTERS.length - 1, currentChapter + 1), true);
      else if (action === 'retinal_scan') {
        soundEngine.playScanSweep();
        experience?.triggerOpticalScan();
        scanHud.trigger();
      } else if (action === 'dosing_modal') dosingModal.open();
      else if (action === 'zk_modal') zkModal.open();
      else if (action === 'copilot_modal') copilotModal.open();
      else if (action === 'federated_modal') federatedModal.open();
    });
  });

  const audioBtn = document.getElementById('hud-audio-btn');
  audioBtn?.addEventListener('click', () => {
    soundEngine.init();
    isMuted = !isMuted;
    soundEngine.setMuted(isMuted);
    audioBtn.classList.toggle('active', !isMuted);
  });

  const tourBtn = document.getElementById('hud-autotour-btn');
  const tourLabel = tourBtn?.querySelector('span');

  const stopAutoTour = () => {
    if (!isAutoTour) return;
    isAutoTour = false;
    tourBtn?.classList.remove('active');
    if (tourLabel) tourLabel.textContent = 'Tour';
    if (autoTourTimer) {
      clearInterval(autoTourTimer);
      autoTourTimer = null;
    }
  };

  tourBtn?.addEventListener('click', () => {
    soundEngine.init();
    if (isAutoTour) {
      stopAutoTour();
      return;
    }
    isAutoTour = true;
    tourBtn.classList.add('active');
    if (tourLabel) tourLabel.textContent = 'Stop Tour';

    // Immediately advance to next chapter so user sees instant motion, then every 4.5s
    const advance = () => {
      const next = (currentChapter + 1) % CHAPTERS.length;
      activateChapter(next, true);
    };
    advance();
    autoTourTimer = setInterval(advance, 4500);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      activateChapter(Math.min(CHAPTERS.length - 1, currentChapter + 1), true);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      activateChapter(Math.max(0, currentChapter - 1), true);
    }
  });

  // Smooth Mouse-Wheel / Trackpad Chapter Navigation (1 chapter per scroll)
  let wheelLockUntil = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (isFreeOrbit) return;
      const anyModalOpen = Array.from(document.querySelectorAll('.modal-backdrop')).some(
        (m) => (m as HTMLElement).style.display === 'flex'
      );
      if (anyModalOpen) return;

      if (Math.abs(e.deltaY) < 12) return;
      e.preventDefault();

      const now = performance.now();
      if (now < wheelLockUntil) return;
      wheelLockUntil = now + 750;

      if (e.deltaY > 0) {
        activateChapter(Math.min(CHAPTERS.length - 1, currentChapter + 1), true);
      } else {
        activateChapter(Math.max(0, currentChapter - 1), true);
      }
    },
    { passive: false }
  );
}

initShowcase();
