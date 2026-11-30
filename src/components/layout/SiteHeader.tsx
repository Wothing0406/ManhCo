"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { TransitionLink } from "@/components/ui/DirectionalTransition";
import { ShoppingBag, Palette, Compass, Search, Award, Calendar } from "lucide-react";

export function SiteHeader() {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState<number>(0);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/cart")
      .then((r) => r.json())
      .then((res) => {
        if (active && res?.success && Array.isArray(res.data?.items)) {
          const total = res.data.items.reduce(
            (sum: number, item: { quantity?: number }) =>
              sum + (item.quantity || 1),
            0
          );
          setCartCount(total);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const navItems = [
    { href: "/", label: "Trang chủ", icon: Compass },
    { href: "/studio", label: "Thiết kế mẫu", icon: Palette },
    { href: "/workshop", label: "Đặt Workshop", icon: Calendar },
    { href: "/artisans", label: "Nghệ nhân", icon: Award },
    { href: "/track", label: "Tra cứu đơn", icon: Search },
  ];

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className="z-40 border-b border-ink-wood/12 bg-paper/95 backdrop-blur-md md:sticky md:top-0"
    >
      {/* Full-Web Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-seal-red"
        style={{ scaleX }}
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-ink-wood/15 bg-paper shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5">
            <img
              src="/images/brand-logo.jpg"
              alt="Biểu trưng Mành Cọ Đồng Thịnh"
              className="h-full w-full object-cover mix-blend-multiply scale-[1.08]"
            />
          </div>
          <div>
            <div className="font-display text-base font-bold leading-tight text-ink-wood sm:text-lg">
              Mành Cọ Đồng Thịnh
            </div>
            <div className="text-xs text-ink-earth">
              Làng Bầng · Định Hóa · Thái Nguyên
            </div>
          </div>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <TransitionLink
                key={item.href}
                href={item.href}
                direction={item.href === "/" ? "nav-back" : "nav-forward"}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-ink-wood text-paper"
                    : "text-ink-wood/80 hover:bg-linen hover:text-ink-wood"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </TransitionLink>
            );
          })}
        </nav>

        <Link
          href="/cart"
          aria-label={`Giỏ mẫu thiết kế (${cartCount} sản phẩm)`}
          className="relative flex items-center gap-2 rounded-md border border-ink-wood/25 bg-linen px-4 py-2 text-sm font-semibold text-ink-wood transition-colors hover:border-seal-red hover:bg-palm-gold/30"
        >
          <ShoppingBag className="h-4 w-4 text-seal-red" aria-hidden="true" />
          <span className="hidden sm:inline">Giỏ mẫu</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-seal-red px-1.5 text-xs font-bold tabular-nums text-paper">
            {cartCount}
          </span>
        </Link>
      </div>

      {/* Mobile quick nav */}
      <div className="flex items-center justify-around border-t border-ink-wood/10 bg-linen/70 py-1.5 md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 whitespace-nowrap px-1.5 py-1 text-[10px] font-medium ${
                active ? "font-semibold text-seal-red" : "text-ink-earth"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
