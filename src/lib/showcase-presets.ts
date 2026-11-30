import type { SlatColorOption } from "./domain";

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
}

export const HERO_SHOWCASE_PRESETS: FinishedShowcasePreset[] = [
  {
    id: "son_thuy_an_nhien",
    name: "Thủy Mặc Sơn Thủy Định Hóa",
    subtitle: "Tranh thủy mặc vẽ trực tiếp lên nan cật cọ phơi nắng vàng",
    summary:
      "Tác phẩm mành vẽ thủy mặc nhà sàn bên cầu đá, thuyền nan và hoa đào rừng ATK trên nền nan cọ vàng rơm Làng Bầng — giữ trọn thớ nan ngang, cột chỉ trắng ngà và nét thư pháp son đỏ.",
    craftOrigin: "Làng Bầng, xã Đồng Thịnh, huyện Định Hóa",
    sizeCode: "BLIND_80_120",
    widthCm: 80,
    heightCm: 120,
    baseColor: "NATURAL_STRAW",
    bandColor: "GOLD_HIGHLIGHT",
    bandStyle: "none",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "SON_THUY_DINH_HOA",
    motifCode: "DOI_CHE_DINH_HOA",
    motifColor: "#2B2721",
    text: "An Nhiên",
    fontId: "charm",
    inkColor: "#8B261D",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
  },
  {
    id: "doi_che_suong_mai",
    name: "Đồi Chè Sương Mai & Rừng Cọ",
    subtitle: "Xanh cọ non phơi nắng · Thủy mặc đồi chè trung du Thái Nguyên",
    summary:
      "Sắc xanh cọ non mộc mạc hòa cùng bức họa thủy mặc đồi chè sương sớm và hàng cọ cao vùng Định Hóa, thích hợp cho phòng trà thiền, bàn tiếp khách và homestay.",
    craftOrigin: "Hòa quyện sắc lá cọ & thảo mộc tự nhiên",
    sizeCode: "WALL_40_60",
    widthCm: 40,
    heightCm: 60,
    baseColor: "YOUNG_PALM",
    bandColor: "NATURAL_STRAW",
    bandStyle: "none",
    woodRailCode: "SMOKED_BROWN",
    scenicArtworkCode: "DOI_CHE_THAI_NGUYEN",
    motifCode: "DOI_CHE_DINH_HOA",
    motifColor: "#2B2721",
    text: "Thái Nguyên",
    fontId: "cormorant",
    inkColor: "#2B2721",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
  },
  {
    id: "tung_hac_dam_sen",
    name: "Đôi Hạc & Đầm Sen Việt",
    subtitle: "Tranh dân gian sắc màu · Đường nét thanh cao cho không gian trang trọng",
    summary:
      "Bức tranh đôi hạc bạch đứng giữa đầm sen hồng được thấm màu trực tiếp vào thớ nan cọ, phù hợp treo từ đường, phòng khách lớn và sảnh nhà hàng văn hóa.",
    craftOrigin: "Kỹ thuật thấm màu thủy mặc trên mành cọ thủ công",
    sizeCode: "BLIND_80_120",
    widthCm: 80,
    heightCm: 120,
    baseColor: "GOLD_HIGHLIGHT",
    bandColor: "NATURAL_STRAW",
    bandStyle: "none",
    woodRailCode: "DARK_WOOD",
    scenicArtworkCode: "TUNG_HAC_DAM_SEN",
    motifCode: "THO_CAM_HOA_SEN",
    motifColor: "#9B3528",
    text: "Bình An",
    fontId: "playfair",
    inkColor: "#9B3528",
    showTassels: true,
    showBrocade: false,
    showChimes: false,
  },
  {
    id: "dan_tinh_hoa_ban",
    name: "Đàn Tính & Hoa Ban Rừng",
    subtitle: "Văn hóa Tày – Nùng · Viền thổ cẩm & ống chuông tre",
    summary:
      "Khắc họa cây đàn Tính truyền thống dưới cành hoa ban trắng núi đá vôi, viền dải thổ cẩm hai mép cùng đôi ống chuông tre nhẹ nhàng đón gió.",
    craftOrigin: "Di sản Hát Then – Đàn Tính ATK Định Hóa",
    sizeCode: "WALL_40_60",
    widthCm: 40,
    heightCm: 60,
    baseColor: "NATURAL_STRAW",
    bandColor: "GOLD_HIGHLIGHT",
    bandStyle: "none",
    woodRailCode: "INDIGO_PAINT",
    scenicArtworkCode: "DAN_TINH_HOA_BAN",
    motifCode: "DAN_TINH_NHA_SAN",
    motifColor: "#3B4D4B",
    text: "Làng Bầng",
    fontId: "cormorant",
    inkColor: "#2B2721",
    showTassels: false,
    showBrocade: true,
    showChimes: true,
  },
];
