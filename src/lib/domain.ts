export interface SizePreset {
  code: "A4_DESK" | "WALL_40_60" | "BLIND_80_120" | "CUSTOM";
  name: string;
  widthCm: number;
  heightCm: number;
  referencePrice: number;
  badge: string;
  description: string;
}

export interface SlatColorOption {
  code:
    | "YOUNG_PALM"
    | "NATURAL_STRAW"
    | "GOLD_HIGHLIGHT"
    | "INDIGO_HERBAL"
    | "RED_CEDAR_PAINTED";
  name: string;
  hex: string;
  secondaryHex: string;
  dyeSource: string;
  addonPrice: number;
}

export interface WoodRailOption {
  code: "DARK_WOOD" | "GOLDEN_BAMBOO" | "SMOKED_BROWN" | "INDIGO_PAINT";
  name: string;
  hex: string;
  grainHex: string;
}

export interface AttachmentOption {
  code:
    | "hemp_rope_hanger"
    | "bottom_tassels"
    | "bamboo_chimes"
    | "brocade_border"
    | "wooden_qr_tag";
  name: string;
  description: string;
  addonPrice: number;
}

export type MotifCategory = "tet" | "trungthu" | "hoala" | "hoavan";

export interface MotifOption {
  code: string;
  name: string;
  svgUrl: string;
  culturalOrigin: string;
  addonPrice: number;
  kind?: "charm" | "pattern";
  category?: MotifCategory;
  defaultColor?: string;
}

export interface InkColorOption {
  name: string;
  hex: string;
}

export interface FontStyleOption {
  id: "charm" | "dancing" | "playfair" | "cormorant" | "bevietnam";
  label: string;
  group: string;
  cssFamily: string;
}

export const LOOM_LIMITS = {
  minWidthCm: 20,
  maxWidthCm: 200,
  minHeightCm: 20,
  maxHeightCm: 250,
  slatPitchMm: 3.1,
};

export const PRESET_SIZES: SizePreset[] = [
  {
    code: "A4_DESK",
    name: "Khổ Đan Để Bàn / Góc Trà (21×30 cm)",
    widthCm: 21,
    heightCm: 30,
    referencePrice: 125000,
    badge: "Nhỏ gọn mang về",
    description: "Quà tặng du lịch ATK Định Hóa, để bàn làm việc hoặc góc thưởng trà.",
  },
  {
    code: "WALL_40_60",
    name: "Khổ Tranh Treo Tường (40×60 cm)",
    widthCm: 40,
    heightCm: 60,
    referencePrice: 265000,
    badge: "Phổ biến nhất",
    description: "Viết thư pháp, treo tranh phong cảnh Tày/Nùng cho homestay & quán cà phê.",
  },
  {
    code: "BLIND_80_120",
    name: "Khổ Rèm Cửa Sổ & Vách Ngăn (80×120 cm)",
    widthCm: 80,
    heightCm: 120,
    referencePrice: 690000,
    badge: "May đo B2B",
    description: "Che nắng dịu, thông gió tự nhiên từ cật cuống lá cọ bánh tẻ Làng Bầng.",
  },
];

export const SLAT_COLORS: SlatColorOption[] = [
  {
    code: "YOUNG_PALM",
    name: "Xanh cọ non phơi nắng",
    hex: "#7C8456",
    secondaryHex: "#9AA16D",
    dyeSource: "Cật cuống lá cọ bánh tẻ phơi tự nhiên",
    addonPrice: 0,
  },
  {
    code: "NATURAL_STRAW",
    name: "Vàng rơm mộc Làng Bầng",
    hex: "#C8B87E",
    secondaryHex: "#B5A46A",
    dyeSource: "Phơi 3 nắng sân làng ngả vàng rơm",
    addonPrice: 0,
  },
  {
    code: "GOLD_HIGHLIGHT",
    name: "Vàng nan cọ nắng (Dải nhấn)",
    hex: "#D6C38B",
    secondaryHex: "#E3D3A3",
    dyeSource: "Dải nan chọn lọc sáng màu dệt viền",
    addonPrice: 0,
  },
  {
    code: "INDIGO_HERBAL",
    name: "Chàm thảo mộc Tày/Nùng",
    hex: "#3B4D4B",
    secondaryHex: "#2F3F3D",
    dyeSource: "Nhuộm lá chàm rừng Định Hóa",
    addonPrice: 15000,
  },
  {
    code: "RED_CEDAR_PAINTED",
    name: "Nâu gụ sơn mành cổ điển",
    hex: "#9E4B2B",
    secondaryHex: "#7D371D",
    dyeSource: "Sơn phủ bóng màu cánh gián trầm chuyên nền vẽ hạc/sen",
    addonPrice: 20000,
  },
];

export const WOOD_RAILS: WoodRailOption[] = [
  {
    code: "DARK_WOOD",
    name: "Gỗ trầm vùng cao",
    hex: "#3D2B1F",
    grainHex: "#2A1C13",
  },
  {
    code: "GOLDEN_BAMBOO",
    name: "Tre vàng mộc",
    hex: "#C8AC6B",
    grainHex: "#9E8245",
  },
  {
    code: "SMOKED_BROWN",
    name: "Nâu hun khói bếp",
    hex: "#6E4F3A",
    grainHex: "#4D3526",
  },
  {
    code: "INDIGO_PAINT",
    name: "Nẹp sơn chàm",
    hex: "#3B4D4B",
    grainHex: "#253331",
  },
];

export const ATTACHMENTS: AttachmentOption[] = [
  {
    code: "hemp_rope_hanger",
    name: "Dây treo thừng đay bện",
    description: "Dây thừng đay mộc buộc sẵn ở thanh nẹp trên",
    addonPrice: 0,
  },
  {
    code: "bottom_tassels",
    name: "Tua rua chỉ đay / thổ cẩm",
    description: "Tua rua rủ ở thanh nẹp dưới tăng dáng cổ điển",
    addonPrice: 25000,
  },
  {
    code: "bamboo_chimes",
    name: "Ống chuông tre góc dưới",
    description: "Đôi ống tre nhỏ gõ nhẹ khi gió thoảng qua cửa sổ",
    addonPrice: 35000,
  },
  {
    code: "brocade_border",
    name: "Nẹp viền thổ cẩm Tày/Nùng",
    description: "Dải vải dệt thổ cẩm viền 2 mép trái phải tấm mành",
    addonPrice: 45000,
  },
  {
    code: "wooden_qr_tag",
    name: "Thẻ gỗ ấn triện & QR Hộ chiếu",
    description: "Thẻ gỗ khắc tên riêng + mã QR truy xuất nghệ nhân",
    addonPrice: 15000,
  },
];

export interface ScenicArtworkOption {
  code: string;
  name: string;
  imageUrl: string;
  originNote: string;
  recommendedText: string;
  recommendedBandColor: SlatColorOption["code"];
}

export const SCENIC_ARTWORKS: ScenicArtworkOption[] = [
  {
    code: "BE_CUOI_RONG",
    name: "Bé Cưỡi Rồng Dân Gian (Nét Mực Đen Đỏ)",
    imageUrl: "/images/artworks/be-cuoi-rong-dan-gian.png",
    originNote: "Tranh khắc nét dân gian Việt Nam kết hợp triện chữ đỏ, thấm đẹp trên nan rơm & cọ non",
    recommendedText: "Cát Tường",
    recommendedBandColor: "RED_CEDAR_PAINTED",
  },
  {
    code: "SON_THUY_DINH_HOA",
    name: "Sơn Thủy Nhà Sàn & Hoa Đào Định Hóa",
    imageUrl: "/images/artworks/son-thuy-dinh-hoa.jpg",
    originNote: "Bức thủy mặc nhà sàn bên cầu đá và cành đào rừng ATK",
    recommendedText: "An Nhiên",
    recommendedBandColor: "NATURAL_STRAW",
  },
  {
    code: "DOI_CHE_THAI_NGUYEN",
    name: "Đồi Chè Sương Mai & Rừng Cọ",
    imageUrl: "/images/artworks/doi-che-thai-nguyen.jpg",
    originNote: "Đồi chè xanh ngát xen tán cọ Làng Bầng dưới sương sớm",
    recommendedText: "Thái Nguyên",
    recommendedBandColor: "YOUNG_PALM",
  },
  {
    code: "TUNG_HAC_DAM_SEN",
    name: "Đôi Hạc Bạch & Đầm Sen Việt",
    imageUrl: "/images/artworks/tung-hac-dam-sen.jpg",
    originNote: "Tranh dân gian họa đôi hạc thanh cao giữa đầm sen nở",
    recommendedText: "Bình An",
    recommendedBandColor: "GOLD_HIGHLIGHT",
  },
  {
    code: "DAN_TINH_HOA_BAN",
    name: "Đàn Tính & Hoa Ban Rừng Việt Bắc",
    imageUrl: "/images/artworks/dan-tinh-hoa-ban.jpg",
    originNote: "Cây đàn Tính Tày – Nùng dưới tán hoa ban trắng núi đá",
    recommendedText: "Hát Then",
    recommendedBandColor: "NATURAL_STRAW",
  },
];

export const MOTIFS: MotifOption[] = [
  // === 1. BỘ CHARM DECOR NỔI 3D VẬT LÝ (public/assets/charms/*.png & *.svg) ===
  {
    code: "CANH_DAO_TET",
    name: "Charm Cành Đào Phai Tết",
    svgUrl: "/assets/charms/charm-dao-tet.png",
    culturalOrigin: "Decor Tết · Cành đào bích cắt bế Foamex nổi 3D sơn sắc nét",
    addonPrice: 45000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "CANH_MAI_VANG_TET",
    name: "Charm Cành Mai Vàng Tài Lộc",
    svgUrl: "/assets/charms/charm-mai-vang.png",
    culturalOrigin: "Decor Tết · Cành mai vàng rực cắt bế nổi 3D gắn nan cọ",
    addonPrice: 45000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "LONG_DEN_TET_DO",
    name: "Charm Đèn Lồng Đỏ & Đồng Tiền",
    svgUrl: "/assets/charms/charm-long-den-tet.png",
    culturalOrigin: "Decor Tết · Đèn lồng đỏ tua rua nổi 3D treo hai bên góc mành",
    addonPrice: 40000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "BANH_CHUNG_PHAO_TET",
    name: "Charm Bánh Chưng, Quạt Đỏ & Dưa Hấu",
    svgUrl: "/assets/charms/charm-banh-chung-tet.png",
    culturalOrigin: "Decor Tết · Cụm phù điêu bánh chưng xanh, quạt giấy và bao lì xì nổi 3D",
    addonPrice: 45000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "DEN_ONG_SAO",
    name: "Charm Đèn Ông Sao Trung Thu",
    svgUrl: "/assets/charms/charm-den-ong-sao.svg",
    culturalOrigin: "Mùa Trung Thu · Đèn ông sao viền tre 5 cánh rước trăng",
    addonPrice: 40000,
    kind: "charm",
    category: "trungthu",
    defaultColor: "ORIGINAL",
  },
  {
    code: "TRANG_RAM_THO_NGOC",
    name: "Charm Trăng Rằm, Thỏ Ngọc & Đèn Sao",
    svgUrl: "/assets/charms/charm-trung-thu.png",
    culturalOrigin: "Mùa Trung Thu · Huy hiệu gỗ vàng ánh kim nổi 3D đêm rằm đoàn viên",
    addonPrice: 50000,
    kind: "charm",
    category: "trungthu",
    defaultColor: "ORIGINAL",
  },
  {
    code: "CA_CHEP_TRONG_TRANG",
    name: "Charm Đèn Cá Chép Trông Trăng",
    svgUrl: "/assets/charms/charm-ca-chep-trang.svg",
    culturalOrigin: "Mùa Trung Thu · Phù điêu cá chép đỏ gợn sóng đêm rằm",
    addonPrice: 45000,
    kind: "charm",
    category: "trungthu",
    defaultColor: "ORIGINAL",
  },
  {
    code: "HOA_CANH_LA_HE",
    name: "Charm Bó Hoa & Cành Lá Hẹ",
    svgUrl: "/assets/charms/charm-hoa-la-he.png",
    culturalOrigin: "Hoa cành tự nhiên · Bó hoa lá hẹ trắng tinh khôi cắt bế nổi 3D",
    addonPrice: 40000,
    kind: "charm",
    category: "hoala",
    defaultColor: "ORIGINAL",
  },
  {
    code: "CUM_HOA_CUC_CANH_LA",
    name: "Charm Đóa Hoa Cúc & Lá Thu",
    svgUrl: "/assets/charms/charm-hoa-cuc-thu.svg",
    culturalOrigin: "Hoa cành tự nhiên · Thẻ gỗ vòm gắn hoa cúc vàng nổi khối",
    addonPrice: 40000,
    kind: "charm",
    category: "hoala",
    defaultColor: "ORIGINAL",
  },
  {
    code: "THE_GO_CHU_PHUC",
    name: "Charm Thẻ Gỗ Ấn Triện Phúc",
    svgUrl: "/assets/charms/charm-the-go-phuc.svg",
    culturalOrigin: "Gỗ khắc & May mắn · Thẻ gỗ chữ nhật gắn tua rua đỏ treo mành",
    addonPrice: 35000,
    kind: "charm",
    category: "hoavan",
    defaultColor: "ORIGINAL",
  },
  {
    code: "KHANH_CHU_THOI_TET",
    name: "Charm Khánh Thoi Đỏ Xuân Tết",
    svgUrl: "/assets/charms/charm-khanh-tet-do.svg",
    culturalOrigin: "Decor Tết · Thẻ thoi đỏ viền vàng treo đối xứng hai bên mành",
    addonPrice: 35000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "KHANH_VANG_SV_STARTUP",
    name: "Charm Thoi Vàng Khởi Nghiệp",
    svgUrl: "/assets/charms/charm-sv-startup-vang.svg",
    culturalOrigin: "Decor Sự Kiện / Trường Học · Huy hiệu thoi vàng nổi 3D",
    addonPrice: 35000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "CHU_CUON_THU_TET",
    name: "Charm Liễn Cuốn Thư Đỏ Vàng",
    svgUrl: "/assets/charms/charm-cuon-thu-tet.png",
    culturalOrigin: "Decor Tết / Thư Pháp · Liễn cuốn thư gấm đỏ viền vàng nổi 3D",
    addonPrice: 45000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },
  {
    code: "HOA_HUONG_DUONG_HANG_RAO",
    name: "Charm Hàng Rào & Hoa Hướng Dương",
    svgUrl: "/assets/charms/charm-hoa-huong-duong.png",
    culturalOrigin: "Hoa cành tự nhiên · Tiểu cảnh hàng rào trắng & hướng dương rực rỡ nổi 3D",
    addonPrice: 45000,
    kind: "charm",
    category: "hoala",
    defaultColor: "ORIGINAL",
  },
  {
    code: "HOC_SINH_KHOI_NGHIEP",
    name: "Charm Học Sinh Sáng Tạo & Tên Lửa",
    svgUrl: "/assets/charms/charm-hoc-sinh.png",
    culturalOrigin: "Decor Trường Học · Học sinh khăn quàng đỏ sáng tạo khởi nghiệp nổi 3D",
    addonPrice: 50000,
    kind: "charm",
    category: "tet",
    defaultColor: "ORIGINAL",
  },

  // === 2. HỌA TIẾT VẼ MỰC & HOA VĂN TRUYỀN THỐNG (public/assets/patterns & /stencils) ===
  {
    code: "HOA_VAN_DAY_LEO_TAY",
    name: "Hoa Văn Dây Leo & Quả Trám Cổ",
    svgUrl: "/assets/patterns/hoa-van-day-leo.svg",
    culturalOrigin: "Hoa văn vẽ nét · Khung đối xứng viền mành cọ",
    addonPrice: 40000,
    kind: "pattern",
    category: "hoavan",
    defaultColor: "#2D1F16",
  },
  {
    code: "DOI_CHE_DINH_HOA",
    name: "Đồi chè & Rừng cọ Định Hóa",
    svgUrl: "/stencils/doi-che-rung-co-dinh-hoa.svg",
    culturalOrigin: "Họa tiết vẽ nét · Chiến khu ATK Định Hóa — Thái Nguyên",
    addonPrice: 45000,
    kind: "pattern",
    category: "hoavan",
  },
  {
    code: "DAN_TINH_NHA_SAN",
    name: "Đàn Tính & Nhà sàn mái cọ",
    svgUrl: "/stencils/dan-tinh-nha-san-tay.svg",
    culturalOrigin: "Họa tiết vẽ nét · Di sản Hát Then Đàn Tính dân tộc Tày/Nùng",
    addonPrice: 55000,
    kind: "pattern",
    category: "hoavan",
  },
  {
    code: "THO_CAM_HOA_SEN",
    name: "Hoa văn Thổ cẩm & Sen Việt",
    svgUrl: "/stencils/tho-cam-hoa-sen-atk.svg",
    culturalOrigin: "Hoa văn vẽ nét · Đường diềm quả trám thổ cẩm Đồng Thịnh",
    addonPrice: 45000,
    kind: "pattern",
    category: "hoavan",
  },
  {
    code: "TRONG_DONG_DONG_SON",
    name: "Trống Đồng Đông Sơn (Mặt trời & Chim Lạc)",
    svgUrl: "/assets/patterns/trong-dong-dong-son.svg",
    culturalOrigin: "Hoa văn vẽ nét · Di sản Đông Sơn Việt Nam",
    addonPrice: 60000,
    kind: "pattern",
    category: "hoavan",
  },
  {
    code: "CHIM_LAC_VIET",
    name: "Chim Lạc Tung Cánh",
    svgUrl: "/assets/patterns/chim-lac-viet.svg",
    culturalOrigin: "Họa tiết vẽ nét · Biểu tượng Chim Lạc văn hóa Lạc Việt",
    addonPrice: 45000,
    kind: "pattern",
    category: "hoavan",
  },
  {
    code: "HOA_SEN_THANH_CAO",
    name: "Đóa Sen Thủy Mặc Nét Mực",
    svgUrl: "/assets/patterns/hoa-sen-thanh-cao.svg",
    culturalOrigin: "Họa tiết vẽ nét · Khắc nét hoa sen truyền thống Việt",
    addonPrice: 40000,
    kind: "pattern",
    category: "hoala",
    defaultColor: "#8B261D",
  },
  {
    code: "CANH_TRUC_QUAN_TU",
    name: "Cành Trúc & Lá Tre Thủy Mặc",
    svgUrl: "/assets/patterns/canh-truc-quan-tu.svg",
    culturalOrigin: "Họa tiết vẽ nét · Trúc quân tử phòng trà",
    addonPrice: 40000,
    kind: "pattern",
    category: "hoala",
    defaultColor: "#4A5D23",
  },
  {
    code: "VAN_MAY_CO_TRUYEN",
    name: "Áng Mây Cổ Truyền",
    svgUrl: "/assets/patterns/van-may-co-truyen.svg",
    culturalOrigin: "Hoa văn vẽ nét · Đường vân mây lành kiến trúc cổ",
    addonPrice: 35000,
    kind: "pattern",
    category: "hoavan",
  },
];

export const CHARM_ITEMS = MOTIFS.filter((m) => m.kind === "charm");
export const PAINTED_PATTERN_ITEMS = MOTIFS.filter((m) => m.kind !== "charm");

export const INK_COLORS: InkColorOption[] = [
  { name: "Nâu gỗ trầm", hex: "#2D1F16" },
  { name: "Đỏ son ấn triện", hex: "#8B261D" },
  { name: "Chàm xanh Tày/Nùng", hex: "#3B4D4B" },
  { name: "Vàng đồng cổ", hex: "#B8860B" },
  { name: "Xanh lá cọ đậm", hex: "#4A5D23" },
  { name: "Trắng ngà chỉ đan", hex: "#F4F1EA" },
];

export const FONT_STYLES: FontStyleOption[] = [
  {
    id: "charm",
    label: "Thư pháp Charm",
    group: "Thư pháp nét cọ",
    cssFamily: "'Charm', cursive",
  },
  {
    id: "dancing",
    label: "Mềm mại Dancing",
    group: "Thư pháp nét cọ",
    cssFamily: "'Dancing Script', cursive",
  },
  {
    id: "playfair",
    label: "Di sản Playfair",
    group: "Cổ điển khắc gỗ",
    cssFamily: "'Playfair Display', Georgia, serif",
  },
  {
    id: "cormorant",
    label: "Thư tịch Newsreader",
    group: "Cổ điển sách họa",
    cssFamily: "'Newsreader', Georgia, serif",
  },
  {
    id: "bevietnam",
    label: "Hiện đại Be Vietnam",
    group: "Bảng hiệu rõ nét",
    cssFamily: "'Be Vietnam Pro', sans-serif",
  },
];

export type AssemblyKitMode = "DIY_KIT" | "PRE_ASSEMBLED";

export type WorkshopAvailabilityStatus =
  | "ACTIVE"
  | "OUT_OF_MATERIAL"
  | "OVERLOADED";

export type WorkshopCapSizeCode =
  | "A4_DESK"
  | "WALL_40_60"
  | "BLIND_80_120"
  | "CUSTOM";

export const ASSEMBLY_MODE_OPTIONS: Array<{
  code: AssemblyKitMode;
  label: string;
  shortLabel: string;
  description: string;
  addonPrice: number;
}> = [
  {
    code: "DIY_KIT",
    label: "Bộ Kit Tự Tay Gắn (DIY Craft Kit)",
    shortLabel: "Kit tự gắn tại nhà (+0đ)",
    description:
      "Giao phôi mành cọ dệt trơn từ xưởng + túi phụ kiện decor 3D cắt sẵn + keo chuyên dụng + hướng dẫn đặt charm.",
    addonPrice: 0,
  },
  {
    code: "PRE_ASSEMBLED",
    label: "Đội Ngũ Gắn Hoàn Thiện Sẵn",
    shortLabel: "Đội ngũ gắn sẵn (+35.000đ)",
    description:
      "Đội ngũ xử lý và gắn cố định toàn bộ phụ kiện nổi 3D đúng vị trí bản thiết kế trước khi giao tận tay.",
    addonPrice: 35000,
  },
];

export const DEFAULT_WORKSHOP_COLOR_CODES: SlatColorOption["code"][] = [
  "YOUNG_PALM",
  "NATURAL_STRAW",
  "GOLD_HIGHLIGHT",
  "INDIGO_HERBAL",
  "RED_CEDAR_PAINTED",
];

export const DEFAULT_WORKSHOP_SIZE_CODES: WorkshopCapSizeCode[] = [
  "A4_DESK",
  "WALL_40_60",
  "BLIND_80_120",
  "CUSTOM",
];

export const WORKSHOP_AVAILABILITY_LABELS: Record<
  WorkshopAvailabilityStatus,
  string
> = {
  ACTIVE: "Đang nhận đơn",
  OUT_OF_MATERIAL: "Thiếu nguyên liệu nan",
  OVERLOADED: "Quá tải đơn",
};

export function getAssemblyAddonPrice(mode?: string | null): number {
  return mode === "PRE_ASSEMBLED" ? 35000 : 0;
}

export interface SlatRun {
  fromSlat: number;
  toSlat: number;
  count: number;
  colorCode: SlatColorOption["code"];
  colorName: string;
  hex: string;
}

export function computeBlindMetrics(widthCm: number, heightCm: number) {
  const clampedW = Math.max(
    LOOM_LIMITS.minWidthCm,
    Math.min(LOOM_LIMITS.maxWidthCm, Math.round(widthCm))
  );
  const clampedH = Math.max(
    LOOM_LIMITS.minHeightCm,
    Math.min(LOOM_LIMITS.maxHeightCm, Math.round(heightCm))
  );
  const slatCount = Math.max(12, Math.round((clampedH * 10) / 3.1));
  const stitchCols = Math.max(4, Math.min(18, Math.round(clampedW / 10) + 2));
  return { widthCm: clampedW, heightCm: clampedH, slatCount, stitchCols };
}

export function buildSlatRle(
  slatColors: SlatColorOption["code"][]
): SlatRun[] {
  if (slatColors.length === 0) return [];
  const colorMap = new Map(SLAT_COLORS.map((c) => [c.code, c]));
  const runs: SlatRun[] = [];
  let startIdx = 0;
  let current = slatColors[0];

  for (let i = 1; i <= slatColors.length; i++) {
    if (i === slatColors.length || slatColors[i] !== current) {
      const meta = colorMap.get(current) ?? SLAT_COLORS[0];
      runs.push({
        fromSlat: startIdx + 1,
        toSlat: i,
        count: i - startIdx,
        colorCode: meta.code,
        colorName: meta.name,
        hex: meta.hex,
      });
      startIdx = i;
      if (i < slatColors.length) {
        current = slatColors[i];
      }
    }
  }
  return runs;
}

export function estimateReferenceCraftPrice(params: {
  sizeCode: string;
  widthCm: number;
  heightCm: number;
  hasStencil: boolean;
  hasTextDecor: boolean;
  usesIndigoSlat: boolean;
  attachments: string[];
  assemblyMode?: AssemblyKitMode | string;
}): number {
  const preset = PRESET_SIZES.find((s) => s.code === params.sizeCode);
  let base = preset
    ? preset.referencePrice
    : Math.max(
        125000,
        Math.round(((params.widthCm * params.heightCm) / 10000) * 580000)
      );
  if (params.hasStencil) base += 65000;
  if (params.hasTextDecor) base += 25000;
  if (params.usesIndigoSlat) base += 15000;
  base += getAssemblyAddonPrice(params.assemblyMode);

  for (const attCode of params.attachments) {
    const att = ATTACHMENTS.find((a) => a.code === attCode);
    if (att) base += att.addonPrice;
  }
  // Round nicely to nearest 5,000 VND
  return Math.round(base / 5000) * 5000;
}

export function estimateWorkshopPrice(params: {
  basePricePerSqm?: number;
  stencilSurcharge?: number;
  sizeCode: string;
  widthCm: number;
  heightCm: number;
  hasStencil: boolean;
  hasTextDecor: boolean;
  usesIndigoSlat: boolean;
  attachments: string[];
  assemblyMode?: AssemblyKitMode | string;
}): number {
  const rate = params.basePricePerSqm && params.basePricePerSqm > 0 ? params.basePricePerSqm : 780000;
  const stencilFee =
    typeof params.stencilSurcharge === "number" && params.stencilSurcharge >= 0
      ? params.stencilSurcharge
      : 65000;
  const areaSqm = (params.widthCm * params.heightCm) / 10000;
  let base = Math.max(125000, Math.round(areaSqm * rate));
  if (params.hasStencil) base += stencilFee;
  if (params.hasTextDecor) base += 25000;
  if (params.usesIndigoSlat) base += 15000;
  base += getAssemblyAddonPrice(params.assemblyMode);
  for (const attCode of params.attachments) {
    const att = ATTACHMENTS.find((a) => a.code === attCode);
    if (att) base += att.addonPrice;
  }
  return Math.round(base / 5000) * 5000;
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

/**
 * Smart automatic placement when a buyer clicks "+ Gắn Charm" from the asset warehouse,
 * so corner blossoms, hanging lanterns/scrolls, bottom borders, and hero clusters snap into clean positions.
 */
export function getSmartCharmPlacement(
  code: string,
  existing: Array<{ code?: string; xPct: number; yPct: number }>
): { xPct: number; yPct: number; scalePct: number; rotationDeg: number } {
  const sameCount = existing.filter((m) => m.code === code).length;
  switch (code) {
    case "CANH_DAO_TET":
    case "CANH_MAI_VANG_TET":
      return sameCount % 2 === 0
        ? { xPct: 22, yPct: 12, scalePct: 34, rotationDeg: -8 }
        : { xPct: 78, yPct: 12, scalePct: 34, rotationDeg: 8 };
    case "LONG_DEN_TET_DO":
    case "KHANH_CHU_THOI_TET":
      return sameCount % 2 === 0
        ? { xPct: 13, yPct: 28, scalePct: 17, rotationDeg: 0 }
        : { xPct: 87, yPct: 28, scalePct: 17, rotationDeg: 0 };
    case "CHU_CUON_THU_TET":
      return sameCount % 2 === 0
        ? { xPct: 14, yPct: 57, scalePct: 18, rotationDeg: 0 }
        : { xPct: 86, yPct: 57, scalePct: 18, rotationDeg: 0 };
    case "HOA_HUONG_DUONG_HANG_RAO":
      return { xPct: 50, yPct: 88, scalePct: 86, rotationDeg: 0 };
    case "BANH_CHUNG_PHAO_TET":
      return { xPct: 50, yPct: 84, scalePct: 34, rotationDeg: 0 };
    case "HOC_SINH_KHOI_NGHIEP":
      return { xPct: 50, yPct: 56, scalePct: 40, rotationDeg: 0 };
    case "TRANG_RAM_THO_NGOC":
      return { xPct: 44, yPct: 42, scalePct: 50, rotationDeg: 0 };
    case "DEN_ONG_SAO":
      return { xPct: 74, yPct: 52, scalePct: 26, rotationDeg: 0 };
    case "CA_CHEP_TRONG_TRANG":
      return { xPct: 50, yPct: 78, scalePct: 30, rotationDeg: 0 };
    case "KHANH_VANG_SV_STARTUP":
      return { xPct: 30, yPct: 46, scalePct: 18, rotationDeg: 0 };
    case "THE_GO_CHU_PHUC":
      return { xPct: 76, yPct: 72, scalePct: 22, rotationDeg: 0 };
    case "HOA_CANH_LA_HE":
    case "CUM_HOA_CUC_CANH_LA":
      return { xPct: 36, yPct: 54, scalePct: 42, rotationDeg: 0 };
    default: {
      const idx = existing.length;
      return {
        xPct: Math.max(20, Math.min(80, 50 + (idx % 3) * 14 - 14)),
        yPct: Math.max(20, Math.min(78, 36 + (idx % 3) * 16)),
        scalePct: 34,
        rotationDeg: 0,
      };
    }
  }
}
