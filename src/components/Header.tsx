import { Menu, Sparkles } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import type { Theme } from '../hooks/useTheme';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSidebar: () => void;
  title: string;
}

export function Header({ theme, onToggleTheme, onOpenSidebar, title }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200/60 bg-white/60 px-3 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/60 bg-white/60 text-slate-700 transition-colors hover:bg-white/90 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <h1 className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            <Sparkles size={15} className="shrink-0 text-brand-500" />
            <span className="truncate">{title}</span>
          </h1>
        </div>
      </div>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </header>
  );
}
