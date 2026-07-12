import { useEffect, useRef, useState } from 'react';
import { useChat } from '../hooks/useChat';
import { useTheme } from '../hooks/useTheme';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';
import { ChatMessage } from '../components/ChatMessage';
import { ChatInput } from '../components/ChatInput';
import { EmptyState } from '../components/EmptyState';

export function ChatPage() {
  const {
    conversations,
    active,
    isStreaming,
    error,
    sendMessage,
    stop,
    newChat,
    selectChat,
    deleteChat,
    renameChat,
    retryLast,
  } = useChat();
  const { theme, toggle } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const userPinnedRef = useRef(false);

  // Auto-scroll to bottom on new content, unless user scrolled up
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (!userPinnedRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [active?.messages, isStreaming]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    userPinnedRef.current = distance > 120;
  };

  const handlePick = (prompt: string) => {
    sendMessage(prompt);
  };

  const hasMessages = (active?.messages.length ?? 0) > 0;

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-gradient-to-br from-brand-50 via-slate-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-brand-950">
      {/* Decorative gradient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-600/15" />
        <div className="absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-700/15" />
      </div>

      <Sidebar
        conversations={conversations}
        activeId={active?.id ?? ''}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={() => {
          newChat();
          setSidebarOpen(false);
        }}
        onSelect={(id) => {
          selectChat(id);
          setSidebarOpen(false);
        }}
        onDelete={deleteChat}
        onRename={renameChat}
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <Header
          theme={theme}
          onToggleTheme={toggle}
          onOpenSidebar={() => setSidebarOpen(true)}
          title={active?.title ?? 'New chat'}
        />

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="scrollbar-thin relative flex-1 overflow-y-auto"
        >
          {!hasMessages ? (
            <EmptyState onPick={handlePick} />
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-5 px-3 py-6 sm:px-6">
              {active.messages.map((m, idx) => (
                <ChatMessage
                  key={m.id}
                  message={m}
                  isStreaming={
                    isStreaming &&
                    idx === active.messages.length - 1 &&
                    m.role === 'assistant'
                  }
                  onRetry={retryLast}
                />
              ))}
              <div ref={bottomRef} className="h-1" />
            </div>
          )}
        </div>

        {error && (
          <div className="mx-auto w-full max-w-3xl px-3 sm:px-6">
            <div className="mb-2 rounded-xl border border-red-300/40 bg-red-50/80 px-3 py-2 text-xs text-red-600 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          </div>
        )}

        <ChatInput
          onSend={sendMessage}
          onStop={stop}
          isStreaming={isStreaming}
        />
      </div>
    </div>
  );
}
