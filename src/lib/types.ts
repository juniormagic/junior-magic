export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  created_at: string;
}

export interface Deck {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  subject: string | null;
  visibility: "public" | "private";
  cloned_from: string | null;
  clone_count: number;
  created_at: string;
  updated_at: string;
  // joined
  owner?: Profile;
  card_count?: number;
  due_count?: number;
}

export interface Card {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  hint: string | null;
  notes: string | null;
  position: number;
  created_at: string;
  // joined FSRS state for the current user
  review_state?: ReviewState | null;
}

export type FSRSCardState = "new" | "learning" | "review" | "relearning";

export interface ReviewState {
  id: string;
  user_id: string;
  card_id: string;
  stability: number | null;
  difficulty: number | null;
  due: string | null;
  elapsed_days: number | null;
  scheduled_days: number | null;
  reps: number;
  lapses: number;
  state: FSRSCardState;
  last_review: string | null;
}

export interface ReviewLog {
  id: string;
  user_id: string;
  card_id: string;
  rating: 1 | 2 | 3 | 4;
  state_before: FSRSCardState;
  state_after: FSRSCardState;
  elapsed_days: number | null;
  scheduled_days: number;
  reviewed_at: string;
}

export type Rating = 1 | 2 | 3 | 4;
export const RatingLabel: Record<Rating, string> = {
  1: "Again",
  2: "Hard",
  3: "Good",
  4: "Easy",
};

export type StudyMode = "fsrs" | "type";

export interface StudySession {
  deckId: string;
  mode: StudyMode;
  cards: Card[];
  currentIndex: number;
  ratings: { cardId: string; rating: Rating }[];
  startedAt: Date;
  againCount: number;
  hardCount: number;
  goodCount: number;
  easyCount: number;
}

export interface SymbolEntry {
  symbol: string;
  name: string;
  latex?: string;
  category: SymbolCategory;
}

export type SymbolCategory =
  | "greek"
  | "math"
  | "logic"
  | "arrows"
  | "sets"
  | "physics"
  | "superscript"
  | "subscript"
  | "latex";
