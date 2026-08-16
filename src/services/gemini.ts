import type { GeminiResponse, Message } from '../types';

const SYSTEM_PROMPT =
  'You are an expert AI Study Assistant. You help students understand concepts, summarize material, create study plans, explain problems step-by-step, and answer academic questions clearly. Use markdown formatting (headings, lists, bold, code blocks) to make answers easy to read. Be concise but thorough.';

interface GeminiPart {
  text: string;
}
interface GeminiCandidate {
  content?: { parts?: GeminiPart[] };
}
interface GeminiResponseBody {
  candidates?: GeminiCandidate[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

export async function generateResponse(
  messages: Message[],
  signal?: AbortSignal,
): Promise<GeminiResponse> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return {
      text: '',
      error:
        'Missing Gemini API key. Add VITE_GEMINI_API_KEY to your environment variables.',
    };
  }

  const model = import.meta.env.VITE_GEMINI_MODEL ?? 'gemini-3.6-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      }),
    });

    const data: GeminiResponseBody = await res.json();
    if (!res.ok) {
      return {
        text: '',
        error: data.error?.message ?? `Request failed (${res.status})`,
      };
    }

    if (data.promptFeedback?.blockReason) {
      return { text: '', error: `Blocked: ${data.promptFeedback.blockReason}` };
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (!text) {
      return { text: '', error: 'No response returned from the model.' };
    }
    return { text };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { text: '', error: 'Cancelled' };
    }
    return {
      text: '',
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}
