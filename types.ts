export enum LogoStyle {
  WORDMARK = 'Wordmark',
  LETTERMARK = 'Lettermark',
  EMBLEM = 'Emblem',
  MASCOT = 'Mascot',
  ABSTRACT = 'Abstract',
  ICON = 'Icon',
}

export interface Variant {
  id: string;
  prompt: string;
  style: string;
  colorHint: string;
}

export enum JobStatus {
  PENDING = 'PENDING',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  IMAGE_COMPLETE = 'IMAGE_COMPLETE',
  CONVERTING_SVG = 'CONVERTING_SVG',
  REMOVING_BACKGROUND = 'REMOVING_BACKGROUND',
  COMPLETE = 'COMPLETE',
  FAILED = 'FAILED',
}

export interface GeneratedImage {
  variantId: string;
  prompt: string;
  imageUrl: string;
  svgUrl?: string;
  status: JobStatus;
}