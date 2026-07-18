import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Sun, Moon, Monitor,
  Wifi, WifiOff, Check, ArrowUpDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";

export function TopBar({ title }: { title: string }) {
  const { toggleSidebar, toggleRightPanel, theme, setTheme, sort, setSort } = useApp();
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  return (
    <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-card/60 px-2 backdrop-blur">
      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={toggleSidebar} aria-label="Toggle sidebar">
        <PanelLeftClose className="size-4" />
      </Button>
      <div className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
        <span className="font-serif text-foreground">{title}</span>
      </div>

      <div className="flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground">
        {online ? <><Wifi className="size-3 text-green-600" /> Local · Saved <Check className="size-3" /></> : <><WifiOff className="size-3 text-amber-600" /> Offline</>}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" className="h-8 w-8" title="Sort"><ArrowUpDown className="size-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Sort notes</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as any)}>
            <DropdownMenuRadioItem value="updated">Last modified</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="created">Date created</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="az">Alphabetical (A–Z)</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="za">Alphabetical (Z–A)</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="opened">Most opened</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="manual">Custom manual order</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" className="h-8 w-8" title="Theme">
            {theme === "dark" ? <Moon className="size-4" /> : theme === "light" ? <Sun className="size-4" /> : <Monitor className="size-4" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setTheme("light")}><Sun className="mr-2 size-4" />Light</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setTheme("dark")}><Moon className="mr-2 size-4" />Dark</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setTheme("system")}><Monitor className="mr-2 size-4" />System</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={toggleRightPanel} aria-label="Toggle info panel">
        <PanelRightClose className="size-4" />
      </Button>
    </header>
  );
}
