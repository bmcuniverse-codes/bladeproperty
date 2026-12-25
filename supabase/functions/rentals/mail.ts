import nodemailer from "npm:nodemailer@8.0.11";
const env = (key: string) => Deno.env.get(key) || "";
export function mailConfigError() {
  for (const key of ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"])
    if (!env(key))
      return "Configure " + key + " in Supabase Edge Function secrets.";
  return "";
}
export const mailer = {
  async deliver(message: Record<string, string>) {
    const transport = nodemailer.createTransport({
      host: env("SMTP_HOST").trim(),
      port: 465,
      secure: true,
      auth: { user: env("SMTP_USER").trim(), pass: env("SMTP_PASS") },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    try {
      await transport.sendMail(message);
    } finally {
      transport.close();
    }
  },
};
export const welcomeTemplate =
  "Your {organization} account is ready. Sign in at {url} using this email address to start your application.";
const nextSteps =
  "If you pass both the background check and the financial check, an agent will contact you about the next steps.";
const isHTML = (text: string) =>
  /<(?:!doctype html|html|body|table|div|p|h[1-6]|a)(?:\s|>)/i.test(text);
export function signupMessage(custom?: string) {
  const template = custom || welcomeTemplate;
  if (template.includes(nextSteps)) return template;
  const instructions =
    "Once you submit your application, our team will review it. " + nextSteps;
  if (!isHTML(template)) return template + "\n\n" + instructions;
  const note =
    '<p style="max-width:540px;margin:16px auto;padding:16px;font:16px/1.6 Arial,sans-serif;color:#154937;background:#f1f5ef">' +
    instructions +
    "</p>";
  return /<\/body>/i.test(template)
    ? template.replace(/<\/body>/i, note + "</body>")
    : template + note;
}
export const receiptTemplate =
  "We have received your rental application. Our leasing team will review your documents, background and finances.\n\n" +
  nextSteps +
  "\n\nYou can check your status at {url}. This receipt does not confirm rental approval or reserve a home. Please do not email personal documents or verification codes.";
export async function send(
  to: string,
  subject: string,
  template: string,
  organization: string,
  site: string,
  status = "",
) {
  const missing = mailConfigError();
  if (missing) return missing;
  if (!/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(to)) return "Invalid recipient.";
  const html = isHTML(template);
  const escape = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  const values: Record<string, string> = {
    Email: to,
    SiteURL: site,
    url: site,
    organization,
    status,
  };
  const text = template.replace(
    /\{\{\s*\.(Email|SiteURL)\s*\}\}|\{(url|organization|status)\}/g,
    (_, tag, alias) =>
      html ? escape(values[tag || alias]) : values[tag || alias],
  );
  const body = html
    ? text
    : `<div style="background:#f1f5ef;padding:24px 10px;font:16px/1.65 Arial;color:#193e32"><div style="max-width:550px;margin:auto;background:white;border-radius:18px;overflow:hidden"><div style="background:#154937;color:#fff;padding:25px;font:bold 25px Arial">Property <span style="color:#d5edaa">Spot</span></div><div style="padding:25px"><h2 style="font:normal 27px Georgia">${escape(subject)}</h2><p>${escape(
        text,
      )
        .replace(nextSteps, "<strong>" + nextSteps + "</strong>")
        .replaceAll(
          "\n",
          "<br>",
        )}</p><a href="${escape(site)}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#154937;color:white;text-decoration:none">Visit Property Spot</a><p>Property Spot Leasing Team</p></div></div></div>`;
  try {
    await mailer.deliver({
      from:
        env("MAIL_FROM").trim() ||
        "Property Spot <" + env("SMTP_USER").trim() + ">",
      to,
      subject,
      html: body,
      ...(html ? {} : { text }),
    });
    return "";
  } catch (e) {
    const code = String((e as { code?: string }).code || "");
    console.error(
      "SMTP delivery error",
      ["EAUTH", "ECONNECTION", "ETIMEDOUT", "EENVELOPE"].includes(code)
        ? code
        : "transport",
    );
    return code === "EAUTH"
      ? "Check the SMTP mailbox credentials."
      : "Check the SMTP host, port 465 and sender address.";
  }
}
