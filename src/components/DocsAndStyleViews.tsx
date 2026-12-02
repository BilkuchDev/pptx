import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileArchive,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  COLOR_TOKENS,
  PRD_CHECKLIST,
  PRD_SECTIONS,
  SPEC_SECTIONS,
} from '../data/defaults';
import { StudioState } from '../types';

interface PrdViewProps {
  state: StudioState;
  onToggleCheck: (id: string) => void;
  onSaveNotes: (notes: string) => void;
}

export function PrdView({ state, onToggleCheck, onSaveNotes }: PrdViewProps) {
  const [notesDraft, setNotesDraft] = useState(state.projectNotes);
  const completed = PRD_CHECKLIST.filter((item) => Boolean(state.checklist[item.id])).length;

  return (
    <div className="max-w-5xl mx-auto py-8 px-6 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#10251B]/12 dark:border-[#F5F0E5]/14">
        <div className="space-y-2">
          <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9] flex items-center gap-2">
            <span>PRD.md</span>
            <span aria-hidden="true">·</span>
            <span>نەشرى 1.0.0</span>
            <span aria-hidden="true">·</span>
            <span>يەرلىك باشقۇرۇش</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#17221A] dark:text-[#F5F2E9] text-balance">
            مەھسۇلات تەلىپى ھۆججىتى (PRD)
          </h1>
        </div>
        <div className="text-sm text-[#4C5D52] dark:text-[#B6C2B9] ltr-inline">
          تەكشۈرۈش: {completed} / {PRD_CHECKLIST.length}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#17221A] dark:text-[#F5F2E9]">
          قوبۇل قىلىش ئۆلچىمى (Acceptance Criteria)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PRD_CHECKLIST.map((item) => {
            const checked = Boolean(state.checklist[item.id]);
            return (
              <label
                key={item.id}
                className="flex items-start gap-3 p-4 rounded-[14px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] cursor-pointer hover:border-[#54734E] transition-colors duration-200"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleCheck(item.id)}
                  className="mt-1 h-4 w-4 accent-[#F07820] cursor-pointer shrink-0"
                />
                <span className="text-sm leading-relaxed text-[#17221A] dark:text-[#F5F2E9]">
                  {item.label}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PRD_SECTIONS.map((sec) => (
          <article
            key={sec.number}
            className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-3"
          >
            <div className="text-xs text-[#54734E] dark:text-[#B6C2B9] ltr-inline font-semibold">
              {sec.number}.
            </div>
            <h3 className="text-base font-bold text-[#17221A] dark:text-[#F5F2E9]">{sec.title}</h3>
            <p className="ug-paragraph text-sm leading-[1.85] text-[#4C5D52] dark:text-[#B6C2B9] m-0">
              {sec.body}
            </p>
          </article>
        ))}
      </section>

      <section className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#F5F0E5] dark:bg-[#10251B] space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#17221A] dark:text-[#F5F2E9]">
            تۈرگە ئائىت شەخسىي ئىزاھات
          </h2>
          <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9]">
            بۇ ئىزاھات پەقەت ئۆز ئۈسكۈنىڭىزنىڭ يەرلىك ساقلاش بوشلۇقىدا ساقلىنىدۇ.
          </div>
        </div>
        <textarea
          value={notesDraft}
          onChange={(e) => setNotesDraft(e.target.value)}
          rows={4}
          maxLength={2000}
          placeholder="مەھسۇلات تەلىپى ياكى كېيىنكى نەشر پىلانىغا ئائىت ئىزاھاتىڭىزنى يېزىڭ..."
          className="w-full rounded-[12px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#09150F] text-[#17221A] dark:text-[#F5F2E9] p-3.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#F07820]"
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSaveNotes(notesDraft)}
            className="px-5 py-2.5 rounded-[12px] bg-[#F07820] hover:bg-[#D66311] text-white text-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            ئىزاھاتنى ساقلاش
          </button>
        </div>
      </section>
    </div>
  );
}

export function SpecView() {
  return (
    <div className="max-w-5xl mx-auto py-8 px-6 space-y-10">
      <div className="space-y-2 pb-6 border-b border-[#10251B]/12 dark:border-[#F5F0E5]/14">
        <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9] flex items-center gap-2">
          <span>SPEC.md</span>
          <span aria-hidden="true">·</span>
          <span className="ltr-inline">Chrome Extension Manifest V3</span>
          <span aria-hidden="true">·</span>
          <span>بىخەتەرلىك قۇرۇلمىسى</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#17221A] dark:text-[#F5F2E9] text-balance">
          تېخنىكىلىق ئۆلچەم ۋە قۇرۇلما (SPEC)
        </h1>
      </div>

      <div className="space-y-6">
        {SPEC_SECTIONS.map((sec) => (
          <article
            key={sec.number}
            className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-3"
          >
            <h2 className="text-lg font-bold text-[#17221A] dark:text-[#F5F2E9]">
              <span className="ltr-inline text-[#54734E] dark:text-[#B6C2B9] me-2">
                {sec.number}.
              </span>
              {sec.title}
            </h2>
            <p className="ug-paragraph text-sm leading-[1.85] text-[#4C5D52] dark:text-[#B6C2B9] m-0">
              {sec.body}
            </p>
            {sec.code && (
              <pre
                dir="ltr"
                className="mt-3 p-4 rounded-[12px] bg-[#F5F0E5] dark:bg-[#09150F] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 text-xs font-mono text-[#17221A] dark:text-[#F5F2E9] overflow-x-auto text-left"
              >
                {sec.code}
              </pre>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

interface StyleViewProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export function StyleView({ onNotify }: StyleViewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      onNotify(`${hex} رەڭ كودى كۆچۈرۈلدى`, 'success');
      window.setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      onNotify(`رەڭ كودى: ${hex}`, 'success');
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-6 space-y-10">
      <div className="space-y-2 pb-6 border-b border-[#10251B]/12 dark:border-[#F5F0E5]/14">
        <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9] flex items-center gap-2">
          <span className="ltr-inline">design/style.md</span>
          <span aria-hidden="true">·</span>
          <span>60-30-10 رەڭ تەقسىماتى</span>
          <span aria-hidden="true">·</span>
          <span>تەبىئىي ئورمان ۋە قايماق ئىناقلىقى</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#17221A] dark:text-[#F5F2E9] text-balance">
          لايىھە ئۇسلۇب سىستېمىسى
        </h1>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#17221A] dark:text-[#F5F2E9]">
          رەڭ تاختىسى (HEX كودىنى كۆچۈرۈش ئۈچۈن بېسىڭ)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {COLOR_TOKENS.map((token) => (
            <button
              key={token.hex + token.role}
              type="button"
              onClick={() => handleCopy(token.hex)}
              className="group text-right p-3.5 rounded-[16px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] hover:-translate-y-0.5 hover:border-[#F07820] transition-all duration-200 cursor-pointer flex flex-col gap-3"
            >
              <div
                className="w-full h-16 rounded-[10px] border border-[#10251B]/10 dark:border-[#F5F0E5]/12"
                style={{ backgroundColor: token.hex }}
              />
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#17221A] dark:text-[#F5F2E9]">
                  {token.name}
                </div>
                <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9]">{token.role}</div>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#10251B]/8 dark:border-[#F5F0E5]/10 text-xs text-[#4C5D52] dark:text-[#B6C2B9]">
                <span className="ltr-inline font-mono">{token.hex}</span>
                {copiedHex === token.hex ? (
                  <Check className="w-3.5 h-3.5 text-[#39845B]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-4">
          <h2 className="text-lg font-semibold text-[#17221A] dark:text-[#F5F2E9]">
            ئۇيغۇرچە يېزىق ۋە ئابزاس ئۆلچىمى
          </h2>
          <div className="space-y-2 border-b border-[#10251B]/10 dark:border-[#F5F0E5]/10 pb-4">
            <div className="text-[28px] font-bold text-[#17221A] dark:text-[#F5F2E9]">
              ئاساسىي ماۋزۇ (28–36px · 700)
            </div>
            <div className="text-[20px] font-semibold text-[#17221A] dark:text-[#F5F2E9]">
              ئىككىنچى ماۋزۇ (20–24px · 600)
            </div>
            <div className="text-[16px] font-semibold text-[#4C5D52] dark:text-[#B6C2B9]">
              بۆلەك ماۋزۇسى (16–20px · 600)
            </div>
          </div>
          <p className="ug-paragraph text-[15px] leading-[1.85] text-[#17221A] dark:text-[#F5F2E9] m-0">
            بارلىق كۆپ قۇرلۇق ئۇيغۇرچە ئابزاسلار ئىككى تەرەپكە تەڭلەنگەن بولۇپ، يېڭى ئابزاس
            1.75em ئىچىدىن باشلىنىدۇ. فونت تىزىملىكىدە UKIJ Tuz، ALKATIP Basma ۋە Uyghur
            Pashto ئالدىنقى ئورۇندا تۇرىدۇ.
          </p>
        </div>

        <div className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-5">
          <h2 className="text-lg font-semibold text-[#17221A] dark:text-[#F5F2E9]">
            كۇنۇپكا ۋە ئىنكاس ھالەتلىرى
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNotify('ئاساسىي كۇنۇپكا نورمال ئىشلەۋاتىدۇ', 'success')}
              className="px-4 py-2 rounded-[12px] bg-[#F07820] hover:bg-[#D66311] text-white text-sm font-semibold shadow-sm transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              ئاساسىي كۇنۇپكا
            </button>
            <button
              type="button"
              onClick={() => onNotify('قوشۇمچە كۇنۇپكا نورمال ئىشلەۋاتىدۇ', 'success')}
              className="px-4 py-2 rounded-[12px] bg-[#F5F0E5] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 hover:border-[#54734E] text-sm font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              قوشۇمچە كۇنۇپكا
            </button>
            <button
              type="button"
              disabled
              className="px-4 py-2 rounded-[12px] bg-[#F5F0E5] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 text-sm font-semibold opacity-45 cursor-not-allowed whitespace-nowrap"
            >
              چەكلەنگەن ھالەت
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-[#4C5D52] dark:text-[#B6C2B9]">
            <div className="p-3 rounded-[12px] bg-[#F5F0E5] dark:bg-[#09150F]">
              <div className="font-semibold text-[#17221A] dark:text-[#F5F2E9]">كارتا Radius</div>
              <div className="ltr-inline mt-1">14px – 22px</div>
            </div>
            <div className="p-3 rounded-[12px] bg-[#F5F0E5] dark:bg-[#09150F]">
              <div className="font-semibold text-[#17221A] dark:text-[#F5F2E9]">تېما ئۆتۈشى</div>
              <div className="ltr-inline mt-1">250ms ease</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface ExtensionViewProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  onOpenStandaloneHtml?: () => void;
}

export function ExtensionView({ onNotify, onOpenStandaloneHtml }: ExtensionViewProps) {
  const [popupWidth, setPopupWidth] = useState<'standard' | 'compact'>('standard');
  const [downloadingZip, setDownloadingZip] = useState(false);

  const handleDownloadAsset = async (url: string, filename: string, label: string) => {
    setDownloadingZip(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Asset fetch failed');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      onNotify(`${label} مۇۋەپپەقىيەتلىك چۈشۈرۈلدى`, 'success');
    } catch {
      onNotify(`${label} چۈشۈرۈشتە خاتالىق كۆرۈلدى`, 'error');
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#10251B]/12 dark:border-[#F5F0E5]/14">
        <div className="space-y-2">
          <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9] flex items-center gap-2">
            <span className="ltr-inline">Chrome Extension Manifest V3</span>
            <span aria-hidden="true">·</span>
            <span>ئەمەلىي Popup كۆزنىكى (760×580px)</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#17221A] dark:text-[#F5F2E9] text-balance">
            Chrome كېڭەيتىلمىسى جانلىق سىناق ۋە چۈشۈرۈش
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-[12px] bg-[#F5F0E5] dark:bg-[#10251B] border border-[#10251B]/12 dark:border-[#F5F0E5]/14">
            <button
              type="button"
              onClick={() => setPopupWidth('standard')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                popupWidth === 'standard'
                  ? 'bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] shadow-sm'
                  : 'text-[#4C5D52] dark:text-[#B6C2B9]'
              }`}
            >
              كەڭ كۆزنەك (760px)
            </button>
            <button
              type="button"
              onClick={() => setPopupWidth('compact')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                popupWidth === 'compact'
                  ? 'bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] shadow-sm'
                  : 'text-[#4C5D52] dark:text-[#B6C2B9]'
              }`}
            >
              تار كۆزنەك (420px)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onOpenStandaloneHtml) {
                onOpenStandaloneHtml();
              } else {
                handleDownloadAsset(
                  '/uyghur-slide-studio-standalone.html',
                  'uyghur-slide-studio-standalone.html',
                  'مۇستەقىل لايىھەلەش بېتى (HTML)'
                );
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 bg-[#FFFFFF] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] hover:border-[#54734E] text-sm font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>مۇستەقىل بەت HTML</span>
          </button>

          <button
            type="button"
            disabled={downloadingZip}
            onClick={() =>
              handleDownloadAsset(
                '/uyghur-slide-studio-mv3.zip',
                'uyghur-slide-studio-mv3.zip',
                'Chrome Extension MV3 ZIP بولىقى'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-[#F07820] hover:bg-[#D66311] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors duration-200 whitespace-nowrap cursor-pointer"
          >
            <FileArchive className="w-4 h-4" />
            <span>{downloadingZip ? 'تەييارلىنىۋاتىدۇ...' : 'ZIP بولىقىنى چۈشۈرۈش'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-8 items-start">
        <div className="flex flex-col items-center justify-center p-6 rounded-[22px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#F5F0E5] dark:bg-[#10251B] overflow-x-auto">
          <div
            className="rounded-[18px] overflow-hidden border border-[#10251B]/20 dark:border-[#F5F0E5]/20 shadow-[0_20px_50px_rgba(16,37,27,0.2)] bg-[#FCFAF4] dark:bg-[#09150F] transition-all duration-200"
            style={{
              width: popupWidth === 'standard' ? '760px' : '420px',
              maxWidth: '100%',
              height: '580px',
            }}
          >
            <iframe
              src="/extension/popup.html"
              title="Chrome Extension MV3 Popup جانلىق سىناق كۆزنىكى"
              className="w-full h-full border-0"
            />
          </div>
          <div className="mt-4 text-xs text-[#4C5D52] dark:text-[#B6C2B9]">
            بۇ رامكا ئىچىدە ھەقىقىي <span className="ltr-inline">popup.html</span> ۋە{' '}
            <span className="ltr-inline">popup.js</span> بىۋاسىتە ئىجرا بولۇۋاتىدۇ.
          </div>
        </div>

        <aside className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-5">
          <h2 className="text-base font-bold text-[#17221A] dark:text-[#F5F2E9]">
            Chrome غا قاچىلاش قەدەملىرى
          </h2>
          <ol className="space-y-3 text-sm text-[#4C5D52] dark:text-[#B6C2B9] list-decimal ps-5 leading-relaxed">
            <li>يۇقىرىدىكى «ZIP بولىقىنى چۈشۈرۈش» كۇنۇپكىسى بىلەن ئارخىپنى چۈشۈرۈپ يېشىڭ.</li>
            <li>
              Chrome توركۆرگۈچتە <span className="ltr-inline font-mono">chrome://extensions</span>{' '}
              ئادرېسىنى ئېچىڭ.
            </li>
            <li>ئوڭ يۇقىرى بۇرجەكتىكى «ئاچقۇچىلار ھالىتى» (Developer mode) نى ئاكتىپلاڭ.</li>
            <li>
              «يېشىلگەن كېڭەيتىلمىنى يۈكلەش» (Load unpacked) نى بېسىپ،{' '}
              <span className="ltr-inline font-mono">project</span> مۇندەرىجىسىنى تاللاڭ.
            </li>
          </ol>

          <div className="pt-4 border-t border-[#10251B]/10 dark:border-[#F5F0E5]/10 space-y-2">
            <div className="text-xs font-semibold text-[#17221A] dark:text-[#F5F2E9]">
              بولاق ئىچىدىكى ھۆججەتلەر
            </div>
            <ul dir="ltr" className="text-xs font-mono text-[#4C5D52] dark:text-[#B6C2B9] space-y-1">
              <li>project/manifest.json</li>
              <li>project/popup.html</li>
              <li>project/popup.js</li>
              <li>project/PRD.md</li>
              <li>project/SPEC.md</li>
              <li>project/design/style.md</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

interface PrivacyViewProps {
  state: StudioState;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onRequestReset: () => void;
  onRequestClear: () => void;
}

export function PrivacyView({
  state,
  onExportJson,
  onImportJsonFile,
  onRequestReset,
  onRequestClear,
}: PrivacyViewProps) {
  const bytes = new Blob([JSON.stringify(state)]).size;
  const kb = (bytes / 1024).toFixed(2);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJsonFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-6 space-y-8">
      <div className="space-y-2 pb-6 border-b border-[#10251B]/12 dark:border-[#F5F0E5]/14">
        <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9] flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-[#39845B]" />
          <span>Local-First Architecture</span>
          <span aria-hidden="true">·</span>
          <span>نۆل سىرتقى تور ئىلتىماسى</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#17221A] dark:text-[#F5F2E9] text-balance">
          مەخپىيەتلىك ۋە يەرلىك ساقلاش كونترولى
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-[16px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-1">
          <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9]">ساقلاش ئورنى</div>
          <div className="text-base font-bold text-[#17221A] dark:text-[#F5F2E9] ltr-inline">
            window.localStorage
          </div>
        </div>
        <div className="p-5 rounded-[16px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-1">
          <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9]">ئىشلىتىلگەن سىغىم</div>
          <div className="text-base font-bold text-[#17221A] dark:text-[#F5F2E9] ltr-inline">
            {kb} KB
          </div>
        </div>
        <div className="p-5 rounded-[16px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-1">
          <div className="text-xs text-[#4C5D52] dark:text-[#B6C2B9]">ساقلانغان سىلايد</div>
          <div className="text-base font-bold text-[#17221A] dark:text-[#F5F2E9] ltr-inline">
            {state.slides.length}
          </div>
        </div>
      </div>

      <section className="p-6 rounded-[18px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#FFFFFF] dark:bg-[#10251B] space-y-5">
        <p className="ug-paragraph text-sm leading-[1.85] text-[#4C5D52] dark:text-[#B6C2B9] m-0">
          بارلىق سىلايدلىرىڭىز، تېما تەڭشەكلىرىڭىز ۋە PRD ئىزاھاتلىرىڭىز پەقەت ئۆز ئۈسكۈنىڭىزدە
          ساقلىنىدۇ. سىرتقى مۇلازىمېتىرغا ھېچقانداق مەزمۇن يوللانمايدۇ. سانلىق مەلۇماتلىرىڭىزنى
          تۆۋەندىكى كونتروللار ئارقىلىق JSON شەكلىدە زاپاسلىيالايسىز، قايتا يۈكلىيەلەيسىز ياكى
          تولۇق تازىلىيالايسىز.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#F07820] hover:bg-[#D66311] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>JSON زاپاس چۈشۈرۈش</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#F5F0E5] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 hover:border-[#54734E] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4" />
            <span>JSON زاپاس يۈكلەش</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#F5F0E5] dark:bg-[#153023] text-[#17221A] dark:text-[#F5F2E9] border border-[#10251B]/14 dark:border-[#F5F0E5]/16 hover:border-[#54734E] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>ئۈلگە سىلايدلارنى ئەسلىگە كەلتۈرۈش</span>
          </button>

          <button
            type="button"
            onClick={onRequestClear}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[#D94C45]/10 text-[#D94C45] border border-[#D94C45]/30 hover:bg-[#D94C45] hover:text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>بارلىق سانلىق مەلۇماتنى تازىلاش</span>
          </button>
        </div>
      </section>
    </div>
  );
}
