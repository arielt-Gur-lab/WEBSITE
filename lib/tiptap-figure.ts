import { Node, mergeAttributes } from "@tiptap/core"

export const FIGURE_CAPTION_CLASS = "content-image-caption"
export const CAPTION_TITLE_CLASS = "caption-title"
export const CAPTION_DESC_CLASS = "caption-description"

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function parsePxWidth(value: string | null | undefined): number | null {
  if (!value) return null
  const n = parseInt(value, 10)
  return Number.isNaN(n) || n <= 0 ? null : n
}

/** Block image with caption box (title + description); serializes to sanitized figure HTML. */
export const FigureCaption = Node.create({
  name: "figureCaption",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      title: { default: "" },
      description: { default: "" },
      width: { default: null },
    }
  },

  parseHTML() {
    return [
      {
        tag: `figure.${FIGURE_CAPTION_CLASS}`,
        getAttrs: (element) => {
          const el = element as HTMLElement
          const img = el.querySelector("img")
          const figcaption = el.querySelector("figcaption")
          const titleEl = figcaption?.querySelector(`.${CAPTION_TITLE_CLASS}`)
          const descEl = figcaption?.querySelector(`.${CAPTION_DESC_CLASS}`)
          // Backward compat: old figures stored plain text in figcaption.
          const title = (titleEl?.textContent ?? figcaption?.textContent ?? "").trim()
          const description = (descEl?.textContent ?? "").trim()
          const width = parsePxWidth(el.style?.width || el.getAttribute("width"))
          return {
            src: img?.getAttribute("src") ?? "",
            alt: img?.getAttribute("alt") ?? "",
            title,
            description,
            width,
          }
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const src = (HTMLAttributes.src as string) || ""
    const title = (HTMLAttributes.title as string) || ""
    const description = (HTMLAttributes.description as string) || ""
    const alt = (HTMLAttributes.alt as string) || title || ""
    const width = HTMLAttributes.width as number | null
    const figureAttrs: Record<string, string> = { class: FIGURE_CAPTION_CLASS }
    if (width) figureAttrs.style = `width: ${width}px; max-width: 100%`
    return [
      "figure",
      figureAttrs,
      ["img", mergeAttributes({ src, alt })],
      [
        "figcaption",
        {},
        ["strong", { class: CAPTION_TITLE_CLASS }, title],
        ["span", { class: CAPTION_DESC_CLASS }, description],
      ],
    ]
  },

  renderMarkdown: (node) => {
    const src = String(node.attrs?.src ?? "")
    const title = String(node.attrs?.title ?? "")
    const description = String(node.attrs?.description ?? "")
    const alt = String(node.attrs?.alt ?? "") || title
    const width = parsePxWidth(node.attrs?.width != null ? String(node.attrs.width) : null)
    const escAttr = (s: string) => s.replace(/"/g, "&quot;")
    const styleAttr = width ? ` style="width: ${width}px; max-width: 100%"` : ""
    const caption =
      `<strong class="${CAPTION_TITLE_CLASS}">${escapeHtml(title)}</strong>` +
      `<span class="${CAPTION_DESC_CLASS}">${escapeHtml(description)}</span>`
    return `<figure class="${FIGURE_CAPTION_CLASS}"${styleAttr}><img src="${escAttr(src)}" alt="${escAttr(alt)}" /><figcaption>${caption}</figcaption></figure>`
  },
})
