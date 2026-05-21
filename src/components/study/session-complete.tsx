"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, RotateCcw, BarChart3, Home } from "lucide-react";
import type { Deck } from "@/lib/types";

interface Props {
  deck: Deck;
  stats: {
    again: number;
    hard: number;
    good: number;
    easy: number;
    total: number;
  };
  duration: number;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export function SessionComplete({ deck, stats, duration }: Props) {
  const retention = stats.total > 0
    ? Math.round(((stats.good + stats.easy) / stats.total) * 100)
    : 0;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold">Session complete!</h1>
          <p className="text-muted-foreground mt-1">{deck.title}</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-4">
              <StatBlock label="Cards reviewed" value={stats.total} />
              <StatBlock label="Session time" value={formatDuration(duration)} />
              <StatBlock label="Retention" value={`${retention}%`} color={retention >= 70 ? "green" : "orange"} />
              <StatBlock label="Again" value={stats.again} color={stats.again > 0 ? "red" : undefined} />
            </div>

            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Breakdown:</span>
              </div>
              <div className="grid grid-cols-4 gap-1 text-xs text-center">
                {[
                  { label: "Again", count: stats.again, color: "text-red-500" },
                  { label: "Hard", count: stats.hard, color: "text-orange-500" },
                  { label: "Good", count: stats.good, color: "text-green-500" },
                  { label: "Easy", count: stats.easy, color: "text-blue-500" },
                ].map(({ label, count, color }) => (
                  <div key={label}>
                    <p className={`font-bold text-lg ${color}`}>{count}</p>
                    <p className="text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link href={`/decks/${deck.id}/study`} className="flex-1">
            <Button variant="outline" className="w-full gap-2">
              <RotateCcw className="w-4 h-4" />
              Study again
            </Button>
          </Link>
          <Link href="/dashboard" className="flex-1">
            <Button className="w-full gap-2">
              <Home className="w-4 h-4" />
              Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatBlock({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color?: "green" | "red" | "orange";
}) {
  const colorClass =
    color === "green"
      ? "text-green-500"
      : color === "red"
      ? "text-red-500"
      : color === "orange"
      ? "text-orange-500"
      : "text-foreground";

  return (
    <div className="text-center space-y-1">
      <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
