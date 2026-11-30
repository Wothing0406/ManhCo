"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, Globe, Map as MapIcon, Search } from "lucide-react";
import {
  reverseVnAddress,
  searchVnAddress,
  type ResolvedVnAddress,
} from "@/lib/geo-address";
import "leaflet/dist/leaflet.css";

export interface MapSpotMarker {
  id: string;
  label: string;
  subtitle: string;
  lat: number;
  lng: number;
  isConnected?: boolean;
}

const DEFAULT_LAT = 21.9082;
const DEFAULT_LNG = 105.6432;

export function WorkshopLocationMap({
  spots,
  selectedId,
  onSelectSpot,
  onPickLocation,
  onAddressResolved,
  pickedCoords,
}: {
  spots: MapSpotMarker[];
  selectedId: string;
  onSelectSpot?: (id: string) => void;
  onPickLocation?: (lat: number, lng: number) => void;
  onAddressResolved?: (addr: ResolvedVnAddress) => void;
  pickedCoords?: { lat: number; lng: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const osmLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const satLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const layerGroupRef = useRef<import("leaflet").LayerGroup | null>(null);
  const pickedMarkerRef = useRef<import("leaflet").CircleMarker | null>(null);
  const onPickRef = useRef(onPickLocation);
  const onResolveRef = useRef(onAddressResolved);
  onPickRef.current = onPickLocation;
  onResolveRef.current = onAddressResolved;

  const [mapMode, setMapMode] = useState<"street" | "satellite">("street");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchResults, setSearchResults] = useState<ResolvedVnAddress[]>([]);
  const [searchMsg, setSearchMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!active || !containerRef.current) return;

      const selected = spots.find((s) => s.id === selectedId) || spots[0];
      const map = L.map(containerRef.current, {
        center: [
          pickedCoords?.lat ?? selected?.lat ?? DEFAULT_LAT,
          pickedCoords?.lng ?? selected?.lng ?? DEFAULT_LNG,
        ],
        zoom: 14,
      });

      const osmLayer = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution: "© OpenStreetMap © CARTO",
          maxZoom: 19,
        }
      );
      const satLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "© Esri World Imagery",
          maxZoom: 19,
        }
      );

      osmLayer.addTo(map);
      osmLayerRef.current = osmLayer;
      satLayerRef.current = satLayer;

      // Render static GeoJSON boundary of Thái Nguyên & Định Hóa palm craft area (0 external API calls)
      fetch("/data/thai-nguyen-boundary.geojson", { cache: "force-cache" })
        .then((r) => (r.ok ? r.json() : null))
        .then((geojson) => {
          if (!active || !geojson || !mapRef.current) return;
          L.geoJSON(geojson, {
            style: (feature) => {
              const isHub = feature?.properties?.role === "raw_material_hub";
              return {
                color: isHub ? "#9B3528" : "#4A5D23",
                weight: isHub ? 2 : 1.5,
                dashArray: isHub ? undefined : "5 5",
                fillColor: isHub ? "#D6C38B" : "#7C8456",
                fillOpacity: isHub ? 0.16 : 0.08,
                interactive: false,
              };
            },
          }).addTo(map);
        })
        .catch(() => {});

      const group = L.layerGroup().addTo(map);
      layerGroupRef.current = group;

      if (onPickLocation) {
        map.on("click", async (e) => {
          const nextLat = Number(e.latlng.lat.toFixed(6));
          const nextLng = Number(e.latlng.lng.toFixed(6));
          onPickRef.current?.(nextLat, nextLng);
          const resolved = await reverseVnAddress(nextLat, nextLng);
          if (resolved) {
            onResolveRef.current?.(resolved);
            setSearchMsg(`Đã chọn: ${resolved.displayName}`);
          }
        });
      }

      mapRef.current = map;
    }

    initMap();
    return () => {
      active = false;
      mapRef.current?.remove();
      mapRef.current = null;
      osmLayerRef.current = null;
      satLayerRef.current = null;
      layerGroupRef.current = null;
      pickedMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const osm = osmLayerRef.current;
    const sat = satLayerRef.current;
    if (!map || !osm || !sat) return;
    if (mapMode === "satellite") {
      if (map.hasLayer(osm)) map.removeLayer(osm);
      if (!map.hasLayer(sat)) sat.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (!map.hasLayer(osm)) osm.addTo(map);
    }
  }, [mapMode]);

  useEffect(() => {
    let cancelled = false;
    async function syncMarkers() {
      const map = mapRef.current;
      const group = layerGroupRef.current;
      if (!map || !group) return;
      const L = (await import("leaflet")).default;
      if (cancelled) return;

      group.clearLayers();
      for (const spot of spots) {
        const isSelected = spot.id === selectedId;
        const connected = Boolean(spot.isConnected);
        const marker = L.circleMarker([spot.lat, spot.lng], {
          radius: isSelected ? 12 : connected ? 10 : 8,
          color: connected ? "#9B3528" : "#5C5247",
          fillColor: connected ? (isSelected ? "#9B3528" : "#D6C38B") : "#7C8456",
          fillOpacity: connected ? 0.95 : 0.72,
          weight: isSelected ? 3 : 2,
        })
          .addTo(group)
          .bindPopup(
            `<strong>${spot.label}</strong><br/><span style="font-size:11px">${spot.subtitle}</span><br/><span style="font-size:10px;font-weight:700;color:${connected ? "#9B3528" : "#5C5247"}">${connected ? "Đã kết nối · Hỗ trợ đặt" : "Làng nghề tham khảo · Chưa kết nối"}</span>`
          );

        marker.on("click", () => {
          onSelectSpot?.(spot.id);
        });

        if (isSelected) {
          marker.openPopup();
        }
      }

      if (pickedCoords) {
        if (pickedMarkerRef.current) {
          pickedMarkerRef.current.setLatLng([pickedCoords.lat, pickedCoords.lng]);
        } else {
          pickedMarkerRef.current = L.circleMarker(
            [pickedCoords.lat, pickedCoords.lng],
            {
              radius: 10,
              color: "#9B3528",
              fillColor: "#9B3528",
              fillOpacity: 0.85,
              weight: 3,
            }
          )
            .addTo(map)
            .bindPopup("Vị trí ghim xưởng đang chọn");
        }
      }

      const target = spots.find((s) => s.id === selectedId);
      if (target) {
        map.flyTo([target.lat, target.lng], 14, { duration: 0.5 });
      }
    }

    syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [spots, selectedId, onSelectSpot, pickedCoords]);

  function applyWorkshopSearchResult(item: ResolvedVnAddress) {
    mapRef.current?.flyTo([item.lat, item.lng], 15, { duration: 0.6 });
    onPickRef.current?.(item.lat, item.lng);
    onResolveRef.current?.(item);
    setSearchMsg(`Đã định vị & đồng bộ địa chỉ: ${item.displayName}`);
    setSearchResults([]);
  }

  async function handleSearchAddress() {
    const q = searchQuery.trim();
    if (!q) return;
    setSearchBusy(true);
    setSearchMsg(null);
    try {
      const results = await searchVnAddress(q);
      if (!results.length) {
        setSearchResults([]);
        setSearchMsg("Không tìm thấy địa danh trên bản đồ. Thử nhập tên xã/huyện/tỉnh rõ hơn.");
        return;
      }
      applyWorkshopSearchResult(results[0]);
      if (results.length > 1) {
        setSearchResults(results);
      }
    } catch {
      setSearchMsg("Không kết nối được dịch vụ tìm kiếm bản đồ.");
    } finally {
      setSearchBusy(false);
    }
  }

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setSearchMsg("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    setSearchMsg("Đang lấy tọa độ GPS thực tế...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        mapRef.current?.flyTo([nextLat, nextLng], 16, { duration: 0.6 });
        onPickRef.current?.(nextLat, nextLng);
        const resolved = await reverseVnAddress(nextLat, nextLng);
        if (resolved) {
          onResolveRef.current?.(resolved);
          setSearchMsg(`GPS: ${resolved.displayName}`);
        } else {
          setSearchMsg(`Đã lấy GPS hiện tại (${nextLat}, ${nextLng})`);
        }
      },
      () => {
        setSearchMsg("Không lấy được GPS. Vui lòng cấp quyền vị trí hoặc chạm trực tiếp lên bản đồ.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 items-center gap-1.5 min-w-[220px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearchAddress();
              }
            }}
            placeholder="Tìm địa chỉ thực tế (vd: Xã Định Hóa, Thái Nguyên)..."
            className="w-full rounded-xl border border-ink-wood/20 bg-white px-3 py-1.5 text-xs focus:border-seal-red focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSearchAddress}
            disabled={searchBusy}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-ink-wood/20 bg-linen/70 px-3 py-1.5 text-xs font-semibold text-ink-wood hover:bg-palm-gold/30 disabled:opacity-50"
          >
            <Search className="h-3.5 w-3.5" />
            {searchBusy ? "Đang tìm..." : "Tìm"}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onPickLocation ? (
            <button
              type="button"
              onClick={handleLocateMe}
              className="inline-flex items-center gap-1 rounded-xl border border-ink-wood/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-wood hover:bg-linen"
              title="Lấy tọa độ GPS thực tế hiện tại"
            >
              <Crosshair className="h-3.5 w-3.5 text-seal-red" />
              GPS của tôi
            </button>
          ) : null}
          <div className="inline-flex rounded-xl border border-ink-wood/20 bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setMapMode("street")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                mapMode === "street" ? "bg-ink-wood text-paper" : "text-ink-earth"
              }`}
            >
              <MapIcon className="h-3 w-3" /> Bản đồ
            </button>
            <button
              type="button"
              onClick={() => setMapMode("satellite")}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                mapMode === "satellite" ? "bg-ink-wood text-paper" : "text-ink-earth"
              }`}
            >
              <Globe className="h-3 w-3" /> Vệ tinh
            </button>
          </div>
        </div>
      </div>

      {searchResults.length > 1 ? (
        <div className="space-y-1 rounded-xl border border-ink-wood/20 bg-paper p-2 text-[11px]">
          <div className="font-bold text-ink-earth">Chọn địa điểm chính xác:</div>
          {searchResults.map((item, idx) => (
            <button
              key={`${item.lat}-${item.lng}-${idx}`}
              type="button"
              onClick={() => applyWorkshopSearchResult(item)}
              className="block w-full rounded-lg px-2 py-1 text-left text-ink-wood hover:bg-linen"
            >
              {item.displayName}
            </button>
          ))}
        </div>
      ) : null}

      {searchMsg ? (
        <div className="rounded-lg bg-linen/70 px-3 py-1.5 text-[11px] text-ink-earth">
          {searchMsg}
        </div>
      ) : null}

      <div
        ref={containerRef}
        className="h-[320px] w-full rounded-2xl border border-ink-wood/15 bg-linen/50 shadow-inner sm:h-[380px]"
        aria-label="Bản đồ xưởng đã kết nối và làng nghề Định Hóa (Đồng Thịnh)"
      />
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-ink-earth">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-seal-red bg-palm-gold" />
          Xưởng đã kết nối web (Hỗ trợ tìm kiếm & Đặt lịch / Đặt mành)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-ink-earth bg-palm-green" />
          Làng nghề truyền thống tham khảo (Chưa kết nối nhận đặt)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-4 rounded border border-seal-red bg-palm-gold/40" />
          Ranh giới vùng nguyên liệu Cọ Định Hóa &amp; Thái Nguyên
        </span>
      </div>
    </div>
  );
}
