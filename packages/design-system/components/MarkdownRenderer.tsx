import { ReactElement } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { cn } from "../utils/cn";

interface MarkdownRendererProps {
  markdown: string;
  className?: string;
}

export const MarkdownRenderer = ({
  markdown,
  className
}: MarkdownRendererProps): ReactElement => {
  return (
    <div className={cn("", className)}>
      <ReactMarkdown
        rehypePlugins={[rehypeRaw]}
        components={{
          // Headings
          h1: ({ children, ...props }) => (
            <h1 className="text-2xl font-bold mb-4 mt-6 first:mt-0 " {...props}>
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="text-xl font-semibold mb-3 mt-5 first:mt-0 " {...props}>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="text-lg font-medium mb-2 mt-4 first:mt-0 " {...props}>
              {children}
            </h3>
          ),
          h4: ({ children, ...props }) => (
            <h4 className="text-base font-medium mb-2 mt-3 first:mt-0 " {...props}>
              {children}
            </h4>
          ),
          h5: ({ children, ...props }) => (
            <h5 className="text-sm font-medium mb-1 mt-2 first:mt-0 " {...props}>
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
            <p className="mb-4 last:mb-0 leading-relaxed " {...props}>
              {children}
            </p>
          ),

          // Bold text
          strong: ({ children, ...props }) => (
            <strong className="font-semibold " {...props}>
              {children}
            </strong>
          ),

          // Italic text
          em: ({ children, ...props }) => (
            <em className="italic" {...props}>
              {children}
            </em>
          ),


          li: ({ children, ...props }) => (
            <li className="" {...props}>
              <span className="ml-1">{children}</span>
            </li>
          ),

          // Links
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              className="text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            >
              {children}
            </a>
          ),

          // Blockquotes
          blockquote: ({ children, ...props }) => (
            <blockquote
              className="border-l-4 border-muted-foreground/30 pl-4 my-4 italic text-muted-foreground"
              {...props}
            >
              {children}
            </blockquote>
          ),

          // Code blocks
          pre: ({ children, ...props }) => (
            <pre
              className="bg-muted rounded-md p-4 overflow-x-auto mb-4 text-sm font-mono"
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
                <code className={cn("text-sm font-mono", className)} {...props}>
                  {children}
                </code>
              );
            }

            // Inline code
            return (
              <code
                className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono "
                {...props}
              >
                {children}
              </code>
            );
          },

          // Horizontal rule
          hr: ({ ...props }) => (
            <hr className="my-6 border-border" {...props} />
          ),

          // Tables
          table: ({ children, ...props }) => (
            <div className="overflow-x-auto mb-4">
              <table className="min-w-full divide-y divide-border" {...props}>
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
            <th className="px-4 py-2 text-left text-sm font-medium " {...props}>
              {children}
            </th>
          ),
          td: ({ children, ...props }) => (
            <td className="px-4 py-2 text-sm " {...props}>
              {children}
            </td>
          ),

          // Images
          img: ({ src, alt, ...props }) => (
            <img
              src={src}
              alt={alt || ""}
              className="max-w-full h-auto rounded-md my-4"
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
                  className="mr-2 h-4 w-4 rounded border-muted-foreground"
                  {...props}
                />
              );
            }
            return <input type={type} {...props} />;
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};

