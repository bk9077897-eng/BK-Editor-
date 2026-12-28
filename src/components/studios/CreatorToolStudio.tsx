import React, { useEffect, useState } from 'react';
import { Copy, RefreshCw, Bookmark, Loader2, Wand2, Info } from 'lucide-react';
import {
  CreatorToolDefinition,
  CreatorToolResult,
  PromptCategory,
  PromptLanguage,
} from '../../types';
import { api } from '../../lib/api';

interface CreatorToolStudioProps {
  tool: CreatorToolDefinition;
  defaultLanguage: PromptLanguage;
  onCopy: (text: string, label?: string) => void;
  onSavePrompt: (payload: {
    title: string;
    prompt: string;
    category: PromptCategory;
    toolType: 'creator';
    toolLabel: string;
    language: PromptLanguage;
    isFavorite: boolean;
    metadata?: Record<string, string>;
  }) => void;
}

export const CreatorToolStudio: React.FC<CreatorToolStudioProps> = ({
  tool,
  defaultLanguage,
  onCopy,
  onSavePrompt,
}) => {
  const [input, setInput] = useState('');
  const [option, setOption] = useState(tool.extraOptions[0] || '');
  const [tone, setTone] = useState(tool.toneOptions[0] || '');
  const [language, setLanguage] = useState<PromptLanguage>(defaultLanguage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<CreatorToolResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setInput('');
    setOption(tool.extraOptions[0] || '');
    setTone(tool.toneOptions[0] || '');
    setResult(null);
    setError('');
    setSavedFlag(false);
  }, [tool.id, tool.extraOptions, tool.toneOptions]);

  const inferCategory = (): PromptCategory => {
    if (tool.id === 'photo-edit') return 'Editing';
    if (tool.id === 'character') return '3D';
    if (tool.id === 'thumbnail' || tool.id === 'logo') return 'Cinematic';
    return 'Social Media';
  };

  const generate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (input.trim().length < 4) {
      setError('Please enter at least 4 characters describing what you want to create.');
      return;
    }
    setError('');
    setLoading(true);
    setSavedFlag(false);
    try {
      const { result: generated } = await api.generateTool({
        toolId: tool.id,
        input: input.trim(),
        option,
        tone,
        language,
      });
      setResult(generated);

      onSavePrompt({
        title: generated.title,
        prompt: generated.primaryOutput,
        category: inferCategory(),
        toolType: 'creator',
        toolLabel: tool.name.replace('AI ', ''),
        language: generated.language,
        isFavorite: false,
        metadata: { option, tone },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFavorite = () => {
    if (!result) return;
    onSavePrompt({
      title: result.title,
      prompt: result.primaryOutput,
      category: inferCategory(),
      toolType: 'creator',
      toolLabel: tool.name.replace('AI ', ''),
      language: result.language,
      isFavorite: true,
      metadata: { option, tone },
    });
    setSavedFlag(true);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form onSubmit={generate} className="xl:col-span-5 bk-glass rounded-3xl p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-xs font-medium text-[#7c3aed] dark:text-[#c084fc]">
            {tool.category}
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#18122b] dark:text-white">
            {tool.name}
          </h2>
          <p className="mt-1.5 text-xs text-[#64597c] dark:text-[#9c90b8] leading-relaxed">
            {tool.shortDesc}
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            {tool.inputLabel}
          </label>
          <textarea
            rows={4}
            required
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tool.inputPlaceholder}
            className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3.5 py-3 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 resize-y"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              {tool.extraLabel}
            </label>
            <select
              value={option}
              onChange={(e) => setOption(e.target.value)}
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
            >
              {tool.extraOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
            >
              {tool.toneOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            Output Language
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
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              Generate Result
            </>
          )}
        </button>
      </form>

      <div className="xl:col-span-7 space-y-5">
        {tool.isPromptOnly && (
          <div className="rounded-2xl border border-[#d6c9f2] dark:border-[#a855f7]/20 bg-[#f1ecfb]/80 dark:bg-[#100b1c]/80 px-4 py-3 flex items-start gap-2.5 text-xs text-[#4f436b] dark:text-[#b8acd4]">
            <Info className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] shrink-0 mt-0.5" />
            <span>
              This tool writes structured prompts for external AI design, image, or editing generators — it does not render images directly.
            </span>
          </div>
        )}

        {loading && (
          <div className="bk-glass rounded-3xl p-6 space-y-4">
            <div className="h-6 w-1/2 rounded-lg bk-skeleton" />
            <div className="h-32 w-full rounded-xl bk-skeleton" />
            <div className="h-20 w-full rounded-xl bk-skeleton" />
          </div>
        )}

        {!loading && !result && (
          <div className="bk-glass rounded-3xl p-8 sm:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#7c3aed]/14 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center mx-auto">
              <Wand2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#18122b] dark:text-white">
              {tool.name}
            </h3>
            <p className="text-xs sm:text-sm text-[#64597c] dark:text-[#9c90b8] max-w-md mx-auto leading-relaxed">
              Add your idea and preferences on the left to generate a primary result, variations, and creator tips.
            </p>
          </div>
        )}

        {!loading && result && (
          <div className="bk-glass rounded-3xl p-5 sm:p-7 space-y-6 bk-enter">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#e3dbf5] dark:border-[#a855f7]/15">
              <div>
                <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                  <span>{option}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{tone}</span>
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
                  onClick={() => onCopy(result.primaryOutput, 'Result copied')}
                  className="bk-purple-btn rounded-xl px-3.5 py-2 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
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
                Primary Output
              </h4>
              <div className="rounded-2xl bg-[#f5f1fc] dark:bg-[#090612] border border-[#e3dbf5] dark:border-[#a855f7]/15 p-4 text-sm text-[#241b3d] dark:text-[#f1ebff] leading-relaxed whitespace-pre-wrap">
                {result.primaryOutput}
              </div>
            </div>

            {Array.isArray(result.variations) && result.variations.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-[#6d28d9] dark:text-[#c084fc]">
                  Variations
                </h4>
                <div className="space-y-3">
                  {result.variations.map((v, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-white/60 dark:bg-[#0c0817] border border-[#e3dbf5] dark:border-[#a855f7]/12 p-4 flex items-start justify-between gap-3"
                    >
                      <p className="text-xs sm:text-sm text-[#3d3357] dark:text-[#d1c7e8] leading-relaxed whitespace-pre-wrap">
                        {v}
                      </p>
                      <button
                        type="button"
                        onClick={() => onCopy(v, `Variation ${i + 1} copied`)}
                        className="text-xs font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(result.tips) && result.tips.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#e3dbf5] dark:border-[#a855f7]/12">
                <h4 className="text-xs font-semibold text-[#3c3157] dark:text-[#ddd6fe]">
                  Creator Tips
                </h4>
                <ul className="space-y-1.5 text-xs text-[#64597c] dark:text-[#a89dc4] list-disc list-inside leading-relaxed">
                  {result.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
