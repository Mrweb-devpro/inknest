"use client";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, seedIfEmpty } from "@/lib/db";
import { useApp } from "@/lib/store";
import { useThemeSync } from "@/lib/theme";
import { Sidebar } from "@/components/Sidebar";
import { RightPanel } from "@/components/RightPanel";
import { TopBar } from "@/components/TopBar";
import { CommandPalette } from "@/components/CommandPalette";
import { NoteEditor } from "@/components/editor/NoteEditor";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";

export default function Page() {
  useThemeSync();
  const {
    activeNoteId,
    setActiveNoteId,
    sidebarOpen,
    rightPanelOpen,
    setCommandOpen,
  } = useApp();

  const notes = useLiveQuery(() => db.notes.toArray(), []);
  const activeNote = useLiveQuery(
    async () => (activeNoteId ? await db.notes.get(activeNoteId) : undefined),
    [activeNoteId],
  );

  // Seed on first load, choose an initial note
  useEffect(() => {
    (async () => {
      const seeded = await seedIfEmpty();
      if (seeded && !useApp.getState().activeNoteId)
        useApp.getState().setActiveNoteId(seeded.id);
    })();
  }, []);

  // Fallback: if no active note but notes exist, pick most recent visible
  useEffect(() => {
    if (!notes) return;
    if (activeNoteId && notes.some((n) => n.id === activeNoteId)) return;
    const first = notes
      .filter((n) => !n.trashed && !n.archived)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (first) setActiveNoteId(first.id);
  }, [notes, activeNoteId, setActiveNoteId]);

  // Track opens
  useEffect(() => {
    if (!activeNoteId) return;
    db.notes.get(activeNoteId).then((n) => {
      if (n)
        db.notes.update(activeNoteId, {
          openedAt: Date.now(),
          openCount: n.openCount + 1,
        });
    });
  }, [activeNoteId]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      } else if (mod && e.key.toLowerCase() === "n" && !e.shiftKey) {
        e.preventDefault();
        (async () => {
          const { createNote } = await import("@/lib/db");
          const n = await createNote();
          setActiveNoteId(n.id);
        })();
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setCommandOpen(true);
      } else if (mod && e.key === "\\") {
        e.preventDefault();
        useApp.getState().toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCommandOpen, setActiveNoteId]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground">
      <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
        {sidebarOpen && (
          <>
            <ResizablePanel
              defaultSize={20}
              minSize={14}
              maxSize={250}
              id="sidebar"
            >
              <Sidebar />
            </ResizablePanel>
            <ResizableHandle withHandle />
          </>
        )}

        <ResizablePanel defaultSize={rightPanelOpen ? 55 : 80} id="main">
          <div className="flex h-full flex-col">
            <TopBar title={activeNote?.title || "InkNest"} />
            <div className="flex-1 overflow-hidden">
              {activeNote ? (
                <motion.div
                  key={activeNote.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <NoteEditor note={activeNote} />
                </motion.div>
              ) : (
                <EmptyState />
              )}
            </div>
          </div>
        </ResizablePanel>

        {rightPanelOpen && activeNote && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel
              defaultSize={25}
              minSize={18}
              maxSize={250}
              id="right"
            >
              <RightPanel note={activeNote} />
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>

      <CommandPalette />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <FileText className="size-6" />
      </div>
      <h2 className="font-serif text-2xl font-semibold">
        A calm place to think
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Pick a note on the left, or press{" "}
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-xs">
          Ctrl+N
        </kbd>{" "}
        to start a new one.
      </p>
    </div>
  );
}
