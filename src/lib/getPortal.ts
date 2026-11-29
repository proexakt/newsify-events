import "server-only";

import { headers } from "next/headers";

import { resolvePortal, type PortalConfig } from "@/config/portals";

export async function getRequestHost(): Promise<string | null> {
  const requestHeaders = await headers();

  return requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
}

export async function getPortal(): Promise<PortalConfig> {
  return resolvePortal(await getRequestHost());
}
