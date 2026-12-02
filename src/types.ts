export type SlideLayout = 'hero' | 'editorial' | 'split' | 'bullets' | 'quote';
export type SlideSurface = 'forest' | 'cream' | 'sage' | 'dark';
export type SlideAnimation = 'editorial-reveal' | 'slide-rtl' | 'scale-zoom' | 'fade' | 'none';
export type SlideImagePlacement = 'side' | 'background' | 'banner';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ActiveView = 'studio' | 'extension' | 'prd' | 'spec' | 'style' | 'privacy';

export interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  layout: SlideLayout;
  surface: SlideSurface;
  animation: SlideAnimation;
  body: string;
  bullets: string[];
  speakerNotes: string;
  imageDataUrl?: string;
  imageCaption?: string;
  imagePlacement?: SlideImagePlacement;
  updatedAt: string;
}

export interface StudioState {
  schemaVersion: number;
  theme: ThemeMode;
  activeSlideId: string | null;
  slides: SlideItem[];
  checklist: Record<string, boolean>;
  projectNotes: string;
}

export interface ColorToken {
  name: string;
  role: string;
  hex: string;
}
