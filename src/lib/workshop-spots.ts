export const WORKSHOP_PACKAGES = [
  { code: "MINI_HANDS_ON", label: "Trải nghiệm đan & vẽ mành mini 2 giờ" },
  { code: "HALF_DAY_TOUR", label: "Nửa ngày trải nghiệm làm mành & nghe chuyện làng nghề" },
  { code: "GROUP_SCHOOL_TEAM", label: "Đoàn trường học / tập thể theo yêu cầu" },
] as const;

export interface ReferenceVillageCluster {
  id: string;
  name: string;
  commune: string;
  lat: number;
  lng: number;
  imageUrl: string;
  craftHighlight: string;
  description: string;
  isConnected: false;
}

/**
 * Geographic craft-village reference points in Đồng Thịnh, Định Hóa, Thái Nguyên.
 * Non-connected reference nodes appear on the overview map with heritage info only;
 * they are NOT searchable as bookable workshops and do NOT accept online bookings.
 */
export const REFERENCE_CRAFT_VILLAGES: ReferenceVillageCluster[] = [
  {
    id: "village-lang-bang",
    name: "Cụm Làng Nghề Làng Bầng",
    commune: "Xóm Làng Bầng, Xã Định Hóa (Đồng Thịnh cũ), Thái Nguyên",
    lat: 21.9082,
    lng: 105.6432,
    imageUrl: "/images/heritage/thai-nguyen-tea-palm-banner.jpg",
    craftHighlight: "Nghề chẻ cật cuống cọ từ thập niên 1980 (Công nhận làng nghề 2013)",
    description:
      "Cái nôi nghề đan mành cọ tại Đồng Thịnh (nay thuộc xã Định Hóa). Nghệ nhân tuyển chọn cuống lá cọ bánh tẻ, róc gai, vót nan đều tay và phơi nắng sân làng trước khi dệt bằng chỉ dù.",
    isConnected: false,
  },
  {
    id: "village-co-quan",
    name: "Làng Nghề Xóm Co Quân",
    commune: "Xóm Co Quân, Xã Định Hóa (Đồng Thịnh cũ), Thái Nguyên",
    lat: 21.9114,
    lng: 105.6468,
    imageUrl: "/images/heritage/tay-nung-brocade-dan-tinh.jpg",
    craftHighlight: "Vùng nguyên liệu cọ vùng cao & dệt thổ cẩm Tày Nùng",
    description:
      "Khu vực đồi cọ và hộ làm nan cật truyền thống kết hợp giao lưu văn hóa Hát Then – Đàn Tính người Tày Nùng.",
    isConnected: false,
  },
  {
    id: "village-ru-nghe",
    name: "Điểm Văn Hóa Xóm Ru Nghệ",
    commune: "Xóm Ru Nghệ, Xã Định Hóa (Đồng Thịnh cũ), Thái Nguyên",
    lat: 21.9048,
    lng: 105.6386,
    imageUrl: "/images/heritage/lang-bang-dinh-hoa-aerial.jpg",
    craftHighlight: "Tuyến tham quan làng nghề hướng ra đồi chè ATK",
    description:
      "Cụm dân cư ven tuyến vào khu di tích ATK Định Hóa, nơi bảo tồn quy trình phơi nan cọ vàng rơm tự nhiên.",
    isConnected: false,
  },
];
