import React, { useMemo, useState } from 'react';
import { Copy, Heart, Search, Trash2, Compass } from 'lucide-react';
import { SavedPromptItem } from '../types';

interface FavoritesViewProps {
  prompts: SavedPromptItem[];
  onCopy: (text: string, label?: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  onGoExplore: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  prompts,
  onCopy,
  onToggleFavorite,
  onDeletePrompt,
  onGoExplore,
}) => {
  const [viewMode, setViewMode] = useState<'favorites' | 'generated'>('favorites');
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prompts.filter((p) => {
      const modeMatch = viewMode === 'favorites' ? p.isFavorite : p.toolType !== 'library';
      const textMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.toolLabel.toLowerCase().includes(q);
      return modeMatch && textMatch;
    });
  }, [prompts, viewMode, search]);

  const favCount = prompts.filter((p) => p.isFavorite).length;
  const genCount = prompts.filter((p) => p.toolType !== 'library').length;

  return (
    <div className="space-y-6 bk-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18122b] dark:text-white">
            Favorites & Saved
          </h1>
          <p className="mt-1.5 text-sm text-[#64597c] dark:text-[#9c90b8]">
            Manage your starred prompts and everything you have generated.
          </p>
        </div>

        <div className="flex rounded-xl p-1 bg-[#ede8f7] dark:bg-[#140e21] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('favorites')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
              viewMode === 'favorites'
                ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                : 'text-[#64597c] dark:text-[#9c90b8]'
            }`}
          >
            My Favorites (<span className="tabular-nums">{favCount}</span>)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('generated')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
              viewMode === 'generated'
                ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                : 'text-[#64597c] dark:text-[#9c90b8]'
            }`}
          >
            Generated (<span className="tabular-nums">{genCount}</span>)
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search saved prompts..."
          className="w-full bk-glass rounded-xl pl-10 pr-4 py-3 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[46px]"
        />
      </div>

      {items.length === 0 ? (
        <div className="bk-glass rounded-3xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#7c3aed]/14 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-[#18122b] dark:text-white">
              {viewMode === 'favorites' ? 'No favorite prompts yet' : 'No generated prompts yet'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#64597c] dark:text-[#9c90b8] max-w-md mx-auto">
              Save standout directions from the Prompt Library or any AI Tool Studio to keep them ready here.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoExplore}
            className="bk-purple-btn rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-2 min-h-[42px]"
          >
            <Compass className="w-4 h-4" />
            Explore Prompt Library
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <article key={item.id} className="bk-glass rounded-2xl p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#64597c] dark:text-[#9c90b8]">
                    <span>{item.category}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.toolLabel}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.language}</span>
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#18122b] dark:text-white">
                    {item.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    className={`p-2 rounded-xl border min-w-[38px] min-h-[38px] flex items-center justify-center ${
                      item.isFavorite
                        ? 'border-[#a855f7]/50 bg-[#a855f7]/15 text-[#7c3aed] dark:text-[#d8b4fe]'
                        : 'border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#64597c] dark:text-[#9c90b8]'
                    }`}
                    aria-label={item.isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
                  >
                    <Heart className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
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

              <p className="mt-3 text-xs sm:text-sm text-[#3d3357] dark:text-[#cbc1e6] leading-relaxed flex-1 whitespace-pre-wrap line-clamp-5">
                {item.prompt}
              </p>

              <div className="mt-4 pt-3 border-t border-[#e3dbf5] dark:border-[#a855f7]/12 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6d6287] dark:text-[#8f84aa] tabular-nums">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(item.prompt, 'Prompt copied')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#6d28d9] dark:text-[#d8b4fe] hover:bg-[#7c3aed]/12 min-h-[36px]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
