import assert from "node:assert/strict";
import {
  validFields,
  normalize,
  protect,
  reveal,
  tenantRecord,
} from "../supabase/functions/rentals/security.ts";
import fields from "../supabase/functions/rentals/fields.json" with { type: "json" };
const id = crypto.randomUUID(),
  digits = "123456789",
  secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
    "base64",
  );
const payload = {
  id,
  signature: "Applicant",
  ack: true,
  ssn: digits,
  prefs: {
    "Property address": "111 Rental Drive",
    "Property type": "Apartment",
    "Move-in date": "2030-01-01",
    Bedrooms: "Any",
    Bathrooms: "Any",
    Pets: "None",
    Parking: "None",
  },
  answers: Object.fromEntries(
    fields
      .filter((f) => f.id !== "ssn")
      .map((f) => [
        f.id,
        f.options[0] ||
          { date: "2000-01-01", number: "2000" }[f.type] ||
          "Applicant",
      ]),
  ),
};
assert(validFields(fields));
assert(!validFields(fields.concat(fields[0])));
const normal = normalize(payload, fields, "tenant@example.org");
assert(normal);
assert(!JSON.stringify(normal).includes(digits));
for (const patch of [
  { ssn: "" },
  { ssn: "000000000" },
  { ack: false },
  { answers: {} },
  { signature: "Different" },
])
  assert.equal(
    normalize({ ...payload, ...patch }, fields, "tenant@example.org"),
    null,
  );
assert(
  normalize(
    { ...payload, ssn: "" },
    fields.map((f) => (f.id === "ssn" ? { ...f, required: false } : f)),
    "tenant@example.org",
  ),
);
const ciphertext = await protect(secret, id, digits);
assert(!ciphertext.includes(digits));
assert.equal(await reveal(secret, id, ciphertext), digits);
await assert.rejects(reveal(secret, crypto.randomUUID(), ciphertext));
const record = tenantRecord({
  id,
  ssn_box: ciphertext,
  data: normal,
  charges: [{ paid: true, session: "restricted" }],
});
assert.deepEqual(Object.keys(record.data), ["Property address"]);
assert(!("ssn_box" in record));
assert(!("session" in record.charges[0]));
console.log("Validation, encryption and tenant data checks passed");
