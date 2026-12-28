import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Film,
  Image as ImageIcon,
  UserCircle2,
  BookOpen,
  PenTool,
  Type,
  FileVideo,
  Scissors,
  Hash,
  Wand2,
  Search,
} from 'lucide-react';
import { ActiveToolView, PromptCategory, PromptLanguage } from '../types';
import { CREATOR_TOOLS, TOOL_CATEGORIES } from '../data/tools';
import { VideoPromptStudio } from '../components/studios/VideoPromptStudio';
import { ImagePromptStudio } from '../components/studios/ImagePromptStudio';
import { CreatorToolStudio } from '../components/studios/CreatorToolStudio';

interface ToolsViewProps {
  activeTool: ActiveToolView;
  onSelectTool: (tool: ActiveToolView) => void;
  defaultLanguage: PromptLanguage;
  onCopy: (text: string, label?: string) => void;
  onSavePrompt: (payload: {
    title: string;
    prompt: string;
    negativePrompt?: string;
    category: PromptCategory;
    toolType: 'video' | 'image' | 'creator' | 'library';
    toolLabel: string;
    language: PromptLanguage;
    isFavorite: boolean;
    metadata?: Record<string, string>;
  }) => void;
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

export const ToolsView: React.FC<ToolsViewProps> = ({
  activeTool,
  onSelectTool,
  defaultLanguage,
  onCopy,
  onSavePrompt,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CREATOR_TOOLS.filter((tool) => {
      const catMatch = categoryFilter === 'All' || tool.category === categoryFilter;
      const textMatch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [categoryFilter, search]);

  const selectedToolDef = CREATOR_TOOLS.find((t) => t.id === activeTool);

  if (activeTool !== 'overview' && selectedToolDef) {
    return (
      <div className="space-y-6 bk-enter">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectTool('overview')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#5b5073] dark:text-[#b8acd4] hover:text-[#7c3aed] dark:hover:text-[#d8b4fe] min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            All AI Tools
          </button>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            {(['video', 'image', 'character', 'shorts-script', 'photo-edit'] as ActiveToolView[]).map((quickId) => {
              const label =
                quickId === 'video'
                  ? 'Video'
                  : quickId === 'image'
                  ? 'Image'
                  : quickId === 'character'
                  ? 'Character'
                  : quickId === 'shorts-script'
                  ? 'Shorts'
                  : 'Photo Edit';
              const active = activeTool === quickId;
              return (
                <button
                  key={quickId}
                  type="button"
                  onClick={() => onSelectTool(quickId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
                    active
                      ? 'bg-[#7c3aed] text-white'
                      : 'bg-[#ede8f7] dark:bg-[#171126] text-[#5b5073] dark:text-[#a89dc4] hover:text-[#18122b] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTool === 'video' && (
          <VideoPromptStudio
            defaultLanguage={defaultLanguage}
            onCopy={onCopy}
            onSavePrompt={onSavePrompt}
          />
        )}

        {activeTool === 'image' && (
          <ImagePromptStudio
            defaultLanguage={defaultLanguage}
            onCopy={onCopy}
            onSavePrompt={onSavePrompt}
          />
        )}

        {activeTool !== 'video' && activeTool !== 'image' && (
          <CreatorToolStudio
            tool={selectedToolDef}
            defaultLanguage={defaultLanguage}
            onCopy={onCopy}
            onSavePrompt={onSavePrompt}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 bk-enter">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18122b] dark:text-white">
          AI Creator Tools
        </h1>
        <p className="mt-1.5 text-sm text-[#64597c] dark:text-[#9c90b8]">
          Choose a specialized studio to generate structured prompts, scripts, bios, and editing instructions.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7c3aed] dark:text-[#c084fc] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tools..."
            className="w-full bk-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#18122b] dark:text-white placeholder:text-[#867aa3] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/60 min-h-[44px]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ede8f7] dark:bg-[#140e21] overflow-x-auto">
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-[#2a1f45] text-[#18122b] dark:text-white shadow-sm'
                  : 'text-[#64597c] dark:text-[#9c90b8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTools.map((tool) => {
          const Icon = TOOL_ICON_MAP[tool.id] || Wand2;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onSelectTool(tool.id)}
              className="bk-glass rounded-2xl p-5 text-left flex flex-col hover:border-[#7c3aed]/50 dark:hover:border-[#a855f7]/45 transition-all duration-150 group"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c084fc] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] text-[#6d6287] dark:text-[#8f84aa]">
                  {tool.isPromptOnly ? 'Prompt Studio' : 'Copy Writer'}
                </span>
              </div>
              <h2 className="mt-4 font-display text-base font-semibold text-[#18122b] dark:text-white group-hover:text-[#7c3aed] dark:group-hover:text-[#d8b4fe] transition-colors">
                {tool.name}
              </h2>
              <p className="mt-1.5 text-xs text-[#64597c] dark:text-[#9c90b8] leading-relaxed flex-1">
                {tool.shortDesc}
              </p>
              <p className="mt-4 pt-3 border-t border-[#e3dbf5] dark:border-[#a855f7]/12 text-xs text-[#64597c] dark:text-[#9c90b8]">
                {tool.category}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
