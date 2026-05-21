"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CardPreview } from "@/components/cards/card-preview";
import { getSchedulingInfo } from "@/lib/fsrs";
import { Eye, Lightbulb } from "lucide-react";
import type { Card as FlashCard, Rating } from "@/lib/types";
import { cn } from "@/lib/utils";

const RATING_COLORS: Record<Rating, string> = {
  1: "border-red-500 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400",
  2: "border-orange-500 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400",
  3: "border-green-500 bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400",
  4: "border-blue-500 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400",
};

const RATING_LABELS: Record<Rating, string> = {
  1: "Again",
  2: "Hard",
  3: "Good",
  4: "Easy",
};

const RATING_KEYS: Record<string, Rating> = {
  "1": 1, "2": 2, "3": 3, "4": 4,
};

interface Props {
  card: FlashCard;
  onRate: (rating: Rating) => void;
  showHint: boolean;
  onShowHint: () => void;
}

export function FSRSReviewCard({ card, onRate, showHint, onShowHint }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [rating, setRating] = useState<Rating | null>(null);
  const schedulingInfo = getSchedulingInfo(card.review_state ?? null);

  // Reset on card change
  useEffect(() => {
    setRevealed(false);
    setRating(null);
  }, [card.id]);

  const handleRate = useCallback(
    (r: Rating) => {
      if (rating) return;
      setRating(r);
      setTimeout(() => onRate(r), 150);
    },
    [onRate, rating]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!revealed) setRevealed(true);
      }
      if (revealed && RATING_KEYS[e.key]) {
        handleRate(RATING_KEYS[e.key]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, handleRate]);

  return (
    <div className="w-full space-y-6">
      {/* Flashcard */}
      <Card className={cn("w-full transition-all", revealed && "border-primary/30")}>
        <CardContent className="p-8">
          {/* Front */}
          <div className="text-center space-y-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Question</p>
            <div className="text-lg">
              <CardPreview content={card.front} />
            </div>
          </div>

          {/* Hint */}
          {card.hint && (
            <div className="mt-4 text-center">
              {showHint ? (
                <div className="text-sm text-muted-foreground italic border border-dashed rounded p-2">
                  <Lightbulb className="w-3 h-3 inline mr-1" />
                  <CardPreview content={card.hint} />
                </div>
              ) : (
                <Button variant="ghost" size="sm" className="text-xs gap-1" onClick={onShowHint}>
                  <Lightbulb className="w-3 h-3" /> Show hint
                </Button>
              )}
            </div>
          )}

          {/* Separator */}
          {revealed && (
            <>
              <div className="my-6 border-t" />
              {/* Back */}
              <div className="text-center space-y-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Answer</p>
                <div className="text-lg">
                  <CardPreview content={card.back} />
                </div>
                {card.notes && (
                  <div className="text-sm text-muted-foreground bg-muted/50 rounded p-3 text-left mt-4">
                    <CardPreview content={card.notes} />
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Action area */}
      {!revealed ? (
        <Button
          className="w-full h-14 text-base gap-2"
          onClick={() => setRevealed(true)}
        >
          <Eye className="w-5 h-5" />
          Show answer
          <span className="text-xs opacity-60 ml-1">[Space]</span>
        </Button>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {([1, 2, 3, 4] as Rating[]).map((r) => (
            <Button
              key={r}
              variant="outline"
              className={cn(
                "h-16 sm:h-20 flex flex-col gap-1 border-2 text-sm font-semibold transition-all",
                RATING_COLORS[r],
                rating === r && "scale-95 opacity-70"
              )}
              onClick={() => handleRate(r)}
              disabled={!!rating}
            >
              <span className="text-base">{RATING_LABELS[r]}</span>
              <span className="text-xs opacity-70 font-normal">
                {schedulingInfo[r]?.interval}
              </span>
              <span className="text-xs opacity-40 font-normal hidden sm:block">[{r}]</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
