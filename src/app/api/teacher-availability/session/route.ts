import { NextResponse } from "next/server";
import { issueSurveyToken } from "@/lib/parent-survey/security";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    return NextResponse.json({ token: issueSurveyToken() }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Teacher availability session error:", error);
    return NextResponse.json({ error: "The form is temporarily unavailable." }, { status: 500 });
  }
}
