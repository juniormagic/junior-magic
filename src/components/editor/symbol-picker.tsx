"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SYMBOLS, CATEGORIES, CATEGORY_LABELS, searchSymbols } from "@/lib/symbols";
import type { SymbolEntry } from "@/lib/types";

const RECENTLY_USED_KEY = "flashcard_recent_symbols";
const MAX_RECENT = 16;

function getRecent(): SymbolEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(RECENTLY_USED_KEY);
    if (!stored) return [];
    const names: string[] = JSON.parse(stored);
    return names
      .map((n) => SYMBOLS.find((s) => s.name === n))
      .filter((s): s is SymbolEntry => !!s);
  } catch {
    return [];
  }
}

function addRecent(entry: SymbolEntry) {
  if (typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(RECENTLY_USED_KEY);
    const names: string[] = stored ? JSON.parse(stored) : [];
    const updated = [entry.name, ...names.filter((n) => n !== entry.name)].slice(0, MAX_RECENT);
    localStorage.setItem(RECENTLY_USED_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

interface Props {
  onInsert: (symbol: string) => void;
}

export function SymbolPicker({ onInsert }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [recent, setRecent] = useState<SymbolEntry[]>([]);

  function handleOpen(isOpen: boolean) {
    setOpen(isOpen);
    if (isOpen) setRecent(getRecent());
  }

  function handleInsert(entry: SymbolEntry) {
    const toInsert = entry.latex ?? entry.symbol;
    onInsert(toInsert);
    addRecent(entry);
    setRecent(getRecent());
  }

  const searchResults = useMemo(
    () => (search.trim() ? searchSymbols(search) : []),
    [search]
  );

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger
        className="inline-flex items-center justify-center h-8 w-8 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        title="Symbol picker (Ω)"
        aria-label="Open symbol picker"
      >
        <span className="font-serif text-base">Ω</span>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3" side="bottom" align="end">
        <Input
          placeholder="Search: alpha, integral, sqrt…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3 text-sm h-8"
          autoFocus
        />

        {search.trim() ? (
          <ScrollArea className="h-48">
            <div className="flex flex-wrap gap-1 p-1">
              {searchResults.length === 0 && (
                <p className="text-xs text-muted-foreground p-2">No results</p>
              )}
              {searchResults.map((s) => (
                <SymbolButton key={s.name} entry={s} onInsert={handleInsert} />
              ))}
            </div>
          </ScrollArea>
        ) : (
          <Tabs defaultValue="greek">
            <TabsList className="flex flex-wrap h-auto gap-0.5 mb-2">
              {recent.length > 0 && (
                <TabsTrigger value="recent" className="text-xs px-2 py-1 h-7">Recent</TabsTrigger>
              )}
              {CATEGORIES.map((cat) => (
                <TabsTrigger key={cat} value={cat} className="text-xs px-2 py-1 h-7">
                  {CATEGORY_LABELS[cat]}
                </TabsTrigger>
              ))}
            </TabsList>

            {recent.length > 0 && (
              <TabsContent value="recent" className="mt-0">
                <ScrollArea className="h-40">
                  <div className="flex flex-wrap gap-1 p-1">
                    {recent.map((s) => (
                      <SymbolButton key={s.name} entry={s} onInsert={handleInsert} />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            )}

            {CATEGORIES.map((cat) => (
              <TabsContent key={cat} value={cat} className="mt-0">
                <ScrollArea className="h-40">
                  <div className="flex flex-wrap gap-1 p-1">
                    {SYMBOLS.filter((s) => s.category === cat).map((s) => (
                      <SymbolButton key={s.name} entry={s} onInsert={handleInsert} />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </PopoverContent>
    </Popover>
  );
}

function SymbolButton({
  entry,
  onInsert,
}: {
  entry: SymbolEntry;
  onInsert: (e: SymbolEntry) => void;
}) {
  const display =
    entry.category === "latex"
      ? entry.symbol.slice(0, 10) + (entry.symbol.length > 10 ? "…" : "")
      : entry.symbol;

  return (
    <button
      type="button"
      className="inline-flex items-center justify-center h-8 min-w-8 px-1.5 rounded border border-input bg-background font-mono text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
      title={`${entry.name}${entry.latex ? ` → ${entry.latex}` : ""}`}
      onClick={() => onInsert(entry)}
    >
      {display}
    </button>
  );
}
