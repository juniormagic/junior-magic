#!/usr/bin/env tsx
/**
 * Seed script — creates a demo public deck with 10 mixed cards.
 *
 * Usage:
 *   npx tsx scripts/seed.ts
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);

const DEMO_USER_EMAIL = "demo@flashcard.app";
const DEMO_USER_PASSWORD = "demopassword123";

async function main() {
  // Create or fetch demo user
  let userId: string;

  const { data: existingUser } = await supabase.auth.admin.listUsers();
  const found = existingUser?.users.find((u) => u.email === DEMO_USER_EMAIL);

  if (found) {
    userId = found.id;
    console.log("Using existing demo user:", userId);
  } else {
    const { data: newUser, error } = await supabase.auth.admin.createUser({
      email: DEMO_USER_EMAIL,
      password: DEMO_USER_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: "Demo User" },
    });
    if (error || !newUser.user) {
      console.error("Failed to create demo user:", error);
      process.exit(1);
    }
    userId = newUser.user.id;
    console.log("Created demo user:", userId);
  }

  // Ensure profile exists
  await supabase.from("profiles").upsert({
    id: userId,
    username: "demo",
    display_name: "Demo User",
  });

  // Create public deck
  const { data: deck, error: deckErr } = await supabase
    .from("decks")
    .insert({
      owner_id: userId,
      title: "Calculus Essentials",
      description: "Key formulas and concepts from single-variable calculus — derivatives, integrals, and series.",
      subject: "Mathematics",
      visibility: "public",
    })
    .select()
    .single();

  if (deckErr || !deck) {
    console.error("Failed to create deck:", deckErr);
    process.exit(1);
  }

  const cards = [
    {
      front: "What is the derivative of $f(x) = x^n$?",
      back: "$$f'(x) = nx^{n-1}$$",
      hint: "Power rule",
      notes: "Valid for all real $n$ (including negative and fractional exponents).",
    },
    {
      front: "State the Fundamental Theorem of Calculus (Part 1).",
      back: "If $F(x) = \\int_a^x f(t)\\,dt$, then $F'(x) = f(x)$.",
      hint: "Differentiation undoes integration",
      notes: "Assumes $f$ is continuous on $[a, b]$.",
    },
    {
      front: "What is $\\int x^n\\,dx$ for $n \\neq -1$?",
      back: "$$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$$",
      notes: "Don't forget the constant $C$!",
    },
    {
      front: "What is the derivative of $e^x$?",
      back: "$$\\frac{d}{dx}e^x = e^x$$",
      hint: "It's its own derivative",
      notes: "More generally, $\\frac{d}{dx}e^{ax} = ae^{ax}$.",
    },
    {
      front: "State L'Hôpital's Rule.",
      back: "If $\\lim_{x \\to c} \\frac{f(x)}{g(x)}$ is of the form $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$, then:\n$$\\lim_{x \\to c} \\frac{f(x)}{g(x)} = \\lim_{x \\to c} \\frac{f'(x)}{g'(x)}$$",
      hint: "Only applies to indeterminate forms",
    },
    {
      front: "What is the Taylor series for $e^x$ centered at $x = 0$?",
      back: "$$e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!} = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots$$",
      notes: "Converges for all $x \\in \\mathbb{R}$.",
    },
    {
      front: "What is the chain rule for $\\frac{d}{dx}[f(g(x))]$?",
      back: "$$\\frac{d}{dx}[f(g(x))] = f'(g(x)) \\cdot g'(x)$$",
      hint: "Outer × inner derivative",
    },
    {
      front: "Evaluate $\\int_0^1 2x\\,dx$",
      back: "$$\\int_0^1 2x\\,dx = \\left[x^2\\right]_0^1 = 1 - 0 = 1$$",
      notes: "Geometrically, this is the area of the triangle with base 1 and height 2.",
    },
    {
      front: "What does it mean for a function to be **differentiable** at a point?",
      back: "A function $f$ is differentiable at $x = a$ if the limit\n$$f'(a) = \\lim_{h \\to 0} \\frac{f(a+h) - f(a)}{h}$$\nexists (and is finite).",
      notes: "Differentiability implies continuity, but not vice versa.",
    },
    {
      front: "What are the critical points of $f(x) = x^3 - 3x$?",
      back: "$f'(x) = 3x^2 - 3 = 0 \\Rightarrow x = \\pm 1$\n\n- Local max at $x = -1$: $f(-1) = 2$\n- Local min at $x = 1$: $f(1) = -2$",
      hint: "Set $f'(x) = 0$",
    },
  ];

  const { error: cardsErr } = await supabase.from("cards").insert(
    cards.map((c, i) => ({
      deck_id: deck.id,
      front: c.front,
      back: c.back,
      hint: c.hint ?? null,
      notes: c.notes ?? null,
      position: i,
    }))
  );

  if (cardsErr) {
    console.error("Failed to insert cards:", cardsErr);
    process.exit(1);
  }

  console.log(`\n✓ Created deck "${deck.title}" (id: ${deck.id})`);
  console.log(`✓ Inserted ${cards.length} cards`);
  console.log(`\nDemo login: ${DEMO_USER_EMAIL} / ${DEMO_USER_PASSWORD}`);
  console.log(`Browse: /browse`);
}

main();
