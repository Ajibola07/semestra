import test from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  days,
  summary,
  forecast,
  conflict,
  plan,
  week,
  sample,
  shift,
} from "../src/model.ts";
test("upcoming exams count down across years and past exams are negative", () => {
  assert.equal(days("2027-01-01", "2026-12-24"), 8);
  assert.equal(days("2027-01-01", "2026-12-31"), 1);
  assert.equal(days("2027-01-01", "2027-01-01"), 0);
  assert.equal(days("2027-01-01", "2027-01-02"), -1);
});
test("planner shares time between equally urgent subjects even when an easy one is listed first", () => {
  const d = { ...blank(), exams: [
    {id:"a", course:"Easy", date:"2027-01-02", difficulty:1},
    {id:"b", course:"Hard", date:"2027-01-02", difficulty:3}
  ] };
  const tasks = plan(d, "2027-01-01", 120);
  assert.equal(tasks.find(t=>t.course==="Easy").minutes, 30);
  assert.equal(tasks.find(t=>t.course==="Hard").minutes, 90);
});
test("unit-weighted semesters and cumulative results include failed courses", () => {
  const d = {
    ...blank(),
    base: 3.5,
    credits: 10,
    grades: [
      { grade: "A", units: 3, term: "A" },
      { grade: "F", units: 1, term: "A" },
      { grade: "B", units: 2, term: "B" },
    ],
  };
  assert.equal(summary(d, "A").gpa, 3.75);
  assert.equal(summary(d).gpa, 58 / 16);
  assert.equal(summary({ ...d, scale: 4 }, "A").gpa, 3);
  assert.equal(summary(blank()).gpa, 0);
});
test("80 units at 3.72 with 40 left cannot reach 4.50", () => {
  const f = forecast({
    ...blank(),
    base: 3.72,
    credits: 80,
    left: 40,
    target: 4.5,
  });
  assert.equal(f.possible, false);
  assert.equal(f.need, 6.06);
  assert.equal(f.best.toFixed(2), "4.15");
});
test("forecast rounds required averages up, including exact boundaries", () => {
  const d = { ...blank(), base: 4, credits: 2, left: 3, target: 4.1 };
  assert.equal(forecast(d).need, 4.17);
  assert.equal(forecast({ ...d, target: 4.6 }).possible, true);
  assert.equal(forecast({ ...d, target: 1 }).need, 0);
});
test("adjacent lectures, different days and self-edits are valid", () => {
  const a = { id: "a", day: 1, start: "09:00", end: "11:00" };
  assert.equal(conflict([a], a), undefined);
  assert.equal(conflict([a], { ...a, id: "b", day: 2 }), undefined);
  assert.equal(
    conflict([a], { ...a, id: "b", start: "11:00", end: "12:00" }),
    undefined,
  );
  assert.equal(conflict([a], { ...a, id: "b", start: "10:30" }), a);
});
test("planner respects existing tasks, daily cap, difficulty and exam cutoffs", () => {
  const today = "2026-12-24";
  const d = {
    ...blank(),
    tasks: [{ date: today, minutes: 60 }],
    exams: [
      { id: "a", date: shift(today, 4), course: "Hard", difficulty: 3 },
      { id: "b", date: shift(today, 4), course: "Easy", difficulty: 1 },
    ],
  };
  const result = plan(d, today, 120);
  assert.ok(result.every((t) => t.date < shift(today, 4)));
  const sum = (rows) => rows.reduce((s, t) => s + t.minutes, 0);
  assert.equal(sum(result.filter((t) => t.date === today)), 60);
  assert.equal(sum(result), 420);
  assert.ok(sum(result.filter((t) => t.course === "Hard")) > 210);
  assert.deepEqual(plan(blank(), today, 60), []);
});
test("calendar calculations cross month and year boundaries", () => {
  assert.equal(week("2027-01-01")[0], "2026-12-28");
  assert.equal(shift("2028-02-28", 1), "2028-02-29");
  const d = sample("2026-12-24");
  assert.ok(d.lectures.every((l) => !conflict(d.lectures, l)));
});
