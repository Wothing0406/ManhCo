import { prisma } from "@/server/lib/prisma";
import { ORIGIN_HUB_DEFAULT, haversineKm } from "@/lib/vn-locations";

export interface ShippingEstimateResult {
  distanceKm: number;
  distanceSource: "OSRM" | "HAVERSINE_FALLBACK";
  shippingTier: "STANDARD_PARCEL" | "BULKY_LONG";
  shippingNote: string;
  originName: string;
}

const routeCache = new Map<
  string,
  { distanceKm: number; distanceSource: "OSRM" | "HAVERSINE_FALLBACK"; expiresAt: number }
>();

export class ShippingService {
  static async estimate(params: {
    widthCm: number;
    heightCm: number;
    lat: number;
    lng: number;
  }): Promise<ShippingEstimateResult> {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: "origin_hub" },
    });
    const hub = (setting?.valueJson as {
      name?: string;
      lat?: number;
      lng?: number;
    } | null) ?? ORIGIN_HUB_DEFAULT;

    const originLat = hub.lat ?? ORIGIN_HUB_DEFAULT.lat;
    const originLng = hub.lng ?? ORIGIN_HUB_DEFAULT.lng;
    const originName = hub.name ?? ORIGIN_HUB_DEFAULT.name;

    const cacheKey = `${originLat.toFixed(3)},${originLng.toFixed(3)}->${params.lat.toFixed(3)},${params.lng.toFixed(3)}`;
    const cachedRoute = routeCache.get(cacheKey);

    // Road winding factor (1.30x) for Haversine fallback across Vietnam mountain/inter-province routes
    let distanceKm =
      Math.round(haversineKm(originLat, originLng, params.lat, params.lng) * 1.3 * 10) / 10;
    let distanceSource: "OSRM" | "HAVERSINE_FALLBACK" = "HAVERSINE_FALLBACK";

    if (cachedRoute && cachedRoute.expiresAt > Date.now()) {
      distanceKm = cachedRoute.distanceKm;
      distanceSource = cachedRoute.distanceSource;
    } else {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2200);
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${params.lng},${params.lat}?overview=false`;
        const resp = await fetch(osrmUrl, { signal: controller.signal });
        clearTimeout(timer);
        if (resp.ok) {
          const json = (await resp.json()) as {
            routes?: { distance: number }[];
          };
          const meters = json.routes?.[0]?.distance;
          if (typeof meters === "number" && meters > 0) {
            distanceKm = Math.round((meters / 1000) * 10) / 10;
            distanceSource = "OSRM";
          }
        }
      } catch {
        // Offline / Docker fallback uses Haversine automatically
      }
      if (routeCache.size >= 500) {
        const firstKey = routeCache.keys().next().value;
        if (firstKey) routeCache.delete(firstKey);
      }
      routeCache.set(cacheKey, {
        distanceKm,
        distanceSource,
        expiresAt: Date.now() + 24 * 3600 * 1000,
      });
    }

    const longestSide = Math.max(params.widthCm, params.heightCm);
    const shippingTier =
      longestSide >= 100 ? "BULKY_LONG" : "STANDARD_PARCEL";
    const shippingNote =
      shippingTier === "BULKY_LONG"
        ? `Khổ dài ${longestSide}cm (cần ống bảo vệ cồng kềnh). Phí ĐVVC xác nhận sau khi chốt đơn với xưởng.`
        : `Đóng gói cuộn ống giấy chuẩn. Phí ĐVVC xác nhận sau khi chốt đơn với xưởng.`;

    return {
      distanceKm,
      distanceSource,
      shippingTier,
      shippingNote,
      originName,
    };
  }
}
