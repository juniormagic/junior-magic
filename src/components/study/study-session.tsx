"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { scheduleCard } from "@/lib/fsrs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Keyboard } from "lucide-react";
import { FSRSReviewCard } from "./fsrs-review-card";
import { TypeAnswerCard } from "./type-answer-card";
import { SessionComplete } from "./session-complete";
import { toast } from "sonner";
import type { Card, Rating, Deck } from "@/lib/types";

interface Props {
  deck: Deck;
  initialCards: Card[];
  userId: string;
  mode: "fsrs" | "type";
}

export function StudySession({ deck, initialCards, userId, mode }: Props) {
  const supabase = createClient();
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [stats, setStats] = useState({ again: 0, hard: 0, good: 0, easy: 0, total: 0 });
  const [startedAt] = useState(new Date());
  const [showHint, setShowHint] = useState(false);

  const currentCard = cards[currentIndex];

  if (initialCards.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-8">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Nothing to study!</h2>
          <p className="text-muted-foreground">
            All cards are up to date. Come back later for your next review.
          </p>
          <Link href="/dashboard">
            <Button>Back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  async function handleRating(rating: Rating) {
    if (!currentCard) return;

    const card = currentCard;
    const reviewState = card.review_state ?? null;
    const now = new Date();

    const result = scheduleCard(reviewState, rating, now);

    const stateBefore = reviewState?.state ?? "new";
    const stateAfter = result.state;

    // Upsert review_state
    const { error: rsErr } = await supabase.from("review_state").upsert(
      {
        user_id: userId,
        card_id: card.id,
        stability: result.stability,
        difficulty: result.difficulty,
        due: result.due.toISOString(),
        elapsed_days: result.elapsed_days,
        scheduled_days: result.scheduled_days,
        reps: result.reps,
        lapses: result.lapses,
        state: result.state,
        last_review: now.toISOString(),
      },
      { onConflict: "user_id,card_id" }
    );

    if (rsErr) {
      toast.error("Failed to save review");
      return;
    }

    // Insert review_log
    await supabase.from("review_log").insert({
      user_id: userId,
      card_id: card.id,
      rating,
      state_before: stateBefore,
      state_after: stateAfter,
      elapsed_days: result.elapsed_days,
      scheduled_days: result.scheduled_days_result,
      reviewed_at: now.toISOString(),
    });

    // Update stats
    setStats((prev) => ({
      ...prev,
      total: prev.total + 1,
      again: prev.again + (rating === 1 ? 1 : 0),
      hard: prev.hard + (rating === 2 ? 1 : 0),
      good: prev.good + (rating === 3 ? 1 : 0),
      easy: prev.easy + (rating === 4 ? 1 : 0),
    }));

    // If Again: push card back into queue (reinsert 3 positions ahead)
    if (rating === 1) {
      const updatedCard = {
        ...card,
        review_state: {
          ...(reviewState ?? {
            id: crypto.randomUUID(),
            user_id: userId,
            card_id: card.id,
            reps: 0,
            lapses: 0,
          }),
          stability: result.stability,
          difficulty: result.difficulty,
          due: result.due.toISOString(),
          elapsed_days: result.elapsed_days,
          scheduled_days: result.scheduled_days,
          reps: result.reps,
          lapses: result.lapses,
          state: result.state,
          last_review: now.toISOString(),
        } as Card["review_state"],
      };
      setCards((prev) => {
        const next = [...prev];
        next.splice(currentIndex, 1);
        const insertAt = Math.min(currentIndex + 3, next.length);
        next.splice(insertAt, 0, updatedCard);
        return next;
      });
      // Don't advance index — next card is already at currentIndex after splice
      setShowHint(false);
      return;
    }

    // Advance to next card
    if (currentIndex + 1 >= cards.length) {
      setDone(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
    setShowHint(false);
  }

  // Keyboard shortcuts
  useEffect(() => {
    if (done) return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "h") setShowHint(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done]);

  if (done) {
    return (
      <SessionComplete
        deck={deck}
        stats={stats}
        duration={Math.round((new Date().getTime() - startedAt.getTime()) / 1000)}
      />
    );
  }

  const progress = Math.round((currentIndex / cards.length) * 100);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b px-4 py-3 flex items-center gap-4">
        <Link href={`/decks/${deck.id}/edit`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <p className="text-sm font-medium truncate">{deck.title}</p>
          <Progress value={progress} className="h-1 mt-1" />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{currentIndex + 1}/{cards.length}</span>
          <Badge variant={mode === "type" ? "secondary" : "default"} className="text-xs">
            {mode === "fsrs" ? "Review" : "Type"}
          </Badge>
        </div>
        <Link href={`/decks/${deck.id}/study?mode=${mode === "fsrs" ? "type" : "fsrs"}`}>
          <Button variant="outline" size="sm" className="text-xs hidden sm:flex">
            Switch to {mode === "fsrs" ? "Type" : "Review"} mode
          </Button>
        </Link>
      </header>

      {/* Card */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-2xl mx-auto w-full">
        {mode === "fsrs" ? (
          <FSRSReviewCard
            card={currentCard}
            onRate={handleRating}
            showHint={showHint}
            onShowHint={() => setShowHint(true)}
          />
        ) : (
          <TypeAnswerCard
            card={currentCard}
            onRate={handleRating}
            showHint={showHint}
            onShowHint={() => setShowHint(true)}
          />
        )}
      </main>

      {/* Keyboard hint */}
      <footer className="border-t px-4 py-2 flex items-center justify-center gap-1 text-xs text-muted-foreground">
        <Keyboard className="w-3 h-3" />
        {mode === "fsrs"
          ? "Space = show answer · 1-4 = rate · H = hint"
          : "Enter = check answer · H = hint"}
      </footer>
    </div>
  );
}
