import { Bot, User } from 'lucide-react';
import type { Role } from '../types';

interface AvatarProps {
  role: Role;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
};
const iconMap = {
  sm: 15,
  md: 19,
  lg: 23,
};

export function Avatar({ role, size = 'md' }: AvatarProps) {
  const isAI = role === 'assistant';
  return (
    <div
      className={`${sizeMap[size]} flex shrink-0 items-center justify-center rounded-xl shadow-sm transition-transform hover:scale-105 ${
        isAI
          ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white'
          : 'bg-gradient-to-br from-slate-200 to-slate-300 text-slate-700 dark:from-slate-700 dark:to-slate-800 dark:text-slate-100'
      }`}
      aria-label={isAI ? 'AI assistant' : 'You'}
    >
      {isAI ? <Bot size={iconMap[size]} /> : <User size={iconMap[size]} />}
    </div>
  );
}
