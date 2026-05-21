"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { CardPreview } from "@/components/cards/card-preview";
import { normalizeForComparison } from "@/lib/render";
import { CheckCircle2, XCircle, AlertCircle, Lightbulb } from "lucide-react";
import type { Card as FlashCard, Rating } from "@/lib/types";

interface DiffPart {
  value: string;
  added?: boolean;
  removed?: boolean;
}

function computeDiff(a: string, b: string): DiffPart[] {
  // Simple character-level diff using LCS
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const parts: DiffPart[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      parts.unshift({ value: a[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      parts.unshift({ value: b[j - 1], added: true });
      j--;
    } else {
      parts.unshift({ value: a[i - 1], removed: true });
      i--;
    }
  }

  // Merge consecutive parts of same type
  const merged: DiffPart[] = [];
  for (const p of parts) {
    const last = merged[merged.length - 1];
    if (last && !!last.added === !!p.added && !!last.removed === !!p.removed) {
      last.value += p.value;
    } else {
      merged.push({ ...p });
    }
  }
  return merged;
}

interface Props {
  card: FlashCard;
  onRate: (rating: Rating) => void;
  showHint: boolean;
  onShowHint: () => void;
}

type Phase = "typing" | "result";

export function TypeAnswerCard({ card, onRate, showHint, onShowHint }: Props) {
  const [phase, setPhase] = useState<Phase>("typing");
  const [answer, setAnswer] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [diff, setDiff] = useState<DiffPart[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPhase("typing");
    setAnswer("");
    setIsCorrect(false);
    setDiff([]);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [card.id]);

  function handleCheck() {
    const normalized = normalizeForComparison(answer);
    const expected = normalizeForComparison(card.back);
    const correct = normalized === expected;
    setIsCorrect(correct);
    setDiff(computeDiff(expected, normalized));
    setPhase("result");
  }

  const handleRate = useCallback(
    (r: Rating) => {
      onRate(r);
    },
    [onRate]
  );

  function handleMarkCorrect() {
    handleRate(2); // Hard — near-miss
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phase === "typing" && (e.key === "Enter") && !e.shiftKey) {
        e.preventDefault();
        if (answer.trim()) handleCheck();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, answer]);

  const similarityScore = (() => {
    if (diff.length === 0) return 100;
    const totalExpected = normalizeForComparison(card.back).length;
    const wrong = diff.filter((p) => p.removed).reduce((s, p) => s + p.value.length, 0);
    return totalExpected === 0 ? 100 : Math.max(0, Math.round(((totalExpected - wrong) / totalExpected) * 100));
  })();

  return (
    <div className="w-full space-y-6">
      <Card className="w-full">
        <CardContent className="p-8 space-y-6">
          {/* Front */}
          <div className="text-center space-y-2">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Question</p>
            <div className="text-lg">
              <CardPreview content={card.front} />
            </div>
          </div>

          {/* Hint */}
          {card.hint && (
            <div className="text-center">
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

          {/* Input area */}
          {phase === "typing" && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center">Type your answer:</p>
              <Input
                ref={inputRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Your answer here…"
                className="text-base h-12"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && answer.trim()) {
                    e.preventDefault();
                    handleCheck();
                  }
                }}
              />
              <Button
                className="w-full"
                onClick={handleCheck}
                disabled={!answer.trim()}
              >
                Check answer
              </Button>
            </div>
          )}

          {/* Result */}
          {phase === "result" && (
            <div className="space-y-4">
              {/* Result banner */}
              <div
                className={`flex items-center gap-2 p-3 rounded-lg ${
                  isCorrect
                    ? "bg-green-500/10 text-green-600 dark:text-green-400"
                    : similarityScore >= 70
                    ? "bg-orange-500/10 text-orange-600 dark:text-orange-400"
                    : "bg-red-500/10 text-red-600 dark:text-red-400"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                ) : similarityScore >= 70 ? (
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 flex-shrink-0" />
                )}
                <span className="font-medium">
                  {isCorrect ? "Correct!" : `${similarityScore}% match`}
                </span>
              </div>

              {/* Diff display */}
              {!isCorrect && (
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                    Your answer:
                  </p>
                  <div className="font-mono bg-muted/50 p-2 rounded text-sm break-words">
                    {diff.map((part, i) => (
                      <span
                        key={i}
                        className={
                          part.added
                            ? "bg-green-500/20 text-green-700 dark:text-green-300"
                            : part.removed
                            ? "bg-red-500/20 text-red-700 dark:text-red-300 line-through"
                            : ""
                        }
                      >
                        {part.value}
                      </span>
                    ))}
                  </div>
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide mt-2">
                    Correct answer:
                  </p>
                  <div className="bg-muted/50 p-2 rounded">
                    <CardPreview content={card.back} />
                  </div>
                </div>
              )}

              {card.notes && (
                <div className="text-sm text-muted-foreground bg-muted/50 rounded p-3">
                  <CardPreview content={card.notes} />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rating buttons */}
      {phase === "result" && (
        <div className="space-y-3">
          {!isCorrect && (
            <Button
              variant="outline"
              className="w-full border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-500/10"
              onClick={handleMarkCorrect}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Mark as correct (near-miss)
            </Button>
          )}
          <div className="grid grid-cols-3 gap-2">
            {isCorrect ? (
              <>
                <Button
                  variant="outline"
                  className="border-orange-500 bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400"
                  onClick={() => handleRate(2)}
                >
                  Hard
                </Button>
                <Button
                  variant="outline"
                  className="border-green-500 bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400"
                  onClick={() => handleRate(3)}
                >
                  Good
                </Button>
                <Button
                  variant="outline"
                  className="border-blue-500 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                  onClick={() => handleRate(4)}
                >
                  Easy
                </Button>
              </>
            ) : (
              <Button
                className="col-span-3 border-red-500 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400"
                variant="outline"
                onClick={() => handleRate(1)}
              >
                Again
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
