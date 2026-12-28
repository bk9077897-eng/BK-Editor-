import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { BKLogo } from '../components/BKLogo';
import { UserProfile } from '../types';
import { api } from '../lib/api';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: UserProfile, token: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'signup'
          ? await api.signup({ name: name.trim(), email: email.trim(), password })
          : await api.login({ email: email.trim(), password });
      onAuthenticated(res.user, res.token);
      setPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign in to BK EDITOR' : 'Create BK EDITOR account'}
    >
      <div className="bk-glass-strong w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl bk-enter">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <BKLogo size={38} />
            <div>
              <h2 className="font-display text-lg font-bold text-[#18122b] dark:text-white">
                {mode === 'login' ? 'Sign in to BK EDITOR' : 'Create your account'}
              </h2>
              <p className="text-xs text-[#64597c] dark:text-[#a89dc4]">
                Sync your favorites and prompt history securely.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#64597c] hover:text-[#18122b] dark:text-[#a89dc4] dark:hover:text-white min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Close sign in dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 flex rounded-xl p-1 bg-[#ede8f7] dark:bg-[#191229]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors min-h-[38px] ${
              mode === 'login'
                ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                : 'text-[#64597c] dark:text-[#9c90b8]'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors min-h-[38px] ${
              mode === 'signup'
                ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                : 'text-[#64597c] dark:text-[#9c90b8]'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your creator name"
                className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0d0917] px-3.5 py-2.5 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[44px]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0d0917] px-3.5 py-2.5 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={mode === 'signup' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'signup' ? 'Minimum 8 characters' : 'Enter password'}
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0d0917] px-3.5 py-2.5 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[44px]"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bk-purple-btn rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-[46px]"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
