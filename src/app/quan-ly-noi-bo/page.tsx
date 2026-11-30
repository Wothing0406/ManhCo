"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Mail, Award, ClipboardList, ShieldCheck, Settings } from "lucide-react";

interface AdminStats {
  totalOrders: number;
  pendingQuotes: number;
  inProduction: number;
  completedPassports: number;
  activeWorkshops: number;
  visitRequestsCount: number;
}

interface NotifLog {
  id: string;
  recipient: string;
  status: string;
  createdAt: string;
  payloadJson: { orderCode?: string; textSummary?: string };
}

interface VisitReqItem {
  id: string;
  visitorName: string;
  visitorPhone: string;
  groupSize: number;
  preferredDate: string;
  note: string | null;
  status: string;
  workshop: { name: string; artisanName: string } | null;
}

export default function PrivateAdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState<string>("Quản trị viên");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [notifications, setNotifications] = useState<NotifLog[]>([]);
  const [visitRequests, setVisitRequests] = useState<VisitReqItem[]>([]);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setAdminName(j.data.admin?.fullName || "Quản trị viên");
          setStats(j.data.stats);
          setNotifications(j.data.recentNotifications || []);
          setVisitRequests(j.data.recentVisitRequests || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell
      title="Trung Tâm Vận Hành Làng Nghề"
      subtitle={`Xin chào ${adminName} · Quản lý điều phối xưởng Đồng Thịnh và an ninh nội dung`}
    >
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-paper" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-ink-wood/15 bg-paper p-5">
              <div className="text-xs font-semibold text-ink-earth">Tổng đơn khách gửi</div>
              <div className="mt-1 font-display text-3xl font-bold text-ink-wood">
                {stats?.totalOrders ?? 0}
              </div>
              <div className="mt-1 text-xs text-seal-red">
                {stats?.pendingQuotes ?? 0} đơn chờ báo giá
              </div>
            </div>
            <div className="rounded-2xl border border-ink-wood/15 bg-paper p-5">
              <div className="text-xs font-semibold text-ink-earth">Đang đan tại xưởng</div>
              <div className="mt-1 font-display text-3xl font-bold text-palm-deep">
                {stats?.inProduction ?? 0}
              </div>
              <div className="mt-1 text-xs text-ink-earth">
                {stats?.completedPassports ?? 0} hộ chiếu QR đã cấp
              </div>
            </div>
            <div className="rounded-2xl border border-ink-wood/15 bg-paper p-5">
              <div className="text-xs font-semibold text-ink-earth">Xưởng nghệ nhân thật</div>
              <div className="mt-1 font-display text-3xl font-bold text-ink-wood">
                {stats?.activeWorkshops ?? 0}
              </div>
              <div className="mt-1 text-xs text-ink-earth">Hiển thị tại Coi Nghệ Danh</div>
            </div>
            <div className="rounded-2xl border border-ink-wood/15 bg-paper p-5">
              <div className="text-xs font-semibold text-ink-earth">Lịch thăm Làng Bầng</div>
              <div className="mt-1 font-display text-3xl font-bold text-ink-wood">
                {stats?.visitRequestsCount ?? 0}
              </div>
              <div className="mt-1 text-xs text-ink-earth">Đoàn đặt lịch Workshop</div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/quan-ly-noi-bo/don-hang"
              className="rounded-2xl border border-ink-wood/15 bg-paper p-5 transition hover:border-seal-red"
            >
              <ClipboardList className="h-5 w-5 text-seal-red" />
              <div className="mt-2 font-display text-lg font-bold">Điều phối Đơn & PNG</div>
              <p className="mt-1 text-xs text-ink-earth">
                Gán xưởng, xuất Phiếu lệnh 1080×1920, tạo Magic Link & QR Di sản.
              </p>
            </Link>
            <Link
              href="/quan-ly-noi-bo/xuong"
              className="rounded-2xl border border-ink-wood/15 bg-paper p-5 transition hover:border-seal-red"
            >
              <Award className="h-5 w-5 text-bronze" />
              <div className="mt-2 font-display text-lg font-bold">Xưởng & Nghệ nhân</div>
              <p className="mt-1 text-xs text-ink-earth">
                Nhập hồ sơ cô chú nghệ nhân Định Hóa, khổ khung dệt & tay nghề.
              </p>
            </Link>
            <Link
              href="/quan-ly-noi-bo/bao-mat"
              className="rounded-2xl border border-ink-wood/15 bg-paper p-5 transition hover:border-seal-red"
            >
              <ShieldCheck className="h-5 w-5 text-palm-deep" />
              <div className="mt-2 font-display text-lg font-bold">An ninh & Từ cấm</div>
              <p className="mt-1 text-xs text-ink-earth">
                Quản lý danh sách SĐT/IP spam và từ khóa bị chặn khi viết lên mành.
              </p>
            </Link>
            <Link
              href="/quan-ly-noi-bo/cai-dat"
              className="rounded-2xl border border-ink-wood/15 bg-paper p-5 transition hover:border-seal-red"
            >
              <Settings className="h-5 w-5 text-ink-wood" />
              <div className="mt-2 font-display text-lg font-bold">Cấu hình Làng nghề</div>
              <p className="mt-1 text-xs text-ink-earth">
                Tọa độ gốc xã Đồng Thịnh, bật tắt khổ mẫu, màu nan & họa tiết.
              </p>
            </Link>
          </div>

          <section className="rounded-2xl border border-ink-wood/15 bg-paper p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
              <Mail className="h-5 w-5 text-seal-red" />
              Nhật ký thông báo đơn hàng (Outbox Nội Bộ)
            </h2>
            {notifications.length === 0 ? (
              <p className="mt-3 text-sm text-ink-earth">Chưa có bản ghi thông báo nào.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-wood/10 bg-linen/50 px-3 py-2 text-xs"
                  >
                    <div>
                      <strong className="text-seal-red">
                        {n.payloadJson?.orderCode || "Đơn mới"}
                      </strong>{" "}
                      — {n.payloadJson?.textSummary || n.recipient}
                    </div>
                    <span className="rounded bg-ink-wood/10 px-2 py-0.5 font-semibold text-ink-wood">
                      {n.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-ink-wood/15 bg-paper p-5">
            <h2 className="font-display text-lg font-bold text-ink-wood">
              Lịch đặt Workshop &amp; Địa điểm khách đã chọn ({visitRequests.length})
            </h2>
            {visitRequests.length === 0 ? (
              <p className="mt-2 text-sm text-ink-earth">Chưa có lịch đặt trải nghiệm nào.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {visitRequests.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-ink-wood/10 bg-linen/50 px-3 py-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>
                        {v.visitorName} ({v.visitorPhone}) · {v.groupSize} người ·{" "}
                        {String(v.preferredDate).slice(0, 10)}
                      </strong>
                      <span className="rounded bg-palm-green/15 px-2 py-0.5 font-semibold text-palm-deep">
                        {v.status}
                      </span>
                    </div>
                    <div className="mt-1 text-ink-earth">
                      {v.workshop
                        ? `Xưởng: ${v.workshop.artisanName} — ${v.workshop.name} | `
                        : ""}
                      {v.note || "Chưa ghi chú thêm"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
