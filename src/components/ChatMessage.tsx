import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { Message } from '../types';
import { Avatar } from './Avatar';
import { MarkdownRenderer } from './MarkdownRenderer';
import { TypingIndicator } from './TypingIndicator';
import { formatTime } from '../utils/time';

interface ChatMessageProps {
  message: Message;
  isStreaming: boolean;
  onRetry: () => void;
}

export function ChatMessage({ message, isStreaming, onRetry }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isThinking =
    message.role === 'assistant' && isStreaming && !message.content && !message.error;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className={`group flex w-full animate-fade-in gap-3 px-1 sm:gap-4 ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      <Avatar role={message.role} />

      <div
        className={`flex min-w-0 max-w-[85%] flex-col gap-1 sm:max-w-[78%] ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-2xl px-4 py-3 shadow-sm transition-all ${
            isUser
              ? 'rounded-tr-md bg-gradient-to-br from-brand-500 to-brand-600 text-white'
              : message.error
                ? 'rounded-tl-md border border-red-300/50 bg-red-50/80 text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300'
                : 'rounded-tl-md glass-strong text-slate-800 dark:text-slate-100'
          }`}
        >
          {isThinking ? (
            <TypingIndicator />
          ) : isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>

        <div
          className={`flex items-center gap-2 px-1 text-[11px] text-slate-400 dark:text-slate-500 ${
            isUser ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <span>{formatTime(message.createdAt)}</span>
          {!isUser && !isThinking && message.content && (
            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={handleCopy}
                aria-label="Copy response"
                className="flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-emerald-500" />
                    <span className="text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
              {message.error && (
                <button
                  onClick={onRetry}
                  aria-label="Retry"
                  className="flex items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-slate-200/60 dark:hover:bg-white/10"
                >
                  <RotateCcw size={12} />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
