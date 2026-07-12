import { useCallback, useEffect, useRef, useState } from 'react';
import type { Conversation, Message } from '../types';
import { generateResponse } from '../services/gemini';
import { uid } from '../utils/time';
import { useLocalStorage } from './useLocalStorage';

function makeConversation(title = 'New chat'): Conversation {
  const now = Date.now();
  return { id: uid(), title, messages: [], createdAt: now, updatedAt: now };
}

function deriveTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  return clean.length > 38 ? `${clean.slice(0, 38)}…` : clean || 'New chat';
}

export function useChat() {
  const [conversations, setConversations] = useLocalStorage<Conversation[]>(
    'study-conversations',
    [makeConversation()],
  );
  const [activeId, setActiveId] = useLocalStorage<string>(
    'study-active-id',
    conversations[0]?.id ?? '',
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const active =
    conversations.find((c) => c.id === activeId) ?? conversations[0];

  const updateConversation = useCallback(
    (id: string, updater: (c: Conversation) => Conversation) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? updater(c) : c)),
      );
    },
    [setConversations],
  );

  // Reveal an assistant reply word-by-word to simulate typing.
  const revealText = useCallback(
    (convoId: string, placeholderId: string, full: string) => {
      const words = full.split(/(\s+)/);
      const step = Math.max(1, Math.ceil(words.length / 60));
      let i = 0;
      const reveal = () => {
        i = Math.min(words.length, i + step);
        const partial = words.slice(0, i).join('');
        updateConversation(convoId, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === placeholderId ? { ...m, content: partial } : m,
          ),
        }));
        if (i < words.length) {
          window.setTimeout(reveal, 18);
        } else {
          setIsStreaming(false);
        }
      };
      window.setTimeout(reveal, 18);
    },
    [updateConversation],
  );

  const newChat = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    const convo = makeConversation();
    setConversations((prev) => [convo, ...prev]);
    setActiveId(convo.id);
    setError(null);
  }, [setConversations, setActiveId]);

  const selectChat = useCallback(
    (id: string) => {
      if (abortRef.current) abortRef.current.abort();
      setActiveId(id);
      setError(null);
    },
    [setActiveId],
  );

  const deleteChat = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (next.length === 0) {
          const fresh = makeConversation();
          setActiveId(fresh.id);
          return [fresh];
        }
        if (id === activeId) setActiveId(next[0].id);
        return next;
      });
    },
    [setConversations, setActiveId, activeId],
  );

  const renameChat = useCallback(
    (id: string, title: string) => {
      updateConversation(id, (c) => ({ ...c, title: title.trim() || c.title }));
    },
    [updateConversation],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || isStreaming) return;

      const convoId = active?.id;
      if (!convoId) return;

      const userMsg: Message = {
        id: uid(),
        role: 'user',
        content,
        createdAt: Date.now(),
      };

      const isFirst = (active?.messages.length ?? 0) === 0;
      updateConversation(convoId, (c) => ({
        ...c,
        title: isFirst ? deriveTitle(content) : c.title,
        messages: [...c.messages, userMsg],
        updatedAt: Date.now(),
      }));

      setIsStreaming(true);
      setError(null);

      const controller = new AbortController();
      abortRef.current = controller;

      const history = [...(active?.messages ?? []), userMsg];

      const placeholderId = uid();
      updateConversation(convoId, (c) => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: placeholderId,
            role: 'assistant',
            content: '',
            createdAt: Date.now(),
          },
        ],
      }));

      const result = await generateResponse(history, controller.signal);

      if (result.error) {
        updateConversation(convoId, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === placeholderId
              ? {
                  ...m,
                  content: result.error ?? 'Something went wrong.',
                  error: true,
                }
              : m,
          ),
        }));
        setError(result.error);
        setIsStreaming(false);
      } else {
        revealText(convoId, placeholderId, result.text);
      }
    },
    [active, isStreaming, updateConversation, revealText],
  );

  const stop = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setIsStreaming(false);
  }, []);

  const retryLast = useCallback(async () => {
    if (!active || isStreaming) return;
    const lastUser = [...active.messages]
      .reverse()
      .find((m) => m.role === 'user' && !m.error);
    if (!lastUser) return;
    const idx = active.messages.findIndex((m) => m.id === lastUser.id);
    const trimmed = active.messages.slice(0, idx + 1);
    updateConversation(active.id, (c) => ({ ...c, messages: trimmed }));

    setIsStreaming(true);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const placeholderId = uid();
    updateConversation(active.id, (c) => ({
      ...c,
      messages: [
        ...c.messages,
        { id: placeholderId, role: 'assistant', content: '', createdAt: Date.now() },
      ],
    }));

    const result = await generateResponse(trimmed, controller.signal);
    if (result.error) {
      updateConversation(active.id, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === placeholderId
            ? { ...m, content: result.error ?? 'Error', error: true }
            : m,
        ),
      }));
      setError(result.error);
      setIsStreaming(false);
    } else {
      revealText(active.id, placeholderId, result.text);
    }
  }, [active, isStreaming, updateConversation, revealText]);

  // Cleanup on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  return {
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
  };
}
