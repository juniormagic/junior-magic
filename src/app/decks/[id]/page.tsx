import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CardPreview } from "@/components/cards/card-preview";
import { Edit, Play, ArrowLeft, BookOpen } from "lucide-react";
import type { Card as FlashCard } from "@/lib/types";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function DeckDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: deck }, { data: cards }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("decks")
      .select("*, owner:profiles(id,username,display_name)")
      .eq("id", id)
      .single(),
    supabase.from("cards").select("*").eq("deck_id", id).order("position"),
  ]);

  if (!deck) notFound();

  // Only owner or public can view
  if (deck.visibility === "private" && deck.owner_id !== user.id) notFound();

  const isOwner = deck.owner_id === user.id;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
        <div className="flex items-center gap-2">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold truncate">{deck.title}</h1>
              {deck.visibility === "public" && <Badge variant="secondary">Public</Badge>}
              {deck.subject && <Badge variant="outline">{deck.subject}</Badge>}
            </div>
            {deck.description && (
              <p className="text-muted-foreground text-sm mt-1">{deck.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isOwner && (
              <Link href={`/decks/${id}/edit`}>
                <Button variant="outline" className="gap-2">
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>
              </Link>
            )}
            <Link href={`/decks/${id}/study`}>
              <Button className="gap-2">
                <Play className="w-4 h-4" />
                Study
              </Button>
            </Link>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          {cards?.length ?? 0} cards
          {deck.cloned_from && " · Cloned deck"}
        </p>

        <div className="space-y-3">
          {(cards ?? []).map((card: FlashCard, i: number) => (
            <Card key={card.id}>
              <CardContent className="py-4 grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Front</p>
                  <CardPreview content={card.front} />
                </div>
                <div className="border-l pl-4">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Back</p>
                  <CardPreview content={card.back} />
                </div>
              </CardContent>
            </Card>
          ))}

          {(cards ?? []).length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="w-8 h-8 mx-auto mb-3" />
              <p>No cards yet</p>
              {isOwner && (
                <Link href={`/decks/${id}/edit`}>
                  <Button className="mt-4">Add cards</Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
