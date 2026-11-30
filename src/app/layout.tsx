import type { Metadata } from "next";
import {
  Lora,
  Noto_Serif,
  Playfair_Display,
  Be_Vietnam_Pro,
  Dancing_Script,
  Charm,
} from "next/font/google";
import "./globals.css";

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
});

const notoSerif = Noto_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-noto-serif",
});

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-playfair",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

const dancing = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  variable: "--font-dancing",
});

const charm = Charm({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700"],
  variable: "--font-charm",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://manhcodongthinh.vn"),
  title: {
    default: "Mành Cọ Phygital Đồng Thịnh — Làng Bầng, ATK Định Hóa, Thái Nguyên",
    template: "%s | Mành Cọ Đồng Thịnh",
  },
  icons: {
    icon: "/images/brand-logo.jpg",
    apple: "/images/brand-logo.jpg",
  },
  description:
    "Nền tảng kết nối làng nghề mành cọ vùng cao Làng Bầng, xã Đồng Thịnh, Định Hóa, Thái Nguyên. Studio 3D mô phỏng vật liệu thật, ướm Cam thực tế, đặt lịch trải nghiệm Workshop thủ công truyền thống.",
  keywords: [
    "mành cọ Đồng Thịnh",
    "mành cọ Thái Nguyên",
    "mành cọ Làng Bầng",
    "thủ công mỹ nghệ Định Hóa",
    "mành cọ thủ công ATK",
    "workshop làm mành cọ",
    "studio mành cọ 3D",
    "hộ chiếu di sản QR",
  ],
  authors: [{ name: "Hợp tác xã Mành Cọ Đồng Thịnh" }],
  creator: "Làng nghề Mành cọ Đồng Thịnh, Định Hóa, Thái Nguyên",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://manhcodongthinh.vn",
    title: "Mành Cọ Phygital Đồng Thịnh — Di sản thủ công ATK Định Hóa, Thái Nguyên",
    description:
      "Tự tay thiết kế và bài trí mành cọ thủ công trong không gian 3D, khám phá văn hóa Tày Nùng Làng Bầng và đặt lịch trải nghiệm Workshop tại xưởng thật.",
    siteName: "Mành Cọ Phygital Đồng Thịnh",
    images: [
      {
        url: "/images/heritage/thai-nguyen-tea-palm-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Hiên nhà mành cọ đón nắng sớm bên đồi chè Thái Nguyên",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mành Cọ Phygital Đồng Thịnh — Thái Nguyên",
    description: "Studio 3D & Workshop trải nghiệm làm mành cọ Làng Bầng, Đồng Thịnh, Thái Nguyên.",
    images: ["/images/heritage/thai-nguyen-tea-palm-banner.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${lora.variable} ${notoSerif.variable} ${playfair.variable} ${beVietnam.variable} ${dancing.variable} ${charm.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink-wood font-sans antialiased selection:bg-palm-gold/50 selection:text-ink-wood">
        {children}
      </body>
    </html>
  );
}
