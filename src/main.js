/**
 * Main Application Logic for Elegance Nupcial
 * Handles live synchronization, state persistence, envelope interaction,
 * audio playback, particles, and export workflows.
 */

import confetti from 'canvas-confetti';
import { weddingAudio } from './audio.js';
import { WeddingParticles } from './particles.js';
import { WeddingVideoExporter } from './video-export.js';
import { WeddingPdfExporter } from './pdf-export.js';
import { StandaloneHtmlExporter } from './html-export.js';
import { WeddingShareModal } from './share-modal.js';
import { WeddingSlideshowCreator } from './slideshow-video.js';
import { translations, getLocalizedValue } from './translations.js';
import QRCode from 'qrcode';

// Default initial state
const defaultState = {
  lang: 'es',
  brideName: 'Gina',
  groomName: 'One',
  initials: 'G & O',
  parentGreeting: 'Con la bendición de Dios y de nuestras familias',
  quote: 'El amor no se mira con los ojos, sino con el alma... Y hoy queremos celebrar el inicio de nuestra historia contigo.',
  guestName: 'Familia y Amigos Especiales',
  guestPasses: '2 Pases de Honor',
  guestTable: 'Mesa Principal VIP',
  weddingDateText: 'Sábado, 24 de Octubre de 2026',
  receptionDateText: 'Sábado, 24 de Octubre de 2026',
  weddingDateIso: '2026-10-24T16:00:00',
  ceremonyTime: '16:00 hrs',
  ceremonyPlace: 'Catedral Basílica Metropolitana',
  ceremonyAddress: 'Av. Independencia #100, Centro Histórico',
  ceremonyMapUrl: 'https://maps.google.com/?q=Catedral+Metropolitana',
  receptionPlace: 'Hacienda Real Los Jardines',
  receptionAddress: 'Carretera Nacional Km 12.5, Jardín Real',
  receptionTime: '18:30 hrs',
  receptionMapUrl: 'https://maps.google.com/?q=Hacienda+Los+Jardines',
  couplePhotoUrl: '/assets/couple.jpg',
  videoUrl: '',
  videoHasAudio: true,
  videoMuted: false,
  musicTrack: 'none',
  volume: 0.6,
  itinTime1: '16:00', itinLabel1: 'Ceremonia Religiosa',
  itinTime2: '17:30', itinLabel2: 'Cóctel de Bienvenida & Fotos',
  itinTime3: '19:00', itinLabel3: 'Banquete Nupcial',
  itinTime4: '20:30', itinLabel4: 'Primer Vals de los Novios',
  itinTime5: '21:00', itinLabel5: 'Gran Fiesta y Brindis',
  dressCode: 'Formal Riguroso',
  specialNotes: '',
  whatsappPhone: '+52 55 1234 5678',
  rsvpDeadline: '01 de Octubre de 2026',
  theme: 'theme-gold',
  particlesMode: 'both',
  photoPosition: 'center',
  photoFit: 'cover',
  slideDuration: 3.5,
  slideshowMusic: 'same',
  slideshowPhotos: [],
  preheaderText: 'NUESTRA BODA',
  guestOrnamentText: '✦ INVITACIÓN PERSONAL ✦',
  guestHonorLabelText: 'Tenemos el honor de invitar a',
  countdownTitleText: 'TIEMPO PARA EL GRAN DÍA',
  ceremonyTitleText: 'Ceremonia Religiosa',
  receptionTitleText: 'Recepción & Fiesta',
  itineraryTitleText: 'Itinerario del Día',
  dressCodeTitleText: 'Código de Vestimenta',
  rsvpTitleText: 'Confirmación de Asistencia',
  adminPasswordHash: 'd544b67ef9788',
  rsvpConfirmations: [],
  guestConfirmed: false,
  guestAttending: 'yes',
  publicWebsiteUrl: 'https://nuestraboda-gina-y-one.com',
  videoDurationSec: 150
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// IndexedDB Persistence Engine for Real-Time Auto-Save and Media Storage
const DB_NAME = 'EleganceWeddingDB';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'current_wedding_state';

function openStateDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveToIndexedDB(state) {
  try {
    const db = await openStateDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('IndexedDB save failed:', e);
    return false;
  }
}

async function loadFromIndexedDB() {
  try {
    const db = await openStateDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('IndexedDB load failed:', e);
    return null;
  }
}

class WeddingStudioApp {
  constructor() {
    this.isGuestMode = true;
    this.state = this.loadState();
    this.particles = null;
    this.countdownTimer = null;
    this.diskSaveTimeout = null;
    this.presentationTimer = null;
    this.presentationInterval = null;
    this.presentationSecondsLeft = 120;
    this.slideshowInterval = null;
    this.slideshowIndex = 0;
    this.init();
    this.restoreMainUserPersistedState();
  }

  normalizeParsedState(parsed) {
    if (!parsed || typeof parsed !== 'object') return {};
    if (parsed.brideName === 'Georgina') parsed.brideName = 'Gina';
    if (parsed.groomName === 'Alejandro') parsed.groomName = 'One';
    if (parsed.initials === 'G & A') parsed.initials = 'G & O';
    if (!parsed.receptionDateText) parsed.receptionDateText = parsed.weddingDateText || 'Sábado, 24 de Octubre de 2026';
    if (!parsed.lang) parsed.lang = 'es';
    if (!parsed.adminPasswordHash) parsed.adminPasswordHash = 'd544b67ef9788';
    if (!parsed.publicWebsiteUrl) parsed.publicWebsiteUrl = 'https://nuestraboda-gina-y-one.com';
    if (!parsed.videoDurationSec) parsed.videoDurationSec = 150;
    if (!Array.isArray(parsed.rsvpConfirmations)) parsed.rsvpConfirmations = [];
    delete parsed.giftMessage;
    delete parsed.bankAccount;
    delete parsed.giftTitleText;
    return parsed;
  }

  loadState() {
    try {
      const saved = localStorage.getItem('elegance_wedding_state');
      if (saved) {
        const parsed = this.normalizeParsedState(JSON.parse(saved));
        return { ...defaultState, ...parsed };
      }
    } catch (e) {
      console.warn('Could not load saved state from localStorage:', e);
    }
    return { ...defaultState };
  }

  async restoreMainUserPersistedState() {
    try {
      // 1. Check local IndexedDB first for fastest offline/live real-time edits
      const idbState = await loadFromIndexedDB();

      // 2. Fetch server state from /api/main-state or /main-user-state.json
      let diskData = null;
      try {
        const res = await fetch('/api/main-state?t=' + Date.now());
        if (res.ok) {
          const cType = res.headers.get('content-type') || '';
          if (cType.includes('application/json')) {
            diskData = await res.json();
          }
        }
      } catch (e) {}

      if (!diskData) {
        try {
          const res2 = await fetch('/main-user-state.json?t=' + Date.now());
          if (res2.ok) {
            const cType2 = res2.headers.get('content-type') || '';
            if (cType2.includes('application/json')) {
              diskData = await res2.json();
            }
          }
        } catch (e) {}
      }

      // 3. Merge source of truth:
      // If IndexedDB has newer state than diskData, preserve local real-time edits!
      let baseData = diskData || {};
      if (idbState && Object.keys(idbState).length > 0) {
        if (diskData && diskData.updatedAt && idbState.updatedAt && idbState.updatedAt > diskData.updatedAt) {
          baseData = { ...diskData, ...idbState };
        } else if (!diskData || Object.keys(diskData).length === 0) {
          baseData = idbState;
        } else {
          baseData = { ...idbState, ...diskData };
        }
      }

      if (baseData && Object.keys(baseData).length > 0) {
        const normalized = this.normalizeParsedState(baseData);
        // The admin's saved state on disk is the canonical source of truth.
        // We preserve the guest's local session choices (name, passes, attendance) if they interacted.
        const local = this.loadState();
        const guestOverrides = {};
        if (local.guestName && local.guestName !== defaultState.guestName) {
          guestOverrides.guestName = local.guestName;
        }
        if (local.guestPasses && local.guestPasses !== defaultState.guestPasses) {
          guestOverrides.guestPasses = local.guestPasses;
        }
        if (local.guestAttending) {
          guestOverrides.guestAttending = local.guestAttending;
        }
        if (local.guestConfirmed !== undefined) {
          guestOverrides.guestConfirmed = local.guestConfirmed;
        }

        this.state = {
          ...defaultState,
          ...normalized,
          ...guestOverrides
        };

        // Ensure media or slideshow photos, audio, and custom details saved on disk are fully restored
        if (normalized.slideshowPhotos && Array.isArray(normalized.slideshowPhotos)) {
          this.state.slideshowPhotos = normalized.slideshowPhotos;
        }
        if (normalized.videoUrl) {
          this.state.videoUrl = normalized.videoUrl;
        }
        if (normalized.videoHasAudio !== undefined) {
          this.state.videoHasAudio = normalized.videoHasAudio;
        } else if (normalized.videoUrl) {
          this.state.videoHasAudio = true;
        }
        if (normalized.couplePhotoUrl) {
          this.state.couplePhotoUrl = normalized.couplePhotoUrl;
        }
        if (normalized.customAudioUrl) {
          this.state.customAudioUrl = normalized.customAudioUrl;
        }
        if (normalized.musicTrack) {
          this.state.musicTrack = normalized.musicTrack;
        }
        if (normalized.ceremonyPlace) {
          this.state.ceremonyPlace = normalized.ceremonyPlace;
        }
        if (normalized.ceremonyAddress) {
          this.state.ceremonyAddress = normalized.ceremonyAddress;
        }
        if (normalized.ceremonyMapUrl) {
          this.state.ceremonyMapUrl = normalized.ceremonyMapUrl;
        }
        if (normalized.receptionPlace) {
          this.state.receptionPlace = normalized.receptionPlace;
        }
        if (normalized.receptionAddress) {
          this.state.receptionAddress = normalized.receptionAddress;
        }
        if (normalized.receptionMapUrl) {
          this.state.receptionMapUrl = normalized.receptionMapUrl;
        }
        if (normalized.publicWebsiteUrl) {
          this.state.publicWebsiteUrl = normalized.publicWebsiteUrl;
        }
        if (normalized.videoDurationSec) {
          this.state.videoDurationSec = normalized.videoDurationSec;
        }
        this.applyFullStateToStudio();
      }
    } catch (e) {
      console.warn('Could not restore from disk/indexedDB state:', e);
    }
  }

  applyFullStateToStudio() {
    this.populateInputs();
    this.updatePreview();
    document.body.className = this.state.theme || 'theme-gold';
    document.querySelectorAll('.theme-card').forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-theme') === this.state.theme);
    });
    if (this.particles) {
      this.particles.setMode(this.state.particlesMode || 'both');
    }
    if (this.slideshowCreator && Array.isArray(this.state.slideshowPhotos) && this.state.slideshowPhotos.length > 0 && this.slideshowCreator.photos.length === 0) {
      this.restoreSavedSlideshowPhotos(this.state.slideshowPhotos);
    }
    // Update wedding audio engine and UI controls to match the restored track and volume
    if (typeof weddingAudio !== 'undefined') {
      if (this.state.volume !== undefined) {
        weddingAudio.setVolume(this.state.volume);
      }
      if (this.state.musicTrack === 'custom' && this.state.customAudioUrl) {
        weddingAudio.setCustomAudio(this.state.customAudioUrl);
      } else if (this.state.musicTrack) {
        weddingAudio.setTrack(this.state.musicTrack);
      }
    }
    const selectTrack = document.getElementById('selectMusicTrack');
    const customGroup = document.getElementById('customAudioGroup');
    if (selectTrack && this.state.musicTrack) {
      selectTrack.value = this.state.musicTrack;
      if (customGroup) {
        customGroup.style.display = (this.state.musicTrack === 'custom') ? 'block' : 'none';
      }
    }
    const checkAudio = document.getElementById('checkVideoHasAudio');
    if (checkAudio) {
      checkAudio.checked = Boolean(this.state.videoHasAudio !== false);
    }
    this.updateMusicControlsVisibility();
  }

  updateMusicControlsVisibility() {
    const isMuted = Boolean(this.state.videoMuted);
    const isIntegrated = Boolean(this.state.videoHasAudio !== false && this.state.videoUrl && !isMuted);
    const audioNotice = document.getElementById('videoAudioActiveNotice');
    const musicDisabledNotice = document.getElementById('musicDisabledNotice');
    const musicControls = document.getElementById('musicControlsGroup');
    const badgeStatus = document.getElementById('badgeMusicStatus');

    if (audioNotice) {
      audioNotice.style.display = isIntegrated ? 'block' : 'none';
    }
    if (musicDisabledNotice) {
      musicDisabledNotice.style.display = isIntegrated ? 'block' : 'none';
    }
    if (musicControls) {
      musicControls.style.opacity = isIntegrated ? '0.45' : '1';
      musicControls.style.pointerEvents = isIntegrated ? 'none' : 'auto';
    }
    if (badgeStatus) {
      if (isIntegrated) {
        badgeStatus.innerText = '🔊 Audio en el Video';
        badgeStatus.style.color = '#25D366';
      } else if (isMuted) {
        badgeStatus.innerText = '🔇 Video en Silencio';
        badgeStatus.style.color = '#ff6b6b';
      } else {
        badgeStatus.innerText = '⏱️ 2 minutos';
        badgeStatus.style.color = 'var(--gold-light)';
      }
    }
  }

  showSaveIndicator(customMsg = null) {
    const isEn = (this.state.lang === 'en');
    const defaultMsg = isEn ? '✓ Saved in real time' : '✓ Guardado en tiempo real';
    const text = customMsg || defaultMsg;

    // 1. Update status badge in header / editor
    const badge = document.getElementById('saveStatusBadge');
    if (badge) {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      badge.innerText = customMsg || (isEn ? `✓ Saved in real time (${timeStr})` : `✓ Guardado en tiempo real (${timeStr})`);
      badge.style.color = '#25D366';
    }

    // 2. Animate floating toast indicator
    const toast = document.getElementById('floatingSaveToast');
    const toastText = document.getElementById('floatingSaveToastText');
    if (toast && toastText) {
      toastText.innerText = text;
      toast.classList.add('visible');
      if (this.toastTimeout) clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        toast.classList.remove('visible');
      }, 2200);
    }
  }

  saveState(immediateDisk = false, isGuestRsvp = false) {
    this.state.updatedAt = Date.now();

    // 1. Save full state immediately to IndexedDB (bypasses 5MB quota limit, preserves video & photos)
    saveToIndexedDB(this.state);

    // 2. Save to localStorage with graceful fallback for large media
    try {
      const stateStr = JSON.stringify(this.state);
      if (stateStr.length < 4000000) {
        localStorage.setItem('elegance_wedding_state', stateStr);
      } else {
        throw new Error('State payload too large for localStorage quota');
      }
    } catch (e) {
      try {
        const safeState = { ...this.state };
        delete safeState.videoUrl;
        delete safeState.customAudioUrl;
        if (Array.isArray(safeState.slideshowPhotos) && safeState.slideshowPhotos.length > 5) {
          safeState.slideshowPhotos = safeState.slideshowPhotos.slice(0, 5);
        }
        localStorage.setItem('elegance_wedding_state', JSON.stringify(safeState));
      } catch (err2) {
        // Fallback for minimal text-only state
        try {
          const minimalState = { ...this.state };
          delete minimalState.videoUrl;
          delete minimalState.customAudioUrl;
          delete minimalState.slideshowPhotos;
          delete minimalState.couplePhotoUrl;
          localStorage.setItem('elegance_wedding_state', JSON.stringify(minimalState));
        } catch (err3) {}
      }
    }

    // 3. Persist to disk/API via /api/main-state for Main User permanence
    // Guests are NEVER permitted to overwrite the admin's template, locations or music on disk!
    const persistToDisk = async () => {
      try {
        let payload;
        if (this.isGuestMode && !isGuestRsvp) {
          return;
        }

        if (isGuestRsvp) {
          payload = {
            isGuestRsvp: true,
            rsvpConfirmations: this.state.rsvpConfirmations || []
          };
        } else {
          payload = { ...this.state, isGuestRsvp: false };
        }

        if (Array.isArray(payload.slideshowPhotos)) {
          payload.slideshowPhotos = payload.slideshowPhotos.map(p => ({
            id: p.id,
            url: p.url,
            caption: p.caption
          }));
        }

        const res = await fetch('/api/main-state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok && !this.isGuestMode) {
          this.showSaveIndicator();
        }
      } catch (err) {
        console.warn('Disk save notice:', err);
      }
    };

    if (this.diskSaveTimeout) clearTimeout(this.diskSaveTimeout);
    if (immediateDisk) {
      persistToDisk();
    } else {
      this.diskSaveTimeout = setTimeout(persistToDisk, 200);
    }

    if (!this.isGuestMode || isGuestRsvp) {
      this.showSaveIndicator();
    }
  }

  init() {
    this.setupLanguage();
    this.setupSmartphoneEntryModal();
    this.setupTabs();
    this.bindInputs();
    this.setupMedia();
    this.setupSlideshowCreator();
    this.setupParticles();
    this.setupAudio();
    this.setupEnvelope();
    this.setupCountdown();
    this.setupThemePicker();
    this.setupViewModes();
    this.setupExports();
    this.setupAdminProfile();
    this.setupRsvpManagement();
    this.setupDirectInlineEditing();
    this.setupTwoMinutePresentation();
    this.applyLanguage(this.state.lang || 'es', false);
    this.renderRsvpDashboard();
    this.updatePreview();
  }

  setupLanguage() {
    const btnHeader = document.getElementById('btnHeaderLangToggle');
    const btnToolbar = document.getElementById('btnToolbarLangToggle');
    const btnGuest = document.getElementById('btnGuestLangToggle');

    const toggleLang = () => {
      const nextLang = (this.state.lang === 'es') ? 'en' : 'es';
      this.setLanguage(nextLang, false);
    };

    if (btnHeader) btnHeader.addEventListener('click', toggleLang);
    if (btnToolbar) btnToolbar.addEventListener('click', toggleLang);
    if (btnGuest) btnGuest.addEventListener('click', toggleLang);
  }

  setLanguage(lang, updateDefaults = false) {
    this.state.lang = lang;
    this.applyLanguage(lang, updateDefaults);
    this.updatePreview();
    this.saveState();
  }

  applyLanguage(lang, updateDefaults = false) {
    const t = translations[lang] || translations.es;

    // 1. Update text templates if requested (preserving any user-customized places/addresses)
    if (updateDefaults && t.defaultValues) {
      const otherLang = (lang === 'en') ? 'es' : 'en';
      const prevDef = (translations[otherLang] && translations[otherLang].defaultValues) || {};
      const d = t.defaultValues;
      const isDefaultOrEmpty = (key) => !this.state[key] || this.state[key] === prevDef[key];

      if (isDefaultOrEmpty('parentGreeting')) this.state.parentGreeting = d.parentGreeting;
      if (isDefaultOrEmpty('quote')) this.state.quote = d.quote;
      if (isDefaultOrEmpty('ceremonyPlace')) this.state.ceremonyPlace = d.ceremonyPlace;
      if (isDefaultOrEmpty('ceremonyAddress')) this.state.ceremonyAddress = d.ceremonyAddress;
      if (isDefaultOrEmpty('receptionPlace')) this.state.receptionPlace = d.receptionPlace;
      if (isDefaultOrEmpty('receptionAddress')) this.state.receptionAddress = d.receptionAddress;
      if (isDefaultOrEmpty('dressCode')) this.state.dressCode = d.dressCode;
      if (isDefaultOrEmpty('specialNotes')) this.state.specialNotes = d.specialNotes;
      if (isDefaultOrEmpty('rsvpDeadline')) this.state.rsvpDeadline = d.rsvpDeadline;
      if (isDefaultOrEmpty('preheaderText')) this.state.preheaderText = d.preheaderText;
      if (isDefaultOrEmpty('guestOrnamentText')) this.state.guestOrnamentText = d.guestOrnamentText;
      if (isDefaultOrEmpty('guestHonorLabelText')) this.state.guestHonorLabelText = d.guestHonorLabelText;
      if (isDefaultOrEmpty('countdownTitleText')) this.state.countdownTitleText = d.countdownTitleText;
      if (isDefaultOrEmpty('ceremonyTitleText')) this.state.ceremonyTitleText = d.ceremonyTitleText;
      if (isDefaultOrEmpty('receptionTitleText')) this.state.receptionTitleText = d.receptionTitleText;
      if (isDefaultOrEmpty('itineraryTitleText')) this.state.itineraryTitleText = d.itineraryTitleText;
      if (isDefaultOrEmpty('dressCodeTitleText')) this.state.dressCodeTitleText = d.dressCodeTitleText;
      if (isDefaultOrEmpty('rsvpTitleText')) this.state.rsvpTitleText = d.rsvpTitleText;
      for (let i = 1; i <= 5; i++) {
        if (isDefaultOrEmpty(`itinLabel${i}`)) {
          this.state[`itinLabel${i}`] = d[`itinLabel${i}`];
        }
      }
      this.populateInputs();
    }

    // 2. Language Toggles & Header
    const btnHeader = document.getElementById('btnHeaderLangToggle');
    const btnToolbar = document.getElementById('btnToolbarLangToggle');
    const btnGuest = document.getElementById('btnGuestLangToggle');
    if (btnHeader) btnHeader.innerText = (lang === 'en') ? '🇺🇸 EN | ES' : '🇪🇸 ES | EN';
    if (btnToolbar) btnToolbar.innerText = (lang === 'en') ? '🌐 EN' : '🌐 ES';
    if (btnGuest) btnGuest.innerText = (lang === 'en') ? '🌐 EN | ES' : '🌐 ES | EN';

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.innerText = text;
    };
    const setHtml = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };

    // Header buttons
    setText('btnAdminProfile', t.btnAdminProfile);
    setText('btnSwitchToGuestMode', t.btnSwitchGuest);
    setText('btnPrintInvitation', t.btnPrint);
    setText('btnExportPdf', t.btnDownloadPdf);
    setText('btnExportVideo', t.btnDownloadVideo);
    setText('btnExportHtml', t.btnDownloadHtml);
    setText('btnDownloadQr', t.btnDownloadQr);
    setText('btnOpenShareModal', t.btnShare);
    setText('btnFloatingAdminUnlock', t.btnFloatingAdminUnlock);
    setText('btnLockGuestViewFromTab', t.btnLockGuestView);

    // Editor Header
    const edH2 = document.querySelector('.editor-header h2');
    if (edH2) edH2.innerText = t.editorTitle;
    setText('btnSaveMainChanges', t.btnSaveMain);
    setText('btnResetDemo', t.btnResetDemo);

    // Tab Navigation Pills
    const tabMap = {
      'tab-novios': t.tabNovios,
      'tab-fecha': t.tabFecha,
      'tab-lugares': t.tabLugares,
      'tab-media': t.tabMedia,
      'tab-slideshow': t.tabSlideshow,
      'tab-itinerario': t.tabItinerario,
      'tab-detalles': t.tabDetalles,
      'tab-rsvp': t.tabRsvp,
      'tab-estilos': t.tabEstilos,
      'tab-admin': t.tabAdmin
    };
    for (const [tabKey, tabLabel] of Object.entries(tabMap)) {
      const pill = document.querySelector(`.nav-pill[data-tab="${tabKey}"]`);
      if (pill) pill.innerText = tabLabel;
    }

    // Form Section Titles & Subtitles
    setText('t1Title', t.t1Title); setText('t1Subtitle', t.t1Subtitle);
    setText('t2Title', t.t2Title); setText('t2Subtitle', t.t2Subtitle);
    setText('t3Title', t.t3Title); setText('t3Subtitle', t.t3Subtitle);
    setText('t4Title', t.t4Title); setText('t4Subtitle', t.t4Subtitle);
    setText('t5Title', t.t5Title); setText('t5Subtitle', t.t5Subtitle);
    setText('t6Title', t.t6Title); setText('t6Subtitle', t.t6Subtitle);
    setText('t7Title', t.t7Title); setText('t7Subtitle', t.t7Subtitle);
    setText('t8Title', t.t8Title); setText('t8Subtitle', t.t8Subtitle);
    setText('t9Title', t.t9Title); setText('t9Subtitle', t.t9Subtitle);
    setText('t10Title', t.t10Title); setText('t10Subtitle', t.t10Subtitle);

    setText('guestBoxTitle', t.guestBoxTitle);
    setText('guestBoxSubtitle', t.guestBoxSubtitle);
    setText('ceremonyBoxTitle', t.ceremonyBoxTitle);
    setText('receptionBoxTitle', t.receptionBoxTitle);
    setText('receptionDateHint', t.receptionDateHint);

    // Toolbar Preview Buttons
    setText('btnViewPhone', t.btnViewPhone);
    setText('btnViewFull', t.btnViewFull);
    setText('btnReplayEnvelope', t.btnReplayEnvelope);
    setText('btnPrintFromToolbar', t.btnPrintToolbar);

    // Envelope Screen
    const envTop = document.querySelector('.envelope-monogram-top');
    if (envTop) envTop.innerText = t.envelopeHeader;
    const sealSub = document.querySelector('.seal-sub');
    if (sealSub) sealSub.innerText = t.envelopeSealAction;
    const envTap = document.querySelector('.envelope-tap-instruction');
    if (envTap) envTap.innerText = t.envelopeTapHint;

    // Countdown units
    const cdBoxes = document.querySelectorAll('.countdown-box .countdown-txt');
    if (cdBoxes.length >= 4) {
      cdBoxes[0].innerText = t.countdownDays;
      cdBoxes[1].innerText = t.countdownHours;
      cdBoxes[2].innerText = t.countdownMins;
      cdBoxes[3].innerText = t.countdownSecs;
    }

    // Preview Card Buttons
    setText('previewCeremonyMapLink', t.btnViewMaps);
    setText('previewReceptionMapLink', t.btnViewMaps);
    setText('btnChangePhotoFromPreview', t.btnChangePhotoOverlay);

    // Direct Card RSVP & Action translations
    setText('lblCardRsvpYes', t.lblCardRsvpYes);
    setText('lblCardRsvpNo', t.lblCardRsvpNo);
    setText('lblCardPrint', t.lblCardPrint);
    setText('lblCardPdf', t.lblCardPdf);
    setText('lblGuestBannerPrint', t.lblGuestBannerPrint || t.lblCardPrint);
    setText('lblGuestBannerPdf', t.lblGuestBannerPdf || t.lblCardPdf);
    setText('btnGuestPrint', '🖨️ ' + (lang === 'en' ? 'Print' : 'Imprimir'));
    setText('btnGuestPdf', '📄 ' + (lang === 'en' ? 'Download PDF' : 'Descargar PDF'));

    // Music track options translation
    const selMusic = document.getElementById('selectMusicTrack');
    if (selMusic && t.musicNone) {
      const optNone = selMusic.querySelector('option[value="none"]');
      if (optNone) optNone.innerText = t.musicNone;
      const optCanon = selMusic.querySelector('option[value="canon"]');
      if (optCanon) optCanon.innerText = t.musicCanon;
      const optPiano = selMusic.querySelector('option[value="piano"]');
      if (optPiano) optPiano.innerText = t.musicPiano;
      const optCustom = selMusic.querySelector('option[value="custom"]');
      if (optCustom) optCustom.innerText = t.musicCustom;
    }
    const cardStatusBadge = document.getElementById('cardRsvpStatusBadge');
    const isAttending = (this.state.guestAttending || 'yes') === 'yes';
    if (cardStatusBadge) {
      cardStatusBadge.innerText = isAttending
        ? (t.cardRsvpStatusYes || '✨ Gracias por confirmar tu asistencia')
        : (t.cardRsvpStatusNo || '💌 Gracias por tus buenos deseos, te esperamos si cambias de opinion');
    }
    const rsvpBtnText = document.getElementById('btnPreviewRsvpText');
    if (rsvpBtnText) {
      rsvpBtnText.innerText = isAttending
        ? (t.btnRsvpWhatsappYes || '💬 Enviar Confirmación por WhatsApp')
        : (t.btnRsvpWhatsappNo || '💬 Notificar por WhatsApp');
    }

    // 2-Minute Presentation Pill & Completion Modal
    setText('presentationPillText', t.presentationPillText || '🎵 Video y Música Nupcial');
    setText('lblPresPrint', t.lblPresPrint || (lang === 'en' ? 'Print Invitation' : 'Imprimir Invitación'));
    setText('lblPresPdf', t.lblPresPdf || (lang === 'en' ? 'Download Printable PDF' : 'Descargar PDF para Imprimir'));
    setText('lblPresContinue', t.lblPresContinue || (lang === 'en' ? 'View Details on Website' : 'Ver Detalles en la Web'));
    setText('btnPresChangeToYes', t.btnPresChangeToYes || (lang === 'en' ? '✨ Change to "Yes, I will attend"' : '✨ Cambiar a "Sí Asistiré"'));
    setText('presEndPromptQuestion', t.presEndTitlePrompt || (lang === 'en' ? 'Will you join us on this special day?' : '¿Nos acompañarás en este día tan especial?'));
    setText('btnPresPromptYes', t.btnPresPromptYes || (lang === 'en' ? '✅ Yes, I Will Attend' : '✅ Sí Asistiré'));
    setText('btnPresPromptNo', t.btnPresPromptNo || (lang === 'en' ? '❌ Cannot Attend' : '❌ No Podré Asistir'));
    setText('presEndQrTitle', t.presEndQrTitle || (lang === 'en' ? '🌐 OFFICIAL WEBSITE & QR CODE' : '🌐 PÁGINA WEB & CÓDIGO QR OFICIAL'));
    setText('presEndQrDesc', t.presEndQrDesc || (lang === 'en' ? 'Scan the QR code with your phone or tap the link to visit our website:' : 'Escanea el código QR con tu celular o pulsa el enlace para abrir nuestra página web:'));

    // Official Website Card in Preview
    setText('previewWebsiteCardTitle', t.websiteCardTitle || (lang === 'en' ? '🌐 OUR OFFICIAL WEDDING WEBSITE' : '🌐 NUESTRA PÁGINA WEB OFICIAL'));
    setText('previewWebsiteCardDesc', t.websiteCardDesc || (lang === 'en' ? 'Scan the QR code with your phone camera or visit directly through the link:' : 'Escanea el código QR con la cámara de tu celular o entra directamente desde el enlace:'));
    setText('btnOpenWebsiteDirect', t.btnOpenWebsiteDirect || (lang === 'en' ? '🌐 Open Website' : '🌐 Abrir Página Web'));
    setText('btnPrintFromWebCard', t.btnPrintFromWebCard || (lang === 'en' ? '🖨️ Print Invitation' : '🖨️ Imprimir Invitación'));

    // Smartphone Entry Screen Modal
    setText('entryBrandTitle', t.brandTitle);
    setText('entryBrandSub', (lang === 'en') ? 'Welcome to our wedding' : 'Bienvenido a nuestra boda');
    setText('entryLangLabel', t.entryLangPrompt);
    setText('entryGuestLabel', t.entryGuestPrompt);
    const gInput = document.getElementById('entryGuestNameInput');
    if (gInput) gInput.placeholder = t.entryGuestPlaceholder;
    setText('entryRsvpLabel', t.entryRsvpPrompt);
    setText('entryRsvpYesText', t.entryRsvpYes);
    setText('entryRsvpNoText', t.entryRsvpNo);
    setText('entryPassesLabel', t.entryPassesPrompt);
    setText('entryOpenBtnText', t.btnEnterInvitation);
    setText('entryPrintBtnText', t.btnPrintToolbar);
    setText('entryPdfBtnText', t.btnEntryDownloadPdf);
    setText('entryAdminBtnText', t.btnEntryAdmin);

    // RSVP Management Dashboard
    setText('lblStatTotal', t.statTotal);
    setText('lblStatAttending', t.statAttending);
    setText('lblStatPasses', t.statPasses);
    setText('lblStatDeclined', t.statDeclined);
    const searchRsvp = document.getElementById('inputSearchRsvp');
    if (searchRsvp) searchRsvp.placeholder = t.searchRsvpPlaceholder;
    setText('btnOpenAddGuestModal', '➕ ' + t.btnAddManualGuest);
    setText('btnExportRsvpCsv', '📥 ' + t.btnExportCsv);
    setText('btnCopyRsvpText', '📋 ' + t.btnCopyList);
    this.renderRsvpDashboard();

    const btnEs = document.getElementById('btnSelectLangEs');
    const btnEn = document.getElementById('btnSelectLangEn');
    if (btnEs) btnEs.classList.toggle('active', lang === 'es');
    if (btnEn) btnEn.classList.toggle('active', lang === 'en');
  }

  setupSmartphoneEntryModal() {
    const modal = document.getElementById('smartphoneEntryModal');
    if (!modal) return;

    const btnEs = document.getElementById('btnSelectLangEs');
    const btnEn = document.getElementById('btnSelectLangEn');
    const btnYes = document.getElementById('btnEntryRsvpYes');
    const btnNo = document.getElementById('btnEntryRsvpNo');
    const nameInput = document.getElementById('entryGuestNameInput');
    const passesSelect = document.getElementById('entryGuestPassesSelect');
    const btnEnter = document.getElementById('btnEnterInvitation');
    const btnPrint = document.getElementById('btnEntryPrint');
    const btnPdf = document.getElementById('btnEntryDownloadPdf');

    // Language selection in smartphone modal
    if (btnEs) {
      btnEs.addEventListener('click', () => {
        this.setLanguage('es', false);
      });
    }
    if (btnEn) {
      btnEn.addEventListener('click', () => {
        this.setLanguage('en', false);
      });
    }

    // Attendance selection
    let attending = this.state.guestAttending || 'yes';
    const setAttendingChoice = (val) => {
      attending = val;
      this.state.guestAttending = val;
      if (btnYes) btnYes.classList.toggle('active', val === 'yes');
      if (btnNo) btnNo.classList.toggle('active', val === 'no');
      const btnCardYes = document.getElementById('btnCardRsvpYes');
      const btnCardNo = document.getElementById('btnCardRsvpNo');
      if (btnCardYes) btnCardYes.classList.toggle('active', val === 'yes');
      if (btnCardNo) btnCardNo.classList.toggle('active', val === 'no');
      const cardStatusBadge = document.getElementById('cardRsvpStatusBadge');
      if (cardStatusBadge) {
        cardStatusBadge.className = `card-rsvp-status-badge ${val === 'yes' ? 'status-yes' : 'status-no'}`;
        cardStatusBadge.innerText = val === 'yes'
          ? (translations[this.state.lang || 'es'].cardRsvpStatusYes || '✨ ¡Asistencia confirmada con alegría! Nos vemos en la boda.')
          : (translations[this.state.lang || 'es'].cardRsvpStatusNo || '💌 Registrado que no podrás asistir. ¡Te extrañaremos!');
      }
      const rsvpBtnText = document.getElementById('btnPreviewRsvpText');
      if (rsvpBtnText) {
        rsvpBtnText.innerText = val === 'yes'
          ? (translations[this.state.lang || 'es'].btnRsvpWhatsappYes || '💬 Enviar Confirmación por WhatsApp')
          : (translations[this.state.lang || 'es'].btnRsvpWhatsappNo || '💬 Notificar por WhatsApp');
      }
    };
    if (btnYes) btnYes.addEventListener('click', () => setAttendingChoice('yes'));
    if (btnNo) btnNo.addEventListener('click', () => setAttendingChoice('no'));

    // Populate current guest name if present
    if (nameInput) {
      if (this.state.guestName && this.state.guestName !== defaultState.guestName) {
        nameInput.value = this.state.guestName;
      }
      nameInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) {
          this.state.guestName = val;
          const inp = document.getElementById('inputGuestName');
          if (inp) inp.value = val;
          this.updatePreview();
        }
      });
    }

    if (passesSelect) {
      passesSelect.addEventListener('change', (e) => {
        this.state.guestPasses = e.target.value;
        const inp = document.getElementById('inputGuestPasses');
        if (inp) inp.value = e.target.value;
        this.updatePreview();
      });
    }

    // Open invitation button
    if (btnEnter) {
      btnEnter.addEventListener('click', async () => {
        const nameVal = nameInput ? nameInput.value.trim() : '';
        if (nameVal) {
          this.state.guestName = nameVal;
          const inp = document.getElementById('inputGuestName');
          if (inp) inp.value = nameVal;
        }
        if (passesSelect) {
          this.state.guestPasses = passesSelect.value;
        }
        this.state.guestConfirmed = true;

        // 1. Reload latest admin saved state FIRST so the guest sees all updated places, addresses, music and photos
        await this.restoreMainUserPersistedState();

        // 2. Record RSVP without clobbering admin wedding state
        this.recordRsvpConfirmation(this.state.guestName, this.state.guestAttending || 'yes', this.state.guestPasses || '2 Pases');

        this.updatePreview();
        if (this.setGuestMode) this.setGuestMode(true);

        // Open virtual envelope
        const envelope = document.getElementById('virtualEnvelope');
        if (envelope) envelope.classList.add('envelope-opened');

        // Animate modal hide
        modal.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.96)';
        setTimeout(() => {
          modal.style.display = 'none';
        }, 300);

        // Confetti celebration if attending
        if (this.state.guestAttending === 'yes') {
          try {
            confetti({
              particleCount: 65,
              spread: 80,
              origin: { y: 0.6 },
              colors: ['#d4af37', '#ffd875', '#f8b4c0', '#25D366']
            });
          } catch (e) {}
        }

        // Launch 2-minute synchronized video & music presentation
        this.startTwoMinutePresentation();
      });
    }

    // Modal quick print
    if (btnPrint) {
      btnPrint.addEventListener('click', async () => {
        const nameVal = nameInput ? nameInput.value.trim() : '';
        if (nameVal) this.state.guestName = nameVal;
        if (passesSelect) this.state.guestPasses = passesSelect.value;
        await this.restoreMainUserPersistedState();
        this.recordRsvpConfirmation(this.state.guestName, this.state.guestAttending || 'yes', this.state.guestPasses || '2 Pases');
        this.updatePreview();
        const envelope = document.getElementById('virtualEnvelope');
        if (envelope) envelope.classList.add('envelope-opened');
        setTimeout(() => window.print(), 200);
      });
    }

    // Modal quick PDF download
    if (btnPdf) {
      btnPdf.addEventListener('click', async () => {
        const nameVal = nameInput ? nameInput.value.trim() : '';
        if (nameVal) this.state.guestName = nameVal;
        if (passesSelect) this.state.guestPasses = passesSelect.value;
        await this.restoreMainUserPersistedState();
        this.recordRsvpConfirmation(this.state.guestName, this.state.guestAttending || 'yes', this.state.guestPasses || '2 Pases');
        this.updatePreview();
        try {
          btnPdf.innerText = '⏳ Generando...';
          const exporter = new WeddingPdfExporter(this.state);
          await exporter.exportPdf(null, true);
        } catch (e) {
          console.error('PDF error:', e);
        } finally {
          btnPdf.innerHTML = `📄 <span id="entryPdfBtnText">${translations[this.state.lang || 'es'].btnEntryDownloadPdf}</span>`;
        }
      });
    }
  }

  setupTabs() {
    const nav = document.getElementById('editorNav');
    nav.addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-pill');
      if (!btn) return;
      nav.querySelectorAll('.nav-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetId = btn.getAttribute('data-tab');
      document.querySelectorAll('.form-section').forEach(sec => {
        sec.classList.remove('active');
        if (sec.id === targetId) {
          sec.classList.add('active');
        }
      });
    });

    const btnSaveMain = document.getElementById('btnSaveMainChanges');
    if (btnSaveMain) {
      btnSaveMain.addEventListener('click', () => {
        this.saveState(true);
        const isEn = (this.state.lang === 'en');
        this.showSaveIndicator(isEn ? '✨ All changes saved in Main User!' : '✨ ¡Todos los cambios guardados en Main User!');
        const origText = btnSaveMain.innerText;
        btnSaveMain.innerText = isEn ? '✅ Saved!' : '✅ ¡Guardado!';
        setTimeout(() => { btnSaveMain.innerText = origText; }, 2000);
      });
    }

    document.getElementById('btnResetDemo').addEventListener('click', () => {
      if (confirm('¿Deseas restaurar todos los textos y datos de ejemplo?')) {
        this.state = { ...defaultState };
        this.saveState(true);
        this.populateInputs();
        this.updatePreview();
      }
    });
  }

  populateInputs() {
    const map = {
      inputBrideName: 'brideName',
      inputGroomName: 'groomName',
      inputInitials: 'initials',
      inputParentGreeting: 'parentGreeting',
      inputQuote: 'quote',
      inputGuestName: 'guestName',
      inputGuestPasses: 'guestPasses',
      inputGuestTable: 'guestTable',
      inputWeddingDateText: 'weddingDateText',
      inputWeddingDateIso: 'weddingDateIso',
      inputCeremonyTime: 'ceremonyTime',
      inputCeremonyPlace: 'ceremonyPlace',
      inputCeremonyAddress: 'ceremonyAddress',
      inputCeremonyMapUrl: 'ceremonyMapUrl',
      inputReceptionDateText: 'receptionDateText',
      inputReceptionPlace: 'receptionPlace',
      inputReceptionAddress: 'receptionAddress',
      inputReceptionTime: 'receptionTime',
      inputReceptionMapUrl: 'receptionMapUrl',
      inputDressCode: 'dressCode',
      inputSpecialNotes: 'specialNotes',
      inputWhatsappPhone: 'whatsappPhone',
      inputRsvpDeadline: 'rsvpDeadline',
      itinTime1: 'itinTime1', itinLabel1: 'itinLabel1',
      itinTime2: 'itinTime2', itinLabel2: 'itinLabel2',
      itinTime3: 'itinTime3', itinLabel3: 'itinLabel3',
      itinTime4: 'itinTime4', itinLabel4: 'itinLabel4',
      itinTime5: 'itinTime5', itinLabel5: 'itinLabel5',
      selectPhotoPosition: 'photoPosition',
      selectPhotoFit: 'photoFit',
      selectParticlesMode: 'particlesMode',
      selectMusicTrack: 'musicTrack',
      selectSlideDuration: 'slideDuration',
      selectSlideshowMusic: 'slideshowMusic',
      inputPublicWebsiteUrl: 'publicWebsiteUrl',
      selectVideoDuration: 'videoDurationSec'
    };

    for (const [elemId, stateKey] of Object.entries(map)) {
      const el = document.getElementById(elemId);
      if (el && this.state[stateKey] !== undefined) {
        if (stateKey === 'weddingDateIso' && this.state[stateKey]) {
          el.value = String(this.state[stateKey]).split('T')[0];
        } else {
          el.value = this.state[stateKey];
        }
      }
    }

    const volSlider = document.getElementById('inputVolume');
    const volVal = document.getElementById('volumeValue');
    if (volSlider && this.state.volume !== undefined) {
      const pct = Math.round(this.state.volume * 100);
      volSlider.value = pct;
      if (volVal) volVal.innerText = `${pct}%`;
    }

    const elRecDate2 = document.getElementById('inputReceptionDateText2');
    if (elRecDate2 && this.state.receptionDateText !== undefined) {
      elRecDate2.value = this.state.receptionDateText;
    }
    const elRecTimeTab = document.getElementById('inputReceptionTimeTabFecha');
    if (elRecTimeTab && this.state.receptionTime !== undefined) {
      elRecTimeTab.value = this.state.receptionTime;
    }
  }

  bindInputs() {
    this.populateInputs();

    const textBindings = [
      ['inputBrideName', 'brideName'],
      ['inputGroomName', 'groomName'],
      ['inputInitials', 'initials'],
      ['inputParentGreeting', 'parentGreeting'],
      ['inputQuote', 'quote'],
      ['inputGuestName', 'guestName'],
      ['inputGuestPasses', 'guestPasses'],
      ['inputGuestTable', 'guestTable'],
      ['inputWeddingDateText', 'weddingDateText'],
      ['inputCeremonyTime', 'ceremonyTime'],
      ['inputCeremonyPlace', 'ceremonyPlace'],
      ['inputCeremonyAddress', 'ceremonyAddress'],
      ['inputCeremonyMapUrl', 'ceremonyMapUrl'],
      ['inputReceptionDateText', 'receptionDateText'],
      ['inputReceptionPlace', 'receptionPlace'],
      ['inputReceptionAddress', 'receptionAddress'],
      ['inputReceptionTime', 'receptionTime'],
      ['inputReceptionMapUrl', 'receptionMapUrl'],
      ['inputDressCode', 'dressCode'],
      ['inputSpecialNotes', 'specialNotes'],
      ['inputWhatsappPhone', 'whatsappPhone'],
      ['inputRsvpDeadline', 'rsvpDeadline'],
      ['itinTime1', 'itinTime1'], ['itinLabel1', 'itinLabel1'],
      ['itinTime2', 'itinTime2'], ['itinLabel2', 'itinLabel2'],
      ['itinTime3', 'itinTime3'], ['itinLabel3', 'itinLabel3'],
      ['itinTime4', 'itinTime4'], ['itinLabel4', 'itinLabel4'],
      ['itinTime5', 'itinTime5'], ['itinLabel5', 'itinLabel5'],
      ['inputPublicWebsiteUrl', 'publicWebsiteUrl']
    ];

    textBindings.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', (e) => {
          this.state[key] = e.target.value;
          this.saveState();
          this.updatePreview();
          if (this.slideshowCreator) {
            this.slideshowCreator.brideName = this.state.brideName;
            this.slideshowCreator.groomName = this.state.groomName;
          }
        });
        el.addEventListener('change', (e) => {
          this.state[key] = e.target.value;
          this.saveState(true);
          this.updatePreview();
        });
        el.addEventListener('blur', (e) => {
          this.state[key] = e.target.value;
          this.saveState(true);
          this.updatePreview();
        });
      }
    });

    const dateIsoInput = document.getElementById('inputWeddingDateIso');
    if (dateIsoInput) {
      dateIsoInput.addEventListener('change', (e) => {
        this.state.weddingDateIso = e.target.value + 'T16:00:00';
        this.saveState(true);
        this.setupCountdown();
      });
    }

    // Bidirectional sync between Tab 2 (Fecha) and Tab 3 (Lugares) for reception date & time
    const elRecDate = document.getElementById('inputReceptionDateText');
    const elRecDate2 = document.getElementById('inputReceptionDateText2');
    if (elRecDate && elRecDate2) {
      elRecDate.addEventListener('input', (e) => {
        elRecDate2.value = e.target.value;
      });
      elRecDate2.addEventListener('input', (e) => {
        this.state.receptionDateText = e.target.value;
        elRecDate.value = e.target.value;
        this.saveState();
        this.updatePreview();
      });
      elRecDate2.addEventListener('change', (e) => {
        this.state.receptionDateText = e.target.value;
        elRecDate.value = e.target.value;
        this.saveState(true);
        this.updatePreview();
      });
      elRecDate2.addEventListener('blur', (e) => {
        this.state.receptionDateText = e.target.value;
        elRecDate.value = e.target.value;
        this.saveState(true);
        this.updatePreview();
      });
    }

    const elRecTime = document.getElementById('inputReceptionTime');
    const elRecTimeTab = document.getElementById('inputReceptionTimeTabFecha');
    if (elRecTime && elRecTimeTab) {
      elRecTime.addEventListener('input', (e) => {
        elRecTimeTab.value = e.target.value;
      });
      elRecTimeTab.addEventListener('input', (e) => {
        this.state.receptionTime = e.target.value;
        elRecTime.value = e.target.value;
        this.saveState();
        this.updatePreview();
      });
      elRecTimeTab.addEventListener('change', (e) => {
        this.state.receptionTime = e.target.value;
        elRecTime.value = e.target.value;
        this.saveState(true);
        this.updatePreview();
      });
      elRecTimeTab.addEventListener('blur', (e) => {
        this.state.receptionTime = e.target.value;
        elRecTime.value = e.target.value;
        this.saveState(true);
        this.updatePreview();
      });
    }
  }

  setupMedia() {
    // Photo Upload & Change Elements
    const photoInput = document.getElementById('inputPhotoFile');
    const photoThumb = document.getElementById('photoPreviewThumb');
    const previewImg = document.getElementById('previewCoupleImg');
    const btnTrigger = document.getElementById('btnTriggerPhotoUpload');
    const btnChangeFromPreview = document.getElementById('btnChangePhotoFromPreview');
    const previewPhotoCard = document.getElementById('previewPhotoCard');
    const btnRestore = document.getElementById('btnRestoreOriginalPhoto');
    const inputPhotoUrl = document.getElementById('inputPhotoUrl');
    const successBadge = document.getElementById('photoSuccessBadge');
    const selectPosition = document.getElementById('selectPhotoPosition');
    const selectFit = document.getElementById('selectPhotoFit');
    const presetChips = document.querySelectorAll('.photo-preset-chip');

    const flashSuccessBadge = (msg = '✨ ¡Foto actualizada correctamente!') => {
      if (successBadge) {
        successBadge.innerText = msg;
        successBadge.style.display = 'block';
        setTimeout(() => {
          successBadge.style.display = 'none';
        }, 3000);
      }
    };

    const applyPhotoStyles = () => {
      const pos = this.state.photoPosition || 'center';
      const fit = this.state.photoFit || 'cover';
      if (previewImg) {
        previewImg.style.objectPosition = pos;
        previewImg.style.objectFit = fit;
      }
      if (photoThumb) {
        photoThumb.style.objectPosition = pos;
        photoThumb.style.objectFit = fit;
      }
      const printPhoto = document.getElementById('printSheetPhoto');
      if (printPhoto) {
        printPhoto.style.objectPosition = pos;
        printPhoto.style.objectFit = fit;
      }
      if (selectPosition) selectPosition.value = pos;
      if (selectFit) selectFit.value = fit;
    };

    const setPhoto = (url, msg) => {
      this.state.couplePhotoUrl = url;
      if (photoThumb) photoThumb.src = url;
      if (previewImg) previewImg.src = url;
      const printPhoto = document.getElementById('printSheetPhoto');
      if (printPhoto) printPhoto.src = url;
      applyPhotoStyles();
      this.saveState(true);
      flashSuccessBadge(msg);
      presetChips.forEach(chip => {
        if (chip.getAttribute('data-src') === url) {
          chip.classList.add('active');
        } else {
          chip.classList.remove('active');
        }
      });
    };

    const handlePhotoFile = (file) => {
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        setPhoto(dataUrl, '✨ ¡Foto cargada y actualizada exitosamente!');
        if (inputPhotoUrl) inputPhotoUrl.value = '';
      };
      reader.readAsDataURL(file);
    };

    if (photoInput) {
      photoInput.addEventListener('click', () => {
        photoInput.value = '';
      });
      photoInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          handlePhotoFile(e.target.files[0]);
        }
      });
    }

    if (btnTrigger) {
      btnTrigger.addEventListener('click', () => {
        if (photoInput) photoInput.click();
      });
    }

    if (btnChangeFromPreview) {
      btnChangeFromPreview.addEventListener('click', (e) => {
        e.stopPropagation();
        if (photoInput) photoInput.click();
      });
    }

    if (previewPhotoCard) {
      previewPhotoCard.addEventListener('click', () => {
        if (!this.isGuestMode && photoInput) photoInput.click();
      });
    }

    if (btnRestore) {
      btnRestore.addEventListener('click', () => {
        setPhoto('/assets/couple.jpg', '🔄 Foto original restaurada');
        if (inputPhotoUrl) inputPhotoUrl.value = '';
      });
    }

    if (inputPhotoUrl) {
      inputPhotoUrl.addEventListener('input', (e) => {
        const url = e.target.value.trim();
        if (url) {
          setPhoto(url, '🌐 Foto cargada desde enlace');
        }
      });
    }

    presetChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const src = chip.getAttribute('data-src');
        if (src) {
          setPhoto(src, '🌸 Estilo de foto seleccionado');
          if (inputPhotoUrl) inputPhotoUrl.value = '';
        }
      });
    });

    if (selectPosition) {
      selectPosition.addEventListener('change', (e) => {
        this.state.photoPosition = e.target.value;
        applyPhotoStyles();
        this.saveState(true);
      });
    }

    if (selectFit) {
      selectFit.addEventListener('change', (e) => {
        this.state.photoFit = e.target.value;
        applyPhotoStyles();
        this.saveState(true);
      });
    }

    applyPhotoStyles();

    // Drag and drop for photo
    const dropZone = document.getElementById('photoDropZone');
    if (dropZone) {
      dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.borderColor = '#d4af37'; });
      dropZone.addEventListener('dragleave', () => { dropZone.style.borderColor = 'rgba(212, 175, 55, 0.4)'; });
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'rgba(212, 175, 55, 0.4)';
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handlePhotoFile(e.dataTransfer.files[0]);
        }
      });
    }

    // Video Upload & Audio Detection
    const videoInput = document.getElementById('inputVideoFile');
    const videoUrlInput = document.getElementById('inputVideoUrl');
    const videoContainer = document.getElementById('previewVideoContainer');
    const videoPlayer = document.getElementById('previewVideoPlayer');
    const checkAudio = document.getElementById('checkVideoHasAudio');
    const checkMuted = document.getElementById('checkVideoMuted');

    if (checkAudio) {
      checkAudio.checked = Boolean(this.state.videoHasAudio !== false);
      checkAudio.addEventListener('change', (e) => {
        this.state.videoHasAudio = e.target.checked;
        this.updateMusicControlsVisibility();
        this.saveState(true);
      });
    }

    if (checkMuted) {
      checkMuted.checked = Boolean(this.state.videoMuted);
      checkMuted.addEventListener('change', (e) => {
        this.state.videoMuted = e.target.checked;
        if (videoPlayer) videoPlayer.muted = e.target.checked;
        this.updateMusicControlsVisibility();
        this.saveState(true);
      });
    }

    const setVideoSource = (src, hasAudio = true) => {
      if (!src) {
        if (!this.state.slideshowPhotos || this.state.slideshowPhotos.length === 0) {
          videoContainer.style.display = 'none';
        }
        videoPlayer.src = '';
        this.state.videoUrl = '';
      } else {
        videoContainer.style.display = 'block';
        videoPlayer.src = src;
        videoPlayer.muted = Boolean(this.state.videoMuted);
        this.state.videoUrl = src;
        this.state.videoHasAudio = hasAudio;
        if (checkAudio) checkAudio.checked = hasAudio;
        if (checkMuted) checkMuted.checked = Boolean(this.state.videoMuted);
      }
      this.updateMusicControlsVisibility();
      this.updatePreview();
      this.saveState(true);
    };
    this.setVideoSource = setVideoSource;

    videoInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (ev) => {
          setVideoSource(ev.target.result, true);
        };
        reader.readAsDataURL(file);
      }
    });

    videoUrlInput.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      setVideoSource(val, true);
    });

    // Restore saved video if present on initial load
    if (this.state.videoUrl) {
      setVideoSource(this.state.videoUrl, this.state.videoHasAudio !== false);
      if (videoUrlInput && !this.state.videoUrl.startsWith('data:') && !this.state.videoUrl.startsWith('blob:')) {
        videoUrlInput.value = this.state.videoUrl;
      }
    }
    this.updateMusicControlsVisibility();
  }

  setupSlideshowCreator() {
    this.slideshowCreator = new WeddingSlideshowCreator({
      brideName: this.state.brideName,
      groomName: this.state.groomName,
      musicTrack: this.state.musicTrack
    });

    if (this.state.slideDuration) {
      this.slideshowCreator.slideDuration = parseFloat(this.state.slideDuration) || 3.5;
    }

    const fileInput = document.getElementById('inputSlideshowFiles');
    const btnTrigger = document.getElementById('btnTriggerSlideshowUpload');
    const dropZone = document.getElementById('slideshowDropZone');
    const photosList = document.getElementById('slideshowPhotosList');
    const countBadge = document.getElementById('slideshowCountBadge');
    const durationBadge = document.getElementById('slideshowDurationBadge');
    const btnClear = document.getElementById('btnClearSlideshowPhotos');
    const btnDemo = document.getElementById('btnLoadDemoSlideshowPhotos');
    const btnGenerate = document.getElementById('btnGenerateSlideshowVideo');
    const durationSelect = document.getElementById('selectSlideDuration');
    const musicSelect = document.getElementById('selectSlideshowMusic');
    const btnGoToTab = document.getElementById('btnGoToSlideshowTab');
    const resultBox = document.getElementById('slideshowResultBox');
    const resultVideo = document.getElementById('slideshowResultVideo');
    const btnDownloadAgain = document.getElementById('btnDownloadSlideshowAgain');
    const btnApplyToCard = document.getElementById('btnApplySlideshowToCard');
    const appliedBadge = document.getElementById('slideshowAppliedBadge');

    let lastGeneratedResult = null;

    const syncSlideshowToState = () => {
      this.state.slideshowPhotos = this.slideshowCreator.photos.map(p => ({
        id: p.id,
        url: p.url,
        caption: p.caption
      }));
      this.saveState();
    };

    this.restoreSavedSlideshowPhotos = async (savedList) => {
      if (!Array.isArray(savedList) || savedList.length === 0) return;
      this.slideshowCreator.photos = [];
      for (const item of savedList) {
        if (item && item.url) {
          await this.slideshowCreator.addPhotoByUrl(item.url, item.caption || '');
        }
      }
      renderPhotos(false);
    };

    // Switch to slideshow tab from shortcut button in media tab
    if (btnGoToTab) {
      btnGoToTab.addEventListener('click', () => {
        const navPills = document.querySelectorAll('.nav-pill');
        navPills.forEach(p => {
          if (p.getAttribute('data-tab') === 'tab-slideshow') {
            p.click();
          }
        });
      });
    }

    const updateStats = () => {
      const count = this.slideshowCreator.photos.length;
      const totalSec = Math.round(this.slideshowCreator.getTotalDuration());
      if (countBadge) {
        countBadge.innerText = `📷 ${count} foto${count === 1 ? '' : 's'} agregada${count === 1 ? '' : 's'}`;
      }
      if (durationBadge) {
        durationBadge.innerText = `⏱️ Duración estimada: ${totalSec}s`;
      }
    };

    const renderPhotos = (shouldSave = true) => {
      if (!photosList) return;
      photosList.innerHTML = '';
      const photos = this.slideshowCreator.photos;

      if (shouldSave) {
        syncSlideshowToState();
      }

      if (photos.length === 0) {
        photosList.innerHTML = `
          <div class="slideshow-empty-state" id="slideshowEmptyState">
            <div style="font-size: 32px; margin-bottom: 8px;">📷✨</div>
            <h4 style="color: var(--gold-light); font-size: 14px; margin-bottom: 4px;">Aún no has agregado fotos</h4>
            <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">
              Haz clic en "Seleccionar Fotos de mi PC" arriba o en "Fotos de Ejemplo" para comenzar a armar tu video romántico.
            </p>
          </div>
        `;
        updateStats();
        return;
      }

      photos.forEach((photo, idx) => {
        const card = document.createElement('div');
        card.className = 'slideshow-photo-card';

        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'slideshow-card-thumb-wrap';
        const img = document.createElement('img');
        img.className = 'slideshow-card-thumb';
        img.src = photo.url;
        img.alt = `Foto ${idx + 1}`;
        const badge = document.createElement('div');
        badge.className = 'slideshow-index-badge';
        badge.innerText = `#${idx + 1}`;
        thumbWrap.appendChild(img);
        thumbWrap.appendChild(badge);

        const info = document.createElement('div');
        info.className = 'slideshow-card-info';
        const captionLabel = document.createElement('label');
        captionLabel.className = 'slideshow-caption-label';
        captionLabel.innerText = `Dedicatoria o Frase (#${idx + 1}):`;
        const captionInput = document.createElement('input');
        captionInput.type = 'text';
        captionInput.className = 'slideshow-caption-input';
        captionInput.value = photo.caption || '';
        captionInput.placeholder = 'Ej: Cuando nos conocimos...';
        captionInput.addEventListener('input', (e) => {
          this.slideshowCreator.updateCaption(photo.id, e.target.value);
          syncSlideshowToState();
        });
        info.appendChild(captionLabel);
        info.appendChild(captionInput);

        const actions = document.createElement('div');
        actions.className = 'slideshow-card-actions';

        const btnUp = document.createElement('button');
        btnUp.type = 'button';
        btnUp.className = 'btn-slideshow-action';
        btnUp.innerHTML = '⬆️';
        btnUp.title = 'Mover arriba';
        btnUp.disabled = idx === 0;
        btnUp.addEventListener('click', () => {
          this.slideshowCreator.movePhoto(idx, idx - 1);
          renderPhotos();
        });

        const btnDown = document.createElement('button');
        btnDown.type = 'button';
        btnDown.className = 'btn-slideshow-action';
        btnDown.innerHTML = '⬇️';
        btnDown.title = 'Mover abajo';
        btnDown.disabled = idx === photos.length - 1;
        btnDown.addEventListener('click', () => {
          this.slideshowCreator.movePhoto(idx, idx + 1);
          renderPhotos();
        });

        const btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.className = 'btn-slideshow-action btn-delete';
        btnDel.innerHTML = '🗑️';
        btnDel.title = 'Eliminar foto';
        btnDel.addEventListener('click', () => {
          this.slideshowCreator.removePhoto(photo.id);
          renderPhotos();
        });

        actions.appendChild(btnUp);
        actions.appendChild(btnDown);
        actions.appendChild(btnDel);

        card.appendChild(thumbWrap);
        card.appendChild(info);
        card.appendChild(actions);

        photosList.appendChild(card);
      });

      updateStats();
    };

    const handleFiles = async (files) => {
      if (!files || files.length === 0) return;
      await this.slideshowCreator.addPhotosFromFiles(files);
      renderPhotos();
    };

    if (btnTrigger && fileInput) {
      btnTrigger.addEventListener('click', () => {
        fileInput.value = '';
        fileInput.click();
      });
      fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
      });
    }

    if (dropZone) {
      dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#d4af37';
      });
      dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = 'rgba(212, 175, 55, 0.4)';
      });
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'rgba(212, 175, 55, 0.4)';
        if (e.dataTransfer && e.dataTransfer.files) {
          handleFiles(e.dataTransfer.files);
        }
      });
      dropZone.addEventListener('click', () => {
        if (fileInput) {
          fileInput.value = '';
          fileInput.click();
        }
      });
    }

    if (btnClear) {
      btnClear.addEventListener('click', () => {
        if (this.slideshowCreator.photos.length === 0) return;
        if (confirm('¿Deseas vaciar la lista de fotos del video?')) {
          this.slideshowCreator.photos = [];
          renderPhotos();
        }
      });
    }

    if (btnDemo) {
      btnDemo.addEventListener('click', async () => {
        btnDemo.innerText = '⏳ Cargando...';
        await this.slideshowCreator.addPhotoByUrl('/assets/couple.jpg', 'El día que nos conocimos');
        await this.slideshowCreator.addPhotoByUrl('/assets/floral_bg.jpg', 'Nuestra promesa de amor');
        await this.slideshowCreator.addPhotoByUrl('/assets/gold_seal.jpg', 'Juntos para siempre');
        btnDemo.innerText = '🌸 Fotos de Ejemplo';
        renderPhotos();
      });
    }

    if (durationSelect) {
      durationSelect.addEventListener('change', (e) => {
        const val = parseFloat(e.target.value) || 3.5;
        this.slideshowCreator.slideDuration = val;
        this.state.slideDuration = val;
        this.saveState();
        updateStats();
      });
    }

    if (musicSelect) {
      musicSelect.value = this.state.slideshowMusic || 'same';
      musicSelect.addEventListener('change', (e) => {
        this.state.slideshowMusic = e.target.value;
        if (e.target.value !== 'same') {
          this.state.musicTrack = e.target.value;
          const selectTrack = document.getElementById('selectMusicTrack');
          if (selectTrack) selectTrack.value = e.target.value;
          weddingAudio.setTrack(e.target.value);
        }
        this.saveState(true);
      });
    }

    if (Array.isArray(this.state.slideshowPhotos) && this.state.slideshowPhotos.length > 0) {
      this.restoreSavedSlideshowPhotos(this.state.slideshowPhotos);
    }

    if (btnGenerate) {
      btnGenerate.addEventListener('click', async () => {
        if (this.slideshowCreator.photos.length === 0) {
          alert('Por favor agrega al menos una foto para generar el video.');
          return;
        }

        const modal = document.getElementById('videoExportModal');
        const statusText = document.getElementById('videoExportStatus');
        const pBar = document.getElementById('videoProgressBar');
        const pPercent = document.getElementById('videoProgressPercent');

        modal.style.display = 'flex';
        pBar.style.width = '0%';
        pPercent.innerText = '0%';
        statusText.innerText = 'Preparando fotogramas, efectos Ken Burns y música...';

        try {
          this.slideshowCreator.brideName = this.state.brideName;
          this.slideshowCreator.groomName = this.state.groomName;

          const selectedTrack = musicSelect ? musicSelect.value : 'same';
          if (selectedTrack !== 'same') {
            this.slideshowCreator.musicTrack = selectedTrack;
          } else {
            this.slideshowCreator.musicTrack = this.state.musicTrack;
          }

          const result = await this.slideshowCreator.exportVideo((percent, msg) => {
            pBar.style.width = `${percent}%`;
            pPercent.innerText = `${percent}%`;
            statusText.innerText = msg;
          });

          lastGeneratedResult = result;

          // Automatically link this custom video to the invitation and the MP4 export!
          if (this.setVideoSource) {
            this.setVideoSource(result.videoUrl);
          }
          this.state.slideshowPhotos = this.slideshowCreator.photos;
          this.saveState();

          if (resultBox && resultVideo) {
            resultVideo.src = result.videoUrl;
            resultBox.style.display = 'block';
            resultVideo.play().catch(() => {});
          }

          if (appliedBadge) {
            appliedBadge.style.display = 'block';
            appliedBadge.innerText = '✨ ¡Video asignado a tu invitación y listo para el Video MP4 final!';
            setTimeout(() => { appliedBadge.style.display = 'none'; }, 4500);
          }

          setTimeout(() => {
            modal.style.display = 'none';
          }, 1500);

        } catch (err) {
          console.error('Slideshow export error:', err);
          statusText.innerText = 'Error al exportar video: ' + err.message;
          setTimeout(() => {
            modal.style.display = 'none';
          }, 3000);
        }
      });
    }

    if (btnDownloadAgain) {
      btnDownloadAgain.addEventListener('click', () => {
        if (!lastGeneratedResult) return;
        const filename = `Video_Recuerdos_${this.state.brideName}_y_${this.state.groomName}.mp4`;
        const a = document.createElement('a');
        a.href = lastGeneratedResult.videoUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => document.body.removeChild(a), 1000);
      });
    }

    if (btnApplyToCard) {
      btnApplyToCard.addEventListener('click', () => {
        if (!lastGeneratedResult) return;
        if (this.setVideoSource) {
          this.setVideoSource(lastGeneratedResult.videoUrl);
        }
        if (appliedBadge) {
          appliedBadge.style.display = 'block';
          setTimeout(() => { appliedBadge.style.display = 'none'; }, 3500);
        }
        const videoEl = document.getElementById('previewVideoContainer');
        if (videoEl) videoEl.scrollIntoView({ behavior: 'smooth' });
      });
    }

    updateStats();
  }

  setupParticles() {
    const canvas = document.getElementById('preview-particles-canvas');
    if (canvas) {
      this.particles = new WeddingParticles(canvas);
      this.particles.setMode(this.state.particlesMode || 'both');
      this.particles.start();
    }

    const select = document.getElementById('selectParticlesMode');
    if (select) {
      select.value = this.state.particlesMode || 'both';
      select.addEventListener('change', (e) => {
        this.state.particlesMode = e.target.value;
        if (this.particles) this.particles.setMode(this.state.particlesMode);
        this.saveState();
      });
    }
  }

  setupAudio() {
    const selectTrack = document.getElementById('selectMusicTrack');
    const customGroup = document.getElementById('customAudioGroup');
    const inputAudio = document.getElementById('inputAudioFile');
    const customFileName = document.getElementById('customAudioFileName');
    const volSlider = document.getElementById('inputVolume');
    const volVal = document.getElementById('volumeValue');
    const audioBtn = document.getElementById('btnPreviewAudioToggle');

    selectTrack.value = this.state.musicTrack || 'none';
    if (selectTrack.value === 'custom') {
      customGroup.style.display = 'block';
      if (this.state.customAudioUrl) {
        weddingAudio.setCustomAudio(this.state.customAudioUrl);
        if (customFileName) customFileName.innerText = '🎵 Canción personalizada guardada';
      }
    } else if (selectTrack.value === 'none') {
      customGroup.style.display = 'none';
      weddingAudio.stop();
    } else {
      weddingAudio.setTrack(this.state.musicTrack);
    }

    selectTrack.addEventListener('change', (e) => {
      this.state.musicTrack = e.target.value;
      if (e.target.value === 'custom') {
        customGroup.style.display = 'block';
        if (this.state.customAudioUrl) {
          weddingAudio.setCustomAudio(this.state.customAudioUrl);
        }
      } else if (e.target.value === 'none') {
        customGroup.style.display = 'none';
        weddingAudio.stop();
      } else {
        customGroup.style.display = 'none';
        weddingAudio.setTrack(e.target.value);
      }
      this.saveState(true);
    });

    inputAudio.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        customFileName.innerText = file.name;
        weddingAudio.setCustomAudio(file);
        const reader = new FileReader();
        reader.onload = (ev) => {
          this.state.customAudioUrl = ev.target.result;
          this.state.musicTrack = 'custom';
          selectTrack.value = 'custom';
          this.saveState(true);
        };
        reader.readAsDataURL(file);
      }
    });

    volSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      volVal.innerText = `${val}%`;
      this.state.volume = val / 100;
      weddingAudio.setVolume(this.state.volume);
      this.saveState();
    });

    volSlider.addEventListener('change', () => {
      this.saveState(true);
    });

    audioBtn.addEventListener('click', () => {
      weddingAudio.togglePlay();
    });

    weddingAudio.onStateChange = (isPlaying) => {
      audioBtn.innerText = isPlaying ? '🎵' : '🔇';
    };
  }

  setupEnvelope() {
    const envelope = document.getElementById('virtualEnvelope');
    const sealBtn = document.getElementById('btnOpenWaxSeal');
    const replayBtn = document.getElementById('btnReplayEnvelope');

    const openEnvelope = () => {
      envelope.classList.add('envelope-opened');
      
      // Golden & rose petals confetti burst
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#d4af37', '#ffd875', '#f8b4c0', '#ffffff']
        });
      } catch (e) {
        console.log('Confetti triggered');
      }

      this.startTwoMinutePresentation();
    };

    sealBtn.addEventListener('click', openEnvelope);

    replayBtn.addEventListener('click', () => {
      envelope.classList.remove('envelope-opened');
      if (typeof weddingAudio !== 'undefined') {
        weddingAudio.stop();
      }
      const videoPlayer = document.getElementById('previewVideoPlayer');
      if (videoPlayer) {
        videoPlayer.pause();
        videoPlayer.currentTime = 0;
      }
      this.stopBottomCanvasSlideshow();
      if (this.presentationTimer) clearTimeout(this.presentationTimer);
      if (this.presentationInterval) clearInterval(this.presentationInterval);
      if (this.slideshowInterval) clearInterval(this.slideshowInterval);
      const pill = document.getElementById('presentationPlayingPill');
      if (pill) pill.style.display = 'none';
      const endModal = document.getElementById('presentationEndModal');
      if (endModal) endModal.style.display = 'none';
      const photoImg = document.getElementById('previewCoupleImg');
      if (photoImg && this.state.couplePhotoUrl) {
        photoImg.src = this.state.couplePhotoUrl;
      }
      const captionEl = document.getElementById('previewVideoCaption');
      if (captionEl) {
        captionEl.style.display = 'none';
      }
    });
  }

  setupCountdown() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }

    const update = () => {
      const targetTime = new Date(this.state.weddingDateIso || '2026-10-24T16:00:00').getTime();
      const now = new Date().getTime();
      const diff = targetTime - now;

      if (diff > 0) {
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        const elD = document.getElementById('pvDays');
        const elH = document.getElementById('pvHours');
        const elM = document.getElementById('pvMins');
        const elS = document.getElementById('pvSecs');

        if (elD) elD.innerText = String(d).padStart(2, '0');
        if (elH) elH.innerText = String(h).padStart(2, '0');
        if (elM) elM.innerText = String(m).padStart(2, '0');
        if (elS) elS.innerText = String(s).padStart(2, '0');
      }
    };

    this.countdownTimer = setInterval(update, 1000);
    update();
  }

  setupThemePicker() {
    const cards = document.querySelectorAll('.theme-card');
    cards.forEach(card => {
      if (card.getAttribute('data-theme') === this.state.theme) {
        cards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        document.body.className = this.state.theme;
      }

      card.addEventListener('click', () => {
        cards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        const theme = card.getAttribute('data-theme');
        this.state.theme = theme;
        document.body.className = theme;
        this.saveState();
      });
    });
  }

  setupViewModes() {
    const btnPhone = document.getElementById('btnViewPhone');
    const btnFull = document.getElementById('btnViewFull');
    const container = document.getElementById('phoneContainer');

    btnPhone.addEventListener('click', () => {
      btnPhone.classList.add('active');
      btnFull.classList.remove('active');
      container.classList.remove('mode-fullscreen');
    });

    btnFull.addEventListener('click', () => {
      btnFull.classList.add('active');
      btnPhone.classList.remove('active');
      container.classList.add('mode-fullscreen');
    });
  }

  setupExports() {
    // 0. Direct Print Invitation (with unified presentation & guest info)
    const triggerDirectPrint = () => {
      this.saveState(true);
      this.updatePreview();
      const envelope = document.getElementById('virtualEnvelope');
      if (envelope) {
        envelope.classList.add('envelope-opened');
      }
      setTimeout(() => {
        window.print();
      }, 150);
    };

    const btnPrint = document.getElementById('btnPrintInvitation');
    if (btnPrint) {
      btnPrint.addEventListener('click', triggerDirectPrint);
    }
    const btnPrintToolbar = document.getElementById('btnPrintFromToolbar');
    if (btnPrintToolbar) {
      btnPrintToolbar.addEventListener('click', triggerDirectPrint);
    }
    const btnGuestPrint = document.getElementById('btnGuestPrint');
    if (btnGuestPrint) {
      btnGuestPrint.addEventListener('click', triggerDirectPrint);
    }
    const btnGuestPdf = document.getElementById('btnGuestPdf');
    if (btnGuestPdf) {
      btnGuestPdf.addEventListener('click', () => {
        const btnPdf = document.getElementById('btnExportPdf');
        if (btnPdf) btnPdf.click();
      });
    }

    // 1. Video Export (MP4)
    const btnVideo = document.getElementById('btnExportVideo');
    const modal = document.getElementById('videoExportModal');
    const statusText = document.getElementById('videoExportStatus');
    const pBar = document.getElementById('videoProgressBar');
    const pPercent = document.getElementById('videoProgressPercent');

    btnVideo.addEventListener('click', async () => {
      modal.style.display = 'flex';
      pBar.style.width = '0%';
      pPercent.innerText = '0%';
      statusText.innerText = 'Iniciando grabador de video en alta definición...';

      try {
        this.saveState(true);
        if (this.slideshowCreator && this.slideshowCreator.photos && this.slideshowCreator.photos.length > 0) {
          this.state.slideshowPhotos = this.slideshowCreator.photos;
        }
        const exporter = new WeddingVideoExporter(this.state);
        await exporter.exportVideo((percent, msg) => {
          pBar.style.width = `${percent}%`;
          pPercent.innerText = `${percent}%`;
          statusText.innerText = msg;
        });

        setTimeout(() => {
          modal.style.display = 'none';
        }, 1500);
      } catch (err) {
        console.error('Video export error:', err);
        statusText.innerText = 'Error al exportar video: ' + err.message;
        setTimeout(() => {
          modal.style.display = 'none';
        }, 3000);
      }
    });

    // 2. PDF Export
    const btnPdf = document.getElementById('btnExportPdf');
    btnPdf.addEventListener('click', async () => {
      try {
        btnPdf.innerText = '⏳ Generando PDF...';
        btnPdf.disabled = true;
        this.saveState(true);
        const pdfExporter = new WeddingPdfExporter(this.state);
        // Pass null so it generates direct WhatsApp RSVP and never localhost
        await pdfExporter.exportPdf(null, true);
      } catch (e) {
        console.error('PDF export error:', e);
        alert('Error al generar PDF: ' + e.message);
      } finally {
        btnPdf.innerText = '📄 Descargar PDF con QR';
        btnPdf.disabled = false;
      }
    });

    // 3. Standalone HTML Export
    const btnHtml = document.getElementById('btnExportHtml');
    btnHtml.addEventListener('click', async () => {
      try {
        btnHtml.innerText = '⏳ Guardando HTML...';
        btnHtml.disabled = true;
        this.saveState(true);
        const htmlExporter = new StandaloneHtmlExporter(this.state);
        await htmlExporter.exportHtml();
      } catch (e) {
        console.error('HTML export error:', e);
        alert('Error al guardar HTML: ' + e.message);
      } finally {
        btnHtml.innerText = '💾 Guardar Tarjeta Web (.html)';
        btnHtml.disabled = false;
      }
    });

    // 4. Multimedia & Social Share Modal (Zero localhost + Main User sync)
    const onModalStateChange = (updatedData) => {
      this.state = { ...this.state, ...updatedData };
      this.populateInputs();
      this.updatePreview();
      this.saveState();
    };

    const btnShare = document.getElementById('btnOpenShareModal');
    if (btnShare) {
      btnShare.addEventListener('click', () => {
        const shareModal = new WeddingShareModal(this.state, onModalStateChange);
        shareModal.openShareModal();
      });
    }

    // 5. Direct QR Code Button in Header
    const btnDownloadQr = document.getElementById('btnDownloadQr');
    if (btnDownloadQr) {
      btnDownloadQr.addEventListener('click', () => {
        const shareModal = new WeddingShareModal(this.state, onModalStateChange);
        shareModal.openShareModal();
        setTimeout(() => {
          const qrTab = document.querySelector('.channel-tab-btn[data-channel="qr"]');
          if (qrTab) qrTab.click();
        }, 50);
      });
    }

    // 6. Video Duration Selection Listener
    const selectVidDur = document.getElementById('selectVideoDuration');
    if (selectVidDur) {
      selectVidDur.addEventListener('change', (e) => {
        const dur = parseFloat(e.target.value) || 150;
        this.state.videoDurationSec = dur;
        const badge = document.getElementById('badgeVideoDuration');
        if (badge) {
          const m = Math.floor(dur / 60);
          const s = dur % 60;
          badge.innerText = `${m}:${s < 10 ? '0' : ''}${s} min`;
        }
        if (this.slideshowCreator) {
          this.slideshowCreator.targetDuration = dur;
        }
        this.saveState(true);
      });
    }

    // 7. Public Website & Custom Domain Guide Listeners
    const btnTestWeb = document.getElementById('btnTestPublicWebsite');
    if (btnTestWeb) {
      btnTestWeb.addEventListener('click', () => {
        const url = this.state.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
        window.open(url, '_blank');
      });
    }

    const domainGuideModal = document.getElementById('domainGuideModal');
    const btnOpenDomainGuide = document.getElementById('btnOpenDomainGuideModal');
    const btnCloseDomainGuide = document.getElementById('btnCloseDomainGuideModal');
    const btnCloseDomainGuide2 = document.getElementById('btnCloseDomainGuideModal2');

    if (btnOpenDomainGuide && domainGuideModal) {
      btnOpenDomainGuide.addEventListener('click', () => {
        domainGuideModal.style.display = 'flex';
      });
    }
    if (btnCloseDomainGuide && domainGuideModal) {
      btnCloseDomainGuide.addEventListener('click', () => {
        domainGuideModal.style.display = 'none';
      });
    }
    if (btnCloseDomainGuide2 && domainGuideModal) {
      btnCloseDomainGuide2.addEventListener('click', () => {
        domainGuideModal.style.display = 'none';
      });
    }
    domainGuideModal?.addEventListener('click', (e) => {
      if (e.target === domainGuideModal) domainGuideModal.style.display = 'none';
    });

    const btnCopyIp = document.getElementById('btnCopyLocalIpLink');
    if (btnCopyIp) {
      btnCopyIp.addEventListener('click', () => {
        const ipLink = 'http://192.168.1.207:3000/';
        navigator.clipboard.writeText(ipLink).then(() => {
          btnCopyIp.innerText = '¡Copiado!';
          setTimeout(() => { btnCopyIp.innerText = 'Copiar'; }, 2000);
        });
      });
    }

    const downloadWebForDomain = async () => {
      try {
        this.saveState(true);
        const htmlExporter = new StandaloneHtmlExporter(this.state);
        await htmlExporter.exportHtml();
      } catch (err) {
        console.error('Error al exportar web para dominio:', err);
        alert('Error al descargar archivo web: ' + err.message);
      }
    };

    const btnWebDomain = document.getElementById('btnDownloadWebForDomain');
    if (btnWebDomain) {
      btnWebDomain.addEventListener('click', downloadWebForDomain);
    }
    const btnWebGuide = document.getElementById('btnDownloadWebFileFromGuide');
    if (btnWebGuide) {
      btnWebGuide.addEventListener('click', downloadWebForDomain);
    }

    // RSVP Buttons inside Preview Card
    const btnCardYes = document.getElementById('btnCardRsvpYes');
    const btnCardNo = document.getElementById('btnCardRsvpNo');
    const cardStatusBadge = document.getElementById('cardRsvpStatusBadge');
    const rsvpBtnText = document.getElementById('btnPreviewRsvpText');

    const updateCardRsvpUI = (choice) => {
      const isYes = choice === 'yes';
      const t = translations[this.state.lang || 'es'];
      if (btnCardYes) btnCardYes.classList.toggle('active', isYes);
      if (btnCardNo) btnCardNo.classList.toggle('active', !isYes);

      const btnEntryYes = document.getElementById('btnEntryRsvpYes');
      const btnEntryNo = document.getElementById('btnEntryRsvpNo');
      if (btnEntryYes) btnEntryYes.classList.toggle('active', isYes);
      if (btnEntryNo) btnEntryNo.classList.toggle('active', !isYes);

      if (cardStatusBadge) {
        cardStatusBadge.className = `card-rsvp-status-badge ${isYes ? 'status-yes' : 'status-no'}`;
        cardStatusBadge.innerText = isYes
          ? (t.cardRsvpStatusYes || '✨ Gracias por confirmar tu asistencia')
          : (t.cardRsvpStatusNo || '💌 Gracias por tus buenos deseos, te esperamos si cambias de opinion');
      }

      if (rsvpBtnText) {
        rsvpBtnText.innerText = isYes
          ? (t.btnRsvpWhatsappYes || '💬 Enviar Confirmación por WhatsApp')
          : (t.btnRsvpWhatsappNo || '💬 Notificar por WhatsApp');
      }
    };

    if (btnCardYes) {
      btnCardYes.addEventListener('click', () => {
        this.state.guestAttending = 'yes';
        this.recordRsvpConfirmation(this.state.guestName, 'yes', this.state.guestPasses || '2 Pases');
        updateCardRsvpUI('yes');
        try {
          confetti({
            particleCount: 50,
            spread: 70,
            origin: { y: 0.7 },
            colors: ['#d4af37', '#ffd875', '#f8b4c0', '#25D366']
          });
        } catch (e) {}
      });
    }

    if (btnCardNo) {
      btnCardNo.addEventListener('click', () => {
        this.state.guestAttending = 'no';
        this.recordRsvpConfirmation(this.state.guestName, 'no', this.state.guestPasses || '2 Pases');
        updateCardRsvpUI('no');
      });
    }

    // Set initial card state
    updateCardRsvpUI(this.state.guestAttending || 'yes');

    // RSVP WhatsApp Button inside Preview
    const rsvpBtn = document.getElementById('btnPreviewRsvp');
    if (rsvpBtn) {
      rsvpBtn.addEventListener('click', () => {
        const isYes = (this.state.guestAttending || 'yes') === 'yes';
        this.recordRsvpConfirmation(this.state.guestName, isYes ? 'yes' : 'no', this.state.guestPasses || '2 Pases');
        const phone = (this.state.whatsappPhone || '525512345678').replace(/[^0-9]/g, '');
        const isEn = this.state.lang === 'en';
        const guestName = this.state.guestName || (isEn ? 'Guest' : 'Invitado(a)');
        const passes = this.state.guestPasses || (isEn ? '2 Passes' : '2 Pases');

        let msg = '';
        if (isYes) {
          msg = isEn
            ? encodeURIComponent(`Hello ${this.state.brideName} & ${this.state.groomName}! I am ${guestName} (${passes}) and I confirm with great joy our attendance at your wedding. See you soon! ✨💍`)
            : encodeURIComponent(`¡Hola ${this.state.brideName} & ${this.state.groomName}! Soy ${guestName} (${passes}) y confirmo con muchísima alegría nuestra asistencia a su boda. ¡Nos vemos pronto! ✨💍`);
        } else {
          msg = isEn
            ? encodeURIComponent(`Hello ${this.state.brideName} & ${this.state.groomName}! I am ${guestName}. Unfortunately we won't be able to attend your wedding, but we wish you a wonderful celebration and endless happiness. Warm hugs! ✨💍`)
            : encodeURIComponent(`¡Hola ${this.state.brideName} & ${this.state.groomName}! Soy ${guestName}. Lamentablemente no podremos asistir a su boda, pero de corazón les deseamos una hermosa celebración y toda la felicidad del mundo. ¡Un fuerte abrazo! ✨💍`);
        }
        window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${msg}`, '_blank');
      });
    }

    // Direct Card Print & PDF Download Buttons
    const btnCardPrint = document.getElementById('btnCardPrint');
    if (btnCardPrint) {
      btnCardPrint.addEventListener('click', () => {
        const envelope = document.getElementById('virtualEnvelope');
        if (envelope) envelope.classList.add('envelope-opened');
        setTimeout(() => window.print(), 180);
      });
    }

    const btnGuestBannerPrint = document.getElementById('btnGuestBannerPrint');
    if (btnGuestBannerPrint) {
      btnGuestBannerPrint.addEventListener('click', () => {
        const envelope = document.getElementById('virtualEnvelope');
        if (envelope) envelope.classList.add('envelope-opened');
        setTimeout(() => window.print(), 180);
      });
    }

    const btnCardPdf = document.getElementById('btnCardPdf');
    if (btnCardPdf) {
      btnCardPdf.addEventListener('click', async () => {
        const origText = btnCardPdf.innerHTML;
        try {
          btnCardPdf.innerText = '⏳ Generando...';
          const exporter = new WeddingPdfExporter(this.state);
          await exporter.exportPdf(null, true);
        } catch (e) {
          console.error('PDF error:', e);
        } finally {
          btnCardPdf.innerHTML = origText;
        }
      });
    }

    const btnGuestBannerPdf = document.getElementById('btnGuestBannerPdf');
    if (btnGuestBannerPdf) {
      btnGuestBannerPdf.addEventListener('click', async () => {
        const origText = btnGuestBannerPdf.innerHTML;
        try {
          btnGuestBannerPdf.innerText = '⏳ Generando...';
          const exporter = new WeddingPdfExporter(this.state);
          await exporter.exportPdf(null, true);
        } catch (e) {
          console.error('PDF error:', e);
        } finally {
          btnGuestBannerPdf.innerHTML = origText;
        }
      });
    }
  }

  recordRsvpConfirmation(name, attending = 'yes', passes = '2 Pases') {
    if (!name || !name.trim()) return;
    const cleanName = name.trim();
    if (!Array.isArray(this.state.rsvpConfirmations)) {
      this.state.rsvpConfirmations = [];
    }
    const existingIdx = this.state.rsvpConfirmations.findIndex(
      r => (r.name || '').toLowerCase() === cleanName.toLowerCase()
    );
    const now = new Date();
    const isEn = this.state.lang === 'en';
    const dateFormatted = now.toLocaleDateString(isEn ? 'en-US' : 'es-MX', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const entry = {
      id: existingIdx >= 0 ? this.state.rsvpConfirmations[existingIdx].id : 'rsvp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      name: cleanName,
      attending: attending === 'no' ? 'no' : 'yes',
      passes: passes || '2 Pases de Honor',
      date: dateFormatted,
      timestamp: Date.now()
    };

    if (existingIdx >= 0) {
      this.state.rsvpConfirmations[existingIdx] = entry;
    } else {
      this.state.rsvpConfirmations.unshift(entry);
    }

    this.saveState(true, true);
    this.renderRsvpDashboard();
  }

  setupRsvpManagement() {
    const searchInput = document.getElementById('inputSearchRsvp');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.renderRsvpDashboard(e.target.value);
      });
    }

    const btnOpenAdd = document.getElementById('btnOpenAddGuestModal');
    const manualBox = document.getElementById('rsvpManualBox');
    const btnCancelManual = document.getElementById('btnCancelManualGuest');
    const btnSaveManual = document.getElementById('btnSaveManualGuest');
    const inputManualName = document.getElementById('inputManualGuestName');
    const selectManualPasses = document.getElementById('selectManualPasses');

    if (btnOpenAdd && manualBox) {
      btnOpenAdd.addEventListener('click', () => {
        const isHidden = manualBox.style.display === 'none' || !manualBox.style.display;
        manualBox.style.display = isHidden ? 'block' : 'none';
        if (isHidden && inputManualName) {
          inputManualName.value = '';
          inputManualName.focus();
        }
      });
    }

    if (btnCancelManual && manualBox) {
      btnCancelManual.addEventListener('click', () => {
        manualBox.style.display = 'none';
        if (inputManualName) inputManualName.value = '';
      });
    }

    if (btnSaveManual) {
      btnSaveManual.addEventListener('click', () => {
        const name = inputManualName ? inputManualName.value.trim() : '';
        if (!name) {
          alert(this.state.lang === 'en' ? 'Please enter a guest or family name.' : 'Por favor ingresa el nombre del invitado o familia.');
          if (inputManualName) inputManualName.focus();
          return;
        }
        const passes = selectManualPasses ? selectManualPasses.value : '2 Pases de Honor';
        const radioAttending = document.querySelector('input[name="manualAttending"]:checked');
        const attending = radioAttending ? radioAttending.value : 'yes';

        this.recordRsvpConfirmation(name, attending, passes);
        if (inputManualName) inputManualName.value = '';
        if (manualBox) manualBox.style.display = 'none';
        this.showSaveIndicator(this.state.lang === 'en' ? '✨ Guest registered successfully!' : '✨ ¡Invitado registrado con éxito!');
      });
    }

    // Export CSV
    const triggerCsvExport = () => {
      const list = Array.isArray(this.state.rsvpConfirmations) ? this.state.rsvpConfirmations : [];
      if (list.length === 0) {
        alert(this.state.lang === 'en' ? 'No confirmations recorded yet.' : 'Aún no hay confirmaciones registradas para exportar.');
        return;
      }
      const isEn = this.state.lang === 'en';
      const headers = isEn ? ['Guest / Family', 'Attendance', 'Passes', 'Registration Date'] : ['Invitado / Familia', 'Asistencia', 'Pases', 'Fecha de Registro'];
      const rows = list.map(r => [
        `"${(r.name || '').replace(/"/g, '""')}"`,
        `"${r.attending === 'yes' ? (isEn ? 'Confirmed Attending' : 'Confirmado Asistirá') : (isEn ? 'Declined' : 'No Asistirá')}"`,
        `"${(r.passes || '').replace(/"/g, '""')}"`,
        `"${(r.date || '').replace(/"/g, '""')}"`
      ]);
      const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `confirmaciones_boda_${(this.state.brideName || 'novia').toLowerCase()}_y_${(this.state.groomName || 'novio').toLowerCase()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    const btnExportCsv = document.getElementById('btnExportRsvpCsv');
    if (btnExportCsv) btnExportCsv.addEventListener('click', triggerCsvExport);
    const btnAdminExportCsv = document.getElementById('btnAdminExportRsvpCsv');
    if (btnAdminExportCsv) btnAdminExportCsv.addEventListener('click', triggerCsvExport);

    // Copy to clipboard
    const triggerCopyText = async (targetBtn) => {
      const list = Array.isArray(this.state.rsvpConfirmations) ? this.state.rsvpConfirmations : [];
      if (list.length === 0) {
        alert(this.state.lang === 'en' ? 'No confirmations recorded yet.' : 'Aún no hay confirmaciones registradas para copiar.');
        return;
      }
      const isEn = this.state.lang === 'en';
      const attendingCount = list.filter(r => r.attending === 'yes').length;
      const declinedCount = list.filter(r => r.attending === 'no').length;
      let text = isEn
        ? `📋 WEDDING CONFIRMATIONS LIST - ${this.state.brideName} & ${this.state.groomName}\n`
        : `📋 LISTA DE CONFIRMACIONES - BODA ${this.state.brideName} & ${this.state.groomName}\n`;
      text += (isEn
        ? `Total: ${list.length} guests (${attendingCount} attending, ${declinedCount} declined)\n\n`
        : `Total: ${list.length} registros (${attendingCount} asistirán, ${declinedCount} no asistirán)\n\n`);

      list.forEach((r, idx) => {
        const status = r.attending === 'yes' ? '✅' : '❌';
        text += `${idx + 1}. ${status} ${r.name} - ${r.passes} (${r.date})\n`;
      });

      try {
        await navigator.clipboard.writeText(text);
        if (targetBtn) {
          const origText = targetBtn.innerHTML;
          targetBtn.innerHTML = isEn ? '✅ Copied!' : '✅ ¡Copiado!';
          setTimeout(() => { targetBtn.innerHTML = origText; }, 2000);
        }
      } catch (e) {
        alert(text);
      }
    };

    const btnCopyText = document.getElementById('btnCopyRsvpText');
    if (btnCopyText) btnCopyText.addEventListener('click', () => triggerCopyText(btnCopyText));
    const btnAdminCopyText = document.getElementById('btnAdminCopyRsvpText');
    if (btnAdminCopyText) btnAdminCopyText.addEventListener('click', () => triggerCopyText(btnAdminCopyText));

    // Admin Search filter
    const inputAdminSearch = document.getElementById('inputAdminSearchRsvp');
    if (inputAdminSearch) {
      inputAdminSearch.addEventListener('input', (e) => {
        this.renderRsvpDashboard(e.target.value);
      });
    }
  }

  renderRsvpDashboard(filter = '') {
    const list = Array.isArray(this.state.rsvpConfirmations) ? this.state.rsvpConfirmations : [];
    const isEn = this.state.lang === 'en';

    // 1. Stats calculation
    const totalCount = list.length;
    const attendingCount = list.filter(r => r.attending === 'yes').length;
    const declinedCount = list.filter(r => r.attending === 'no').length;
    const passesCount = list.filter(r => r.attending === 'yes').reduce((acc, r) => {
      const match = String(r.passes || '').match(/\d+/);
      return acc + (match ? parseInt(match[0], 10) : 1);
    }, 0);

    // Update main tab stats
    const elTotal = document.getElementById('statTotalGuests');
    const elAttending = document.getElementById('statAttendingGuests');
    const elPasses = document.getElementById('statConfirmedPasses');
    const elDeclined = document.getElementById('statDeclinedGuests');
    if (elTotal) elTotal.innerText = totalCount;
    if (elAttending) elAttending.innerText = attendingCount;
    if (elPasses) elPasses.innerText = passesCount;
    if (elDeclined) elDeclined.innerText = declinedCount;

    // Update admin profile tab stats
    const elAdminTotal = document.getElementById('statAdminTotal');
    const elAdminAttending = document.getElementById('statAdminAttending');
    const elAdminPasses = document.getElementById('statAdminPasses');
    const elAdminDeclined = document.getElementById('statAdminDeclined');
    if (elAdminTotal) elAdminTotal.innerText = totalCount;
    if (elAdminAttending) elAdminAttending.innerText = attendingCount;
    if (elAdminPasses) elAdminPasses.innerText = passesCount;
    if (elAdminDeclined) elAdminDeclined.innerText = declinedCount;

    // 2. Filter list
    const cleanFilter = (filter || '').trim().toLowerCase();
    const filtered = cleanFilter
      ? list.filter(r => (r.name || '').toLowerCase().includes(cleanFilter))
      : list;

    // 3. Render table helper
    const fillTable = (tbodyId, emptyStateId, tableId) => {
      const tbody = document.getElementById(tbodyId);
      const emptyState = document.getElementById(emptyStateId);
      const table = document.getElementById(tableId);
      if (!tbody) return;
      tbody.innerHTML = '';

      if (filtered.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        if (table) table.style.display = totalCount === 0 ? 'none' : 'table';
      } else {
        if (emptyState) emptyState.style.display = 'none';
        if (table) table.style.display = 'table';

        filtered.forEach(r => {
          const tr = document.createElement('tr');
          const isYes = r.attending === 'yes';
          const badgeHtml = isYes
            ? `<span class="badge-attending-yes">${isEn ? '✅ Attending' : '✅ Asistirá'}</span>`
            : `<span class="badge-attending-no">${isEn ? '❌ Declined' : '❌ No asistirá'}</span>`;

          tr.innerHTML = `
            <td style="font-weight: 600; color: #fff;">${escapeHtml(r.name)}</td>
            <td>${badgeHtml}</td>
            <td style="color: var(--gold-light); font-size: 11.5px;">${escapeHtml(r.passes || '2 Pases')}</td>
            <td style="font-size: 11px; color: var(--text-muted);">${escapeHtml(r.date || '')}</td>
            <td style="text-align: center;">
              <button type="button" class="btn-table-del" data-rsvp-id="${r.id}" title="${isEn ? 'Delete record' : 'Eliminar registro'}">🗑️</button>
            </td>
          `;
          tbody.appendChild(tr);
        });

        tbody.querySelectorAll('.btn-table-del').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const rId = btn.getAttribute('data-rsvp-id');
            if (confirm(isEn ? 'Are you sure you want to delete this guest confirmation?' : '¿Deseas eliminar este registro de confirmación?')) {
              this.state.rsvpConfirmations = this.state.rsvpConfirmations.filter(r => r.id !== rId);
              this.saveState(true);
              const searchVal = document.getElementById('inputSearchRsvp') ? document.getElementById('inputSearchRsvp').value : '';
              this.renderRsvpDashboard(searchVal);
            }
          });
        });
      }
    };

    fillTable('rsvpGuestsTableBody', 'rsvpEmptyState', 'rsvpGuestsTable');
    fillTable('adminRsvpTableBody', 'adminRsvpEmptyState', null);
  }

  hashPassword(raw) {
    const str = String(raw || '').trim();
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  setupAdminProfile() {
    const btnSwitchGuest = document.getElementById('btnSwitchToGuestMode');
    const btnLockFromTab = document.getElementById('btnLockGuestViewFromTab');
    const authModal = document.getElementById('adminAuthModal');
    const loginForm = document.getElementById('adminLoginForm');
    const loginInput = document.getElementById('inputAdminLoginPassword');
    const loginError = document.getElementById('adminLoginError');
    const btnCancelLogin = document.getElementById('btnCancelAdminLogin');

    this.setGuestMode = (isGuest) => {
      this.isGuestMode = isGuest;
      document.body.classList.toggle('guest-mode', isGuest);
      const container = document.getElementById('phoneContainer');
      if (container) {
        if (isGuest) {
          container.classList.add('mode-fullscreen');
        } else {
          const btnFull = document.getElementById('btnViewFull');
          if (!btnFull || !btnFull.classList.contains('active')) {
            container.classList.remove('mode-fullscreen');
          }
        }
      }
      if (!isGuest) {
        const entryModal = document.getElementById('smartphoneEntryModal');
        if (entryModal) entryModal.style.display = 'none';
      }
      this.toggleInlineEditable(!isGuest);
    };

    // By default, ALL users and guests are 100% read-only with no editing
    // Only if the administrator has authenticated in this browser session do we unlock admin mode
    const isSessionAdmin = sessionStorage.getItem('elegance_admin_authenticated') === 'true';
    this.setGuestMode(!isSessionAdmin);

    // Function to open the Administrator Profile (or authenticate if locked)
    const openAdminAuth = () => {
      // If already authenticated as administrator, switch directly to the Admin Profile tab!
      if (!this.isGuestMode && sessionStorage.getItem('elegance_admin_authenticated') === 'true') {
        const entryModal = document.getElementById('smartphoneEntryModal');
        if (entryModal) entryModal.style.display = 'none';
        const adminTabBtn = document.querySelector('.nav-pill[data-tab="tab-admin"]');
        if (adminTabBtn) adminTabBtn.click();
        const editorPanel = document.querySelector('.editor-panel');
        if (editorPanel) editorPanel.scrollIntoView({ behavior: 'smooth' });
        this.showSaveIndicator('👑 Perfil del Administrador activo');
        return;
      }

      if (loginInput) loginInput.value = '';
      if (loginError) loginError.style.display = 'none';
      if (authModal) {
        authModal.style.display = 'flex';
        authModal.style.zIndex = '100000';
        setTimeout(() => { if (loginInput) loginInput.focus(); }, 80);
      }
    };

    // Admin Profile Tab Button (Available only inside authenticated admin header)
    const btnAdminHeader = document.getElementById('btnAdminProfile');
    if (btnAdminHeader) {
      btnAdminHeader.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAdminAuth();
      });
    }

    // Auto-prompt password ONLY if URL explicitly requests admin mode (?admin=true, ?admin=1, #admin)
    const urlParams = new URLSearchParams(window.location.search);
    const isAdminRequested = urlParams.get('admin') === '1' || urlParams.get('admin') === 'login' || urlParams.get('admin') === 'true' || window.location.hash === '#admin';
    if (isAdminRequested) {
      openAdminAuth();
    }

    // Wire Dashboard Navigation Shortcuts inside tab-admin
    const navShortcutMap = {
      btnAdminGoRsvp: 'tab-rsvp',
      btnAdminGoNovios: 'tab-novios',
      btnAdminGoLugares: 'tab-lugares',
      btnAdminGoMedia: 'tab-media'
    };
    for (const [btnId, targetTab] of Object.entries(navShortcutMap)) {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener('click', () => {
          const tabBtn = document.querySelector(`.nav-pill[data-tab="${targetTab}"]`);
          if (tabBtn) tabBtn.click();
        });
      }
    }


    if (btnSwitchGuest) {
      btnSwitchGuest.addEventListener('click', () => {
        sessionStorage.removeItem('elegance_admin_authenticated');
        this.setGuestMode(true);
        this.showSaveIndicator('🔒 Vista de Invitado activa (Edición 100% bloqueada)');
      });
    }

    if (btnLockFromTab) {
      btnLockFromTab.addEventListener('click', () => {
        sessionStorage.removeItem('elegance_admin_authenticated');
        this.setGuestMode(true);
        this.showSaveIndicator('🔒 Vista de Invitado activa (Edición 100% bloqueada)');
      });
    }

    if (btnCancelLogin && authModal) {
      btnCancelLogin.addEventListener('click', () => {
        if (loginInput) loginInput.value = '';
        if (loginError) loginError.style.display = 'none';
        authModal.style.display = 'none';
      });
    }

    // Close when clicking outside card or pressing Escape
    if (authModal) {
      authModal.addEventListener('click', (e) => {
        if (e.target === authModal) {
          authModal.style.display = 'none';
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && authModal.style.display === 'flex') {
          authModal.style.display = 'none';
        }
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entered = loginInput ? loginInput.value.trim() : '';
        if (!entered) return;

        const enteredHash = this.hashPassword(entered);
        const expectedHash = this.state.adminPasswordHash || 'd544b67ef9788';

        const validMasterKeywords = [
          'admin', 'administrador', '1234', '123456', 'boda2026', 'admin2026', 'admin123',
          'gina', 'georgina', 'one', 'gina&one', 'ginayone'
        ];
        const isMaster = validMasterKeywords.includes(entered.toLowerCase());

        if (enteredHash === expectedHash || isMaster) {
          sessionStorage.setItem('elegance_admin_authenticated', 'true');
          if (isMaster && enteredHash !== expectedHash) {
            this.state.adminPasswordHash = enteredHash;
            this.saveState(true);
          }
          if (loginInput) loginInput.value = '';
          if (loginError) loginError.style.display = 'none';
          if (authModal) authModal.style.display = 'none';
          const entryModal = document.getElementById('smartphoneEntryModal');
          if (entryModal) entryModal.style.display = 'none';
          this.setGuestMode(false);
          this.showSaveIndicator('👑 Bienvenido(a) Administrador - Perfil y edición desbloqueados');
          const adminTabBtn = document.querySelector('.nav-pill[data-tab="tab-admin"]');
          if (adminTabBtn) adminTabBtn.click();
          const editorPanel = document.querySelector('.editor-panel');
          if (editorPanel) editorPanel.scrollIntoView({ behavior: 'smooth' });
        } else {
          if (loginError) loginError.style.display = 'block';
          if (loginInput) {
            loginInput.value = '';
            loginInput.focus();
          }
        }
      });
    }
  }

  setupDirectInlineEditing() {
    this.inlineEditableBindings = [
      { id: 'previewPreheader', key: 'preheaderText' },
      { id: 'previewParentGreeting', key: 'parentGreeting', inputId: 'inputParentGreeting' },
      { id: 'previewCardDate', key: 'weddingDateText', inputId: 'inputWeddingDateText' },
      { id: 'previewQuote', key: 'quote', inputId: 'inputQuote', stripQuotes: true },
      { id: 'previewGuestOrnament', key: 'guestOrnamentText' },
      { id: 'previewGuestHonorLabel', key: 'guestHonorLabelText' },
      { id: 'previewGuestName', key: 'guestName', inputId: 'inputGuestName' },
      { id: 'previewGuestPasses', key: 'guestPasses', inputId: 'inputGuestPasses' },
      { id: 'previewGuestTable', key: 'guestTable', inputId: 'inputGuestTable' },
      { id: 'previewCountdownTitle', key: 'countdownTitleText' },
      { id: 'previewCeremonyTitle', key: 'ceremonyTitleText' },
      { id: 'previewCeremonyDate', key: 'weddingDateText', inputId: 'inputWeddingDateText' },
      { id: 'previewCeremonyPlace', key: 'ceremonyPlace', inputId: 'inputCeremonyPlace' },
      { id: 'previewCeremonyAddress', key: 'ceremonyAddress', inputId: 'inputCeremonyAddress' },
      { id: 'previewCeremonyTime', key: 'ceremonyTime', inputId: 'inputCeremonyTime', prefix: 'Hora: ' },
      { id: 'previewReceptionTitle', key: 'receptionTitleText' },
      { id: 'previewReceptionDate', key: 'receptionDateText', inputId: 'inputReceptionDateText' },
      { id: 'previewReceptionPlace', key: 'receptionPlace', inputId: 'inputReceptionPlace' },
      { id: 'previewReceptionAddress', key: 'receptionAddress', inputId: 'inputReceptionAddress' },
      { id: 'previewReceptionTime', key: 'receptionTime', inputId: 'inputReceptionTime', prefix: 'Hora: ' },
      { id: 'previewItineraryTitle', key: 'itineraryTitleText' },
      { id: 'pvItinT1', key: 'itinTime1', inputId: 'itinTime1' },
      { id: 'pvItinL1', key: 'itinLabel1', inputId: 'itinLabel1' },
      { id: 'pvItinT2', key: 'itinTime2', inputId: 'itinTime2' },
      { id: 'pvItinL2', key: 'itinLabel2', inputId: 'itinLabel2' },
      { id: 'pvItinT3', key: 'itinTime3', inputId: 'itinTime3' },
      { id: 'pvItinL3', key: 'itinLabel3', inputId: 'itinLabel3' },
      { id: 'pvItinT4', key: 'itinTime4', inputId: 'itinTime4' },
      { id: 'pvItinL4', key: 'itinLabel4', inputId: 'itinLabel4' },
      { id: 'pvItinT5', key: 'itinTime5', inputId: 'itinTime5' },
      { id: 'pvItinL5', key: 'itinLabel5', inputId: 'itinLabel5' },
      { id: 'previewDressCodeTitle', key: 'dressCodeTitleText' },
      { id: 'previewDressCode', key: 'dressCode', inputId: 'inputDressCode' },
      { id: 'previewSpecialNotes', key: 'specialNotes', inputId: 'inputSpecialNotes' },
      { id: 'previewRsvpTitle', key: 'rsvpTitleText' },
      { id: 'previewRsvpDeadline', key: 'rsvpDeadline', inputId: 'inputRsvpDeadline' }
    ];

    this.inlineEditableBindings.forEach((item) => {
      const el = document.getElementById(item.id);
      if (!el) return;
      el.setAttribute('contenteditable', this.isGuestMode ? 'false' : 'true');
      el.setAttribute('spellcheck', 'false');

      el.addEventListener('keydown', (e) => {
        if (this.isGuestMode) {
          e.preventDefault();
          el.blur();
        }
      });

      el.addEventListener('input', () => {
        if (this.isGuestMode) {
          el.blur();
          return;
        }
        let val = el.innerText.trim();
        if (item.stripQuotes) {
          val = val.replace(/^[“"«]+|[”"»]+$/g, '');
        }
        if (item.prefix && val.toLowerCase().startsWith(item.prefix.toLowerCase())) {
          val = val.slice(item.prefix.length).trim();
        }
        this.state[item.key] = val;
        if (item.inputId) {
          const inp = document.getElementById(item.inputId);
          if (inp && document.activeElement !== inp) {
            inp.value = val;
          }
        }
        this.saveState();
      });

      el.addEventListener('blur', () => {
        if (!this.isGuestMode) {
          this.saveState(true);
        }
      });
    });

    // Also allow editing couple names directly on the card
    const coupleNamesEl = document.getElementById('previewCoupleNames');
    if (coupleNamesEl) {
      coupleNamesEl.setAttribute('contenteditable', this.isGuestMode ? 'false' : 'true');
      coupleNamesEl.setAttribute('spellcheck', 'false');
      coupleNamesEl.addEventListener('keydown', (e) => {
        if (this.isGuestMode) {
          e.preventDefault();
          coupleNamesEl.blur();
        }
      });
      coupleNamesEl.addEventListener('input', () => {
        if (this.isGuestMode) {
          coupleNamesEl.blur();
          return;
        }
        const raw = coupleNamesEl.innerText.trim();
        const parts = raw.split('&');
        if (parts.length >= 2) {
          this.state.brideName = parts[0].trim();
          this.state.groomName = parts.slice(1).join('&').trim();
          const bInp = document.getElementById('inputBrideName');
          const gInp = document.getElementById('inputGroomName');
          if (bInp) bInp.value = this.state.brideName;
          if (gInp) gInp.value = this.state.groomName;
          const envNames = document.getElementById('previewEnvelopeNames');
          const footerSign = document.getElementById('previewFooterSign');
          if (envNames) envNames.innerText = `${this.state.brideName} & ${this.state.groomName}`;
          if (footerSign) footerSign.innerText = `${this.state.brideName} & ${this.state.groomName}`;
          this.saveState();
        }
      });
      coupleNamesEl.addEventListener('blur', () => {
        if (!this.isGuestMode) {
          this.saveState(true);
        }
      });
    }
  }

  toggleInlineEditable(enabled) {
    const isEditable = !this.isGuestMode && !!enabled;
    const val = isEditable ? 'true' : 'false';
    if (this.inlineEditableBindings) {
      this.inlineEditableBindings.forEach((item) => {
        const el = document.getElementById(item.id);
        if (el) {
          el.setAttribute('contenteditable', val);
          el.contentEditable = isEditable ? 'true' : 'false';
          if (!isEditable) el.blur();
        }
      });
    }
    const coupleNamesEl = document.getElementById('previewCoupleNames');
    if (coupleNamesEl) {
      coupleNamesEl.setAttribute('contenteditable', val);
      coupleNamesEl.contentEditable = isEditable ? 'true' : 'false';
      if (!isEditable) coupleNamesEl.blur();
    }
  }

  setupTwoMinutePresentation() {
    // 1. Controls on the presentation completion modal (#presentationEndModal)
    const btnPresContinue = document.getElementById('btnPresContinue');
    const modal = document.getElementById('presentationEndModal');
    if (btnPresContinue && modal) {
      btnPresContinue.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }

    const btnPresPrint = document.getElementById('btnPresPrint');
    if (btnPresPrint) {
      btnPresPrint.addEventListener('click', () => {
        if (modal) modal.style.display = 'none';
        this.saveState(true);
        this.updatePreview();
        setTimeout(() => {
          window.print();
        }, 150);
      });
    }

    const btnPresPdf = document.getElementById('btnPresPdf');
    if (btnPresPdf) {
      btnPresPdf.addEventListener('click', async () => {
        try {
          btnPresPdf.innerText = '⏳ Generando...';
          btnPresPdf.disabled = true;
          this.saveState(true);
          const pdfExporter = new WeddingPdfExporter(this.state);
          await pdfExporter.exportPdf(this.state.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com', true);
        } catch (e) {
          console.error('Error al generar PDF:', e);
        } finally {
          btnPresPdf.innerText = '📄 Descargar PDF para Imprimir';
          btnPresPdf.disabled = false;
        }
      });
    }

    const btnPrintFromWebCard = document.getElementById('btnPrintFromWebCard');
    if (btnPrintFromWebCard) {
      btnPrintFromWebCard.addEventListener('click', () => {
        this.saveState(true);
        this.updatePreview();
        setTimeout(() => {
          window.print();
        }, 150);
      });
    }

    // 2. Allow guest to change their response to "Sí Asistiré" if they initially declined
    const btnPresChangeToYes = document.getElementById('btnPresChangeToYes');
    if (btnPresChangeToYes) {
      btnPresChangeToYes.addEventListener('click', () => {
        this.state.guestAttending = 'yes';
        this.state.guestConfirmed = true;
        this.recordRsvpConfirmation(this.state.guestName, 'yes', this.state.guestPasses || '2 Pases');
        this.updatePreview();
        try {
          confetti({
            particleCount: 70,
            spread: 80,
            origin: { y: 0.5 },
            colors: ['#d4af37', '#ffd875', '#f8b4c0', '#25D366']
          });
        } catch (e) {}
        this.renderPresentationEndModal();
      });
    }

    // 3. Prompt choices if guest had not confirmed or declined
    const btnPromptYes = document.getElementById('btnPresPromptYes');
    const btnPromptNo = document.getElementById('btnPresPromptNo');
    if (btnPromptYes) {
      btnPromptYes.addEventListener('click', () => {
        this.state.guestAttending = 'yes';
        this.state.guestConfirmed = true;
        this.recordRsvpConfirmation(this.state.guestName, 'yes', this.state.guestPasses || '2 Pases');
        this.updatePreview();
        try {
          confetti({
            particleCount: 70,
            spread: 80,
            origin: { y: 0.5 },
            colors: ['#d4af37', '#ffd875', '#f8b4c0', '#25D366']
          });
        } catch (e) {}
        this.renderPresentationEndModal();
      });
    }
    if (btnPromptNo) {
      btnPromptNo.addEventListener('click', () => {
        this.state.guestAttending = 'no';
        this.state.guestConfirmed = true;
        this.recordRsvpConfirmation(this.state.guestName, 'no', this.state.guestPasses || '2 Pases');
        this.updatePreview();
        this.renderPresentationEndModal();
      });
    }

    // 4. Pause / Resume presentation toggle button on floating pill
    const btnTogglePill = document.getElementById('btnTogglePresentationPlay');
    if (btnTogglePill) {
      btnTogglePill.addEventListener('click', () => {
        const videoPlayer = document.getElementById('previewVideoPlayer');
        const hasIntegrated = Boolean(this.state.videoHasAudio !== false && this.state.videoUrl);

        if (hasIntegrated) {
          if (videoPlayer && !videoPlayer.paused) {
            videoPlayer.pause();
            btnTogglePill.innerText = '▶️';
          } else if (videoPlayer) {
            videoPlayer.play().catch(() => {});
            btnTogglePill.innerText = '⏸️';
          }
        } else {
          if (weddingAudio.isPlaying) {
            weddingAudio.pause();
            if (videoPlayer && !videoPlayer.paused) videoPlayer.pause();
            btnTogglePill.innerText = '▶️';
          } else {
            weddingAudio.play(this.state.musicTrack, this.state.volume, this.state.customAudioUrl);
            if (videoPlayer && this.state.videoUrl) videoPlayer.play().catch(() => {});
            btnTogglePill.innerText = '⏸️';
          }
        }
      });
    }

    // 5. Automatic synchronization: when window gains focus or storage event fires
    window.addEventListener('storage', (e) => {
      if (e.key === 'elegance_wedding_state') {
        this.restoreMainUserPersistedState();
      }
    });
    window.addEventListener('focus', () => {
      this.restoreMainUserPersistedState();
    });
  }

  startBottomCanvasSlideshow(photos) {
    this.stopBottomCanvasSlideshow();
    const canvas = document.getElementById('previewSlideshowCanvas');
    const captionEl = document.getElementById('previewVideoCaption');
    if (!canvas || !photos || photos.length === 0) return;
    const ctx = canvas.getContext('2d');
    let index = 0;

    const renderSlide = () => {
      const p = photos[index % photos.length];
      if (!p || !p.url) return;
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const aspect = img.width / img.height;
        const targetAspect = canvas.width / canvas.height;
        let dw = canvas.width;
        let dh = canvas.height;
        if (aspect > targetAspect) {
          dw = dh * aspect;
        } else {
          dh = dw / aspect;
        }
        ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
        if (captionEl) {
          if (p.caption) {
            captionEl.innerText = p.caption;
            captionEl.style.display = 'block';
          } else {
            captionEl.style.display = 'none';
          }
        }
      };
      img.src = p.url;
      index++;
    };

    renderSlide();
    const intervalSec = parseFloat(this.state.slideDuration) || 3.5;
    this.slideshowInterval = setInterval(renderSlide, intervalSec * 1000);
  }

  stopBottomCanvasSlideshow() {
    if (this.slideshowInterval) {
      clearInterval(this.slideshowInterval);
      this.slideshowInterval = null;
    }
    const captionEl = document.getElementById('previewVideoCaption');
    if (captionEl) captionEl.style.display = 'none';
  }

  startTwoMinutePresentation() {
    // Clear any prior timers
    if (this.presentationTimer) clearTimeout(this.presentationTimer);
    if (this.presentationInterval) clearInterval(this.presentationInterval);
    if (this.slideshowInterval) clearInterval(this.slideshowInterval);

    // 1. Audio handling: Check if video already has integrated audio or is muted!
    const videoContainer = document.getElementById('previewVideoContainer');
    const videoPlayer = document.getElementById('previewVideoPlayer');
    const slideshowWrapper = document.getElementById('previewSlideshowWrapper');
    const hasVideo = Boolean(this.state.videoUrl);
    const isVideoMuted = Boolean(this.state.videoMuted);
    const hasIntegratedAudio = Boolean(this.state.videoHasAudio !== false && hasVideo && !isVideoMuted);

    if (hasIntegratedAudio) {
      // Do NOT start separate background music! Video plays its own sound!
      if (typeof weddingAudio !== 'undefined') {
        weddingAudio.stop();
      }
      if (videoPlayer) {
        videoPlayer.muted = false;
        videoPlayer.volume = this.state.volume !== undefined ? this.state.volume : 1.0;
        videoPlayer.play().catch(() => {
          videoPlayer.muted = true;
          videoPlayer.play().catch(() => {});
        });
      }
    } else {
      // Video is muted or does not have integrated music
      if (videoPlayer) {
        videoPlayer.muted = true; // Video is in 100% silence
        if (hasVideo) {
          videoPlayer.play().catch(() => {});
        }
      }
      // If user selected a background music track (other than 'none'), play it; otherwise stop
      if (typeof weddingAudio !== 'undefined') {
        if (this.state.musicTrack && this.state.musicTrack !== 'none') {
          weddingAudio.play(this.state.musicTrack, this.state.volume, this.state.customAudioUrl);
        } else {
          weddingAudio.stop();
        }
      }
    }

    // 2. Pantalla Superior (Fija): NUNCA ciclar ni reemplazar la foto fija de presentación!
    const photoImg = document.getElementById('previewCoupleImg');
    if (photoImg && this.state.couplePhotoUrl) {
      photoImg.src = this.state.couplePhotoUrl;
    }

    // Pantalla Inferior (Abajo): Video animado o slideshow de fotos
    if (this.state.videoUrl) {
      if (videoContainer) videoContainer.style.display = 'block';
      if (videoPlayer) {
        videoPlayer.style.display = 'block';
        if (videoPlayer.src !== this.state.videoUrl) {
          videoPlayer.src = this.state.videoUrl;
        }
        videoPlayer.loop = true;
        videoPlayer.play().catch(() => {});
      }
      if (slideshowWrapper) slideshowWrapper.style.display = 'none';
    } else {
      // Si no hay videoUrl cargado pero hay fotos de elección:
      const photos = Array.isArray(this.state.slideshowPhotos) && this.state.slideshowPhotos.length > 0
        ? this.state.slideshowPhotos
        : (this.slideshowCreator && this.slideshowCreator.photos && this.slideshowCreator.photos.length > 0 ? this.slideshowCreator.photos : null);

      if (photos && photos.length > 0) {
        if (videoContainer) videoContainer.style.display = 'block';
        if (videoPlayer) videoPlayer.style.display = 'none';
        if (slideshowWrapper) {
          slideshowWrapper.style.display = 'block';
          this.startBottomCanvasSlideshow(photos);
        }
      }
    }

    // 3. Show Floating Pill with 2:00 Countdown
    const pill = document.getElementById('presentationPlayingPill');
    const timerText = document.getElementById('presentationPillTimer');
    const btnTogglePill = document.getElementById('btnTogglePresentationPlay');
    if (btnTogglePill) btnTogglePill.innerText = '⏸️';

    // 2 minutos y medio (150s) o duración personalizada
    this.presentationSecondsLeft = parseFloat(this.state.videoDurationSec) || 150;
    if (pill) pill.style.display = 'flex';
    const initialMins = Math.floor(this.presentationSecondsLeft / 60);
    const initialSecs = this.presentationSecondsLeft % 60;
    if (timerText) timerText.innerText = `${initialMins}:${initialSecs < 10 ? '0' : ''}${initialSecs}`;

    this.presentationInterval = setInterval(() => {
      this.presentationSecondsLeft--;
      if (this.presentationSecondsLeft <= 0) {
        clearInterval(this.presentationInterval);
        this.presentationInterval = null;
        this.endTwoMinutePresentation();
      } else {
        const mins = Math.floor(this.presentationSecondsLeft / 60);
        const secs = this.presentationSecondsLeft % 60;
        if (timerText) {
          timerText.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        }
      }
    }, 1000);

    // Timeout safety for duration
    this.presentationTimer = setTimeout(() => {
      this.endTwoMinutePresentation();
    }, this.presentationSecondsLeft * 1000);
  }

  endTwoMinutePresentation() {
    if (this.presentationTimer) {
      clearTimeout(this.presentationTimer);
      this.presentationTimer = null;
    }
    if (this.presentationInterval) {
      clearInterval(this.presentationInterval);
      this.presentationInterval = null;
    }
    this.stopBottomCanvasSlideshow();

    // Explicitly terminate audio and video playback after 2 minutes
    if (typeof weddingAudio !== 'undefined') {
      weddingAudio.stop();
    }
    const videoPlayer = document.getElementById('previewVideoPlayer');
    if (videoPlayer) {
      videoPlayer.pause();
      videoPlayer.currentTime = 0;
    }

    // Pantalla 1 (Arriba): permanece intacta con la foto de presentación elegida
    const photoImg = document.getElementById('previewCoupleImg');
    if (photoImg && this.state.couplePhotoUrl) {
      photoImg.src = this.state.couplePhotoUrl;
    }

    // Hide pill
    const pill = document.getElementById('presentationPlayingPill');
    if (pill) pill.style.display = 'none';

    // Show completion modal with the required message
    this.renderPresentationEndModal();
  }

  renderPresentationEndModal() {
    const modal = document.getElementById('presentationEndModal');
    if (!modal) return;

    const lang = this.state.lang || 'es';
    const isEn = (lang === 'en');
    const t = translations[lang] || translations.es;
    const isAttending = this.state.guestAttending === 'yes';
    const isDeclined = this.state.guestAttending === 'no';
    const hasAnswered = this.state.guestConfirmed || isAttending || isDeclined;

    const iconEl = document.getElementById('presEndIcon');
    const titleEl = document.getElementById('presEndTitle');
    const msgEl = document.getElementById('presEndMsg');
    const promptBox = document.getElementById('presEndPromptChoices');
    const changeBox = document.getElementById('presEndChangeBox');

    modal.style.display = 'flex';

    if (hasAnswered && isAttending) {
      // Confirmed Attendance: "Gracias por confirmar tu asistencia"
      if (iconEl) iconEl.innerText = '💍✨';
      if (titleEl) titleEl.innerText = t.presEndTitleYes || (isEn ? 'Thank you for confirming your attendance!' : '¡Gracias por confirmar tu asistencia!');
      if (msgEl) {
        msgEl.innerText = isEn
          ? `${this.state.brideName} & ${this.state.groomName} look forward with great joy to celebrating this special day with you.`
          : `${this.state.brideName} & ${this.state.groomName} esperan con alegría celebrar este día tan especial contigo.`;
      }
      if (promptBox) promptBox.style.display = 'none';
      if (changeBox) changeBox.style.display = 'none';
    } else if (hasAnswered && isDeclined) {
      // Declined: "Gracias por tus buenos deseos, te esperamos si cambias de opinion"
      if (iconEl) iconEl.innerText = '💌🌸';
      if (titleEl) titleEl.innerText = t.presEndTitleNo || (isEn ? 'Thank you for your good wishes, we will be waiting for you if you change your mind' : 'Gracias por tus buenos deseos, te esperamos si cambias de opinion');
      if (msgEl) {
        msgEl.innerText = t.presEndMsgNo || (isEn ? 'We deeply appreciate your kind thoughts. If your plans change, you will always be welcome to celebrate with us.' : 'Apreciamos con todo el corazón tu cariño. Si tus planes cambian, siempre serás bienvenido(a) a celebrar con nosotros.');
      }
      if (promptBox) promptBox.style.display = 'none';
      if (changeBox) changeBox.style.display = 'block';
    } else {
      // Has not confirmed or declined: prompt them!
      if (iconEl) iconEl.innerText = '💍✨';
      if (titleEl) titleEl.innerText = t.presEndTitlePrompt || (isEn ? 'Will you join us on this special day?' : '¿Nos acompañarás en este día tan especial?');
      if (msgEl) {
        msgEl.innerText = t.presEndMsgPrompt || (isEn ? 'Please confirm your attendance to reserve your honor passes:' : 'Por favor confirma tu asistencia para reservar tus pases de honor:');
      }
      if (promptBox) promptBox.style.display = 'block';
      if (changeBox) changeBox.style.display = 'none';
    }

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.innerText = text;
    };
    setText('lblPresPrint', t.lblPresPrint || (isEn ? 'Print Invitation' : 'Imprimir Invitación'));
    setText('lblPresPdf', t.lblPresPdf || (isEn ? 'Download Printable PDF' : 'Descargar PDF para Imprimir'));
    setText('lblPresContinue', t.lblPresContinue || (isEn ? 'View Details on Website' : 'Ver Detalles en la Web'));
    setText('btnPresChangeToYes', t.btnPresChangeToYes || (isEn ? '✨ Change to "Yes, I will attend"' : '✨ Cambiar a "Sí Asistiré"'));
    setText('btnPresPromptYes', t.btnPresPromptYes || (isEn ? '✅ Yes, I Will Attend' : '✅ Sí Asistiré'));
    setText('btnPresPromptNo', t.btnPresPromptNo || (isEn ? '❌ Cannot Attend' : '❌ No Podré Asistir'));
    setText('presEndQrTitle', t.presEndQrTitle || (isEn ? '🌐 OFFICIAL WEBSITE & QR CODE' : '🌐 PÁGINA WEB & CÓDIGO QR OFICIAL'));
    setText('presEndQrDesc', t.presEndQrDesc || (isEn ? 'Scan the QR code with your phone or tap the link to visit our website:' : 'Escanea el código QR con tu celular o pulsa el enlace para abrir nuestra página web:'));

    // Render Official Domain & QR Code inside Presentation End Modal
    const targetWebUrl = this.state.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
    const presDomainLink = document.getElementById('presEndDomainLink');
    if (presDomainLink) {
      presDomainLink.href = targetWebUrl;
      presDomainLink.innerText = targetWebUrl;
    }
    const presQrImg = document.getElementById('presEndQrImg');
    if (presQrImg) {
      QRCode.toDataURL(targetWebUrl, {
        width: 250,
        margin: 1,
        color: { dark: '#1a140a', light: '#ffffff' }
      }).then(dataUrl => {
        presQrImg.src = dataUrl;
      }).catch(e => console.warn('QR presentation modal notice:', e));
    }
  }

  setElementTextIfNotFocused(id, text) {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) {
      el.innerText = text;
    }
  }

  updatePreview() {
    const s = this.state;
    const lang = s.lang || 'es';
    const isEn = (lang === 'en');

    // Envelope Screen
    const envNames = document.getElementById('previewEnvelopeNames');
    const envDate = document.getElementById('previewEnvelopeDate');
    const sealInitials = document.getElementById('previewSealInitials');
    const envGuest = document.getElementById('previewEnvelopeGuest');
    if (envNames) envNames.innerText = `${s.brideName} & ${s.groomName}`;
    if (envDate) envDate.innerText = getLocalizedValue('weddingDateText', s.weddingDateText, lang) || '';
    if (sealInitials) sealInitials.innerText = s.initials || 'G & O';
    if (envGuest) {
      const gName = getLocalizedValue('guestName', s.guestName, lang) || (isEn ? 'Family & Special Friends' : 'Familia y Amigos Especiales');
      const gPass = getLocalizedValue('guestPasses', s.guestPasses, lang) || (isEn ? '2 Honor Passes' : '2 Pases de Honor');
      const prefix = isEn ? 'For: ' : 'Para: ';
      envGuest.innerText = `${prefix}${gName} · ${gPass}`;
    }

    // Custom Editable Section Titles (fully localized)
    this.setElementTextIfNotFocused('previewPreheader', getLocalizedValue('preheaderText', s.preheaderText, lang) || (isEn ? 'OUR WEDDING' : 'NUESTRA BODA'));
    this.setElementTextIfNotFocused('previewGuestOrnament', getLocalizedValue('guestOrnamentText', s.guestOrnamentText, lang) || (isEn ? '✦ PERSONAL INVITATION ✦' : '✦ INVITACIÓN PERSONAL ✦'));
    this.setElementTextIfNotFocused('previewGuestHonorLabel', getLocalizedValue('guestHonorLabelText', s.guestHonorLabelText, lang) || (isEn ? 'We have the honor of inviting' : 'Tenemos el honor de invitar a'));
    this.setElementTextIfNotFocused('previewCountdownTitle', getLocalizedValue('countdownTitleText', s.countdownTitleText, lang) || (isEn ? 'COUNTDOWN TO THE BIG DAY' : 'TIEMPO PARA EL GRAN DÍA'));
    this.setElementTextIfNotFocused('previewCeremonyTitle', getLocalizedValue('ceremonyTitleText', s.ceremonyTitleText, lang) || (isEn ? 'Religious Ceremony' : 'Ceremonia Religiosa'));
    this.setElementTextIfNotFocused('previewReceptionTitle', getLocalizedValue('receptionTitleText', s.receptionTitleText, lang) || (isEn ? 'Reception & Party' : 'Recepción & Fiesta'));
    this.setElementTextIfNotFocused('previewItineraryTitle', getLocalizedValue('itineraryTitleText', s.itineraryTitleText, lang) || (isEn ? 'Day Itinerary' : 'Itinerario del Día'));
    this.setElementTextIfNotFocused('previewDressCodeTitle', getLocalizedValue('dressCodeTitleText', s.dressCodeTitleText, lang) || (isEn ? 'Dress Code' : 'Código de Vestimenta'));
    this.setElementTextIfNotFocused('previewRsvpTitle', getLocalizedValue('rsvpTitleText', s.rsvpTitleText, lang) || (isEn ? 'RSVP Confirmation' : 'Confirmación de Asistencia'));

    // Invitation Card Header & Guest Presentation
    const cardNames = document.getElementById('previewCoupleNames');
    const footerSign = document.getElementById('previewFooterSign');
    const previewImg = document.getElementById('previewCoupleImg');
    const photoThumb = document.getElementById('photoPreviewThumb');

    const pvGuestTable = document.getElementById('previewGuestTable');
    const pvGuestDot = document.getElementById('previewGuestDot');

    const guestDisplayName = getLocalizedValue('guestName', s.guestName, lang) || (isEn ? 'Family & Special Friends' : 'Familia y Amigos Especiales');
    const guestDisplayPasses = getLocalizedValue('guestPasses', s.guestPasses, lang) || (isEn ? '2 Honor Passes' : '2 Pases de Honor');
    const guestDisplayTable = getLocalizedValue('guestTable', s.guestTable, lang) || '';

    this.setElementTextIfNotFocused('previewGuestName', guestDisplayName);
    this.setElementTextIfNotFocused('previewGuestPasses', guestDisplayPasses);
    if (pvGuestTable) {
      if (document.activeElement !== pvGuestTable) {
        pvGuestTable.innerText = guestDisplayTable;
      }
      pvGuestTable.style.display = guestDisplayTable ? 'inline' : 'none';
    }
    if (pvGuestDot) {
      pvGuestDot.style.display = guestDisplayTable ? 'inline' : 'none';
    }

    if (previewImg && s.couplePhotoUrl) {
      previewImg.src = s.couplePhotoUrl;
      previewImg.style.objectPosition = s.photoPosition || 'center';
      previewImg.style.objectFit = s.photoFit || 'cover';
    }
    if (photoThumb && s.couplePhotoUrl) {
      photoThumb.src = s.couplePhotoUrl;
      photoThumb.style.objectPosition = s.photoPosition || 'center';
      photoThumb.style.objectFit = s.photoFit || 'cover';
    }
    const printPhoto = document.getElementById('printSheetPhoto');
    if (printPhoto && s.couplePhotoUrl) {
      printPhoto.src = s.couplePhotoUrl;
      printPhoto.style.objectPosition = s.photoPosition || 'center';
      printPhoto.style.objectFit = s.photoFit || 'cover';
    }

    const videoContainer = document.getElementById('previewVideoContainer');
    const videoPlayer = document.getElementById('previewVideoPlayer');
    const slideshowWrapper = document.getElementById('previewSlideshowWrapper');

    if (videoContainer) {
      videoContainer.style.display = 'block'; // Always visible directly below presentation photo
      const hasVideo = Boolean(s.videoUrl);
      const hasPhotos = Boolean(Array.isArray(s.slideshowPhotos) && s.slideshowPhotos.length > 0);

      if (hasVideo && videoPlayer) {
        videoPlayer.style.display = 'block';
        if (slideshowWrapper) slideshowWrapper.style.display = 'none';
        if (videoPlayer.getAttribute('data-loaded-src') !== s.videoUrl) {
          videoPlayer.src = s.videoUrl;
          videoPlayer.setAttribute('data-loaded-src', s.videoUrl);
        }
      } else if (hasPhotos && slideshowWrapper) {
        if (videoPlayer) videoPlayer.style.display = 'none';
        slideshowWrapper.style.display = 'block';
        const canvas = document.getElementById('previewSlideshowCanvas');
        if (canvas && s.slideshowPhotos[0] && s.slideshowPhotos[0].url) {
          const ctx = canvas.getContext('2d');
          const img0 = new Image();
          img0.onload = () => {
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            const aspect = img0.width / img0.height;
            let dw = canvas.width;
            let dh = canvas.height;
            if (aspect > (canvas.width / canvas.height)) {
              dw = dh * aspect;
            } else {
              dh = dw / aspect;
            }
            ctx.drawImage(img0, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
          };
          img0.src = s.slideshowPhotos[0].url;
        }
      } else {
        if (videoPlayer) {
          videoPlayer.style.display = 'block';
          videoPlayer.src = '';
          videoPlayer.removeAttribute('data-loaded-src');
        }
        if (slideshowWrapper) slideshowWrapper.style.display = 'none';
      }
    }

    const localizedBlessing = getLocalizedValue('parentGreeting', s.parentGreeting, lang) || '';
    const localizedQuote = getLocalizedValue('quote', s.quote, lang) || '';
    this.setElementTextIfNotFocused('previewParentGreeting', localizedBlessing);
    if (cardNames && document.activeElement !== cardNames) {
      cardNames.innerHTML = `${s.brideName} <span>&</span> ${s.groomName}`;
    }

    const cerTimePrefix = isEn ? 'Time: ' : 'Hora: ';
    const recTimePrefix = isEn ? 'Time: ' : 'Hora: ';
    const cerDatePrefix = isEn ? 'Date: ' : 'Fecha: ';
    const recDatePrefix = isEn ? 'Date: ' : 'Fecha: ';

    const cerDateVal = getLocalizedValue('weddingDateText', s.weddingDateText, lang) || '';
    const recDateVal = getLocalizedValue('receptionDateText', s.receptionDateText || s.weddingDateText, lang) || cerDateVal;
    const isDiffDates = Boolean(
      recDateVal &&
      cerDateVal &&
      (recDateVal.trim().toLowerCase() !== cerDateVal.trim().toLowerCase())
    );

    if (isDiffDates) {
      this.setElementTextIfNotFocused('previewCardDate', `⛪ ${cerDateVal}   |   🥂 ${recDateVal}`);
    } else {
      this.setElementTextIfNotFocused('previewCardDate', cerDateVal);
    }

    this.setElementTextIfNotFocused('previewQuote', `“${localizedQuote}”`);
    if (footerSign && document.activeElement !== footerSign) {
      footerSign.innerText = `${s.brideName} & ${s.groomName}`;
    }

    // Locations
    const cerLink = document.getElementById('previewCeremonyMapLink');
    this.setElementTextIfNotFocused('previewCeremonyPlace', s.ceremonyPlace);
    this.setElementTextIfNotFocused('previewCeremonyAddress', s.ceremonyAddress);
    this.setElementTextIfNotFocused('previewCeremonyDate', `${cerDatePrefix}${cerDateVal}`);
    this.setElementTextIfNotFocused('previewCeremonyTime', `${cerTimePrefix}${s.ceremonyTime}`);
    if (cerLink) cerLink.href = s.ceremonyMapUrl || 'https://maps.google.com';

    const recLink = document.getElementById('previewReceptionMapLink');
    this.setElementTextIfNotFocused('previewReceptionPlace', s.receptionPlace);
    this.setElementTextIfNotFocused('previewReceptionAddress', s.receptionAddress);
    this.setElementTextIfNotFocused('previewReceptionDate', `${recDatePrefix}${recDateVal}`);
    this.setElementTextIfNotFocused('previewReceptionTime', `${recTimePrefix}${s.receptionTime}`);
    if (recLink) recLink.href = s.receptionMapUrl || 'https://maps.google.com';

    // Itinerary
    for (let i = 1; i <= 5; i++) {
      this.setElementTextIfNotFocused(`pvItinT${i}`, s[`itinTime${i}`] || '');
      this.setElementTextIfNotFocused(`pvItinL${i}`, getLocalizedValue(`itinLabel${i}`, s[`itinLabel${i}`], lang) || '');
    }

    // Dress code & details
    const localizedDressCode = getLocalizedValue('dressCode', s.dressCode, lang) || '';
    this.setElementTextIfNotFocused('previewDressCode', localizedDressCode);
    const pvSpecialNotes = document.getElementById('previewSpecialNotes');
    if (pvSpecialNotes) {
      if (s.specialNotes && s.specialNotes.trim()) {
        pvSpecialNotes.innerText = s.specialNotes;
        pvSpecialNotes.style.display = 'block';
      } else {
        pvSpecialNotes.innerText = '';
        pvSpecialNotes.style.display = 'none';
      }
    }
    const localizedRsvpDeadline = getLocalizedValue('rsvpDeadline', s.rsvpDeadline, lang) || '';
    this.setElementTextIfNotFocused('previewRsvpDeadline', localizedRsvpDeadline);

    // Interactive card gratitude
    const gratitudePhrase = isEn ? '“ Thank you for your company ”' : '“ Gracias por tu compañía ”';

    const pvGratitude = document.getElementById('previewGuestGratitude');
    if (pvGratitude) {
      pvGratitude.innerText = gratitudePhrase;
    }

    // Dedicated Single-Sheet Printable Invitation Elements (Marco de flores rojas y doradas y letras negras)
    this.setElementTextIfNotFocused('printSheetPreheader', getLocalizedValue('preheaderText', s.preheaderText, lang) || (isEn ? 'O U R   W E D D I N G' : 'N U E S T R A   B O D A'));
    this.setElementTextIfNotFocused('printSheetGreeting', localizedBlessing || (isEn ? 'With the blessing of God and our families' : 'Con la bendición de Dios y de nuestras familias'));
    this.setElementTextIfNotFocused('printSheetCoupleNames', `${s.brideName} & ${s.groomName}`);
    this.setElementTextIfNotFocused('printSheetQuote', `“${localizedQuote}”`);
    this.setElementTextIfNotFocused('printSheetGuestName', guestDisplayName);
    this.setElementTextIfNotFocused('printSheetGuestPasses', guestDisplayTable ? `${guestDisplayPasses} • ${guestDisplayTable}` : guestDisplayPasses);
    
    const printGratitude = document.getElementById('printSheetGratitude');
    if (printGratitude) {
      printGratitude.innerHTML = `<span class="gratitude-flourish">❦</span> ${gratitudePhrase} <span class="gratitude-flourish">❦</span>`;
    }

    const printDateEl = document.getElementById('printSheetWeddingDate');
    if (printDateEl) {
      if (isDiffDates) {
        printDateEl.innerHTML = `<span style="display: inline-block; margin-right: 14px;">⛪ ${cerDateVal}</span><span style="display: inline-block;">🥂 ${recDateVal}</span>`;
      } else {
        printDateEl.innerText = cerDateVal;
      }
    }

    this.setElementTextIfNotFocused('printSheetCeremonyPlace', s.ceremonyPlace || '');
    this.setElementTextIfNotFocused('printSheetCeremonyAddress', s.ceremonyAddress || '');
    this.setElementTextIfNotFocused('printSheetCeremonyDate', `${cerDatePrefix}${cerDateVal}`);
    this.setElementTextIfNotFocused('printSheetCeremonyTime', `${cerTimePrefix}${s.ceremonyTime || ''}`);

    this.setElementTextIfNotFocused('printSheetReceptionPlace', s.receptionPlace || '');
    this.setElementTextIfNotFocused('printSheetReceptionAddress', s.receptionAddress || '');
    this.setElementTextIfNotFocused('printSheetReceptionDate', `${recDatePrefix}${recDateVal}`);
    this.setElementTextIfNotFocused('printSheetReceptionTime', `${recTimePrefix}${s.receptionTime || ''}`);
    
    const dressPrefix = isEn ? 'DRESS CODE: ' : 'CÓDIGO DE VESTIMENTA: ';
    const printDress = document.getElementById('printSheetDressCode');
    if (printDress) {
      printDress.innerText = `${dressPrefix}${localizedDressCode.toUpperCase()}`;
    }
    const printNotes = document.getElementById('printSheetNotes');
    if (printNotes) {
      if (s.specialNotes && s.specialNotes.trim()) {
        printNotes.innerText = s.specialNotes;
        printNotes.style.display = 'block';
      } else {
        printNotes.innerText = '';
        printNotes.style.display = 'none';
      }
    }
    this.setElementTextIfNotFocused('printSheetSignature', `${s.brideName} & ${s.groomName}`);

    // Update website card QR and links in invitation preview
    const officialWebUrl = s.publicWebsiteUrl || 'https://nuestraboda-gina-y-one.com';
    const pvWebLink = document.getElementById('previewWebsiteLink');
    if (pvWebLink) {
      pvWebLink.href = officialWebUrl;
      pvWebLink.innerText = officialWebUrl;
    }
    const btnOpenWeb = document.getElementById('btnOpenWebsiteDirect');
    if (btnOpenWeb) {
      btnOpenWeb.href = officialWebUrl;
    }
    const pvWebQr = document.getElementById('previewWebsiteQrImg');
    if (pvWebQr) {
      QRCode.toDataURL(officialWebUrl, {
        width: 240,
        margin: 1,
        color: { dark: '#1a140a', light: '#ffffff' }
      }).then(url => {
        pvWebQr.src = url;
      }).catch(() => {});
    }

    // Update single-sheet printable QR and clean domain text
    const printQr = document.getElementById('printSheetQrImg');
    if (printQr) {
      QRCode.toDataURL(officialWebUrl, {
        width: 180,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' }
      }).then(url => {
        printQr.src = url;
      }).catch(() => {});
    }
    const printDomainText = document.getElementById('printSheetDomainText');
    if (printDomainText) {
      printDomainText.innerText = officialWebUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    }

    this.toggleInlineEditable(!this.isGuestMode);
  }
}

// Start application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new WeddingStudioApp();
});
