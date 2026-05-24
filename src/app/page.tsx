import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BookOpen, Zap, Globe, BarChart3 } from "lucide-react";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg">
          <Image src="/logo.png" alt="Meridia" width={26} height={26} className="rounded" />
          Meridia
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost">Log in</Button>
          </Link>
          <Link href="/signup">
            <Button>Get started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-bold tracking-tight mb-6">
            Study smarter with{" "}
            <span className="text-primary">FSRS spaced repetition</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10">
            The most advanced flashcard algorithm meets a clean, modern interface.
            Full LaTeX support for STEM. Study on any device, in sync.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Start studying free
              </Button>
            </Link>
            <Link href="/browse">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Browse public decks
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
            {[
              { icon: Zap, title: "FSRS-6 Algorithm", desc: "State-of-the-art spaced repetition — not SM-2" },
              { icon: BookOpen, title: "LaTeX Support", desc: "Full KaTeX rendering for math and science" },
              { icon: Globe, title: "Public Library", desc: "Clone and study community decks instantly" },
              { icon: BarChart3, title: "Progress Tracking", desc: "Streaks, retention rates, and session stats" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="space-y-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm">{title}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t px-6 py-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Meridia · FSRS · Next.js · Supabase
      </footer>
    </div>
  );
}
