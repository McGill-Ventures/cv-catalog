import { test } from "node:test";
import assert from "node:assert/strict";
import { searchMajors } from "./major-search.ts";
import { MAJORS } from "./majors.ts";

const top = (q: string) => searchMajors(q, MAJORS)[0];

test("searchMajors finds common shorthand", () => {
  assert.equal(top("comp eng"), "Computer Engineering");
  assert.equal(top("Comp Sci"), "Computer Science");
  assert.equal(top("poli sci"), "Political Science");
  assert.equal(top("mech"), "Mechanical Engineering");
  assert.equal(top("eng comp"), "Computer Engineering");
  assert.equal(top("cs"), "Computer Science");
  assert.equal(top("ee"), "Electrical Engineering");
  assert.deepEqual(searchMajors("ece", MAJORS), ["Computer Engineering", "Electrical Engineering"]);
  assert.ok(searchMajors("econ", MAJORS).includes("Agricultural Economics"));
});

test("searchMajors ranks name prefixes first and ignores accents and case", () => {
  assert.deepEqual(searchMajors("ECONOMICS", MAJORS).slice(0, 3), ["Economics", "Economics / Accounting", "Economics / Finance"]);
  assert.equal(top("québec"), "Quebec Studies and Community");
});

test("searchMajors returns everything for an empty query and nothing for nonsense", () => {
  assert.equal(searchMajors("  ", MAJORS).length, MAJORS.length);
  assert.deepEqual(searchMajors("zzzz", MAJORS), []);
});
