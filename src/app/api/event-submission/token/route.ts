import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { checkSubmissionRate, registerSubmissionToken } from "@/lib/eventSubmissionProtection";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestOrigin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!requestOrigin || (fetchSite !== null && fetchSite !== "same-origin")) {
    return NextResponse.json(
      { error: "Diese Anfrage ist nicht erlaubt." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const token = randomBytes(32).toString("base64url");
  try {
    const retryAfter = await checkSubmissionRate(request, "token");

    if (retryAfter > 0) {
      return NextResponse.json(
        { error: "Zu viele Anfragen. Bitte versuche es später erneut." },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(retryAfter),
          },
        }
      );
    }

    await registerSubmissionToken(token);
  } catch {
    return NextResponse.json(
      { error: "Das Formular ist derzeit nicht verfügbar." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  const response = NextResponse.json(
    { token },
    { headers: { "Cache-Control": "no-store" } }
  );

  response.cookies.set("newsify_event_submission_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/event-submission",
    maxAge: 600,
  });

  return response;
}
