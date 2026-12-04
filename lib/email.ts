// Envío de correo con Resend (mismo proveedor y dominio verificado que ZER Day: send.zergrupo.com).
// Variables: RESEND_API_KEY (obligatoria), EMAIL_FROM (opcional), CONTACT_TO_EMAILS.

const DEFAULT_FROM = "Grupo ZER <noreply@send.zergrupo.com>";

type Mail = { to: string[]; subject: string; text: string; html: string; replyTo?: string };

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function list(v: string | undefined, fallback = ""): string[] {
  return (v || fallback).split(",").map((e) => e.trim()).filter(Boolean);
}

async function send(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY no está configurada");
  if (!mail.to.length) throw new Error("Sin destinatarios");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || DEFAULT_FROM,
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend ${res.status}: ${body.slice(0, 300)}`);
  }
}

interface ContactEmail {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
}

export async function sendContactEmail(data: ContactEmail) {
  await send({
    to: list(process.env.CONTACT_TO_EMAILS),
    replyTo: data.email,
    subject: `[Grupo ZER Web] ${data.subject} — ${data.name}`,
    text: `Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company ?? "N/A"}\nSubject: ${data.subject}\n\n${data.message}`,
    html: `
      <h2>New contact from zergrupo.com</h2>
      <p><strong>Name:</strong> ${esc(data.name)}</p>
      <p><strong>Email:</strong> ${esc(data.email)}</p>
      <p><strong>Company:</strong> ${esc(data.company ?? "N/A")}</p>
      <p><strong>Subject:</strong> ${esc(data.subject)}</p>
      <hr/>
      <p>${esc(data.message).replace(/\n/g, "<br/>")}</p>
    `,
  });
}
