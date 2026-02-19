'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { IQPanelView } from '@synteraiq/design-system';
import { BookOpen, Loader2 } from 'lucide-react';

const USER_MANUAL_URL = '/documentation/user-manual.md';

export function DocumentationView() {
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(USER_MANUAL_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load documentation');
        return res.text();
      })
      .then(setContent)
      .catch(() => setError('Could not load documentation. Please try again later.'));
  }, []);

  if (error) {
    return (
      <IQPanelView inputPlaceholder="Search documentation…">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-destructive">{error}</p>
        </div>
      </IQPanelView>
    );
  }

  if (content === null) {
    return (
      <IQPanelView inputPlaceholder="Search documentation…">
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin mb-4" />
          <p>Loading documentation…</p>
        </div>
      </IQPanelView>
    );
  }

  return (
    <IQPanelView inputPlaceholder="Search documentation…">
      <div className="max-w-4xl mx-auto pb-12">
        <div className="flex items-center gap-2 text-muted-foreground mb-6">
          <BookOpen className="h-5 w-5" />
          <span className="text-sm">SynteraIQ User Manual</span>
        </div>
        <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-h2:mt-8 prose-h2:border-b prose-h2:border-border prose-h2:pb-2 prose-h3:mt-6 prose-table:text-sm">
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
            {content}
          </ReactMarkdown>
        </article>
      </div>
    </IQPanelView>
  );
}
