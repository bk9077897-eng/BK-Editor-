import React, { useEffect, useState } from 'react';
import {
  LogOut,
  Moon,
  Sun,
  Globe,
  ShieldCheck,
  Loader2,
  User as UserIcon,
} from 'lucide-react';
import { PromptLanguage, UserProfile } from '../types';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface ProfileViewProps {
  user: UserProfile | null;
  theme: 'dark' | 'light';
  defaultLanguage: PromptLanguage;
  favoritesCount: number;
  historyCount: number;
  onToggleTheme: () => void;
  onChangeDefaultLanguage: (lang: PromptLanguage) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onUpdateProfile: (payload: { name: string; bio: string }) => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  theme,
  defaultLanguage,
  favoritesCount,
  historyCount,
  onToggleTheme,
  onChangeDefaultLanguage,
  onOpenAuth,
  onLogout,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setBio(user?.bio || '');
  }, [user?.name, user?.bio]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await onUpdateProfile({ name: name.trim(), bio: bio.trim() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 bk-enter max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18122b] dark:text-white">
          Profile & Settings
        </h1>
        <p className="mt-1.5 text-sm text-[#64597c] dark:text-[#9c90b8]">
          Manage your account, studio preferences, and mobile installation.
        </p>
      </div>

      {/* Account Summary */}
      <section className="bk-glass rounded-3xl p-6 space-y-5">
        {user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6d28d9] to-[#a855f7] text-white font-display text-2xl font-bold flex items-center justify-center shrink-0">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#18122b] dark:text-white">
                  {user.name}
                </h2>
                <p className="text-xs text-[#64597c] dark:text-[#9c90b8] mt-0.5">{user.email}</p>
                <p className="text-xs text-[#7c3aed] dark:text-[#c084fc] mt-1">
                  Account synced to server storage
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 px-4 py-2 text-xs font-medium text-[#3c3157] dark:text-[#e9d5ff] hover:border-rose-400 hover:text-rose-500 inline-flex items-center justify-center gap-2 min-h-[40px] self-start sm:self-center"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center shrink-0">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#18122b] dark:text-white">
                  Guest Studio Session
                </h2>
                <p className="text-xs text-[#64597c] dark:text-[#9c90b8] mt-0.5 leading-relaxed">
                  Prompts are saved on this device. Sign in or create an account to sync favorites and history securely on the server.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="bk-purple-btn rounded-xl px-5 py-2.5 text-xs whitespace-nowrap shrink-0 min-h-[42px]"
            >
              Log In / Sign Up
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#e3dbf5] dark:border-[#a855f7]/12">
          <div>
            <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">My Favorites</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#18122b] dark:text-white">
              {favoritesCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">Prompt History</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#18122b] dark:text-white">
              {historyCount}
            </p>
          </div>
        </div>
      </section>

      {/* Edit Profile Form (when signed in) */}
      {user && (
        <form onSubmit={handleSave} className="bk-glass rounded-3xl p-6 space-y-4">
          <h3 className="font-display text-base font-semibold text-[#18122b] dark:text-white">
            Edit Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3.5 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
                Creator Bio
              </label>
              <input
                type="text"
                maxLength={220}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Video editor & AI creator"
                className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3.5 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bk-purple-btn rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-2 min-h-[40px] disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Profile
          </button>
        </form>
      )}

      {/* Account Settings */}
      <section className="bk-glass rounded-3xl p-6 space-y-5">
        <h3 className="font-display text-base font-semibold text-[#18122b] dark:text-white">
          Studio Settings
        </h3>

        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#e3dbf5] dark:border-[#a855f7]/12">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#c084fc]" />
            ) : (
              <Sun className="w-4 h-4 text-[#7c3aed]" />
            )}
            <div>
              <p className="text-sm font-medium text-[#18122b] dark:text-white">Appearance</p>
              <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                {theme === 'dark' ? 'Obsidian Dark Mode active' : 'Soft Light Mode active'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 px-4 py-2 text-xs font-medium text-[#3c3157] dark:text-[#e9d5ff] hover:border-[#7c3aed]/50 min-h-[40px]"
          >
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc]" />
            <div>
              <p className="text-sm font-medium text-[#18122b] dark:text-white">
                Default Prompt Language
              </p>
              <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                Used automatically across video, image, and creator studios.
              </p>
            </div>
          </div>
          <div className="flex rounded-xl p-1 bg-[#ede8f7] dark:bg-[#171126] w-full sm:w-44">
            {(['English', 'Hindi'] as PromptLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChangeDefaultLanguage(lang)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors min-h-[34px] ${
                  defaultLanguage === lang
                    ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                    : 'text-[#64597c] dark:text-[#9c90b8]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Android & PWA Install Card */}
      <PWAInstallButton variant="card" />

      {/* Transparency Note */}
      <section className="bk-glass rounded-2xl p-4 flex items-start gap-3 text-xs text-[#64597c] dark:text-[#9c90b8] leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] shrink-0 mt-0.5" />
        <p>
          All AI prompt generation calls run securely through the BK EDITOR server using encrypted credentials. BK EDITOR specializes in writing high-detail prompts and scripts; image and video rendering should be run in external rendering tools.
        </p>
      </section>
    </div>
  );
};
