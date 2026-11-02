import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProfile } from "./profile.ts";

const valid = {
  name: " Ada Lovelace ",
  majors: ["Mathematics", "Computer Science"],
  gradYear: 2027,
  tracks: ["Engineering", "VC/Finance"],
  consent: true,
};

test("validateProfile trims and orders tracks", () => {
  assert.deepEqual(validateProfile(valid), {
    ok: true,
    data: {
      name: "Ada Lovelace",
      majors: ["Mathematics", "Computer Science"],
      grad_year: 2027,
      tracks: ["VC/Finance", "Engineering"],
    },
  });
});

test("validateProfile rejects missing, unknown, and too many values", () => {
  const r = validateProfile({ name: "  ", majors: [], gradYear: 27.5, tracks: ["Engineering", "Sales"], consent: false });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(!r.ok ? r.errors : {}).sort(), ["consent", "gradYear", "majors", "name", "tracks"]);
  assert.equal(validateProfile({ ...valid, name: "x".repeat(121) }).ok, false);
  assert.equal(validateProfile({ ...valid, majors: ["Comp Eng"] }).ok, false);
  assert.equal(validateProfile({ ...valid, majors: ["Economics", "Finance", "Marketing"] }).ok, false);
  assert.deepEqual((validateProfile({ ...valid, majors: ["Economics", "Economics"] }) as { data: { majors: string[] } }).data.majors, [
    "Economics",
  ]);
  assert.equal(validateProfile({ ...valid, gradYear: 1949 }).ok, false);
  assert.equal(validateProfile({ ...valid, tracks: [] }).ok, false);
});

test("validateProfile rejects wrong types from a forged request", () => {
  const forged = { name: 1, majors: "Economics", gradYear: "2027", tracks: "Engineering", consent: "yes" } as never;
  assert.deepEqual(Object.keys((validateProfile(forged) as { errors: object }).errors).sort(), [
    "consent",
    "gradYear",
    "majors",
    "name",
    "tracks",
  ]);
});
