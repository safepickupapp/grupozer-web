import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendContactEmail } from "@/lib/email";
import { spamReason, verifyTurnstile } from "@/lib/antispam";

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  company: z.string().max(100).optional(),
  subject: z.string().min(1).max(200),
  message: z.string().min(10).max(5000),
  consent: z.literal(true),
  _honey: z.string().max(0).optional(),
});

// Spam protection, in order: honeypot, timing + single-word filters
// (lib/antispam.ts), then Cloudflare Turnstile. Bots caught by the first two
// get a fake success so they cannot tune against the filters.
// In-memory rate limiting does not work on Vercel serverless.

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body._honey) {
      console.warn("Contact form: dropped (honeypot)");
      return NextResponse.json({ success: true });
    }

    const data = schema.parse(body);

    const reason = spamReason({
      message: data.message,
      elapsedMs: body._elapsed,
    });
    if (reason) {
      console.warn(`Contact form: dropped (${reason})`);
      return NextResponse.json({ success: true });
    }

    // Skipped until the keys are configured, so the form keeps working.
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (secret) {
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
      const verdict = await verifyTurnstile(body._turnstile, secret, ip);
      if (verdict === "rejected") {
        console.warn("Contact form: rejected (turnstile)");
        return NextResponse.json(
          { error: "Verification failed" },
          { status: 403 }
        );
      }
      if (verdict === "unavailable") {
        // Do not lose a real lead because Cloudflare is unreachable.
        console.error("Contact form: Turnstile unavailable, letting through");
      }
    }

    await sendContactEmail(data);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: err.issues },
        { status: 422 }
      );
    }
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
