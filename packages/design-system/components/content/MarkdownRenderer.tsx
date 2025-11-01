import { ReactElement } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { cn } from "../../utils/cn";

interface MarkdownRendererProps {
  markdown: string;
  className?: string;
}

export const MarkdownRenderer = ({
  markdown,
  className
}: MarkdownRendererProps): ReactElement => {
  // Pre-process markdown to ensure proper formatting
  let processedMarkdown = markdown;
  
  // Don't process divider lines
  processedMarkdown = processedMarkdown.replace(/={3,}/g, '---');
  
  // Fix indented sub-items to render as nested lists
  processedMarkdown = processedMarkdown.replace(/^  - /gm, '    - ');
  
  // Clean up multiple consecutive newlines but preserve paragraph breaks
  processedMarkdown = processedMarkdown.replace(/\n{3,}/g, '\n\n');
  
  // Remove leading newline if present
  processedMarkdown = processedMarkdown.trimStart();

  return (
    <div className={cn("prose prose-sm max-w-none prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground", className)}>
      <ReactMarkdown
        rehypePlugins={[rehypeRaw]}
        remarkPlugins={[]}
        components={{
          // Headings
          h1: ({ children, ...props }) => (
            <h1 className="text-xl font-bold mb-3 mt-4 first:mt-0 text-foreground" {...props}>
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="text-lg font-semibold mb-2 mt-3 first:mt-0 text-foreground" {...props}>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="text-base font-semibold mb-2 mt-4 first:mt-0 text-foreground" {...props}>
              {children}
            </h3>
          ),
          h4: ({ children, ...props }) => (
            <h4 className="text-sm font-medium mb-1 mt-2 first:mt-0 text-foreground" {...props}>
              {children}
            </h4>
          ),
          h5: ({ children, ...props }) => (
            <h5 className="text-sm font-medium mb-1 mt-2 first:mt-0 text-foreground" {...props}>
              {children}
            </h5>
          ),
          h6: ({ children, ...props }) => (
            <h6 className="text-sm font-medium mb-1 mt-2 first:mt-0 text-muted-foreground" {...props}>
              {children}
            </h6>
          ),

          // Paragraphs
          p: ({ children, ...props }) => (
            <p className="mb-3 last:mb-0 leading-relaxed text-sm text-foreground" {...props}>
              {children}
            </p>
          ),

          // Bold text
          strong: ({ children, ...props }) => (
            <strong className="font-semibold text-foreground" {...props}>
              {children}
            </strong>
          ),

          // Italic text
          em: ({ children, ...props }) => (
            <em className="italic" {...props}>
              {children}
            </em>
          ),

          // Lists
          ul: ({ children, ...props }) => (
            <ul className="list-disc pl-5 mb-3 space-y-1.5 marker:text-muted-foreground" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className="list-decimal pl-5 mb-3 space-y-1.5 marker:text-muted-foreground" {...props}>
              {children}
            </ol>
          ),
          li: ({ children, ...props }) => (
            <li className="leading-relaxed text-sm pl-1" {...props}>
              {children}
            </li>
          ),

          // Line breaks
          br: ({ ...props }) => <br {...props} />,

          // Links
          a: ({ href, children, ...props }) => {
            // Don't open internal links in new windows
            const isExternal = href?.startsWith('http') || href?.startsWith('//');
            return (
              <a
                href={href}
                className="text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },

          // Blockquotes
          blockquote: ({ children, ...props }) => (
            <blockquote
              className="border-l-4 border-muted-foreground/30 pl-4 my-3 italic text-muted-foreground"
              {...props}
            >
              {children}
            </blockquote>
          ),

          // Code blocks
          pre: ({ children, ...props }) => (
            <pre
              className="bg-muted rounded-md p-3 overflow-x-auto mb-3 text-xs font-mono border"
              {...props}
            >
              {children}
            </pre>
          ),

          // Inline code
          code: ({ className, children, ...props }) => {
            // Check if it's part of a code block (has language class)
            const isCodeBlock = className?.includes('language-');

            if (isCodeBlock) {
              return (
                <code className={cn("text-xs font-mono", className)} {...props}>
                  {children}
                </code>
              );
            }

            // Inline code
            return (
              <code
                className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono border"
                {...props}
              >
                {children}
              </code>
            );
          },

          // Horizontal rule
          hr: ({ ...props }) => (
            <hr className="my-4 border-t-2 border-border/50" {...props} />
          ),

          // Tables
          table: ({ children, ...props }) => (
            <div className="overflow-x-auto mb-3">
              <table className="min-w-full divide-y divide-border text-xs" {...props}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children, ...props }) => (
            <thead className="bg-muted/50" {...props}>
              {children}
            </thead>
          ),
          tbody: ({ children, ...props }) => (
            <tbody className="divide-y divide-border" {...props}>
              {children}
            </tbody>
          ),
          tr: ({ children, ...props }) => (
            <tr {...props}>
              {children}
            </tr>
          ),
          th: ({ children, ...props }) => (
            <th className="px-3 py-2 text-left text-xs font-medium" {...props}>
              {children}
            </th>
          ),
          td: ({ children, ...props }) => (
            <td className="px-3 py-2 text-xs" {...props}>
              {children}
            </td>
          ),

          // Images
          img: ({ src, alt, ...props }) => (
            <img
              src={src}
              alt={alt || ""}
              className="max-w-full h-auto rounded-md my-3"
              loading="lazy"
              {...props}
            />
          ),

          // Strikethrough
          del: ({ children, ...props }) => (
            <del className="line-through text-muted-foreground" {...props}>
              {children}
            </del>
          ),

          // Task lists (GitHub-style checkboxes)
          input: ({ type, checked, ...props }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  disabled
                  className="mr-2 h-3 w-3 rounded border-muted-foreground"
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
        }}
      >
        {processedMarkdown}
      </ReactMarkdown>
    </div>
  );
};

