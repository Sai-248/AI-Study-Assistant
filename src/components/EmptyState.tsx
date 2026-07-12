import { GraduationCap, Sparkles, BookOpen, ListChecks, Lightbulb } from 'lucide-react';

const suggestions = [
  {
    icon: BookOpen,
    title: 'Explain a concept',
    prompt: 'Explain quantum entanglement like I’m a high school student.',
  },
  {
    icon: ListChecks,
    title: 'Create a study plan',
    prompt: 'Create a 7-day study plan for my upcoming biology exam.',
  },
  {
    icon: Lightbulb,
    title: 'Summarize a topic',
    prompt: 'Summarize the key causes of World War II in bullet points.',
  },
  {
    icon: Sparkles,
    title: 'Solve step-by-step',
    prompt: 'Solve: 3x² + 14x - 5 = 0. Show every step.',
  },
];

interface EmptyStateProps {
  onPick: (prompt: string) => void;
}

export function EmptyState({ onPick }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30 animate-pulse-soft">
        <GraduationCap size={32} />
      </div>
      <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">
        Your AI Study Assistant
      </h2>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        Ask anything — get clear, structured answers with markdown formatting.
        Pick a starter prompt below or type your own question.
      </p>

      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {suggestions.map(({ icon: Icon, title, prompt }) => (
          <button
            key={title}
            onClick={() => onPick(prompt)}
            className="group flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/50 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-brand-300/60 hover:bg-white/80 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:hover:border-brand-500/40 dark:hover:bg-white/10"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 transition-colors group-hover:bg-brand-500/20 dark:text-brand-300">
              <Icon size={18} />
            </span>
            <span>
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                {title}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {prompt}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
