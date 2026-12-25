import {
  mailConfigError,
  send,
  receiptTemplate,
  signupMessage,
} from "./mail.ts";
import { documentType, maxDocumentSize } from "./documents.js";
import defaults from "./fields.json" with { type: "json" };
import {
  validFields,
  normalize,
  protect,
  reveal,
  tenantRecord,
} from "./security.ts";
const secret = () => Deno.env.get("SSN_KEY") || "";
import { createClient } from "npm:@supabase/supabase-js@2.119.0";
import Stripe from "npm:stripe@17.7.0";
const env = (n: string) => Deno.env.get(n) || "";
// A browser Origin never ends with a slash. Keep exact matching after normalization.
const site = env("SITE_ORIGIN").trim().replace(/\/+$/, "");
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const stripe = () =>
  new Stripe(env("STRIPE_SECRET_KEY"), {
    httpClient: Stripe.createFetchHttpClient(),
  });
const fields = ["Application fee", "Rent", "Deposit"];
const ok = (v: any) => {
  if (v.error) throw Error("database operation failed");
  return v.data;
};
const table = () => db.from("applications");
// Claim only pending events for this authenticated user. No addresses or files in the queue.
async function deliverPending(
  uid: string,
  email: string,
  org: string,
  welcome: string,
  eventId?: string,
) {
  try {
    const now = new Date().toISOString();
    let query = db
      .from("spot_mail")
      .update({ retry_at: new Date(Date.now() + 120000).toISOString() })
      .eq("owner", uid)
      .is("sent_at", null)
      .lte("retry_at", now);
    if (eventId) query = query.eq("event_id", eventId).eq("kind", "receipt");
    const events = ok(await query.select("kind,event_id"));
    let pending = false;
    for (const event of events) {
      const receipt = event.kind === "receipt";
      const fault = await send(
        email,
        receipt ? "Rental application received" : "Welcome to " + org,
        receipt ? receiptTemplate : signupMessage(welcome),
        org,
        site,
      );
      if (fault) {
        pending = true;
        continue;
      }
      ok(
        await db
          .from("spot_mail")
          .update({ sent_at: new Date().toISOString() })
          .eq("kind", event.kind)
          .eq("event_id", event.event_id),
      );
    }
    return pending || (!!eventId && !events.length);
  } catch {
    console.error("Notification queue unavailable");
    return true;
  }
}
function rebrand(value: any): any {
  if (typeof value === "string")
    return value.replace(
      /(?<![\w@/])property\s*hub(?!\w|\.[a-z]{2,}\b|@)/gi,
      "Property Spot",
    );
  if (Array.isArray(value)) return value.map(rebrand);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, rebrand(v)]),
    );
  return value;
}
export async function handle(req: Request) {
  const headers = {
    "Access-Control-Allow-Origin": site,
    "Access-Control-Allow-Headers":
      "authorization,apikey,content-type,x-client-info",
    "Cache-Control": "no-store",
  };
  const out = (body: any) => Response.json(body, { headers });
  const deny = () => out({ error: "Request unavailable or access denied." });
  if (!site || req.headers.get("origin") !== site) return deny();
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return deny();
  try {
    const b = await req.json();
    if (JSON.stringify(b).length > 100000) return deny();
    const stored =
      ok(
        await db
          .from("rental_settings")
          .select("settings")
          .eq("id", 1)
          .maybeSingle(),
      )?.settings || {};
    const settings = {
      fields: defaults,
      open: false,
      version: "initial",
      ...stored,
      organization: rebrand(stored.organization || "Property Spot"),
      ...Object.fromEntries(
        ["faq", "content", "policies", "welcome", "update"]
          .filter((k) => k in stored)
          .map((k) => [k, rebrand(stored[k])]),
      ),
    };
    const { methods = {}, welcome, update, ...pub } = settings;
    if (
      pub.open &&
      pub.fields.some((f: any) => f.id === "ssn") &&
      atob(secret()).length !== 32
    )
      pub.open = false;
    if (b.action === "public") return out({ settings: pub });
    const {
      data: { user },
      error,
    } = await db.auth.getUser(
      (req.headers.get("authorization") || "").replace(/^Bearer /, ""),
    );
    if (error || !user?.email_confirmed_at)
      return out({
        code: "session",
        error: "Your sign-in could not be verified. Please sign in again.",
      });
    const uid = user.id;
    const jwt = (req.headers.get("authorization") || "").replace(
      /^Bearer /,
      "",
    );

    const audit = async (action: string, id?: string) =>
      ok(
        await db
          .from("rental_audit")
          .insert({ actor: uid, action, application: id }),
      );
    if (b.action === "notifications")
      return out({
        emailQueued: await deliverPending(
          uid,
          user.email!,
          settings.organization,
          welcome,
        ),
      });
    if (b.action === "upload" || b.action === "submit") {
      if (!pub.open)
        return out({
          code: "closed",
          error: "Applications are currently closed. Contact the leasing team.",
        });
      if (b.version !== settings.version)
        return out({
          code: "changed",
          error:
            "Application settings changed. Please review the updated form.",
        });
    }
    if (b.action === "upload") {
      if (
        ![0, 1].includes(b.index) ||
        typeof b.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
          b.id,
        )
      )
        return out({
          error:
            "This application reference is invalid. Please start a new application.",
        });
      const recent = await db
        .from("rental_audit")
        .select("id", { count: "exact", head: true })
        .eq("actor", uid)
        .eq("action", "upload")
        .gte("created_at", new Date(Date.now() - 3600000).toISOString());
      if (recent.error)
        return out({
          error: "Could not check the upload limit. Try again shortly.",
        });
      if ((recent.count || 0) >= 12)
        return out({ error: "Upload limit reached. Try again in an hour." });
      await audit("upload", b.id);
      const path = uid + "/" + b.id + "/" + b.index;
      const signed = await db.storage
        .from("evidence")
        .createSignedUploadUrl(path, { upsert: false });
      if (signed.error || !signed.data?.token)
        return out({
          error:
            "Private storage is unavailable. Please contact the leasing team.",
        });
      return out({ token: signed.data.token, path });
    }
    if (b.action === "submit") {
      const data = normalize(b, settings.fields, user.email!);
      if (!data)
        return out({
          error:
            "Check your required answers, dates, SSN and signature before submitting.",
        });
      for (const j of [0, 1]) {
        const file = ok(
          await db.storage
            .from("evidence")
            .download(uid + "/" + b.id + "/" + j),
        );
        const detected = documentType(
          new Uint8Array(await file.slice(0, 1024).arrayBuffer()),
        );
        if (
          !file.size ||
          file.size > maxDocumentSize ||
          !detected ||
          detected !== file.type.split(";")[0].toLowerCase()
        )
          return out({
            error:
              "Your " +
              (j === 0 ? "photo ID" : "statement") +
              " could not be verified. Use a valid PDF or supported image up to 20 MB.",
          });
      }
      if (!["motion", "manual"].includes(b.faceCheck))
        return out({
          error: "Complete the camera step or request staff review.",
        });
      data["Camera check"] =
        b.faceCheck === "motion"
          ? "Device reported the movement sequence complete. Verify ID manually."
          : "Applicant requested staff identity verification.";
      data.acknowledgment =
        settings.content["Qualification notice"] +
        " " +
        settings.content.Consent;
      const ssn_box = b.ssn ? await protect(secret(), b.id, b.ssn) : null;
      ok(await table().insert({ owner: uid, id: b.id, data, ssn_box }));
      await audit("submitted", b.id);
      const emailQueued = await deliverPending(
        uid,
        user.email!,
        settings.organization,
        welcome,
        b.id,
      );
      return out({ ok: true, emailQueued });
    }
    if (b.action === "mine") {
      let records = ok(
        await table()
          .select("*")
          .eq("owner", uid)
          .order("created_at", { ascending: false }),
      );
      for (const r of records) {
        let changed = false;
        for (const c of r.charges) {
          if (!c.session || c.paid) continue;
          const s = await stripe().checkout.sessions.retrieve(c.session);
          if (
            s.payment_status === "paid" &&
            s.metadata?.application === r.id &&
            s.metadata?.kind === c.kind &&
            s.amount_total === Math.round(c.amount * 100) &&
            s.currency === "usd"
          ) {
            c.paid = true;
            changed = true;
          }
        }
        if (changed) {
          ok(
            await table()
              .update({ charges: r.charges, revision: r.revision + 1 })
              .eq("id", r.id)
              .eq("revision", r.revision)
              .select()
              .single(),
          );
          await audit("stripe confirmed", r.id);
        }
      }
      return out({ records: records.map(tenantRecord), methods });
    }
    if (b.action === "checkout" && methods.Stripe) {
      const r = ok(
        await table().select("*").eq("id", b.id).eq("owner", uid).single(),
      );
      const c = r.charges.find((x: any) => x.kind === b.kind);
      if (!c || c.paid) return deny();
      const client = stripe();
      if (c.session) {
        const s = await client.checkout.sessions.retrieve(c.session);
        if (s.status === "open") return out({ url: s.url });
        if (s.status !== "expired")
          return out({ error: "Refresh your dashboard to verify payment." });
      }
      const s = await client.checkout.sessions.create(
        {
          mode: "payment",
          payment_method_types: ["card"],
          metadata: { application: r.id, kind: c.kind },
          success_url: site + "/?payment=return",
          cancel_url: site + "/",
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: "usd",
                unit_amount: Math.round(c.amount * 100),
                product_data: { name: c.kind },
              },
            },
          ],
        },
        { idempotencyKey: [r.id, c.kind, r.revision].join("-") },
      );
      c.session = s.id;
      ok(
        await table()
          .update({ charges: r.charges, revision: r.revision + 1 })
          .eq("id", r.id)
          .eq("revision", r.revision)
          .select()
          .single(),
      );
      return out({ url: s.url });
    }
    if (
      !ok(
        await db.from("rental_staff").select("id").eq("id", uid).maybeSingle(),
      )
    )
      return deny();
    if (b.action === "staff") return out({ authorized: true });
    const claims = await db.auth.getClaims(jwt);
    if (
      claims.error ||
      claims.data?.claims.aal !== "aal2" ||
      claims.data.claims.sub !== uid
    )
      return deny();
    if (
      ![
        "admin",
        "settings",
        "invite",
        "resendWelcome",
        "detail",
        "download",
        "ssn",
        "review",
      ].includes(b.action)
    )
      return deny();
    await audit(b.action, b.id);
    if (b.action === "admin") {
      const offset = Number.isInteger(b.page) && b.page >= 0 ? b.page * 50 : 0;
      const result = await table()
        .select("id,status,data", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, offset + 49);
      return out({
        settings,
        records: ok(result).map((r: any) => ({
          id: r.id,
          status: r.status,
          data: {
            "Full legal name": r.data["Full legal name"],
            "Property address": r.data["Property address"],
          },
        })),
        total: result.count,
      });
    }
    if (b.action === "settings") {
      const n = b.settings;
      if (n.version !== settings.version)
        return out({
          error: "Settings have changed. Reopen the staff dashboard.",
        });
      if (!validFields(n.fields))
        return out({
          error:
            "Use unique field labels. Only the dedicated SSN field can collect a Social Security number.",
        });
      if (
        n.open &&
        (!n.contact ||
          !n.organization ||
          !n.content.Consent ||
          !n.content["Qualification notice"])
      )
        return out({
          error:
            "Save your organization and contact details before accepting applications.",
        });
      if (
        n.open &&
        n.fields.some((f: any) => f.id === "ssn") &&
        atob(secret()).length !== 32
      )
        return out({
          error: "Configure a 32-byte SSN_KEY before accepting applications.",
        });
      if (n.methods?.Stripe && !env("STRIPE_SECRET_KEY"))
        return out({ error: "Configure Stripe before enabling it." });
      n.version = crypto.randomUUID();
      if (settings.version === "initial")
        ok(await db.from("rental_settings").insert({ id: 1, settings: n }));
      else
        ok(
          await db
            .from("rental_settings")
            .update({ settings: n })
            .eq("id", 1)
            .eq("settings->>version", settings.version)
            .select()
            .single(),
        );
      return out({ version: n.version });
    }
    if (b.action === "invite" || b.action === "resendWelcome") {
      const problem = mailConfigError();
      if (problem)
        return out({ error: problem + " No account changes were made." });
      const creating = b.action === "invite";
      if (
        !creating &&
        !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(b.userId)
      )
        return out({ error: "Enter the user UUID from Supabase Auth." });
      const account = creating
        ? await db.auth.admin.createUser({
            email: b.email,
            email_confirm: false,
            app_metadata: { created_by_leasing: true },
          })
        : await db.auth.admin.getUserById(b.userId);
      const recipient = account.data.user?.email;
      if (account.error || !recipient)
        return out({
          error: creating
            ? "Could not create the account. If it already exists, use Resend welcome email."
            : "Account not found. Check the Auth user UUID.",
        });
      const org = settings.organization || "Property Spot";
      const fault = await send(
        recipient,
        "Welcome to " + org,
        b.template || welcome || "Welcome to {organization}. Sign in at {url}.",
        org,
        site,
      );
      if (fault)
        return out({
          error:
            (creating
              ? "Account created. Use Resend welcome email after correcting the issue. "
              : "") + fault,
        });
      return out({ ok: true });
    }
    const r = ok(await table().select("*").eq("id", b.id).single());
    if (b.action === "detail")
      return out({
        record: {
          id: r.id,
          status: r.status,
          revision: r.revision,
          data: r.data,
          hasSsn: !!r.ssn_box,
          charges: tenantRecord(r).charges,
        },
      });
    if (b.action === "ssn" && r.ssn_box)
      return out({ ssn: await reveal(secret(), r.id, r.ssn_box) });
    if (b.action === "download" && [0, 1].includes(b.index)) {
      const link = ok(
        await db.storage
          .from("evidence")
          .createSignedUrl(r.owner + "/" + r.id + "/" + b.index, 45, {
            download: true,
          }),
      );
      return out({ url: link.signedUrl });
    }
    if (b.action === "review") {
      if (
        !["In review", "Processing", "Cleared", "Declined"].includes(
          b.status,
        ) ||
        b.revision !== r.revision ||
        !Array.isArray(b.charges) ||
        new Set(b.charges.map((c: any) => c.kind)).size !== b.charges.length
      )
        return deny();
      const charges = b.charges.map(({ kind, amount, paid }: any) => {
        if (
          !fields.includes(kind) ||
          typeof amount !== "number" ||
          amount < 0.01 ||
          amount > 100000 ||
          +amount.toFixed(2) !== amount ||
          typeof paid !== "boolean"
        )
          throw Error();
        return { kind, amount, paid };
      });
      for (const old of r.charges) {
        const c = charges.find((x: any) => x.kind === old.kind);
        if (
          (old.paid || old.session) &&
          (!c || old.amount !== c.amount || old.paid !== c.paid)
        )
          return out({
            error: "Paid charges and Stripe checkouts are locked.",
          });
        if (old.session) c.session = old.session;
      }
      ok(
        await table()
          .update({ status: b.status, charges, revision: r.revision + 1 })
          .eq("id", r.id)
          .eq("revision", b.revision)
          .select()
          .single(),
      );
      if (b.status !== r.status) {
        const email = ok(await db.auth.admin.getUserById(r.owner)).user.email;
        const fault = await send(
          email,
          settings.organization + " background check update",
          update || "Your review status is {status}. Visit {url}.",
          settings.organization,
          site,
          b.status,
        );
        if (fault) return out({ error: "Review saved. " + fault });
      }
      return out({ ok: true });
    }
    return deny();
  } catch {
    return out({
      error:
        "Could not complete request. Refresh your dashboard before retrying.",
    });
  }
}
