import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkBreaks from "remark-breaks"

const proseClasses = {
  p: "mb-3 last:mb-0 text-foreground",
  strong: "font-semibold text-foreground",
  em: "italic",
  ul: "list-disc pl-6 mb-3 space-y-1 text-foreground",
  ol: "list-decimal pl-6 mb-3 space-y-1 text-foreground",
  li: "leading-relaxed",
  h1: "text-2xl font-bold mt-6 mb-2 text-foreground",
  h2: "text-xl font-bold mt-5 mb-2 text-foreground",
  h3: "text-lg font-semibold mt-4 mb-2 text-foreground",
  blockquote: "border-l-4 border-border pl-4 py-1 my-3 text-muted-foreground italic",
  code: "bg-muted px-1.5 py-0.5 rounded text-sm font-mono",
  pre: "bg-muted p-4 rounded-lg overflow-x-auto mb-3",
  a: "text-primary underline hover:no-underline",
  hr: "my-4 border-border",
}

interface MarkdownContentProps {
  children: string
  className?: string
}

/**
 * - Bullets: only dash (-). Normalize "-item" → "- item".
 * - Asterisk (*) is only for **bold** and *italic*, so escape "* " at line start so it doesn't become a list.
 */
function normalizeListMarkers(text: string): string {
  let out = text.replace(/^(\s*)(-)(?!\s)(?=\S)/gm, "$1$2 ")
  out = out.replace(/^(\s*)\* /gm, "$1\\* ")
  return out
}

export function MarkdownContent({ children, className = "" }: MarkdownContentProps) {
  if (!children?.trim()) return null

  const normalized = normalizeListMarkers(children)

  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          p: ({ children }) => <p className={proseClasses.p}>{children}</p>,
          strong: ({ children }) => <strong className={proseClasses.strong}>{children}</strong>,
          em: ({ children }) => <em className={proseClasses.em}>{children}</em>,
          ul: ({ children }) => <ul className={proseClasses.ul}>{children}</ul>,
          ol: ({ children }) => <ol className={proseClasses.ol}>{children}</ol>,
          li: ({ children }) => <li className={proseClasses.li}>{children}</li>,
          h1: ({ children }) => <h1 className={proseClasses.h1}>{children}</h1>,
          h2: ({ children }) => <h2 className={proseClasses.h2}>{children}</h2>,
          h3: ({ children }) => <h3 className={proseClasses.h3}>{children}</h3>,
          blockquote: ({ children }) => <blockquote className={proseClasses.blockquote}>{children}</blockquote>,
          code: ({ className, children, ...props }) => {
            const isInline = !className
            if (isInline) {
              return <code className={proseClasses.code} {...props}>{children}</code>
            }
            return <code className={proseClasses.code} {...props}>{children}</code>
          },
          pre: ({ children }) => <pre className={proseClasses.pre}>{children}</pre>,
          a: ({ href, children }) => <a href={href} className={proseClasses.a} target="_blank" rel="noopener noreferrer">{children}</a>,
          hr: () => <hr className={proseClasses.hr} />,
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  )
}
