# FlashCard — FSRS Spaced Repetition App

A production-ready flashcard web app with FSRS-5/6 spaced repetition, LaTeX support, and cloud sync via Supabase.

## Features

- **FSRS-6 algorithm** (via `ts-fsrs`) — the same algorithm used in Anki's modern mode
- **Two study modes**: classic review (Again/Hard/Good/Easy) and type-the-answer with diff highlighting
- **Full LaTeX** via KaTeX — inline `$...$` and block `$$...$$` syntax
- **Symbol picker** — categorized palette with Greek, math operators, logic, arrows, sets, physics, LaTeX snippets
- **Public library** — browse, search, and clone community decks
- **Dark mode** with system preference detection
- **Keyboard shortcuts** during review: Space = show answer, 1-4 = rate, H = hint
- **Cloud sync** via Supabase — same decks on every device

---

## Quick Start (Local Development)

### 1. Clone and install

```bash
git clone <your-repo>
cd flashcard-app
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Choose a region, set a database password
3. Wait for provisioning (~2 min)

### 3. Set environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Find these in: **Supabase Dashboard → Settings → API**

### 4. Run the database migration

1. Open **Supabase Dashboard → SQL Editor → New query**
2. Copy the contents of `supabase/migrations/001_initial.sql`
3. Paste and click **Run**

### 5. Enable Email auth

**Supabase → Authentication → Providers → Email** — ensure it's enabled.

For magic links, set the **Site URL** under **Authentication → URL Configuration** to `http://localhost:3000`.

### 6. Create Storage bucket (for image uploads)

**Supabase → Storage → New bucket**:
- Name: `card-images`
- Public: checked

### 7. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 8. Seed demo data (optional)

```bash
npx tsx scripts/seed.ts
```

This creates a public "Calculus Essentials" deck with 10 LaTeX cards and a demo user (demo@flashcard.app / demopassword123).

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init && git add . && git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/flashcard-app.git
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project** → import the repo
2. Framework: **Next.js** (auto-detected)

### 3. Add environment variables in Vercel

In Vercel → Project → **Settings → Environment Variables**:

```
NEXT_PUBLIC_SUPABASE_URL        = https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY   = your-anon-key
SUPABASE_SERVICE_ROLE_KEY       = your-service-role-key
NEXT_PUBLIC_APP_URL             = https://your-app.vercel.app
```

### 4. Update Supabase URL Configuration

**Supabase → Authentication → URL Configuration**:
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: `https://your-app.vercel.app/auth/callback`

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Landing page
│   ├── login/              # Auth pages
│   ├── signup/
│   ├── forgot-password/
│   ├── auth/callback/      # OAuth/magic link handler
│   ├── dashboard/          # User dashboard (server component)
│   ├── browse/             # Public deck library
│   ├── decks/
│   │   ├── new/            # Create deck
│   │   └── [id]/
│   │       ├── page.tsx    # Deck detail
│   │       ├── edit/       # Edit deck + cards
│   │       └── study/      # Study session
│   └── api/clone/          # Clone a public deck
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── layout/             # Navbar, ThemeToggle
│   ├── cards/              # DeckEditor, CardPreview, BrowseGrid
│   ├── study/              # StudySession, FSRSReviewCard, TypeAnswerCard
│   └── editor/             # SymbolPicker
├── lib/
│   ├── types.ts            # TypeScript types
│   ├── fsrs.ts             # FSRS scheduling helpers
│   ├── symbols.ts          # Symbol/LaTeX snippet data
│   ├── render.ts           # LaTeX segment extraction, markdown, DOMPurify
│   └── supabase/           # Browser + server Supabase clients
└── middleware.ts           # Auth session refresh + route protection
```

---

## Keyboard Shortcuts (Study Mode)

| Key | Action |
|-----|--------|
| `Space` / `Enter` | Show answer |
| `1` | Again |
| `2` | Hard |
| `3` | Good |
| `4` | Easy |
| `H` | Show hint |
