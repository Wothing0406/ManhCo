import { VN_PROVINCES, type VnProvince } from "@/lib/vn-locations";

export interface VnProvince2Level {
  name: string;
  lat: number;
  lng: number;
  wards: string[];
}

export interface ResolvedVnAddress {
  lat: number;
  lng: number;
  displayName: string;
  province: string;
  district: string;
  ward: string;
  addressDetail: string;
}

let cachedProvincesV2: VnProvince2Level[] | null = null;
const searchCache = new Map<string, ResolvedVnAddress[]>();
const reverseCache = new Map<string, ResolvedVnAddress>();

function stripAdminPrefix(name: string): string {
  return name
    .toLowerCase()
    .replace(
      /^(tỉnh|thành phố|tp\.?|quận|huyện|thị xã|tx\.?|phường|xã|thị trấn|tt\.?)\s+/i,
      ""
    )
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function matchBestAdminOption(
  target: string,
  options: string[]
): string | null {
  if (!target.trim() || options.length === 0) return null;
  const cleanTarget = stripAdminPrefix(target);
  if (!cleanTarget) return null;

  const exact = options.find((o) => stripAdminPrefix(o) === cleanTarget);
  if (exact) return exact;

  const startsWith = options.find((o) =>
    stripAdminPrefix(o).startsWith(cleanTarget)
  );
  if (startsWith) return startsWith;

  const partial = options.find((o) => {
    const cleanOpt = stripAdminPrefix(o);
    return cleanOpt.includes(cleanTarget) || cleanTarget.includes(cleanOpt);
  });
  return partial || null;
}

function buildFallbackV2(): VnProvince2Level[] {
  return VN_PROVINCES.map((p: VnProvince) => ({
    name: p.name,
    lat: p.lat,
    lng: p.lng,
    wards: p.districts.flatMap((d) => d.wards),
  }));
}

/**
 * Loads all 34 merged Vietnam provinces & 3,323 wards from static bundled JSON
 * (`/data/vn-34-provinces-v2.json`, ~65 KB) — 0 external API calls forever.
 */
export async function loadAllVnProvincesV2(): Promise<VnProvince2Level[]> {
  if (cachedProvincesV2) return cachedProvincesV2;
  try {
    const res = await fetch("/data/vn-34-provinces-v2.json", {
      cache: "force-cache",
    });
    if (!res.ok) throw new Error("STATIC_PROVINCES_LOAD_FAIL");
    const parsed = (await res.json()) as VnProvince2Level[];
    if (Array.isArray(parsed) && parsed.length >= 30) {
      cachedProvincesV2 = parsed;
      return parsed;
    }
  } catch {
    // Fallback to minimal local constant when running outside browser
  }
  return buildFallbackV2();
}

interface ArcGisCandidate {
  address: string;
  location: { x: number; y: number };
  attributes?: {
    Match_addr?: string;
    AddNum?: string;
    StName?: string;
    Address?: string;
    Nbrhd?: string;
    District?: string;
    City?: string;
    Subregion?: string;
    Region?: string;
  };
}

interface NominatimAddress {
  house_number?: string;
  road?: string;
  neighbourhood?: string;
  quarter?: string;
  suburb?: string;
  village?: string;
  hamlet?: string;
  town?: string;
  city_district?: string;
  county?: string;
  district?: string;
  city?: string;
  state?: string;
  province?: string;
}

interface NominatimItem {
  lat: string;
  lon: string;
  display_name: string;
  address?: NominatimAddress;
}

function extractLeadingHouseNumber(query: string): string {
  const m = query.trim().match(/^(\d+[a-zA-Z]?(?:\/\d+)*)\s+/);
  return m ? m[1] : "";
}

function readCachedSearch(key: string): ResolvedVnAddress[] | null {
  if (searchCache.has(key)) return searchCache.get(key) || null;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(`mc_geo_s_${key}`);
      if (raw) {
        const parsed = JSON.parse(raw) as ResolvedVnAddress[];
        searchCache.set(key, parsed);
        return parsed;
      }
    } catch {
      // ignore storage errors
    }
  }
  return null;
}

function writeCachedSearch(key: string, val: ResolvedVnAddress[]) {
  if (val.length === 0) return;
  searchCache.set(key, val);
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(`mc_geo_s_${key}`, JSON.stringify(val));
    } catch {
      // ignore quota exceeded
    }
  }
}

/**
 * Searches Vietnamese addresses with session cache so repeated lookups spend 0 requests.
 * Priority: Geoapify (if NEXT_PUBLIC_GEOAPIFY_KEY is set) -> ArcGIS World (0-key) -> OSM Nominatim.
 */
export async function searchVnAddress(
  query: string
): Promise<ResolvedVnAddress[]> {
  const q = query.trim();
  if (!q) return [];
  const cacheKey = q.toLowerCase();
  const cached = readCachedSearch(cacheKey);
  if (cached) return cached;

  const geoapifyKey = process.env.NEXT_PUBLIC_GEOAPIFY_KEY?.trim();
  if (geoapifyKey) {
    try {
      const url =
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(q)}` +
        `&filter=countrycode:vn&lang=vi&limit=5&format=json&apiKey=${encodeURIComponent(geoapifyKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const json = (await res.json()) as {
          results?: Array<{
            lat: number;
            lon: number;
            formatted?: string;
            address_line1?: string;
            state?: string;
            city?: string;
            county?: string;
            suburb?: string;
            quarter?: string;
          }>;
        };
        const items = (json.results || []).map((r) => ({
          lat: Number(r.lat.toFixed(5)),
          lng: Number(r.lon.toFixed(5)),
          displayName: r.formatted || r.address_line1 || q,
          province: (r.state || r.city || "").trim(),
          district: (r.county || r.city || "Chính quyền 2 cấp").trim(),
          ward: (r.quarter || r.suburb || "").trim(),
          addressDetail: (r.address_line1 || "").trim(),
        }));
        if (items.length > 0) {
          writeCachedSearch(cacheKey, items);
          return items;
        }
      }
    } catch {
      // Fallback below
    }
  }

  try {
    const arcUrl =
      "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates" +
      `?SingleLine=${encodeURIComponent(q)}&countryCode=VNM&langCode=vi` +
      "&outFields=Match_addr,AddNum,StName,Address,Nbrhd,District,City,Subregion,Region&maxLocations=5&f=json";
    const res = await fetch(arcUrl, { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const json = (await res.json()) as { candidates?: ArcGisCandidate[] };
      const list = json.candidates || [];
      if (list.length > 0) {
        const userHouseNum = extractLeadingHouseNumber(q);
        const mapped = list.map((c) => {
          const a = c.attributes || {};
          const rawStreet =
            a.Address ||
            [a.AddNum || userHouseNum, a.StName].filter(Boolean).join(" ").trim() ||
            c.address.split(",")[0]?.trim() ||
            "";
          const streetWithNum =
            userHouseNum && !rawStreet.startsWith(userHouseNum)
              ? `${userHouseNum} ${rawStreet.replace(/^Đường\s+/i, "")}`.trim()
              : rawStreet;
          return {
            lat: Number(c.location.y.toFixed(5)),
            lng: Number(c.location.x.toFixed(5)),
            displayName: a.Match_addr || c.address,
            province: (a.Region || a.City || "").trim(),
            district: (a.City || a.Subregion || "Chính quyền 2 cấp").trim(),
            ward: (a.Nbrhd || a.District || a.City || "").trim(),
            addressDetail: streetWithNum,
          };
        });
        writeCachedSearch(cacheKey, mapped);
        return mapped;
      }
    }
  } catch {
    // Fallback to Nominatim below
  }

  try {
    const osmUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&accept-language=vi&limit=5&countrycodes=vn&q=${encodeURIComponent(q)}`;
    const res = await fetch(osmUrl, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const data = (await res.json()) as NominatimItem[];
    const mapped = Array.isArray(data)
      ? data.map((item) => {
          const a = item.address || {};
          const street = [a.house_number, a.road].filter(Boolean).join(" ").trim();
          return {
            lat: Number(Number(item.lat).toFixed(5)),
            lng: Number(Number(item.lon).toFixed(5)),
            displayName: item.display_name,
            province: (a.state || a.province || a.city || "").trim(),
            district: (a.city_district || a.county || a.district || a.city || "").trim(),
            ward: (
              a.quarter ||
              a.suburb ||
              a.village ||
              a.hamlet ||
              a.neighbourhood ||
              a.town ||
              ""
            ).trim(),
            addressDetail: street || item.display_name.split(",")[0]?.trim() || "",
          };
        })
      : [];
    writeCachedSearch(cacheKey, mapped);
    return mapped;
  } catch {
    return [];
  }
}

export async function reverseVnAddress(
  lat: number,
  lng: number
): Promise<ResolvedVnAddress | null> {
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (reverseCache.has(key)) return reverseCache.get(key) || null;

  try {
    const arcUrl =
      "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode" +
      `?location=${lng},${lat}&langCode=vi&f=json`;
    const res = await fetch(arcUrl, { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const json = (await res.json()) as {
        address?: {
          Match_addr?: string;
          Address?: string;
          Neighborhood?: string;
          District?: string;
          City?: string;
          Subregion?: string;
          Region?: string;
        };
        location?: { x: number; y: number };
      };
      if (json.address) {
        const a = json.address;
        const resolved: ResolvedVnAddress = {
          lat: Number((json.location?.y ?? lat).toFixed(5)),
          lng: Number((json.location?.x ?? lng).toFixed(5)),
          displayName: a.Match_addr || a.Address || `${lat}, ${lng}`,
          province: (a.Region || a.City || "").trim(),
          district: (a.City || a.Subregion || "Chính quyền 2 cấp").trim(),
          ward: (a.Neighborhood || a.District || a.City || "").trim(),
          addressDetail: (a.Address || "").trim(),
        };
        reverseCache.set(key, resolved);
        return resolved;
      }
    }
  } catch {
    // Fallback to Nominatim below
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=vi&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const item = (await res.json()) as NominatimItem;
    if (!item || !item.lat) return null;
    const a = item.address || {};
    const resolved: ResolvedVnAddress = {
      lat: Number(Number(item.lat).toFixed(5)),
      lng: Number(Number(item.lon).toFixed(5)),
      displayName: item.display_name,
      province: (a.state || a.province || a.city || "").trim(),
      district: (a.city_district || a.county || a.district || a.city || "").trim(),
      ward: (
        a.quarter ||
        a.suburb ||
        a.village ||
        a.hamlet ||
        a.neighbourhood ||
        a.town ||
        ""
      ).trim(),
      addressDetail:
        [a.house_number, a.road].filter(Boolean).join(" ").trim() ||
        item.display_name.split(",")[0]?.trim() ||
        "",
    };
    reverseCache.set(key, resolved);
    return resolved;
  } catch {
    return null;
  }
}
