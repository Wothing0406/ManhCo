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

interface RawV2Ward {
  name: string;
}
interface RawV2Province {
  name: string;
  wards: RawV2Ward[];
}

let cachedProvincesV2: VnProvince2Level[] | null = null;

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

  // Prefer options that match full prefix words (e.g. "Phường Hội An" over "Phường Hội An Tây")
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
 * Load all 34 merged Vietnam provinces & full wards (07/2025 2-level structure)
 * from provinces.open-api.vn/api/v2/, cached in sessionStorage with local fallback.
 */
export async function loadAllVnProvincesV2(): Promise<VnProvince2Level[]> {
  if (cachedProvincesV2) return cachedProvincesV2;
  if (typeof window !== "undefined") {
    try {
      const saved = window.sessionStorage.getItem("manhco_vn_34_v2");
      if (saved) {
        const parsed = JSON.parse(saved) as VnProvince2Level[];
        if (Array.isArray(parsed) && parsed.length === 34) {
          cachedProvincesV2 = parsed;
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  try {
    const res = await fetch("https://provinces.open-api.vn/api/v2/?depth=2", {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error("PROVINCES_V2_FAIL");
    const raw = (await res.json()) as RawV2Province[];
    if (!Array.isArray(raw) || raw.length < 25) throw new Error("PROVINCES_V2_EMPTY");

    const coordMap = new Map(
      VN_PROVINCES.map((p) => [
        stripAdminPrefix(p.name),
        { lat: p.lat, lng: p.lng },
      ])
    );

    const normalized: VnProvince2Level[] = raw.map((p) => {
      const cleanName = p.name.replace(/^(Tỉnh|Thành phố)\s+/i, "").trim();
      const coords = coordMap.get(stripAdminPrefix(cleanName)) || {
        lat: 16.0471,
        lng: 108.2068,
      };
      const wards = (p.wards || []).map((w) => w.name);

      // Keep Thái Nguyên traditional craft hamlets pinned at top of ward list
      if (stripAdminPrefix(cleanName) === "thai nguyen") {
        const heritageTop = [
          "Xã Định Hóa (Làng Bầng - Đồng Thịnh cũ)",
          "Xã Phú Đình (ATK Định Hóa)",
        ];
        for (const h of heritageTop.reverse()) {
          if (!wards.includes(h)) wards.unshift(h);
        }
      }

      return {
        name: cleanName,
        lat: coords.lat,
        lng: coords.lng,
        wards: wards.length > 0 ? wards : ["Trung tâm"],
      };
    });

    cachedProvincesV2 = normalized;
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(
          "manhco_vn_34_v2",
          JSON.stringify(normalized)
        );
      } catch {
        // ignore quota errors
      }
    }
    return normalized;
  } catch {
    return buildFallbackV2();
  }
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

/**
 * Primary free geocoder: ArcGIS World Geocoder (accurate Vietnamese street names & merged cities).
 * Falls back to OpenStreetMap Nominatim when ArcGIS yields no match.
 */
export async function searchVnAddress(
  query: string
): Promise<ResolvedVnAddress[]> {
  const q = query.trim();
  if (!q) return [];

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
        return list.map((c) => {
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
          const province = (a.Region || a.City || "").trim();
          const ward = (a.Nbrhd || a.District || a.City || "").trim();
          const district = (a.City || a.Subregion || "Chính quyền 2 cấp").trim();
          return {
            lat: Number(c.location.y.toFixed(5)),
            lng: Number(c.location.x.toFixed(5)),
            displayName: a.Match_addr || c.address,
            province,
            district,
            ward,
            addressDetail: streetWithNum,
          };
        });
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
    return Array.isArray(data)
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
  } catch {
    return [];
  }
}

export async function reverseVnAddress(
  lat: number,
  lng: number
): Promise<ResolvedVnAddress | null> {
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
        return {
          lat: Number((json.location?.y ?? lat).toFixed(5)),
          lng: Number((json.location?.x ?? lng).toFixed(5)),
          displayName: a.Match_addr || a.Address || `${lat}, ${lng}`,
          province: (a.Region || a.City || "").trim(),
          district: (a.City || a.Subregion || "Chính quyền 2 cấp").trim(),
          ward: (a.Neighborhood || a.District || a.City || "").trim(),
          addressDetail: (a.Address || "").trim(),
        };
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
      addressDetail:
        [a.house_number, a.road].filter(Boolean).join(" ").trim() ||
        item.display_name.split(",")[0]?.trim() ||
        "",
    };
  } catch {
    return null;
  }
}
