import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { StudySession } from "@/components/study/study-session";
import type { Card, ReviewState } from "@/lib/types";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}

const NEW_CARDS_PER_SESSION = 20;

export default async function StudyPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { mode: modeParam } = await searchParams;
  const mode = modeParam === "type" ? "type" : "fsrs";

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: deck } = await supabase
    .from("decks")
    .select("*")
    .eq("id", id)
    .single();

  if (!deck) notFound();

  // Cards for this deck
  const { data: rawCards } = await supabase
    .from("cards")
    .select("*")
    .eq("deck_id", id)
    .order("position");

  const cards = (rawCards ?? []) as Card[];
  if (cards.length === 0) {
    redirect(`/decks/${id}/edit`);
  }

  const cardIds = cards.map((c) => c.id);

  // FSRS review states for this user
  const { data: rawStates } = await supabase
    .from("review_state")
    .select("*")
    .eq("user_id", user.id)
    .in("card_id", cardIds);

  const stateMap = new Map<string, ReviewState>(
    (rawStates ?? []).map((s: ReviewState) => [s.card_id, s])
  );

  const now = new Date();

  // Due cards (have a review state and due <= now)
  const dueCards = cards.filter((c) => {
    const rs = stateMap.get(c.id);
    if (!rs) return false;
    if (rs.state === "new") return true;
    if (!rs.due) return false;
    return new Date(rs.due) <= now;
  });

  // New cards (no review state yet)
  const newCards = cards
    .filter((c) => !stateMap.has(c.id))
    .slice(0, NEW_CARDS_PER_SESSION);

  // Session queue: due first, then new
  const sessionCards = [...dueCards, ...newCards];

  // Attach states to cards
  const sessionCardsWithState: Card[] = sessionCards.map((c) => ({
    ...c,
    review_state: stateMap.get(c.id) ?? null,
  }));

  return (
    <StudySession
      deck={deck}
      initialCards={sessionCardsWithState}
      userId={user.id}
      mode={mode as "fsrs" | "type"}
    />
  );
}
