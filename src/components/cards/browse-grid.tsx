"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { BookOpen, Copy, Play, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Deck } from "@/lib/types";
import Link from "next/link";

const SUBJECTS = [
  "all", "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science",
  "Engineering", "Medicine", "History", "Languages", "Economics", "Other",
];

interface Props {
  decks: Deck[];
  userId?: string;
  initialSearch: string;
  initialSubject: string;
  initialSort: string;
}

export function BrowseGrid({ decks, userId, initialSearch, initialSubject, initialSort }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [subject, setSubject] = useState(initialSubject || "all");
  const [sort, setSort] = useState(initialSort || "recent");
  const [cloning, setCloning] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const supabase = createClient();

  function applyFilters(newSearch?: string, newSubject?: string, newSort?: string) {
    const s = newSearch ?? search;
    const sub = newSubject ?? subject;
    const srt = newSort ?? sort;
    const params = new URLSearchParams();
    if (s) params.set("q", s);
    if (sub && sub !== "all") params.set("subject", sub);
    if (srt && srt !== "recent") params.set("sort", srt);
    startTransition(() => {
      router.push(`/browse?${params.toString()}`);
    });
  }

  async function handleClone(deck: Deck) {
    if (!userId) {
      toast.error("Sign in to clone decks");
      router.push("/login");
      return;
    }
    setCloning(deck.id);
    try {
      const res = await fetch("/api/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deckId: deck.id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Clone failed");
      toast.success(`"${deck.title}" cloned to your library!`);
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Clone failed");
    } finally {
      setCloning(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search decks…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") applyFilters(search);
            }}
          />
        </div>
        <Select
          value={subject}
          onValueChange={(v) => { const val = v ?? "all"; setSubject(val); applyFilters(undefined, val); }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Subject" />
          </SelectTrigger>
          <SelectContent>
            {SUBJECTS.map((s) => (
              <SelectItem key={s} value={s}>
                {s === "all" ? "All subjects" : s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={sort}
          onValueChange={(v) => { const val = v ?? "recent"; setSort(val); applyFilters(undefined, undefined, val); }}
        >
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most recent</SelectItem>
            <SelectItem value="popular">Most popular</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => applyFilters(search)} disabled={isPending}>
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      {/* Deck grid */}
      {decks.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No public decks found</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <Card key={deck.id} className="hover:shadow-md transition-shadow flex flex-col">
              <CardHeader className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-tight">{deck.title}</CardTitle>
                  {deck.subject && (
                    <Badge variant="outline" className="text-xs flex-shrink-0">{deck.subject}</Badge>
                  )}
                </div>
                {deck.description && (
                  <CardDescription className="text-sm line-clamp-2">{deck.description}</CardDescription>
                )}
                <div className="text-xs text-muted-foreground mt-2 space-y-0.5">
                  <p>{deck.card_count ?? 0} cards</p>
                  {deck.clone_count > 0 && (
                    <p>{deck.clone_count} clone{deck.clone_count !== 1 ? "s" : ""}</p>
                  )}
                  {deck.owner && (
                    <p>by {(deck.owner as { display_name?: string; username?: string }).display_name ?? (deck.owner as { username?: string }).username ?? "Unknown"}</p>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 gap-1"
                  onClick={() => handleClone(deck)}
                  disabled={cloning === deck.id}
                >
                  {cloning === deck.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  Clone
                </Button>
                {userId && (
                  <Link href={`/decks/${deck.id}/study`} className="flex-1">
                    <Button size="sm" className="w-full gap-1">
                      <Play className="w-3.5 h-3.5" />
                      Study
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
