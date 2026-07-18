import type { Editor } from "@tiptap/react";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code, Highlighter,
  Heading1, Heading2, Heading3, List, ListOrdered, ListChecks, Quote,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Undo2, Redo2,
  Link as LinkIcon, Image as ImageIcon, Minus, Table as TableIcon,
  Superscript as SupIcon, Subscript as SubIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Props { editor: Editor | null }

const HIGHLIGHT_COLORS = [
  { name: "Yellow", value: "#fef3c7" },
  { name: "Peach", value: "#fed7aa" },
  { name: "Rose", value: "#fecdd3" },
  { name: "Mint", value: "#bbf7d0" },
  { name: "Sky", value: "#bae6fd" },
  { name: "Lilac", value: "#ddd6fe" },
];

const TEXT_COLORS = [
  { name: "Ink", value: "" },
  { name: "Terracotta", value: "#b45309" },
  { name: "Rust", value: "#c2410c" },
  { name: "Forest", value: "#166534" },
  { name: "Ocean", value: "#0369a1" },
  { name: "Plum", value: "#7e22ce" },
  { name: "Rose", value: "#be185d" },
];

function TB({ active, onClick, disabled, children, title }: { active?: boolean; onClick?: () => void; disabled?: boolean; children: React.ReactNode; title?: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={cn("h-8 w-8 p-0", active && "bg-accent text-accent-foreground")}
    >
      {children}
    </Button>
  );
}

export function EditorToolbar({ editor }: Props) {
  if (!editor) return <div className="h-11 border-b border-border" />;
  const e = editor;

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-border bg-card/80 px-3 py-1.5 backdrop-blur">
      <TB title="Undo (Ctrl+Z)" onClick={() => e.chain().focus().undo().run()} disabled={!e.can().undo()}><Undo2 className="size-4" /></TB>
      <TB title="Redo (Ctrl+Shift+Z)" onClick={() => e.chain().focus().redo().run()} disabled={!e.can().redo()}><Redo2 className="size-4" /></TB>
      <Separator orientation="vertical" className="mx-1 h-5" />

      <TB title="Heading 1" active={e.isActive("heading", { level: 1 })} onClick={() => e.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 className="size-4" /></TB>
      <TB title="Heading 2" active={e.isActive("heading", { level: 2 })} onClick={() => e.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className="size-4" /></TB>
      <TB title="Heading 3" active={e.isActive("heading", { level: 3 })} onClick={() => e.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 className="size-4" /></TB>
      <Separator orientation="vertical" className="mx-1 h-5" />

      <TB title="Bold (Ctrl+B)" active={e.isActive("bold")} onClick={() => e.chain().focus().toggleBold().run()}><Bold className="size-4" /></TB>
      <TB title="Italic (Ctrl+I)" active={e.isActive("italic")} onClick={() => e.chain().focus().toggleItalic().run()}><Italic className="size-4" /></TB>
      <TB title="Underline (Ctrl+U)" active={e.isActive("underline")} onClick={() => e.chain().focus().toggleUnderline().run()}><UnderlineIcon className="size-4" /></TB>
      <TB title="Strikethrough" active={e.isActive("strike")} onClick={() => e.chain().focus().toggleStrike().run()}><Strikethrough className="size-4" /></TB>
      <TB title="Inline code" active={e.isActive("code")} onClick={() => e.chain().focus().toggleCode().run()}><Code className="size-4" /></TB>
      <TB title="Superscript" active={e.isActive("superscript")} onClick={() => e.chain().focus().toggleSuperscript().run()}><SupIcon className="size-4" /></TB>
      <TB title="Subscript" active={e.isActive("subscript")} onClick={() => e.chain().focus().toggleSubscript().run()}><SubIcon className="size-4" /></TB>

      <Popover>
        <PopoverTrigger asChild><Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" title="Highlight"><Highlighter className="size-4" /></Button></PopoverTrigger>
        <PopoverContent className="w-52 p-2">
          <div className="mb-1.5 text-xs text-muted-foreground">Highlight</div>
          <div className="grid grid-cols-6 gap-1">
            {HIGHLIGHT_COLORS.map((c) => (
              <button key={c.value} title={c.name} onClick={() => e.chain().focus().toggleHighlight({ color: c.value }).run()} className="size-7 rounded-md border border-border" style={{ background: c.value }} />
            ))}
          </div>
          <Button type="button" variant="ghost" size="sm" className="mt-2 w-full" onClick={() => e.chain().focus().unsetHighlight().run()}>Remove highlight</Button>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild><Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" title="Text color"><span className="text-sm font-semibold">A</span></Button></PopoverTrigger>
        <PopoverContent className="w-52 p-2">
          <div className="mb-1.5 text-xs text-muted-foreground">Text color</div>
          <div className="grid grid-cols-7 gap-1">
            {TEXT_COLORS.map((c) => (
              <button key={c.name} title={c.name} onClick={() => (c.value ? e.chain().focus().setColor(c.value).run() : e.chain().focus().unsetColor().run())} className="size-7 rounded-md border border-border" style={{ background: c.value || "transparent" }} />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="mx-1 h-5" />
      <TB title="Bullet list" active={e.isActive("bulletList")} onClick={() => e.chain().focus().toggleBulletList().run()}><List className="size-4" /></TB>
      <TB title="Numbered list" active={e.isActive("orderedList")} onClick={() => e.chain().focus().toggleOrderedList().run()}><ListOrdered className="size-4" /></TB>
      <TB title="Task list" active={e.isActive("taskList")} onClick={() => e.chain().focus().toggleTaskList().run()}><ListChecks className="size-4" /></TB>
      <TB title="Quote" active={e.isActive("blockquote")} onClick={() => e.chain().focus().toggleBlockquote().run()}><Quote className="size-4" /></TB>
      <TB title="Code block" active={e.isActive("codeBlock")} onClick={() => e.chain().focus().toggleCodeBlock().run()}><Code className="size-4" /></TB>
      <TB title="Divider" onClick={() => e.chain().focus().setHorizontalRule().run()}><Minus className="size-4" /></TB>

      <Separator orientation="vertical" className="mx-1 h-5" />
      <TB title="Align left" active={e.isActive({ textAlign: "left" })} onClick={() => e.chain().focus().setTextAlign("left").run()}><AlignLeft className="size-4" /></TB>
      <TB title="Align center" active={e.isActive({ textAlign: "center" })} onClick={() => e.chain().focus().setTextAlign("center").run()}><AlignCenter className="size-4" /></TB>
      <TB title="Align right" active={e.isActive({ textAlign: "right" })} onClick={() => e.chain().focus().setTextAlign("right").run()}><AlignRight className="size-4" /></TB>
      <TB title="Justify" active={e.isActive({ textAlign: "justify" })} onClick={() => e.chain().focus().setTextAlign("justify").run()}><AlignJustify className="size-4" /></TB>

      <Separator orientation="vertical" className="mx-1 h-5" />
      <TB title="Link" active={e.isActive("link")} onClick={() => {
        const url = window.prompt("Link URL");
        if (url === null) return;
        if (url === "") return e.chain().focus().unsetLink().run();
        e.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
      }}><LinkIcon className="size-4" /></TB>
      <TB title="Image" onClick={() => {
        const url = window.prompt("Image URL");
        if (url) e.chain().focus().setImage({ src: url }).run();
      }}><ImageIcon className="size-4" /></TB>
      <TB title="Insert table" onClick={() => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon className="size-4" /></TB>
    </div>
  );
}
