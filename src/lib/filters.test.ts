import { test } from "node:test";
import assert from "node:assert/strict";
import { applyFilters, parseFilters } from "./filters.ts";

const rows = [
  { name: "Zoë Lefèvre", major: "Mathematics", grad_year: 2026, tracks: ["Analytics/AI", "Engineering"] },
  { name: "José Núñez", major: "Software Engineering", grad_year: 2027, tracks: ["Engineering"] },
  { name: "Old Profile", major: null, grad_year: null, tracks: ["VC/Finance"] },
];
const names = (f: Parameters<typeof applyFilters>[1]) => applyFilters(rows, f).map((r) => r.name);

test("parseFilters keeps known tracks and whole years only", () => {
  assert.deepEqual(parseFilters({ track: "Engineering", year: "2027", q: "  eng " }), {
    track: "Engineering",
    year: 2027,
    q: "eng",
  });
  assert.deepEqual(parseFilters({ track: "Sales", year: "abc", q: "" }), { track: undefined, year: undefined, q: undefined });
  assert.deepEqual(parseFilters({ track: ["Engineering", "VC/Finance"] }).track, "Engineering");
});

test("applyFilters combines track, year, and an accent-insensitive search", () => {
  assert.deepEqual(names({}), ["Zoë Lefèvre", "José Núñez", "Old Profile"]);
  assert.deepEqual(names({ track: "Engineering" }), ["Zoë Lefèvre", "José Núñez"]);
  assert.deepEqual(names({ track: "Engineering", year: 2027 }), ["José Núñez"]);
  assert.deepEqual(names({ q: "zoe" }), ["Zoë Lefèvre"]);
  assert.deepEqual(names({ q: "ENGINEERING" }), ["José Núñez"]);
  assert.deepEqual(names({ year: 2030 }), []);
});
