"use client";

export type GeoPoint = { lat: number; lng: number };

export function safeGeoLabel(loc?: GeoPoint) {
  if (!loc) return "Unavailable";
  return `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`;
}

export async function bestEffortGeo(timeoutMs = 5000): Promise<GeoPoint | undefined> {
  if (typeof window === "undefined") return undefined;
  if (!navigator.geolocation) return undefined;

  return new Promise((resolve) => {
    const t = window.setTimeout(() => resolve(undefined), timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(t);
        resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        window.clearTimeout(t);
        resolve(undefined);
      },
      { enableHighAccuracy: false, timeout: timeoutMs }
    );
  });
}
