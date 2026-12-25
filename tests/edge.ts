import assert from "node:assert/strict";
const origin = "https://rental.example";
Deno.env.set("SUPABASE_URL", "https://project.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "local");
Deno.env.set(
  "SITE_ORIGIN",
  origin + (Deno.args.includes("--slash") ? "/" : ""),
);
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
    organization: "Property" + "Hub",
    faq: [["Why Property Hub?", "Choose PropertyHub."]],
  };
let format = "application/pdf",
  body = "%PDF-1.7";
const authUser = { id: uid, email, email_confirmed_at: "2025-01-01T00:00:00Z" };
let created = 0,
  mail: any,
  mailStatus = 200;
const { mailer } = await import("../supabase/functions/rentals/mail.ts");
mailer.deliver = async (m) => {
  mail = m;
  if (mailStatus !== 200) throw new Error("Simulated failure");
};
let pending = "welcome";

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init);
  const url = new URL(request.url),
    p = url.pathname;
  if (p.endsWith("/spot_mail")) {
    const b = await request.json();
    if (b.sent_at) {
      pending = "";
      return Response.json([]);
    }
    return Response.json(pending ? [{ kind: pending, event_id: uid }] : []);
  }
  if (p === "/auth/v1/admin/users") {
    created++;
    return Response.json(authUser);
  }
  if (p === "/auth/v1/admin/users/" + uid) return Response.json(authUser);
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
    return new Response(body, {
      headers: { "Content-Type": format },
    });
  if (p.endsWith("/applications")) {
    if (request.method === "POST") {
      stored = await request.json();
      pending = "receipt";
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
for (const sender of [origin, "https://other.example", origin + ".example"]) {
  const response = await handle(
    new Request(origin, { method: "OPTIONS", headers: { origin: sender } }),
  );
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  if (sender === origin) assert.equal(await response.text(), "ok");
  else assert((await response.json()).error);
}
const { settings: pub } = await call("public");
assert(pub.open);
assert.deepEqual(pub.faq, [["Why Property Spot?", "Choose Property Spot."]]);
assert(!pub.welcome);
assert(!pub.methods);
assert((await call("admin")).error);
assert.equal(
  (await call("upload", { id, index: 0, version: "stale" })).code,
  "changed",
);
const ticket = await call("upload", { id, index: 0, version: "one" });
assert.equal(ticket.path, uid + "/" + id + "/0");
assert((await call("upload", { id, index: 2, version: "one" })).error);
Deno.env.set("SMTP_HOST", "smtp.example.org");
Deno.env.set("SMTP_PASS", "local-only");
Deno.env.set("SMTP_USER", "test@example.org");
assert.equal((await call("notifications")).emailQueued, false);
assert.equal(mail.to, email);
assert.equal(mail.subject, "Welcome to Property Spot");
assert(mail.text.includes("an agent will contact you"));
assert(!mail.text.includes("received your rental application"));
const payload = {
  faceCheck: "motion",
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
body = "<svg></svg>";
assert((await call("submit", payload)).error);
body = "%PDF-1.7" + " ".repeat(10 * 1024 * 1024);
assert((await call("submit", payload)).ok);
format = "image/heic";
body = "\x00\x00\x00\x18ftypheic0000";
assert((await call("submit", payload)).ok);
assert(
  mail.text.includes("pass both the background check and the financial check"),
);
assert(!mail.text.includes(payload.ssn));
assert(stored.data["Camera check"].includes("movement"));
assert((await call("submit", { ...payload, faceCheck: "invalid" })).error);
mailStatus = 403;
assert.equal(
  (await call("submit", { ...payload, faceCheck: "manual" })).emailQueued,
  true,
);
assert(stored.data["Camera check"].includes("requested staff"));
mailStatus = 200;
assert.equal((await call("notifications")).emailQueued, false);
assert.equal(mail.subject, "Rental application received");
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

Deno.env.delete("SMTP_HOST");
const template =
  '<html><p>{{ .Email }}</p><a href="{{ .SiteURL }}">Visit</a></html>';
assert(
  (await call("invite", { email, template }, "aal2")).error.includes(
    "SMTP_HOST",
  ),
);
assert.equal(created, 0);
Deno.env.set("SMTP_HOST", "fake");
Deno.env.set("MAIL_FROM", "team@example.org");
mailStatus = 403;
assert(
  (await call("invite", { email, template }, "aal2")).error.includes(
    "Check the SMTP host",
  ),
);
assert.equal(created, 1);
mailStatus = 200;
assert((await call("resendWelcome", { userId: uid, template })).error);
assert((await call("resendWelcome", { userId: uid, template }, "aal2")).ok);
assert.equal(
  mail.html,
  "<html><p>" + email + '</p><a href="' + origin + '">Visit</a></html>',
);
assert(
  (
    await call(
      "resendWelcome",
      { userId: uid, template: "{organization} {url}" },
      "aal2",
    )
  ).ok,
);
assert.equal(mail.text, "Property Spot " + origin);
assert.equal(created, 1);
console.log(
  "Simulated email, configuration, HTML tags, provider failures and retry passed",
);
