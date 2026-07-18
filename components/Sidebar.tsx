import { useLiveQuery } from "dexie-react-hooks";
import { db, createNote, createFolder, type Note, type Folder } from "@/lib/db";
import { useApp, type SidebarView } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger,
  ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent,
} from "@/components/ui/context-menu";
import {
  ChevronRight, FileText, FolderIcon, FolderPlus, Plus, Search, Star, Clock, Archive, Trash2,
  Pin, Copy, Palette,
} from "lucide-react";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";

const COLORS: { name: string; value: Note["color"]; hex: string }[] = [
  { name: "None", value: "none", hex: "transparent" },
  { name: "Red", value: "red", hex: "#ef4444" },
  { name: "Amber", value: "amber", hex: "#f59e0b" },
  { name: "Green", value: "green", hex: "#10b981" },
  { name: "Blue", value: "blue", hex: "#3b82f6" },
  { name: "Violet", value: "violet", hex: "#8b5cf6" },
  { name: "Pink", value: "pink", hex: "#ec4899" },
];

function colorHex(c: Note["color"]) {
  return COLORS.find((x) => x.value === c)?.hex ?? "transparent";
}

export function Sidebar() {
  const { view, setView, activeNoteId, setActiveNoteId, setCommandOpen, sort } = useApp();
  const [query, setQuery] = useState("");

  const notes = useLiveQuery(() => db.notes.toArray(), []) ?? [];
  const folders = useLiveQuery(() => db.folders.toArray(), []) ?? [];

  const filteredNotes = useMemo(() => {
    let n = notes.slice();
    if (view === "trash") n = n.filter((x) => x.trashed);
    else if (view === "archive") n = n.filter((x) => x.archived && !x.trashed);
    else if (view === "favorites") n = n.filter((x) => x.favorite && !x.trashed && !x.archived);
    else if (view === "recent") n = n.filter((x) => !x.trashed && !x.archived).sort((a, b) => b.openedAt - a.openedAt).slice(0, 15);
    else n = n.filter((x) => !x.trashed && !x.archived);

    if (query.trim()) {
      const q = query.toLowerCase();
      n = n.filter((x) => x.title.toLowerCase().includes(q) || x.contentText.toLowerCase().includes(q));
    }
    if (view !== "recent") {
      switch (sort) {
        case "updated": n.sort((a, b) => b.updatedAt - a.updatedAt); break;
        case "created": n.sort((a, b) => b.createdAt - a.createdAt); break;
        case "az": n.sort((a, b) => a.title.localeCompare(b.title)); break;
        case "za": n.sort((a, b) => b.title.localeCompare(a.title)); break;
        case "opened": n.sort((a, b) => b.openCount - a.openCount); break;
        case "manual": n.sort((a, b) => a.order - b.order); break;
      }
      n.sort((a, b) => Number(b.pinned) - Number(a.pinned));
    }
    return n;
  }, [notes, view, query, sort]);

  const rootFolders = folders.filter((f) => f.parentId === null).sort((a, b) => a.order - b.order);
  const showTree = view === "all" && !query;

  async function onNewNote() {
    const n = await createNote();
    setActiveNoteId(n.id);
  }
  async function onNewFolder() {
    await createFolder();
  }

  return (
    <aside className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2 border-b border-sidebar-border px-3 py-3">
        <div className="flex size-7 items-center justify-center rounded-md bg-warm text-white font-serif text-sm font-semibold">I</div>
        <div className="flex flex-col leading-tight">
          <span className="font-serif text-[15px] font-semibold tracking-tight">InkNest</span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">A calmer notebook</span>
        </div>
      </div>

      <div className="p-2">
        <button
          onClick={() => setCommandOpen(true)}
          className="flex w-full items-center gap-2 rounded-md border border-sidebar-border bg-background/40 px-2.5 py-1.5 text-left text-sm text-muted-foreground transition hover:bg-background/70"
        >
          <Search className="size-3.5" />
          <span>Search all notes…</span>
          <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 text-[10px]">⌘K</kbd>
        </button>
      </div>

      <div className="flex items-center gap-1 px-2">
        <Button size="sm" variant="ghost" onClick={onNewNote} className="flex-1 justify-start gap-2">
          <Plus className="size-4" /> New note
        </Button>
        <Button size="icon" variant="ghost" onClick={onNewFolder} title="New folder" aria-label="New folder">
          <FolderPlus className="size-4" />
        </Button>
      </div>

      <nav className="mt-2 grid gap-0.5 px-2 text-sm">
        <NavItem icon={<FileText className="size-4" />} label="All notes" active={view === "all"} onClick={() => setView("all")} />
        <NavItem icon={<Star className="size-4" />} label="Favorites" active={view === "favorites"} onClick={() => setView("favorites")} />
        <NavItem icon={<Clock className="size-4" />} label="Recent" active={view === "recent"} onClick={() => setView("recent")} />
        <NavItem icon={<Archive className="size-4" />} label="Archive" active={view === "archive"} onClick={() => setView("archive")} />
        <NavItem icon={<Trash2 className="size-4" />} label="Trash" active={view === "trash"} onClick={() => setView("trash")} />
      </nav>

      <div className="mt-3 px-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter notes"
          className="h-8 bg-background/60"
        />
      </div>

      <div className="mt-2 flex-1 overflow-y-auto px-2 pb-4">
        {showTree ? (
          <FolderTree folders={rootFolders} allFolders={folders} notes={filteredNotes} activeId={activeNoteId} onSelect={(id) => setActiveNoteId(id)} />
        ) : (
          <div className="grid gap-0.5 pt-1">
            {filteredNotes.map((n) => (
              <NoteRow key={n.id} note={n} active={n.id === activeNoteId} onSelect={() => setActiveNoteId(n.id)} />
            ))}
            {filteredNotes.length === 0 && (
              <div className="px-2 py-6 text-center text-xs text-muted-foreground">No notes here yet.</div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-md px-2 py-1.5 text-left transition",
        active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/60",
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function FolderTree({ folders, allFolders, notes, activeId, onSelect }: {
  folders: Folder[]; allFolders: Folder[]; notes: Note[]; activeId: string | null; onSelect: (id: string) => void;
}) {
  const rootNotes = notes.filter((n) => n.folderId === null);
  return (
    <div className="grid gap-0.5 pt-1">
      {folders.map((f) => (
        <FolderNode key={f.id} folder={f} allFolders={allFolders} notes={notes} activeId={activeId} onSelect={onSelect} depth={0} />
      ))}
      {rootNotes.map((n) => (
        <NoteRow key={n.id} note={n} active={n.id === activeId} onSelect={() => onSelect(n.id)} />
      ))}
      {folders.length === 0 && rootNotes.length === 0 && (
        <div className="px-2 py-6 text-center text-xs text-muted-foreground">No notes yet. Press <kbd className="rounded border border-border bg-muted px-1">Ctrl+N</kbd></div>
      )}
    </div>
  );
}

function FolderNode({ folder, allFolders, notes, activeId, onSelect, depth }: {
  folder: Folder; allFolders: Folder[]; notes: Note[]; activeId: string | null; onSelect: (id: string) => void; depth: number;
}) {
  const { expandedFolders, toggleFolder } = useApp();
  const isOpen = expandedFolders[folder.id] ?? true;
  const childFolders = allFolders.filter((f) => f.parentId === folder.id).sort((a, b) => a.order - b.order);
  const childNotes = notes.filter((n) => n.folderId === folder.id);

  async function rename() {
    const name = window.prompt("Rename folder", folder.name);
    if (name && name.trim()) await db.folders.update(folder.id, { name: name.trim() });
  }
  async function del() {
    if (!confirm(`Delete folder "${folder.name}"? Notes will move to root.`)) return;
    await db.notes.where("folderId").equals(folder.id).modify({ folderId: null });
    await db.folders.delete(folder.id);
  }
  async function addSub() {
    await createFolder("New folder", folder.id);
  }
  async function addNote() {
    await createNote({ folderId: folder.id });
  }

  return (
    <div>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <button
            onClick={() => toggleFolder(folder.id)}
            className="group flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-sm hover:bg-sidebar-accent/60"
            style={{ paddingLeft: depth * 12 + 6 }}
          >
            <ChevronRight className={cn("size-3.5 shrink-0 transition-transform", isOpen && "rotate-90")} />
            <FolderIcon className="size-4 shrink-0 opacity-80" />
            <span className="truncate">{folder.name}</span>
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={addNote}>New note here</ContextMenuItem>
          <ContextMenuItem onSelect={addSub}>New sub-folder</ContextMenuItem>
          <ContextMenuItem onSelect={rename}>Rename</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem className="text-destructive" onSelect={del}>Delete folder</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      {isOpen && (
        <div>
          {childFolders.map((f) => (
            <FolderNode key={f.id} folder={f} allFolders={allFolders} notes={notes} activeId={activeId} onSelect={onSelect} depth={depth + 1} />
          ))}
          {childNotes.map((n) => (
            <NoteRow key={n.id} note={n} active={n.id === activeId} onSelect={() => onSelect(n.id)} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function NoteRow({ note, active, onSelect, depth = 0 }: { note: Note; active?: boolean; onSelect: () => void; depth?: number }) {
  async function toggleFav() { await db.notes.update(note.id, { favorite: !note.favorite }); }
  async function togglePin() { await db.notes.update(note.id, { pinned: !note.pinned }); }
  async function trash() { await db.notes.update(note.id, { trashed: true }); }
  async function restore() { await db.notes.update(note.id, { trashed: false, archived: false }); }
  async function archive() { await db.notes.update(note.id, { archived: true }); }
  async function permanentDelete() {
    if (!confirm("Delete permanently?")) return;
    await db.notes.delete(note.id);
  }
  async function duplicate() {
    await createNote({ title: note.title + " (copy)", contentJson: note.contentJson, contentText: note.contentText, folderId: note.folderId });
  }
  async function rename() {
    const name = window.prompt("Rename", note.title);
    if (name) await db.notes.update(note.id, { title: name });
  }
  async function setColor(c: Note["color"]) { await db.notes.update(note.id, { color: c }); }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <motion.button
          whileTap={{ scale: 0.985 }}
          onClick={onSelect}
          className={cn(
            "group flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm transition",
            active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/60",
          )}
          style={{ paddingLeft: depth * 12 + 8 }}
        >
          <span className="size-1.5 shrink-0 rounded-full" style={{ background: colorHex(note.color) }} />
          <FileText className="size-3.5 shrink-0 opacity-60" />
          <span className="flex-1 truncate">{note.title || "Untitled"}</span>
          {note.pinned && <Pin className="size-3 opacity-60" />}
          {note.favorite && <Star className="size-3 fill-current text-warm" />}
        </motion.button>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        {!note.trashed && <>
          <ContextMenuItem onSelect={rename}>Rename</ContextMenuItem>
          <ContextMenuItem onSelect={duplicate}><Copy className="mr-2 size-3.5" />Duplicate</ContextMenuItem>
          <ContextMenuItem onSelect={togglePin}><Pin className="mr-2 size-3.5" />{note.pinned ? "Unpin" : "Pin"}</ContextMenuItem>
          <ContextMenuItem onSelect={toggleFav}><Star className="mr-2 size-3.5" />{note.favorite ? "Unfavorite" : "Favorite"}</ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger><Palette className="mr-2 size-3.5" />Color label</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              {COLORS.map((c) => (
                <ContextMenuItem key={c.value} onSelect={() => setColor(c.value)}>
                  <span className="mr-2 inline-block size-3 rounded-full border border-border" style={{ background: c.hex }} />
                  {c.name}
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem onSelect={archive}><Archive className="mr-2 size-3.5" />Archive</ContextMenuItem>
          <ContextMenuItem className="text-destructive" onSelect={trash}><Trash2 className="mr-2 size-3.5" />Move to trash</ContextMenuItem>
        </>}
        {note.trashed && <>
          <ContextMenuItem onSelect={restore}>Restore</ContextMenuItem>
          <ContextMenuItem className="text-destructive" onSelect={permanentDelete}>Delete permanently</ContextMenuItem>
        </>}
      </ContextMenuContent>
    </ContextMenu>
  );
}
