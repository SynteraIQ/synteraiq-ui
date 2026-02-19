'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { Loader2 } from 'lucide-react';

const DOCS_BASE = '/docs';

function parseFrontmatter(raw: string): { body: string; title?: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { body: raw };
  const fm = match[1];
  const body = match[2];
  const titleMatch = fm.match(/title:\s*["']?([^"'\r\n]+)["']?/);
  const title = titleMatch ? titleMatch[1].trim() : undefined;
  return { body, title };
}

function slugToPath(slug: string[] | undefined): string {
  if (!slug || slug.length === 0) return '';
  if (slug.length === 1) return `${slug[0]}/index`;
  return slug.join('/');
}

export default function DocArticlePage() {
  const params = useParams();
  const slug = params.slug as string[] | undefined;
  const [content, setContent] = useState<{ body: string; title?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const path = slugToPath(slug);

  const load = useCallback(async () => {
    if (!path) return;
    setError(null);
    const urlsToTry = [
      `${DOCS_BASE}/${path}.md`,
      ...(path.endsWith('/index') ? [] : [`${DOCS_BASE}/${path}/index.md`]),
    ];
    let lastErr: Error | null = null;
    for (const url of urlsToTry) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const text = await res.text();
          setContent(parseFrontmatter(text));
          return;
        }
      } catch (e) {
        lastErr = e as Error;
      }
    }
    setError('Page not found.');
    setContent(null);
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  if (error || (path && !content)) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        {error ? (
          <p className="text-destructive">{error}</p>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading…</span>
          </div>
        )}
      </div>
    );
  }

  if (!content) return null;

  return (
    <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-h2:mt-8 prose-h2:border-b prose-h2:border-border prose-h2:pb-2 prose-h3:mt-6 prose-table:text-sm">
      {content.title && (
        <h1 className="text-2xl font-bold mb-6">{content.title}</h1>
      )}
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={{
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              className="text-primary hover:underline"
              {...props}
            >
              {children}
            </a>
          ),
        }}
      >
        {content.body}
      </ReactMarkdown>
    </article>
  );
}
