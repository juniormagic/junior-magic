import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Play, Edit, BookOpen, Flame, Brain, Bell } from "lucide-react";
import type { Deck } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: rawDecks }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("decks")
      .select("*, cards(count)")
      .eq("owner_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  const now = new Date().toISOString();

  // For each deck, count due cards
  const deckIds = (rawDecks ?? []).map((d: { id: string }) => d.id);
  let dueMap: Record<string, number> = {};
  if (deckIds.length > 0) {
    const { data: dueRows } = await supabase
      .from("review_state")
      .select("card_id, due, cards!inner(deck_id)")
      .eq("user_id", user.id)
      .lte("due", now)
      .in("cards.deck_id", deckIds);
    for (const row of dueRows ?? []) {
      const cards = row.cards;
      const deckId = Array.isArray(cards)
        ? (cards[0] as { deck_id: string }).deck_id
        : (cards as { deck_id: string }).deck_id;
      dueMap[deckId] = (dueMap[deckId] ?? 0) + 1;
    }
  }

  const decks: Deck[] = (rawDecks ?? []).map((d: Record<string, unknown>) => ({
    ...d,
    card_count: Array.isArray(d.cards) ? (d.cards[0] as { count: number }).count : 0,
    due_count: dueMap[d.id as string] ?? 0,
  })) as Deck[];

  // Stats
  const { count: totalReviews } = await supabase
    .from("review_log")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { count: goodReviews } = await supabase
    .from("review_log")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .in("rating", [3, 4]);

  const retention = totalReviews && totalReviews > 0
    ? Math.round(((goodReviews ?? 0) / totalReviews) * 100)
    : null;

  const totalDue = decks.reduce((sum, d) => sum + (d.due_count ?? 0), 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back{profile?.display_name ? `, ${profile.display_name}` : ""}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {totalDue > 0
                ? `${totalDue} card${totalDue !== 1 ? "s" : ""} due for review`
                : "You're all caught up!"}
            </p>
          </div>
          <Link href="/decks/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New deck
            </Button>
          </Link>
        </div>

        {/* Due cards banner */}
        {totalDue > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 dark:border-orange-900/50 dark:bg-orange-950/20 dark:text-orange-300">
            <Bell className="h-4 w-4 shrink-0" />
            <span>
              <strong>{totalDue}</strong> card{totalDue !== 1 ? "s" : ""} due for review across all decks
            </span>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Brain className="w-4 h-4" /> Cards reviewed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalReviews ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Flame className="w-4 h-4" /> Retention rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {retention !== null ? `${retention}%` : "—"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Decks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{decks.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Deck list */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">My Decks</h2>
          {decks.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No decks yet. Create your first one!</p>
                <Link href="/decks/new">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    Create deck
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {decks.map((deck) => (
                <Card key={deck.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold truncate">{deck.title}</h3>
                        {deck.visibility === "public" && (
                          <Badge variant="secondary" className="text-xs">Public</Badge>
                        )}
                        {deck.subject && (
                          <Badge variant="outline" className="text-xs">{deck.subject}</Badge>
                        )}
                        {(deck.due_count ?? 0) > 0 && (
                          <Badge className="text-xs border-0 bg-orange-500 text-white hover:bg-orange-500">
                            {deck.due_count} due
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {deck.card_count ?? 0} cards
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/decks/${deck.id}/edit`}>
                        <Button variant="ghost" size="icon">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href={`/decks/${deck.id}/study`}>
                        <Button size="sm" className="gap-2">
                          <Play className="w-4 h-4" />
                          Study
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
