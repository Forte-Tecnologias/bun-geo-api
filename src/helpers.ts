import type { CityResponse } from "maxmind";

const LOCAL_IPS = new Set(["::1", "127.0.0.1", "::ffff:127.0.0.1"]);
const JSON_HEADERS = { "Content-Type": "application/json" };

// MaxMind reuses read-only records across IPs. Let its LRU control their lifetime.
const nativeBodies = new WeakMap<CityResponse, string>();

export function isLocalIp(ip: string): boolean {
  return LOCAL_IPS.has(ip);
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

export function nativeJsonResponse(lookup: CityResponse): Response {
  let body = nativeBodies.get(lookup);
  if (body === undefined) {
    body = JSON.stringify(lookup);
    nativeBodies.set(lookup, body);
  }
  return new Response(body, { headers: JSON_HEADERS });
}

export function errorResponse(message: string, status: number): Response {
  return jsonResponse({ error: message }, status);
}
