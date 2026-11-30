import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cổng Điều Phối Nội Bộ — Mành Cọ Đồng Thịnh",
  description: "Hệ thống vận hành, kiểm duyệt ngôn từ và điều phối xưởng làng nghề Đồng Thịnh.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function PrivateAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#1F1711] text-paper">{children}</div>;
}
