import { test } from "node:test";
import assert from "node:assert/strict";
import { isAdminEmail, isMcgillEmail } from "./rules.ts";

test("isMcgillEmail accepts McGill domains only", () => {
  assert.equal(isMcgillEmail("a.b@mail.mcgill.ca"), true);
  assert.equal(isMcgillEmail("prof@McGill.ca"), true);
  assert.equal(isMcgillEmail("a@gmail.com"), false);
  assert.equal(isMcgillEmail("a@notmcgill.ca"), false);
  assert.equal(isMcgillEmail("a@mcgill.ca.evil.com"), false);
  assert.equal(isMcgillEmail("@mcgill.ca"), false);
  assert.equal(isMcgillEmail(""), false);
});

test("isAdminEmail matches the list case-insensitively", () => {
  const list = " Thai@mail.mcgill.ca, michael@mail.mcgill.ca ,";
  assert.equal(isAdminEmail("thai@mail.mcgill.ca", list), true);
  assert.equal(isAdminEmail("MICHAEL@mail.mcgill.ca", list), true);
  assert.equal(isAdminEmail("other@mail.mcgill.ca", list), false);
  assert.equal(isAdminEmail("", list), false);
  assert.equal(isAdminEmail(undefined, list), false);
  assert.equal(isAdminEmail("a@mail.mcgill.ca", ""), false);
});
