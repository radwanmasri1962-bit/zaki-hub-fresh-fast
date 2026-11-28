const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

export type VerifyResult =
  | { ok: true; formattedAddress: string; miles: number }
  | { ok: false; reason: "not-found" | "imprecise" | "no-route" | "unavailable"; message: string };

function headers() {
  const lovable = process.env["LOVABLE_API_KEY"];
  const maps = process.env["GOOGLE_MAPS_API_KEY"];
  if (!lovable || !maps) throw new Error("Missing Google Maps connector credentials");
  return { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": maps };
}

async function failBody(res: Response, what: string) {
  const body = await res.text();
  console.error(`${what} failed [${res.status}]: ${body}`);
}

/** Geocode the customer address, require a precise street-level match, then get one-way driving distance. */
export async function verifyAndMeasure(address: string, dispatch: string): Promise<VerifyResult> {
  const h = headers();
  const geo = await fetch(`${GATEWAY_URL}/maps/api/geocode/json?address=${encodeURIComponent(address)}&components=country:US`, { headers: h });
  if (!geo.ok) { await failBody(geo, "Geocoding"); return { ok: false, reason: "unavailable", message: "Address verification is temporarily unavailable." }; }
  const g = (await geo.json()) as { status: string; results?: { place_id: string; formatted_address: string; types: string[]; partial_match?: boolean; geometry: { location_type: string } }[] };
  const top = g.results?.[0];
  if (g.status === "ZERO_RESULTS" || !top) return { ok: false, reason: "not-found", message: "We couldn't find that address. Please check the street, city and ZIP code." };
  if (g.status !== "OK") { console.error("Geocoding status", g.status); return { ok: false, reason: "unavailable", message: "Address verification is temporarily unavailable." }; }
  const precise = top.types.some((t) => ["street_address", "premise", "subpremise", "establishment", "point_of_interest"].includes(t)) && !top.partial_match;
  if (!precise) return { ok: false, reason: "imprecise", message: "Please enter a complete street address, including the house or building number." };

  const route = await fetch(`${GATEWAY_URL}/routes/directions/v2:computeRoutes`, {
    method: "POST",
    headers: { ...h, "Content-Type": "application/json", "X-Goog-FieldMask": "routes.distanceMeters" },
    body: JSON.stringify({ origin: { address: dispatch }, destination: { placeId: top.place_id }, travelMode: "DRIVE" }),
  });
  if (!route.ok) { await failBody(route, "Routes"); return { ok: false, reason: "unavailable", message: "Driving distance is temporarily unavailable." }; }
  const r = (await route.json()) as { routes?: { distanceMeters?: number }[] };
  const meters = r.routes?.[0]?.distanceMeters;
  if (!r.routes?.length || meters == null) return { ok: false, reason: "no-route", message: "We couldn't find a driving route to this address." };
  return { ok: true, formattedAddress: top.formatted_address, miles: Math.round((meters / 1609.344) * 10) / 10 };
}
