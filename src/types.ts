export interface CapturedShot {
  id: number;
  photoUrl: string; // Base64 data URL of the captured image
  videoBlob: Blob;  // 3-second recorded WebM video
  videoUrl: string; // Object URL for preview
}

export type FrameStyle = '1x4' | '2x2';
export type FrameCategory = 'solid' | 'gradient' | 'pattern';

export interface FrameColor {
  id: string;
  name: string;
  category: FrameCategory;
  bgClass: string;
  textColor: string;
  hex: string;
  borderHex: string;
  bgStyle?: Record<string, string>; // Inline styles for custom gradients or patterns
}

export interface PhotoFilter {
  id: string;
  name: string;
  filterClass: string;
  canvasFilter: string;
}

export interface Sticker {
  id: string;
  emoji: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  size: number; // size in px
  rotation?: number; // rotation in degrees (0-360)
}

export interface VirtualBackground {
  id: string;
  name: string;
  description: string;
}
