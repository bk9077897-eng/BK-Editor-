import React from 'react';
import {
  Home,
  LayoutGrid,
  Compass,
  Heart,
  User,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react';
import { NavTab, UserProfile } from '../types';
import { BKLogo } from './BKLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  user: UserProfile | null;
  favoritesCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tools', label: 'AI Tools', icon: LayoutGrid },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'profile', label: 'Profile', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  user,
  favoritesCount,
  theme,
  onToggleTheme,
  onOpenAuth,
  children,
}) => {
  const isOnline = useOnlineStatus();

  return (
    <div className="min-h-screen bk-ambient flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30 border-r border-[#e3dbf5] dark:border-[#a855f7]/15 bg-white/85 dark:bg-[#090710]/90 backdrop-blur-xl px-5 py-6">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a855f7] rounded-xl p-1"
        >
          <BKLogo size={36} />
          <div className="min-w-0">
            <span className="block font-display text-lg font-bold tracking-tight text-[#18122b] dark:text-white leading-none whitespace-nowrap">
              BK EDITOR
            </span>
          </div>
        </button>

        <nav className="mt-9 flex-1 space-y-1" aria-label="Primary">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 min-h-[44px] whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#7c3aed]/18 to-[#a855f7]/10 text-[#6d28d9] dark:text-[#e9d5ff] border border-[#7c3aed]/30 dark:border-[#a855f7]/35'
                    : 'text-[#5b5073] dark:text-[#9c90b8] hover:text-[#18122b] dark:hover:text-white hover:bg-[#7c3aed]/6 dark:hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{label}</span>
                </span>
                {id === 'favorites' && favoritesCount > 0 && (
                  <span className="font-mono text-[11px] tabular-nums text-[#7c3aed] dark:text-[#c084fc]">
                    {favoritesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 pt-5 border-t border-[#e3dbf5] dark:border-[#a855f7]/15 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[#e3dbf5] dark:border-[#a855f7]/20 px-3 py-2 text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] hover:border-[#7c3aed]/40 transition-colors min-h-[40px] whitespace-nowrap"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="w-full flex items-center gap-3 rounded-xl border border-[#e3dbf5] dark:border-[#a855f7]/20 bg-[#f7f4fc] dark:bg-[#130e20] p-2.5 text-left hover:border-[#7c3aed]/40 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#a855f7] text-white font-display font-semibold text-sm flex items-center justify-center shrink-0">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#18122b] dark:text-[#f5f3ff] truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-[#6d6287] dark:text-[#9c90b8] truncate">
                  {user.email}
                </p>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full bk-purple-btn rounded-xl py-2.5 text-xs min-h-[42px] whitespace-nowrap"
            >
              Sign in to Sync
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Compact Top Header (Mobile & Desktop) */}
        <header className="sticky top-0 z-20 h-14 border-b border-[#e3dbf5]/80 dark:border-[#a855f7]/12 bg-[#f6f4fa]/85 dark:bg-[#050408]/80 backdrop-blur-xl px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="flex lg:hidden items-center gap-2.5 shrink-0"
              aria-label="Go to Home"
            >
              <BKLogo size={30} />
              <span className="font-display text-base font-bold tracking-tight text-[#18122b] dark:text-white whitespace-nowrap">
                BK EDITOR
              </span>
            </button>
            <span className="hidden lg:block text-sm font-medium text-[#5b5073] dark:text-[#b4a7d1] whitespace-nowrap">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={onToggleTheme}
              className="lg:hidden p-2 rounded-xl border border-[#e3dbf5] dark:border-[#a855f7]/20 text-[#3c3157] dark:text-[#d8cef2] min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {!user && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:inline-flex items-center justify-center bk-purple-btn rounded-xl px-4 py-2 text-xs whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        {!isOnline && (
          <div className="bg-amber-600/95 text-white px-4 py-2 text-xs font-medium flex items-center justify-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>You are offline. Saved prompts and the library remain available; AI generation requires a connection.</span>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#e3dbf5] dark:border-[#a855f7]/20 bg-white/95 dark:bg-[#08060f]/95 backdrop-blur-xl pb-safe"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`relative flex flex-col items-center justify-center h-full min-h-[48px] transition-colors ${
                  active
                    ? 'text-[#7c3aed] dark:text-[#c084fc]'
                    : 'text-[#6a5f82] dark:text-[#8f84aa] hover:text-[#18122b] dark:hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-105' : ''} transition-transform`} />
                <span className="mt-1 text-[10px] font-medium whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
