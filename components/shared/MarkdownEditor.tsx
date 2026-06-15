"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"
import StarterKit from "@tiptap/starter-kit"
import Paragraph from "@tiptap/extension-paragraph"
import Heading from "@tiptap/extension-heading"
import { Markdown } from "@tiptap/markdown"
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table"
import Link from "@tiptap/extension-link"
import Image from "@tiptap/extension-image"
import Placeholder from "@tiptap/extension-placeholder"
import Underline from "@tiptap/extension-underline"
import { TextStyle } from "@tiptap/extension-text-style"
import { Color } from "@tiptap/extension-color"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ImageSourceField } from "@/components/shared/ImageSourceField"
import { FigureCaption } from "@/lib/tiptap-figure"
import { convertTiptapFormatsToHtml } from "@/lib/tiptap-formats"
import { cn } from "@/lib/utils"
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Table as TableIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Columns2,
  Rows2,
  Trash2,
  Underline as UnderlineIcon,
  Palette,
  FileText,
} from "lucide-react"

export type ImageDisplayMode = "plain" | "separated" | "caption"

/** TextStyle with renderMarkdown to emit [textStyle color="hex"]...[/textStyle] for MarkdownContent. */
const TextStyleWithMarkdown = TextStyle.extend({
  renderMarkdown: (node, h) => {
    const color = node.attrs?.color
    const inner = h.renderChildren((node.content ?? []) as import("@tiptap/core").JSONContent[])
    if (!color) return inner
    return `[textStyle color="${color}"]${inner}[/textStyle]`
  },
})

/** Paragraph with renderMarkdown. */
const ParagraphWithAlign = Paragraph.extend({
  renderMarkdown: (node, h) => {
    const content = Array.isArray(node.content) ? node.content : []
    return content.length === 0 ? "\u00A0" : h.renderChildren(content)
  },
})

/** Heading with renderMarkdown. */
const HeadingWithAlign = Heading.extend({
  renderMarkdown: (node, h) => {
    const level = node.attrs?.level ?? 1
    const inner = h.renderChildren((node.content ?? []) as import("@tiptap/core").JSONContent[])
    return `${"#".repeat(level)} ${inner}`
  },
})

/** Image that preserves a pixel width by serializing to HTML when sized, else plain markdown. */
const ImageWithWidth = Image.extend({
  renderMarkdown: (node) => {
    const src = String(node.attrs?.src ?? "")
    const alt = String(node.attrs?.alt ?? "")
    const rawWidth = node.attrs?.width
    const width = rawWidth ? parseInt(String(rawWidth), 10) : null
    if (width && !Number.isNaN(width)) {
      const escAttr = (s: string) => s.replace(/"/g, "&quot;")
      return `<img src="${escAttr(src)}" alt="${escAttr(alt)}" width="${width}" />`
    }
    const escAlt = alt.replace(/\\/g, "\\\\").replace(/\]/g, "\\]")
    return `![${escAlt}](${src})`
  },
})

function createExtensions(placeholder: string) {
  return [
    StarterKit.configure({ paragraph: false, heading: false }),
    ParagraphWithAlign,
    HeadingWithAlign,
    Placeholder.configure({ placeholder }),
    Table.configure({
      resizable: false,
      HTMLAttributes: { class: "border-collapse table-auto w-full" },
    }),
    TableRow,
    TableCell.configure({
      HTMLAttributes: { class: "border border-border px-3 py-2" },
    }),
    TableHeader.configure({
      HTMLAttributes: { class: "border border-border px-3 py-2 bg-muted/50 font-semibold" },
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" },
    }),
    ImageWithWidth.configure({
      inline: true,
      allowBase64: false,
    }),
    FigureCaption,
    Underline,
    TextStyleWithMarkdown,
    Color,
    Markdown.configure({
      markedOptions: { gfm: true, breaks: true },
    }),
  ]
}

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: string
  id?: string
  className?: string
  /** Show image insert toolbar button and dialog (URL, upload, library). */
  enableImageInsert?: boolean
}

function ToolbarButton({
  onClick,
  isActive,
  disabled,
  children,
  title,
}: {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  children: React.ReactNode
  title: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn(
        "h-8 w-8 p-0",
        isActive && "bg-muted"
      )}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
    >
      {children}
    </Button>
  )
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Start writing...",
  minHeight = "120px",
  id,
  className,
  enableImageInsert = false,
}: MarkdownEditorProps) {
  const lastEmittedRef = useRef<string>(value)
  const isInternalUpdate = useRef(false)
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState("")
  const [embedDialogOpen, setEmbedDialogOpen] = useState(false)
  const [embedUrl, setEmbedUrl] = useState("")
  const [embedError, setEmbedError] = useState("")
  const [imageDialogOpen, setImageDialogOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState("")
  const [imageAlt, setImageAlt] = useState("")
  const [imageDisplayMode, setImageDisplayMode] = useState<ImageDisplayMode>("plain")
  const [imageWidth, setImageWidth] = useState("")
  const [captionTitle, setCaptionTitle] = useState("")
  const [captionDescription, setCaptionDescription] = useState("")
  const [imageError, setImageError] = useState("")

  const extensions = useMemo(() => createExtensions(placeholder), [placeholder])

  const editor = useEditor({
    extensions,
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none min-h-[80px] px-3 py-2 focus:outline-none",
      },
      handleDOMEvents: {
        paste: (view, event) => {
          // Let Tiptap handle paste; Markdown extension will parse
          return false
        },
      },
    },
    immediatelyRender: false,
    onCreate: ({ editor }) => {
      const rawContent = value || ""
      const contentToLoad = convertTiptapFormatsToHtml(rawContent)
      editor.commands.setContent(contentToLoad, { contentType: "markdown" })
      lastEmittedRef.current = rawContent
    },
  }, [extensions])

  useEffect(() => {
    if (!editor) return
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false
      return
    }
    if (value !== lastEmittedRef.current) {
      const rawContent = value || ""
      const contentToLoad = convertTiptapFormatsToHtml(rawContent)
      editor.commands.setContent(contentToLoad, { contentType: "markdown" })
      lastEmittedRef.current = rawContent
    }
  }, [editor, value])

  useEffect(() => {
    if (!editor) return
    const handleUpdate = () => {
      const markdown = editor.getMarkdown?.() ?? editor.getHTML() ?? ""
      if (markdown !== lastEmittedRef.current) {
        lastEmittedRef.current = markdown
        isInternalUpdate.current = true
        onChange(markdown)
      }
    }
    editor.on("update", handleUpdate)
    return () => {
      editor.off("update", handleUpdate)
    }
  }, [editor, onChange])

  const openLinkDialog = useCallback(() => {
    if (!editor) return
    const previousUrl = editor.getAttributes("link").href || "https://"
    setLinkUrl(previousUrl)
    setLinkDialogOpen(true)
  }, [editor])

  const applyLink = useCallback(() => {
    if (!editor) return
    if (linkUrl.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
    } else {
      const href = linkUrl.trim().startsWith("http") ? linkUrl.trim() : `https://${linkUrl.trim()}`
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
    }
    setLinkDialogOpen(false)
  }, [editor, linkUrl])

  const openEmbedDialog = useCallback(() => {
    setEmbedUrl("")
    setEmbedError("")
    setEmbedDialogOpen(true)
  }, [])

  const insertEmbed = useCallback(() => {
    if (!editor) return
    const trimmed = embedUrl.trim()
    if (!trimmed) {
      setEmbedError("Please enter a URL.")
      return
    }
    const withProtocol = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
    try {
      const u = new URL(withProtocol)
      if (u.hostname !== "docs.google.com") {
        setEmbedError("Only Google Docs, Sheets, and Slides URLs are supported.")
        return
      }
      if (!/^\/(document|spreadsheets|presentation)\/d\/[^/]+/.test(u.pathname)) {
        setEmbedError("Please paste a valid Google Docs, Sheets, or Slides document URL.")
        return
      }
    } catch {
      setEmbedError("Please enter a valid URL.")
      return
    }
    editor
      .chain()
      .focus()
      .insertContent(`\n\n![embed](${withProtocol})\n\n`, { contentType: "markdown" })
      .run()
    setEmbedDialogOpen(false)
  }, [editor, embedUrl])

  const openImageDialog = useCallback(() => {
    setImageUrl("")
    setImageAlt("")
    setImageDisplayMode("plain")
    setImageWidth("")
    setCaptionTitle("")
    setCaptionDescription("")
    setImageError("")
    setImageDialogOpen(true)
  }, [])

  const insertImage = useCallback(() => {
    if (!editor) return
    const src = imageUrl.trim()
    if (!src) {
      setImageError("Please choose or enter an image URL.")
      return
    }
    const alt = imageAlt.trim()
    const parsedWidth = parseInt(imageWidth, 10)
    const width =
      imageWidth.trim() !== "" && !Number.isNaN(parsedWidth) && parsedWidth > 0
        ? parsedWidth
        : null

    if (imageDisplayMode === "caption") {
      const title = captionTitle.trim()
      const description = captionDescription.trim()
      editor
        .chain()
        .focus()
        .insertContent({
          type: "figureCaption",
          attrs: { src, alt: alt || title, title, description, width },
        })
        .run()
    } else if (imageDisplayMode === "separated") {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "paragraph",
          content: [{ type: "image", attrs: { src, alt, width } }],
        })
        .run()
    } else {
      editor
        .chain()
        .focus()
        .insertContent({ type: "image", attrs: { src, alt, width } })
        .run()
    }

    setImageDialogOpen(false)
  }, [editor, imageUrl, imageAlt, imageDisplayMode, imageWidth, captionTitle, captionDescription])

  if (!editor) {
    return (
      <div
        className={cn(
          "rounded-md border border-input bg-background animate-pulse",
          className
        )}
        style={{ minHeight }}
      />
    )
  }

  return (
    <div
      id={id}
      className={cn(
        "rounded-md border border-input bg-background overflow-hidden",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-0.5 border-b border-input px-1 py-1 bg-muted/30">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <div className="w-px h-5 bg-border mx-0.5" aria-hidden />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive("heading", { level: 2 })}
          title="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive("heading", { level: 3 })}
          title="Heading 3"
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>
        <div className="w-px h-5 bg-border mx-0.5" aria-hidden />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          title="Bullet list"
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          title="Numbered list"
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <div className="w-px h-5 bg-border mx-0.5" aria-hidden />
        <ToolbarButton
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
          title="Insert table"
        >
          <TableIcon className="h-4 w-4" />
        </ToolbarButton>
        {enableImageInsert && (
          <ToolbarButton onClick={openImageDialog} title="Insert image">
            <ImageIcon className="h-4 w-4" />
          </ToolbarButton>
        )}
        <ToolbarButton
          onClick={openLinkDialog}
          isActive={editor.isActive("link")}
          title="Link"
        >
          <LinkIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={openEmbedDialog}
          title="Insert Google Docs/Sheets embed"
        >
          <FileText className="h-4 w-4" />
        </ToolbarButton>
        <div className="w-px h-5 bg-border mx-0.5" aria-hidden />
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive("underline")}
          title="Underline"
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>
        <div
          className={cn(
            "relative flex h-8 w-8 items-center justify-center rounded-md cursor-pointer hover:bg-muted",
            editor.getAttributes("textStyle").color && "bg-muted"
          )}
          title="Text color"
        >
          <Palette className="h-4 w-4 pointer-events-none" />
          <input
            type="color"
            className="absolute inset-0 h-8 w-8 cursor-pointer opacity-0"
            onInput={(e) =>
              editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()
            }
            value={editor.getAttributes("textStyle").color || "#000000"}
          />
        </div>
      </div>
      <div
        className="[&_.ProseMirror]:min-h-[80px] [&_.ProseMirror]:outline-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_figure.content-image-caption]:my-4 [&_.ProseMirror_figure.content-image-caption]:rounded-lg [&_.ProseMirror_figure.content-image-caption]:border [&_.ProseMirror_figure.content-image-caption]:border-border [&_.ProseMirror_figure.content-image-caption]:overflow-hidden [&_.ProseMirror_figure.content-image-caption_img]:block [&_.ProseMirror_figure.content-image-caption_img]:w-full [&_.ProseMirror_figure.content-image-caption_img]:h-auto [&_.ProseMirror_figure.content-image-caption_figcaption]:px-3 [&_.ProseMirror_figure.content-image-caption_figcaption]:py-2 [&_.ProseMirror_figure.content-image-caption_figcaption]:bg-muted/40 [&_.ProseMirror_figure.content-image-caption_figcaption]:border-t [&_.ProseMirror_figure.content-image-caption_figcaption]:border-border [&_.ProseMirror_figure.content-image-caption_.caption-title]:block [&_.ProseMirror_figure.content-image-caption_.caption-title]:text-sm [&_.ProseMirror_figure.content-image-caption_.caption-title]:font-semibold [&_.ProseMirror_figure.content-image-caption_.caption-title]:text-foreground [&_.ProseMirror_figure.content-image-caption_.caption-description]:block [&_.ProseMirror_figure.content-image-caption_.caption-description]:text-xs [&_.ProseMirror_figure.content-image-caption_.caption-description]:text-muted-foreground"
        style={{ minHeight }}
      >
        <BubbleMenu
          editor={editor}
          pluginKey="tableBubbleMenu"
          shouldShow={({ editor }) => editor.isActive("table")}
          className="flex flex-wrap items-center gap-0.5 rounded-lg border border-border bg-background px-2 py-1.5 shadow-md"
        >
          <ToolbarButton
            onClick={() => editor.chain().focus().addColumnBefore().run()}
            title="Add column before"
          >
            <Columns2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            title="Add column after"
          >
            <Columns2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().deleteColumn().run()}
            title="Delete column"
          >
            <Trash2 className="h-4 w-4" />
          </ToolbarButton>
          <div className="w-px h-5 bg-border mx-0.5" aria-hidden />
          <ToolbarButton
            onClick={() => editor.chain().focus().addRowBefore().run()}
            title="Add row before"
          >
            <Rows2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().addRowAfter().run()}
            title="Add row after"
          >
            <Rows2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().deleteRow().run()}
            title="Delete row"
          >
            <Trash2 className="h-4 w-4" />
          </ToolbarButton>
          <div className="w-px h-5 bg-border mx-0.5" aria-hidden />
          <ToolbarButton
            onClick={() => editor.chain().focus().deleteTable().run()}
            title="Delete table"
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </ToolbarButton>
        </BubbleMenu>
        <EditorContent editor={editor} />
      </div>

      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add link</DialogTitle>
            <DialogDescription>Enter the URL for the link.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="link-url">URL</Label>
              <Input
                id="link-url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://"
                onKeyDown={(e) => e.key === "Enter" && applyLink()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={applyLink}>Apply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={embedDialogOpen} onOpenChange={setEmbedDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Embed Google Docs/Sheets</DialogTitle>
            <DialogDescription>
              Paste the link to a Google Docs, Sheets, or Slides document. The document must be
              published to the web.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="embed-url">URL</Label>
              <Input
                id="embed-url"
                value={embedUrl}
                onChange={(e) => {
                  setEmbedUrl(e.target.value)
                  setEmbedError("")
                }}
                placeholder="https://docs.google.com/document/d/..."
                onKeyDown={(e) => e.key === "Enter" && insertEmbed()}
              />
              {embedError && (
                <p className="text-sm text-destructive">{embedError}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmbedDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={insertEmbed}>Insert</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {enableImageInsert && (
        <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Insert image</DialogTitle>
              <DialogDescription>
                Upload an image, pick from the library, or paste a URL. Choose how it appears in the
                text.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <ImageSourceField
                id={`${id ?? "editor"}-image`}
                label="Image"
                value={imageUrl}
                onChange={(v) => {
                  setImageUrl(v)
                  setImageError("")
                }}
                placeholder="https://example.com/image.jpg"
                hint="Use Image URL, Public folder, or Upload."
                previewSize="md"
              />
              <div className="grid gap-2">
                <Label>Display mode</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={imageDisplayMode === "plain" ? "default" : "outline"}
                    onClick={() => setImageDisplayMode("plain")}
                  >
                    With text
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={imageDisplayMode === "separated" ? "default" : "outline"}
                    onClick={() => setImageDisplayMode("separated")}
                  >
                    Between text
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={imageDisplayMode === "caption" ? "default" : "outline"}
                    onClick={() => setImageDisplayMode("caption")}
                  >
                    Caption box
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {imageDisplayMode === "plain" &&
                    "Inserts at the cursor with no extra blank lines."}
                  {imageDisplayMode === "separated" &&
                    "Adds a blank line above and below the image."}
                  {imageDisplayMode === "caption" &&
                    "Shows the image in a bordered box with a title and description underneath."}
                </p>
              </div>
              {imageDisplayMode === "caption" ? (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor={`${id ?? "editor"}-image-title`}>Caption title</Label>
                    <Input
                      id={`${id ?? "editor"}-image-title`}
                      value={captionTitle}
                      onChange={(e) => setCaptionTitle(e.target.value)}
                      placeholder="Title shown under the image"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${id ?? "editor"}-image-desc`}>Caption description</Label>
                    <Input
                      id={`${id ?? "editor"}-image-desc`}
                      value={captionDescription}
                      onChange={(e) => setCaptionDescription(e.target.value)}
                      placeholder="A few words about the image (optional)"
                    />
                  </div>
                </>
              ) : (
                <div className="grid gap-2">
                  <Label htmlFor={`${id ?? "editor"}-image-alt`}>Alt text</Label>
                  <Input
                    id={`${id ?? "editor"}-image-alt`}
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    placeholder="Short description of the image"
                  />
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor={`${id ?? "editor"}-image-width`}>Width (px)</Label>
                <Input
                  id={`${id ?? "editor"}-image-width`}
                  type="number"
                  min={1}
                  value={imageWidth}
                  onChange={(e) => setImageWidth(e.target.value)}
                  placeholder="Leave empty for full size"
                />
                <p className="text-xs text-muted-foreground">
                  Optional. The image never exceeds the content width.
                </p>
              </div>
              {imageError && <p className="text-sm text-destructive">{imageError}</p>}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setImageDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={insertImage}>Insert</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
