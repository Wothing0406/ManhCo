"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Award,
  ShieldCheck,
  Settings,
  LogOut,
  ExternalLink,
  Lock,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/quan-ly-noi-bo", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/quan-ly-noi-bo/don-hang", label: "Điều phối Đơn & PNG", icon: ClipboardList },
  { href: "/quan-ly-noi-bo/xuong", label: "Xưởng & Nghệ nhân", icon: Award },
  { href: "/quan-ly-noi-bo/bao-mat", label: "An ninh & Từ cấm", icon: ShieldCheck },
  { href: "/quan-ly-noi-bo/cai-dat", label: "Cấu hình Làng nghề", icon: Settings },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/quan-ly-noi-bo/dang-nhap");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-ink-wood lg:flex">
      <aside className="flex shrink-0 flex-col justify-between bg-[#241A13] p-5 text-paper lg:w-64 lg:border-r lg:border-paper/10">
        <div>
          <div className="flex items-center gap-2.5 border-b border-paper/15 pb-4">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-paper/20 bg-paper shadow-sm">
              <img
                src="/images/brand-logo.jpg"
                alt="Biểu trưng Mành Cọ Đồng Thịnh"
                className="h-full w-full scale-[1.08] object-cover"
              />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#D6C38B]">
                Nội Bộ Đồng Thịnh
              </div>
              <div className="flex items-center gap-1 text-[11px] text-paper/65">
                <Lock className="h-3 w-3" /> Phiên quản trị bảo mật
              </div>
            </div>
          </div>

          <nav className="mt-5 flex flex-wrap gap-1.5 lg:flex-col">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-seal-red text-paper"
                      : "text-paper/80 hover:bg-paper/10 hover:text-paper"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-paper/15 pt-4 text-xs">
          <Link
            href="/"
            className="flex w-full items-center justify-between rounded-lg border border-paper/20 px-3 py-2 text-paper/85 hover:bg-paper/10"
          >
            <span>Trang công khai</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-between rounded-lg bg-paper/10 px-3 py-2 font-semibold text-paper hover:bg-seal-red"
          >
            <span>Đăng xuất an toàn</span>
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="border-b border-ink-wood/15 bg-paper px-6 py-4">
          <h1 className="font-display text-2xl font-bold text-ink-wood sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-sm text-ink-earth">{subtitle}</p>
          )}
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
