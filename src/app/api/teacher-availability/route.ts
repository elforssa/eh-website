import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/job-applications/supabase";
import { RATE_LIMIT_MESSAGE } from "@/lib/teacher-availability/constants";
import { validateTeacherAvailability } from "@/lib/teacher-availability/validation";
import { consumeSurveyRateLimit, verifySurveyToken } from "@/lib/parent-survey/security";

// Teacher availability & preference form (Term 2, Jan–Mar 2027). Deliberately no Meta Lead / CAPI event.
// Token signing and the 30/hour per-IP rate limit are shared with the parent and adult surveys.

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json().catch(() => null);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const body = raw as Record<string, unknown>;

    // Honeypot: bots get a success response and nothing is stored.
    if (typeof body.website === "string" && body.website.trim()) {
      return NextResponse.json({ success: true });
    }

    const token = typeof body.formToken === "string" ? body.formToken.slice(0, 300) : "";
    if (verifySurveyToken(token) !== "ok") {
      // The client fetches a fresh token and resubmits once on this code.
      return NextResponse.json({ error: "Your session has expired. Please try again.", code: "TOKEN" }, { status: 400 });
    }

    if (!await consumeSurveyRateLimit(req)) {
      return NextResponse.json({ error: RATE_LIMIT_MESSAGE, code: "RATE_LIMIT" }, { status: 429 });
    }

    const validation = validateTeacherAvailability(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error, field: validation.field }, { status: 400 });
    }

    const supabase = createServiceSupabaseClient();
    const { error } = await supabase.from("teacher_availability_responses").insert(validation.row);
    if (error) {
      console.error("Teacher availability insert error:", error);
      return NextResponse.json({ error: "We couldn’t save your answers. Please try again." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Teacher availability error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
