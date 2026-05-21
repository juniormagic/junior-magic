-- ============================================================
-- FlashCard App — Initial Schema
-- Run this in Supabase SQL Editor (Project > SQL Editor > New query)
-- ============================================================

-- ── profiles ────────────────────────────────────────────────
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique,
  display_name text,
  created_at timestamptz default now() not null
);

alter table profiles enable row level security;

create policy "profiles: public read"
  on profiles for select using (true);

create policy "profiles: own write"
  on profiles for all using (auth.uid() = id);

-- auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ── decks ────────────────────────────────────────────────────
create table if not exists decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  description text,
  subject text,
  visibility text check (visibility in ('public', 'private')) default 'private' not null,
  cloned_from uuid references decks(id) on delete set null,
  clone_count int default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table decks enable row level security;

create policy "decks: public sets readable"
  on decks for select
  using (visibility = 'public' or owner_id = auth.uid());

create policy "decks: owner insert"
  on decks for insert
  with check (owner_id = auth.uid());

create policy "decks: owner update"
  on decks for update
  using (owner_id = auth.uid());

create policy "decks: owner delete"
  on decks for delete
  using (owner_id = auth.uid());

-- auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists decks_updated_at on decks;
create trigger decks_updated_at
  before update on decks
  for each row execute procedure update_updated_at();

-- ── cards ────────────────────────────────────────────────────
create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid references decks(id) on delete cascade not null,
  front text not null,
  back text not null,
  hint text,
  notes text,
  position int default 0 not null,
  created_at timestamptz default now() not null
);

alter table cards enable row level security;

create policy "cards: readable if deck readable"
  on cards for select
  using (
    exists (
      select 1 from decks d
      where d.id = deck_id
        and (d.visibility = 'public' or d.owner_id = auth.uid())
    )
  );

create policy "cards: insert if deck owner"
  on cards for insert
  with check (
    exists (
      select 1 from decks d
      where d.id = deck_id and d.owner_id = auth.uid()
    )
  );

create policy "cards: update if deck owner"
  on cards for update
  using (
    exists (
      select 1 from decks d
      where d.id = deck_id and d.owner_id = auth.uid()
    )
  );

create policy "cards: delete if deck owner"
  on cards for delete
  using (
    exists (
      select 1 from decks d
      where d.id = deck_id and d.owner_id = auth.uid()
    )
  );

-- ── review_state ─────────────────────────────────────────────
create table if not exists review_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  card_id uuid references cards(id) on delete cascade not null,
  stability float,
  difficulty float,
  due timestamptz,
  elapsed_days float,
  scheduled_days float,
  reps int default 0 not null,
  lapses int default 0 not null,
  state text check (state in ('new','learning','review','relearning')) default 'new' not null,
  last_review timestamptz,
  unique (user_id, card_id)
);

alter table review_state enable row level security;

create policy "review_state: own"
  on review_state for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ── review_log ───────────────────────────────────────────────
create table if not exists review_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade not null,
  card_id uuid references cards(id) on delete cascade not null,
  rating int check (rating in (1, 2, 3, 4)) not null,
  state_before text not null,
  state_after text not null,
  elapsed_days float,
  scheduled_days float not null,
  reviewed_at timestamptz default now() not null
);

alter table review_log enable row level security;

create policy "review_log: own"
  on review_log for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ── Storage bucket ───────────────────────────────────────────
-- Run manually in Supabase Dashboard > Storage:
-- Create a bucket called "card-images" with public access enabled.
-- Or uncomment the lines below (requires storage extension to be enabled):
-- insert into storage.buckets (id, name, public) values ('card-images', 'card-images', true)
-- on conflict (id) do nothing;

-- ── Indexes ──────────────────────────────────────────────────
create index if not exists idx_decks_owner on decks(owner_id);
create index if not exists idx_decks_visibility on decks(visibility);
create index if not exists idx_cards_deck on cards(deck_id);
create index if not exists idx_review_state_user_due on review_state(user_id, due);
create index if not exists idx_review_log_user on review_log(user_id);
create index if not exists idx_review_log_card on review_log(card_id);
