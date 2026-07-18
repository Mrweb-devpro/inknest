import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useApp } from "@/lib/store";
import { useLiveQuery } from "dexie-react-hooks";
import { db, createNote, createFolder } from "@/lib/db";
import { FileText, Plus, FolderPlus, Sun, Moon, Monitor, Star, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useMemo, useState } from "react";

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setActiveNoteId, setTheme } = useApp();
  const [q, setQ] = useState("");
  const notes = useLiveQuery(() => db.notes.filter((n) => !n.trashed).toArray(), []) ?? [];

  const results = useMemo(() => {
    const query = q.toLowerCase().trim();
    if (!query) {
      return notes.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8).map((n) => ({ note: n, snippet: n.contentText.slice(0, 80) }));
    }
    const out: { note: typeof notes[number]; snippet: string }[] = [];
    for (const n of notes) {
      const inTitle = n.title.toLowerCase().includes(query);
      const idx = n.contentText.toLowerCase().indexOf(query);
      const inBody = idx >= 0;
      if (!inTitle && !inBody) continue;
      const snippet = inBody ? n.contentText.slice(Math.max(0, idx - 30), idx + 80).replace(/\s+/g, " ").trim() : n.contentText.slice(0, 80);
      out.push({ note: n, snippet });
      if (out.length >= 20) break;
    }
    return out;
  }, [notes, q]);

  async function open(id: string) {
    setActiveNoteId(id);
    await db.notes.update(id, { openedAt: Date.now(), openCount: (await db.notes.get(id))!.openCount + 1 });
    setCommandOpen(false);
    setQ("");
  }

  return (
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
      <CommandInput placeholder="Search notes, run commands…" value={q} onValueChange={setQ} />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Notes">
          {results.map((r) => (
            <CommandItem key={r.note.id} value={r.note.id + " " + r.note.title + " " + r.snippet} onSelect={() => open(r.note.id)}>
              <FileText className="mr-2 size-4 opacity-70" />
              <div className="flex flex-col overflow-hidden">
                <span className="truncate">{r.note.title || "Untitled"}</span>
                <span className="truncate text-xs text-muted-foreground">{r.snippet || "—"}</span>
              </div>
              <span className="ml-auto text-[10px] text-muted-foreground">{formatDistanceToNow(r.note.updatedAt, { addSuffix: true })}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Actions">
          <CommandItem onSelect={async () => { const n = await createNote(); setActiveNoteId(n.id); setCommandOpen(false); }}>
            <Plus className="mr-2 size-4" /> New note
          </CommandItem>
          <CommandItem onSelect={async () => { await createFolder(); setCommandOpen(false); }}>
            <FolderPlus className="mr-2 size-4" /> New folder
          </CommandItem>
          <CommandItem onSelect={() => { useApp.getState().setView("favorites"); setCommandOpen(false); }}>
            <Star className="mr-2 size-4" /> Show favorites
          </CommandItem>
          <CommandItem onSelect={() => { useApp.getState().setView("trash"); setCommandOpen(false); }}>
            <Trash2 className="mr-2 size-4" /> Show trash
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Theme">
          <CommandItem onSelect={() => { setTheme("light"); setCommandOpen(false); }}><Sun className="mr-2 size-4" />Light</CommandItem>
          <CommandItem onSelect={() => { setTheme("dark"); setCommandOpen(false); }}><Moon className="mr-2 size-4" />Dark</CommandItem>
          <CommandItem onSelect={() => { setTheme("system"); setCommandOpen(false); }}><Monitor className="mr-2 size-4" />System</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
