import { getCloudflareContext } from "@opennextjs/cloudflare";
import { site } from "@/config/site";

const FROM = process.env.EMAIL_FROM ?? "notifications@mail.hindiuniverse.live";

interface SendBinding {
  send(message: {
    from: string | { email: string; name?: string };
    to: string | string[];
    subject: string;
    text: string;
    html?: string;
    replyTo?: string;
  }): Promise<{ messageId?: string }>;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const siteUrl = (path: string) => `${(process.env.NEXT_PUBLIC_SITE_URL ?? "https://hindiuniverse.live").replace(/\/$/, "")}${path}`;

type Mail = { to: string; subject: string; text: string; html?: string };

/** Reads a Worker secret or variable. On Cloudflare they live on the request context; locally they are in process.env. */
function secret(name: string): string | undefined {
  try {
    const v = (getCloudflareContext().env as unknown as Record<string, unknown>)[name];
    if (typeof v === "string" && v) return v;
  } catch {
    /* not running on Cloudflare */
  }
  return process.env[name] || undefined;
}

/**
 * Sends through a Google Apps Script web app that belongs to a Gmail account (free, no domain needed).
 * The script checks a shared token, then calls MailApp.sendEmail. See docs/email-with-google.md.
 */
async function sendViaGoogle(url: string, token: string, mail: Mail): Promise<boolean> {
  const res = await fetch(url, {
    method: "POST",
    // Apps Script answers a POST with a redirect to the result, which fetch follows.
    redirect: "follow",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ token, name: site.name, ...mail }),
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!data?.ok) throw new Error(`Google mail script: ${data?.error ?? `HTTP ${res.status}`}`);
  return true;
}

/** Which sender is switched on: "google", "cloudflare" or "none". Used by the admin email check page. */
export function emailRoute(): "google" | "cloudflare" | "none" {
  if (secret("GOOGLE_MAIL_URL") && secret("GOOGLE_MAIL_TOKEN")) return "google";
  try {
    const env = getCloudflareContext().env as unknown as { EMAIL?: SendBinding };
    if (env.EMAIL) return "cloudflare";
  } catch {
    /* not on Cloudflare */
  }
  return "none";
}

/**
 * Sends one email. Uses the Google Apps Script route when it is set up, otherwise the Cloudflare Email Service
 * binding. Never throws: a failed email must never break posting a reply. Returns whether it was accepted.
 */
export async function sendEmail(opts: Mail): Promise<boolean> {
  const result = await trySendEmail(opts);
  return result.ok;
}

/** Like sendEmail, but says why it failed. For the admin "send a test email" button. */
export async function trySendEmail(opts: Mail): Promise<{ ok: boolean; route: string; error?: string }> {
  const route = emailRoute();
  try {
    if (route === "google") {
      await sendViaGoogle(secret("GOOGLE_MAIL_URL")!, secret("GOOGLE_MAIL_TOKEN")!, opts);
      return { ok: true, route };
    }
    if (route === "cloudflare") {
      const env = getCloudflareContext().env as unknown as { EMAIL: SendBinding };
      await env.EMAIL.send({ from: { email: FROM, name: site.name }, to: opts.to, subject: opts.subject, text: opts.text, html: opts.html });
      return { ok: true, route };
    }
    return { ok: false, route, error: "No email sender is set up yet." };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    console.error("email send failed", error);
    return { ok: false, route, error };
  }
}

/** A short, plain HTML email: heading, quoted message, one button, and a way to turn alerts off. */
export function notificationEmail(o: { heading: string; quote?: string; buttonLabel: string; href: string }) {
  const settings = siteUrl("/learn/profile");
  const html = `<!doctype html><html><body style="margin:0;background:#f6f1e4;font-family:Arial,Helvetica,sans-serif;color:#1c1917">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#0d1d44;color:#e8c36a;padding:18px 24px;font-size:18px;font-weight:bold">${esc(site.name)}</td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 12px;font-size:20px;color:#0d1d44">${esc(o.heading)}</h1>
${o.quote ? `<blockquote style="margin:0 0 20px;padding:12px 16px;background:#faf5e6;border-left:4px solid #c9a24a;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(o.quote)}</blockquote>` : ""}
<a href="${esc(o.href)}" style="display:inline-block;background:#0d1d44;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold">${esc(o.buttonLabel)}</a>
</td></tr>
<tr><td style="padding:16px 24px;font-size:12px;color:#57534e;border-top:1px solid #eee">You get this email because you are learning with ${esc(site.name)}. <a href="${esc(settings)}" style="color:#57534e">Turn email alerts off</a> in your profile.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${o.heading}\n\n${o.quote ? `${o.quote}\n\n` : ""}${o.buttonLabel}: ${o.href}\n\nTurn email alerts off in your profile: ${settings}\n`;
  return { html, text };
}
