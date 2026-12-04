import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendFormEmail } from "@/lib/sendgrid";
import { ALL } from "@/app/f/greenbox/questions";

const schema = z.object({
  nombre: z.string().trim().min(2).max(120),
  cargo: z.string().trim().max(120).optional().default(""),
  email: z.union([z.literal(""), z.string().trim().email().max(200)]).optional().default(""),
  comentario: z.string().max(5000).optional().default(""),
  respuestas: z
    .array(z.object({ id: z.string().max(40), pregunta: z.string().max(400), respuesta: z.array(z.string().max(400)).max(20) }))
    .max(ALL.length),
  _honey: z.string().max(0).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?._honey) return NextResponse.json({ success: true });

    const data = schema.parse(body);
    // Solo preguntas conocidas, con el texto del servidor (no el que mande el cliente).
    const byId = new Map(data.respuestas.map((r) => [r.id, r.respuesta]));
    const respuestas = ALL.map((q) => ({ id: q.id, pregunta: q.t, respuesta: byId.get(q.id) ?? [] }));

    await sendFormEmail({ form: "Levantamiento Green Box", ...data, respuestas });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: err.issues }, { status: 422 });
    }
    console.error("Greenbox form error:", err);
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
}
