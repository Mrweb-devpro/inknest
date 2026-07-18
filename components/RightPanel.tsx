import { useLiveQuery } from "dexie-react-hooks";
import { db, type Note } from "@/lib/db";
import { useApp } from "@/lib/store";
import { formatDistanceToNow } from "date-fns";
import { Star, Pin, Hash } from "lucide-react";

interface Props { note: Note }

function extractHeadings(json: string) {
  try {
    const doc = JSON.parse(json);
    const out: { level: number; text: string }[] = [];
    const walk = (n: any) => {
      if (!n) return;
      if (n.type === "heading") {
        const text = (n.content ?? []).map((c: any) => c.text ?? "").join("");
        if (text.trim()) out.push({ level: n.attrs?.level ?? 1, text });
      }
      (n.content ?? []).forEach(walk);
    };
    walk(doc);
    return out;
  } catch { return []; }
}

export function RightPanel({ note }: Props) {
  const liveNote = useLiveQuery(() => db.notes.get(note.id), [note.id]);
  const n = liveNote ?? note;
  const { editorFontSize, setEditorFontSize } = useApp();

  const wordCount = n.contentText.trim() ? n.contentText.trim().split(/\s+/).length : 0;
  const charCount = n.contentText.length;
  const readMin = Math.max(1, Math.round(wordCount / 220));
  const headings = extractHeadings(n.contentJson);

  return (
    <aside className="flex h-full w-full flex-col overflow-hidden border-l border-border bg-card/40">
      <div className="border-b border-border px-5 py-4">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Document</div>
        <div className="mt-1 truncate font-serif text-lg font-semibold">{n.title || "Untitled"}</div>
        <div className="mt-1 text-xs text-muted-foreground">Edited {formatDistanceToNow(n.updatedAt, { addSuffix: true })}</div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 text-sm">
        <div className="mb-5 grid grid-cols-3 gap-2">
          <Stat label="Words" value={wordCount} />
          <Stat label="Chars" value={charCount} />
          <Stat label="Read" value={`${readMin}m`} />
        </div>

        <div className="mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">Outline</div>
        {headings.length === 0 && <div className="text-xs italic text-muted-foreground">Add headings with H1/H2/H3 to build an outline.</div>}
        <ul className="grid gap-0.5">
          {headings.map((h, i) => (
            <li key={i} style={{ paddingLeft: (h.level - 1) * 10 }}>
              <div className="flex items-center gap-1.5 truncate rounded-md py-1 text-sm text-foreground/80 hover:text-foreground">
                <Hash className="size-3 opacity-50" />
                <span className="truncate">{h.text}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">Properties</div>
        <dl className="grid grid-cols-3 gap-y-1 text-xs">
          <dt className="col-span-1 text-muted-foreground">Created</dt><dd className="col-span-2">{new Date(n.createdAt).toLocaleString()}</dd>
          <dt className="col-span-1 text-muted-foreground">Updated</dt><dd className="col-span-2">{new Date(n.updatedAt).toLocaleString()}</dd>
          <dt className="col-span-1 text-muted-foreground">Status</dt>
          <dd className="col-span-2 flex flex-wrap gap-1">
            {n.pinned && <Badge><Pin className="size-3" /> Pinned</Badge>}
            {n.favorite && <Badge><Star className="size-3" /> Favorite</Badge>}
            {n.archived && <Badge>Archived</Badge>}
            {n.trashed && <Badge>Trashed</Badge>}
            {!n.pinned && !n.favorite && !n.archived && !n.trashed && <span className="text-muted-foreground">—</span>}
          </dd>
        </dl>

        <div className="mt-6 mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">Display</div>
        <label className="flex items-center justify-between text-xs">
          <span>Font size</span>
          <input type="range" min={14} max={22} value={editorFontSize} onChange={(e) => setEditorFontSize(Number(e.target.value))} />
        </label>
      </div>
    </aside>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-background/50 px-2.5 py-2">
      <div className="text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-serif text-lg font-semibold leading-none mt-1">{value}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-1.5 py-0.5 text-[10px]">{children}</span>;
}
