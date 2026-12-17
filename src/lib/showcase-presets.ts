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
  textStyle?: "banner_foamex" | "vertical_calligraphy";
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
      "Mẫu Mành Cọ Decor Tết thực tế của học sinh trường THCS Trung Hội (xã Trung Hội, tỉnh Thái Nguyên): giữ nguyên phôi nan cọ xanh vàng đan chỉ trắng từ xưởng, gắn bộ Charm gỗ nổi 3D cành đào, đèn lồng, khánh đỏ và bánh chưng ngày Xuân.",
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
    text: "Xuân Sáng Tạo\nTết Khởi Nghiệp",
    textStyle: "banner_foamex",
    fontId: "bevietnam",
    inkColor: "#E01B16",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
    decorCharms: [
      { id: "c-dao-l", svgUrl: "/assets/charms/charm-dao-tet.png", name: "Cành Đào Tết", xPct: 19, yPct: 10, scalePct: 29, rotationDeg: -8 },
      { id: "c-dao-r", svgUrl: "/assets/charms/charm-dao-tet.png", name: "Cành Đào Tết", xPct: 81, yPct: 10, scalePct: 29, rotationDeg: 8 },
      { id: "c-den-l", svgUrl: "/assets/charms/charm-long-den-tet.png", name: "Đèn Lồng Đỏ", xPct: 11, yPct: 26, scalePct: 15 },
      { id: "c-den-r", svgUrl: "/assets/charms/charm-long-den-tet.png", name: "Đèn Lồng Đỏ", xPct: 89, yPct: 26, scalePct: 15 },
      { id: "c-lien-l", svgUrl: "/assets/charms/charm-cuon-thu-tet.png", name: "Liễn Cuốn Thư", xPct: 13, yPct: 56, scalePct: 17 },
      { id: "c-sv", svgUrl: "/assets/charms/charm-sv-startup-vang.svg", name: "Thoi Vàng SV_STARTUP", xPct: 29, yPct: 45, scalePct: 15 },
      { id: "c-hs", svgUrl: "/assets/charms/charm-hoc-sinh.png", name: "Học Sinh Sáng Tạo", xPct: 53, yPct: 58, scalePct: 36 },
      { id: "c-lien-r", svgUrl: "/assets/charms/charm-cuon-thu-tet.png", name: "Liễn Cuốn Thư", xPct: 87, yPct: 56, scalePct: 17 },
      { id: "c-bc", svgUrl: "/assets/charms/charm-banh-chung-tet.png", name: "Bánh Chưng & Quạt Tết", xPct: 50, yPct: 84, scalePct: 32 },
    ],
  },
  {
    id: "y_tuong_tre_khoi_nghiep",
    name: "Mành Decor Ý Tưởng Trẻ",
    subtitle: "Hàng rào Hoa Hướng Dương, Liễn Cuốn Thư & Học sinh Khởi Nghiệp",
    summary:
      "Thiết kế đồng bộ từ mẫu thực tế học sinh trường THCS Trung Hội (xã Trung Hội, tỉnh Thái Nguyên): phôi cọ non phối nan vàng, cặp Liễn Cuốn Thư hai bên, cụm Học sinh Sáng Tạo và tiểu cảnh Hàng rào Hoa Hướng Dương nổi 3D.",
    craftOrigin: "Phôi dệt Đồng Thịnh · Bộ Charm Khởi Nghiệp 3D",
    sizeCode: "BLIND_80_120",
    widthCm: 80,
    heightCm: 120,
    baseColor: "YOUNG_PALM",
    bandColor: "NATURAL_STRAW",
    bandStyle: "center",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "NONE",
    motifCode: "HOC_SINH_KHOI_NGHIEP",
    motifColor: "ORIGINAL",
    text: "Ý Tưởng Trẻ\nKhởi Nghiệp Tương Lai",
    textStyle: "banner_foamex",
    fontId: "bevietnam",
    inkColor: "#E01B16",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
    decorCharms: [
      { id: "yt-dao-l", svgUrl: "/assets/charms/charm-dao-tet.png", name: "Cành Đào Tết", xPct: 21, yPct: 11, scalePct: 32, rotationDeg: -8 },
      { id: "yt-dao-r", svgUrl: "/assets/charms/charm-dao-tet.png", name: "Cành Đào Tết", xPct: 79, yPct: 11, scalePct: 32, rotationDeg: 8 },
      { id: "yt-den-l", svgUrl: "/assets/charms/charm-long-den-tet.png", name: "Đèn Lồng Đỏ", xPct: 12, yPct: 26, scalePct: 16 },
      { id: "yt-den-r", svgUrl: "/assets/charms/charm-long-den-tet.png", name: "Đèn Lồng Đỏ", xPct: 88, yPct: 26, scalePct: 16 },
      { id: "yt-lien-l", svgUrl: "/assets/charms/charm-cuon-thu-tet.png", name: "Liễn Cuốn Thư", xPct: 14, yPct: 54, scalePct: 18 },
      { id: "yt-sv", svgUrl: "/assets/charms/charm-sv-startup-vang.svg", name: "Thoi Vàng SV_STARTUP", xPct: 31, yPct: 45, scalePct: 17 },
      { id: "yt-hs", svgUrl: "/assets/charms/charm-hoc-sinh.png", name: "Học Sinh Sáng Tạo", xPct: 52, yPct: 56, scalePct: 40 },
      { id: "yt-lien-r", svgUrl: "/assets/charms/charm-cuon-thu-tet.png", name: "Liễn Cuốn Thư", xPct: 86, yPct: 54, scalePct: 18 },
      { id: "yt-fence", svgUrl: "/assets/charms/charm-hoa-huong-duong.png", name: "Hàng Rào Hoa Hướng Dương", xPct: 50, yPct: 87, scalePct: 86 },
    ],
  },
  {
    id: "son_thuy_an_nhien",
    name: "Mành Decor An Nhiên & Hoa Lá",
    subtitle: "Phôi nan vàng rơm Làng Bầng · Charm Thẻ Phúc & Hoa Lá Hẹ 3D",
    summary:
      "Phôi mành cọ vàng rơm dệt lược gỗ giữ trọn thớ nan ngang, kết hợp Charm Thẻ gỗ chữ Phúc khắc nổi và bó hoa lá hẹ trắng xanh mát cho phòng trà, ban công.",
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
      { id: "c-he", svgUrl: "/assets/charms/charm-hoa-la-he.png", name: "Bó Hoa Lá Hẹ", xPct: 36, yPct: 54, scalePct: 44 },
      { id: "c-phuc", svgUrl: "/assets/charms/charm-the-go-phuc.svg", name: "Thẻ Gỗ Phúc", xPct: 76, yPct: 72, scalePct: 22 },
    ],
  },
  {
    id: "trung_thu_doan_vien",
    name: "Mành Decor Mùa Trung Thu",
    subtitle: "Trăng Rằm Thỏ Ngọc, Đèn Ông Sao & Cá Chép nổi 3D",
    summary:
      "Bộ sưu tập Decor mùa Trăng Rằm: kết hợp huy hiệu gỗ ánh kim Trăng Rằm Thỏ Ngọc, Đèn Ông Sao và Cá Chép trên nền phôi mành cọ mộc (có bản DIY Kit cho học sinh tự gắn).",
    craftOrigin: "Phôi dệt Đồng Thịnh · Bộ Charm Trung Thu 3D",
    sizeCode: "WALL_40_60",
    widthCm: 40,
    heightCm: 60,
    baseColor: "GOLD_HIGHLIGHT",
    bandColor: "NATURAL_STRAW",
    bandStyle: "none",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "NONE",
    motifCode: "TRANG_RAM_THO_NGOC",
    motifColor: "ORIGINAL",
    text: "Đoàn Viên",
    fontId: "playfair",
    inkColor: "#9B3528",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
    decorCharms: [
      { id: "c-trang", svgUrl: "/assets/charms/charm-trung-thu.png", name: "Trăng Rằm Thỏ Ngọc & Đèn Sao", xPct: 42, yPct: 44, scalePct: 52 },
      { id: "c-ca", svgUrl: "/assets/charms/charm-ca-chep-trang.svg", name: "Cá Chép Trông Trăng", xPct: 52, yPct: 78, scalePct: 30 },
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
