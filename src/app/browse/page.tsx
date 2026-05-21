import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { BrowseGrid } from "@/components/cards/browse-grid";
import type { Deck } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ q?: string; subject?: string; sort?: string }>;
}

export default async function BrowsePage({ searchParams }: Props) {
  const { q, subject, sort } = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  let profile = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    profile = data;
  }

  let query = supabase
    .from("decks")
    .select("*, owner:profiles(id, username, display_name), cards(count)")
    .eq("visibility", "public");

  if (q?.trim()) {
    query = query.ilike("title", `%${q.trim()}%`);
  }
  if (subject?.trim() && subject !== "all") {
    query = query.eq("subject", subject.trim());
  }

  if (sort === "popular") {
    query = query.order("clone_count", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data: rawDecks } = await query.limit(50);
  const decks: Deck[] = (rawDecks ?? []).map((d: Record<string, unknown>) => ({
    ...d,
    card_count: Array.isArray(d.cards)
      ? (d.cards[0] as { count: number }).count
      : 0,
  })) as Deck[];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Browse Public Decks</h1>
        <BrowseGrid
          decks={decks}
          userId={user?.id}
          initialSearch={q ?? ""}
          initialSubject={subject ?? "all"}
          initialSort={sort ?? "recent"}
        />
      </main>
    </div>
  );
}
