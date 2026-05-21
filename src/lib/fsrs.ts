import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating as FSRSRating,
  State,
} from "ts-fsrs";
import type { ReviewState, FSRSCardState, Rating } from "./types";

// ts-fsrs Grade type is 1|2|3|4
type Grade = 1 | 2 | 3 | 4;

const params = generatorParameters();
const f = fsrs(params);

export function ratingToGrade(rating: Rating): Grade {
  return rating as Grade;
}

export function stateToString(state: State): FSRSCardState {
  switch (state) {
    case State.New:
      return "new";
    case State.Learning:
      return "learning";
    case State.Review:
      return "review";
    case State.Relearning:
      return "relearning";
    default:
      return "new";
  }
}

export function stringToState(s: FSRSCardState): State {
  switch (s) {
    case "new":
      return State.New;
    case "learning":
      return State.Learning;
    case "review":
      return State.Review;
    case "relearning":
      return State.Relearning;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function reviewStateToFSRSCard(rs: ReviewState | null): any {
  if (!rs || rs.state === "new") {
    return createEmptyCard();
  }
  return {
    due: new Date(rs.due!),
    stability: rs.stability ?? 0,
    difficulty: rs.difficulty ?? 0,
    elapsed_days: rs.elapsed_days ?? 0,
    scheduled_days: rs.scheduled_days ?? 0,
    reps: rs.reps,
    lapses: rs.lapses,
    learning_steps: 0,
    state: stringToState(rs.state),
    last_review: rs.last_review ? new Date(rs.last_review) : new Date(),
  };
}

export interface SchedulingResult {
  stability: number;
  difficulty: number;
  due: Date;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: FSRSCardState;
  scheduled_days_result: number;
}

export function scheduleCard(
  reviewState: ReviewState | null,
  rating: Rating,
  now: Date = new Date()
): SchedulingResult {
  const card = reviewStateToFSRSCard(reviewState);
  const grade = ratingToGrade(rating);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scheduling = f.next(card, now, grade as any);
  const result = scheduling.card;

  return {
    stability: result.stability,
    difficulty: result.difficulty,
    due: result.due,
    elapsed_days: result.elapsed_days,
    scheduled_days: result.scheduled_days,
    reps: result.reps,
    lapses: result.lapses,
    state: stateToString(result.state),
    scheduled_days_result: result.scheduled_days,
  };
}

export function isDue(reviewState: ReviewState | null, now: Date = new Date()): boolean {
  if (!reviewState || reviewState.state === "new") return true;
  if (!reviewState.due) return true;
  return new Date(reviewState.due) <= now;
}

export function getSchedulingInfo(
  reviewState: ReviewState | null,
  now: Date = new Date()
): Record<Rating, { interval: string; due: Date }> {
  const card = reviewStateToFSRSCard(reviewState);
  const grades: Grade[] = [1, 2, 3, 4];

  const result = {} as Record<Rating, { interval: string; due: Date }>;
  for (const grade of grades) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const scheduling = f.next(card, now, grade as any);
    const dueDate = scheduling.card.due;
    const scheduledDays = scheduling.card.scheduled_days;
    result[grade as Rating] = {
      interval: formatInterval(scheduledDays, dueDate, now),
      due: dueDate,
    };
  }
  return result;
}

function formatInterval(days: number, due: Date, now: Date): string {
  const diffMs = due.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 60) return `${Math.max(diffMins, 1)}m`;
  const diffHours = Math.round(diffMs / 3600000);
  if (diffHours < 24) return `${diffHours}h`;
  if (days === 1) return "1d";
  return `${days}d`;
}
