import React from 'react';
import { Check, AlertCircle, Info } from 'lucide-react';

export interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastProps {
  toast: ToastState | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;

  const Icon = toast.tone === 'error' ? AlertCircle : toast.tone === 'success' ? Check : Info;
  const colorClass =
    toast.tone === 'error'
      ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
      : toast.tone === 'success'
      ? 'border-[#a855f7]/45 bg-[#19102d]/95 text-[#f3e8ff]'
      : 'border-[#a855f7]/30 bg-[#150f24]/95 text-[#e9d5ff]';

  return (
    <div
      className="fixed top-4 right-4 left-4 sm:left-auto sm:w-auto sm:max-w-sm z-50 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-xl bk-enter ${colorClass}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="leading-snug">{toast.message}</span>
      </div>
    </div>
  );
};
