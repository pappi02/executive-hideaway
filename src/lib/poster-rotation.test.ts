import assert from "node:assert/strict";
import { test } from "node:test";
import { recordShowing, type SeenRecord } from "./poster-frequency";
import { canShowNow, choosePoster, WEEKLY_GAP_MS, type DeviceState, type Moment, type RotationPoster } from "./poster-rotation";
import { describeWeekdays, nairobiDay, nairobiWeekday } from "./poster-time";

const HOUR = 60 * 60 * 1000;
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

const happyHour: RotationPoster = { id: "happy-hour", endsAt: null, weekdays: EVERY_DAY, timesPerDay: 1, priority: 0 };
const madMondays: RotationPoster = { id: "mad-mondays", endsAt: null, weekdays: [1], timesPerDay: 2, priority: 0 };
const mocktailNight: RotationPoster = { id: "mocktail-night", endsAt: null, weekdays: [4], timesPerDay: 2, priority: 0 };
const weekly = [happyHour, madMondays, mocktailNight];

/** A phone: its stored records, and a way to "show" a poster on it. */
function device() {
  const records = new Map<string, SeenRecord>();
  const visit = new Set<string>();
  let lastWeeklyAt = 0;
  const state = (): DeviceState => ({
    seen: (id) => records.get(id) ?? null,
    seenThisVisit: (id) => visit.has(id),
    lastWeeklyAt,
  });
  const at = (now: number): Moment => ({ now, today: nairobiDay(new Date(now)), weekday: nairobiWeekday(new Date(now)) });
  /** Opens the site at `now`: returns the poster shown, recording it like PosterPopup does. */
  const open = (posters: RotationPoster[], now: number) => {
    const moment = at(now);
    const poster = choosePoster(posters, state(), moment);
    if (!poster) return null;
    records.set(poster.id, recordShowing(records.get(poster.id) ?? null, moment.today, now));
    if (poster.weekdays.length > 0) lastWeeklyAt = now;
    else visit.add(poster.id);
    return poster.id;
  };
  return { open, state, at };
}

// Thursday 10 December 2026, 09:00 Nairobi (06:00 UTC).
const thursday = Date.UTC(2026, 11, 10, 6);
const monday = Date.UTC(2026, 11, 14, 6);

test("weekday helpers read Nairobi time", () => {
  assert.equal(nairobiWeekday(new Date(thursday)), 4);
  // 23:30 UTC on Wednesday is already 02:30 Thursday in Nairobi.
  assert.equal(nairobiWeekday(new Date(Date.UTC(2026, 11, 9, 23, 30))), 4);
  assert.equal(describeWeekdays(EVERY_DAY), "Every day");
  assert.equal(describeWeekdays([4]), "Every Thursday");
  assert.equal(describeWeekdays([5, 1]), "Every Mon & Fri");
  assert.equal(describeWeekdays([1, 2, 3, 4, 5]), "Every weekday");
});

test("on Thursday, Mocktail Night comes first, then the posters take turns visit by visit", () => {
  const phone = device();
  const shown = [0, 3, 6, 9, 12].map((hours) => phone.open(weekly, thursday + hours * HOUR));
  assert.equal(shown[0], "mocktail-night", "its own day: first");
  assert.notEqual(shown[1], "mocktail-night", "the next visit brings another poster");
  assert.deepEqual(new Set(shown.slice(0, 3)), new Set(weekly.map((poster) => poster.id)), "all three seen within three visits");
  assert.equal(shown[3], "mocktail-night", "its own day: allowed back for its second showing");
  assert.equal(shown[4], null, "everything used up for today");
});

test("one weekly poster per visit: nothing more until the gap has passed", () => {
  const phone = device();
  assert.equal(phone.open(weekly, thursday), "mocktail-night");
  assert.equal(phone.open(weekly, thursday + 30 * 60 * 1000), null, "same visit");
  assert.notEqual(phone.open(weekly, thursday + WEEKLY_GAP_MS), null, "next visit");
});

test("on other days every weekly poster still shows, once", () => {
  const phone = device();
  const friday = thursday + 24 * HOUR;
  const shown = [0, 3, 6, 9].map((hours) => phone.open(weekly, friday + hours * HOUR));
  assert.deepEqual(shown.slice(0, 3).sort(), ["happy-hour", "mad-mondays", "mocktail-night"]);
  assert.equal(shown[3], null);
});

test("the next day starts over, beginning with whichever was seen longest ago", () => {
  const phone = device();
  const friday = thursday + 24 * HOUR;
  const fridayShown = [0, 3, 6].map((hours) => phone.open(weekly, friday + hours * HOUR));
  const saturday = phone.open(weekly, friday + 24 * HOUR);
  assert.equal(saturday, fridayShown[0]);
});

test("Mad Mondays leads on Monday", () => {
  assert.equal(device().open(weekly, monday), "mad-mondays");
});

test("a running dated campaign goes before the weekly posters, and does not use up the visit", () => {
  const campaign: RotationPoster = { id: "festive", endsAt: new Date(thursday + 7 * 24 * HOUR).toISOString(), weekdays: [], timesPerDay: 1, priority: 50 };
  const phone = device();
  assert.equal(phone.open([campaign, ...weekly], thursday), "festive");
  assert.equal(phone.open([campaign, ...weekly], thursday + 31 * 60 * 1000), "mocktail-night");
});

test("ended dated posters never show; weekly posters without an end date always can", () => {
  const ended: RotationPoster = { id: "old", endsAt: new Date(thursday - HOUR).toISOString(), weekdays: [], timesPerDay: 1, priority: 0 };
  const phone = device();
  assert.equal(canShowNow(ended, phone.state(), phone.at(thursday)), false);
  assert.equal(canShowNow(happyHour, phone.state(), phone.at(thursday + 365 * 24 * HOUR)), true);
});

test("a weekly poster with its own end date stops then", () => {
  const until = { ...madMondays, endsAt: new Date(monday + HOUR).toISOString() };
  const phone = device();
  assert.equal(canShowNow(until, phone.state(), phone.at(monday)), true);
  assert.equal(canShowNow(until, phone.state(), phone.at(monday + 2 * HOUR)), false);
});
