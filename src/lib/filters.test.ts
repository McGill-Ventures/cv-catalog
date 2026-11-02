import { test } from "node:test";
import assert from "node:assert/strict";
import { applyFilters, parseFilters } from "./filters.ts";

const rows = [
  { name: "Zoë Lefèvre", majors: ["Mathematics", "Computer Science"], grad_year: 2026, tracks: ["Analytics/AI", "Engineering"] },
  { name: "José Núñez", majors: ["Software Engineering"], grad_year: 2027, tracks: ["Engineering"] },
  { name: "Old Profile", majors: null, grad_year: null, tracks: ["VC/Finance"] },
];
const names = (f: Parameters<typeof applyFilters>[1]) => applyFilters(rows, f).map((r) => r.name);

test("parseFilters keeps known tracks, known majors, and whole years only", () => {
  assert.deepEqual(parseFilters({ track: "Engineering", major: "Computer Science", year: "2027", q: "  zo " }), {
    track: "Engineering",
    major: "Computer Science",
    year: 2027,
    q: "zo",
  });
  assert.deepEqual(parseFilters({ track: "Sales", major: "Comp Sci", year: "abc", q: "" }), {
    track: undefined,
    major: undefined,
    year: undefined,
    q: undefined,
  });
  assert.equal(parseFilters({ track: ["Engineering", "VC/Finance"] }).track, "Engineering");
});

test("applyFilters combines track, major, year, and an accent-insensitive name search", () => {
  assert.deepEqual(names({}), ["Zoë Lefèvre", "José Núñez", "Old Profile"]);
  assert.deepEqual(names({ track: "Engineering" }), ["Zoë Lefèvre", "José Núñez"]);
  assert.deepEqual(names({ track: "Engineering", year: 2027 }), ["José Núñez"]);
  assert.deepEqual(names({ major: "Computer Science" }), ["Zoë Lefèvre"]);
  assert.deepEqual(names({ q: "zoe" }), ["Zoë Lefèvre"]);
  assert.deepEqual(names({ year: 2030 }), []);
});
