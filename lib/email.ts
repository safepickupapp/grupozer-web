// Envío de correo con Resend (mismo proveedor y dominio verificado que ZER Day: send.zergrupo.com).
// Variables: RESEND_API_KEY (obligatoria), EMAIL_FROM (opcional), CONTACT_TO_EMAILS, FORMS_TO_EMAILS.

const DEFAULT_FROM = "Grupo ZER <noreply@send.zergrupo.com>";

type Attachment = { filename: string; content: string /* base64 */ };
type Mail = { to: string[]; subject: string; text: string; html: string; replyTo?: string; attachments?: Attachment[] };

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
      ...(mail.attachments ? { attachments: mail.attachments } : {}),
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

export interface FormSubmission {
  form: string;
  nombre: string;
  cargo?: string;
  email?: string;
  comentario?: string;
  respuestas: { id: string; pregunta: string; respuesta: string[] }[];
}

// Respuestas de formularios de clientes (/f/*): legible en el correo + CSV adjunto.
export async function sendFormEmail(data: FormSubmission) {
  const csvCell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = data.respuestas.map((r, i) => [String(i + 1), r.id, r.pregunta, r.respuesta.join("; ")]);
  const csv = "﻿" + [["#", "id", "pregunta", "respuesta"], ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  const who = `${data.nombre}${data.cargo ? ` (${data.cargo})` : ""}`;
  const slug = data.nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  await send({
    to: list(process.env.FORMS_TO_EMAILS, "support@zergrupo.com"),
    replyTo: data.email || undefined,
    subject: `[Formulario] ${data.form} — ${who}`,
    text: [
      `Formulario: ${data.form}`,
      `Responde: ${who}`,
      `Correo: ${data.email || "—"}`,
      "",
      ...data.respuestas.map((r, i) => `${i + 1}. ${r.pregunta}\n   ${r.respuesta.join("; ") || "—"}`),
      "",
      `Comentarios: ${data.comentario || "—"}`,
    ].join("\n"),
    html: `
      <h2>${esc(data.form)}</h2>
      <p><strong>Responde:</strong> ${esc(who)}<br/><strong>Correo:</strong> ${esc(data.email || "—")}</p>
      <table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
        ${data.respuestas
          .map(
            (r, i) =>
              `<tr style="border-top:1px solid #ddd"><td valign="top">${i + 1}</td><td valign="top"><strong>${esc(r.pregunta)}</strong><br/>${esc(r.respuesta.join("; ") || "—")}</td></tr>`
          )
          .join("")}
      </table>
      <p><strong>Comentarios:</strong> ${esc(data.comentario || "—").replace(/\n/g, "<br/>")}</p>
    `,
    attachments: [
      {
        filename: `${data.form.toLowerCase().replace(/\s+/g, "-")}-${slug || "respuesta"}.csv`,
        content: Buffer.from(csv, "utf8").toString("base64"),
      },
    ],
  });
}
