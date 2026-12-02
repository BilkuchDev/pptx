import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { SlideAnimation, SlideItem, SlideLayout, SlideSurface } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface ParsedSection {
  heading: string;
  subtitle: string;
  paragraphs: string[];
  bullets: string[];
  isQuote?: boolean;
}

const SURFACE_CYCLE: SlideSurface[] = ['forest', 'cream', 'sage', 'dark'];
const ANIMATION_CYCLE: SlideAnimation[] = ['editorial-reveal', 'slide-rtl', 'scale-zoom', 'fade'];

function cleanLine(line: string): string {
  return line
    .replace(/\u0000/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripMarkdownSyntax(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .trim();
}

function parseStructuredLinesToSections(rawText: string, fallbackTitle: string): ParsedSection[] {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  const sections: ParsedSection[] = [];

  let current: ParsedSection = {
    heading: fallbackTitle,
    subtitle: '',
    paragraphs: [],
    bullets: [],
  };

  const pushCurrentIfNotEmpty = () => {
    if (
      current.paragraphs.length > 0 ||
      current.bullets.length > 0 ||
      (sections.length === 0 && current.heading)
    ) {
      sections.push(current);
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Horizontal rule -> start new slide section
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      pushCurrentIfNotEmpty();
      current = { heading: '', subtitle: '', paragraphs: [], bullets: [] };
      continue;
    }

    // Markdown heading (#, ##, ###)
    const mdHeading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (mdHeading) {
      const level = mdHeading[1].length;
      const titleText = stripMarkdownSyntax(mdHeading[2]);
      if (level <= 2) {
        if (current.paragraphs.length > 0 || current.bullets.length > 0 || sections.length > 0) {
          pushCurrentIfNotEmpty();
          current = { heading: titleText, subtitle: '', paragraphs: [], bullets: [] };
        } else {
          current.heading = titleText;
        }
      } else if (!current.subtitle && current.paragraphs.length === 0) {
        current.subtitle = titleText;
      } else {
        pushCurrentIfNotEmpty();
        current = { heading: titleText, subtitle: '', paragraphs: [], bullets: [] };
      }
      continue;
    }

    // Numbered chapter heading (e.g. "1. Title" or "1-باب:" short line)
    const chapterHeading = trimmed.match(/^(\d{1,2}[.\-)]\s+.+)$/);
    if (chapterHeading && trimmed.length <= 72 && !trimmed.endsWith('.') && !trimmed.endsWith('۔')) {
      if (current.paragraphs.length > 0 || current.bullets.length > 0) {
        pushCurrentIfNotEmpty();
        current = {
          heading: stripMarkdownSyntax(chapterHeading[1]),
          subtitle: '',
          paragraphs: [],
          bullets: [],
        };
        continue;
      }
    }

    // Bullet item (-, *, •, ▪, –)
    const bulletMatch = trimmed.match(/^([-*•▪–]|\d+\))\s+(.+)$/);
    if (bulletMatch) {
      const bulletText = stripMarkdownSyntax(bulletMatch[2]);
      if (bulletText) {
        current.bullets.push(bulletText);
      }
      continue;
    }

    // Blockquote
    const quoteMatch = trimmed.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      const quoteText = stripMarkdownSyntax(quoteMatch[1]);
      if (quoteText) {
        current.paragraphs.push(quoteText);
        current.isQuote = true;
      }
      continue;
    }

    // Regular paragraph text
    const cleaned = stripMarkdownSyntax(cleanLine(trimmed));
    if (!cleaned) continue;

    // If current section has no heading yet and this line is concise, treat it as heading
    if (!current.heading && cleaned.length <= 85) {
      current.heading = cleaned;
    } else {
      current.paragraphs.push(cleaned);
    }

    // Auto-split overly long sections so each slide remains crisp and legible
    const bodyChars = current.paragraphs.join(' ').length;
    if (bodyChars > 520 || current.bullets.length >= 6) {
      const prevHeading = current.heading || fallbackTitle;
      pushCurrentIfNotEmpty();
      current = {
        heading: `${prevHeading} (داۋامى)`,
        subtitle: '',
        paragraphs: [],
        bullets: [],
      };
    }
  }

  pushCurrentIfNotEmpty();
  return sections.filter(
    (s) => s.heading.trim() || s.paragraphs.length > 0 || s.bullets.length > 0
  );
}

function sectionsToSlides(sections: ParsedSection[], docName: string): SlideItem[] {
  const now = new Date().toISOString();
  const baseTitle = docName.replace(/\.[^.]+$/, '') || 'يېڭى ھۆججەت';

  if (sections.length === 0) {
    return [
      {
        id: `slide-${Date.now()}-0`,
        title: baseTitle,
        subtitle: 'ھۆججەتتىن ئاپتوماتىك ھاسىل قىلىنغان سىلايد',
        layout: 'hero',
        surface: 'forest',
        animation: 'editorial-reveal',
        body: 'ھۆججەت ئىچىدىن ئوقۇشقا بولىدىغان تېكىست تېپىلمىدى ياكى ھۆججەت بوش.',
        bullets: [],
        speakerNotes: '',
        updatedAt: now,
      },
    ];
  }

  return sections.slice(0, 40).map((sec, idx) => {
    const bodyText = sec.paragraphs.join(' ').slice(0, 1100);
    const bullets = sec.bullets.slice(0, 6);

    let layout: SlideLayout = 'editorial';
    if (idx === 0) {
      layout = 'hero';
    } else if (sec.isQuote && bullets.length === 0) {
      layout = 'quote';
    } else if (bodyText && bullets.length >= 2) {
      layout = 'split';
    } else if (!bodyText && bullets.length > 0) {
      layout = 'bullets';
    } else if (idx % 3 === 0 && bullets.length > 0) {
      layout = 'split';
    }

    const surface: SlideSurface =
      idx === 0 ? 'forest' : SURFACE_CYCLE[idx % SURFACE_CYCLE.length];
    const animation: SlideAnimation = ANIMATION_CYCLE[idx % ANIMATION_CYCLE.length];

    return {
      id: `slide-${Date.now()}-${idx}`,
      title: (sec.heading || `${baseTitle} — ${idx + 1}`).slice(0, 120),
      subtitle: (
        sec.subtitle ||
        (idx === 0 ? `${docName} ھۆججىتىدىن ئاپتوماتىك تۈزۈلدى` : '')
      ).slice(0, 140),
      layout,
      surface,
      animation,
      body: bodyText,
      bullets,
      speakerNotes: `${docName} ھۆججىتىنىڭ ${idx + 1}-بۆلىكىدىن يەرلىكتە ھاسىل قىلىندى.`,
      updatedAt: now,
    };
  });
}

async function extractPdfText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pageChunks: string[] = [];

  for (let p = 1; p <= Math.min(pdf.numPages, 40); p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    let lastY: number | null = null;
    const lines: string[] = [];
    let currentLine = '';

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = str;
      } else {
        currentLine += (currentLine && str && !currentLine.endsWith(' ') ? ' ' : '') + str;
      }
      lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    if (lines.length > 0) {
      pageChunks.push(`## بەت ${p}\n${lines.join('\n')}`);
    }
  }

  return pageChunks.join('\n\n---\n\n');
}

async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  try {
    const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
    if (htmlResult.value && htmlResult.value.trim()) {
      const doc = new DOMParser().parseFromString(htmlResult.value, 'text/html');
      const lines: string[] = [];
      doc.body.querySelectorAll('h1,h2,h3,h4,p,li,blockquote').forEach((el) => {
        const text = (el.textContent || '').trim();
        if (!text) return;
        const tag = el.tagName.toLowerCase();
        if (tag === 'h1') lines.push(`# ${text}`);
        else if (tag === 'h2') lines.push(`## ${text}`);
        else if (tag === 'h3' || tag === 'h4') lines.push(`### ${text}`);
        else if (tag === 'li') lines.push(`- ${text}`);
        else if (tag === 'blockquote') lines.push(`> ${text}`);
        else lines.push(text);
      });
      if (lines.length > 0) return lines.join('\n');
    }
  } catch {
    // Fall back to raw text extraction
  }

  const rawResult = await mammoth.extractRawText({ arrayBuffer });
  return rawResult.value || '';
}

async function extractLegacyDocText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Check if the .doc file is actually RTF or HTML or plain text
  const utf8Text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  if (utf8Text.trimStart().startsWith('<html') || utf8Text.includes('<body')) {
    const doc = new DOMParser().parseFromString(utf8Text, 'text/html');
    return (doc.body.textContent || '').trim();
  }

  // Extract readable Unicode / Uyghur / Latin runs from binary .doc streams
  const utf16Text = new TextDecoder('utf-16le', { fatal: false }).decode(bytes);
  const extractRuns = (source: string) =>
    (source.match(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFFa-zA-Z0-9\s.,،؛؟!()\-«»:]{16,}/g) || [])
      .map((s) => cleanLine(s))
      .filter((s) => s.length >= 16 && !/^[\s\d.,\-]+$/.test(s));

  const runs16 = extractRuns(utf16Text);
  const runs8 = extractRuns(utf8Text);
  const chosen = runs16.length >= runs8.length ? runs16 : runs8;
  return Array.from(new Set(chosen)).slice(0, 80).join('\n');
}

export async function importDocumentToSlides(file: File): Promise<{
  slides: SlideItem[];
  formatLabel: string;
}> {
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('ھۆججەت چوڭلۇقى 15MB چەكلىمىسىدىن ئېشىپ كەتتى.');
  }

  const name = file.name || 'document';
  const ext = name.split('.').pop()?.toLowerCase() || '';
  let extractedText = '';
  let formatLabel = 'تېكىست';

  if (ext === 'pdf') {
    formatLabel = 'PDF';
    extractedText = await extractPdfText(file);
  } else if (ext === 'docx') {
    formatLabel = 'DOCX';
    extractedText = await extractDocxText(file);
  } else if (ext === 'doc') {
    formatLabel = 'DOC';
    try {
      extractedText = await extractDocxText(file);
    } catch {
      extractedText = await extractLegacyDocText(file);
    }
    if (!extractedText.trim()) {
      extractedText = await extractLegacyDocText(file);
    }
  } else if (ext === 'md' || ext === 'markdown') {
    formatLabel = 'Markdown';
    extractedText = await file.text();
  } else if (ext === 'txt' || ext === 'html' || ext === 'htm') {
    formatLabel = ext.toUpperCase();
    const raw = await file.text();
    if (ext === 'html' || ext === 'htm') {
      const doc = new DOMParser().parseFromString(raw, 'text/html');
      extractedText = (doc.body.textContent || '').trim();
    } else {
      extractedText = raw;
    }
  } else {
    throw new Error('قوللىمايدىغان ھۆججەت شەكلى. پەقەت PDF، DOCX، DOC، MD ۋە TXT قوللايدۇ.');
  }

  if (!extractedText.trim()) {
    throw new Error(
      'ھۆججەتتىن تېكىست ئوقۇش مۇمكىن بولمىدى (مەسىلەن رەسىم شەكلىدىكى سىكاننېرلانغان PDF ياكى شىفىرلانغان DOC).'
    );
  }

  const sections = parseStructuredLinesToSections(extractedText, name.replace(/\.[^.]+$/, ''));
  const slides = sectionsToSlides(sections, name);
  return { slides, formatLabel };
}

export async function optimizeUploadedImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('پەقەت رەسىم ھۆججەتلىرى (PNG, JPG, WebP, SVG) قىستۇرغىلى بولىدۇ.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('رەسىم چوڭلۇقى 8MB دىن ئېشىپ كەتمىسۇن.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('رەسىم ئوقۇشتا خاتالىق كۆرۈلدى.'));
    reader.readAsDataURL(file);
  });

  // Keep crisp small SVGs directly
  if (file.type === 'image/svg+xml' && rawDataUrl.length < 350_000) {
    return rawDataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      let width = img.naturalWidth || 800;
      let height = img.naturalHeight || 600;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const optimized = canvas.toDataURL(mime, 0.84);
      resolve(optimized.length < rawDataUrl.length ? optimized : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
