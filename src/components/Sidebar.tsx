import { useEffect, useRef, useState } from 'react';
import { Check, MessageSquare, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Conversation } from '../types';
import { formatRelativeDay } from '../utils/time';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string;
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}

export function Sidebar({
  conversations,
  activeId,
  open,
  onClose,
  onNewChat,
  onSelect,
  onDelete,
  onRename,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId) inputRef.current?.select();
  }, [editingId]);

  const startRename = (c: Conversation) => {
    setEditingId(c.id);
    setDraft(c.title);
  };
  const commitRename = () => {
    if (editingId) onRename(editingId, draft);
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/30 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200/60 bg-white/70 backdrop-blur-xl transition-transform duration-300 dark:border-white/10 dark:bg-slate-900/70 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
              <GraduationCap />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Study Assistant
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Powered by Gemini
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/60 dark:hover:bg-white/10 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* New chat */}
        <div className="px-3">
          <button
            onClick={onNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:from-brand-600 hover:to-brand-700 hover:shadow-md"
          >
            <Plus size={16} />
            New chat
          </button>
        </div>

        {/* History */}
        <div className="scrollbar-thin mt-4 flex-1 overflow-y-auto px-2 pb-4">
          <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Recent
          </p>
          <ul className="mt-1 space-y-0.5">
            {conversations.map((c) => {
              const isActive = c.id === activeId;
              const isEditing = editingId === c.id;
              return (
                <li key={c.id}>
                  <div
                    className={`group flex items-center gap-2 rounded-lg px-2 py-2 transition-colors ${
                      isActive
                        ? 'bg-brand-500/10 text-brand-700 dark:text-brand-300'
                        : 'text-slate-600 hover:bg-slate-200/50 dark:text-slate-300 dark:hover:bg-white/5'
                    }`}
                  >
                    {isEditing ? (
                      <>
                        <input
                          ref={inputRef}
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename();
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="min-w-0 flex-1 rounded-md border border-brand-400/50 bg-white/80 px-2 py-1 text-sm text-slate-800 focus:outline-none dark:bg-slate-800 dark:text-slate-100"
                        />
                        <button
                          onClick={commitRename}
                          aria-label="Save name"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                        >
                          <Check size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => onSelect(c.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <MessageSquare
                            size={15}
                            className="shrink-0 opacity-60"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm">
                              {c.title}
                            </span>
                            <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                              {formatRelativeDay(c.updatedAt)}
                            </span>
                          </span>
                        </button>
                        <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={() => startRename(c)}
                            aria-label="Rename"
                            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-300/40 dark:hover:bg-white/10"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => onDelete(c.id)}
                            aria-label="Delete"
                            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-red-500/10 hover:text-red-500 dark:text-slate-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-slate-200/60 px-4 py-3 dark:border-white/10">
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Built with React, Vite & Gemini
          </p>
        </div>
      </aside>
    </>
  );
}

function GraduationCap() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}
