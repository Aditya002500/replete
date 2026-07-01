export type SearchResult = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const USER_AGENT = "ReplitMapsClone/1.0";

function splitDisplayName(displayName: string): { name: string; address: string } {
  const parts = displayName.split(",").map((p) => p.trim());
  const name = parts[0] ?? displayName;
  const address = parts.slice(1).join(", ") || displayName;
  return { name, address };
}

export async function searchPlaces(
  query: string,
  near?: { latitude: number; longitude: number },
): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    format: "json",
    q: trimmed,
    limit: "8",
    addressdetails: "0",
  });

  if (near) {
    const delta = 0.6;
    const viewbox = [
      near.longitude - delta,
      near.latitude + delta,
      near.longitude + delta,
      near.latitude - delta,
    ].join(",");
    params.set("viewbox", viewbox);
    params.set("bounded", "0");
  }

  const response = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Search failed with status ${response.status}`);
  }

  const raw = (await response.json()) as Array<{
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  }>;

  return raw.map((item) => {
    const { name, address } = splitDisplayName(item.display_name);
    return {
      id: String(item.place_id),
      name,
      address,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
  });
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<SearchResult> {
  const params = new URLSearchParams({
    format: "json",
    lat: String(latitude),
    lon: String(longitude),
  });

  const response = await fetch(`${NOMINATIM_BASE}/reverse?${params.toString()}`, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Reverse geocode failed with status ${response.status}`);
  }

  const raw = (await response.json()) as {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  };

  const { name, address } = splitDisplayName(raw.display_name ?? "Dropped pin");

  return {
    id: String(raw.place_id ?? `${latitude},${longitude}`),
    name: name || "Dropped pin",
    address,
    latitude,
    longitude,
  };
}

export function distanceInMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));

  return R * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}
