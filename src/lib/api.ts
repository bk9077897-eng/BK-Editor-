import {
  ActiveToolView,
  AspectRatio,
  CreatorToolResult,
  ImagePromptResult,
  PromptCategory,
  PromptLanguage,
  SavedPromptItem,
  UserProfile,
  VideoPromptResult,
} from '../types';

async function apiRequest<T>(url: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => apiRequest<{ ok: boolean; aiConfigured: boolean }>('/api/health'),

  signup: (payload: { name: string; email: string; password: string }) =>
    apiRequest<{ user: UserProfile; token: string }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ user: UserProfile; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: (token: string) =>
    apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, token),

  updateProfile: (
    token: string,
    payload: Partial<Pick<UserProfile, 'name' | 'bio' | 'preferredLanguage' | 'theme'>>
  ) =>
    apiRequest<{ user: UserProfile }>(
      '/api/auth/profile',
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  listPrompts: (token: string) =>
    apiRequest<{ prompts: SavedPromptItem[] }>('/api/prompts', {}, token),

  savePrompt: (
    token: string,
    payload: {
      title: string;
      prompt: string;
      negativePrompt?: string;
      category: PromptCategory;
      toolType: SavedPromptItem['toolType'];
      toolLabel: string;
      language: PromptLanguage;
      isFavorite: boolean;
      metadata?: Record<string, string>;
    }
  ) =>
    apiRequest<{ item: SavedPromptItem }>(
      '/api/prompts',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updatePrompt: (
    token: string,
    id: string,
    payload: Partial<Pick<SavedPromptItem, 'isFavorite' | 'title' | 'category'>>
  ) =>
    apiRequest<{ item: SavedPromptItem }>(
      `/api/prompts/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  deletePrompt: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/api/prompts/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  syncPrompts: (token: string, items: SavedPromptItem[]) =>
    apiRequest<{ added: number; prompts: SavedPromptItem[] }>(
      '/api/prompts/sync',
      { method: 'POST', body: JSON.stringify({ items }) },
      token
    ),

  generateVideo: (payload: {
    idea: string;
    mode: string;
    cameraMovement: string;
    aspectRatio: AspectRatio;
    duration: string;
    mood: string;
    characterNote?: string;
    language: PromptLanguage;
    includeScenes: boolean;
  }) =>
    apiRequest<{ result: VideoPromptResult }>('/api/generate/video', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateImage: (payload: {
    idea: string;
    style: string;
    aspectRatio: string;
    quality: string;
    lightingMood: string;
    referenceNote?: string;
    language: PromptLanguage;
  }) =>
    apiRequest<{ result: ImagePromptResult }>('/api/generate/image', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateTool: (payload: {
    toolId: ActiveToolView;
    input: string;
    option: string;
    tone: string;
    language: PromptLanguage;
  }) =>
    apiRequest<{ result: CreatorToolResult }>('/api/generate/tool', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
