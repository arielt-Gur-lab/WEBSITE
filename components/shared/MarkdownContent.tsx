import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkBreaks from "remark-breaks"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import type { Schema } from "hast-util-sanitize"
import { convertTiptapFormatsToHtml } from "@/lib/tiptap-formats"
import { FIGURE_CAPTION_CLASS } from "@/lib/tiptap-figure"
import { cn } from "@/lib/utils"

const safeStyleRegex = /^(\s*(color:\s*(#[0-9a-fA-F]{3,8}|rgb\([^)]*\)|rgba\([^)]*\)|[a-zA-Z]+)|text-align:\s*(left|right|center|justify))\s*;?\s*)+$/

/** Allows only width/max-width/height declarations (px, %, or auto). */
const safeSizeStyleRegex = /^(\s*((max-)?width|height)\s*:\s*(\d+(\.\d+)?(px|%)|auto)\s*;?\s*)+$/

/** Tailwind text-align classes allowed on block elements. */
const textAlignClassRegex = /^text-(left|right|center|justify)$/

/** Extended schema: allow <u>, style (color, text-align), text-align classes on span/p/div/headings, and caption figures. */
const sanitizeSchema: Schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames || []), "u", "figure", "figcaption"],
  attributes: {
    ...defaultSchema.attributes,
    span: [["style", safeStyleRegex]],
    p: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    div: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    h1: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    h2: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    h3: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    h4: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    h5: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    h6: [["style", safeStyleRegex], ["className", textAlignClassRegex], ["class", textAlignClassRegex]],
    figure: [["class", new RegExp(`^${FIGURE_CAPTION_CLASS}$`)], ["style", safeSizeStyleRegex]],
    img: [["src"], ["alt"], ["title"], ["width", /^\d+$/], ["height", /^\d+$/]],
  },
}

/** Returns true if URL is a valid Google Docs/Sheets/Slides embed. */
function isGoogleEmbedUrl(src: string | undefined): boolean {
  if (!src || typeof src !== "string") return false
  try {
    const u = new URL(src)
    if (u.hostname !== "docs.google.com") return false
    return /^\/(document|spreadsheets|presentation)\/d\/[^/]+/.test(u.pathname)
  } catch {
    return false
  }
}

/** Convert Google Docs/Sheets/Slides URL to embed-friendly form. */
function toEmbedUrl(url: string): string {
  const u = new URL(url)
  const match = u.pathname.match(/^\/(document|spreadsheets|presentation)\/d\/([^/]+)/)
  if (!match) return url
  const [, type, id] = match
  if (type === "document") return `https://docs.google.com/document/d/${id}/preview`
  if (type === "spreadsheets") return `https://docs.google.com/spreadsheets/d/${id}/htmlembed`
  if (type === "presentation") return `https://docs.google.com/presentation/d/${id}/embed`
  return url
}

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
  h4: "text-base font-semibold mt-4 mb-2 text-foreground",
  h5: "text-sm font-semibold mt-3 mb-2 text-foreground",
  h6: "text-sm font-semibold mt-3 mb-2 text-foreground",
  blockquote: "border-l-4 border-border pl-4 py-1 my-3 text-muted-foreground italic",
  code: "bg-muted px-1.5 py-0.5 rounded text-sm font-mono",
  pre: "bg-muted p-4 rounded-lg overflow-x-auto mb-3",
  a: "text-primary underline hover:no-underline",
  hr: "my-4 border-border",
  table: "w-full border-collapse rounded-lg border border-border",
  thead: "bg-muted/50",
  tbody: "",
  tr: "border-b border-border last:border-b-0",
  th: "border border-border px-3 py-2 text-left font-semibold text-foreground",
  td: "border border-border px-3 py-2 text-foreground",
  figure: "my-4 max-w-full rounded-lg border border-border overflow-hidden [&_img]:block [&_img]:w-full [&_img]:h-auto [&_img]:rounded-none",
  figcaption: "px-3 py-2 bg-muted/40 border-t border-border [&>strong]:block [&>strong]:text-sm [&>strong]:font-semibold [&>strong]:text-foreground [&>span]:block [&>span]:text-xs [&>span]:text-muted-foreground",
  contentImage: "max-w-full h-auto rounded block",
}

interface MarkdownContentProps {
  children: string
  className?: string
  /** When true, render paragraphs as span for use inside headings or inline contexts */
  inline?: boolean
}

/** Parse inline style string to React CSSProperties object. */
function parseStyleString(s: string | undefined): React.CSSProperties {
  if (!s || typeof s !== "string") return {}
  const out: Record<string, string> = {}
  s.split(";").forEach((part) => {
    const [key, val] = part.split(":").map((x) => x?.trim())
    if (key && val) out[key.replace(/-([a-z])/g, (_, l) => l.toUpperCase())] = val
  })
  return out
}

const SAFE_URL_SCHEMES = ['http:', 'https:', 'mailto:']
/** Returns a safe href or '#' for XSS-prone schemes (javascript:, data:, //, etc.). */
function sanitizeHref(href: string | undefined | null): string {
  if (!href || typeof href !== 'string') return '#'
  const trimmed = href.trim()
  if (!trimmed) return '#'
  const lower = trimmed.toLowerCase()
  if (lower.startsWith('#')) return href
  if (lower.startsWith('//') || lower.startsWith('/\\')) return '#'
  if (lower.startsWith('/')) return href
  try {
    const parsed = new URL(trimmed)
    return SAFE_URL_SCHEMES.includes(parsed.protocol) ? href : '#'
  } catch {
    return '#'
  }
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

export function MarkdownContent({ children, className = "", inline = false }: MarkdownContentProps) {
  if (!children?.trim()) return null

  const converted = convertTiptapFormatsToHtml(children)
  const normalized = normalizeListMarkers(converted)
  const Wrapper = inline ? "span" : "div"

  return (
    <Wrapper className={inline ? className : `markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        remarkRehypeOptions={{ allowDangerousHtml: true }}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={{
          p: ({ children: pChildren, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.p, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{pChildren}</span>
            ) : (
              <p className={cn(proseClasses.p, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{pChildren}</p>
            ),
          strong: ({ children }) => <strong className={proseClasses.strong}>{children}</strong>,
          em: ({ children }) => <em className={proseClasses.em}>{children}</em>,
          u: ({ children }) => <u>{children}</u>,
          span: ({ children, style, ...props }) =>
            style ? (
              <span style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <span {...props}>{children}</span>
            ),
          ul: ({ children }) => <ul className={proseClasses.ul}>{children}</ul>,
          ol: ({ children }) => <ol className={proseClasses.ol}>{children}</ol>,
          li: ({ children }) => <li className={proseClasses.li}>{children}</li>,
          h1: ({ children, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.h1, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <h1 className={cn(proseClasses.h1, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</h1>
            ),
          h2: ({ children, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.h2, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <h2 className={cn(proseClasses.h2, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</h2>
            ),
          h3: ({ children, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.h3, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <h3 className={cn(proseClasses.h3, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</h3>
            ),
          h4: ({ children, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.h4, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <h4 className={cn(proseClasses.h4, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</h4>
            ),
          h5: ({ children, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.h5, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <h5 className={cn(proseClasses.h5, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</h5>
            ),
          h6: ({ children, style, className: alignClass, ...props }) =>
            inline ? (
              <span className={cn(proseClasses.h6, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</span>
            ) : (
              <h6 className={cn(proseClasses.h6, alignClass)} style={typeof style === "string" ? parseStyleString(style) : style} {...props}>{children}</h6>
            ),
          blockquote: ({ children }) => <blockquote className={proseClasses.blockquote}>{children}</blockquote>,
          code: ({ className, children, ...props }) => {
            const isInline = !className
            if (isInline) {
              return <code className={proseClasses.code} {...props}>{children}</code>
            }
            return <code className={proseClasses.code} {...props}>{children}</code>
          },
          pre: ({ children }) => <pre className={proseClasses.pre}>{children}</pre>,
          a: ({ href, children }) => {
            const safeHref = sanitizeHref(href)
            return <a href={safeHref} className={proseClasses.a} target="_blank" rel="noopener noreferrer">{children}</a>
          },
          img: ({ src, alt, width }) => {
            if (alt === "embed" && isGoogleEmbedUrl(src)) {
              const embedUrl = toEmbedUrl(src!)
              return (
                <div className="my-4 rounded-lg overflow-hidden border border-border min-h-[400px]">
                  <iframe
                    src={embedUrl}
                    title="Google embed"
                    className="w-full min-h-[400px] border-0"
                    allowFullScreen
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  />
                </div>
              )
            }
            const widthAttr = typeof width === "string" ? parseInt(width, 10) : typeof width === "number" ? width : null
            return (
              <img
                src={src}
                alt={alt ?? ""}
                className={proseClasses.contentImage}
                width={widthAttr && !Number.isNaN(widthAttr) ? widthAttr : undefined}
              />
            )
          },
          figure: ({ children, style, className }) => (
            <figure
              className={cn(proseClasses.figure, className)}
              style={typeof style === "string" ? parseStyleString(style) : style}
            >
              {children}
            </figure>
          ),
          figcaption: ({ children }) => (
            <figcaption className={proseClasses.figcaption}>{children}</figcaption>
          ),
          hr: () => <hr className={proseClasses.hr} />,
          table: ({ children }) => (
            <div className="overflow-x-auto my-4">
              <table className={proseClasses.table}>{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className={proseClasses.thead}>{children}</thead>,
          tbody: ({ children }) => <tbody className={proseClasses.tbody}>{children}</tbody>,
          tr: ({ children }) => <tr className={proseClasses.tr}>{children}</tr>,
          th: ({ children }) => <th className={proseClasses.th}>{children}</th>,
          td: ({ children }) => <td className={proseClasses.td}>{children}</td>,
        }}
      >
        {normalized}
      </ReactMarkdown>
    </Wrapper>
  )
}
