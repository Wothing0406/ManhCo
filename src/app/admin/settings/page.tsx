"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { formatVnd } from "@/lib/domain";
import { ArrowLeft, Settings, CheckCircle2 } from "lucide-react";

interface MaterialItem {
  id: string;
  type: string;
  code: string;
  name: string;
  referencePrice: number;
  isActive: boolean;
}

export default function AdminSettingsPage() {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [hubName, setHubName] = useState("");
  const [hubLat, setHubLat] = useState(21.9082);
  const [hubLng, setHubLng] = useState(105.6432);
  const [unauthorized, setUnauthorized] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadAll() {
    const [rMat, rs] = await Promise.all([
      fetch("/api/admin/materials"),
      fetch("/api/admin/settings"),
    ]);
    if (rs.status === 401 || rMat.status === 401) {
      setUnauthorized(true);
      return;
    }
    const js = await rs.json();
    if (js.success && js.data.settings?.origin_hub) {
      setHubName(js.data.settings.origin_hub.name || "");
      setHubLat(js.data.settings.origin_hub.lat || 21.9082);
      setHubLng(js.data.settings.origin_hub.lng || 105.6432);
    }

    const jm = await rMat.json();
    if (jm.success) setMaterials(jm.data.materials || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveHub(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "origin_hub",
        valueJson: {
          name: hubName,
          address: "Xã Đồng Thịnh, huyện Định Hóa, tỉnh Thái Nguyên",
          lat: hubLat,
          lng: hubLng,
        },
      }),
    });
    const j = await r.json();
    if (j.success) setMsg("Đã lưu tọa độ điểm gốc Làng nghề Đồng Thịnh!");
  }

  async function toggleMaterial(m: MaterialItem) {
    const r = await fetch(`/api/admin/materials/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !m.isActive }),
    });
    if (r.ok) {
      setMsg(`Đã cập nhật trạng thái ${m.name}`);
      loadAll();
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-do-paper-grain py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 text-xs font-bold text-ink-earth"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Về Dashboard Admin
          </Link>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl font-bold text-ink-wood">
            <Settings className="h-6 w-6 text-seal-red" />
            Kho Nguyên Liệu Studio & Tọa Độ Hub Thái Nguyên
          </h1>

          {msg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-palm-green/15 p-3 text-sm font-semibold text-palm-deep">
              <CheckCircle2 className="h-4 w-4" /> {msg}
            </div>
          )}

          {unauthorized ? (
            <div className="mt-6 rounded-2xl bg-paper p-6 text-sm">
              Vui lòng{" "}
              <Link href="/admin" className="font-bold text-seal-red underline">
                đăng nhập Admin
              </Link>
              .
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={saveHub}
                className="space-y-3 rounded-3xl border border-ink-wood/15 bg-paper p-6 text-xs lg:col-span-5"
              >
                <h2 className="font-display text-lg font-bold text-ink-wood">
                  Điểm gốc tính khoảng cách (Hub Đồng Thịnh)
                </h2>
                <label className="block font-semibold">
                  Tên điểm gốc
                  <input
                    value={hubName}
                    onChange={(e) => setHubName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="font-semibold">
                    Vĩ độ (Lat)
                    <input
                      type="number"
                      step="0.0001"
                      value={hubLat}
                      onChange={(e) => setHubLat(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                    />
                  </label>
                  <label className="font-semibold">
                    Kinh độ (Lng)
                    <input
                      type="number"
                      step="0.0001"
                      value={hubLng}
                      onChange={(e) => setHubLng(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-seal-red py-2.5 font-bold text-paper hover:bg-ink-wood"
                >
                  Lưu Tọa Độ Hub
                </button>
              </form>

              <div className="space-y-2 rounded-3xl border border-ink-wood/15 bg-paper p-6 text-xs lg:col-span-7">
                <h2 className="font-display text-lg font-bold text-ink-wood">
                  Kho Khổ Mẫu, Màu Nan & Họa Tiết ATK
                </h2>
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-ink-wood/10 bg-linen/50 px-3 py-2.5"
                  >
                    <div>
                      <span className="mr-2 rounded bg-ink-wood px-1.5 py-0.5 text-[10px] font-bold text-paper">
                        {m.type}
                      </span>
                      <strong className="text-ink-wood">{m.name}</strong>
                      <span className="ml-2 text-ink-earth">
                        ({formatVnd(m.referencePrice)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleMaterial(m)}
                      className={`rounded-full px-3 py-1 font-bold ${
                        m.isActive
                          ? "bg-palm-deep text-paper"
                          : "bg-ink-earth/20 text-ink-earth"
                      }`}
                    >
                      {m.isActive ? "Đang bật" : "Đã ẩn"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
