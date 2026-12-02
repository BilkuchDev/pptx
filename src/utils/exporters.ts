import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import PptxGenJS from 'pptxgenjs';
import { escapeHtml, LAYOUT_LABELS } from '../data/defaults';
import { SlideItem, SlideSurface } from '../types';

const PPTX_PALETTE: Record<
  SlideSurface,
  { bg: string; text: string; muted: string; panel: string }
> = {
  forest: { bg: '10251B', text: 'F5F2E9', muted: 'C8D2CB', panel: '173526' },
  cream: { bg: 'F5F0E5', text: '17221A', muted: '4C5D52', panel: 'EAE2D2' },
  sage: { bg: '54734E', text: 'FCFAF4', muted: 'E3EBE1', panel: '466241' },
  dark: { bg: '09150F', text: 'F5F2E9', muted: 'B6C2B9', panel: '13281E' },
};

export async function exportSlidesToPptx(slides: SlideItem[]): Promise<void> {
  if (slides.length === 0) {
    throw new Error('چىقىرىش ئۈچۈن ئاز دېگەندە بىر سىلايد كېرەك.');
  }

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.rtlMode = true;
  pptx.author = 'ئۇيغۇر سىلايد لايىھەلەش مەركىزى';
  pptx.title = slides[0]?.title || 'ئۇيغۇر سىلايد تونۇشتۇرۇشى';

  slides.forEach((slide, index) => {
    const s = pptx.addSlide();
    const palette = PPTX_PALETTE[slide.surface] || PPTX_PALETTE.forest;
    const hasImage = Boolean(slide.imageDataUrl);
    const placement = slide.imagePlacement || 'side';

    s.background = { color: palette.bg };

    // Full-bleed background image + measured dark scrim
    if (hasImage && slide.imageDataUrl && placement === 'background') {
      s.addImage({
        data: slide.imageDataUrl,
        x: 0,
        y: 0,
        w: 10,
        h: 5.625,
        sizing: { type: 'cover', w: 10, h: 5.625 },
      });
      s.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 10,
        h: 5.625,
        fill: { color: '09150F', transparency: 34 },
        line: { color: '09150F', transparency: 100 },
      });
    }

    const fgColor = hasImage && placement === 'background' ? 'F5F2E9' : palette.text;
    const mutedColor = hasImage && placement === 'background' ? 'D8E0DA' : palette.muted;

    // Top kicker metadata
    s.addText(`${LAYOUT_LABELS[slide.layout]}  ·  ${index + 1} / ${slides.length}`, {
      x: 0.6,
      y: 0.28,
      w: 8.8,
      h: 0.3,
      fontSize: 10,
      color: mutedColor,
      align: 'right',
      fontFace: 'UKIJ Tuz',
      rtlMode: true,
    });

    // Warm orange accent bar on top-right
    s.addShape(pptx.ShapeType.rect, {
      x: 8.65,
      y: 0.66,
      w: 0.75,
      h: 0.06,
      fill: { color: 'F07820' },
      line: { color: 'F07820', transparency: 100 },
    });

    // Determine content box coordinates based on image placement
    let textX = 0.6;
    let textW = 8.8;
    let contentTop = 0.85;

    if (hasImage && slide.imageDataUrl && placement === 'side') {
      // RTL: text on right (x: 4.3..9.4), image on left (x: 0.55..4.0)
      textX = 4.35;
      textW = 5.05;
      s.addImage({
        data: slide.imageDataUrl,
        x: 0.55,
        y: 0.95,
        w: 3.45,
        h: 3.7,
        sizing: { type: 'cover', w: 3.45, h: 3.7 },
      });
      if (slide.imageCaption) {
        s.addText(slide.imageCaption, {
          x: 0.55,
          y: 4.72,
          w: 3.45,
          h: 0.3,
          fontSize: 9.5,
          color: mutedColor,
          align: 'center',
          fontFace: 'UKIJ Tuz',
          rtlMode: true,
        });
      }
    } else if (hasImage && slide.imageDataUrl && placement === 'banner') {
      s.addImage({
        data: slide.imageDataUrl,
        x: 0.6,
        y: 0.82,
        w: 8.8,
        h: 1.55,
        sizing: { type: 'cover', w: 8.8, h: 1.55 },
      });
      contentTop = 2.52;
    }

    // Slide Title
    const titleSize = slide.layout === 'hero' ? 28 : 23;
    s.addText(slide.title || 'ماۋزۇسىز سىلايد', {
      x: textX,
      y: contentTop,
      w: textW,
      h: 0.85,
      fontSize: titleSize,
      bold: true,
      color: fgColor,
      align: 'right',
      fontFace: 'UKIJ Tuz',
      rtlMode: true,
      valign: 'top',
    });

    let cursorY = contentTop + 0.88;

    // Subtitle
    if (slide.subtitle) {
      s.addText(slide.subtitle, {
        x: textX,
        y: cursorY,
        w: textW,
        h: 0.45,
        fontSize: 13.5,
        color: mutedColor,
        align: 'right',
        fontFace: 'UKIJ Tuz',
        rtlMode: true,
        valign: 'top',
      });
      cursorY += 0.52;
    }

    // Body & Bullets
    if (slide.layout === 'quote') {
      s.addText(`«${slide.body || slide.title}»`, {
        x: textX,
        y: cursorY + 0.1,
        w: textW,
        h: 2.2,
        fontSize: 19,
        italic: true,
        color: fgColor,
        align: 'right',
        fontFace: 'UKIJ Tuz',
        rtlMode: true,
        valign: 'top',
      });
    } else if (slide.layout === 'split' && !(hasImage && placement === 'side')) {
      if (slide.body) {
        s.addShape(pptx.ShapeType.rect, {
          x: 5.15,
          y: cursorY,
          w: 4.25,
          h: 2.55,
          fill: { color: palette.panel, transparency: placement === 'background' ? 35 : 0 },
          line: { color: mutedColor, transparency: 78 },
        });
        s.addText(slide.body, {
          x: 5.3,
          y: cursorY + 0.15,
          w: 3.95,
          h: 2.25,
          fontSize: 13,
          color: fgColor,
          align: 'right',
          fontFace: 'UKIJ Tuz',
          rtlMode: true,
          valign: 'top',
        });
      }
      if (slide.bullets.length > 0) {
        s.addShape(pptx.ShapeType.rect, {
          x: 0.6,
          y: cursorY,
          w: 4.25,
          h: 2.55,
          fill: { color: palette.panel, transparency: placement === 'background' ? 35 : 0 },
          line: { color: mutedColor, transparency: 78 },
        });
        s.addText(
          slide.bullets.map((b, bi) => ({
            text: `${String(bi + 1).padStart(2, '0')}.  ${b}`,
            options: { breakLine: true, paraSpaceAfter: 8 },
          })),
          {
            x: 0.78,
            y: cursorY + 0.15,
            w: 3.9,
            h: 2.25,
            fontSize: 13,
            color: fgColor,
            align: 'right',
            fontFace: 'UKIJ Tuz',
            rtlMode: true,
            valign: 'top',
          }
        );
      }
    } else {
      if (slide.body && slide.layout !== 'bullets') {
        const bodyH = slide.bullets.length > 0 ? 1.35 : 2.3;
        s.addText(slide.body, {
          x: textX,
          y: cursorY,
          w: textW,
          h: bodyH,
          fontSize: 13.5,
          color: fgColor,
          align: 'right',
          fontFace: 'UKIJ Tuz',
          rtlMode: true,
          valign: 'top',
        });
        cursorY += bodyH + 0.12;
      }

      if (slide.bullets.length > 0) {
        s.addText(
          slide.bullets.map((b, bi) => ({
            text: `${String(bi + 1).padStart(2, '0')}.  ${b}`,
            options: { breakLine: true, paraSpaceAfter: 6 },
          })),
          {
            x: textX,
            y: cursorY,
            w: textW,
            h: Math.max(1.0, 5.0 - cursorY),
            fontSize: 13,
            color: fgColor,
            align: 'right',
            fontFace: 'UKIJ Tuz',
            rtlMode: true,
            valign: 'top',
          }
        );
      }
    }

    // Bottom footer rule
    s.addText('ئۇيغۇر سىلايد لايىھەلەش مەركىزى  ·  RTL', {
      x: 0.6,
      y: 5.15,
      w: 8.8,
      h: 0.3,
      fontSize: 9,
      color: mutedColor,
      align: 'right',
      fontFace: 'UKIJ Tuz',
      rtlMode: true,
    });

    if (slide.speakerNotes) {
      s.addNotes(slide.speakerNotes);
    }
  });

  await pptx.writeFile({ fileName: 'uyghur-slides-deck.pptx' });
}

export async function exportRenderedNodesToPdf(
  slideElements: HTMLElement[],
  filename = 'uyghur-slides-deck.pdf'
): Promise<void> {
  if (slideElements.length === 0) {
    throw new Error('چىقىرىش ئۈچۈن سىلايد تېپىلمىدى.');
  }

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [1280, 720],
    hotfixes: ['px_scaling'],
  });

  for (let i = 0; i < slideElements.length; i++) {
    const el = slideElements[i];
    const pngDataUrl = await toPng(el, {
      cacheBust: true,
      pixelRatio: 1.5,
      width: 1280,
      height: 720,
    });
    if (i > 0) {
      pdf.addPage([1280, 720], 'landscape');
    }
    pdf.addImage(pngDataUrl, 'PNG', 0, 0, 1280, 720, undefined, 'FAST');
  }

  pdf.save(filename);
}

export function buildAnimatedHtmlDeck(slides: SlideItem[]): string {
  const surfaceStyles: Record<SlideSurface, { bg: string; fg: string; panel: string }> = {
    forest: { bg: '#10251B', fg: '#F5F2E9', panel: 'rgba(245,240,229,0.07)' },
    cream: { bg: '#F5F0E5', fg: '#17221A', panel: 'rgba(16,37,27,0.05)' },
    sage: { bg: '#54734E', fg: '#FCFAF4', panel: 'rgba(252,250,244,0.09)' },
    dark: { bg: '#09150F', fg: '#F5F2E9', panel: 'rgba(245,240,229,0.06)' },
  };

  const slidesMarkup = slides
    .map((slide, i) => {
      const palette = surfaceStyles[slide.surface] || surfaceStyles.forest;
      const anim = slide.animation || 'editorial-reveal';
      const placement = slide.imagePlacement || 'side';
      const hasImg = Boolean(slide.imageDataUrl);
      const isBgImg = hasImg && placement === 'background';
      const safeCaption = slide.imageCaption ? escapeHtml(slide.imageCaption) : '';

      const bgStyle = isBgImg
        ? `background-image:linear-gradient(to left,rgba(9,21,15,0.88),rgba(9,21,15,0.52)),url('${slide.imageDataUrl}');background-size:cover;background-position:center;color:#F5F2E9;`
        : `background:${palette.bg};color:${palette.fg};`;

      const bulletsHtml = slide.bullets.length
        ? `<ul class="bullets">${slide.bullets
            .map(
              (b, bi) =>
                `<li style="animation-delay:${180 + bi * 70}ms"><span class="idx">${String(
                  bi + 1
                ).padStart(2, '0')}</span><span>${escapeHtml(b)}</span></li>`
            )
            .join('')}</ul>`
        : '';

      const bannerImgHtml =
        hasImg && placement === 'banner'
          ? `<figure class="banner-fig"><img src="${slide.imageDataUrl}" alt="${safeCaption || escapeHtml(slide.title)}" />${
              safeCaption ? `<figcaption>${safeCaption}</figcaption>` : ''
            }</figure>`
          : '';

      const sideImgHtml =
        hasImg && placement === 'side'
          ? `<figure class="side-fig"><img src="${slide.imageDataUrl}" alt="${safeCaption || escapeHtml(slide.title)}" />${
              safeCaption ? `<figcaption>${safeCaption}</figcaption>` : ''
            }</figure>`
          : '';

      const mainTextHtml = `
        <div class="text-col">
          <div class="accent-bar"></div>
          <h1>${escapeHtml(slide.title)}</h1>
          ${slide.subtitle ? `<div class="subtitle">${escapeHtml(slide.subtitle)}</div>` : ''}
          ${
            slide.layout === 'quote'
              ? `<blockquote class="quote-box">«${escapeHtml(slide.body || slide.title)}»</blockquote>`
              : slide.layout === 'split' && !sideImgHtml
                ? `<div class="split-grid">
                    <div class="panel-box" style="background:${palette.panel}">${
                      slide.body ? `<p>${escapeHtml(slide.body)}</p>` : ''
                    }</div>
                    <div class="panel-box" style="background:${palette.panel}">${bulletsHtml}</div>
                  </div>`
                : `${slide.body && slide.layout !== 'bullets' ? `<p>${escapeHtml(slide.body)}</p>` : ''}${bulletsHtml}`
          }
        </div>
      `;

      return `<section class="slide ${i === 0 ? 'active' : ''}" data-anim="${anim}" data-notes="${escapeHtml(
        slide.speakerNotes
      )}" style="${bgStyle}">
  <div class="slide-inner">
    <div class="slide-top">
      <span>${escapeHtml(LAYOUT_LABELS[slide.layout])} · <span class="ltr">${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}</span></span>
      <span>ئۇيغۇر سىلايد لايىھەلەش مەركىزى</span>
    </div>
    ${bannerImgHtml}
    <div class="slide-body ${sideImgHtml ? 'with-side-img' : ''}">
      ${mainTextHtml}
      ${sideImgHtml}
    </div>
    <div class="slide-foot">
      <span>يەرلىك مەخپىي ساقلاش · RTL</span>
      <span class="ltr">${escapeHtml(new Date(slide.updatedAt).toLocaleDateString('en-CA'))}</span>
    </div>
  </div>
</section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="ug" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(slides[0]?.title || 'ئۇيغۇر سىلايد تونۇشتۇرۇشى')}</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; direction: rtl; text-align: right;
      font-family: 'UKIJ Tuz', 'ALKATIP Basma', 'Uyghur Pashto', -apple-system, BlinkMacSystemFont, 'Segoe UI', Tahoma, sans-serif;
      background: #09150F; color: #F5F2E9; height: 100%; overflow: hidden;
    }
    .progress-track { position: fixed; top: 0; inset-inline: 0; height: 4px; background: rgba(255,255,255,0.12); z-index: 30; }
    .progress-fill { height: 100%; background: #F07820; transition: width 320ms cubic-bezier(0.16,1,0.3,1); width: 0%; }
    .deck { position: relative; width: 100vw; height: 100vh; }
    .slide {
      position: absolute; inset: 0; display: none; align-items: center; justify-content: center;
      padding: 48px 36px 86px; overflow-y: auto;
    }
    .slide.active { display: flex; }
    .slide-inner { width: 100%; max-width: 1120px; min-height: 76vh; display: flex; flex-direction: column; justify-content: space-between; gap: 24px; }
    .slide-top, .slide-foot { display: flex; align-items: center; justify-content: space-between; font-size: 13px; opacity: 0.74; }
    .slide-foot { border-top: 1px solid rgba(128,128,128,0.28); padding-top: 14px; }
    .ltr { direction: ltr; unicode-bidi: isolate; font-variant-numeric: tabular-nums; }
    .accent-bar { width: 58px; height: 4px; background: #F07820; border-radius: 99px; margin-bottom: 16px; }
    .slide-body { my: auto; }
    .slide-body.with-side-img { display: grid; grid-template-columns: 1.25fr 1fr; gap: 36px; align-items: center; }
    h1 { margin: 0 0 14px 0; font-size: clamp(28px, 3.8vw, 46px); line-height: 1.35; }
    .subtitle { font-size: clamp(16px, 1.8vw, 21px); opacity: 0.84; margin-bottom: 20px; line-height: 1.55; }
    p { font-size: 18px; line-height: 1.88; text-align: justify; text-justify: inter-word; text-indent: 1.75em; margin: 0 0 18px 0; }
    .quote-box { margin: 8px 0 0; font-size: clamp(22px, 2.8vw, 34px); line-height: 1.55; font-weight: 700; }
    .split-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 12px; }
    .panel-box { border-radius: 18px; padding: 22px; border: 1px solid rgba(128,128,128,0.22); }
    .bullets { list-style: none; padding: 0; margin: 12px 0 0; display: flex; flex-direction: column; gap: 12px; font-size: 17px; }
    .bullets li { display: flex; align-items: flex-start; gap: 12px; line-height: 1.65; }
    .bullets .idx { color: #F07820; font-weight: 700; direction: ltr; font-variant-numeric: tabular-nums; }
    figure { margin: 0; }
    .side-fig img { width: 100%; max-height: 54vh; object-fit: cover; border-radius: 18px; border: 1px solid rgba(255,255,255,0.16); box-shadow: 0 18px 42px rgba(0,0,0,0.28); }
    .banner-fig img { width: 100%; height: 220px; object-fit: cover; border-radius: 18px; border: 1px solid rgba(255,255,255,0.16); }
    figcaption { font-size: 12px; opacity: 0.75; margin-top: 8px; text-align: center; }

    /* Modern Slide Animations */
    @keyframes animEditorial { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes animSlideRtl { from { opacity: 0; transform: translateX(-36px); } to { opacity: 1; transform: translateX(0); } }
    @keyframes animZoom { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    @keyframes animFade { from { opacity: 0; } to { opacity: 1; } }

    .slide.active[data-anim="editorial-reveal"] .slide-inner { animation: animEditorial 480ms cubic-bezier(0.16,1,0.3,1) both; }
    .slide.active[data-anim="slide-rtl"] .slide-inner { animation: animSlideRtl 460ms cubic-bezier(0.16,1,0.3,1) both; }
    .slide.active[data-anim="scale-zoom"] .slide-inner { animation: animZoom 460ms cubic-bezier(0.16,1,0.3,1) both; }
    .slide.active[data-anim="fade"] .slide-inner { animation: animFade 420ms ease both; }

    .controls {
      position: fixed; bottom: 18px; inset-inline: 24px; z-index: 30;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      pointer-events: none;
    }
    .controls-group { display: flex; align-items: center; gap: 8px; pointer-events: auto; }
    .ctrl-btn {
      appearance: none; border: 1px solid rgba(245,240,229,0.22); background: rgba(16,37,27,0.88);
      color: #F5F2E9; font-family: inherit; font-size: 13px; font-weight: 600; padding: 8px 14px;
      border-radius: 12px; cursor: pointer; backdrop-filter: blur(10px);
    }
    .ctrl-btn.primary { background: #F07820; border-color: #F07820; color: #FFFFFF; }
    .ctrl-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .notes-bar {
      position: fixed; bottom: 68px; inset-inline: 24px; max-width: 720px; margin-inline: auto;
      background: rgba(9,21,15,0.92); color: #F5F2E9; border: 1px solid rgba(245,240,229,0.18);
      border-radius: 14px; padding: 12px 16px; font-size: 13px; line-height: 1.65; z-index: 25; display: none;
    }
    .notes-bar.open { display: block; }

    @media (max-width: 820px) {
      .slide-body.with-side-img, .split-grid { grid-template-columns: 1fr; }
    }
    @media (prefers-reduced-motion: reduce) {
      .slide-inner { animation: none !important; }
    }
    @media print {
      html, body { overflow: visible; height: auto; }
      .controls, .progress-track, .notes-bar { display: none !important; }
      .deck { height: auto; }
      .slide { position: static !important; display: flex !important; min-height: 100vh; page-break-after: always; }
    }
  </style>
</head>
<body>
  <div class="progress-track"><div id="progress" class="progress-fill"></div></div>
  <main class="deck" id="deck">${slidesMarkup}</main>
  <div id="notes-bar" class="notes-bar"></div>
  <div class="controls">
    <div class="controls-group">
      <button id="btn-prev" class="ctrl-btn" type="button">ئالدىنقى</button>
      <button id="btn-next" class="ctrl-btn primary" type="button">كېيىنكى</button>
      <span id="counter" class="ctrl-btn ltr">1 / ${slides.length}</span>
    </div>
    <div class="controls-group">
      <button id="btn-notes" class="ctrl-btn" type="button">ئىزاھات</button>
      <button id="btn-print" class="ctrl-btn" type="button">بېسىش / PDF</button>
    </div>
  </div>
  <script>
    (function(){
      var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
      var idx = 0;
      var notesOpen = false;
      var progress = document.getElementById('progress');
      var counter = document.getElementById('counter');
      var notesBar = document.getElementById('notes-bar');
      var btnPrev = document.getElementById('btn-prev');
      var btnNext = document.getElementById('btn-next');
      var btnNotes = document.getElementById('btn-notes');
      var btnPrint = document.getElementById('btn-print');

      function update() {
        slides.forEach(function(el, i) { el.classList.toggle('active', i === idx); });
        progress.style.width = ((idx + 1) / Math.max(1, slides.length) * 100) + '%';
        counter.textContent = (idx + 1) + ' / ' + slides.length;
        btnPrev.disabled = idx === 0;
        btnNext.disabled = idx >= slides.length - 1;
        var note = slides[idx] ? slides[idx].getAttribute('data-notes') : '';
        notesBar.textContent = note || 'بۇ سىلايد ئۈچۈن نۇتۇق ئىزاھاتى يوق.';
        notesBar.classList.toggle('open', notesOpen);
      }

      btnPrev.addEventListener('click', function(){ if (idx > 0) { idx--; update(); } });
      btnNext.addEventListener('click', function(){ if (idx < slides.length - 1) { idx++; update(); } });
      btnNotes.addEventListener('click', function(){ notesOpen = !notesOpen; update(); });
      btnPrint.addEventListener('click', function(){ window.print(); });
      document.addEventListener('keydown', function(e){
        if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') {
          if (idx < slides.length - 1) { idx++; update(); }
        } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
          if (idx > 0) { idx--; update(); }
        }
      });
      update();
    })();
  </script>
</body>
</html>`;
}

export function buildStandaloneStudioHtml(slides: SlideItem[]): string {
  const initialSlides = slides.map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.subtitle,
    surface: s.surface,
    animation: s.animation || 'editorial-reveal',
    imageDataUrl: s.imageDataUrl || '',
    imagePlacement: s.imagePlacement || 'side',
    imageCaption: s.imageCaption || '',
    body: s.body,
    bullets: s.bullets || [],
  }));

  // Prevent any accidental </script> breakout inside inline JSON
  const safeJson = JSON.stringify(initialSlides).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="ug" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ئۇيغۇر سىلايد لايىھەلەش مەركىزى — مۇستەقىل HTML بېتى</title>
  <style>
    :root {
      --bg: #FCFAF4;
      --surface: #F5F0E5;
      --elevated: #FFFFFF;
      --header-bg: rgba(252, 250, 244, 0.94);
      --aside-bg: rgba(245, 240, 229, 0.55);
      --text: #17221A;
      --muted: #4C5D52;
      --primary: #10251B;
      --accent: #F07820;
      --accent-hover: #D66311;
      --sage: #54734E;
      --border: rgba(16, 37, 27, 0.14);
      --danger: #D94C45;
      --success: #39845B;
    }
    [data-theme="dark"] {
      --bg: #09150F;
      --surface: #10251B;
      --elevated: #153023;
      --header-bg: rgba(9, 21, 15, 0.94);
      --aside-bg: rgba(16, 37, 27, 0.55);
      --text: #F5F2E9;
      --muted: #B6C2B9;
      --border: rgba(245, 240, 229, 0.16);
    }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; direction: rtl; text-align: right;
      background: var(--bg); color: var(--text);
      font-family: 'UKIJ Tuz', 'ALKATIP Basma', 'Uyghur Pashto', -apple-system, BlinkMacSystemFont, 'Segoe UI', Tahoma, sans-serif;
      font-size: 14px; line-height: 1.65;
      transition: background-color 250ms ease, color 250ms ease;
    }
    p.prose { text-align: justify; text-justify: inter-word; text-indent: 1.75em; margin: 0; }
    .ltr { direction: ltr; unicode-bidi: isolate; font-variant-numeric: tabular-nums; }
    header {
      position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between;
      gap: 14px; padding: 14px 22px; border-bottom: 1px solid var(--border);
      background: var(--header-bg); backdrop-filter: blur(10px);
    }
    .brand { font-size: 17px; font-weight: 700; white-space: nowrap; }
    .header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .btn {
      appearance: none; border: 1px solid var(--border); background: var(--elevated); color: var(--text);
      font-family: inherit; font-size: 13px; font-weight: 600; padding: 7px 13px; border-radius: 10px;
      cursor: pointer; white-space: nowrap; transition: background-color 180ms ease, border-color 180ms ease;
    }
    .btn:hover:not(:disabled) { border-color: var(--sage); }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #FFFFFF; }
    .btn-primary:hover:not(:disabled) { background: var(--accent-hover); border-color: var(--accent-hover); }
    .btn-danger { background: rgba(217,76,69,0.1); border-color: rgba(217,76,69,0.3); color: var(--danger); }
    .btn-danger:hover:not(:disabled) { background: var(--danger); color: #FFFFFF; }
    .layout {
      max-width: 1400px; margin: 0 auto; display: grid; grid-template-columns: 270px 1fr;
      min-height: calc(100vh - 64px);
    }
    aside {
      border-inline-end: 1px solid var(--border); padding: 16px; background: var(--aside-bg);
      display: flex; flex-direction: column; gap: 12px;
    }
    .slide-list { display: flex; flex-direction: column; gap: 8px; overflow-y: auto; max-height: calc(100vh - 180px); }
    .slide-card {
      width: 100%; text-align: right; appearance: none; border: 1px solid var(--border); background: var(--elevated);
      color: var(--text); border-radius: 13px; padding: 10px 12px; cursor: pointer; font-family: inherit;
      display: flex; align-items: center; gap: 10px;
    }
    .slide-card.active { border-color: var(--accent); }
    .thumb { width: 52px; height: 34px; border-radius: 7px; border: 1px solid rgba(128,128,128,0.25); flex-shrink: 0; padding: 5px; display: flex; flex-direction: column; justify-content: space-between; }
    .thumb-bar { width: 16px; height: 2px; background: var(--accent); border-radius: 2px; }
    .thumb-line { height: 3px; width: 32px; background: currentColor; opacity: 0.7; border-radius: 2px; }
    main { padding: 22px 26px; display: flex; flex-direction: column; gap: 18px; min-width: 0; }
    .stage {
      position: relative; aspect-ratio: 16 / 9; min-height: 300px; border-radius: 20px; overflow: hidden;
      padding: 32px 38px; display: flex; flex-direction: column; justify-content: space-between;
      border: 1px solid var(--border); box-shadow: 0 18px 46px rgba(16,37,27,0.14);
    }
    .stage[data-surface="forest"] { background: #10251B; color: #F5F2E9; }
    .stage[data-surface="cream"] { background: #F5F0E5; color: #17221A; }
    .stage[data-surface="sage"] { background: #54734E; color: #FCFAF4; }
    .stage[data-surface="dark"] { background: #09150F; color: #F5F2E9; }
    .stage-bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .stage-scrim { position: absolute; inset: 0; background: linear-gradient(to left, rgba(9,21,15,0.9), rgba(9,21,15,0.52)); pointer-events: none; }
    .stage-layer { position: relative; z-index: 2; }
    .stage-top, .stage-foot { display: flex; justify-content: space-between; font-size: 12px; opacity: 0.76; }
    .stage-foot { border-top: 1px solid rgba(128,128,128,0.28); padding-top: 10px; }
    .stage-body { margin: auto 0; display: grid; gap: 22px; align-items: center; }
    .stage-body.with-side { grid-template-columns: 1.25fr 1fr; }
    .accent-bar { width: 50px; height: 3px; background: #F07820; border-radius: 99px; margin-bottom: 12px; }
    .stage h1 { margin: 0 0 10px; font-size: clamp(22px, 3vw, 34px); line-height: 1.35; }
    .stage .sub { font-size: 15px; opacity: 0.84; margin-bottom: 12px; }
    .stage ul { margin: 10px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
    .stage li { display: flex; gap: 8px; }
    .stage li .idx { color: #F07820; font-weight: 700; direction: ltr; }
    .stage-img { width: 100%; max-height: 220px; object-fit: cover; border-radius: 14px; border: 1px solid rgba(255,255,255,0.18); }
    .stage-banner { width: 100%; height: 118px; object-fit: cover; border-radius: 12px; margin-bottom: 10px; }
    @keyframes animReveal { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes animRtl { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: translateX(0); } }
    @keyframes animZoom { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    @keyframes animFade { from { opacity: 0; } to { opacity: 1; } }
    .anim-editorial-reveal { animation: animReveal 450ms cubic-bezier(0.16,1,0.3,1) both; }
    .anim-slide-rtl { animation: animRtl 420ms cubic-bezier(0.16,1,0.3,1) both; }
    .anim-scale-zoom { animation: animZoom 420ms cubic-bezier(0.16,1,0.3,1) both; }
    .anim-fade { animation: animFade 380ms ease both; }
    .editor {
      background: var(--elevated); border: 1px solid var(--border); border-radius: 16px; padding: 18px;
      display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
    }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field-full { grid-column: 1 / -1; }
    label { font-size: 12px; font-weight: 600; color: var(--muted); }
    input, select, textarea {
      width: 100%; font-family: inherit; font-size: 13px; color: var(--text); background: var(--bg);
      border: 1px solid var(--border); border-radius: 10px; padding: 8px 11px;
    }
    textarea { resize: vertical; line-height: 1.65; }
    .toast {
      position: fixed; bottom: 18px; inset-inline-start: 20px; padding: 10px 16px; border-radius: 12px;
      background: var(--success); color: #FFFFFF; font-size: 13px; font-weight: 600; opacity: 0;
      pointer-events: none; transition: opacity 200ms ease; z-index: 50;
    }
    .toast.show { opacity: 1; }
    .present-overlay {
      position: fixed; inset: 0; z-index: 60; background: rgba(9,21,15,0.96); display: none;
      flex-direction: column; align-items: center; justify-content: center; padding: 24px; gap: 18px;
    }
    .present-overlay.open { display: flex; }
    .present-box { width: 100%; max-width: 1060px; }
    @media (max-width: 860px) {
      .layout { grid-template-columns: 1fr; }
      aside { border-inline-end: none; border-bottom: 1px solid var(--border); }
      .editor, .stage-body.with-side { grid-template-columns: 1fr; }
    }
    @media print {
      header, aside, .editor, .toolbar-row, .toast, .present-overlay { display: none !important; }
      .layout { display: block; }
      main { padding: 0; }
      .stage { min-height: 100vh; border-radius: 0; }
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">ئۇيغۇر سىلايد لايىھەلەش مەركىزى</div>
    <div class="header-actions">
      <button id="btn-import-doc" class="btn" type="button">ھۆججەتتىن ياساش (MD/TXT)</button>
      <input id="input-doc" type="file" accept=".md,.markdown,.txt" hidden />
      <button id="btn-present" class="btn" type="button">تونۇشتۇرۇش</button>
      <button id="btn-export-html" class="btn" type="button">ھەرىكەتچان HTML چىقىرىش</button>
      <button id="btn-print" class="btn" type="button">PDF بېسىش</button>
      <button id="btn-theme" class="btn" type="button">قاراڭغۇ / يورۇق</button>
      <button id="btn-add" class="btn btn-primary" type="button">+ يېڭى سىلايد</button>
    </div>
  </header>

  <div class="layout">
    <aside>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);">
        <span>سىلايد تىزىملىكى</span>
        <span id="count" class="ltr">0</span>
      </div>
      <div id="slide-list" class="slide-list"></div>
    </aside>

    <main>
      <div class="toolbar-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button id="btn-up" class="btn" type="button">↑ ئۈستىگە</button>
          <button id="btn-down" class="btn" type="button">↓ ئاستىغا</button>
          <button id="btn-dup" class="btn" type="button">كۆپەيتىش</button>
          <button id="btn-replay" class="btn" type="button">ھەرىكەتنى قويۇش</button>
          <button id="btn-del" class="btn btn-danger" type="button">ئۆچۈرۈش</button>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="btn-img-upload" class="btn" type="button">رەسىم قىستۇرۇش</button>
          <button id="btn-img-clear" class="btn btn-danger" type="button" hidden>رەسىمنى ئۆچۈرۈش</button>
          <input id="input-img" type="file" accept="image/*" hidden />
        </div>
      </div>

      <div id="stage" class="stage" data-surface="forest"></div>

      <form id="editor" class="editor" autocomplete="off">
        <div class="field">
          <label for="f-title">سىلايد ماۋزۇسى</label>
          <input id="f-title" type="text" maxlength="140" />
        </div>
        <div class="field">
          <label for="f-sub">قوشۇمچە ماۋزۇ</label>
          <input id="f-sub" type="text" maxlength="160" />
        </div>
        <div class="field">
          <label for="f-surface">سىلايد يۈز رەڭگى</label>
          <select id="f-surface">
            <option value="forest">ئورمان يېشىلى (#10251B)</option>
            <option value="cream">قايماق رەڭ (#F5F0E5)</option>
            <option value="sage">تەبىئىي يېشىل (#54734E)</option>
            <option value="dark">چوڭقۇر يېشىل (#09150F)</option>
          </select>
        </div>
        <div class="field">
          <label for="f-anim">ھەرىكەت ئۇسلۇبى</label>
          <select id="f-anim">
            <option value="editorial-reveal">نەشرىيات ئېچىلىشى</option>
            <option value="slide-rtl">ئوڭدىن سولغا سىيرىلىش</option>
            <option value="scale-zoom">يۇمشاق چوڭىيىش</option>
            <option value="fade">سىلىق پەيدا بولۇش</option>
            <option value="none">ھەرىكەتسىز</option>
          </select>
        </div>
        <div class="field">
          <label for="f-img-place">رەسىم ئورنى</label>
          <select id="f-img-place">
            <option value="side">يان تەرەپ رامكىسى</option>
            <option value="banner">ئۈستى لېنتا</option>
            <option value="background">تولۇق ئارقا كۆرۈنۈش</option>
          </select>
        </div>
        <div class="field">
          <label for="f-img-cap">رەسىم ئىزاھاتى</label>
          <input id="f-img-cap" type="text" maxlength="120" placeholder="رەسىم چۈشەندۈرۈشى..." />
        </div>
        <div class="field field-full">
          <label for="f-body">ئاساسىي مەزمۇن</label>
          <textarea id="f-body" rows="3" maxlength="1200"></textarea>
        </div>
        <div class="field field-full">
          <label for="f-bullets">مۇھىم نۇقتىلار (ھەر قۇردا بىر نۇقتا)</label>
          <textarea id="f-bullets" rows="3" maxlength="800"></textarea>
        </div>
      </form>
    </main>
  </div>

  <div id="present-overlay" class="present-overlay">
    <div class="present-box" id="present-stage"></div>
    <div style="display:flex;gap:10px;">
      <button id="p-prev" class="btn" type="button">ئالدىنقى</button>
      <button id="p-next" class="btn btn-primary" type="button">كېيىنكى</button>
      <button id="p-close" class="btn" type="button">تاقاش (Esc)</button>
    </div>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script>
    (function () {
      'use strict';
      var KEY = 'uyghur_standalone_studio_v2';
      var SURFACES = { forest: ['#10251B', '#F5F2E9'], cream: ['#F5F0E5', '#17221A'], sage: ['#54734E', '#FCFAF4'], dark: ['#09150F', '#F5F2E9'] };
      var INITIAL_SLIDES = ${safeJson};
      var state = loadState();
      var presentIdx = 0;

      function setChildren(node, child) {
        while (node.firstChild) node.removeChild(node.firstChild);
        if (child) node.appendChild(child);
      }

      function defaultState() {
        var list = Array.isArray(INITIAL_SLIDES) && INITIAL_SLIDES.length ? INITIAL_SLIDES : [{
          id: 's-1', title: 'ئۇيغۇرچە زامانىۋى سىلايد لايىھەلەش مەركىزى', subtitle: 'مۇستەقىل HTML نۇسخىسى',
          surface: 'forest', animation: 'editorial-reveal', imageDataUrl: '', imagePlacement: 'side', imageCaption: '',
          body: 'بۇ مۇستەقىل HTML ھۆججىتى تور سىرتىدا تولۇق ئىشلەيدۇ.', bullets: []
        }];
        return { theme: 'light', activeId: list[0].id, slides: list };
      }

      function loadState() {
        try {
          var raw = window.localStorage.getItem(KEY);
          if (!raw) return defaultState();
          var parsed = JSON.parse(raw);
          if (!parsed || !Array.isArray(parsed.slides) || !parsed.slides.length) return defaultState();
          return parsed;
        } catch (e) {
          return defaultState();
        }
      }

      function save() {
        try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      }

      var toastTimer = null;
      function toast(msg) {
        var el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
      }

      function activeSlide() {
        for (var i = 0; i < state.slides.length; i++) {
          if (state.slides[i].id === state.activeId) return state.slides[i];
        }
        return state.slides[0] || null;
      }

      function escapeHtml(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function buildStageElement(slide, idx, target) {
        target.setAttribute('data-surface', slide.surface || 'forest');
        var frag = document.createDocumentFragment();
        var hasImg = Boolean(slide.imageDataUrl);
        var place = slide.imagePlacement || 'side';

        if (hasImg && place === 'background') {
          var bg = document.createElement('img');
          bg.className = 'stage-bg-img';
          bg.src = slide.imageDataUrl;
          bg.alt = slide.imageCaption || slide.title;
          var scrim = document.createElement('div');
          scrim.className = 'stage-scrim';
          frag.appendChild(bg);
          frag.appendChild(scrim);
          target.style.color = '#F5F2E9';
        } else {
          target.style.color = '';
        }

        var top = document.createElement('div');
        top.className = 'stage-layer stage-top';
        var t1 = document.createElement('span');
        t1.textContent = 'سىلايد ' + (idx + 1) + ' / ' + state.slides.length;
        var t2 = document.createElement('span');
        t2.textContent = 'ئۇيغۇر سىلايد مەركىزى';
        top.appendChild(t1);
        top.appendChild(t2);
        frag.appendChild(top);

        var animWrap = document.createElement('div');
        animWrap.className = 'stage-layer anim-' + (slide.animation || 'editorial-reveal');

        if (hasImg && place === 'banner') {
          var banner = document.createElement('img');
          banner.className = 'stage-banner';
          banner.src = slide.imageDataUrl;
          banner.alt = slide.imageCaption || slide.title;
          animWrap.appendChild(banner);
        }

        var bodyGrid = document.createElement('div');
        bodyGrid.className = 'stage-body' + (hasImg && place === 'side' ? ' with-side' : '');

        var textCol = document.createElement('div');
        var bar = document.createElement('div');
        bar.className = 'accent-bar';
        textCol.appendChild(bar);
        var h1 = document.createElement('h1');
        h1.textContent = slide.title || 'ماۋزۇسىز سىلايد';
        textCol.appendChild(h1);
        if (slide.subtitle) {
          var sub = document.createElement('div');
          sub.className = 'sub';
          sub.textContent = slide.subtitle;
          textCol.appendChild(sub);
        }
        if (slide.body) {
          var p = document.createElement('p');
          p.className = 'prose';
          p.textContent = slide.body;
          textCol.appendChild(p);
        }
        if (slide.bullets && slide.bullets.length) {
          var ul = document.createElement('ul');
          slide.bullets.forEach(function (b, i) {
            var li = document.createElement('li');
            var num = document.createElement('span');
            num.className = 'idx';
            num.textContent = String(i + 1).padStart(2, '0') + '.';
            var txt = document.createElement('span');
            txt.textContent = b;
            li.appendChild(num);
            li.appendChild(txt);
            ul.appendChild(li);
          });
          textCol.appendChild(ul);
        }
        bodyGrid.appendChild(textCol);

        if (hasImg && place === 'side') {
          var fig = document.createElement('figure');
          fig.style.margin = '0';
          var img = document.createElement('img');
          img.className = 'stage-img';
          img.src = slide.imageDataUrl;
          img.alt = slide.imageCaption || slide.title;
          fig.appendChild(img);
          if (slide.imageCaption) {
            var cap = document.createElement('figcaption');
            cap.style.fontSize = '12px';
            cap.style.opacity = '0.78';
            cap.style.textAlign = 'center';
            cap.style.marginTop = '6px';
            cap.textContent = slide.imageCaption;
            fig.appendChild(cap);
          }
          bodyGrid.appendChild(fig);
        }

        animWrap.appendChild(bodyGrid);
        frag.appendChild(animWrap);

        var foot = document.createElement('div');
        foot.className = 'stage-layer stage-foot';
        foot.textContent = 'يەرلىك مەخپىي ساقلاش · RTL';
        frag.appendChild(foot);

        setChildren(target, frag);
      }

      function render() {
        document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
        document.getElementById('count').textContent = String(state.slides.length);
        var list = document.getElementById('slide-list');
        var frag = document.createDocumentFragment();
        state.slides.forEach(function (s, i) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'slide-card' + (s.id === state.activeId ? ' active' : '');
          var colors = SURFACES[s.surface] || SURFACES.forest;
          var th = document.createElement('div');
          th.className = 'thumb';
          th.style.background = colors[0];
          th.style.color = colors[1];
          var b = document.createElement('div'); b.className = 'thumb-bar';
          var l = document.createElement('div'); l.className = 'thumb-line';
          th.appendChild(b); th.appendChild(l);
          var info = document.createElement('div');
          info.style.minWidth = '0';
          info.style.flex = '1';
          var nm = document.createElement('div');
          nm.style.fontWeight = '700';
          nm.style.whiteSpace = 'nowrap';
          nm.style.overflow = 'hidden';
          nm.style.textOverflow = 'ellipsis';
          nm.textContent = (i + 1) + '. ' + (s.title || 'ماۋزۇسىز');
          info.appendChild(nm);
          btn.appendChild(th);
          btn.appendChild(info);
          btn.addEventListener('click', function () { state.activeId = s.id; save(); render(); });
          frag.appendChild(btn);
        });
        setChildren(list, frag);

        var cur = activeSlide();
        var idx = cur ? state.slides.indexOf(cur) : -1;
        var stage = document.getElementById('stage');
        if (cur) {
          buildStageElement(cur, idx, stage);
          document.getElementById('f-title').value = cur.title || '';
          document.getElementById('f-sub').value = cur.subtitle || '';
          document.getElementById('f-surface').value = cur.surface || 'forest';
          document.getElementById('f-anim').value = cur.animation || 'editorial-reveal';
          document.getElementById('f-img-place').value = cur.imagePlacement || 'side';
          document.getElementById('f-img-cap').value = cur.imageCaption || '';
          document.getElementById('f-body').value = cur.body || '';
          document.getElementById('f-bullets').value = (cur.bullets || []).join('\\n');
          document.getElementById('btn-img-clear').hidden = !cur.imageDataUrl;
        } else {
          stage.textContent = 'يېڭى سىلايد قوشۇڭ.';
        }
      }

      document.getElementById('editor').addEventListener('input', function () {
        var cur = activeSlide();
        if (!cur) return;
        cur.title = document.getElementById('f-title').value;
        cur.subtitle = document.getElementById('f-sub').value;
        cur.surface = document.getElementById('f-surface').value;
        cur.animation = document.getElementById('f-anim').value;
        cur.imagePlacement = document.getElementById('f-img-place').value;
        cur.imageCaption = document.getElementById('f-img-cap').value;
        cur.body = document.getElementById('f-body').value;
        cur.bullets = document.getElementById('f-bullets').value.split('\\n').map(function (x) { return x.trim(); }).filter(Boolean);
        save();
        render();
      });

      document.getElementById('btn-add').addEventListener('click', function () {
        var ns = { id: 's-' + Date.now(), title: 'يېڭى سىلايد ' + (state.slides.length + 1), subtitle: '', surface: 'forest', animation: 'editorial-reveal', imageDataUrl: '', imagePlacement: 'side', imageCaption: '', body: '', bullets: [] };
        state.slides.push(ns);
        state.activeId = ns.id;
        save(); render(); toast('يېڭى سىلايد قوشۇلدى');
      });

      document.getElementById('btn-dup').addEventListener('click', function () {
        var cur = activeSlide(); if (!cur) return;
        var cp = JSON.parse(JSON.stringify(cur));
        cp.id = 's-' + Date.now(); cp.title += ' (نۇسخا)';
        state.slides.splice(state.slides.indexOf(cur) + 1, 0, cp);
        state.activeId = cp.id;
        save(); render(); toast('سىلايد كۆپەيتىلدى');
      });

      document.getElementById('btn-up').addEventListener('click', function () {
        var cur = activeSlide(); var i = state.slides.indexOf(cur);
        if (i <= 0) return;
        state.slides.splice(i - 1, 0, state.slides.splice(i, 1)[0]);
        save(); render();
      });

      document.getElementById('btn-down').addEventListener('click', function () {
        var cur = activeSlide(); var i = state.slides.indexOf(cur);
        if (i < 0 || i >= state.slides.length - 1) return;
        state.slides.splice(i + 1, 0, state.slides.splice(i, 1)[0]);
        save(); render();
      });

      document.getElementById('btn-del').addEventListener('click', function () {
        var cur = activeSlide(); if (!cur) return;
        var i = state.slides.indexOf(cur);
        state.slides.splice(i, 1);
        state.activeId = state.slides[Math.max(0, i - 1)] ? state.slides[Math.max(0, i - 1)].id : null;
        save(); render(); toast('سىلايد ئۆچۈرۈلدى');
      });

      document.getElementById('btn-replay').addEventListener('click', function () { render(); });
      document.getElementById('btn-theme').addEventListener('click', function () {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        save(); render();
      });
      document.getElementById('btn-print').addEventListener('click', function () { window.print(); });

      document.getElementById('btn-img-upload').addEventListener('click', function () {
        document.getElementById('input-img').click();
      });
      document.getElementById('input-img').addEventListener('change', function (e) {
        var file = e.target.files[0]; var cur = activeSlide();
        if (!file || !cur) return;
        var r = new FileReader();
        r.onload = function () { cur.imageDataUrl = String(r.result || ''); save(); render(); toast('رەسىم قىستۇرۇلدى'); };
        r.readAsDataURL(file);
        e.target.value = '';
      });
      document.getElementById('btn-img-clear').addEventListener('click', function () {
        var cur = activeSlide(); if (!cur) return;
        cur.imageDataUrl = ''; save(); render(); toast('رەسىم ئۆچۈرۈلدى');
      });

      document.getElementById('btn-import-doc').addEventListener('click', function () {
        document.getElementById('input-doc').click();
      });
      document.getElementById('input-doc').addEventListener('change', function (e) {
        var file = e.target.files[0]; if (!file) return;
        file.text().then(function (txt) {
          var parts = txt.split(/\\n(?=#{1,2}\\s)|^\\s*---\\s*$/m).map(function (p) { return p.trim(); }).filter(Boolean);
          var surfaces = ['forest', 'cream', 'sage', 'dark'];
          var created = parts.slice(0, 30).map(function (part, idx) {
            var lines = part.split('\\n').map(function (l) { return l.trim(); }).filter(Boolean);
            var title = (lines[0] || file.name).replace(/^#+\\s*/, '').slice(0, 120);
            var bullets = lines.slice(1).filter(function (l) { return /^[-*•]\\s+/.test(l); }).map(function (l) { return l.replace(/^[-*•]\\s+/, ''); });
            var body = lines.slice(1).filter(function (l) { return !/^[-*•]\\s+/.test(l); }).join(' ').slice(0, 1000);
            return { id: 's-' + Date.now() + '-' + idx, title: title, subtitle: '', surface: surfaces[idx % 4], animation: 'editorial-reveal', imageDataUrl: '', imagePlacement: 'side', imageCaption: '', body: body, bullets: bullets };
          });
          if (created.length) {
            state.slides = created;
            state.activeId = created[0].id;
            save(); render(); toast(created.length + ' سىلايد ئاپتوماتىك ياسالدى');
          }
        });
        e.target.value = '';
      });

      document.getElementById('btn-export-html').addEventListener('click', function () {
        var sections = state.slides.map(function (s, i) {
          var c = SURFACES[s.surface] || SURFACES.forest;
          return '<section style="min-height:100vh;padding:56px 32px;display:flex;align-items:center;justify-content:center;background:' + c[0] + ';color:' + c[1] + ';page-break-after:always;"><div style="max-width:960px;width:100%;"><div style="font-size:13px;opacity:.7;margin-bottom:12px;">' + (i + 1) + ' / ' + state.slides.length + '</div><h1 style="font-size:36px;margin:0 0 12px;">' + escapeHtml(s.title) + '</h1>' + (s.subtitle ? '<div style="font-size:18px;opacity:.85;margin-bottom:16px;">' + escapeHtml(s.subtitle) + '</div>' : '') + (s.imageDataUrl ? '<img src="' + s.imageDataUrl + '" style="max-width:100%;max-height:320px;border-radius:14px;margin:12px 0;" />' : '') + (s.body ? '<p style="font-size:18px;line-height:1.85;text-align:justify;text-indent:1.75em;">' + escapeHtml(s.body) + '</p>' : '') + (s.bullets.length ? '<ul style="font-size:17px;line-height:1.8;">' + s.bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') + '</ul>' : '') + '</div></section>';
        }).join('');
        var doc = '<!doctype html><html lang="ug" dir="rtl"><head><meta charset="UTF-8"/><title>ئۇيغۇر سىلايد</title><style>*{box-sizing:border-box}body{margin:0;direction:rtl;font-family:\\'UKIJ Tuz\\',\\'ALKATIP Basma\\',Tahoma,sans-serif;}</style></head><body>' + sections + '</body></html>';
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([doc], { type: 'text/html;charset=utf-8' }));
        a.download = 'uyghur-slides-deck.html';
        a.click();
        toast('HTML تونۇشتۇرۇش ھۆججىتى چۈشۈرۈلدى');
      });

      function renderPresent() {
        var box = document.getElementById('present-stage');
        var el = document.createElement('div');
        el.className = 'stage';
        if (state.slides[presentIdx]) buildStageElement(state.slides[presentIdx], presentIdx, el);
        setChildren(box, el);
      }

      document.getElementById('btn-present').addEventListener('click', function () {
        if (!state.slides.length) return;
        presentIdx = Math.max(0, state.slides.indexOf(activeSlide()));
        document.getElementById('present-overlay').classList.add('open');
        renderPresent();
      });
      document.getElementById('p-prev').addEventListener('click', function () { if (presentIdx > 0) { presentIdx--; renderPresent(); } });
      document.getElementById('p-next').addEventListener('click', function () { if (presentIdx < state.slides.length - 1) { presentIdx++; renderPresent(); } });
      document.getElementById('p-close').addEventListener('click', function () { document.getElementById('present-overlay').classList.remove('open'); });
      document.addEventListener('keydown', function (e) {
        if (!document.getElementById('present-overlay').classList.contains('open')) return;
        if (e.key === 'Escape') document.getElementById('present-overlay').classList.remove('open');
        if (e.key === 'ArrowLeft' && presentIdx < state.slides.length - 1) { presentIdx++; renderPresent(); }
        if (e.key === 'ArrowRight' && presentIdx > 0) { presentIdx--; renderPresent(); }
      });

      render();
    })();
  </script>
</body>
</html>`;
}

