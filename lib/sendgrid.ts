import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.TWILIO_SENDGRID_API_KEY!);

interface ContactEmail {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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
  const toEmails = (process.env.FORMS_TO_EMAILS ?? process.env.CONTACT_TO_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  const csvCell = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = data.respuestas.map((r, i) => [String(i + 1), r.id, r.pregunta, r.respuesta.join("; ")]);
  const csv = "﻿" + [["#", "id", "pregunta", "respuesta"], ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  const who = `${data.nombre}${data.cargo ? ` (${data.cargo})` : ""}`;
  const text = [
    `Formulario: ${data.form}`,
    `Responde: ${who}`,
    `Correo: ${data.email || "—"}`,
    "",
    ...data.respuestas.map((r, i) => `${i + 1}. ${r.pregunta}\n   ${r.respuesta.join("; ") || "—"}`),
    "",
    `Comentarios: ${data.comentario || "—"}`,
  ].join("\n");
  const html = `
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
  `;
  const slug = data.nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  await sgMail.send({
    to: toEmails,
    from: process.env.CONTACT_FROM_EMAIL!,
    ...(data.email ? { replyTo: data.email } : {}),
    subject: `[Formulario] ${data.form} — ${who}`,
    text,
    html,
    attachments: [
      {
        content: Buffer.from(csv, "utf8").toString("base64"),
        filename: `${data.form.toLowerCase().replace(/\s+/g, "-")}-${slug || "respuesta"}.csv`,
        type: "text/csv",
        disposition: "attachment",
      },
    ],
  });
}

export async function sendContactEmail(data: ContactEmail) {
  const toEmails = (process.env.CONTACT_TO_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim());

  await sgMail.send({
    to: toEmails,
    from: process.env.CONTACT_FROM_EMAIL!,
    replyTo: data.email,
    subject: `[Grupo ZER Web] ${esc(data.subject)} — ${esc(data.name)}`,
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
