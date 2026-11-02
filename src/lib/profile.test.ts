import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProfile } from "./profile.ts";

const valid = {
  name: " Ada Lovelace ",
  major: " Mathematics ",
  gradYear: 2027,
  tracks: ["Engineering", "VC/Finance"],
  consent: true,
};

test("validateProfile trims and orders tracks", () => {
  assert.deepEqual(validateProfile(valid), {
    ok: true,
    data: { name: "Ada Lovelace", major: "Mathematics", grad_year: 2027, tracks: ["VC/Finance", "Engineering"] },
  });
});

test("validateProfile rejects missing, long, and unknown values", () => {
  const r = validateProfile({ name: "  ", major: " ", gradYear: 27.5, tracks: ["Engineering", "Sales"], consent: false });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(!r.ok ? r.errors : {}).sort(), ["consent", "gradYear", "major", "name", "tracks"]);
  assert.equal(validateProfile({ ...valid, name: "x".repeat(121) }).ok, false);
  assert.equal(validateProfile({ ...valid, major: "x".repeat(81) }).ok, false);
  assert.equal(validateProfile({ ...valid, major: "x".repeat(80) }).ok, true);
  assert.equal(validateProfile({ ...valid, gradYear: 1949 }).ok, false);
  assert.equal(validateProfile({ ...valid, tracks: [] }).ok, false);
});

test("validateProfile rejects wrong types from a forged request", () => {
  const forged = { name: 1, major: [], gradYear: "2027", tracks: "Engineering", consent: "yes" } as never;
  assert.deepEqual(Object.keys((validateProfile(forged) as { errors: object }).errors).sort(), [
    "consent",
    "gradYear",
    "major",
    "name",
    "tracks",
  ]);
});
