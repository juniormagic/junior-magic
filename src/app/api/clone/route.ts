import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { deckId } = await req.json();
  if (!deckId) {
    return NextResponse.json({ error: "deckId is required" }, { status: 400 });
  }

  // Fetch source deck
  const { data: sourceDeck, error: deckErr } = await supabase
    .from("decks")
    .select("*")
    .eq("id", deckId)
    .eq("visibility", "public")
    .single();

  if (deckErr || !sourceDeck) {
    return NextResponse.json({ error: "Deck not found or not public" }, { status: 404 });
  }

  // Don't let users clone their own deck
  if (sourceDeck.owner_id === user.id) {
    return NextResponse.json({ error: "You already own this deck" }, { status: 400 });
  }

  // Fetch source cards
  const { data: sourceCards, error: cardsErr } = await supabase
    .from("cards")
    .select("*")
    .eq("deck_id", deckId)
    .order("position");

  if (cardsErr) {
    return NextResponse.json({ error: "Failed to fetch cards" }, { status: 500 });
  }

  // Create cloned deck
  const { data: newDeck, error: newDeckErr } = await supabase
    .from("decks")
    .insert({
      owner_id: user.id,
      title: sourceDeck.title,
      description: sourceDeck.description,
      subject: sourceDeck.subject,
      visibility: "private",
      cloned_from: deckId,
    })
    .select()
    .single();

  if (newDeckErr || !newDeck) {
    return NextResponse.json({ error: "Failed to create deck" }, { status: 500 });
  }

  // Clone cards
  if (sourceCards && sourceCards.length > 0) {
    const { error: insertErr } = await supabase.from("cards").insert(
      sourceCards.map((c: {
        front: string;
        back: string;
        hint: string | null;
        notes: string | null;
        position: number;
      }) => ({
        deck_id: newDeck.id,
        front: c.front,
        back: c.back,
        hint: c.hint,
        notes: c.notes,
        position: c.position,
      }))
    );

    if (insertErr) {
      // Rollback deck creation
      await supabase.from("decks").delete().eq("id", newDeck.id);
      return NextResponse.json({ error: "Failed to clone cards" }, { status: 500 });
    }
  }

  // Increment clone count on source deck (best-effort)
  await supabase
    .from("decks")
    .update({ clone_count: (sourceDeck.clone_count ?? 0) + 1 })
    .eq("id", deckId);

  return NextResponse.json({ deckId: newDeck.id });
}
