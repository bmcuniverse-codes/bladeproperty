export type Question = {
  id: string;
  label: string;
  section: number;
  required: boolean;
  type: string;
  options: string[];
};
const prefs = [
  "Property address",
  "Property type",
  "Move-in date",
  "Bedrooms",
  "Bathrooms",
  "Pets",
  "Parking",
];
export function validFields(q: Question[]) {
  if (
    !Array.isArray(q) ||
    q.length > 90 ||
    !q.some(
      (f) =>
        f.id === "name" && f.type === "text" && f.required && f.section === 0,
    )
  )
    return false;
  const ids = new Set(),
    labels = new Set([
      "email",
      "electronic signature",
      "acknowledgment",
      "camera check",
      "__proto__",
      "constructor",
      "prototype",
      ...prefs.map((k) => k.toLowerCase()),
    ]);
  for (const f of q) {
    const label = f.label.trim().toLowerCase();
    if (
      !label ||
      label.length > 100 ||
      labels.has(label) ||
      ids.has(f.id) ||
      typeof f.required !== "boolean" ||
      !Array.isArray(f.options)
    )
      return false;
    ids.add(f.id);
    labels.add(label);
    if (f.id === "ssn") {
      if (f.type !== "password" || f.section !== 6) return false;
      continue;
    }
    if (
      !/^(name|q\d+|f[0-9a-f-]{36})$/.test(f.id) ||
      !Number.isInteger(f.section) ||
      f.section < 0 ||
      f.section > 4 ||
      !["text", "number", "tel", "email", "date", "select"].includes(f.type) ||
      /\bssn\b|social security|password|bank account number/i.test(label)
    )
      return false;
    if (
      f.type === "select" &&
      (f.options.length < 2 ||
        f.options.some((x) => typeof x !== "string" || !x || x.length > 300))
    )
      return false;
  }
  return true;
}
export function normalize(b: any, questions: Question[], email: string) {
  if (
    !b.ack ||
    b.ack !== true ||
    !validFields(questions) ||
    !b.answers ||
    !b.prefs ||
    typeof b.signature !== "string" ||
    !/^\w{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      b.id,
    )
  )
    return null;
  const data: Record<string, string> = { Email: email };
  for (const k of prefs) {
    const value = b.prefs[k];
    if (typeof value !== "string" || !value.trim() || value.length > 300)
      return null;
    data[k] = value.trim();
  }
  if (
    data["Property address"].length < 5 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data["Move-in date"]) ||
    !Number.isFinite(Date.parse(data["Move-in date"]))
  )
    return null;
  for (const f of questions) {
    if (f.id === "ssn") continue;
    const raw = b.answers[f.id] ?? "";
    if (typeof raw !== "string" || raw.length > 300) return null;
    const v = raw.trim();
    if (!v) {
      if (f.required) return null;
      continue;
    }
    if (
      (f.type === "select" && !f.options.includes(v)) ||
      (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v)) ||
      (f.type === "number" && !/^\d+(\.\d{1,2})?$/.test(v)) ||
      (f.type === "date" &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(v) ||
          !Number.isFinite(Date.parse(v)) ||
          Date.parse(v) > Date.now()))
    )
      return null;
    data[f.id === "name" ? "Full legal name" : f.label] = v;
  }
  if (
    b.signature.trim().toLowerCase() !== data["Full legal name"].toLowerCase()
  )
    return null;
  const field = questions.find((q) => q.id === "ssn");
  if (
    (!field && b.ssn) ||
    (field?.required && !b.ssn) ||
    (b.ssn && !/^(?!000|666|9)\d{3}-?(?!00)\d{2}-?(?!0000)\d{4}$/.test(b.ssn))
  )
    return null;
  data["Electronic signature"] = b.signature.trim();
  return data;
}
const bytes = (v: string) => Uint8Array.from(atob(v), (c) => c.charCodeAt(0));
const base = (v: Uint8Array) => btoa(String.fromCharCode(...v));
const key = (v: string) =>
  crypto.subtle.importKey("raw", bytes(v), "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
export async function protect(secret: string, id: string, ssn: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(id) },
    await key(secret),
    new TextEncoder().encode(ssn.replaceAll("-", "")),
  );
  return base(iv) + "." + base(new Uint8Array(ciphertext));
}
export async function reveal(secret: string, id: string, box: string) {
  const [iv, ciphertext] = box.split(".");
  return new TextDecoder().decode(
    await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: bytes(iv),
        additionalData: new TextEncoder().encode(id),
      },
      await key(secret),
      bytes(ciphertext),
    ),
  );
}
export function tenantRecord(r: any) {
  return {
    id: r.id,
    status: r.status,
    data: { "Property address": r.data["Property address"] },
    charges: r.charges.map((c: any) => ({
      kind: c.kind,
      paid: c.paid,
      amount: c.amount,
    })),
  };
}
