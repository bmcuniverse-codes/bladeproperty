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
const site = env("SITE_ORIGIN");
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
async function send(
  to: string,
  subject: string,
  template: string,
  status = "",
) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env("RESEND_API_KEY"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env("MAIL_FROM"),
      to: [to],
      subject,
      text: template.replaceAll("{url}", site).replaceAll("{status}", status),
    }),
  });
  return res.ok;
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
    if (error || !user?.email_confirmed_at) return deny();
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
    if (b.action === "upload") {
      if (
        !pub.open ||
        b.version !== settings.version ||
        ![0, 1].includes(b.index) ||
        !/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(
          b.id,
        )
      )
        return deny();
      const recent = await db
        .from("rental_audit")
        .select("id", { count: "exact", head: true })
        .eq("actor", uid)
        .eq("action", "upload")
        .gte("created_at", new Date(Date.now() - 3600000).toISOString());
      if (recent.error || (recent.count || 0) >= 12)
        return out({ error: "Upload limit reached. Try again in an hour." });
      await audit("upload", b.id);
      const path = uid + "/" + b.id + "/" + b.index;
      const { token } = ok(
        await db.storage
          .from("evidence")
          .createSignedUploadUrl(path, { upsert: false }),
      );
      return out({ token, path });
    }
    if (b.action === "submit") {
      if (!pub.open || b.version !== settings.version)
        return out({
          error:
            "The application settings have changed. Refresh and start again.",
        });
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
        const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
        const magic: Record<string, number[]> = {
          "application/pdf": [37, 80, 68, 70, 45],
          "image/jpeg": [255, 216, 255],
          "image/png": [137, 80, 78, 71, 13, 10, 26, 10],
        };
        if (
          !file.size ||
          file.size > 8388608 ||
          !magic[file.type]?.every((v, i) => bytes[i] === v)
        )
          return out({
            error:
              "An uploaded file has an invalid format. Start again with a valid PDF, JPEG or PNG.",
          });
      }
      data.acknowledgment =
        settings.content["Qualification notice"] +
        " " +
        settings.content.Consent;
      const ssn_box = b.ssn ? await protect(secret(), b.id, b.ssn) : null;
      ok(await table().insert({ owner: uid, id: b.id, data, ssn_box }));
      await audit("submitted", b.id);
      return out({ ok: true });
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
    if (b.action === "invite") {
      const created = await db.auth.admin.createUser({
        email: b.email,
        email_confirm: false,
      });
      if (created.error)
        return out({
          error: "Could not create account. Check whether it already exists.",
        });
      return (await send(
        b.email,
        "Welcome to " + settings.organization + "",
        (b.template || welcome).replaceAll(
          "{organization}",
          settings.organization,
        ),
      ))
        ? out({ ok: true })
        : out({
            error:
              "Account created but notification failed. Check mail delivery.",
          });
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
        if (
          !(await send(
            email,
            settings.organization + " background check update",
            update || "Your review status is {status}. Visit {url}.",
            b.status,
          ))
        )
          return out({
            error: "Review saved but email failed. Check mail delivery.",
          });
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
