import {
  ColorToken,
  SlideAnimation,
  SlideImagePlacement,
  SlideItem,
  SlideLayout,
  SlideSurface,
  StudioState,
  ThemeMode,
} from '../types';

export const STORAGE_KEY = 'uyghur_slide_studio_web_v1';
export const SCHEMA_VERSION = 2;
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export const VALID_LAYOUTS: SlideLayout[] = ['hero', 'editorial', 'split', 'bullets', 'quote'];
export const VALID_SURFACES: SlideSurface[] = ['forest', 'cream', 'sage', 'dark'];
export const VALID_ANIMATIONS: SlideAnimation[] = [
  'editorial-reveal',
  'slide-rtl',
  'scale-zoom',
  'fade',
  'none',
];
export const VALID_IMAGE_PLACEMENTS: SlideImagePlacement[] = ['side', 'banner', 'background'];
export const VALID_THEMES: ThemeMode[] = ['light', 'dark', 'system'];

export const LAYOUT_LABELS: Record<SlideLayout, string> = {
  hero: 'ماۋزۇ مۇقاۋىسى',
  editorial: 'نەشرىيات مەزمۇنى',
  split: 'قوش تۈۋرۈك سېلىشتۇرما',
  bullets: 'مۇھىم نۇقتىلار تىزىملىكى',
  quote: 'نەقىل ۋە كۆرسەتكۈچ',
};

export const SURFACE_LABELS: Record<SlideSurface, string> = {
  forest: 'ئورمان يېشىلى (#10251B)',
  cream: 'قايماق رەڭ (#F5F0E5)',
  sage: 'تەبىئىي يېشىل (#54734E)',
  dark: 'چوڭقۇر يېشىل (#09150F)',
};

export const ANIMATION_LABELS: Record<SlideAnimation, string> = {
  'editorial-reveal': 'نەشرىيات ئېچىلىشى (ئاستا كۆتۈرۈلۈش)',
  'slide-rtl': 'ئوڭدىن سولغا سىيرىلىش',
  'scale-zoom': 'يۇمشاق چوڭىيىش',
  fade: 'سىلىق پەيدا بولۇش',
  none: 'ھەرىكەتسىز',
};

export const IMAGE_PLACEMENT_LABELS: Record<SlideImagePlacement, string> = {
  side: 'يان تەرەپ رامكىسى',
  banner: 'ئۈستى لېنتا رەسىم',
  background: 'تولۇق ئارقا كۆرۈنۈش',
};

export const COLOR_TOKENS: ColorToken[] = [
  { name: 'ئورمان يېشىلى', role: 'ئاساسىي رەڭ', hex: '#10251B' },
  { name: 'قايماق رەڭ', role: 'قوشۇمچە رەڭ', hex: '#F5F0E5' },
  { name: 'ئىللىق ئاپېلسىن', role: 'ھەرىكەت رەڭگى', hex: '#F07820' },
  { name: 'تەبىئىي يېشىل', role: 'ئىككىنچى رەڭ', hex: '#54734E' },
  { name: 'چوڭقۇر يېشىل', role: 'قاراڭغۇ ئارقا كۆرۈنۈش', hex: '#09150F' },
  { name: 'يۇمشاق ئاق', role: 'يورۇق ئارقا كۆرۈنۈش', hex: '#FCFAF4' },
  { name: 'قېنىق يېشىل-قارا', role: 'ئاساسىي تېكىست', hex: '#17221A' },
  { name: 'يۇمشاق ئاق', role: 'قاراڭغۇ ھالەت تېكىستى', hex: '#F5F2E9' },
  { name: 'قىزىل', role: 'خاتالىق', hex: '#D94C45' },
  { name: 'يېشىل', role: 'مۇۋەپپەقىيەت', hex: '#39845B' },
];

export const PRD_CHECKLIST = [
  { id: 'prd_rtl', label: 'ئۇيغۇرچە RTL يۆنىلىش، فونت تەرتىپى ۋە 1.75em ئابزاس تەڭلەش' },
  { id: 'prd_local', label: '100% يەرلىك ساقلاش (Local-First)، سىرتقى مۇلازىمېتىر ۋە Analytics يوق' },
  { id: 'prd_mv3', label: 'Chrome Extension Manifest V3 ۋە ئەڭ ئاز ئىجازەت (storage)' },
  { id: 'prd_csp', label: 'قاتتىق CSP: Inline JS، eval() ۋە سىرتقى تور ئۇلىنىشى توسۇلغان' },
  { id: 'prd_theme', label: 'قاراڭغۇ، يورۇق ۋە سىستېما كۆرۈنۈش ھالىتى (250ms يۇمشاق ئۆتۈش)' },
  { id: 'prd_export', label: 'PDF/DOCX/MD دىن ئاپتوماتىك سىلايد ياساش، PPTX/PDF/HTML چىقىرىش ۋە رەسىم قىستۇرۇش' },
];

export const PRD_SECTIONS = [
  {
    number: '01',
    title: 'مەھسۇلاتنىڭ قىسقىچە تونۇشتۇرۇلۇشى ۋە قىممىتى',
    body: '«ئۇيغۇر سىلايد لايىھەلەش مەركىزى» ئۇيغۇرچە يېزىق قۇرۇلمىسى (RTL)، ھەرىكەتچان سىلايد ئۆتۈشى، رەسىم قىستۇرۇش ۋە PDF/DOCX/MD ھۆججەتلىرىدىن ئاپتوماتىك سىلايد ھاسىل قىلىش ئىقتىدارىغا ئىگە كارخانا دەرىجىلىك سىلايد لايىھەلەش سىستېمىسىدۇر.',
  },
  {
    number: '02',
    title: 'نىشانلىق ئىشلەتكۈچىلەر ۋە ئىشلىتىش سىنارىيەلىرى',
    body: 'مۇئەللىملەر، تەتقىقاتچىلار، لايىھەلىگۈچىلەر ۋە مۇستەقىل يازغۇچىلار ئىلمىي دوكلات، دەرسلىك، شەرقىي تۈركىستان مەدەنىيەت ۋە مائارىپ ماتېرىياللىرىنى رەتلىك، مەخپىي ۋە يۇقىرى كۆرۈنۈش ئۆلچىمىدە تەييارلىيالايدۇ.',
  },
  {
    number: '03',
    title: 'ئاپتوماتىك ھۆججەت تەھلىلى ۋە كۆپ خىل چىقىرىش شەكلى',
    body: 'ئىشلەتكۈچى PDF، DOCX/DOC، MD ياكى TXT ھۆججەتلىرىنى يۈكلىگەندە، سىستېما يەرلىكتە ماۋزۇ ۋە ئابزاسلارنى تەھلىل قىلىپ ئاپتوماتىك سىلايد قۇرىدۇ؛ تەييار بولغان سىلايدلارنى PPTX، PDF، ھەرىكەتچان HTML ۋە JSON شەكلىدە ساقلىغىلى بولىدۇ.',
  },
  {
    number: '04',
    title: 'بىخەتەرلىك، مەخپىيەتلىك ۋە ئەخلاقىي ئۆلچەم',
    body: 'سىستېما ھېچقانداق سىرتقى مۇلازىمېتىرغا ئۇچۇر يوللىمايدۇ. بارلىق ھۆججەت ئوقۇش، رەسىم پىرىسلاش ۋە PPTX/PDF چىقىرىش جەريانلىرى 100% ئىشلەتكۈچىنىڭ ئۆز توركۆرگۈچىدە ئىجرا قىلىنىدۇ.',
  },
];

export const SPEC_SECTIONS = [
  {
    number: '01',
    title: 'سىستېما قۇرۇلمىسى ۋە يەرلىك ھۆججەت تەھلىل قاتلىمى',
    body: 'تور نۇسخىسىدا pdfjs-dist، mammoth، pptxgenjs، jspdf ۋە html-to-image قاتارلىق يەرلىك مودۇللار ئارقىلىق PDF/DOCX/MD ھۆججەتلىرىنى ئوقۇپ سىلايدقا ئايلاندۇرۇش ھەم PPTX/PDF چىقىرىش پۈتۈنلەي سىرتقى مۇلازىمېتىرسىز ئىجرا قىلىنىدۇ.',
    code: null,
  },
  {
    number: '02',
    title: 'Manifest V3 ۋە ئەڭ ئاز ئىجازەت (Least Privilege)',
    body: 'پەقەت يەرلىك سانلىق مەلۇمات ساقلاش ئۈچۈن زۆرۈر بولغان "storage" ئىجازىتى تەلەپ قىلىنىدۇ. "host_permissions"، "<all_urls>"، "tabs" ياكى "cookies" قەتئىي ئىشلىتىلمەيدۇ.',
    code: `{
  "manifest_version": 3,
  "name": "ئۇيغۇر سىلايد لايىھەلەش مەركىزى",
  "version": "1.0.0",
  "action": { "default_popup": "popup.html" },
  "permissions": ["storage"]
}`,
  },
  {
    number: '03',
    title: 'Content Security Policy (قاتتىق MV3 CSP)',
    body: 'Inline JavaScript، eval()، new Function() ۋە سىرتقى CDN قەتئىي توسۇلغان. connect-src none قائىدىسى توركۆرگۈچ سەۋىيەسىدە بارلىق سىرتقى تور ئۇلىنىشىنى چەكلەيدۇ.',
    code: `"content_security_policy": {
  "extension_pages": "default-src 'self'; script-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; base-uri 'self'; form-action 'self';"
}`,
  },
  {
    number: '04',
    title: 'DOM XSS مۇداپىئەسى ۋە رەسىم بىخەتەرلىكى',
    body: 'يۈكلەنگەن رەسىملەر پەقەت ئىناۋەتلىك data:image/* شەكلىدە دەلىللىنىپ Canvas ئارقىلىق ئەلالاشتۇرۇلىدۇ؛ HTML ھۆججىتى چىقىرىشتا بارلىق تېكىستلەر تولۇق HTML Escaping دىن ئۆتىدۇ.',
    code: null,
  },
];

export function createDefaultSlides(): SlideItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'slide-1',
      title: 'ئۇيغۇرچە زامانىۋى ئىنتېراكتېپ سىلايد سىستېمىسى',
      subtitle: 'ئوڭدىن سولغا (RTL) ھەرىكەتچان تونۇشتۇرۇش ۋە ھۆججەتتىن ئاپتوماتىك سىلايد ياساش مەركىزى',
      layout: 'hero',
      surface: 'forest',
      animation: 'editorial-reveal',
      body: 'بۇ سىستېما ئۇيغۇرچە يېزىق قۇرۇلمىسى، PDF/DOCX/MD ھۆججەتلىرىدىن ئاپتوماتىك سىلايد ھاسىل قىلىش، رەسىم قىستۇرۇش ۋە PPTX/PDF/HTML چىقىرىش ئىقتىدارلىرىنى بىرلەشتۈرگەن يەرلىك باشقۇرۇش مۇھىتىدۇر.',
      bullets: [
        'PDF، DOCX/DOC ۋە Markdown دىن ئاپتوماتىك سىلايد ياساش',
        'PPTX، PDF ۋە ھەرىكەتچان HTML تونۇشتۇرۇش چىقىرىش',
        'يەرلىك رەسىم قىستۇرۇش ۋە سىلىق كۆرۈنۈش ھەرىكەتلىرى',
      ],
      speakerNotes: 'تونۇشتۇرۇشنى سىستېمىنىڭ ئۇيغۇرچە RTL ئەۋزەللىكى ۋە يەرلىك مەخپىيەتلىك كاپالىتى بىلەن باشلاڭ.',
      updatedAt: now,
    },
    {
      id: 'slide-2',
      title: 'ھۆججەتتىن سىلايدقا: تېز ۋە بىخەتەر خىزمەت ئېقىمى',
      subtitle: 'ئەڭ ئاز ئىجازەت ۋە 100% يەرلىك تەھلىل (Local-First)',
      layout: 'split',
      surface: 'cream',
      animation: 'slide-rtl',
      body: 'تەتقىقات ماقالىسى، دەرسلىك پىلانى ياكى دوكلات ھۆججىتىنى يۈكلىگەن ھامان، سىستېما ماۋزۇ ۋە مۇھىم نۇقتىلارنى ئاپتوماتىك ئايرىپ كەسپىي سىلايد قۇرۇلمىسىغا كەلتۈرىدۇ.',
      bullets: [
        'PDF، Word (DOCX/DOC)، Markdown ۋە TXT قوللىنىدۇ',
        'بارلىق تەھلىل توركۆرگۈچ ئىچىدە يەرلىك ئىجرا بولىدۇ',
        'تەييار سىلايدنى بىر چېكىش بىلەن PPTX ياكى PDF قىلىپ ساقلاش',
      ],
      speakerNotes: 'يەرلىك ھۆججەت تەھلىلى ۋە چىقىرىش ئىقتىدارلىرىنى تونۇشتۇرۇڭ.',
      updatedAt: now,
    },
    {
      id: 'slide-3',
      title: 'شەرقىي تۈركىستان مەدەنىيەت ۋە ئىلمىي دوكلات ئۈلگىسى',
      subtitle: 'ئۇيغۇرچە يېزىقچىلىق ۋە نەشرىيات ئۇسلۇبىدىكى قېلىپ',
      layout: 'editorial',
      surface: 'sage',
      animation: 'scale-zoom',
      body: 'ئىلمىي تەتقىقات نەتىجىلىرى، تارىخىي مەنبەلەر ۋە مائارىپ دەرسلىكلىرىنى ئۇيغۇر تىلىنىڭ ئىملا ۋە بەت تىزىش ئەنئەنىسىگە لايىق شەكىلدە رەتلەش ئۈچۈن مەخسۇس لايىھەلەنگەن. ھەر بىر ئابزاس ئىككى تەرەپكە تەڭلىنىپ، ئوقۇش راھەتلىكىنى ئاشۇرىدۇ.',
      bullets: [
        'UKIJ Tuz ۋە ALKATIP Basma فونت تەرتىپى',
        'رەسىم بىلەن يېزىقنىڭ تەڭپۇڭ كۆرۈنۈشى',
      ],
      speakerNotes: 'ئۇيغۇرچە كۆپ قۇرلۇق ئابزاس تەڭلەش ۋە رەسىم قىستۇرۇش ئىمكانىيىتىنى كۆرسىتىڭ.',
      updatedAt: now,
    },
    {
      id: 'slide-4',
      title: 'نەپىسلىك — زىيادە بېزەكتە ئەمەس، بەلكى ئېنىق قۇرۇلمىدا',
      subtitle: 'لايىھە پەلسەپىسى ۋە نەقىل قېلىپى',
      layout: 'quote',
      surface: 'dark',
      animation: 'fade',
      body: 'ياخشى لايىھەلەنگەن سىلايد ئاڭلىغۇچىنىڭ دىققىتىنى بۇزمايدۇ؛ ئەكسىچە پىكىرنىڭ مەنتىقىسى، يېزىقنىڭ گۈزەللىكى ۋە ئۇچۇرنىڭ دەرىجىسىنى تەبىئىي روشەنلەشتۈرىدۇ.',
      bullets: [],
      speakerNotes: 'ئاخىرقى خۇلاسە سىلايدى سۈپىتىدە ئىشلىتىڭ.',
      updatedAt: now,
    },
  ];
}

export function createDefaultState(): StudioState {
  const slides = createDefaultSlides();
  return {
    schemaVersion: SCHEMA_VERSION,
    theme: 'system',
    activeSlideId: slides[0].id,
    slides,
    checklist: {
      prd_rtl: true,
      prd_local: true,
      prd_mv3: true,
      prd_csp: true,
      prd_theme: true,
      prd_export: true,
    },
    projectNotes: '',
  };
}

export function isSafeImageDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=\s]+$/.test(value);
}

export function sanitizeSlide(raw: unknown, idx: number): SlideItem {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
  const id =
    typeof s.id === 'string' && /^[a-zA-Z0-9_-]{2,48}$/.test(s.id)
      ? s.id
      : `slide-${Date.now()}-${idx}`;
  const layout = VALID_LAYOUTS.includes(s.layout as SlideLayout)
    ? (s.layout as SlideLayout)
    : 'editorial';
  const surface = VALID_SURFACES.includes(s.surface as SlideSurface)
    ? (s.surface as SlideSurface)
    : 'forest';
  const animation = VALID_ANIMATIONS.includes(s.animation as SlideAnimation)
    ? (s.animation as SlideAnimation)
    : 'editorial-reveal';
  const imagePlacement = VALID_IMAGE_PLACEMENTS.includes(s.imagePlacement as SlideImagePlacement)
    ? (s.imagePlacement as SlideImagePlacement)
    : 'side';
  const bullets = Array.isArray(s.bullets)
    ? s.bullets
        .map((item) => clean(item, 220).trim())
        .filter(Boolean)
        .slice(0, 12)
    : [];

  return {
    id,
    title: clean(s.title, 140) || 'ماۋزۇسىز سىلايد',
    subtitle: clean(s.subtitle, 160),
    layout,
    surface,
    animation,
    body: clean(s.body, 1500),
    bullets,
    speakerNotes: clean(s.speakerNotes, 800),
    imageDataUrl: isSafeImageDataUrl(s.imageDataUrl) ? s.imageDataUrl : undefined,
    imageCaption: clean(s.imageCaption, 140) || undefined,
    imagePlacement,
    updatedAt:
      typeof s.updatedAt === 'string' && !Number.isNaN(Date.parse(s.updatedAt))
        ? s.updatedAt
        : new Date().toISOString(),
  };
}

export function sanitizeState(raw: unknown): StudioState {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;
  const r = raw as Record<string, unknown>;
  const slides = Array.isArray(r.slides)
    ? r.slides.slice(0, 100).map((item, idx) => sanitizeSlide(item, idx))
    : defaults.slides;
  const theme = VALID_THEMES.includes(r.theme as ThemeMode) ? (r.theme as ThemeMode) : 'system';
  const activeSlideId = slides.some((s) => s.id === r.activeSlideId)
    ? (r.activeSlideId as string)
    : slides[0]?.id ?? null;

  const checklist: Record<string, boolean> = { ...defaults.checklist };
  if (r.checklist && typeof r.checklist === 'object') {
    const rec = r.checklist as Record<string, unknown>;
    PRD_CHECKLIST.forEach((item) => {
      if (typeof rec[item.id] === 'boolean') {
        checklist[item.id] = rec[item.id] as boolean;
      }
    });
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    theme,
    activeSlideId,
    slides,
    checklist,
    projectNotes: typeof r.projectNotes === 'string' ? r.projectNotes.slice(0, 2000) : '',
  };
}

export function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
