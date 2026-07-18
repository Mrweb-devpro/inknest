import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { FontFamily } from "@tiptap/extension-font-family";
import { useEffect, useRef } from "react";
import { db, type Note } from "@/lib/db";
import { EditorToolbar } from "./EditorToolbar";
import { useApp } from "@/lib/store";

interface Props {
  note: Note;
}

export function NoteEditor({ note }: Props) {
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorFontSize = useApp((s) => s.editorFontSize);

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({ heading: { levels: [1, 2, 3, 4] } }),
        Underline,
        Highlight.configure({ multicolor: true }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Link.configure({ openOnClick: false, autolink: true }),
        Image,
        TextAlign.configure({ types: ["heading", "paragraph"] }),
        TextStyle,
        Color,
        FontFamily,
        Subscript,
        Superscript,
        Typography,
        Table.configure({ resizable: true }),
        TableRow,
        TableHeader,
        TableCell,
        Placeholder.configure({ placeholder: "Start writing…" }),
      ],
      content: JSON.parse(note.contentJson),
      onUpdate: ({ editor }) => scheduleSave(editor),
      editorProps: { attributes: { class: "prose-none focus:outline-none" } },
    },
    [note.id],
  );

  function scheduleSave(ed: Editor) {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const json = ed.getJSON();
      const text = ed.getText();
      const firstLine = text.split("\n").find((l) => l.trim().length > 0)?.slice(0, 80);
      await db.notes.update(note.id, {
        contentJson: JSON.stringify(json),
        contentText: text,
        title: firstLine || "Untitled",
        updatedAt: Date.now(),
      });
    }, 400);
  }

  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
  }, []);

  return (
    <div className="flex h-full flex-col">
      <EditorToolbar editor={editor} />
      <div className="flex-1 overflow-y-auto">
        <div
          className="mx-auto w-full max-w-3xl px-8 py-10 md:px-12 md:py-14"
          style={{ fontSize: `${editorFontSize}px` }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
