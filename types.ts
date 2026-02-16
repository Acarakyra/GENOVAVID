export type AspectRatio = '16:9' | '9:16';
export type Resolution = '720p' | '1080p';

export interface VideoGenerationState {
  isGenerating: boolean;
  progress: number;
  statusMessage: string;
  error: string | null;
  videoUrl: string | null;
}

export enum ApiKeyStatus {
  INACTIVE = 'inactive',
  ACTIVE = 'active',
  PAID = 'paid',
  FREE = 'free'
}

declare global {
  /**
   * The AIStudio interface provides methods for API key management within the AI Studio environment.
   */
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Removed 'readonly' modifier to match the underlying environment's definition of the aistudio object and avoid declaration conflicts.
    aistudio: AIStudio;
    webkitAudioContext: typeof AudioContext;
  }
}