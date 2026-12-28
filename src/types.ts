export type NavTab = 'home' | 'tools' | 'explore' | 'favorites' | 'profile';

export type ActiveToolView =
  | 'overview'
  | 'video'
  | 'image'
  | 'character'
  | 'story'
  | 'thumbnail'
  | 'logo'
  | 'instagram-bio'
  | 'youtube-desc'
  | 'shorts-script'
  | 'caption'
  | 'hashtag'
  | 'photo-edit';

export type PromptCategory =
  | 'Trending'
  | 'Cinematic'
  | 'Realistic'
  | '3D'
  | 'Anime'
  | 'Photography'
  | 'Editing'
  | 'Social Media';

export type PromptLanguage = 'English' | 'Hindi';

export type AspectRatio = '9:16' | '16:9' | '1:1';

export interface VideoPromptResult {
  title: string;
  mainPrompt: string;
  cameraAngle: string;
  lighting: string;
  characterDetails: string;
  backgroundDetails: string;
  motionDescription: string;
  negativePrompt: string;
  scenes: Array<{
    sceneNumber: number;
    timeRange: string;
    visual: string;
    camera: string;
    action: string;
  }>;
  aspectRatio: AspectRatio;
  duration: string;
  style: string;
  mode: string;
  language: PromptLanguage;
}

export interface ImagePromptResult {
  title: string;
  mainPrompt: string;
  lightingDetails: string;
  cameraStyle: string;
  background: string;
  qualitySettings: string;
  negativePrompt: string;
  style: string;
  language: PromptLanguage;
}

export interface CreatorToolResult {
  title: string;
  primaryOutput: string;
  variations: string[];
  tips: string[];
  toolId: ActiveToolView;
  language: PromptLanguage;
}

export interface SavedPromptItem {
  id: string;
  title: string;
  prompt: string;
  negativePrompt?: string;
  category: PromptCategory;
  toolType: 'video' | 'image' | 'creator' | 'library';
  toolLabel: string;
  language: PromptLanguage;
  isFavorite: boolean;
  metadata?: Record<string, string>;
  createdAt: string;
}

export interface LibraryPrompt {
  id: string;
  title: string;
  prompt: string;
  negativePrompt?: string;
  category: Exclude<PromptCategory, 'Trending'>;
  isTrending: boolean;
  toolLabel: string;
  aspectRatio?: string;
  modelHint: string;
  image?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  preferredLanguage: PromptLanguage;
  theme: 'dark' | 'light';
  createdAt: string;
}

export interface CreatorToolDefinition {
  id: ActiveToolView;
  name: string;
  shortDesc: string;
  category: 'Video' | 'Image' | 'Character & Story' | 'Social Media';
  inputLabel: string;
  inputPlaceholder: string;
  extraLabel: string;
  extraOptions: string[];
  toneOptions: string[];
  badge?: string;
  isPromptOnly: boolean;
  featured?: boolean;
  image?: string;
}
