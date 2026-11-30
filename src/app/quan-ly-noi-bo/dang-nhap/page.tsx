"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, ShieldAlert } from "lucide-react";

export default function PrivateAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const r = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const j = await r.json();
      if (!j.success) {
        setError(j.error?.message || "Thông tin đăng nhập không chính xác.");
      } else {
        router.replace("/quan-ly-noi-bo");
        router.refresh();
      }
    } catch {
      setError("Không thể kết nối máy chủ xác thực.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#241A13] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-paper/15 bg-paper p-7 text-ink-wood shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-wood/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-ink-wood/15 bg-paper shadow-sm">
              <img
                src="/images/brand-logo.jpg"
                alt="Biểu trưng Mành Cọ Đồng Thịnh"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-ink-wood">
                Điều Phối Làng Nghề
              </div>
              <div className="flex items-center gap-1 text-xs text-ink-earth">
                <Lock className="h-3 w-3" /> Cổng nội bộ được bảo vệ
              </div>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-earth hover:text-ink-wood"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-seal-red/30 bg-seal-red/10 p-3 text-xs font-semibold text-seal-red">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-ink-wood">
              Email quản trị viên
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email được cấp..."
              className="w-full rounded-xl border border-ink-wood/25 bg-linen/50 px-3.5 py-2.5 text-sm text-ink-wood focus:border-seal-red focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ink-wood">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu quản trị..."
              className="w-full rounded-xl border border-ink-wood/25 bg-linen/50 px-3.5 py-2.5 text-sm text-ink-wood focus:border-seal-red focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-seal-red py-3 text-sm font-bold text-paper transition hover:bg-ink-wood disabled:opacity-60"
          >
            {loading ? "Đang xác thực..." : "Đăng Nhập Cổng Nội Bộ"}
          </button>
        </form>
      </div>
    </main>
  );
}
