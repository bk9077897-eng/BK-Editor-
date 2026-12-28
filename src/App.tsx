/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveToolView,
  LibraryPrompt,
  NavTab,
  PromptCategory,
  PromptLanguage,
  SavedPromptItem,
  UserProfile,
} from './types';
import { AppShell } from './components/AppShell';
import { Toast, ToastState } from './components/Toast';
import { HomeView } from './views/HomeView';
import { ToolsView } from './views/ToolsView';
import { ExploreView } from './views/ExploreView';
import { FavoritesView } from './views/FavoritesView';
import { ProfileView } from './views/ProfileView';
import { AuthModal } from './views/AuthModal';
import { api } from './lib/api';

const STORAGE_PROMPTS_KEY = 'bk_editor_guest_prompts_v1';
const STORAGE_THEME_KEY = 'bk_editor_theme_v1';
const STORAGE_LANG_KEY = 'bk_editor_lang_v1';

function loadGuestPrompts(): SavedPromptItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeTool, setActiveTool] = useState<ActiveToolView>('overview');
  const [exploreCategory, setExploreCategory] = useState<PromptCategory>('Trending');

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [defaultLanguage, setDefaultLanguage] = useState<PromptLanguage>(() => {
    try {
      return localStorage.getItem(STORAGE_LANG_KEY) === 'Hindi' ? 'Hindi' : 'English';
    } catch {
      return 'English';
    }
  });

  // Session token held in React memory only (never localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [prompts, setPrompts] = useState<SavedPromptItem[]>(() => loadGuestPrompts());
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'success') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Sync Tailwind .dark class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, defaultLanguage);
    } catch {
      // ignore storage errors
    }
  }, [defaultLanguage]);

  // Persist guest prompts locally when signed out
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts.slice(0, 120)));
      } catch {
        // ignore storage errors
      }
    }
  }, [prompts, user]);

  const handleToggleTheme = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (sessionToken && user) {
      try {
        const res = await api.updateProfile(sessionToken, { theme: nextTheme });
        setUser(res.user);
      } catch {
        // Keep UI responsive locally
      }
    }
  };

  const handleChangeDefaultLanguage = async (lang: PromptLanguage) => {
    setDefaultLanguage(lang);
    showToast(`Default language set to ${lang}`, 'info');
    if (sessionToken && user) {
      try {
        const res = await api.updateProfile(sessionToken, { preferredLanguage: lang });
        setUser(res.user);
      } catch {
        // Keep UI responsive locally
      }
    }
  };

  const handleCopyPrompt = useCallback(
    async (text: string, label = 'Copied to clipboard') => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(label, 'success');
      } catch {
        showToast('Copy failed — please select and copy manually', 'error');
      }
    },
    [showToast]
  );

  const isPromptFavorited = useCallback(
    (title: string, prompt: string) =>
      prompts.some((p) => p.isFavorite && p.title === title && p.prompt === prompt),
    [prompts]
  );

  const handleSavePrompt = useCallback(
    async (payload: {
      title: string;
      prompt: string;
      negativePrompt?: string;
      category: PromptCategory;
      toolType: SavedPromptItem['toolType'];
      toolLabel: string;
      language: PromptLanguage;
      isFavorite: boolean;
      metadata?: Record<string, string>;
    }) => {
      // Avoid exact duplicate spam when clicking Save right after auto-history
      const existing = prompts.find(
        (p) => p.title === payload.title && p.prompt === payload.prompt
      );

      if (existing) {
        if (payload.isFavorite && !existing.isFavorite) {
          setPrompts((prev) =>
            prev.map((p) => (p.id === existing.id ? { ...p, isFavorite: true } : p))
          );
          if (sessionToken) {
            api.updatePrompt(sessionToken, existing.id, { isFavorite: true }).catch(() => {});
          }
          showToast('Saved to Favorites', 'success');
        } else if (payload.isFavorite) {
          showToast('Already in Favorites', 'info');
        }
        return;
      }

      if (sessionToken) {
        try {
          const { item } = await api.savePrompt(sessionToken, payload);
          setPrompts((prev) => [item, ...prev]);
          if (payload.isFavorite) showToast('Saved to your account favorites', 'success');
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Could not save prompt', 'error');
        }
      } else {
        const localItem: SavedPromptItem = {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...payload,
          createdAt: new Date().toISOString(),
        };
        setPrompts((prev) => [localItem, ...prev]);
        if (payload.isFavorite) showToast('Saved to Favorites on this device', 'success');
      }
    },
    [prompts, sessionToken, showToast]
  );

  const handleSaveLibraryPrompt = useCallback(
    (item: LibraryPrompt) => {
      const existingFav = prompts.find(
        (p) => p.title === item.title && p.prompt === item.prompt
      );
      if (existingFav) {
        const nextFav = !existingFav.isFavorite;
        setPrompts((prev) =>
          prev.map((p) => (p.id === existingFav.id ? { ...p, isFavorite: nextFav } : p))
        );
        if (sessionToken) {
          api.updatePrompt(sessionToken, existingFav.id, { isFavorite: nextFav }).catch(() => {});
        }
        showToast(nextFav ? 'Added to Favorites' : 'Removed from Favorites', 'info');
        return;
      }

      handleSavePrompt({
        title: item.title,
        prompt: item.prompt,
        negativePrompt: item.negativePrompt,
        category: item.category,
        toolType: 'library',
        toolLabel: item.toolLabel,
        language: 'English',
        isFavorite: true,
        metadata: item.aspectRatio ? { ratio: item.aspectRatio } : undefined,
      });
    },
    [prompts, sessionToken, showToast, handleSavePrompt]
  );

  const handleToggleFavorite = useCallback(
    async (id: string) => {
      const target = prompts.find((p) => p.id === id);
      if (!target) return;
      const nextFav = !target.isFavorite;
      setPrompts((prev) => prev.map((p) => (p.id === id ? { ...p, isFavorite: nextFav } : p)));
      if (sessionToken && !id.startsWith('local-')) {
        try {
          await api.updatePrompt(sessionToken, id, { isFavorite: nextFav });
        } catch {
          showToast('Failed to update favorite', 'error');
        }
      }
      showToast(nextFav ? 'Added to Favorites' : 'Removed from Favorites', 'info');
    },
    [prompts, sessionToken, showToast]
  );

  const handleDeletePrompt = useCallback(
    async (id: string) => {
      setPrompts((prev) => prev.filter((p) => p.id !== id));
      if (sessionToken && !id.startsWith('local-')) {
        try {
          await api.deletePrompt(sessionToken, id);
        } catch {
          showToast('Failed to delete prompt on server', 'error');
          return;
        }
      }
      showToast('Prompt removed', 'info');
    },
    [sessionToken, showToast]
  );

  const handleAuthenticated = async (authedUser: UserProfile, token: string) => {
    setUser(authedUser);
    setSessionToken(token);
    setTheme(authedUser.theme);
    setDefaultLanguage(authedUser.preferredLanguage);

    try {
      const guestItems = loadGuestPrompts();
      const res =
        guestItems.length > 0
          ? await api.syncPrompts(token, guestItems)
          : await api.listPrompts(token);
      setPrompts(res.prompts);
      showToast(`Welcome back, ${authedUser.name}`, 'success');
    } catch {
      showToast(`Signed in as ${authedUser.name}`, 'success');
    }
  };

  const handleLogout = async () => {
    if (sessionToken) {
      try {
        await api.logout(sessionToken);
      } catch {
        // Proceed with client logout
      }
    }
    setUser(null);
    setSessionToken(null);
    setPrompts(loadGuestPrompts());
    showToast('Signed out', 'info');
  };

  const handleUpdateProfile = async (payload: { name: string; bio: string }) => {
    if (!sessionToken) return;
    try {
      const res = await api.updateProfile(sessionToken, payload);
      setUser(res.user);
      showToast('Profile updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile', 'error');
    }
  };

  const openTool = (toolId: ActiveToolView) => {
    setActiveTool(toolId);
    setActiveTab('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExplore = (cat?: string) => {
    if (cat) setExploreCategory(cat as PromptCategory);
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const favoritesCount = prompts.filter((p) => p.isFavorite).length;

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'tools') setActiveTool('overview');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        user={user}
        favoritesCount={favoritesCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={() => setAuthModalOpen(true)}
      >
        {activeTab === 'home' && (
          <HomeView
            recentPrompts={prompts.filter((p) => p.toolType !== 'library')}
            onOpenTool={openTool}
            onOpenExplore={openExplore}
            onCopyPrompt={handleCopyPrompt}
            onSaveLibraryPrompt={handleSaveLibraryPrompt}
            isPromptFavorited={isPromptFavorited}
          />
        )}

        {activeTab === 'tools' && (
          <ToolsView
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            defaultLanguage={defaultLanguage}
            onCopy={handleCopyPrompt}
            onSavePrompt={handleSavePrompt}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreView
            initialCategory={exploreCategory}
            history={prompts}
            onCopy={handleCopyPrompt}
            onSaveLibraryPrompt={handleSaveLibraryPrompt}
            onToggleFavorite={handleToggleFavorite}
            onDeletePrompt={handleDeletePrompt}
            isPromptFavorited={isPromptFavorited}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            prompts={prompts}
            onCopy={handleCopyPrompt}
            onToggleFavorite={handleToggleFavorite}
            onDeletePrompt={handleDeletePrompt}
            onGoExplore={() => openExplore('Trending')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            theme={theme}
            defaultLanguage={defaultLanguage}
            favoritesCount={favoritesCount}
            historyCount={prompts.length}
            onToggleTheme={handleToggleTheme}
            onChangeDefaultLanguage={handleChangeDefaultLanguage}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </AppShell>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <Toast toast={toast} />
    </>
  );
}
