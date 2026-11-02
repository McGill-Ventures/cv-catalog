import { test } from "node:test";
import assert from "node:assert/strict";
import { applyFilters, parseFilters, parseSort, sortByYear } from "./filters.ts";

const rows = [
  { name: "Zoë Lefèvre", majors: ["Mathematics", "Computer Science"], grad_year: 2026, tracks: ["Analytics/AI", "Engineering"] },
  { name: "José Núñez", majors: ["Software Engineering"], grad_year: 2027, tracks: ["Engineering"] },
  { name: "Emily Carter", majors: ["Finance"], grad_year: 2028, tracks: ["VC/Finance"] },
  { name: "Old Profile", majors: null, grad_year: null, tracks: ["Product/Ops"] },
];
const none = { tracks: [], majors: [], years: [] };
const names = (f: Partial<Parameters<typeof applyFilters>[1]>) => applyFilters(rows, { ...none, ...f }).map((r) => r.name);

test("parseFilters keeps repeated known values and drops unknown ones", () => {
  assert.deepEqual(
    parseFilters({ track: ["Engineering", "VC/Finance", "Sales", "Engineering"], major: "Computer Science", year: ["2027", "x", "2028"], q: "  zo " }),
    { tracks: ["Engineering", "VC/Finance"], majors: ["Computer Science"], years: [2027, 2028], q: "zo" },
  );
  assert.deepEqual(parseFilters({}), { tracks: [], majors: [], years: [], q: undefined });
  assert.deepEqual(parseFilters({ major: "Comp Sci", q: "" }), { tracks: [], majors: [], years: [], q: undefined });
});

test("applyFilters matches any value within a filter and every filter together", () => {
  assert.deepEqual(names({}), ["Zoë Lefèvre", "José Núñez", "Emily Carter", "Old Profile"]);
  assert.deepEqual(names({ tracks: ["VC/Finance", "Product/Ops"] }), ["Emily Carter", "Old Profile"]);
  assert.deepEqual(names({ years: [2027, 2028] }), ["José Núñez", "Emily Carter"]);
  assert.deepEqual(names({ tracks: ["Engineering", "VC/Finance"], years: [2027, 2028] }), ["José Núñez", "Emily Carter"]);
  assert.deepEqual(names({ majors: ["Computer Science", "Finance"] }), ["Zoë Lefèvre", "Emily Carter"]);
  assert.deepEqual(names({ q: "zoe" }), ["Zoë Lefèvre"]);
});

test("sortByYear orders both ways with unknown years last", () => {
  const years = (sort: Parameters<typeof sortByYear>[1]) => sortByYear(rows, sort).map((r) => r.grad_year);
  assert.deepEqual(years("year"), [2026, 2027, 2028, null]);
  assert.deepEqual(years("-year"), [2028, 2027, 2026, null]);
  assert.deepEqual(years(undefined), [2026, 2027, 2028, null]);
  assert.equal(parseSort({ sort: "-year" }), "-year");
  assert.equal(parseSort({ sort: "name" }), undefined);
});
