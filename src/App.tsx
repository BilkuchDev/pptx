import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  CopyPlus,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FileUp,
  ImagePlus,
  Loader2,
  Monitor,
  Moon,
  Play,
  Plus,
  RotateCw,
  Search,
  Shield,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  ExtensionView,
  PrdView,
  PrivacyView,
  SpecView,
  StyleView,
} from './components/DocsAndStyleViews';
import { SlideCanvas } from './components/SlideCanvas';
import {
  ANIMATION_LABELS,
  createDefaultState,
  IMAGE_PLACEMENT_LABELS,
  LAYOUT_LABELS,
  MAX_IMPORT_BYTES,
  sanitizeState,
  STORAGE_KEY,
  SURFACE_LABELS,
  VALID_ANIMATIONS,
  VALID_IMAGE_PLACEMENTS,
  VALID_LAYOUTS,
  VALID_SURFACES,
} from './data/defaults';
import {
  ActiveView,
  SlideAnimation,
  SlideImagePlacement,
  SlideItem,
  SlideLayout,
  SlideSurface,
  StudioState,
  ThemeMode,
} from './types';
import { importDocumentToSlides, optimizeUploadedImage } from './utils/documentImporter';
import {
  buildAnimatedHtmlDeck,
  buildStandaloneStudioHtml,
  exportRenderedNodesToPdf,
  exportSlidesToPptx,
} from './utils/exporters';

function loadInitialState(): StudioState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface ConfirmDialogState {
  title: string;
  message: string;
  onConfirm: () => void;
}

interface PendingDocImport {
  fileName: string;
  formatLabel: string;
  slides: SlideItem[];
}

export default function App() {
  const [state, setState] = useState<StudioState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [searchQuery, setSearchQuery] = useState('');
  const [presentingIndex, setPresentingIndex] = useState<number | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [pendingImport, setPendingImport] = useState<PendingDocImport | null>(null);
  const [busyTask, setBusyTask] = useState<'import' | 'pptx' | 'pdf' | 'image' | null>(null);
  const [isPreparingPdf, setIsPreparingPdf] = useState(false);
  const [standaloneHtmlPreview, setStandaloneHtmlPreview] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const docInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const pdfMountRef = useRef<HTMLDivElement | null>(null);

  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist locally (Local-First)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      notify('يەرلىك ساقلاش سىغىمى تولۇپ قالدى؛ چوڭ رەسىمنى كىچىكلىتىپ سىناڭ', 'error');
    }
  }, [state]);

  // Dark / Light / System Theme
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark = state.theme === 'dark' || (state.theme === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    if (media.addEventListener) {
      media.addEventListener('change', apply);
      return () => media.removeEventListener('change', apply);
    }
    return undefined;
  }, [state.theme]);

  // Keyboard navigation in Presentation Mode and Modal Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDialog) setConfirmDialog(null);
        if (pendingImport) setPendingImport(null);
        if (standaloneHtmlPreview) setStandaloneHtmlPreview(null);
        if (presentingIndex !== null) setPresentingIndex(null);
      } else if (presentingIndex !== null) {
        if (e.key === 'ArrowLeft' || e.key === ' ') {
          setPresentingIndex((prev) =>
            prev !== null ? Math.min(state.slides.length - 1, prev + 1) : null
          );
        } else if (e.key === 'ArrowRight') {
          setPresentingIndex((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDialog, pendingImport, standaloneHtmlPreview, presentingIndex, state.slides.length]);

  const filteredSlides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return state.slides;
    return state.slides.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q)
    );
  }, [state.slides, searchQuery]);

  const activeSlideIndex = state.slides.findIndex((s) => s.id === state.activeSlideId);
  const activeSlide = activeSlideIndex >= 0 ? state.slides[activeSlideIndex] : null;

  const updateActiveSlide = (patch: Partial<SlideItem>) => {
    if (!activeSlide) return;
    setState((prev) => ({
      ...prev,
      slides: prev.slides.map((s) =>
        s.id === activeSlide.id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s
      ),
    }));
  };

  const handleAddSlide = () => {
    const newSlide: SlideItem = {
      id: `slide-${Date.now()}`,
      title: `يېڭى سىلايد ${state.slides.length + 1}`,
      subtitle: 'قوشۇمچە چۈشەندۈرۈش',
      layout: 'editorial',
      surface: 'forest',
      animation: 'editorial-reveal',
      body: 'بۇ يەرگە سىلايدنىڭ ئاساسىي مەزمۇنىنى كىرگۈزۈڭ. رەسىم قىستۇرالايسىز ۋە ھەرىكەت ئۇسلۇبىنى تاللىيالايسىز.',
      bullets: ['بىرىنچى مۇھىم نۇقتا', 'ئىككىنچى مۇھىم نۇقتا'],
      speakerNotes: '',
      imagePlacement: 'side',
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      slides: [...prev.slides, newSlide],
      activeSlideId: newSlide.id,
    }));
    setSearchQuery('');
    setActiveView('studio');
    notify('يېڭى سىلايد قوشۇلدى');
  };

  const handleDuplicateSlide = () => {
    if (!activeSlide || activeSlideIndex < 0) return;
    const copy: SlideItem = {
      ...activeSlide,
      id: `slide-${Date.now()}`,
      title: `${activeSlide.title} (نۇسخا)`,
      bullets: [...activeSlide.bullets],
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => {
      const next = [...prev.slides];
      next.splice(activeSlideIndex + 1, 0, copy);
      return { ...prev, slides: next, activeSlideId: copy.id };
    });
    notify('سىلايد كۆپەيتىلدى');
  };

  const handleMoveSlide = (direction: -1 | 1) => {
    if (activeSlideIndex < 0) return;
    const target = activeSlideIndex + direction;
    if (target < 0 || target >= state.slides.length) return;
    setState((prev) => {
      const next = [...prev.slides];
      const [moved] = next.splice(activeSlideIndex, 1);
      next.splice(target, 0, moved);
      return { ...prev, slides: next };
    });
  };

  const handleDeleteSlide = () => {
    if (!activeSlide) return;
    setConfirmDialog({
      title: 'سىلايدنى ئۆچۈرۈش',
      message: `«${activeSlide.title}» سىلايدىنى ئۆچۈرۈشكە جەزملەشتۈرەمسىز؟ بۇ مەشغۇلاتنى قايتۇرغىلى بولمايدۇ.`,
      onConfirm: () => {
        setState((prev) => {
          const idx = prev.slides.findIndex((s) => s.id === activeSlide.id);
          const next = prev.slides.filter((s) => s.id !== activeSlide.id);
          const fallback = next[Math.max(0, idx - 1)]?.id ?? null;
          return { ...prev, slides: next, activeSlideId: fallback };
        });
        notify('سىلايد ئۆچۈرۈلدى');
      },
    });
  };

  // Automatic slide generation from PDF / DOCX / DOC / MD / TXT
  const handleDocumentUpload = async (file: File) => {
    setBusyTask('import');
    try {
      const { slides, formatLabel } = await importDocumentToSlides(file);
      setPendingImport({
        fileName: file.name,
        formatLabel,
        slides,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ھۆججەتنى ئوقۇشتا خاتالىق كۆرۈلدى.';
      notify(msg, 'error');
    } finally {
      setBusyTask(null);
    }
  };

  const applyPendingImport = (mode: 'replace' | 'append') => {
    if (!pendingImport) return;
    setState((prev) => {
      const slides =
        mode === 'replace' ? pendingImport.slides : [...prev.slides, ...pendingImport.slides];
      return {
        ...prev,
        slides,
        activeSlideId: pendingImport.slides[0]?.id ?? prev.activeSlideId,
      };
    });
    setActiveView('studio');
    setSearchQuery('');
    notify(
      `${pendingImport.formatLabel} ھۆججىتىدىن ${pendingImport.slides.length} سىلايد ئاپتوماتىك ياسالدى`
    );
    setPendingImport(null);
  };

  // Image upload into active slide
  const handleImageUpload = async (file: File) => {
    if (!activeSlide) return;
    setBusyTask('image');
    try {
      const dataUrl = await optimizeUploadedImage(file);
      updateActiveSlide({
        imageDataUrl: dataUrl,
        imagePlacement: activeSlide.imagePlacement || 'side',
        imageCaption: activeSlide.imageCaption || file.name.replace(/\.[^.]+$/, ''),
      });
      notify('رەسىم سىلايدقا مۇۋەپپەقىيەتلىك قىستۇرۇلدى');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'رەسىم قىستۇرۇشتا خاتالىق كۆرۈلدى.';
      notify(msg, 'error');
    } finally {
      setBusyTask(null);
    }
  };

  // Export PPTX
  const handleExportPptx = async () => {
    if (state.slides.length === 0) {
      notify('چىقىرىش ئۈچۈن ئاز دېگەندە بىر سىلايد كېرەك', 'error');
      return;
    }
    setBusyTask('pptx');
    try {
      await exportSlidesToPptx(state.slides);
      notify('PPTX ھۆججىتى (uyghur-slides-deck.pptx) مۇۋەپپەقىيەتلىك ساقلاندى');
    } catch {
      notify('PPTX چىقىرىش جەريانىدا خاتالىق كۆرۈلدى', 'error');
    } finally {
      setBusyTask(null);
    }
  };

  // Export PDF (captures crisp 1280x720 RTL DOM nodes into real landscape PDF)
  const handleExportPdf = async () => {
    if (state.slides.length === 0) {
      notify('چىقىرىش ئۈچۈن ئاز دېگەندە بىر سىلايد كېرەك', 'error');
      return;
    }
    setBusyTask('pdf');
    setIsPreparingPdf(true);
    try {
      // Wait for off-screen static slides to mount and paint images/fonts
      await new Promise((resolve) => window.setTimeout(resolve, 260));
      const container = pdfMountRef.current;
      if (!container) throw new Error('PDF mount missing');
      const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-pdf-slide]'));
      await exportRenderedNodesToPdf(nodes, 'uyghur-slides-deck.pdf');
      notify('PDF ھۆججىتى (uyghur-slides-deck.pdf) مۇۋەپپەقىيەتلىك ساقلاندى');
    } catch {
      notify('PDF چىقىرىش جەريانىدا خاتالىق كۆرۈلدى', 'error');
    } finally {
      setIsPreparingPdf(false);
      setBusyTask(null);
    }
  };

  // Export interactive animated HTML deck
  const handleExportHtml = () => {
    if (state.slides.length === 0) {
      notify('چىقىرىش ئۈچۈن ئاز دېگەندە بىر سىلايد كېرەك', 'error');
      return;
    }
    const html = buildAnimatedHtmlDeck(state.slides);
    triggerDownload('uyghur-slides-deck.html', html, 'text/html;charset=utf-8');
    notify('ھەرىكەتچان RTL HTML تونۇشتۇرۇش ھۆججىتى چۈشۈرۈلدى');
  };

  // Open standalone slide studio HTML modal (live interactive preview + reliable Blob download + copy)
  const handleOpenStandaloneHtml = () => {
    const html = buildStandaloneStudioHtml(state.slides);
    setStandaloneHtmlPreview(html);
  };

  const handleCopyStandaloneHtml = async () => {
    if (!standaloneHtmlPreview) return;
    try {
      await navigator.clipboard.writeText(standaloneHtmlPreview);
      notify('مۇستەقىل لايىھەلەش بېتىنىڭ HTML كودى كۆچۈرۈلدى');
    } catch {
      notify('كۆچۈرۈش مەغلۇپ بولدى؛ «HTML چۈشۈرۈش» كۇنۇپكىسىنى ئىشلىتىڭ', 'error');
    }
  };

  const handleExportJson = () => {
    triggerDownload(
      'uyghur-slides-backup.json',
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8'
    );
    notify('JSON زاپاس ھۆججىتى چۈشۈرۈلدى');
  };

  const handleImportJson = async (file: File) => {
    try {
      if (file.size > MAX_IMPORT_BYTES) {
        notify('ھۆججەت چوڭلۇقى 5MB چەكلىمىسىدىن ئېشىپ كەتتى', 'error');
        return;
      }
      const text = await file.text();
      const parsed = JSON.parse(text);
      setState(sanitizeState(parsed));
      notify('JSON زاپاس ھۆججىتى مۇۋەپپەقىيەتلىك يۈكلەندى');
    } catch {
      notify('ئىناۋەتسىز JSON ھۆججىتى — يۈكلەش رەت قىلىندى', 'error');
    }
  };

  const handleThemeChange = (mode: ThemeMode) => {
    setState((prev) => ({ ...prev, theme: mode }));
    notify('كۆرۈنۈش ھالىتى يېڭىلاندى');
  };

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'studio', label: 'سىلايدلار' },
    { id: 'extension', label: 'كېڭەيتىلمە MV3' },
    { id: 'prd', label: 'PRD' },
    { id: 'spec', label: 'SPEC' },
    { id: 'style', label: 'ئۇسلۇب' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF4] dark:bg-[#09150F] text-[#17221A] dark:text-[#F5F2E9]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-16 px-6 border-b border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FCFAF4]/90 dark:bg-[#09150F]/90 backdrop-blur-md flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => setActiveView('studio')}
          className="text-lg font-bold tracking-tight text-[#17221A] dark:text-[#F5F2E9] whitespace-nowrap shrink-0 cursor-pointer"
        >
          ئۇيغۇر سىلايد مەركىزى
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="ئاساسىي يول باشلاش">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`text-sm font-semibold pb-1 border-b-2 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#17221A] dark:text-[#F5F2E9] border-[#F07820]'
                    : 'text-[#4C5D52] dark:text-[#B6C2B9] border-transparent hover:text-[#17221A] dark:hover:text-[#F5F2E9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleAddSlide}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#F07820] hover:bg-[#D66311] text-white text-sm font-semibold shadow-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>يېڭى سىلايد</span>
          </button>
        </div>
      </header>

      {/* Secondary Workspace Control Bar */}
      <div className="px-6 py-2.5 border-b border-[#10251B]/10 dark:border-[#F5F0E5]/10 bg-[#F5F0E5]/70 dark:bg-[#10251B]/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto md:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`px-3 py-1 rounded-[8px] text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] shadow-sm'
                  : 'text-[#4C5D52] dark:text-[#B6C2B9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Left/Start: Export & Presentation actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            disabled={busyTask === 'import'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold border border-[#54734E]/40 bg-[#54734E]/12 dark:bg-[#54734E]/25 text-[#17221A] dark:text-[#F5F2E9] hover:border-[#54734E] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {busyTask === 'import' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileUp className="w-3.5 h-3.5 text-[#54734E] dark:text-[#B6C2B9]" />
            )}
            <span>ھۆججەتتىن ياساش (PDF/DOC/MD)</span>
          </button>
          <input
            ref={docInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.md,.markdown,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleDocumentUpload(f);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={handleExportPptx}
            disabled={state.slides.length === 0 || busyTask === 'pptx'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] hover:border-[#F07820] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            {busyTask === 'pptx' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#F07820]" />
            )}
            <span>PPTX ساقلاش</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={state.slides.length === 0 || busyTask === 'pdf'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] hover:border-[#F07820] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            {busyTask === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-[#D94C45]" />
            )}
            <span>PDF ساقلاش</span>
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            disabled={state.slides.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] hover:border-[#54734E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ھەرىكەتچان HTML</span>
          </button>

          <button
            type="button"
            onClick={handleOpenStandaloneHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] hover:border-[#54734E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>لايىھەلەش بېتى HTML</span>
          </button>
        </div>

        {/* Right/End: Present + Privacy + Theme */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (state.slides.length > 0) {
                setPresentingIndex(Math.max(0, activeSlideIndex));
              }
            }}
            disabled={state.slides.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold bg-[#10251B] dark:bg-[#F5F0E5] text-[#F5F2E9] dark:text-[#10251B] hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>تونۇشتۇرۇش</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('privacy')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'privacy'
                ? 'bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] border-[#F07820]'
                : 'bg-transparent text-[#4C5D52] dark:text-[#B6C2B9] border-[#10251B]/12 dark:border-[#F5F0E5]/14 hover:text-[#17221A] dark:hover:text-[#F5F2E9]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>ساقلاش</span>
          </button>

          <div
            className="flex items-center gap-0.5 p-0.5 rounded-[10px] bg-[#FFFFFF] dark:bg-[#09150F] border border-[#10251B]/12 dark:border-[#F5F0E5]/14"
            role="group"
            aria-label="كۆرۈنۈش ھالىتى"
          >
            {(
              [
                { mode: 'light', label: 'يورۇق', Icon: Sun },
                { mode: 'dark', label: 'قاراڭغۇ', Icon: Moon },
                { mode: 'system', label: 'سىستېما', Icon: Monitor },
              ] as const
            ).map(({ mode, label, Icon }) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleThemeChange(mode)}
                aria-pressed={state.theme === mode}
                title={label}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.theme === mode
                    ? 'bg-[#F5F0E5] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9]'
                    : 'text-[#4C5D52] dark:text-[#B6C2B9] hover:text-[#17221A] dark:hover:text-[#F5F2E9]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0">
        {activeView === 'studio' && (
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[290px_1fr] min-h-[calc(100vh-116px)]">
            {/* Slide Deck Sidebar */}
            <aside className="border-b lg:border-b-0 lg:border-e border-[#10251B]/12 dark:border-[#F5F0E5]/14 p-5 flex flex-col gap-4 bg-[#F5F0E5]/40 dark:bg-[#10251B]/40">
              <div className="relative">
                <Search className="w-4 h-4 text-[#4C5D52] dark:text-[#B6C2B9] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="سىلايد ئىزدەش..."
                  aria-label="سىلايد ئىزدەش"
                  className="w-full ps-10 pe-3.5 py-2 rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#09150F] text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-[#4C5D52] dark:text-[#B6C2B9]">
                <span>سىلايد تىزىملىكى</span>
                <span className="ltr-inline">
                  {filteredSlides.length} / {state.slides.length}
                </span>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[340px] lg:max-h-[calc(100vh-250px)] pe-1">
                {filteredSlides.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#4C5D52] dark:text-[#B6C2B9] space-y-3">
                    <div>
                      {state.slides.length === 0
                        ? 'ھازىرچە سىلايد يوق.'
                        : 'ئىزدەش شەرتىگە ماس سىلايد تېپىلمىدى.'}
                    </div>
                    {state.slides.length === 0 && (
                      <button
                        type="button"
                        onClick={handleAddSlide}
                        className="px-4 py-2 rounded-[10px] bg-[#F07820] text-white text-xs font-semibold cursor-pointer"
                      >
                        تۇنجى سىلايدنى قوشۇش
                      </button>
                    )}
                  </div>
                ) : (
                  filteredSlides.map((slide) => {
                    const realIdx = state.slides.findIndex((s) => s.id === slide.id);
                    const isActive = slide.id === state.activeSlideId;
                    const thumbBg: Record<SlideSurface, string> = {
                      forest: '#10251B',
                      cream: '#F5F0E5',
                      sage: '#54734E',
                      dark: '#09150F',
                    };
                    const thumbFg: Record<SlideSurface, string> = {
                      forest: '#F5F2E9',
                      cream: '#17221A',
                      sage: '#FCFAF4',
                      dark: '#F5F2E9',
                    };
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setState((prev) => ({ ...prev, activeSlideId: slide.id }))}
                        className={`w-full text-right p-3 rounded-[14px] border transition-all duration-200 cursor-pointer flex items-center gap-3 ${
                          isActive
                            ? 'border-[#F07820] bg-[#FFFFFF] dark:bg-[#153023] shadow-sm'
                            : 'border-[#10251B]/10 dark:border-[#F5F0E5]/12 bg-[#FFFFFF]/70 dark:bg-[#10251B]/70 hover:border-[#54734E]'
                        }`}
                      >
                        <div
                          aria-hidden="true"
                          className="relative w-16 h-10 rounded-[8px] border border-[#10251B]/15 dark:border-[#F5F0E5]/15 shrink-0 p-1.5 flex flex-col justify-between overflow-hidden"
                          style={{
                            backgroundColor: thumbBg[slide.surface],
                            color: thumbFg[slide.surface],
                          }}
                        >
                          {slide.imageDataUrl ? (
                            <img
                              src={slide.imageDataUrl}
                              alt=""
                              className="absolute inset-0 w-full h-full object-cover opacity-55"
                            />
                          ) : null}
                          <div className="relative z-10 w-4 h-[2px] rounded-full bg-[#F07820]" />
                          <div className="relative z-10 space-y-1">
                            <div className="h-[3px] w-10 rounded-full bg-current opacity-85" />
                            <div className="h-[2px] w-7 rounded-full bg-current opacity-50" />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#4C5D52] dark:text-[#B6C2B9]">
                            <span className="ltr-inline font-semibold">
                              #{String(realIdx + 1).padStart(2, '0')}
                            </span>
                            <span className="truncate">{LAYOUT_LABELS[slide.layout]}</span>
                          </div>
                          <div className="text-sm font-bold text-[#17221A] dark:text-[#F5F2E9] truncate">
                            {slide.title || 'ماۋزۇسىز سىلايد'}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Live Stage + Structured Inspector */}
            <section className="p-6 lg:p-8 space-y-6 overflow-y-auto">
              {/* Slide Action Strip + Quick Surface Swatches + Replay Animation */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="text-sm text-[#4C5D52] dark:text-[#B6C2B9]">
                    {activeSlide ? (
                      <>
                        <span>سىلايد </span>
                        <span className="ltr-inline font-semibold text-[#17221A] dark:text-[#F5F2E9]">
                          {activeSlideIndex + 1} / {state.slides.length}
                        </span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span>{LAYOUT_LABELS[activeSlide.layout]}</span>
                      </>
                    ) : (
                      <span>تەھرىرلەش ئۈچۈن سىلايد تاللاڭ</span>
                    )}
                  </div>

                  {activeSlide && (
                    <div
                      className="flex items-center gap-1.5"
                      role="group"
                      aria-label="سىلايد رەڭگى تېز تاللاش"
                    >
                      {(
                        [
                          { id: 'forest', hex: '#10251B', label: 'ئورمان يېشىلى' },
                          { id: 'cream', hex: '#F5F0E5', label: 'قايماق رەڭ' },
                          { id: 'sage', hex: '#54734E', label: 'تەبىئىي يېشىل' },
                          { id: 'dark', hex: '#09150F', label: 'چوڭقۇر يېشىل' },
                        ] as const
                      ).map((swatch) => (
                        <button
                          key={swatch.id}
                          type="button"
                          title={swatch.label}
                          aria-label={swatch.label}
                          aria-pressed={activeSlide.surface === swatch.id}
                          onClick={() => updateActiveSlide({ surface: swatch.id })}
                          className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                            activeSlide.surface === swatch.id
                              ? 'border-[#F07820] scale-110'
                              : 'border-[#10251B]/25 dark:border-[#F5F0E5]/25 hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setReplayKey((k) => k + 1)}
                    disabled={!activeSlide}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#10251B] hover:border-[#F07820] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>ھەرىكەتنى قويۇش</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(-1)}
                    disabled={!activeSlide || activeSlideIndex <= 0}
                    title="ئۈستىگە يۆتكەش"
                    aria-label="ئۈستىگە يۆتكەش"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#10251B] hover:border-[#54734E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(1)}
                    disabled={!activeSlide || activeSlideIndex >= state.slides.length - 1}
                    title="ئاستىغا يۆتكەش"
                    aria-label="ئاستىغا يۆتكەش"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#10251B] hover:border-[#54734E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicateSlide}
                    disabled={!activeSlide}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#10251B] hover:border-[#54734E] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CopyPlus className="w-3.5 h-3.5" />
                    <span>كۆپەيتىش</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSlide}
                    disabled={!activeSlide}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#D94C45]/30 bg-[#D94C45]/10 text-[#D94C45] hover:bg-[#D94C45] hover:text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ئۆچۈرۈش</span>
                  </button>
                </div>
              </div>

              {/* Dominant Focal Anchor: 16:9 Live Animated Slide Canvas */}
              <SlideCanvas
                slide={activeSlide}
                slideIndex={Math.max(0, activeSlideIndex)}
                totalSlides={state.slides.length}
                replayKey={replayKey}
              />

              {/* Clean Single-Elevation Slide Editor Form */}
              {activeSlide && (
                <div className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-title"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        سىلايد ماۋزۇسى
                      </label>
                      <input
                        id="web-slide-title"
                        type="text"
                        maxLength={140}
                        value={activeSlide.title}
                        onChange={(e) => updateActiveSlide({ title: e.target.value })}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-subtitle"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        قوشۇمچە ماۋزۇ
                      </label>
                      <input
                        id="web-slide-subtitle"
                        type="text"
                        maxLength={160}
                        value={activeSlide.subtitle}
                        onChange={(e) => updateActiveSlide({ subtitle: e.target.value })}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-layout"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        قېلىپ قۇرۇلمىسى
                      </label>
                      <select
                        id="web-slide-layout"
                        value={activeSlide.layout}
                        onChange={(e) => {
                          const val = e.target.value as SlideLayout;
                          if (VALID_LAYOUTS.includes(val)) updateActiveSlide({ layout: val });
                        }}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      >
                        {VALID_LAYOUTS.map((layout) => (
                          <option key={layout} value={layout}>
                            {LAYOUT_LABELS[layout]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-surface"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        سىلايد يۈز رەڭگى
                      </label>
                      <select
                        id="web-slide-surface"
                        value={activeSlide.surface}
                        onChange={(e) => {
                          const val = e.target.value as SlideSurface;
                          if (VALID_SURFACES.includes(val)) updateActiveSlide({ surface: val });
                        }}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      >
                        {VALID_SURFACES.map((surface) => (
                          <option key={surface} value={surface}>
                            {SURFACE_LABELS[surface]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-animation"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        ھەرىكەت ئۇسلۇبى (Animation)
                      </label>
                      <select
                        id="web-slide-animation"
                        value={activeSlide.animation}
                        onChange={(e) => {
                          const val = e.target.value as SlideAnimation;
                          if (VALID_ANIMATIONS.includes(val)) {
                            updateActiveSlide({ animation: val });
                            setReplayKey((k) => k + 1);
                          }
                        }}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      >
                        {VALID_ANIMATIONS.map((anim) => (
                          <option key={anim} value={anim}>
                            {ANIMATION_LABELS[anim]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-img-placement"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        رەسىم ئورنى
                      </label>
                      <select
                        id="web-slide-img-placement"
                        value={activeSlide.imagePlacement || 'side'}
                        onChange={(e) => {
                          const val = e.target.value as SlideImagePlacement;
                          if (VALID_IMAGE_PLACEMENTS.includes(val)) {
                            updateActiveSlide({ imagePlacement: val });
                          }
                        }}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      >
                        {VALID_IMAGE_PLACEMENTS.map((p) => (
                          <option key={p} value={p}>
                            {IMAGE_PLACEMENT_LABELS[p]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Image Insertion Strip */}
                  <div className="pt-4 border-t border-[#10251B]/10 dark:border-[#F5F0E5]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={busyTask === 'image'}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#F5F0E5] dark:bg-[#153023] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 hover:border-[#F07820] text-xs font-semibold text-[#17221A] dark:text-[#F5F2E9] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {busyTask === 'image' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ImagePlus className="w-4 h-4 text-[#F07820]" />
                        )}
                        <span>
                          {activeSlide.imageDataUrl ? 'رەسىمنى ئالماشتۇرۇش' : 'رەسىم قىستۇرۇش'}
                        </span>
                      </button>
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageUpload(f);
                          e.target.value = '';
                        }}
                      />

                      {activeSlide.imageDataUrl && (
                        <>
                          <img
                            src={activeSlide.imageDataUrl}
                            alt={activeSlide.imageCaption || 'قىستۇرۇلغان رەسىم'}
                            className="w-12 h-9 rounded-[8px] object-cover border border-[#10251B]/15 dark:border-[#F5F0E5]/15"
                          />
                          <input
                            type="text"
                            maxLength={140}
                            value={activeSlide.imageCaption || ''}
                            onChange={(e) => updateActiveSlide({ imageCaption: e.target.value })}
                            placeholder="رەسىم ئىزاھاتى..."
                            aria-label="رەسىم ئىزاھاتى"
                            className="w-52 rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3 py-1.5 text-xs text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveSlide({ imageDataUrl: undefined, imageCaption: undefined })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] bg-[#D94C45]/10 text-[#D94C45] hover:bg-[#D94C45] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>رەسىمنى ئۆچۈرۈش</span>
                          </button>
                        </>
                      )}
                    </div>

                    <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9]">
                      PNG، JPG، WebP، SVG · PPTX/PDF/HTML غا بىللە ساقلىنىدۇ
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="web-slide-body"
                      className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                    >
                      ئاساسىي مەزمۇن (ئىككى تەرەپكە تەڭلەش ۋە 1.75em ئابزاس قوللايدۇ)
                    </label>
                    <textarea
                      id="web-slide-body"
                      rows={3}
                      maxLength={1500}
                      value={activeSlide.body}
                      onChange={(e) => updateActiveSlide({ body: e.target.value })}
                      className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm leading-relaxed text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-bullets"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        مۇھىم نۇقتىلار (ھەر قۇردا بىر نۇقتا)
                      </label>
                      <textarea
                        id="web-slide-bullets"
                        rows={3}
                        maxLength={800}
                        value={activeSlide.bullets.join('\n')}
                        onChange={(e) =>
                          updateActiveSlide({
                            bullets: e.target.value
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean)
                              .slice(0, 12),
                          })
                        }
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm leading-relaxed text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="web-slide-notes"
                        className="block text-xs font-semibold text-[#4C5D52] dark:text-[#B6C2B9]"
                      >
                        نۇتۇق ئىزاھاتى (پەقەت سۆزلىگۈچى ئۈچۈن)
                      </label>
                      <textarea
                        id="web-slide-notes"
                        rows={3}
                        maxLength={800}
                        value={activeSlide.speakerNotes}
                        onChange={(e) => updateActiveSlide({ speakerNotes: e.target.value })}
                        className="w-full rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FCFAF4] dark:bg-[#09150F] px-3.5 py-2.5 text-sm leading-relaxed text-[#17221A] dark:text-[#F5F2E9] focus:outline-none focus:ring-2 focus:ring-[#F07820]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {activeView === 'extension' && (
          <ExtensionView onNotify={notify} onOpenStandaloneHtml={handleOpenStandaloneHtml} />
        )}

        {activeView === 'prd' && (
          <PrdView
            state={state}
            onToggleCheck={(id) =>
              setState((prev) => ({
                ...prev,
                checklist: { ...prev.checklist, [id]: !prev.checklist[id] },
              }))
            }
            onSaveNotes={(notes) => {
              setState((prev) => ({ ...prev, projectNotes: notes.slice(0, 2000) }));
              notify('تۈر ئىزاھاتى يەرلىكتە ساقلاندى');
            }}
          />
        )}

        {activeView === 'spec' && <SpecView />}

        {activeView === 'style' && <StyleView onNotify={notify} />}

        {activeView === 'privacy' && (
          <PrivacyView
            state={state}
            onExportJson={handleExportJson}
            onImportJsonFile={handleImportJson}
            onRequestReset={() =>
              setConfirmDialog({
                title: 'ئۈلگە سىلايدلارنى ئەسلىگە كەلتۈرۈش',
                message:
                  'نۆۋەتتىكى سىلايدلار ئورنىغا سۈكۈتتىكى ئۈلگە سىلايدلار قايتا يۈكلىنىدۇ. داۋاملاشتۇرامسىز؟',
                onConfirm: () => {
                  setState(createDefaultState());
                  notify('ئۈلگە سىلايدلار ئەسلىگە كەلتۈرۈلدى');
                },
              })
            }
            onRequestClear={() =>
              setConfirmDialog({
                title: 'بارلىق يەرلىك سانلىق مەلۇماتنى تازىلاش',
                message:
                  'ئۈسكۈنىدە ساقلانغان بارلىق سىلايد ۋە ئىزاھاتلار پۈتۈنلەي ئۆچۈرۈلىدۇ. داۋاملاشتۇرامسىز؟',
                onConfirm: () => {
                  window.localStorage.removeItem(STORAGE_KEY);
                  setState({
                    ...createDefaultState(),
                    slides: [],
                    activeSlideId: null,
                    projectNotes: '',
                  });
                  notify('بارلىق يەرلىك سانلىق مەلۇماتلار تازىلاندى');
                },
              })
            }
          />
        )}
      </main>

      {/* Off-screen high-DPI 1280x720 PDF Export Renderer */}
      {isPreparingPdf && (
        <div
          ref={pdfMountRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: '-10000px',
            width: '1280px',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          {state.slides.map((slide, idx) => (
            <div key={slide.id} data-pdf-slide style={{ width: '1280px', height: '720px' }}>
              <SlideCanvas
                slide={slide}
                slideIndex={idx}
                totalSlides={state.slides.length}
                staticMode
              />
            </div>
          ))}
        </div>
      )}

      {/* Document Import Confirmation Modal */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 bg-[#09150F]/65 backdrop-blur-sm flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-modal-title"
        >
          <div className="w-full max-w-lg rounded-[20px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#10251B] p-6 shadow-2xl space-y-4">
            <div className="space-y-1">
              <div className="text-xs text-[#54734E] dark:text-[#B6C2B9] font-semibold">
                {pendingImport.formatLabel} · {pendingImport.fileName}
              </div>
              <h2
                id="import-modal-title"
                className="text-lg font-bold text-[#17221A] dark:text-[#F5F2E9]"
              >
                {pendingImport.slides.length} سىلايد ئاپتوماتىك تەييارلاندى
              </h2>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-[12px] border border-[#10251B]/10 dark:border-[#F5F0E5]/12 bg-[#FCFAF4] dark:bg-[#09150F] p-3 space-y-2">
              {pendingImport.slides.map((s, i) => (
                <div
                  key={s.id}
                  className="text-xs flex items-center justify-between gap-2 text-[#17221A] dark:text-[#F5F2E9]"
                >
                  <span className="truncate font-semibold">
                    {i + 1}. {s.title}
                  </span>
                  <span className="text-[#4C5D52] dark:text-[#B6C2B9] shrink-0">
                    {LAYOUT_LABELS[s.layout]}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-4 py-2 rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#F5F0E5] dark:bg-[#153023] text-xs font-semibold cursor-pointer"
              >
                بىكار قىلىش
              </button>
              <button
                type="button"
                onClick={() => applyPendingImport('append')}
                className="px-4 py-2 rounded-[10px] border border-[#54734E] bg-[#54734E]/15 text-[#17221A] dark:text-[#F5F2E9] text-xs font-semibold cursor-pointer"
              >
                نۆۋەتتىكى سىلايدلارغا قوشۇش
              </button>
              <button
                type="button"
                onClick={() => applyPendingImport('replace')}
                className="px-4 py-2 rounded-[10px] bg-[#F07820] hover:bg-[#D66311] text-white text-xs font-semibold cursor-pointer"
              >
                يېڭى توپلام قىلىپ ئالماشتۇرۇش
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Animated Presentation Mode Overlay */}
      {presentingIndex !== null && state.slides[presentingIndex] && (
        <div
          className="fixed inset-0 z-50 bg-[#09150F]/95 backdrop-blur-md flex flex-col items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label="تونۇشتۇرۇش ھالىتى"
        >
          <div className="w-full max-w-5xl space-y-5">
            <div className="flex items-center justify-between text-[#F5F2E9]">
              <div className="text-sm ltr-inline">
                {presentingIndex + 1} / {state.slides.length}
              </div>
              <button
                type="button"
                onClick={() => setPresentingIndex(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] border border-[#F5F0E5]/20 bg-[#10251B] text-xs font-semibold hover:bg-[#153023] cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>تاقاش (Esc)</span>
              </button>
            </div>

            <SlideCanvas
              slide={state.slides[presentingIndex]}
              slideIndex={presentingIndex}
              totalSlides={state.slides.length}
            />

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setPresentingIndex(Math.max(0, presentingIndex - 1))}
                disabled={presentingIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[12px] bg-[#10251B] text-[#F5F2E9] border border-[#F5F0E5]/20 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
                <span>ئالدىنقى سىلايد</span>
              </button>

              {state.slides[presentingIndex].speakerNotes && (
                <div className="hidden md:block text-xs text-[#B6C2B9] max-w-xl truncate">
                  ئىزاھات: {state.slides[presentingIndex].speakerNotes}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  setPresentingIndex(Math.min(state.slides.length - 1, presentingIndex + 1))
                }
                disabled={presentingIndex === state.slides.length - 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[12px] bg-[#F07820] hover:bg-[#D66311] text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>كېيىنكى سىلايد</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Standalone Slide Studio HTML Live Preview & Download Modal */}
      {standaloneHtmlPreview && (
        <div
          className="fixed inset-0 z-50 bg-[#09150F]/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="standalone-html-title"
        >
          <div className="w-full max-w-6xl h-[90vh] rounded-[20px] border border-[#F5F0E5]/18 bg-[#10251B] text-[#F5F2E9] shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#F5F0E5]/14 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h2 id="standalone-html-title" className="text-base font-bold text-[#F5F2E9]">
                  مۇستەقىل لايىھەلەش بېتى (HTML)
                </h2>
                <p className="text-xs text-[#B6C2B9] m-0">
                  تۆۋەندە بىۋاسىتە ئىشلىتىپ سىناڭ ياكى يەرلىك كومپيۇتېرغا چۈشۈرۈپ تورسىز ئېچىڭ
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerDownload(
                      'uyghur-slide-studio-standalone.html',
                      standaloneHtmlPreview,
                      'text/html;charset=utf-8'
                    );
                    notify('مۇستەقىل لايىھەلەش بېتى (uyghur-slide-studio-standalone.html) چۈشۈرۈلدى');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#F07820] hover:bg-[#D66311] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>HTML چۈشۈرۈش</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyStandaloneHtml}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#F5F0E5]/20 bg-[#153023] hover:border-[#54734E] text-[#F5F2E9] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>HTML كودىنى كۆچۈرۈش</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStandaloneHtmlPreview(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[#F5F0E5]/20 bg-transparent hover:bg-[#153023] text-[#F5F2E9] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>تاقاش (Esc)</span>
                </button>
              </div>
            </div>
            <div className="flex-1 p-3 bg-[#09150F]">
              <iframe
                title="مۇستەقىل لايىھەلەش بېتى HTML"
                srcDoc={standaloneHtmlPreview}
                className="w-full h-full border-0 rounded-[14px] bg-[#FCFAF4]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Safe Confirmation Modal */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-50 bg-[#09150F]/60 backdrop-blur-sm flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="web-confirm-title"
        >
          <div className="w-full max-w-md rounded-[20px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#10251B] p-6 shadow-2xl space-y-4">
            <h2
              id="web-confirm-title"
              className="text-lg font-bold text-[#17221A] dark:text-[#F5F2E9]"
            >
              {confirmDialog.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#4C5D52] dark:text-[#B6C2B9] m-0">
              {confirmDialog.message}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-[10px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#F5F0E5] dark:bg-[#153023] text-sm font-semibold cursor-pointer"
              >
                بىكار قىلىش
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  fn();
                }}
                className="px-4 py-2 rounded-[10px] bg-[#D94C45] hover:bg-[#b93b35] text-white text-sm font-semibold cursor-pointer"
              >
                جەزملەشتۈرۈش
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 start-6 z-50 px-4 py-2.5 rounded-[12px] text-sm font-semibold shadow-lg transition-all duration-200 ${
            toast.type === 'error' ? 'bg-[#D94C45] text-white' : 'bg-[#39845B] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
