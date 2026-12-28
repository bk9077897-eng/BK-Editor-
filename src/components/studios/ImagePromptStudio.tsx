import React, { useState } from 'react';
import {
  Copy,
  RefreshCw,
  Bookmark,
  Loader2,
  Image as ImageIcon,
  Sun,
  Camera,
  Layers,
  Sliders,
  Ban,
  Info,
} from 'lucide-react';
import { ImagePromptResult, PromptCategory, PromptLanguage } from '../../types';
import { IMAGE_QUALITY_PRESETS, IMAGE_RATIOS, IMAGE_STYLES } from '../../data/tools';
import { api } from '../../lib/api';

interface ImagePromptStudioProps {
  defaultLanguage: PromptLanguage;
  onCopy: (text: string, label?: string) => void;
  onSavePrompt: (payload: {
    title: string;
    prompt: string;
    negativePrompt?: string;
    category: PromptCategory;
    toolType: 'image';
    toolLabel: string;
    language: PromptLanguage;
    isFavorite: boolean;
    metadata?: Record<string, string>;
  }) => void;
}

export const ImagePromptStudio: React.FC<ImagePromptStudioProps> = ({
  defaultLanguage,
  onCopy,
  onSavePrompt,
}) => {
  const [idea, setIdea] = useState('');
  const [style, setStyle] = useState<string>('Realistic Portrait');
  const [aspectRatio, setAspectRatio] = useState<string>('4:5');
  const [quality, setQuality] = useState<string>('Ultra-Detailed 8K Editorial');
  const [lightingMood, setLightingMood] = useState('Soft studio key light with subtle violet rim separation');
  const [referenceNote, setReferenceNote] = useState('');
  const [language, setLanguage] = useState<PromptLanguage>(defaultLanguage);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ImagePromptResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const inferCategory = (): PromptCategory => {
    if (style.includes('Anime')) return 'Anime';
    if (style.includes('3D')) return '3D';
    if (style.includes('Photography') || style.includes('DP')) return 'Photography';
    if (style.includes('Background') || style.includes('Image-to-Image')) return 'Editing';
    return 'Realistic';
  };

  const generate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (idea.trim().length < 5) {
      setError('Please describe your image idea (at least 5 characters).');
      return;
    }
    setError('');
    setLoading(true);
    setSavedFlag(false);
    try {
      const { result: generated } = await api.generateImage({
        idea: idea.trim(),
        style,
        aspectRatio,
        quality,
        lightingMood: lightingMood.trim(),
        referenceNote: referenceNote.trim() || undefined,
        language,
      });
      setResult(generated);

      onSavePrompt({
        title: generated.title,
        prompt: generated.mainPrompt,
        negativePrompt: generated.negativePrompt,
        category: inferCategory(),
        toolType: 'image',
        toolLabel: `Image · ${style}`,
        language: generated.language,
        isFavorite: false,
        metadata: { ratio: aspectRatio, quality },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate image prompt.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFavorite = () => {
    if (!result) return;
    onSavePrompt({
      title: result.title,
      prompt: result.mainPrompt,
      negativePrompt: result.negativePrompt,
      category: inferCategory(),
      toolType: 'image',
      toolLabel: `Image · ${style}`,
      language: result.language,
      isFavorite: true,
      metadata: { ratio: aspectRatio, quality },
    });
    setSavedFlag(true);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form onSubmit={generate} className="xl:col-span-5 bk-glass rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18122b] dark:text-white">
              AI Image Prompt Generator
            </h2>
            <p className="mt-1 text-xs text-[#64597c] dark:text-[#9c90b8]">
              Generates detailed text prompts — does not render images.
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center shrink-0">
            <ImageIcon className="w-4 h-4" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            Image Idea or Edit Description
          </label>
          <textarea
            rows={4}
            required
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="e.g., Editorial portrait of a stylish young filmmaker wearing a matte charcoal jacket under dusk city rain..."
            className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3.5 py-3 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 resize-y"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-2">
            Visual Style
          </label>
          <div className="grid grid-cols-2 gap-2">
            {IMAGE_STYLES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                className={`rounded-xl px-2.5 py-2 text-xs font-medium text-left transition-colors min-h-[38px] border ${
                  style === s
                    ? 'border-[#7c3aed] bg-[#7c3aed]/15 text-[#5b21b6] dark:text-[#f3e8ff]'
                    : 'border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#5b5073] dark:text-[#a89dc4] hover:border-[#7c3aed]/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Aspect Ratio
            </label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-sm font-mono text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
            >
              {IMAGE_RATIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Prompt Language
            </label>
            <div className="flex rounded-xl p-1 bg-[#ede8f7] dark:bg-[#171126]">
              {(['English', 'Hindi'] as PromptLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors min-h-[34px] ${
                    language === lang
                      ? 'bg-white dark:bg-[#2b1f47] text-[#18122b] dark:text-white shadow-sm'
                      : 'text-[#64597c] dark:text-[#9c90b8]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            Quality Profile
          </label>
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
          >
            {IMAGE_QUALITY_PRESETS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            Lighting Mood
          </label>
          <input
            type="text"
            value={lightingMood}
            onChange={(e) => setLightingMood(e.target.value)}
            className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-xs text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[40px]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            Image-to-Image / Background Note (Optional)
          </label>
          <input
            type="text"
            value={referenceNote}
            onChange={(e) => setReferenceNote(e.target.value)}
            placeholder="e.g., Keep face identity intact, replace background with minimal dark studio"
            className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-xs text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[40px]"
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
          className="w-full bk-purple-btn rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 min-h-[48px]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating Image Prompt...
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4" />
              Generate Image Prompt
            </>
          )}
        </button>
      </form>

      <div className="xl:col-span-7 space-y-5">
        <div className="rounded-2xl border border-[#d6c9f2] dark:border-[#a855f7]/20 bg-[#f1ecfb]/80 dark:bg-[#100b1c]/80 px-4 py-3 flex items-start gap-2.5 text-xs text-[#4f436b] dark:text-[#b8acd4]">
          <Info className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] shrink-0 mt-0.5" />
          <span>
            Prompt Generation only — paste the finished prompt into Midjourney, Flux, Imagen, or your preferred image editor to render the visual.
          </span>
        </div>

        {loading && (
          <div className="bk-glass rounded-3xl p-6 space-y-4">
            <div className="h-6 w-2/3 rounded-lg bk-skeleton" />
            <div className="h-28 w-full rounded-xl bk-skeleton" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="h-20 rounded-xl bk-skeleton" />
              <div className="h-20 rounded-xl bk-skeleton" />
              <div className="h-20 rounded-xl bk-skeleton" />
              <div className="h-20 rounded-xl bk-skeleton" />
            </div>
          </div>
        )}

        {!loading && !result && (
          <div className="bk-glass rounded-3xl p-8 sm:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#7c3aed]/14 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center mx-auto">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#18122b] dark:text-white">
              Craft sharper visual direction
            </h3>
            <p className="text-xs sm:text-sm text-[#64597c] dark:text-[#9c90b8] max-w-md mx-auto leading-relaxed">
              Select a style preset and describe your shot to get optical lens details, lighting setup, background guidance, quality settings, and negative prompts.
            </p>
          </div>
        )}

        {!loading && result && (
          <div className="bk-glass rounded-3xl p-5 sm:p-7 space-y-6 bk-enter">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#e3dbf5] dark:border-[#a855f7]/15">
              <div>
                <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                  <span>{result.style}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{aspectRatio}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{result.language}</span>
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#18122b] dark:text-white">
                  {result.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onCopy(result.mainPrompt, 'Image prompt copied')}
                  className="bk-purple-btn rounded-xl px-3.5 py-2 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Prompt
                </button>
                <button
                  type="button"
                  onClick={() => generate()}
                  className="rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 px-3.5 py-2 text-xs font-medium text-[#3c3157] dark:text-[#e9d5ff] hover:border-[#7c3aed]/50 inline-flex items-center gap-1.5 min-h-[38px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate
                </button>
                <button
                  type="button"
                  onClick={handleSaveFavorite}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 min-h-[38px] transition-colors ${
                    savedFlag
                      ? 'border-[#a855f7] bg-[#a855f7]/15 text-[#6d28d9] dark:text-[#e9d5ff]'
                      : 'border-[#d6c9f2] dark:border-[#a855f7]/25 text-[#3c3157] dark:text-[#e9d5ff] hover:border-[#7c3aed]/50'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${savedFlag ? 'fill-current' : ''}`} />
                  {savedFlag ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#6d28d9] dark:text-[#c084fc] mb-2">
                Detailed Image Prompt
              </h4>
              <div className="rounded-2xl bg-[#f5f1fc] dark:bg-[#090612] border border-[#e3dbf5] dark:border-[#a855f7]/15 p-4 text-sm text-[#241b3d] dark:text-[#f1ebff] leading-relaxed font-mono whitespace-pre-wrap">
                {result.mainPrompt}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Lighting Details', value: result.lightingDetails, icon: Sun },
                { label: 'Camera & Lens Style', value: result.cameraStyle, icon: Camera },
                { label: 'Background', value: result.background, icon: Layers },
                { label: 'Quality Settings', value: result.qualitySettings, icon: Sliders },
              ].map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl bg-white/60 dark:bg-[#0c0817] border border-[#e3dbf5] dark:border-[#a855f7]/12 p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3c3157] dark:text-[#ddd6fe]">
                      <Icon className="w-3.5 h-3.5 text-[#7c3aed] dark:text-[#c084fc]" />
                      {label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onCopy(value, `${label} copied`)}
                      className="text-[11px] font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                  <p className="text-xs text-[#4b3f66] dark:text-[#c4b9de] leading-relaxed">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white/60 dark:bg-[#0c0817] border border-[#e3dbf5] dark:border-[#a855f7]/12 p-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3c3157] dark:text-[#ddd6fe]">
                  <Ban className="w-3.5 h-3.5 text-[#7c3aed] dark:text-[#c084fc]" />
                  Negative Prompt
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(result.negativePrompt, 'Negative prompt copied')}
                  className="text-[11px] font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline"
                >
                  Copy
                </button>
              </div>
              <p className="text-xs text-[#4b3f66] dark:text-[#c4b9de] leading-relaxed">
                {result.negativePrompt}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
