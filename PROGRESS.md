# FlashCard App — Build Progress

_This file is the handoff document for continuation between sessions._

---

## Status: BUILD PASSES — Core app complete, needs Supabase credentials to run

## What's Done
- [x] Next.js 16.2.6 project (TypeScript, Tailwind, App Router, Turbopack)
- [x] All npm packages installed and working
- [x] shadcn/ui components (using @base-ui/react, not radix-ui — important difference)
- [x] Database schema + RLS policies (`supabase/migrations/001_initial.sql`)
- [x] `.env.example` with required variables
- [x] Supabase browser + server clients (`src/lib/supabase/`)
- [x] Auth proxy (Next 16 renames middleware → proxy: `src/proxy.ts`)
- [x] Auth pages: login (with magic link), signup, forgot-password
- [x] Auth callback route (`/auth/callback`)
- [x] Root layout with ThemeProvider (dark mode), KaTeX CSS, Sonner toasts
- [x] Landing page (`/`)
- [x] Dashboard (server component — shows decks, due counts, retention stats)
- [x] Deck editor: create/edit/delete decks + cards with metadata
- [x] Card editor: tabbed edit/preview, LaTeX support, symbol picker
- [x] Symbol picker (categorized: Greek, Math, Logic, Arrows, Sets, Physics, Subscripts, Superscripts, LaTeX snippets) with search + recently used
- [x] CardPreview component (renders markdown + LaTeX inline/block via KaTeX)
- [x] Study Mode A: FSRS Review (Again/Hard/Good/Easy) with scheduling intervals shown
- [x] Study Mode B: Type the Answer with character-level diff highlighting
- [x] Session complete screen with stats
- [x] Keyboard shortcuts: Space=show answer, 1-4=rate, H=hint
- [x] Browse/public library page with search, subject filter, sort
- [x] Clone API route (`/api/clone`)
- [x] Deck detail page
- [x] FSRS integration via ts-fsrs (works end-to-end — tested)
- [x] DOMPurify for XSS sanitization
- [x] TypeScript strict mode — 0 errors
- [x] Production build passes (all 10 routes)
- [x] README.md with full setup and deployment guide
- [x] Seed script (`scripts/seed.ts`)
- [x] Import/Export: deck editor exports cards as "front ! back" .txt; imports same format with preview dialog
- [x] Due cards notification: orange badge on each deck + amber banner on dashboard (hidden when 0 due)
- [x] Autosave in deck editor: saves every 10 s + on blur of front/back fields; "Saving…"/"Saved" pill indicator (edit mode only)

## What's Next (Nice-to-haves, not blocking)
- [ ] Image upload to Supabase Storage
- [ ] User profile page
- [ ] Streak tracking

## Key Technical Decisions

### shadcn/ui uses @base-ui/react (NOT @radix-ui)
- Components don't support `asChild` prop — this is intentional in base-ui
- `DropdownMenuTrigger` renders as a native button by default
- `Select.onValueChange` callback receives `string | null` (handle null!)
- `PopoverTrigger` renders as a native button — don't wrap with Button + asChild

### Next.js 16 changes
- `middleware.ts` → `proxy.ts` with `export async function proxy()`
- Turbopack is default — no webpack config needed
- `dynamic({ ssr: false })` not allowed in Server Components — use client components instead
- Fix: move `createClient()` calls into event handlers, not component top-level

### Auth pages (login/signup/forgot-password)
- Supabase `createClient()` must NOT be called at component render time (runs during SSR with no env vars)
- Solution: call `createClient()` only inside event handlers
- Login uses Suspense boundary around LoginForm because it calls `useSearchParams()`

### FSRS (ts-fsrs v5)
- `Card` type requires `learning_steps: 0` when building manually
- `f.next()` accepts numeric grade (1|2|3|4) — cast with `as any` for TypeScript
- `Grade` type is the input (1-4), `Rating` enum is for display/mapping

## Things You Must Do Before Running
1. Create Supabase project at https://supabase.com → New Project
2. Create `.env.local` from `.env.example` and fill in credentials
3. Run `supabase/migrations/001_initial.sql` in Supabase SQL Editor
4. Enable Email auth in Supabase → Authentication → Providers
5. Set Site URL in Supabase → Auth → URL Configuration → http://localhost:3000
6. Create `card-images` storage bucket (public) in Supabase → Storage
7. Run `npm run dev` to start

## Blockers / Notes
- None — build is clean, 0 TypeScript errors, all routes compile
