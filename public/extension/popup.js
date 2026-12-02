/**
 * ئۇيغۇر سىلايد لايىھەلەش مەركىزى — Chrome Extension Manifest V3
 * يەرلىك ئىجرا قىلىنىدىغان (Local-First) بىخەتەر JavaScript مودۇلى.
 * پەقەت بىخەتەر DOM API ۋە يەرلىك ساقلاش ئىشلىتىلىدۇ.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'uyghur_slide_studio_v1';
  const SCHEMA_VERSION = 1;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const VALID_LAYOUTS = ['hero', 'editorial', 'split', 'bullets', 'quote'];
  const VALID_SURFACES = ['forest', 'cream', 'sage', 'dark'];
  const VALID_THEMES = ['light', 'dark', 'system'];

  const LAYOUT_LABELS = {
    hero: 'ماۋزۇ مۇقاۋىسى',
    editorial: 'نەشرىيات مەزمۇنى',
    split: 'قوش تۈۋرۈك سېلىشتۇرما',
    bullets: 'مۇھىم نۇقتىلار تىزىملىكى',
    quote: 'نەقىل ۋە كۆرسەتكۈچ'
  };

  const COLOR_TOKENS = [
    { name: 'ئورمان يېشىلى (ئاساسىي)', hex: '#10251B' },
    { name: 'قايماق رەڭ (قوشۇمچە)', hex: '#F5F0E5' },
    { name: 'ئىللىق ئاپېلسىن (ھەرىكەت)', hex: '#F07820' },
    { name: 'تەبىئىي يېشىل (ئىككىنچى)', hex: '#54734E' },
    { name: 'چوڭقۇر يېشىل (قاراڭغۇ)', hex: '#09150F' },
    { name: 'يۇمشاق ئاق (يورۇق)', hex: '#FCFAF4' },
    { name: 'قېنىق يېشىل-قارا (تېكىست)', hex: '#17221A' },
    { name: 'يۇمشاق ئاق (قاراڭغۇ تېكىست)', hex: '#F5F2E9' },
    { name: 'قىزىل (خاتالىق)', hex: '#D94C45' },
    { name: 'يېشىل (مۇۋەپپەقىيەت)', hex: '#39845B' }
  ];

  const PRD_CHECKLIST_ITEMS = [
    { id: 'prd_rtl', label: 'ئۇيغۇرچە RTL يۆنىلىش ۋە ئابزاس تەڭلەش (1.75em) ئۆلچىمى' },
    { id: 'prd_local', label: '100% يەرلىك ساقلاش (سىرتقى مۇلازىمېتىر ۋە Analytics يوق)' },
    { id: 'prd_mv3', label: 'Chrome Extension Manifest V3 ۋە ئەڭ ئاز ئىجازەت (storage)' },
    { id: 'prd_csp', label: 'قاتتىق CSP: Inline JS ۋە سىرتقى Script توسۇلغان' },
    { id: 'prd_theme', label: 'قاراڭغۇ، يورۇق ۋە سىستېما كۆرۈنۈش ھالەتلىرىنى قوللاش' },
    { id: 'prd_export', label: 'JSON زاپاسلاش ۋە مۇستەقىل HTML تونۇشتۇرۇش چىقىرىش' }
  ];

  const PRD_SECTIONS = [
    {
      title: '1. مەھسۇلات مەقسىتى ۋە قىممىتى',
      body: 'ئۇيغۇرچە ئىشلەتكۈچىلەر، تەتقىقاتچىلار ۋە لايىھەلىگۈچىلەر ئۈچۈن ئوڭدىن سولغا (RTL) قۇرۇلمىدا مۇكەممەل ئىشلەيدىغان، مەخپىي ۋە نەشرىيات سۈپىتىدىكى سىلايد لايىھەلەش مۇھىتى يارىتىش.'
    },
    {
      title: '2. يادرولۇق ئىقتىدارلار ۋە تېخنىكىلىق چەكلىمە',
      body: 'سىلايد قوشۇش، تەھرىرلەش، تەرتىپلەش، كۆپەيتىش، ئىزدەش ۋە مۇستەقىل HTML ياكى JSON چىقىرىش ئىقتىدارلىرى Chrome Popup نىڭ 800×600px تېخنىكىلىق چەكلىمىسى ئىچىدە رېئال ئىجرا قىلىنىدۇ.'
    },
    {
      title: '3. ئاتالغۇ مۇستەقىللىقى ۋە ئەخلاقىي ئۆلچەم',
      body: 'بارلىق مەزمۇن، كۆرۈنمە يۈز ۋە ھۆججەتلەر ئىلمىي، رەسمىي ۋە مەدەنىيەت قىممەتلىرىگە ھۆرمەت قىلغان ئاساستا تەييارلانغان.'
    }
  ];

  const SPEC_SECTIONS = [
    {
      title: '1. سىستېما قۇرۇلمىسى ۋە StorageAdapter',
      body: 'سىستېما سىرتقى Framework سىز ساپ HTML5، CSS Variables ۋە مودۇللۇق JavaScript ئارقىلىق قۇرۇلغان. StorageAdapter قاتلىمى chrome.storage.local نى ئاساس قىلىپ ئىشلەيدۇ ھەمدە توركۆرگۈچ سىرتىدا سىنالغاندا localStorage غا ئاپتوماتىك ماسلىشىدۇ.',
      code: null
    },
    {
      title: '2. Content Security Policy (MV3)',
      body: 'Chrome Extension Manifest V3 ئۆلچىمىگە تولۇق ماس كېلىدىغان قاتتىق CSP سىياسىتى ئارقىلىق Inline Script، دىنامىك كود ئىجراسى ۋە بارلىق سىرتقى تور ئۇلىنىشلىرى (connect-src none) توسۇلغان.',
      code: "default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'self'; form-action 'self';"
    },
    {
      title: '3. ئەڭ ئاز ئىجازەت (Least Privilege) ۋە DOM XSS مۇداپىئەسى',
      body: 'manifest.json دا پەقەت storage ئىجازىتى تەلەپ قىلىنغان؛ host_permissions ۋە <all_urls> قوشۇلمىغان. بارلىق ئىشلەتكۈچى مەزمۇنلىرى textContent ۋە بىخەتەر DOM API بىلەن رەندەر قىلىنىدۇ.',
      code: '{\n  "manifest_version": 3,\n  "permissions": ["storage"]\n}'
    }
  ];

  function createDefaultSlides() {
    const now = new Date().toISOString();
    return [
      {
        id: 'slide-1',
        title: 'ئۇيغۇرچە زامانىۋى سىلايد لايىھەلەش سىستېمىسى',
        subtitle: 'ئوڭدىن سولغا (RTL) نەشرىيات سۈپىتىدىكى تونۇشتۇرۇش مەركىزى',
        layout: 'hero',
        surface: 'forest',
        body: 'بۇ سىستېما ئۇيغۇرچە يېزىق قۇرۇلمىسى، تەبىئىي رەڭ تەڭپۇڭلۇقى ۋە يەرلىك مەخپىي ساقلاش پىرىنسىپى ئاساسىدا قۇرۇلغان كەسپىي سىلايد باشقۇرۇش مۇھىتىدۇر.',
        bullets: [
          'ئەسلىي RTL قۇرۇلما ۋە ئابزاس تەڭلەش ئۆلچىمى',
          '100% يەرلىك ساقلاش ۋە نۆل سىرتقى تور ئۇلىنىشى',
          'مۇستەقىل HTML تونۇشتۇرۇش ھۆججىتى چىقىرىش'
        ],
        speakerNotes: 'تونۇشتۇرۇشنى مەھسۇلاتنىڭ يادرولۇق قىممىتى ۋە مەخپىيەتلىك كاپالىتى بىلەن باشلاڭ.',
        updatedAt: now
      },
      {
        id: 'slide-2',
        title: 'بىخەتەرلىك ۋە Local-First قۇرۇلمىسى',
        subtitle: 'Chrome Extension Manifest V3 ئۆلچىمى',
        layout: 'split',
        surface: 'cream',
        body: 'بارلىق سىلايد سانلىق مەلۇماتلىرى پەقەت ئىشلەتكۈچىنىڭ ئۆز ئۈسكۈنىسىدە ساقلىنىدۇ. قاتتىق CSP سىياسىتى ۋە DOM XSS مۇداپىئەسى ھەر بىر مەشغۇلاتنىڭ بىخەتەرلىكىگە كاپالەتلىك قىلىدۇ.',
        bullets: [
          'پەقەت storage ئىجازىتى (ئەڭ ئاز ئىجازەت پىرىنسىپى)',
          'connect-src none بىلەن تورغا چىقىشنى پۈتۈنلەي توسۇش',
          'JSON زاپاسلاش ۋە ئەسلىگە كەلتۈرۈش كونترولى'
        ],
        speakerNotes: 'كارخانا دەرىجىلىك بىخەتەرلىك ئۆلچەملىرىنى چۈشەندۈرۈڭ.',
        updatedAt: now
      },
      {
        id: 'slide-3',
        title: 'شەرقىي تۈركىستان مەدەنىيەت ۋە مائارىپ تونۇشتۇرۇش ئۈلگىسى',
        subtitle: 'ئىلمىي دوكلات ۋە دەرسلىك قېلىپى',
        layout: 'editorial',
        surface: 'sage',
        body: 'ئۇيغۇر تىلىدىكى ئىلمىي تەتقىقاتلار، تارىخىي ھۆججەتلەر ۋە مائارىپ ماتېرىياللىرىنى رەتلىك، چۈشىنىشلىك ۋە يۇقىرى كۆرۈنۈش سۈپىتىدە سۇنۇش ئۈچۈن مەخسۇس تەييارلانغان.',
        bullets: [
          'ئېنىق خەت چوڭلۇقى ۋە قۇر ئارىلىقى',
          'قاراڭغۇ ۋە يورۇق كۆرۈنۈش ماسلىشىشى'
        ],
        speakerNotes: 'ئۇيغۇرچە فونت ۋە تەڭلەش سۈپىتىنى كۆرسىتىپ بېرىڭ.',
        updatedAt: now
      }
    ];
  }

  function createDefaultState() {
    const slides = createDefaultSlides();
    return {
      schemaVersion: SCHEMA_VERSION,
      theme: 'system',
      activeTab: 'studio',
      activeSlideId: slides[0].id,
      slides: slides,
      checklist: {
        prd_rtl: true,
        prd_local: true,
        prd_mv3: true,
        prd_csp: true,
        prd_theme: true,
        prd_export: true
      },
      projectNotes: ''
    };
  }

  /* ================= Validator & Sanitizer ================= */
  const Validator = {
    cleanString: function (val, maxLen) {
      if (typeof val !== 'string') return '';
      return val.slice(0, maxLen);
    },

    sanitizeSlide: function (raw, index) {
      const safe = raw && typeof raw === 'object' ? raw : {};
      const id =
        typeof safe.id === 'string' && /^[a-zA-Z0-9_-]{2,48}$/.test(safe.id)
          ? safe.id
          : 'slide-' + Date.now() + '-' + index;
      const layout = VALID_LAYOUTS.includes(safe.layout) ? safe.layout : 'editorial';
      const surface = VALID_SURFACES.includes(safe.surface) ? safe.surface : 'forest';
      const rawBullets = Array.isArray(safe.bullets) ? safe.bullets : [];
      const bullets = rawBullets
        .map(function (item) {
          return Validator.cleanString(item, 180).trim();
        })
        .filter(Boolean)
        .slice(0, 12);

      return {
        id: id,
        title: Validator.cleanString(safe.title, 120) || 'ماۋزۇسىز سىلايد',
        subtitle: Validator.cleanString(safe.subtitle, 140),
        layout: layout,
        surface: surface,
        body: Validator.cleanString(safe.body, 1200),
        bullets: bullets,
        speakerNotes: Validator.cleanString(safe.speakerNotes, 600),
        updatedAt:
          typeof safe.updatedAt === 'string' && !Number.isNaN(Date.parse(safe.updatedAt))
            ? safe.updatedAt
            : new Date().toISOString()
      };
    },

    sanitizeState: function (raw) {
      const defaults = createDefaultState();
      if (!raw || typeof raw !== 'object') {
        return defaults;
      }

      const rawSlides = Array.isArray(raw.slides) ? raw.slides : defaults.slides;
      const slides = rawSlides
        .slice(0, 100)
        .map(function (s, idx) {
          return Validator.sanitizeSlide(s, idx);
        });

      const theme = VALID_THEMES.includes(raw.theme) ? raw.theme : 'system';
      const activeSlideId =
        slides.some(function (s) {
          return s.id === raw.activeSlideId;
        })
          ? raw.activeSlideId
          : slides.length > 0
            ? slides[0].id
            : null;

      const checklist = Object.assign({}, defaults.checklist);
      if (raw.checklist && typeof raw.checklist === 'object') {
        PRD_CHECKLIST_ITEMS.forEach(function (item) {
          if (typeof raw.checklist[item.id] === 'boolean') {
            checklist[item.id] = raw.checklist[item.id];
          }
        });
      }

      return {
        schemaVersion: SCHEMA_VERSION,
        theme: theme,
        activeTab: 'studio',
        activeSlideId: activeSlideId,
        slides: slides,
        checklist: checklist,
        projectNotes: Validator.cleanString(raw.projectNotes, 2000)
      };
    },

    escapeHtml: function (text) {
      return String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
  };

  /* ================= StorageAdapter ================= */
  const StorageAdapter = {
    isChromeStorageAvailable: function () {
      return (
        typeof chrome !== 'undefined' &&
        chrome.storage &&
        chrome.storage.local &&
        typeof chrome.storage.local.get === 'function'
      );
    },

    getEngineName: function () {
      return StorageAdapter.isChromeStorageAvailable()
        ? 'chrome.storage.local'
        : 'window.localStorage';
    },

    load: async function () {
      if (StorageAdapter.isChromeStorageAvailable()) {
        return new Promise(function (resolve, reject) {
          chrome.storage.local.get([STORAGE_KEY], function (result) {
            if (chrome.runtime && chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            resolve(result ? result[STORAGE_KEY] : null);
          });
        });
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    },

    save: async function (payload) {
      if (StorageAdapter.isChromeStorageAvailable()) {
        return new Promise(function (resolve, reject) {
          const obj = {};
          obj[STORAGE_KEY] = payload;
          chrome.storage.local.set(obj, function () {
            if (chrome.runtime && chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            resolve();
          });
        });
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    },

    clear: async function () {
      if (StorageAdapter.isChromeStorageAvailable()) {
        return new Promise(function (resolve, reject) {
          chrome.storage.local.remove([STORAGE_KEY], function () {
            if (chrome.runtime && chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }
            resolve();
          });
        });
      }
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  /* ================= Runtime State ================= */
  let state = createDefaultState();
  let searchQuery = '';
  let saveTimer = null;
  let toastTimer = null;
  let pendingConfirmAction = null;

  const dom = {};

  function cacheDom() {
    dom.tabs = Array.from(document.querySelectorAll('[data-tab]'));
    dom.panels = {
      studio: document.getElementById('panel-studio'),
      prd: document.getElementById('panel-prd'),
      spec: document.getElementById('panel-spec'),
      style: document.getElementById('panel-style'),
      privacy: document.getElementById('panel-privacy')
    };
    dom.themeButtons = Array.from(document.querySelectorAll('[data-theme-mode]'));
    dom.btnAddSlide = document.getElementById('btn-add-slide');
    dom.slideSearch = document.getElementById('slide-search');
    dom.slideCount = document.getElementById('slide-count');
    dom.slideList = document.getElementById('slide-list');
    dom.btnMoveUp = document.getElementById('btn-move-up');
    dom.btnMoveDown = document.getElementById('btn-move-down');
    dom.btnDuplicateSlide = document.getElementById('btn-duplicate-slide');
    dom.btnDeleteSlide = document.getElementById('btn-delete-slide');
    dom.btnSaveNow = document.getElementById('btn-save-now');
    dom.btnExportHtml = document.getElementById('btn-export-html');
    dom.previewStage = document.getElementById('preview-stage');
    dom.slideForm = document.getElementById('slide-form');
    dom.fieldTitle = document.getElementById('field-title');
    dom.fieldSubtitle = document.getElementById('field-subtitle');
    dom.fieldLayout = document.getElementById('field-layout');
    dom.fieldSurface = document.getElementById('field-surface');
    dom.fieldBody = document.getElementById('field-body');
    dom.fieldBullets = document.getElementById('field-bullets');
    dom.fieldNotes = document.getElementById('field-notes');
    dom.prdProgressText = document.getElementById('prd-progress-text');
    dom.prdChecklist = document.getElementById('prd-checklist');
    dom.prdSections = document.getElementById('prd-sections');
    dom.projectNotesInput = document.getElementById('project-notes-input');
    dom.btnSaveNotes = document.getElementById('btn-save-notes');
    dom.specSections = document.getElementById('spec-sections');
    dom.styleSwatches = document.getElementById('style-swatches');
    dom.btnDemoPrimary = document.getElementById('btn-demo-primary');
    dom.btnDemoSecondary = document.getElementById('btn-demo-secondary');
    dom.storageEngineValue = document.getElementById('storage-engine-value');
    dom.storageSizeValue = document.getElementById('storage-size-value');
    dom.storageSlidesValue = document.getElementById('storage-slides-value');
    dom.btnPrivacyExportJson = document.getElementById('btn-privacy-export-json');
    dom.btnPrivacyImportTrigger = document.getElementById('btn-privacy-import-trigger');
    dom.inputImportJson = document.getElementById('input-import-json');
    dom.btnPrivacyResetDefaults = document.getElementById('btn-privacy-reset-defaults');
    dom.btnPrivacyClearAll = document.getElementById('btn-privacy-clear-all');
    dom.confirmModal = document.getElementById('confirm-modal');
    dom.confirmTitle = document.getElementById('confirm-title');
    dom.confirmMessage = document.getElementById('confirm-message');
    dom.btnConfirmCancel = document.getElementById('btn-confirm-cancel');
    dom.btnConfirmOk = document.getElementById('btn-confirm-ok');
    dom.toastBanner = document.getElementById('toast-banner');
  }

  function showToast(message, variant) {
    if (!dom.toastBanner) return;
    dom.toastBanner.textContent = message;
    dom.toastBanner.className = 'toast show' + (variant ? ' ' + variant : '');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      dom.toastBanner.className = 'toast';
    }, 2600);
  }

  /* ================= Theme Management ================= */
  const mediaDarkQuery = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  function applyTheme(mode) {
    const resolved =
      mode === 'system'
        ? mediaDarkQuery && mediaDarkQuery.matches
          ? 'dark'
          : 'light'
        : mode;
    document.documentElement.setAttribute('data-theme', resolved);
    dom.themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.themeMode === mode ? 'true' : 'false');
    });
  }

  /* ================= Persistence ================= */
  async function persistState(silent) {
    try {
      const payload = {
        schemaVersion: SCHEMA_VERSION,
        theme: state.theme,
        activeSlideId: state.activeSlideId,
        slides: state.slides,
        checklist: state.checklist,
        projectNotes: state.projectNotes
      };
      await StorageAdapter.save(payload);
      renderPrivacyStats();
      if (!silent) {
        showToast('ئۆزگىرىشلەر يەرلىكتە ساقلاندى', 'success');
      }
    } catch (_err) {
      showToast('يەرلىك ساقلاش جەريانىدا خاتالىق كۆرۈلدى', 'error');
    }
  }

  function schedulePersist() {
    if (saveTimer) {
      window.clearTimeout(saveTimer);
    }
    saveTimer = window.setTimeout(function () {
      persistState(true);
    }, 220);
  }

  function getActiveSlide() {
    return (
      state.slides.find(function (s) {
        return s.id === state.activeSlideId;
      }) || null
    );
  }

  /* ================= Safe DOM Rendering ================= */
  function renderTabs() {
    dom.tabs.forEach(function (btn) {
      const isActive = btn.dataset.tab === state.activeTab;
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    Object.keys(dom.panels).forEach(function (key) {
      dom.panels[key].hidden = key !== state.activeTab;
    });
  }

  function renderSlideList() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = state.slides.filter(function (s) {
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q)
      );
    });

    dom.slideCount.textContent = String(state.slides.length);
    const fragment = document.createDocumentFragment();

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent =
        state.slides.length === 0
          ? 'ھازىرچە سىلايد يوق. يېڭى سىلايد قوشۇڭ.'
          : 'ئىزدەش شەرتىگە ماس سىلايد تېپىلمىدى.';
      fragment.appendChild(empty);
    } else {
      filtered.forEach(function (slide) {
        const realIndex = state.slides.findIndex(function (item) {
          return item.id === slide.id;
        });
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'slide-item' + (slide.id === state.activeSlideId ? ' active' : '');
        btn.dataset.action = 'select-slide';
        btn.dataset.id = slide.id;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', slide.id === state.activeSlideId ? 'true' : 'false');

        const head = document.createElement('div');
        head.className = 'slide-item-head';

        const num = document.createElement('span');
        num.className = 'ltr';
        num.textContent = '#' + String(realIndex + 1).padStart(2, '0');

        const layoutSpan = document.createElement('span');
        layoutSpan.textContent = LAYOUT_LABELS[slide.layout] || slide.layout;

        head.appendChild(num);
        head.appendChild(layoutSpan);

        const title = document.createElement('div');
        title.className = 'slide-item-title';
        title.textContent = slide.title || 'ماۋزۇسىز سىلايد';

        btn.appendChild(head);
        btn.appendChild(title);
        fragment.appendChild(btn);
      });
    }

    dom.slideList.replaceChildren(fragment);
  }

  function renderSlidePreview(slide) {
    const stage = dom.previewStage;
    if (!slide) {
      stage.setAttribute('data-surface', 'cream');
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'تەھرىرلەش ۋە كۆرۈش ئۈچۈن بىر سىلايد تاللاڭ ياكى يېڭى سىلايد قوشۇڭ.';
      stage.replaceChildren(empty);
      return;
    }

    stage.setAttribute('data-surface', slide.surface);
    const fragment = document.createDocumentFragment();

    const headerWrap = document.createElement('div');
    const kicker = document.createElement('div');
    kicker.className = 'preview-kicker';
    const idx = state.slides.findIndex(function (s) {
      return s.id === slide.id;
    });
    kicker.textContent =
      'سىلايد ' + String(idx + 1) + ' · ' + (LAYOUT_LABELS[slide.layout] || slide.layout);

    const h1 = document.createElement('h3');
    h1.className = 'preview-title';
    h1.textContent = slide.title || 'ماۋزۇسىز سىلايد';

    headerWrap.appendChild(kicker);
    headerWrap.appendChild(h1);

    if (slide.subtitle) {
      const sub = document.createElement('p');
      sub.className = 'preview-subtitle';
      sub.textContent = slide.subtitle;
      headerWrap.appendChild(sub);
    }

    fragment.appendChild(headerWrap);

    if (slide.layout === 'split') {
      const split = document.createElement('div');
      split.className = 'preview-split';

      const bodyP = document.createElement('p');
      bodyP.className = 'preview-body';
      bodyP.textContent = slide.body;
      split.appendChild(bodyP);

      const ul = document.createElement('ul');
      ul.className = 'preview-bullets';
      slide.bullets.forEach(function (b) {
        const li = document.createElement('li');
        li.textContent = b;
        ul.appendChild(li);
      });
      split.appendChild(ul);
      fragment.appendChild(split);
    } else if (slide.layout === 'quote') {
      const quoteP = document.createElement('p');
      quoteP.className = 'preview-body';
      quoteP.textContent = '«' + (slide.body || slide.title) + '»';
      fragment.appendChild(quoteP);
    } else {
      if (slide.body && slide.layout !== 'bullets') {
        const bodyP = document.createElement('p');
        bodyP.className = 'preview-body';
        bodyP.textContent = slide.body;
        fragment.appendChild(bodyP);
      }
      if (slide.bullets.length > 0 && (slide.layout === 'bullets' || slide.layout === 'hero')) {
        const ul = document.createElement('ul');
        ul.className = 'preview-bullets';
        slide.bullets.forEach(function (b) {
          const li = document.createElement('li');
          li.textContent = b;
          ul.appendChild(li);
        });
        fragment.appendChild(ul);
      }
    }

    const footer = document.createElement('div');
    footer.className = 'preview-footer';
    const leftText = document.createElement('span');
    leftText.textContent = 'ئۇيغۇر سىلايد مەركىزى';
    const rightText = document.createElement('span');
    rightText.className = 'ltr';
    rightText.textContent = String(idx + 1) + ' / ' + String(state.slides.length);
    footer.appendChild(leftText);
    footer.appendChild(rightText);
    fragment.appendChild(footer);

    stage.replaceChildren(fragment);
  }

  function renderEditor() {
    const slide = getActiveSlide();
    const idx = slide
      ? state.slides.findIndex(function (s) {
          return s.id === slide.id;
        })
      : -1;

    const disabled = !slide;
    dom.fieldTitle.disabled = disabled;
    dom.fieldSubtitle.disabled = disabled;
    dom.fieldLayout.disabled = disabled;
    dom.fieldSurface.disabled = disabled;
    dom.fieldBody.disabled = disabled;
    dom.fieldBullets.disabled = disabled;
    dom.fieldNotes.disabled = disabled;
    dom.btnDuplicateSlide.disabled = disabled;
    dom.btnDeleteSlide.disabled = disabled;
    dom.btnMoveUp.disabled = disabled || idx <= 0;
    dom.btnMoveDown.disabled = disabled || idx === -1 || idx >= state.slides.length - 1;
    dom.btnExportHtml.disabled = state.slides.length === 0;

    if (slide) {
      dom.fieldTitle.value = slide.title;
      dom.fieldSubtitle.value = slide.subtitle;
      dom.fieldLayout.value = slide.layout;
      dom.fieldSurface.value = slide.surface;
      dom.fieldBody.value = slide.body;
      dom.fieldBullets.value = slide.bullets.join('\n');
      dom.fieldNotes.value = slide.speakerNotes;
    } else {
      dom.fieldTitle.value = '';
      dom.fieldSubtitle.value = '';
      dom.fieldBody.value = '';
      dom.fieldBullets.value = '';
      dom.fieldNotes.value = '';
    }

    renderSlidePreview(slide);
  }

  function renderPrdPanel() {
    const doneCount = PRD_CHECKLIST_ITEMS.filter(function (item) {
      return Boolean(state.checklist[item.id]);
    }).length;
    dom.prdProgressText.textContent =
      'تەكشۈرۈش تاماملىنىشى: ' + doneCount + ' / ' + PRD_CHECKLIST_ITEMS.length;

    const checkFrag = document.createDocumentFragment();
    PRD_CHECKLIST_ITEMS.forEach(function (item) {
      const label = document.createElement('label');
      label.className = 'check-row';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = Boolean(state.checklist[item.id]);
      input.dataset.checkId = item.id;

      const text = document.createElement('span');
      text.textContent = item.label;

      label.appendChild(input);
      label.appendChild(text);
      checkFrag.appendChild(label);
    });
    dom.prdChecklist.replaceChildren(checkFrag);

    const secFrag = document.createDocumentFragment();
    PRD_SECTIONS.forEach(function (sec) {
      const card = document.createElement('div');
      card.className = 'doc-card';
      const h = document.createElement('h3');
      h.className = 'doc-subheading';
      h.textContent = sec.title;
      const p = document.createElement('p');
      p.textContent = sec.body;
      card.appendChild(h);
      card.appendChild(p);
      secFrag.appendChild(card);
    });
    dom.prdSections.replaceChildren(secFrag);

    dom.projectNotesInput.value = state.projectNotes;
  }

  function renderSpecPanel() {
    const frag = document.createDocumentFragment();
    SPEC_SECTIONS.forEach(function (sec) {
      const card = document.createElement('div');
      card.className = 'doc-card';
      const h = document.createElement('h3');
      h.className = 'doc-subheading';
      h.textContent = sec.title;
      const p = document.createElement('p');
      p.textContent = sec.body;
      card.appendChild(h);
      card.appendChild(p);

      if (sec.code) {
        const pre = document.createElement('pre');
        pre.className = 'code-block';
        pre.textContent = sec.code;
        card.appendChild(pre);
      }

      frag.appendChild(card);
    });
    dom.specSections.replaceChildren(frag);
  }

  function renderStylePanel() {
    const frag = document.createDocumentFragment();
    COLOR_TOKENS.forEach(function (token) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.dataset.copyHex = token.hex;
      btn.title = token.hex + ' رەڭ كودىنى كۆچۈرۈش';

      const colorBox = document.createElement('div');
      colorBox.className = 'swatch-color';
      colorBox.style.backgroundColor = token.hex;

      const name = document.createElement('span');
      name.className = 'swatch-name';
      name.textContent = token.name;

      const hex = document.createElement('span');
      hex.className = 'swatch-hex ltr';
      hex.textContent = token.hex;

      btn.appendChild(colorBox);
      btn.appendChild(name);
      btn.appendChild(hex);
      frag.appendChild(btn);
    });
    dom.styleSwatches.replaceChildren(frag);
  }

  function renderPrivacyStats() {
    dom.storageEngineValue.textContent = StorageAdapter.getEngineName();
    const bytes = new Blob([JSON.stringify(state)]).size;
    dom.storageSizeValue.textContent = (bytes / 1024).toFixed(2) + ' KB';
    dom.storageSlidesValue.textContent = String(state.slides.length);
  }

  function renderAll() {
    renderTabs();
    renderSlideList();
    renderEditor();
    renderPrdPanel();
    renderSpecPanel();
    renderStylePanel();
    renderPrivacyStats();
  }

  /* ================= Export / Import ================= */
  function triggerFileDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function buildStandaloneHtmlDeck() {
    const surfaceBg = {
      forest: { bg: '#10251B', fg: '#F5F2E9' },
      cream: { bg: '#F5F0E5', fg: '#17221A' },
      sage: { bg: '#54734E', fg: '#FCFAF4' },
      dark: { bg: '#09150F', fg: '#F5F2E9' }
    };

    const slidesHtml = state.slides
      .map(function (slide, i) {
        const theme = surfaceBg[slide.surface] || surfaceBg.forest;
        const bulletsMarkup = slide.bullets.length
          ? '<ul>' +
            slide.bullets
              .map(function (b) {
                return '<li>' + Validator.escapeHtml(b) + '</li>';
              })
              .join('') +
            '</ul>'
          : '';

        return (
          '<section class="slide" style="background:' +
          theme.bg +
          ';color:' +
          theme.fg +
          ';">' +
          '<div class="slide-inner">' +
          '<div class="kicker">سىلايد ' +
          (i + 1) +
          ' / ' +
          state.slides.length +
          '</div>' +
          '<h1>' +
          Validator.escapeHtml(slide.title) +
          '</h1>' +
          (slide.subtitle
            ? '<div class="subtitle">' + Validator.escapeHtml(slide.subtitle) + '</div>'
            : '') +
          (slide.body ? '<p>' + Validator.escapeHtml(slide.body) + '</p>' : '') +
          bulletsMarkup +
          '</div>' +
          '</section>'
        );
      })
      .join('\n');

    return (
      '<!doctype html>\n<html lang="ug" dir="rtl">\n<head>\n<meta charset="UTF-8" />\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
      '<title>ئۇيغۇر سىلايد تونۇشتۇرۇشى</title>\n<style>\n' +
      "*{box-sizing:border-box}html,body{margin:0;padding:0;direction:rtl;text-align:right;font-family:'UKIJ Tuz','ALKATIP Basma','Uyghur Pashto',-apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,sans-serif;background:#09150F;color:#F5F2E9}\n" +
      '.slide{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:48px 28px;border-bottom:1px solid rgba(255,255,255,0.08)}\n' +
      '.slide-inner{width:100%;max-width:920px}\n' +
      '.kicker{font-size:14px;opacity:0.75;margin-bottom:12px}\n' +
      'h1{margin:0 0 14px 0;font-size:clamp(28px,4vw,44px);line-height:1.35}\n' +
      '.subtitle{font-size:18px;opacity:0.86;margin-bottom:20px}\n' +
      'p{font-size:18px;line-height:1.85;text-align:justify;text-justify:inter-word;text-indent:1.75em;margin:0 0 18px 0}\n' +
      'ul{font-size:17px;line-height:1.8;padding-inline-start:24px}\n' +
      '@media print{.slide{page-break-after:always;min-height:100vh}}\n' +
      '</style>\n</head>\n<body>\n' +
      slidesHtml +
      '\n</body>\n</html>'
    );
  }

  /* ================= Modal Helper ================= */
  function openConfirm(title, message, onConfirm) {
    dom.confirmTitle.textContent = title;
    dom.confirmMessage.textContent = message;
    pendingConfirmAction = onConfirm;
    dom.confirmModal.hidden = false;
    dom.btnConfirmCancel.focus();
  }

  function closeConfirm() {
    dom.confirmModal.hidden = true;
    pendingConfirmAction = null;
  }

  /* ================= Event Handlers ================= */
  function bindEvents() {
    dom.tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeTab = btn.dataset.tab;
        renderTabs();
      });
    });

    dom.themeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mode = btn.dataset.themeMode;
        if (!VALID_THEMES.includes(mode)) return;
        state.theme = mode;
        applyTheme(mode);
        persistState(true);
        showToast('كۆرۈنۈش ھالىتى يېڭىلاندى', 'success');
      });
    });

    if (mediaDarkQuery && typeof mediaDarkQuery.addEventListener === 'function') {
      mediaDarkQuery.addEventListener('change', function () {
        if (state.theme === 'system') {
          applyTheme('system');
        }
      });
    }

    dom.btnAddSlide.addEventListener('click', function () {
      const newSlide = {
        id: 'slide-' + Date.now(),
        title: 'يېڭى سىلايد ' + (state.slides.length + 1),
        subtitle: 'قوشۇمچە چۈشەندۈرۈش',
        layout: 'editorial',
        surface: 'forest',
        body: 'بۇ يەرگە سىلايدنىڭ ئاساسىي مەزمۇنىنى يېزىڭ. بارلىق ئۆزگىرىشلەر ئاپتوماتىك ھالدا ئۆز ئۈسكۈنىڭىزدە ساقلىنىدۇ.',
        bullets: ['بىرىنچى مۇھىم نۇقتا', 'ئىككىنچى مۇھىم نۇقتا'],
        speakerNotes: '',
        updatedAt: new Date().toISOString()
      };
      state.slides.push(newSlide);
      state.activeSlideId = newSlide.id;
      searchQuery = '';
      dom.slideSearch.value = '';
      renderSlideList();
      renderEditor();
      persistState(false);
      dom.fieldTitle.focus();
    });

    dom.slideSearch.addEventListener('input', function (event) {
      searchQuery = event.target.value || '';
      renderSlideList();
    });

    dom.slideList.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-action="select-slide"]');
      if (!btn) return;
      state.activeSlideId = btn.dataset.id;
      renderSlideList();
      renderEditor();
      schedulePersist();
    });

    function handleFieldUpdate() {
      const slide = getActiveSlide();
      if (!slide) return;
      slide.title = Validator.cleanString(dom.fieldTitle.value, 120);
      slide.subtitle = Validator.cleanString(dom.fieldSubtitle.value, 140);
      slide.layout = VALID_LAYOUTS.includes(dom.fieldLayout.value)
        ? dom.fieldLayout.value
        : 'editorial';
      slide.surface = VALID_SURFACES.includes(dom.fieldSurface.value)
        ? dom.fieldSurface.value
        : 'forest';
      slide.body = Validator.cleanString(dom.fieldBody.value, 1200);
      slide.bullets = dom.fieldBullets.value
        .split('\n')
        .map(function (line) {
          return line.trim();
        })
        .filter(Boolean)
        .slice(0, 12);
      slide.speakerNotes = Validator.cleanString(dom.fieldNotes.value, 600);
      slide.updatedAt = new Date().toISOString();

      renderSlideList();
      renderSlidePreview(slide);
      schedulePersist();
    }

    dom.slideForm.addEventListener('input', handleFieldUpdate);
    dom.slideForm.addEventListener('change', handleFieldUpdate);
    dom.slideForm.addEventListener('submit', function (event) {
      event.preventDefault();
      persistState(false);
    });

    dom.btnSaveNow.addEventListener('click', function () {
      persistState(false);
    });

    dom.btnMoveUp.addEventListener('click', function () {
      const idx = state.slides.findIndex(function (s) {
        return s.id === state.activeSlideId;
      });
      if (idx <= 0) return;
      const moved = state.slides.splice(idx, 1)[0];
      state.slides.splice(idx - 1, 0, moved);
      renderSlideList();
      renderEditor();
      persistState(true);
    });

    dom.btnMoveDown.addEventListener('click', function () {
      const idx = state.slides.findIndex(function (s) {
        return s.id === state.activeSlideId;
      });
      if (idx === -1 || idx >= state.slides.length - 1) return;
      const moved = state.slides.splice(idx, 1)[0];
      state.slides.splice(idx + 1, 0, moved);
      renderSlideList();
      renderEditor();
      persistState(true);
    });

    dom.btnDuplicateSlide.addEventListener('click', function () {
      const current = getActiveSlide();
      if (!current) return;
      const copy = Object.assign({}, current, {
        id: 'slide-' + Date.now(),
        title: current.title + ' (نۇسخا)',
        bullets: current.bullets.slice(),
        updatedAt: new Date().toISOString()
      });
      const idx = state.slides.findIndex(function (s) {
        return s.id === current.id;
      });
      state.slides.splice(idx + 1, 0, copy);
      state.activeSlideId = copy.id;
      renderSlideList();
      renderEditor();
      persistState(false);
    });

    dom.btnDeleteSlide.addEventListener('click', function () {
      const current = getActiveSlide();
      if (!current) return;
      openConfirm(
        'سىلايدنى ئۆچۈرۈش',
        '«' + current.title + '» سىلايدىنى ئۆچۈرۈشكە جەزملەشتۈرەمسىز؟ بۇ مەشغۇلاتنى قايتۇرغىلى بولمايدۇ.',
        function () {
          const idx = state.slides.findIndex(function (s) {
            return s.id === current.id;
          });
          if (idx === -1) return;
          state.slides.splice(idx, 1);
          state.activeSlideId = state.slides[Math.max(0, idx - 1)]
            ? state.slides[Math.max(0, idx - 1)].id
            : null;
          renderSlideList();
          renderEditor();
          persistState(true);
          showToast('سىلايد ئۆچۈرۈلدى', 'success');
        }
      );
    });

    dom.btnExportHtml.addEventListener('click', function () {
      try {
        if (state.slides.length === 0) {
          showToast('چىقىرىش ئۈچۈن ئاز دېگەندە بىر سىلايد كېرەك', 'error');
          return;
        }
        const html = buildStandaloneHtmlDeck();
        triggerFileDownload('uyghur-slides-deck.html', html, 'text/html;charset=utf-8');
        showToast('مۇستەقىل HTML تونۇشتۇرۇش ھۆججىتى چۈشۈرۈلدى', 'success');
      } catch (_err) {
        showToast('HTML چىقىرىش جەريانىدا خاتالىق كۆرۈلدى', 'error');
      }
    });

    dom.prdChecklist.addEventListener('change', function (event) {
      const input = event.target.closest('input[data-check-id]');
      if (!input) return;
      state.checklist[input.dataset.checkId] = Boolean(input.checked);
      renderPrdPanel();
      persistState(true);
    });

    dom.btnSaveNotes.addEventListener('click', function () {
      state.projectNotes = Validator.cleanString(dom.projectNotesInput.value, 2000);
      persistState(false);
    });

    dom.styleSwatches.addEventListener('click', async function (event) {
      const btn = event.target.closest('[data-copy-hex]');
      if (!btn) return;
      const hex = btn.dataset.copyHex;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(hex);
          showToast(hex + ' رەڭ كودى كۆچۈرۈلدى', 'success');
        } else {
          showToast('رەڭ كودى: ' + hex, 'success');
        }
      } catch (_err) {
        showToast('كۆچۈرۈش مەغلۇپ بولدى: ' + hex, 'error');
      }
    });

    dom.btnDemoPrimary.addEventListener('click', function () {
      showToast('ئاساسىي كۇنۇپكا ھەرىكەت ھالىتى نورمال ئىشلەۋاتىدۇ', 'success');
    });

    dom.btnDemoSecondary.addEventListener('click', function () {
      showToast('قوشۇمچە كۇنۇپكا ھەرىكەت ھالىتى نورمال ئىشلەۋاتىدۇ', 'success');
    });

    dom.btnPrivacyExportJson.addEventListener('click', function () {
      try {
        const json = JSON.stringify(state, null, 2);
        triggerFileDownload('uyghur-slides-backup.json', json, 'application/json;charset=utf-8');
        showToast('JSON زاپاس ھۆججىتى چۈشۈرۈلدى', 'success');
      } catch (_err) {
        showToast('JSON زاپاسلاش مەغلۇپ بولدى', 'error');
      }
    });

    dom.btnPrivacyImportTrigger.addEventListener('click', function () {
      dom.inputImportJson.value = '';
      dom.inputImportJson.click();
    });

    dom.inputImportJson.addEventListener('change', async function (event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        if (file.size > MAX_IMPORT_BYTES) {
          showToast('ھۆججەت چوڭلۇقى 2MB چەكلىمىسىدىن ئېشىپ كەتتى', 'error');
          return;
        }
        const text = await file.text();
        const parsed = JSON.parse(text);
        state = Validator.sanitizeState(parsed);
        applyTheme(state.theme);
        renderAll();
        await persistState(true);
        showToast('JSON زاپاس ھۆججىتى مۇۋەپپەقىيەتلىك يۈكلەندى', 'success');
      } catch (_err) {
        showToast('ئىناۋەتسىز JSON ھۆججىتى — يۈكلەش رەت قىلىندى', 'error');
      }
    });

    dom.btnPrivacyResetDefaults.addEventListener('click', function () {
      openConfirm(
        'ئۈلگە سىلايدلارنى ئەسلىگە كەلتۈرۈش',
        'نۆۋەتتىكى سىلايدلار ئورنىغا سۈكۈتتىكى ئۈلگە سىلايدلار قايتا يۈكلىنىدۇ. داۋاملاشتۇرامسىز؟',
        function () {
          state = createDefaultState();
          applyTheme(state.theme);
          renderAll();
          persistState(true);
          showToast('ئۈلگە سانلىق مەلۇماتلار ئەسلىگە كەلتۈرۈلدى', 'success');
        }
      );
    });

    dom.btnPrivacyClearAll.addEventListener('click', function () {
      openConfirm(
        'بارلىق يەرلىك سانلىق مەلۇماتنى تازىلاش',
        'ئۈسكۈنىدە ساقلانغان بارلىق سىلايد ۋە ئىزاھاتلار پۈتۈنلەي ئۆچۈرۈلىدۇ. داۋاملاشتۇرامسىز؟',
        async function () {
          try {
            await StorageAdapter.clear();
            state = createDefaultState();
            state.slides = [];
            state.activeSlideId = null;
            state.projectNotes = '';
            renderAll();
            showToast('بارلىق يەرلىك سانلىق مەلۇماتلار تازىلاندى', 'success');
          } catch (_err) {
            showToast('تازىلاش جەريانىدا خاتالىق كۆرۈلدى', 'error');
          }
        }
      );
    });

    dom.btnConfirmCancel.addEventListener('click', closeConfirm);
    dom.btnConfirmOk.addEventListener('click', function () {
      const action = pendingConfirmAction;
      closeConfirm();
      if (typeof action === 'function') {
        action();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !dom.confirmModal.hidden) {
        closeConfirm();
      }
    });
  }

  /* ================= Boot ================= */
  async function init() {
    cacheDom();
    try {
      const saved = await StorageAdapter.load();
      state = Validator.sanitizeState(saved);
    } catch (_err) {
      state = createDefaultState();
      showToast('ساقلانغان سانلىق مەلۇمات ئوقۇلالمىدى، ئەسلىي ھالەت يۈكلەندى', 'error');
    }
    applyTheme(state.theme);
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
