/**
 * Time helpers for promotional posters. Kenya is UTC+3 all year (no daylight
 * saving), so admins enter times in Nairobi time and they convert exactly.
 */

const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" in Nairobi time: the day a pop-up was last shown on a device. */
export function nairobiDay(at: Date = new Date()): string {
  return new Date(at.getTime() + NAIROBI_OFFSET_MS).toISOString().slice(0, 10);
}

/** Day of the week in Nairobi time, 0 = Sunday ... 6 = Saturday (as a poster's weekdays store it). */
export function nairobiWeekday(at: Date = new Date()): number {
  return new Date(at.getTime() + NAIROBI_OFFSET_MS).getUTCDay();
}

/** Monday first, the way a week reads in Kenya. Values are getUTCDay() numbers. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export function weekdayName(day: number, style: "long" | "short" = "long"): string {
  const name = DAY_NAMES[day] ?? "";
  return style === "short" ? name.slice(0, 3) : name;
}

/** "Every day", "Every Thursday", "Every Mon & Fri", "Every Mon, Wed & Fri". */
export function describeWeekdays(weekdays: readonly number[]): string {
  const days = WEEK_ORDER.filter((day) => weekdays.includes(day));
  if (days.length === 0) return "";
  if (days.length === 7) return "Every day";
  if (days.length === 5 && !days.includes(0) && !days.includes(6)) return "Every weekday";
  if (days.length === 2 && days.includes(0) && days.includes(6)) return "Every weekend";
  if (days.length === 1) return `Every ${weekdayName(days[0])}`;
  const names = days.map((day) => weekdayName(day, "short"));
  return `Every ${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

/** A datetime-local value ("2026-10-25T23:59") read as Nairobi time. */
export function fromNairobiInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) return null;
  const date = new Date(`${value.length === 16 ? `${value}:00` : value}+03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** The datetime-local value for a moment, in Nairobi time. */
export function toNairobiInput(at: Date): string {
  return new Date(at.getTime() + NAIROBI_OFFSET_MS).toISOString().slice(0, 16);
}

/** The coming Sunday at midnight (end of Sunday) Nairobi time - today's, if it is Sunday. */
export function endOfSunday(now: Date = new Date()): Date {
  const local = new Date(now.getTime() + NAIROBI_OFFSET_MS);
  const daysToSunday = (7 - local.getUTCDay()) % 7;
  const sunday = new Date(local.getTime() + daysToSunday * DAY_MS).toISOString().slice(0, 10);
  return new Date(`${sunday}T23:59:59.999+03:00`);
}

/** How a moment reads to an admin, e.g. "Sun 25 Oct, 23:59". */
export function formatNairobi(at: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(at);
}
