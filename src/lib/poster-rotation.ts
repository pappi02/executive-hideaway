import { canShowPoster, isEveryVisit, MIN_GAP_MS, type SeenRecord } from "./poster-frequency";

/**
 * Which poster, if any, pops up on this page view. Pure, so the whole policy is
 * covered by poster-rotation.test.ts; PosterPopup only supplies the device's
 * stored state.
 *
 * Two kinds of poster:
 *
 * Dated posters (a campaign between two dates) behave as they always have:
 * up to their "times per day" on each device, or once per visit, highest
 * priority first. A running campaign goes before any weekly poster.
 *
 * Weekly posters (Mocktail Night every Thursday) never end on their own and take
 * turns:
 * - On its own day a poster leads: it is the first one shown that day, and it
 *   may come back up to its "times per day" as the turns go round. When two
 *   posters share the day, the more specific one leads: Mad Mondays before an
 *   every-day Happy Hour.
 * - On every other day it still shows, at most once, as a reminder.
 * - At most one weekly poster per visit: after one shows, the next waits
 *   WEEKLY_GAP_MS, so the next visit brings the next poster.
 * - Among the posters still allowed, the one this device saw least recently
 *   goes first, so they cycle instead of the same one always winning. Ties are
 *   broken by priority, then by an order that changes from day to day.
 */

/** How long after one weekly poster the next may show: roughly "the next visit". */
export const WEEKLY_GAP_MS = 2 * 60 * 60 * 1000;

export interface RotationPoster {
  id: string;
  /** ISO time, or null for a weekly poster with no end date. */
  endsAt: string | null;
  /** 0 = Sunday ... 6 = Saturday. Empty for a dated poster. */
  weekdays: number[];
  timesPerDay: number;
  priority: number;
}

export interface DeviceState {
  /** The stored showing record of each poster on this device. */
  seen: (id: string) => SeenRecord | null;
  /** Posters already shown in this browser session (for "every visit" posters). */
  seenThisVisit: (id: string) => boolean;
  /** When the last weekly poster was shown on this device (ms), or 0. */
  lastWeeklyAt: number;
}

export interface Moment {
  /** Nairobi day, "YYYY-MM-DD". */
  today: string;
  /** Nairobi day of the week, 0 = Sunday. */
  weekday: number;
  now: number;
}

export function isWeekly(poster: Pick<RotationPoster, "weekdays">): boolean {
  return poster.weekdays.length > 0;
}

export function isPosterDay(poster: Pick<RotationPoster, "weekdays">, weekday: number): boolean {
  return poster.weekdays.includes(weekday);
}

/** Showings a weekly poster is allowed today: its own number on its days, one on the others. */
export function weeklyAllowance(poster: Pick<RotationPoster, "weekdays" | "timesPerDay">, weekday: number): number {
  if (!isPosterDay(poster, weekday)) return 1;
  // "Every visit" on its own day: no daily cap, the gap between visits still applies.
  return isEveryVisit(poster.timesPerDay) ? Number.POSITIVE_INFINITY : poster.timesPerDay;
}

function hasEnded(poster: RotationPoster, now: number): boolean {
  return poster.endsAt !== null && new Date(poster.endsAt).getTime() <= now;
}

/** True when the poster may pop up right now on this device. */
export function canShowNow(poster: RotationPoster, state: DeviceState, at: Moment): boolean {
  if (hasEnded(poster, at.now)) return false;

  if (!isWeekly(poster)) {
    if (isEveryVisit(poster.timesPerDay)) return !state.seenThisVisit(poster.id);
    return canShowPoster(state.seen(poster.id), at.today, at.now, poster.timesPerDay);
  }

  if (state.lastWeeklyAt && at.now - state.lastWeeklyAt < Math.max(WEEKLY_GAP_MS, MIN_GAP_MS)) return false;
  return canShowPoster(state.seen(poster.id), at.today, at.now, weeklyAllowance(poster, at.weekday));
}

/** A small stable hash, so ties are broken in an order that differs each day. */
function dayHash(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * The poster to show, or null. `posters` arrive highest priority first, as the
 * server lists them.
 */
export function choosePoster<P extends RotationPoster>(posters: readonly P[], state: DeviceState, at: Moment): P | null {
  const dated = posters.find((poster) => !isWeekly(poster) && canShowNow(poster, state, at));
  if (dated) return dated;

  const weekly = posters.filter((poster) => isWeekly(poster) && canShowNow(poster, state, at));
  if (weekly.length === 0) return null;

  const rank = (poster: P) => {
    const seen = state.seen(poster.id);
    return {
      // Its own day, and not yet shown today.
      leads: isPosterDay(poster, at.weekday) && seen?.day !== at.today ? 0 : 1,
      // Fewer days = more specific to today.
      span: poster.weekdays.length,
      last: seen?.last ?? 0,
      tie: dayHash(`${at.today}:${poster.id}`),
    };
  };

  return [...weekly].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    return ra.leads - rb.leads || (ra.leads === 0 ? ra.span - rb.span : 0) || ra.last - rb.last || b.priority - a.priority || ra.tie - rb.tie;
  })[0];
}
