import { motion, useReducedMotion } from 'motion/react';
import { LAYOUT_LABELS } from '../data/defaults';
import { SlideAnimation, SlideItem, SlideSurface } from '../types';

interface SlideCanvasProps {
  slide: SlideItem | null;
  slideIndex: number;
  totalSlides: number;
  compact?: boolean;
  replayKey?: number;
  staticMode?: boolean;
}

const SURFACE_CLASS: Record<SlideSurface, string> = {
  forest: 'bg-[#10251B] text-[#F5F2E9] border-[#F5F0E5]/15',
  cream: 'bg-[#F5F0E5] text-[#17221A] border-[#10251B]/15',
  sage: 'bg-[#54734E] text-[#FCFAF4] border-[#FCFAF4]/20',
  dark: 'bg-[#09150F] text-[#F5F2E9] border-[#F5F0E5]/18',
};

const SUBTLE_DIVIDER: Record<SlideSurface, string> = {
  forest: 'border-[#F5F0E5]/14',
  cream: 'border-[#10251B]/12',
  sage: 'border-[#FCFAF4]/20',
  dark: 'border-[#F5F0E5]/14',
};

const SECONDARY_PANEL: Record<SlideSurface, string> = {
  forest: 'bg-[#F5F0E5]/[0.06] border-[#F5F0E5]/12',
  cream: 'bg-[#10251B]/[0.04] border-[#10251B]/10',
  sage: 'bg-[#FCFAF4]/[0.08] border-[#FCFAF4]/18',
  dark: 'bg-[#F5F0E5]/[0.05] border-[#F5F0E5]/12',
};

function getMotionVariants(anim: SlideAnimation) {
  switch (anim) {
    case 'slide-rtl':
      return {
        initial: { opacity: 0, x: -34 },
        animate: { opacity: 1, x: 0 },
      };
    case 'scale-zoom':
      return {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1 },
      };
    case 'fade':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
      };
    case 'none':
      return {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
      };
    case 'editorial-reveal':
    default:
      return {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
      };
  }
}

export function SlideCanvas({
  slide,
  slideIndex,
  totalSlides,
  compact = false,
  replayKey = 0,
  staticMode = false,
}: SlideCanvasProps) {
  const prefersReduced = useReducedMotion();

  if (!slide) {
    return (
      <div className="aspect-video min-h-[320px] w-full rounded-[22px] border border-[#10251B]/12 dark:border-[#F5F0E5]/14 bg-[#F5F0E5] dark:bg-[#10251B] flex items-center justify-center p-8 text-center">
        <div className="max-w-sm space-y-2">
          <div className="text-base font-semibold text-[#17221A] dark:text-[#F5F2E9]">
            ھازىرچە تاللانغان سىلايد يوق
          </div>
          <div className="text-sm text-[#4C5D52] dark:text-[#B6C2B9]">
            يېڭى سىلايد قوشۇڭ ياكى PDF/DOCX/MD ھۆججىتى يۈكلەپ ئاپتوماتىك سىلايد ياساڭ.
          </div>
        </div>
      </div>
    );
  }

  const hasImage = Boolean(slide.imageDataUrl);
  const placement = slide.imagePlacement || 'side';
  const isBgImage = hasImage && placement === 'background';
  const shouldAnimate = !staticMode && !prefersReduced && slide.animation !== 'none';
  const motionSpec = getMotionVariants(slide.animation || 'editorial-reveal');
  const animKey = `${slide.id}-${slide.animation}-${replayKey}`;

  const effectiveSurfaceClass = isBgImage
    ? 'bg-[#09150F] text-[#F5F2E9] border-[#F5F0E5]/18'
    : SURFACE_CLASS[slide.surface];

  const effectiveDivider = isBgImage ? 'border-[#F5F0E5]/20' : SUBTLE_DIVIDER[slide.surface];
  const effectivePanel = isBgImage
    ? 'bg-[#09150F]/55 border-[#F5F0E5]/18 backdrop-blur-sm'
    : SECONDARY_PANEL[slide.surface];

  const ContentWrapper = shouldAnimate ? motion.div : 'div';
  const contentMotionProps = shouldAnimate
    ? {
        initial: motionSpec.initial,
        animate: motionSpec.animate,
        transition: { duration: 0.44, ease: [0.16, 1, 0.3, 1] as const },
      }
    : {};

  return (
    <div
      className={`relative aspect-video ${
        staticMode ? 'w-[1280px] h-[720px] rounded-none' : 'min-h-[340px] w-full rounded-[22px]'
      } border shadow-[0_18px_46px_rgba(16,37,27,0.14)] dark:shadow-[0_22px_52px_rgba(0,0,0,0.48)] flex flex-col justify-between overflow-hidden transition-colors duration-250 ${effectiveSurfaceClass} ${
        compact ? 'p-6' : staticMode ? 'p-14' : 'p-7 sm:p-9 lg:p-11'
      }`}
    >
      {/* Background image with measured contrast scrim */}
      {isBgImage && slide.imageDataUrl ? (
        <>
          <img
            src={slide.imageDataUrl}
            alt={slide.imageCaption || slide.title}
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to left, rgba(9, 21, 15, 0.90) 0%, rgba(9, 21, 15, 0.72) 55%, rgba(9, 21, 15, 0.45) 100%)',
            }}
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -start-24 w-72 h-72 rounded-full opacity-20 blur-3xl"
            style={{
              background:
                slide.surface === 'cream'
                  ? 'radial-gradient(circle, #54734E 0%, transparent 70%)'
                  : 'radial-gradient(circle, #F07820 0%, transparent 70%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -end-20 w-80 h-80 rounded-full opacity-15 blur-3xl"
            style={{
              background:
                slide.surface === 'cream'
                  ? 'radial-gradient(circle, #F07820 0%, transparent 70%)'
                  : 'radial-gradient(circle, #54734E 0%, transparent 70%)',
            }}
          />
        </>
      )}

      {/* Top quiet unboxed editorial metadata */}
      <div className="relative z-10 flex items-center justify-between gap-4 text-xs opacity-78">
        <div className="flex items-center gap-2">
          <span>{LAYOUT_LABELS[slide.layout]}</span>
          <span aria-hidden="true">·</span>
          <span className="ltr-inline font-semibold">
            {String(slideIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
        </div>
        <span>ئۇيغۇر سىلايد لايىھەلەش مەركىزى</span>
      </div>

      {/* Animated Slide Core */}
      <ContentWrapper
        key={shouldAnimate ? animKey : 'static-slide-core'}
        {...contentMotionProps}
        className="relative z-10 my-auto py-3 flex flex-col gap-4 min-h-0"
      >
        {/* Top Banner Image Placement */}
        {hasImage && slide.imageDataUrl && placement === 'banner' && (
          <figure className="m-0">
            <img
              src={slide.imageDataUrl}
              alt={slide.imageCaption || slide.title}
              referrerPolicy="no-referrer"
              className={`w-full object-cover rounded-[14px] border border-current/15 ${
                staticMode ? 'h-44' : compact ? 'h-24' : 'h-32 lg:h-40'
              }`}
            />
            {slide.imageCaption && (
              <figcaption className="mt-1.5 text-[11px] opacity-75 text-center">
                {slide.imageCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Main Body (2-column when side image is present) */}
        <div
          className={
            hasImage && placement === 'side'
              ? 'grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-6 items-center'
              : 'w-full'
          }
        >
          {/* Text Column */}
          <div className="min-w-0">
            {slide.layout === 'quote' ? (
              <div className="max-w-3xl space-y-4">
                <div className="h-[3px] w-14 bg-[#F07820] rounded-full" aria-hidden="true" />
                <h2
                  className={`font-bold leading-[1.45] text-balance ${
                    compact ? 'text-xl' : staticMode ? 'text-[36px]' : 'text-2xl lg:text-[32px]'
                  }`}
                >
                  «{slide.body || slide.title}»
                </h2>
                <div className="text-sm opacity-82 flex items-center gap-2">
                  <span className="font-semibold">{slide.title}</span>
                  {slide.subtitle && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{slide.subtitle}</span>
                    </>
                  )}
                </div>
              </div>
            ) : slide.layout === 'split' && !(hasImage && placement === 'side') ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <h2
                    className={`font-bold leading-[1.35] text-balance ${
                      compact ? 'text-xl' : staticMode ? 'text-[34px]' : 'text-2xl lg:text-[30px]'
                    }`}
                  >
                    {slide.title}
                  </h2>
                  {slide.subtitle && (
                    <div className="text-sm lg:text-base opacity-82">{slide.subtitle}</div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch pt-1">
                  <div className={`rounded-[16px] border p-5 ${effectivePanel}`}>
                    {slide.body && (
                      <p className="ug-paragraph text-sm lg:text-[15px] leading-[1.82] opacity-94 m-0">
                        {slide.body}
                      </p>
                    )}
                  </div>
                  <div className={`rounded-[16px] border p-5 ${effectivePanel}`}>
                    {slide.bullets.length > 0 && (
                      <ul className="space-y-2.5 text-sm lg:text-[15px] opacity-95 m-0 p-0 list-none">
                        {slide.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                            <span className="ltr-inline text-xs font-bold text-[#F07820] mt-1 shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            ) : slide.layout === 'bullets' ? (
              <div className="space-y-4 max-w-3xl">
                <div className="space-y-1.5">
                  <h2
                    className={`font-bold leading-[1.35] text-balance ${
                      compact ? 'text-xl' : staticMode ? 'text-[34px]' : 'text-2xl lg:text-[30px]'
                    }`}
                  >
                    {slide.title}
                  </h2>
                  {slide.subtitle && (
                    <div className="text-sm lg:text-base opacity-82">{slide.subtitle}</div>
                  )}
                </div>
                {slide.bullets.length > 0 ? (
                  <ul className="space-y-2.5 text-sm lg:text-base opacity-95 m-0 p-0 list-none pt-1">
                    {slide.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-3 leading-relaxed">
                        <span className="ltr-inline text-xs font-bold text-[#F07820] mt-1.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  slide.body && (
                    <p className="ug-paragraph text-sm lg:text-base leading-[1.82] opacity-92 m-0">
                      {slide.body}
                    </p>
                  )
                )}
              </div>
            ) : (
              <div className="space-y-3.5 max-w-3xl">
                <div className="h-[3px] w-14 bg-[#F07820] rounded-full" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h2
                    className={`font-bold leading-[1.35] text-balance ${
                      slide.layout === 'hero'
                        ? compact
                          ? 'text-2xl'
                          : staticMode
                            ? 'text-[40px]'
                            : 'text-2xl sm:text-3xl lg:text-[35px]'
                        : compact
                          ? 'text-xl'
                          : staticMode
                            ? 'text-[34px]'
                            : 'text-2xl lg:text-[30px]'
                    }`}
                  >
                    {slide.title}
                  </h2>
                  {slide.subtitle && (
                    <div className="text-sm lg:text-lg opacity-82 leading-relaxed">
                      {slide.subtitle}
                    </div>
                  )}
                </div>
                {slide.body && (
                  <p className="ug-paragraph text-sm lg:text-[15px] leading-[1.82] opacity-92 m-0">
                    {slide.body}
                  </p>
                )}
                {slide.bullets.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1.5 text-xs lg:text-sm opacity-90">
                    {slide.bullets.map((b, i) => (
                      <span key={i} className="flex items-center gap-2">
                        <span className="text-[#F07820] font-bold" aria-hidden="true">
                          —
                        </span>
                        <span>{b}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Side Image Placement */}
          {hasImage && slide.imageDataUrl && placement === 'side' && (
            <figure className="m-0 flex flex-col items-center">
              <img
                src={slide.imageDataUrl}
                alt={slide.imageCaption || slide.title}
                referrerPolicy="no-referrer"
                className={`w-full object-cover rounded-[16px] border border-current/18 shadow-lg ${
                  staticMode ? 'h-[380px]' : compact ? 'h-40' : 'h-48 lg:h-64'
                }`}
              />
              {slide.imageCaption && (
                <figcaption className="mt-2 text-xs opacity-78 text-center">
                  {slide.imageCaption}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </ContentWrapper>

      {/* Bottom editorial rule */}
      <div
        className={`relative z-10 flex items-center justify-between gap-4 pt-3 border-t text-xs opacity-72 ${effectiveDivider}`}
      >
        <span>يەرلىك مەخپىي ساقلاش · RTL</span>
        <span className="ltr-inline">
          {new Date(slide.updatedAt).toLocaleDateString('en-CA')}
        </span>
      </div>
    </div>
  );
}
