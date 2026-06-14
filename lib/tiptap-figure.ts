import { Node, mergeAttributes } from "@tiptap/core"

export const FIGURE_CAPTION_CLASS = "content-image-caption"

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/** Block image with caption box; serializes to sanitized figure HTML in markdown. */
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
      caption: { default: "" },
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
          return {
            src: img?.getAttribute("src") ?? "",
            alt: img?.getAttribute("alt") ?? "",
            caption: figcaption?.textContent ?? "",
          }
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const src = HTMLAttributes.src as string
    const alt = (HTMLAttributes.alt as string) || (HTMLAttributes.caption as string) || ""
    const caption = (HTMLAttributes.caption as string) || ""
    return [
      "figure",
      { class: FIGURE_CAPTION_CLASS },
      ["img", mergeAttributes({ src, alt })],
      ["figcaption", {}, caption],
    ]
  },

  renderMarkdown: (node) => {
    const src = String(node.attrs?.src ?? "")
    const alt = String(node.attrs?.alt ?? "")
    const caption = String(node.attrs?.caption ?? "")
    const escAttr = (s: string) => s.replace(/"/g, "&quot;")
    return `<figure class="${FIGURE_CAPTION_CLASS}"><img src="${escAttr(src)}" alt="${escAttr(alt)}" /><figcaption>${escapeHtml(caption)}</figcaption></figure>`
  },
})
