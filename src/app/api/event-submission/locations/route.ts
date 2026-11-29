import { getPortal } from "@/lib/getPortal";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return Response.json({ items: [] });
  }

  if (q.length > 80) {
    return Response.json({ error: "Suchbegriff zu lang." }, { status: 400 });
  }

  const portal = await getPortal();
  const backend = process.env.NEWSIFY_EVENTS_API_URL?.trim().replace(
    /\/+$/,
    ""
  );

  if (!backend) {
    return Response.json(
      { error: "Ortssuche nicht verfügbar." },
      { status: 503 }
    );
  }

  try {
    const url = new URL(
      `${backend}/wp-json/newsify/v1/event-portal/locations/search`
    );
    url.searchParams.set("q", q);

    if (portal.region) {
      url.searchParams.set("region", portal.region);
    }

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) throw new Error("Ortssuche fehlgeschlagen");

    return Response.json(await response.json(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "Ortssuche nicht verfügbar." },
      { status: 502 }
    );
  }
}
