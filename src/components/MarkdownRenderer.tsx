import { useMemo } from 'react';
import { renderMarkdown } from '../utils/markdown';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const html = useMemo(() => renderMarkdown(content), [content]);
  return (
    <div className="md-body" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
