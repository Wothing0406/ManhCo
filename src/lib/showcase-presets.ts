import type { SlatColorOption } from "./domain";

export interface ShowcaseCharmItem {
  id: string;
  svgUrl: string;
  name?: string;
  xPct: number;
  yPct: number;
  scalePct: number;
  rotationDeg?: number;
}

export interface FinishedShowcasePreset {
  id: string;
  name: string;
  subtitle: string;
  summary: string;
  craftOrigin: string;
  sizeCode: "A4_DESK" | "WALL_40_60" | "BLIND_80_120";
  widthCm: number;
  heightCm: number;
  baseColor: SlatColorOption["code"];
  bandColor: SlatColorOption["code"];
  bandStyle: "none" | "center" | "double";
  woodRailCode: string;
  scenicArtworkCode: string;
  motifCode: string;
  motifColor: string;
  text: string;
  fontId: "charm" | "dancing" | "playfair" | "cormorant" | "bevietnam";
  inkColor: string;
  showTassels: boolean;
  showBrocade: boolean;
  showChimes: boolean;
  decorCharms?: ShowcaseCharmItem[];
}

export const HERO_SHOWCASE_PRESETS: FinishedShowcasePreset[] = [
  {
    id: "xuan_sang_tao_trung_hoi",
    name: "Mành Decor Tết — Xuân Sáng Tạo",
    subtitle: "Phôi mành cọ trơn thật Đồng Thịnh + Bộ Charm Decor nổi 3D",
    summary:
      "Mẫu Mành Cọ Decor Tết thực tế của học sinh THCS Trung Hội (Định Hóa): giữ nguyên phôi nan cọ xanh vàng đan chỉ trắng từ xưởng, gắn bộ Charm gỗ nổi 3D cành đào, đèn lồng, khánh đỏ và bánh chưng ngày Xuân.",
    craftOrigin: "Phôi dệt Đồng Thịnh · Bộ Charm Decor Tết 3D",
    sizeCode: "BLIND_80_120",
    widthCm: 80,
    heightCm: 120,
    baseColor: "YOUNG_PALM",
    bandColor: "GOLD_HIGHLIGHT",
    bandStyle: "double",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "NONE",
    motifCode: "CANH_DAO_TET",
    motifColor: "ORIGINAL",
    text: "Xuân Sáng Tạo",
    fontId: "charm",
    inkColor: "#9B1B14",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
    decorCharms: [
      { id: "c-dao-l", svgUrl: "/assets/charms/charm-dao-tet.svg", name: "Charm Đào Tết", xPct: 20, yPct: 14, scalePct: 22 },
      { id: "c-dao-r", svgUrl: "/assets/charms/charm-dao-tet.svg", name: "Charm Đào Tết", xPct: 80, yPct: 14, scalePct: 22 },
      { id: "c-den-l", svgUrl: "/assets/charms/charm-long-den-tet.svg", name: "Đèn Lồng Đỏ", xPct: 15, yPct: 33, scalePct: 16 },
      { id: "c-den-r", svgUrl: "/assets/charms/charm-long-den-tet.svg", name: "Đèn Lồng Đỏ", xPct: 85, yPct: 33, scalePct: 16 },
      { id: "c-sv", svgUrl: "/assets/charms/charm-sv-startup-vang.svg", name: "Thoi Vàng SV_STARTUP", xPct: 24, yPct: 54, scalePct: 19 },
      { id: "c-tet-l", svgUrl: "/assets/charms/charm-khanh-tet-do.svg", name: "Khánh Xuân Tết", xPct: 15, yPct: 72, scalePct: 16 },
      { id: "c-tet-r", svgUrl: "/assets/charms/charm-khanh-tet-do.svg", name: "Khánh Xuân Tết", xPct: 85, yPct: 72, scalePct: 16 },
      { id: "c-bc", svgUrl: "/assets/charms/charm-banh-chung-tet.svg", name: "Charm Bánh Chưng", xPct: 50, yPct: 82, scalePct: 25 },
    ],
  },
  {
    id: "son_thuy_an_nhien",
    name: "Mành Decor An Nhiên & Hoa Lá",
    subtitle: "Phôi nan vàng rơm Làng Bầng · Charm Thẻ Phúc & Hoa Lá Hẹ 3D",
    summary:
      "Phôi mành cọ vàng rơm dệt lược gỗ giữ trọn thớ nan ngang, kết hợp Charm Thẻ gỗ chữ Phúc khắc nổi và khóm hoa lá hẹ xanh mát cho phòng trà, ban công.",
    craftOrigin: "Làng Bầng, xã Đồng Thịnh, huyện Định Hóa",
    sizeCode: "BLIND_80_120",
    widthCm: 80,
    heightCm: 120,
    baseColor: "NATURAL_STRAW",
    bandColor: "GOLD_HIGHLIGHT",
    bandStyle: "center",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "NONE",
    motifCode: "HOA_CANH_LA_HE",
    motifColor: "ORIGINAL",
    text: "An Nhiên",
    fontId: "charm",
    inkColor: "#8B261D",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
    decorCharms: [
      { id: "c-he", svgUrl: "/assets/charms/charm-hoa-la-he.svg", name: "Charm Hoa Lá Hẹ", xPct: 32, yPct: 56, scalePct: 34 },
      { id: "c-phuc", svgUrl: "/assets/charms/charm-the-go-phuc.svg", name: "Thẻ Gỗ Phúc", xPct: 74, yPct: 72, scalePct: 22 },
    ],
  },
  {
    id: "trung_thu_doan_vien",
    name: "Mành Decor Mùa Trung Thu",
    subtitle: "Đèn Ông Sao, Trăng Rằm Thỏ Ngọc & Cá Chép nổi 3D",
    summary:
      "Bộ sưu tập Decor mùa Trăng Rằm: kết hợp Đèn Ông Sao 5 cánh, huy hiệu Trăng Rằm Thỏ Ngọc và Cá Chép trên nền phôi mành cọ mộc (có bản DIY Kit cho học sinh tự gắn).",
    craftOrigin: "Phôi dệt Đồng Thịnh · Bộ Charm Trung Thu 3D",
    sizeCode: "WALL_40_60",
    widthCm: 40,
    heightCm: 60,
    baseColor: "GOLD_HIGHLIGHT",
    bandColor: "NATURAL_STRAW",
    bandStyle: "none",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "NONE",
    motifCode: "DEN_ONG_SAO",
    motifColor: "ORIGINAL",
    text: "Đoàn Viên",
    fontId: "playfair",
    inkColor: "#9B3528",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
    decorCharms: [
      { id: "c-trang", svgUrl: "/assets/charms/charm-trang-tho-ngoc.svg", name: "Trăng Rằm Thỏ Ngọc", xPct: 34, yPct: 30, scalePct: 32 },
      { id: "c-sao", svgUrl: "/assets/charms/charm-den-ong-sao.svg", name: "Đèn Ông Sao", xPct: 70, yPct: 52, scalePct: 28 },
      { id: "c-ca", svgUrl: "/assets/charms/charm-ca-chep-trang.svg", name: "Cá Chép Trông Trăng", xPct: 44, yPct: 76, scalePct: 30 },
    ],
  },
  {
    id: "doi_che_suong_mai",
    name: "Đồi Chè & Hoa Cúc Phòng Trà",
    subtitle: "Xanh cọ non phơi nắng · Charm Hoa Cúc Thu & Ống chuông tre",
    summary:
      "Sắc xanh cọ non mộc mạc kết hợp Charm Hoa Cúc Thu nổi 3D, viền thổ cẩm nhẹ nhàng cùng đôi ống chuông tre cho phòng trà thiền và homestay.",
    craftOrigin: "Hòa quyện sắc lá cọ & thảo mộc tự nhiên",
    sizeCode: "WALL_40_60",
    widthCm: 40,
    heightCm: 60,
    baseColor: "YOUNG_PALM",
    bandColor: "NATURAL_STRAW",
    bandStyle: "double",
    woodRailCode: "SMOKED_BROWN",
    scenicArtworkCode: "NONE",
    motifCode: "CUM_HOA_CUC_CANH_LA",
    motifColor: "ORIGINAL",
    text: "Thái Nguyên",
    fontId: "cormorant",
    inkColor: "#2B2721",
    showTassels: false,
    showBrocade: true,
    showChimes: true,
    decorCharms: [
      { id: "c-cuc", svgUrl: "/assets/charms/charm-hoa-cuc-thu.svg", name: "Hoa Cúc Thu", xPct: 38, yPct: 54, scalePct: 36 },
      { id: "c-phuc2", svgUrl: "/assets/charms/charm-the-go-phuc.svg", name: "Thẻ Gỗ Phúc", xPct: 76, yPct: 74, scalePct: 20 },
    ],
  },
];
