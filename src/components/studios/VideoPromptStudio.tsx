import React, { useState } from 'react';
import {
  Copy,
  RefreshCw,
  Bookmark,
  Loader2,
  Film,
  Camera,
  Sun,
  User,
  Layers,
  Activity,
  Ban,
  Info,
} from 'lucide-react';
import {
  AspectRatio,
  PromptCategory,
  PromptLanguage,
  VideoPromptResult,
} from '../../types';
import { CAMERA_MOVEMENTS, VIDEO_DURATIONS, VIDEO_MODES } from '../../data/tools';
import { api } from '../../lib/api';

interface VideoPromptStudioProps {
  defaultLanguage: PromptLanguage;
  onCopy: (text: string, label?: string) => void;
  onSavePrompt: (payload: {
    title: string;
    prompt: string;
    negativePrompt?: string;
    category: PromptCategory;
    toolType: 'video';
    toolLabel: string;
    language: PromptLanguage;
    isFavorite: boolean;
    metadata?: Record<string, string>;
  }) => void;
}

export const VideoPromptStudio: React.FC<VideoPromptStudioProps> = ({
  defaultLanguage,
  onCopy,
  onSavePrompt,
}) => {
  const [idea, setIdea] = useState('');
  const [mode, setMode] = useState<string>('Cinematic Video');
  const [cameraMovement, setCameraMovement] = useState<string>('Slow Dolly In');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [duration, setDuration] = useState<string>('10 sec');
  const [mood, setMood] = useState('Moody twilight with purple rim lighting');
  const [characterNote, setCharacterNote] = useState('');
  const [language, setLanguage] = useState<PromptLanguage>(defaultLanguage);
  const [includeScenes, setIncludeScenes] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<VideoPromptResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const generate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (idea.trim().length < 5) {
      setError('Please describe your video concept (at least 5 characters).');
      return;
    }
    setError('');
    setLoading(true);
    setSavedFlag(false);
    try {
      const { result: generated } = await api.generateVideo({
        idea: idea.trim(),
        mode,
        cameraMovement,
        aspectRatio,
        duration,
        mood: mood.trim(),
        characterNote: characterNote.trim() || undefined,
        language,
        includeScenes,
      });
      setResult(generated);

      const inferredCategory: PromptCategory =
        mode.includes('Anime') ? 'Anime' : mode.includes('3D') || mode.includes('Cartoon') ? '3D' : mode.includes('Realistic') ? 'Realistic' : 'Cinematic';

      // Auto-record in prompt history (not starred until user clicks Save)
      onSavePrompt({
        title: generated.title,
        prompt: generated.mainPrompt,
        negativePrompt: generated.negativePrompt,
        category: inferredCategory,
        toolType: 'video',
        toolLabel: `Video · ${mode}`,
        language: generated.language,
        isFavorite: false,
        metadata: { ratio: aspectRatio, duration, camera: cameraMovement },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate video prompt.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFavorite = () => {
    if (!result) return;
    const inferredCategory: PromptCategory =
      mode.includes('Anime') ? 'Anime' : mode.includes('3D') || mode.includes('Cartoon') ? '3D' : mode.includes('Realistic') ? 'Realistic' : 'Cinematic';

    onSavePrompt({
      title: result.title,
      prompt: result.mainPrompt,
      negativePrompt: result.negativePrompt,
      category: inferredCategory,
      toolType: 'video',
      toolLabel: `Video · ${mode}`,
      language: result.language,
      isFavorite: true,
      metadata: { ratio: result.aspectRatio, duration: result.duration, camera: cameraMovement },
    });
    setSavedFlag(true);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Form */}
      <form onSubmit={generate} className="xl:col-span-5 bk-glass rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#18122b] dark:text-white">
              AI Video Prompt Generator
            </h2>
            <p className="mt-1 text-xs text-[#64597c] dark:text-[#9c90b8]">
              Writes detailed shot blueprints — does not render video files.
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center shrink-0">
            <Film className="w-4 h-4" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
            Video Concept
          </label>
          <textarea
            rows={4}
            required
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="e.g., A lone rider stops a matte black superbike on a misty Himalayan ridge as purple dusk breaks through the clouds..."
            className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3.5 py-3 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 resize-y"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-2">
            Video Mode & Style
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {VIDEO_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-xl px-2.5 py-2 text-xs font-medium text-left transition-colors min-h-[38px] border ${
                  mode === m
                    ? 'border-[#7c3aed] bg-[#7c3aed]/15 text-[#5b21b6] dark:text-[#f3e8ff]'
                    : 'border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#5b5073] dark:text-[#a89dc4] hover:border-[#7c3aed]/40'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Camera Movement
            </label>
            <select
              value={cameraMovement}
              onChange={(e) => setCameraMovement(e.target.value)}
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
            >
              {CAMERA_MOVEMENTS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Duration
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-sm text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[42px]"
            >
              {VIDEO_DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Aspect Ratio
            </label>
            <div className="flex rounded-xl p-1 bg-[#ede8f7] dark:bg-[#171126]">
              {(['9:16', '16:9', '1:1'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-mono font-medium transition-colors min-h-[34px] ${
                    aspectRatio === ratio
                      ? 'bg-white dark:bg-[#2b1f47] text-[#18122b] dark:text-white shadow-sm'
                      : 'text-[#64597c] dark:text-[#9c90b8]'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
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
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors min-h-[34px] ${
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Lighting / Mood
            </label>
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="e.g., Golden hour mist"
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-xs text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[40px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#3c3157] dark:text-[#d8cef2] mb-1.5">
              Character Note (Optional)
            </label>
            <input
              type="text"
              value={characterNote}
              onChange={(e) => setCharacterNote(e.target.value)}
              placeholder="Outfit, age, expression"
              className="w-full rounded-xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-white dark:bg-[#0c0815] px-3 py-2.5 text-xs text-[#18122b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[40px]"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeScenes}
            onChange={(e) => setIncludeScenes(e.target.checked)}
            className="w-4 h-4 rounded accent-[#7c3aed]"
          />
          <span className="text-xs text-[#3c3157] dark:text-[#d8cef2]">
            Generate detailed scene-by-scene breakdown
          </span>
        </label>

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
              Generating Video Prompt...
            </>
          ) : (
            <>
              <Film className="w-4 h-4" />
              Generate Video Prompt
            </>
          )}
        </button>
      </form>

      {/* Right Output */}
      <div className="xl:col-span-7 space-y-5">
        <div className="rounded-2xl border border-[#d6c9f2] dark:border-[#a855f7]/20 bg-[#f1ecfb]/80 dark:bg-[#100b1c]/80 px-4 py-3 flex items-start gap-2.5 text-xs text-[#4f436b] dark:text-[#b8acd4]">
          <Info className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] shrink-0 mt-0.5" />
          <span>
            Prompt Generation only — copy the generated direction below into video rendering tools such as Veo, Sora, Kling, or Runway.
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
              <Film className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#18122b] dark:text-white">
              Ready to direct your next scene
            </h3>
            <p className="text-xs sm:text-sm text-[#64597c] dark:text-[#9c90b8] max-w-md mx-auto leading-relaxed">
              Enter your idea, choose a camera movement, ratio, and language, and BK EDITOR will write a full cinematic video prompt with scene beats and negative prompts.
            </p>
          </div>
        )}

        {!loading && result && (
          <div className="bk-glass rounded-3xl p-5 sm:p-7 space-y-6 bk-enter">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#e3dbf5] dark:border-[#a855f7]/15">
              <div>
                <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                  <span>{result.mode}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{result.aspectRatio}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{result.duration}</span>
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
                  onClick={() => onCopy(result.mainPrompt, 'Video prompt copied')}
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
                  {savedFlag ? 'Saved' : 'Save Prompt'}
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#6d28d9] dark:text-[#c084fc] mb-2">
                Master Video Prompt
              </h4>
              <div className="rounded-2xl bg-[#f5f1fc] dark:bg-[#090612] border border-[#e3dbf5] dark:border-[#a855f7]/15 p-4 text-sm text-[#241b3d] dark:text-[#f1ebff] leading-relaxed font-mono whitespace-pre-wrap">
                {result.mainPrompt}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Camera Angle & Lens', value: result.cameraAngle, icon: Camera },
                { label: 'Lighting Direction', value: result.lighting, icon: Sun },
                { label: 'Character Details', value: result.characterDetails, icon: User },
                { label: 'Background Environment', value: result.backgroundDetails, icon: Layers },
                { label: 'Motion & Pacing', value: result.motionDescription, icon: Activity },
                { label: 'Negative Prompt', value: result.negativePrompt, icon: Ban },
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

            {Array.isArray(result.scenes) && result.scenes.length > 0 && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold text-[#6d28d9] dark:text-[#c084fc]">
                  Scene-by-Scene Blueprint
                </h4>
                <div className="divide-y divide-[#e3dbf5] dark:divide-[#a855f7]/12 border-t border-b border-[#e3dbf5] dark:border-[#a855f7]/12">
                  {result.scenes.map((scene) => (
                    <div key={scene.sceneNumber} className="py-4 space-y-1.5">
                      <p className="text-xs font-semibold text-[#18122b] dark:text-white">
                        Scene <span className="font-mono tabular-nums">{scene.sceneNumber}</span>
                        <span className="mx-2 text-[#867aa3]" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#7c3aed] dark:text-[#c084fc]">
                          {scene.timeRange}
                        </span>
                      </p>
                      <p className="text-xs text-[#3d3357] dark:text-[#d1c7e8] leading-relaxed">
                        {scene.visual}
                      </p>
                      <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                        <strong>Camera:</strong> {scene.camera} · <strong>Motion:</strong> {scene.action}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
