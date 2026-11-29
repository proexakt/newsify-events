import "server-only";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import { PORTALS } from "@/config/portals";
import { getRequestHost } from "@/lib/getPortal";
import { normalizeHost } from "@/config/portals";

const COOKIE_NAME = "newsify_event_submission_token";
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export async function verifyEventSubmission(
  request: Request
): Promise<boolean> {
  const requestHost = await getRequestHost();
  if (!requestHost) return false;

  const host = normalizeHost(requestHost);
  const portal = Object.values(PORTALS).find((entry) => entry.host === host);
  const requestUrl = new URL(request.url);

  let expectedOrigin = portal ? new URL(portal.url).origin : null;

  if (process.env.NODE_ENV === "development" && host === "localhost") {
    expectedOrigin = "http://localhost:3000";
  }

  console.info("Eventeinreichung: Origin-Prüfung", {
    mode: process.env.NODE_ENV,
    host,
    expectedOrigin,
    receivedOrigin: request.headers.get("origin"),
  });

  if (!expectedOrigin || request.headers.get("origin") !== expectedOrigin) {
    return false;
  }

  const token = request.headers.get("x-event-submission-token");
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;

  if (
    !token ||
    !cookie ||
    !TOKEN_PATTERN.test(token) ||
    !TOKEN_PATTERN.test(cookie)
  ) {
    return false;
  }

  return timingSafeEqual(Buffer.from(token), Buffer.from(cookie));
}
