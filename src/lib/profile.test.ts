import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProfile } from "./profile.ts";

const valid = { name: " Ada Lovelace ", bio: " Builds engines. ", tracks: ["Engineering", "VC/Finance"], consent: true };

test("validateProfile trims and orders tracks", () => {
  assert.deepEqual(validateProfile(valid), {
    ok: true,
    data: { name: "Ada Lovelace", bio: "Builds engines.", tracks: ["VC/Finance", "Engineering"] },
  });
});

test("validateProfile rejects missing, long, and unknown values", () => {
  const r = validateProfile({ name: "  ", bio: "x".repeat(281), tracks: ["Engineering", "Sales"], consent: false });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(!r.ok ? r.errors : {}).sort(), ["bio", "consent", "name", "tracks"]);
  assert.equal(validateProfile({ ...valid, name: "x".repeat(121) }).ok, false);
  assert.equal(validateProfile({ ...valid, tracks: [] }).ok, false);
  assert.equal(validateProfile({ ...valid, bio: "x".repeat(280) }).ok, true);
});

test("validateProfile rejects wrong types from a forged request", () => {
  const forged = { name: 1, bio: null, tracks: "Engineering", consent: "yes" } as never;
  assert.deepEqual(Object.keys((validateProfile(forged) as { errors: object }).errors).sort(), [
    "bio",
    "consent",
    "name",
    "tracks",
  ]);
});
