import { deepStrictEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import { getContactLinks } from "./directory";

test("optional contact links accept ordinary email and formatted phone values", () => {
  deepStrictEqual(getContactLinks(" volunteer@example.org ", " +1 (314) 555-0123 "), {
    email: "volunteer@example.org",
    phone: "+1 (314) 555-0123",
  });
  deepStrictEqual(getContactLinks(null, null), { email: null, phone: null });
  deepStrictEqual(getContactLinks("", ""), { email: null, phone: null });
});

test("malformed contact details cannot add mail headers or unsafe phone content", () => {
  for (const email of [
    "not-an-email",
    "person@example.org?bcc=other@example.org",
    "person@example.org\r\nBcc: other@example.org",
  ])
    equal(getContactLinks(email, null).email, null);
  for (const phone of ["javascript:alert(1)", "call me", "+(---)", "123;phone-context=example.org"])
    equal(getContactLinks(null, phone).phone, null);
});
