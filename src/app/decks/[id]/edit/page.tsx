import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { DeckEditor } from "@/components/cards/deck-editor";
import type { Card, Deck } from "@/lib/types";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditDeckPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: deck }, { data: cards }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("decks").select("*").eq("id", id).eq("owner_id", user.id).single(),
    supabase.from("cards").select("*").eq("deck_id", id).order("position"),
  ]);

  if (!deck) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Edit deck</h1>
        <DeckEditor
          mode="edit"
          userId={user.id}
          deck={deck as Deck}
          initialCards={(cards ?? []) as Card[]}
        />
      </main>
    </div>
  );
}
