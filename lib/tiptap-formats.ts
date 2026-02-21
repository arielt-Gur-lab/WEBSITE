/**
 * Strip :::block {attrs}...::: syntax and return plain text. Used when raw format slips through.
 */
export function stripTiptapBlockSyntax(text: string): string {
  if (!text?.trim()) return text
  return text.replace(
    /:::(\w+)(?:\s+\{[^}]*\})?(?:\s*\r?\n\s*)*([\s\S]*?)(?:\s*\r?\n\s*)*:::/g,
    (_, _blockName, content) => (content || "").trim()
  ).trim()
}

/**
 * Convert Tiptap custom markdown formats to HTML.
 * Used for both display (MarkdownContent) and loading into the editor (MarkdownEditor).
 */
export function convertTiptapFormatsToHtml(text: string): string {
  // Normalize line endings so block regex matches (handles \r\n from Windows/DB)
  let out = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n")

  // Underline: ++text++ → <u>text</u>
  out = out.replace(/\+\+([^+]+?)\+\+/g, "<u>$1</u>")

  // Color: [textStyle color="value"]...[/textStyle] → <span style="color:value">...</span>
  out = out.replace(
    /\[textStyle\s+color="([^"]+)"\]([\s\S]*?)\[\/textStyle\]/g,
    (_, color, content) => `<span style="color:${color}">${content}</span>`
  )

  // Block with textAlign: :::paragraph {textAlign="center"}...::: → <p style="text-align:center">...</p>
  // Flexible: 1+ newlines with optional whitespace around them (handles \r\n, extra spaces)
  out = out.replace(
    /:::(\w+)(?:\s+\{([^}]*)\})?(?:\s*\r?\n\s*)+([\s\S]*?)(?:\s*\r?\n\s*)+:::/g,
    (_, blockName, attrsStr, content) => {
      const textAlignMatch = attrsStr?.match(/textAlign="([^"]+)"/)
      const textAlign = textAlignMatch?.[1]
      const levelMatch = attrsStr?.match(/level="([^"]+)"/)
      const level = levelMatch?.[1]

      const styleAttr = textAlign ? ` style="text-align:${textAlign}"` : ""
      const classAttr = textAlign && textAlign !== "left" ? ` class="text-${textAlign}"` : ""
      if (blockName === "heading" && level) {
        return `<h${level}${classAttr}${styleAttr}>\n\n${content}\n\n</h${level}>`
      }
      if (blockName === "paragraph") {
        return `<p${classAttr}${styleAttr}>\n\n${content}\n\n</p>`
      }
      return `:::${blockName}${attrsStr ? ` {${attrsStr}}` : ""}\n\n${content}\n\n:::`
    }
  )

  return out
}
