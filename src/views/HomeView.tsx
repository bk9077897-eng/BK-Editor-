import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  Copy,
  Heart,
  Film,
  Image as ImageIcon,
  UserCircle2,
  PenTool,
  Type,
  Hash,
  FileVideo,
  Scissors,
  Wand2,
  BookOpen,
} from 'lucide-react';
import {
  ActiveToolView,
  LibraryPrompt,
  SavedPromptItem,
} from '../types';
import { CREATOR_TOOLS } from '../data/tools';
import { CURATED_PROMPTS } from '../data/promptCatalog';
import { STUDIO_ASSETS } from '../data/assets';
import { StudioImage } from '../components/StudioImage';

interface HomeViewProps {
  recentPrompts: SavedPromptItem[];
  onOpenTool: (toolId: ActiveToolView) => void;
  onOpenExplore: (category?: string) => void;
  onCopyPrompt: (text: string, label?: string) => void;
  onSaveLibraryPrompt: (item: LibraryPrompt) => void;
  isPromptFavorited: (title: string, prompt: string) => boolean;
}

const TOOL_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  video: Film,
  image: ImageIcon,
  character: UserCircle2,
  story: BookOpen,
  thumbnail: ImageIcon,
  logo: PenTool,
  'instagram-bio': Type,
  'youtube-desc': FileVideo,
  'shorts-script': Scissors,
  caption: Type,
  hashtag: Hash,
  'photo-edit': Wand2,
};

export const HomeView: React.FC<HomeViewProps> = ({
  recentPrompts,
  onOpenTool,
  onOpenExplore,
  onCopyPrompt,
  onSaveLibraryPrompt,
  isPromptFavorited,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return CREATOR_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const trendingPrompts = useMemo(
    () => CURATED_PROMPTS.filter((p) => p.isTrending).slice(0, 4),
    []
  );

  const featuredCards = [
    {
      id: 'video' as ActiveToolView,
      kicker: 'Video Studio',
      title: 'AI Video Prompt Generator',
      desc: 'Text-to-video, image-to-video, camera moves, scene-by-scene direction, and Hindi or English output.',
      image: STUDIO_ASSETS.videoCard,
      cta: 'Open Video Studio',
    },
    {
      id: 'image' as ActiveToolView,
      kicker: 'Image Studio',
      title: 'AI Image Prompt Generator',
      desc: 'Portraits, 3D renders, product photography, fashion, anime, and background replacement prompts.',
      image: STUDIO_ASSETS.imageCard,
      cta: 'Open Image Studio',
    },
    {
      id: 'character' as ActiveToolView,
      kicker: 'Character Design',
      title: 'Character Prompt Generator',
      desc: 'Consistent silhouettes, wardrobe specs, lighting direction, and signature traits for original characters.',
      image: STUDIO_ASSETS.characterCard,
      cta: 'Create Character',
    },
  ];

  const featuredCreatorTools = CREATOR_TOOLS.filter(
    (t) => !['video', 'image', 'character'].includes(t.id)
  ).slice(0, 6);

  return (
    <div className="space-y-10 bk-enter">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#d6c9f2] dark:border-[#a855f7]/25 bg-[#0a0712] bk-card-glow min-h-[280px] sm:min-h-[320px] flex items-end">
        <StudioImage
          src={STUDIO_ASSETS.hero}
          alt="BK EDITOR futuristic glass studio"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06040b] via-[#06040b]/70 to-[#06040b]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06040b]/90 via-[#06040b]/45 to-transparent" />

        <div className="relative z-10 w-full p-6 sm:p-8 lg:p-10 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#c4b5fd]">
            Welcome to BK EDITOR
          </p>
          <h1
            className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            Create Beyond Imagination
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#d8cef2] leading-relaxed max-w-xl">
            Craft production-ready AI video prompts, image direction, character sheets, and social scripts. Prompts are written by AI for use in external image and video rendering platforms.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenTool('video')}
              className="bk-purple-btn rounded-xl px-5 py-2.5 text-sm inline-flex items-center gap-2 min-h-[44px] whitespace-nowrap"
            >
              Start Video Prompt
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenTool('image')}
              className="rounded-xl border border-white/25 bg-white/10 backdrop-blur-md px-5 py-2.5 text-sm font-medium text-white hover:bg-white/15 transition-colors min-h-[44px] whitespace-nowrap"
            >
              Image Prompts
            </button>
          </div>
        </div>
      </section>

      {/* Search AI Tools */}
      <section className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search AI tools — video, portrait, character, thumbnail, shorts script..."
            className="w-full bk-glass rounded-2xl pl-11 pr-4 py-3.5 text-sm text-[#18122b] dark:text-[#f5f3ff] placeholder:text-[#7c7194] dark:placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[48px]"
            aria-label="Search AI tools"
          />
        </div>

        {searchQuery.trim() && (
          <div className="bk-glass rounded-2xl p-4">
            {filteredTools.length === 0 ? (
              <p className="text-sm text-[#64597c] dark:text-[#a89dc4]">
                No tools match “{searchQuery}”. Try “video”, “logo”, “bio”, or “editing”.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {filteredTools.map((tool) => {
                  const Icon = TOOL_ICON_MAP[tool.id] || Wand2;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onOpenTool(tool.id)}
                      className="flex items-start gap-3 rounded-xl p-3 text-left hover:bg-[#7c3aed]/10 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#18122b] dark:text-[#f5f3ff] truncate">
                          {tool.name}
                        </p>
                        <p className="text-xs text-[#64597c] dark:text-[#a89dc4] line-clamp-1 mt-0.5">
                          {tool.category}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Quick Mode Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Text to Video', tool: 'video' as ActiveToolView, sub: 'Motion & scenes' },
            { label: 'Text to Image', tool: 'image' as ActiveToolView, sub: 'Portraits & art' },
            { label: 'Shorts Script', tool: 'shorts-script' as ActiveToolView, sub: 'Reels & hooks' },
            { label: 'Photo Edit Prompt', tool: 'photo-edit' as ActiveToolView, sub: 'Relight & swap' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onOpenTool(item.tool)}
              className="bk-glass rounded-2xl p-4 text-left hover:border-[#7c3aed]/50 dark:hover:border-[#a855f7]/45 transition-all duration-150 group"
            >
              <p className="text-sm font-semibold text-[#18122b] dark:text-[#f5f3ff] group-hover:text-[#7c3aed] dark:group-hover:text-[#c084fc] transition-colors">
                {item.label}
              </p>
              <p className="mt-1 text-xs text-[#64597c] dark:text-[#9c90b8]">{item.sub}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Primary Featured Prompt Studios */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18122b] dark:text-white">
              Core Prompt Studios
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#64597c] dark:text-[#9c90b8]">
              Generate structured prompts in English or Hindi tailored to modern AI generators.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTool('overview')}
            className="text-xs font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline whitespace-nowrap shrink-0"
          >
            All 12 tools
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {featuredCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onOpenTool(card.id)}
              className="bk-glass rounded-2xl overflow-hidden text-left flex flex-col hover:border-[#7c3aed]/50 dark:hover:border-[#a855f7]/50 transition-all duration-200 group"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0916]">
                <StudioImage
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090612]/80 via-transparent to-transparent" />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs text-[#7c3aed] dark:text-[#c084fc] font-medium">
                  {card.kicker}
                </span>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#18122b] dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs text-[#64597c] dark:text-[#a89dc4] leading-relaxed flex-1">
                  {card.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d28d9] dark:text-[#d8b4fe]">
                  {card.cta}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trending AI Prompts */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18122b] dark:text-white">
              Trending AI Prompts
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#64597c] dark:text-[#9c90b8]">
              Copy proven directions or save them straight to your collection.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore('Trending')}
            className="text-xs font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline whitespace-nowrap shrink-0"
          >
            Explore library
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trendingPrompts.map((item) => {
            const fav = isPromptFavorited(item.title, item.prompt);
            return (
              <article key={item.id} className="bk-glass rounded-2xl p-5 flex flex-col">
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
                    <h3 className="mt-1 text-base font-semibold text-[#18122b] dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSaveLibraryPrompt(item)}
                    className={`p-2 rounded-xl border transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 ${
                      fav
                        ? 'border-[#a855f7]/50 bg-[#a855f7]/15 text-[#7c3aed] dark:text-[#d8b4fe]'
                        : 'border-[#e3dbf5] dark:border-[#a855f7]/15 text-[#64597c] dark:text-[#9c90b8] hover:text-[#7c3aed] dark:hover:text-[#c084fc]'
                    }`}
                    aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-[#3d3357] dark:text-[#cbc1e6] leading-relaxed line-clamp-3 flex-1">
                  {item.prompt}
                </p>

                <div className="mt-4 pt-3 border-t border-[#e3dbf5] dark:border-[#a855f7]/12 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#6d6287] dark:text-[#8f84aa]">
                    {item.modelHint}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopyPrompt(item.prompt, 'Prompt copied')}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#6d28d9] dark:text-[#d8b4fe] hover:bg-[#7c3aed]/12 transition-colors min-h-[36px]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recently Generated Prompts */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18122b] dark:text-white">
            Recently Generated Prompts
          </h2>
          {recentPrompts.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenExplore()}
              className="text-xs font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline whitespace-nowrap shrink-0"
            >
              View history
            </button>
          )}
        </div>

        {recentPrompts.length === 0 ? (
          <div className="bk-glass rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#18122b] dark:text-white">
                Your studio history is ready
              </h3>
              <p className="mt-1 text-xs text-[#64597c] dark:text-[#9c90b8] max-w-md leading-relaxed">
                Generate your first video, image, or creator script prompt and it will automatically appear here for quick copy and reuse.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTool('video')}
              className="bk-purple-btn rounded-xl px-4 py-2.5 text-xs whitespace-nowrap shrink-0 min-h-[42px]"
            >
              Generate First Prompt
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentPrompts.slice(0, 4).map((item) => (
              <div key={item.id} className="bk-glass rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-[#64597c] dark:text-[#9c90b8] truncate">
                    <span>{item.toolLabel}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{item.language}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onCopyPrompt(item.prompt, 'Prompt copied')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
                <h3 className="text-sm font-semibold text-[#18122b] dark:text-white truncate">
                  {item.title}
                </h3>
                <p className="text-xs text-[#4b3f66] dark:text-[#b8acd4] line-clamp-2 leading-relaxed">
                  {item.prompt}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Featured Creator Tools */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#18122b] dark:text-white">
            Featured Creator Tools
          </h2>
          <button
            type="button"
            onClick={() => onOpenTool('overview')}
            className="text-xs font-medium text-[#7c3aed] dark:text-[#c084fc] hover:underline whitespace-nowrap shrink-0"
          >
            Browse suite
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredCreatorTools.map((tool) => {
            const Icon = TOOL_ICON_MAP[tool.id] || Wand2;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="bk-glass rounded-2xl p-5 text-left hover:border-[#7c3aed]/50 dark:hover:border-[#a855f7]/45 transition-all duration-150 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/14 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-[#18122b] dark:text-white group-hover:text-[#7c3aed] dark:group-hover:text-[#d8b4fe] transition-colors">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-xs text-[#64597c] dark:text-[#9c90b8] leading-relaxed line-clamp-2">
                  {tool.shortDesc}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
