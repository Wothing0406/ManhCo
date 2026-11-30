"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, Globe, Map as MapIcon, Search } from "lucide-react";
import { ORIGIN_HUB_DEFAULT } from "@/lib/vn-locations";
import {
  reverseVnAddress,
  searchVnAddress,
  type ResolvedVnAddress,
} from "@/lib/geo-address";
import "leaflet/dist/leaflet.css";

export function DeliveryMapPicker({
  lat,
  lng,
  onSelectLocation,
  onAddressResolved,
}: {
  lat: number;
  lng: number;
  onSelectLocation: (nextLat: number, nextLng: number) => void;
  onAddressResolved?: (addr: ResolvedVnAddress) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const osmLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const satLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const markerRef = useRef<import("leaflet").CircleMarker | null>(null);
  const lineRef = useRef<import("leaflet").Polyline | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  const onResolveRef = useRef(onAddressResolved);
  onSelectRef.current = onSelectLocation;
  onResolveRef.current = onAddressResolved;

  const [mapMode, setMapMode] = useState<"street" | "satellite">("street");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchResults, setSearchResults] = useState<ResolvedVnAddress[]>([]);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!active || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom: 10,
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

      L.circleMarker([ORIGIN_HUB_DEFAULT.lat, ORIGIN_HUB_DEFAULT.lng], {
        radius: 8,
        color: "#4A5D23",
        fillColor: "#7C8456",
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup("Xưởng gốc: Làng Bầng, Xã Định Hóa (Đồng Thịnh cũ), Thái Nguyên");

      const destMarker = L.circleMarker([lat, lng], {
        radius: 9,
        color: "#8B261D",
        fillColor: "#D6C38B",
        fillOpacity: 0.95,
      })
        .addTo(map)
        .bindPopup("Điểm giao hàng của bạn");

      const line = L.polyline(
        [
          [ORIGIN_HUB_DEFAULT.lat, ORIGIN_HUB_DEFAULT.lng],
          [lat, lng],
        ],
        { color: "#8B261D", weight: 2.5, dashArray: "6 6" }
      ).addTo(map);

      map.on("click", async (e: import("leaflet").LeafletMouseEvent) => {
        const nextLat = Math.round(e.latlng.lat * 100000) / 100000;
        const nextLng = Math.round(e.latlng.lng * 100000) / 100000;
        onSelectRef.current(nextLat, nextLng);
        const resolved = await reverseVnAddress(nextLat, nextLng);
        if (resolved) {
          onResolveRef.current?.(resolved);
          setSearchStatus(`Đã chọn: ${resolved.displayName}`);
        }
      });

      mapRef.current = map;
      markerRef.current = destMarker;
      lineRef.current = line;
    }

    initMap();
    return () => {
      active = false;
      mapRef.current?.remove();
      mapRef.current = null;
      osmLayerRef.current = null;
      satLayerRef.current = null;
      markerRef.current = null;
      lineRef.current = null;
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
    if (!mapRef.current || !markerRef.current || !lineRef.current) return;
    markerRef.current.setLatLng([lat, lng]);
    lineRef.current.setLatLngs([
      [ORIGIN_HUB_DEFAULT.lat, ORIGIN_HUB_DEFAULT.lng],
      [lat, lng],
    ]);
    mapRef.current.panTo([lat, lng], { animate: true });
  }, [lat, lng]);

  function applyResolvedResult(item: ResolvedVnAddress) {
    mapRef.current?.flyTo([item.lat, item.lng], 15, { duration: 0.5 });
    onSelectRef.current(item.lat, item.lng);
    onResolveRef.current?.(item);
    setSearchStatus(`Đã đồng bộ địa chỉ: ${item.displayName}`);
    setSearchResults([]);
  }

  async function handleSearchAddress() {
    const q = searchQuery.trim();
    if (!q) return;
    setSearchBusy(true);
    setSearchStatus(null);
    try {
      const results = await searchVnAddress(q);
      if (results.length === 0) {
        setSearchResults([]);
        setSearchStatus("Không tìm thấy địa chỉ này. Thử nhập rõ tên đường + phường/xã + tỉnh.");
        return;
      }
      applyResolvedResult(results[0]);
      if (results.length > 1) {
        setSearchResults(results);
      }
    } catch {
      setSearchStatus("Không kết nối được dịch vụ tìm kiếm bản đồ.");
    } finally {
      setSearchBusy(false);
    }
  }

  function handleLocateMe() {
    if (!navigator.geolocation) return;
    setSearchStatus("Đang định vị GPS...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        mapRef.current?.flyTo([nextLat, nextLng], 15, { duration: 0.5 });
        onSelectRef.current(nextLat, nextLng);
        const resolved = await reverseVnAddress(nextLat, nextLng);
        if (resolved) {
          onResolveRef.current?.(resolved);
          setSearchStatus(`GPS: ${resolved.displayName}`);
        } else {
          setSearchStatus(`Đã lấy tọa độ GPS (${nextLat}, ${nextLng})`);
        }
      },
      () => {
        setSearchStatus("Trình duyệt chưa cấp quyền vị trí hoặc không lấy được GPS.");
      }
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 items-center gap-1.5 min-w-[200px]">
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
            placeholder="Tìm địa chỉ giao hàng..."
            className="w-full rounded-lg border border-ink-wood/20 bg-white px-2.5 py-1 text-xs focus:border-seal-red focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSearchAddress}
            disabled={searchBusy}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-ink-wood/20 bg-linen/70 px-2.5 py-1 text-xs font-semibold text-ink-wood"
          >
            <Search className="h-3 w-3" />
            Tìm
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLocateMe}
            className="inline-flex items-center gap-1 rounded-lg border border-ink-wood/20 bg-white px-2 py-1 text-[11px] font-semibold text-ink-wood"
          >
            <Crosshair className="h-3 w-3 text-seal-red" /> GPS
          </button>
          <div className="inline-flex rounded-lg border border-ink-wood/20 bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setMapMode("street")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                mapMode === "street" ? "bg-ink-wood text-paper" : "text-ink-earth"
              }`}
            >
              <MapIcon className="h-3 w-3" /> Đường
            </button>
            <button
              type="button"
              onClick={() => setMapMode("satellite")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                mapMode === "satellite" ? "bg-ink-wood text-paper" : "text-ink-earth"
              }`}
            >
              <Globe className="h-3 w-3" /> Vệ tinh
            </button>
          </div>
        </div>
      </div>

      {searchResults.length > 1 && (
        <div className="space-y-1 rounded-xl border border-ink-wood/20 bg-paper p-2 text-[11px]">
          <div className="font-bold text-ink-earth">Chọn đúng địa điểm nếu kết quả đầu chưa chuẩn:</div>
          {searchResults.map((item, idx) => (
            <button
              key={`${item.lat}-${item.lng}-${idx}`}
              type="button"
              onClick={() => applyResolvedResult(item)}
              className="block w-full rounded-lg px-2 py-1 text-left text-ink-wood hover:bg-linen"
            >
              {item.displayName}
            </button>
          ))}
        </div>
      )}

      {searchStatus && (
        <div className="rounded-lg bg-paper px-2.5 py-1 text-[11px] font-medium text-palm-deep">
          {searchStatus}
        </div>
      )}

      <div
        ref={containerRef}
        className="h-56 w-full overflow-hidden rounded-xl border border-ink-wood/20 bg-linen"
      />
      <p className="text-[11px] text-ink-earth">
        Tìm địa chỉ, dùng GPS hoặc bấm trực tiếp lên bản đồ để ghim vị trí nhận
        mành (nối tuyến từ Làng Bầng, Xã Định Hóa, Thái Nguyên).
      </p>
    </div>
  );
}
