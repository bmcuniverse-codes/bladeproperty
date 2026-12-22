import assert from "node:assert/strict";
const origin = "https://rental.example";
Deno.env.set("SUPABASE_URL", "https://project.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "local");
Deno.env.set("SITE_ORIGIN", origin);
Deno.env.set(
  "SSN_KEY",
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))),
);
const id = crypto.randomUUID(),
  uid = crypto.randomUUID(),
  email = "renter@example.org";
let staff = false,
  stored: any,
  settings: any = {
    version: "one",
    open: true,
    content: { Consent: "Consent", "Qualification notice": "Terms" },
    methods: {},
    welcome: "private",
  };
const authUser = { id: uid, email, email_confirmed_at: "2025-01-01T00:00:00Z" };
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url),
    p = url.pathname;
  if (p === "/auth/v1/user") return Response.json(authUser);
  if (p.endsWith("/rental_settings")) return Response.json([{ settings }]);
  if (p.endsWith("/rental_staff"))
    return Response.json(staff ? [{ id: uid }] : []);
  if (p.endsWith("/rental_audit"))
    return new Response(null, {
      status: 201,
      headers: { "Content-Range": "*/0" },
    });
  if (p.includes("/storage/v1/object/upload/sign/"))
    return Response.json({ url: "/upload/sign/evidence/item?token=scoped" });
  if (p.includes("/storage/v1/object/sign/"))
    return Response.json({ signedURL: "/object/sign/item?token=scoped" });
  if (p.includes("/storage/v1/object/"))
    return new Response("%PDF-1.7", {
      headers: { "Content-Type": "application/pdf" },
    });
  if (p.endsWith("/applications")) {
    if (request.method === "POST") {
      stored = await request.json();
      return new Response(null, { status: 201 });
    }
    if (url.searchParams.has("owner"))
      assert.equal(url.searchParams.get("owner"), "eq." + uid);
    return Response.json(
      request.headers.get("Accept")?.includes("object") ? stored : [stored],
    );
  }
  throw Error("Unexpected path " + p);
};
const { handle } = await import("../supabase/functions/rentals/handler.ts");
const encode = (obj: any) =>
  btoa(JSON.stringify(obj))
    .replaceAll("=", "")
    .replaceAll("+", "-")
    .replaceAll("/", "_");
async function call(
  action: string,
  data: Record<string, unknown> = {},
  aal = "aal1",
  site = origin,
) {
  const token = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: uid, aal, exp: Date.now() / 1000 + 3600 }),
    "c2ln",
  ].join(".");
  return (
    await handle(
      new Request(origin, {
        method: "POST",
        headers: { origin: site, authorization: "Bearer " + token },
        body: JSON.stringify({ action, ...data }),
      }),
    )
  ).json();
}
assert((await call("public", {}, "aal1", "https://other.example")).error);
const { settings: pub } = await call("public");
assert(pub.open);
assert(!pub.welcome);
assert(!pub.methods);
assert((await call("admin")).error);
const ticket = await call("upload", { id, index: 0, version: "one" });
assert.equal(ticket.path, uid + "/" + id + "/0");
assert((await call("upload", { id, index: 2, version: "one" })).error);
const payload = {
  id,
  version: "one",
  signature: "Applicant",
  ack: true,
  ssn: "123456789",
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
    pub.fields
      .filter((f: any) => f.id !== "ssn")
      .map((f: any) => [
        f.id,
        f.options[0] ||
          (f.type === "date"
            ? "2000-01-01"
            : f.type === "number"
              ? "2000"
              : "Applicant"),
      ]),
  ),
};
assert((await call("submit", { ...payload, ssn: "" })).error);
assert((await call("submit", payload)).ok);
assert(stored.ssn_box && !JSON.stringify(stored).includes(payload.ssn));
assert.equal(stored.owner, uid);
stored.charges = [];
stored.status = "In review";
const mine = await call("mine");
assert.deepEqual(Object.keys(mine.records[0].data), ["Property address"]);
assert(!mine.records[0].ssn_box);
for (const action of [
  "ssn",
  "admin",
  "download",
  "settings",
  "invite",
  "detail",
  "review",
])
  assert((await call(action, { id, index: 0 })).error);
staff = true;
assert((await call("staff")).authorized);
assert((await call("ssn", { id })).error);
assert.equal((await call("ssn", { id }, "aal2")).ssn, payload.ssn);
assert((await call("download", { id, index: 1 }, "aal2")).url);
assert((await call("detail", { id }, "aal2")).record.hasSsn);
settings.open = false;
assert((await call("upload", { id, index: 0, version: "one" })).error);
console.log(
  "Edge request and authorization checks passed with simulated service responses",
);
