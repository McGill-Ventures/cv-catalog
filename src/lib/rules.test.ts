import { test } from "node:test";
import assert from "node:assert/strict";
import { isAdminEmail } from "./rules.ts";

test("isAdminEmail matches the list case-insensitively", () => {
  const list = " Thai@mail.mcgill.ca, michael@mail.mcgill.ca ,";
  assert.equal(isAdminEmail("thai@mail.mcgill.ca", list), true);
  assert.equal(isAdminEmail("MICHAEL@mail.mcgill.ca", list), true);
  assert.equal(isAdminEmail("other@mail.mcgill.ca", list), false);
  assert.equal(isAdminEmail("", list), false);
  assert.equal(isAdminEmail(undefined, list), false);
  assert.equal(isAdminEmail("a@mail.mcgill.ca", ""), false);
});
