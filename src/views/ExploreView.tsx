import React, { useMemo, useState } from 'react';
import { Copy, Heart, Search, Clock, Trash2 } from 'lucide-react';
import { LibraryPrompt, PromptCategory, SavedPromptItem } from '../types';
import { CURATED_PROMPTS, PROMPT_CATEGORIES } from '../data/promptCatalog';
import { StudioImage } from '../components/StudioImage';

interface ExploreViewProps {
  initialCategory?: PromptCategory;
  history: SavedPromptItem[];
  onCopy: (text: string, label?: string) => void;
  onSaveLibraryPrompt: (item: LibraryPrompt) => void;
  onToggleFavorite: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  isPromptFavorited: (title: string, prompt: string) => boolean;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  initialCategory = 'Trending',
  history,
  onCopy,
  onSaveLibraryPrompt,
  onToggleFavorite,
  onDeletePrompt,
  isPromptFavorited,
}) => {
  const [section, setSection] = useState<'library' | 'history'>('library');
  const [category, setCategory] = useState<PromptCategory>(initialCategory);
  const [search, setSearch] = useState('');

  const filteredLibrary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CURATED_PROMPTS.filter((p) => {
      const catMatch = category === 'Trending' ? p.isTrending : p.category === category;
      const textMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.toolLabel.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [category, search]);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((item) => {
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.toolLabel.toLowerCase().includes(q);
      return textMatch;
    });
  }, [history, search]);

  return (
    <div className="space-y-6 bk-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18122b] dark:text-white">
            Prompt Library
          </h1>
          <p className="mt-1.5 text-sm text-[#64597c] dark:text-[#9c90b8]">
            Explore curated prompts across styles or revisit your generated prompt history.
          </p>
        </div>

        <div className="flex rounded-xl p-1 bg-[#ede8f7] dark:bg-[#140e21] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setSection('library')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
              section === 'library'
                ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                : 'text-[#64597c] dark:text-[#9c90b8]'
            }`}
          >
            Curated Library
          </button>
          <button
            type="button"
            onClick={() => setSection('history')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
              section === 'history'
                ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                : 'text-[#64597c] dark:text-[#9c90b8]'
            }`}
          >
            Prompt History ({history.length})
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={section === 'library' ? 'Search curated prompts...' : 'Search your prompt history...'}
          className="w-full bk-glass rounded-xl pl-10 pr-4 py-3 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[46px]"
        />
      </div>

      {section === 'library' && (
        <>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {PROMPT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[38px] border ${
                    active
                      ? 'border-[#7c3aed] bg-[#7c3aed] text-white'
                      : 'border-[#e3dbf5] dark:border-[#a855f7]/15 bg-white/60 dark:bg-[#100b1b] text-[#5b5073] dark:text-[#a89dc4] hover:border-[#7c3aed]/40'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {filteredLibrary.length === 0 ? (
            <div className="bk-glass rounded-2xl p-8 text-center">
              <p className="text-sm text-[#64597c] dark:text-[#a89dc4]">
                No prompts found for “{search}” in {category}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredLibrary.map((item) => {
                const fav = isPromptFavorited(item.title, item.prompt);
                return (
                  <article key={item.id} className="bk-glass rounded-2xl overflow-hidden flex flex-col">
                    {item.image && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0c0916]">
                        <StudioImage
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080510]/75 via-transparent to-transparent" />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                            <span>{item.category}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{item.toolLabel}</span>
                            {item.aspectRatio && (
                              <>
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{item.aspectRatio}</span>
                              </>
                            )}
                          </p>
                          <h2 className="mt-1 font-display text-base font-semibold text-[#18122b] dark:text-white">
                            {item.title}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSaveLibraryPrompt(item)}
                          className={`p-2 rounded-xl border transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 ${
                            fav
                              ? 'border-[#a855f7]/50 bg-[#a855f7]/15 text-[#7c3aed] dark:text-[#d8b4fe]'
                              : 'border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#64597c] dark:text-[#9c90b8] hover:text-[#7c3aed]'
                          }`}
                          aria-label={fav ? 'Remove favorite' : 'Save favorite'}
                        >
                          <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <p className="mt-3 text-xs sm:text-sm text-[#3d3357] dark:text-[#cbc1e6] leading-relaxed flex-1">
                        {item.prompt}
                      </p>

                      {item.negativePrompt && (
                        <p className="mt-3 text-[11px] text-[#6d6287] dark:text-[#8f84aa]">
                          <strong className="font-medium text-[#54486e] dark:text-[#b4a7d1]">Avoid:</strong>{' '}
                          {item.negativePrompt}
                        </p>
                      )}

                      <div className="mt-4 pt-3 border-t border-[#e3dbf5] dark:border-[#a855f7]/12 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#6d6287] dark:text-[#8f84aa]">
                          {item.modelHint}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCopy(item.prompt, 'Prompt copied')}
                          className="bk-purple-btn rounded-lg px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5 min-h-[36px]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copy Prompt
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {section === 'history' && (
        <>
          {filteredHistory.length === 0 ? (
            <div className="bk-glass rounded-2xl p-10 text-center space-y-2">
              <Clock className="w-7 h-7 text-[#7c3aed] dark:text-[#c084fc] mx-auto opacity-80" />
              <h2 className="font-display text-base font-semibold text-[#18122b] dark:text-white">
                No prompt history yet
              </h2>
              <p className="text-xs text-[#64597c] dark:text-[#9c90b8] max-w-sm mx-auto">
                Every prompt you generate in BK EDITOR is saved automatically in your history so you can copy or star it later.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((item) => (
                <article key={item.id} className="bk-glass rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                        <span>{item.toolLabel}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{item.language}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#18122b] dark:text-white">
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(item.id)}
                        className={`p-2 rounded-xl border min-w-[38px] min-h-[38px] flex items-center justify-center ${
                          item.isFavorite
                            ? 'border-[#a855f7]/50 bg-[#a855f7]/15 text-[#7c3aed] dark:text-[#d8b4fe]'
                            : 'border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#64597c] dark:text-[#9c90b8]'
                        }`}
                        aria-label={item.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                      >
                        <Heart className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopy(item.prompt, 'Prompt copied')}
                        className="p-2 rounded-xl border border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#64597c] dark:text-[#d8cef2] hover:border-[#7c3aed]/40 min-w-[38px] min-h-[38px] flex items-center justify-center"
                        aria-label="Copy prompt"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePrompt(item.id)}
                        className="p-2 rounded-xl border border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#64597c] hover:text-rose-500 min-w-[38px] min-h-[38px] flex items-center justify-center"
                        aria-label="Delete prompt"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3d3357] dark:text-[#cbc1e6] leading-relaxed whitespace-pre-wrap">
                    {item.prompt}
                  </p>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
