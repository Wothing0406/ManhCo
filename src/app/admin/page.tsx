"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Award, ClipboardList, LogOut, Mail, Lock } from "lucide-react";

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

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<{
    fullName: string;
    email: string;
  } | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [notifications, setNotifications] = useState<NotifLog[]>([]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/stats");
      if (r.status === 401) {
        setAdminUser(null);
        return;
      }
      const j = await r.json();
      if (j.success) {
        setAdminUser(j.data.admin);
        setStats(j.data.stats);
        setNotifications(j.data.recentNotifications || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const r = await fetch("/api/admin/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const j = await r.json();
    if (!j.success) {
      setAuthError(j.error?.message || "Email hoặc mật khẩu chưa đúng.");
    } else {
      loadDashboard();
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAdminUser(null);
    setStats(null);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-paper">
        {loading ? (
          <div className="mx-auto max-w-6xl px-4 py-12">
            <div className="h-64 animate-pulse rounded-lg bg-linen" />
          </div>
        ) : !adminUser ? (
          <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-seal-red">
                <Lock className="h-4 w-4" />
                Khu vực điều phối nội bộ
              </div>
              <h1 className="font-display text-3xl font-bold text-ink-wood sm:text-4xl">
                Ban Quản Lý Làng Nghề Mành Cọ Đồng Thịnh
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-ink-earth sm:text-base">
                Cổng làm việc riêng cho người quản lý hợp tác xã để thẩm định hồ
                sơ nghệ nhân, nhận ảnh bản rập khách gửi, xuất Phiếu lệnh PNG
                1080×1920 gửi Zalo cho các xưởng và cấp Hộ chiếu QR.
              </p>
              <img
                src="/images/palm-blind-material.jpg"
                alt="Mành cọ Đồng Thịnh thủ công"
                width={640}
                height={480}
                className="h-64 w-full max-w-md rounded-lg object-cover"
              />
            </div>

            <form
              onSubmit={handleLogin}
              className="space-y-5 rounded-lg border border-ink-wood/20 bg-linen/50 p-7 lg:col-span-6 lg:max-w-md lg:justify-self-end lg:w-full"
            >
              <h2 className="font-display text-2xl font-bold text-ink-wood">
                Đăng nhập điều phối
              </h2>

              {authError && (
                <div className="rounded-md bg-seal-red/10 p-3 text-xs font-semibold text-seal-red">
                  {authError}
                </div>
              )}

              <label className="block text-xs font-semibold text-ink-wood">
                Email tài khoản quản trị
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email quản trị…"
                  className="mt-1.5 w-full rounded-md border border-ink-wood/25 bg-paper px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block text-xs font-semibold text-ink-wood">
                Mật khẩu
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu quản trị…"
                  className="mt-1.5 w-full rounded-md border border-ink-wood/25 bg-paper px-3.5 py-2.5 text-sm"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-md bg-seal-red py-3 text-sm font-bold text-paper transition-colors hover:bg-ink-wood"
              >
                Vào Trang Điều Phối
              </button>
            </form>
          </div>
        ) : (
          <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-wood/15 pb-5">
              <div>
                <div className="text-xs font-semibold text-palm-deep">
                  Tài khoản: {adminUser.fullName}
                </div>
                <h1 className="font-display text-2xl font-bold text-ink-wood sm:text-3xl">
                  Điều Phối Xưởng &amp; Đơn Chế Tác Đồng Thịnh
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/admin/orders"
                  className="inline-flex items-center gap-1.5 rounded-md bg-seal-red px-4 py-2 text-xs font-bold text-paper hover:bg-ink-wood"
                >
                  <ClipboardList className="h-4 w-4" /> Đơn hàng &amp; Phiếu PNG
                </Link>
                <Link
                  href="/admin/workshops"
                  className="inline-flex items-center gap-1.5 rounded-md bg-ink-wood px-4 py-2 text-xs font-bold text-paper hover:bg-seal-red"
                >
                  <Award className="h-4 w-4" /> Xưởng nghệ nhân
                </Link>
                <Link
                  href="/admin/settings"
                  className="rounded-md border border-ink-wood/20 bg-linen px-4 py-2 text-xs font-bold text-ink-wood"
                >
                  Kho vật liệu &amp; Hub
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-md border border-ink-wood/20 px-3.5 py-2 text-xs font-semibold text-ink-earth hover:bg-linen"
                >
                  <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                </button>
              </div>
            </div>

            {stats && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Đơn chờ gán xưởng",
                    value: stats.pendingQuotes,
                    accent: "text-seal-red",
                  },
                  {
                    label: "Đang báo giá / Đang đan",
                    value: stats.inProduction,
                    accent: "text-bronze",
                  },
                  {
                    label: "Xưởng đang hoạt động",
                    value: stats.activeWorkshops,
                    accent: "text-palm-deep",
                  },
                  {
                    label: "Hộ chiếu QR đã cấp",
                    value: stats.completedPassports,
                    accent: "text-ink-wood",
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-lg border border-ink-wood/15 bg-linen/50 p-5"
                  >
                    <div className="text-xs font-semibold text-ink-earth">
                      {c.label}
                    </div>
                    <div
                      className={`mt-2 font-display text-3xl font-bold tabular-nums ${c.accent}`}
                    >
                      {c.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-lg border border-ink-wood/15 bg-linen/40 p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
                <Mail className="h-5 w-5 text-seal-red" />
                Thông báo đơn hàng gửi về Admin
              </h2>
              {notifications.length === 0 ? (
                <p className="mt-3 text-sm text-ink-earth">
                  Chưa có thông báo đơn hàng mới.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-md border border-ink-wood/15 bg-paper p-4 text-xs"
                    >
                      <div className="flex justify-between font-bold text-ink-wood">
                        <span>Đơn #{n.payloadJson?.orderCode}</span>
                        <span className="text-palm-deep">
                          [{n.status}] → {n.recipient}
                        </span>
                      </div>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-ink-earth">
                        {n.payloadJson?.textSummary}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
