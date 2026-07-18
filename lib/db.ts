import Dexie, { type Table } from "dexie";

export type NoteColor = "none" | "red" | "amber" | "green" | "blue" | "violet" | "pink";

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: number;
  updatedAt: number;
  order: number;
}

export interface Note {
  id: string;
  title: string;
  contentJson: string; // TipTap JSON stringified
  contentText: string; // plain text for search
  folderId: string | null;
  createdAt: number;
  updatedAt: number;
  openedAt: number;
  openCount: number;
  favorite: boolean;
  pinned: boolean;
  archived: boolean;
  trashed: boolean;
  color: NoteColor;
  order: number;
}

class InkNestDB extends Dexie {
  notes!: Table<Note, string>;
  folders!: Table<Folder, string>;

  constructor() {
    super("inknest");
    this.version(1).stores({
      notes: "id, folderId, updatedAt, createdAt, favorite, pinned, archived, trashed, openedAt, order, title",
      folders: "id, parentId, order, name",
    });
  }
}

export const db = new InkNestDB();

export function uid() {
  return crypto.randomUUID();
}

export const EMPTY_DOC = JSON.stringify({
  type: "doc",
  content: [{ type: "paragraph" }],
});

export async function createNote(partial: Partial<Note> = {}): Promise<Note> {
  const now = Date.now();
  const note: Note = {
    id: uid(),
    title: "Untitled",
    contentJson: EMPTY_DOC,
    contentText: "",
    folderId: null,
    createdAt: now,
    updatedAt: now,
    openedAt: now,
    openCount: 0,
    favorite: false,
    pinned: false,
    archived: false,
    trashed: false,
    color: "none",
    order: now,
    ...partial,
  };
  await db.notes.add(note);
  return note;
}

export async function createFolder(name = "New folder", parentId: string | null = null): Promise<Folder> {
  const now = Date.now();
  const folder: Folder = {
    id: uid(),
    name,
    parentId,
    createdAt: now,
    updatedAt: now,
    order: now,
  };
  await db.folders.add(folder);
  return folder;
}

export async function seedIfEmpty() {
  const count = await db.notes.count();
  if (count > 0) return;
  const welcome = await createNote({
    title: "Welcome to InkNest",
    contentText: "Welcome to InkNest — a calm place to think.",
    contentJson: JSON.stringify({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Welcome to InkNest" }] },
        { type: "paragraph", content: [{ type: "text", text: "A calm, offline-first place to think and write. Everything you type is saved locally in your browser." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Getting started" }] },
        { type: "bulletList", content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Press " }, { type: "text", marks: [{ type: "code" }], text: "Ctrl+K" }, { type: "text", text: " to open the command palette." }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Press " }, { type: "text", marks: [{ type: "code" }], text: "Ctrl+N" }, { type: "text", text: " to create a new note." }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Right-click any note or folder in the sidebar for more actions." }] }] },
        ]},
      ],
    }),
  });
  return welcome;
}
