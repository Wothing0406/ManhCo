export interface VnProvince {
  name: string;
  lat: number;
  lng: number;
  districts: {
    name: string;
    wards: string[];
  }[];
}

export const ORIGIN_HUB_DEFAULT = {
  name: "Làng nghề Mành cọ Làng Bầng — Xã Định Hóa (Đồng Thịnh cũ)",
  address: "Xóm Làng Bầng, xã Định Hóa (xã Đồng Thịnh cũ), tỉnh Thái Nguyên",
  lat: 21.9082,
  lng: 105.6432,
};

export const VN_PROVINCES: VnProvince[] = [
  {
    name: "Thái Nguyên",
    lat: 21.5942,
    lng: 105.8481,
    districts: [
      {
        name: "Xã Định Hóa (Sáp nhập 07/2025 — Đồng Thịnh, Chợ Chu, Phúc Chu, Bảo Linh)",
        wards: [
          "Xóm Làng Bầng (Xã Đồng Thịnh cũ — Làng nghề Mành cọ)",
          "Xóm Co Quân (Xã Đồng Thịnh cũ)",
          "Xóm Ru Nghệ (Xã Đồng Thịnh cũ)",
          "Khu vực Chợ Chu (Trung tâm Xã Định Hóa)",
          "Khu vực Phúc Chu",
          "Khu vực Bảo Linh",
        ],
      },
      {
        name: "Xã Trung Hội (Tỉnh Thái Nguyên)",
        wards: [
          "Quán Vuông — Trung tâm Dịch vụ tổng hợp xã Trung Hội (Điểm OCOP)",
          "Trường THCS Trung Hội",
          "Trung tâm Xã Trung Hội",
        ],
      },
      {
        name: "Xã Phú Đình (ATK Định Hóa)",
        wards: ["Xóm Tỉn Keo", "Xóm Khuôn Tát", "Trung tâm Xã Phú Đình"],
      },
      {
        name: "TP. Thái Nguyên",
        wards: [
          "Phường Hoàng Văn Thụ",
          "Phường Phan Đình Phùng",
          "Phường Quang Trung",
          "Phường Tân Thịnh",
          "Xã Tân Cương",
        ],
      },
      {
        name: "TP. Sông Công",
        wards: ["Phường Mỏ Chè", "Phường Thắng Lợi", "Phường Phố Cò"],
      },
      {
        name: "Huyện Đại Từ",
        wards: ["Thị trấn Hùng Sơn", "Xã La Bằng", "Xã Hoàng Nông"],
      },
    ],
  },
  {
    name: "Hà Nội",
    lat: 21.0285,
    lng: 105.8542,
    districts: [
      {
        name: "Quận Hoàn Kiếm",
        wards: ["Phường Hàng Bạc", "Phường Hàng Gai", "Phường Tràng Tiền"],
      },
      {
        name: "Quận Cầu Giấy",
        wards: ["Phường Dịch Vọng", "Phường Nghĩa Tân", "Phường Yên Hòa"],
      },
      {
        name: "Quận Tây Hồ",
        wards: ["Phường Quảng An", "Phường Bưởi", "Phường Nhật Tân"],
      },
      {
        name: "Huyện Ba Vì",
        wards: ["Xã Tản Lĩnh", "Xã Vân Hòa", "Xã Yên Bài"],
      },
    ],
  },
  {
    name: "TP. Hồ Chí Minh",
    lat: 10.7769,
    lng: 106.7009,
    districts: [
      {
        name: "Quận 1",
        wards: ["Phường Bến Nghé", "Phường Bến Thành", "Phường Đa Kao"],
      },
      {
        name: "Quận 3",
        wards: ["Phường Võ Thị Sáu", "Phường 14", "Phường 12"],
      },
      {
        name: "TP. Thủ Đức",
        wards: ["Phường Thảo Điền", "Phường An Phú", "Phường Linh Trung"],
      },
    ],
  },
  {
    name: "Đà Nẵng",
    lat: 16.0544,
    lng: 108.2022,
    districts: [
      {
        name: "Quận Hải Châu",
        wards: ["Phường Thạch Thang", "Phường Hải Châu 1", "Phường Bình Hiên"],
      },
      {
        name: "Quận Sơn Trà",
        wards: ["Phường An Hải Bắc", "Phường Phước Mỹ", "Phường Thọ Quang"],
      },
    ],
  },
  {
    name: "Tuyên Quang",
    lat: 21.8233,
    lng: 105.218,
    districts: [
      {
        name: "Huyện Sơn Dương",
        wards: ["Xã Tân Trào", "Thị trấn Sơn Dương", "Xã Minh Thanh"],
      },
      {
        name: "TP. Tuyên Quang",
        wards: ["Phường Minh Xuân", "Phường Tân Quang"],
      },
    ],
  },
  {
    name: "Bắc Ninh",
    lat: 21.1861,
    lng: 106.0763,
    districts: [
      {
        name: "TP. Bắc Ninh",
        wards: ["Phường Suối Hoa", "Phường Tiền An", "Phường Kinh Bắc"],
      },
    ],
  },
  {
    name: "Lào Cai",
    lat: 22.4856,
    lng: 103.9707,
    districts: [
      {
        name: "Thị xã Sa Pa",
        wards: ["Phường Sa Pa", "Xã Tả Van", "Xã Bản Hồ"],
      },
    ],
  },
  {
    name: "Hải Phòng",
    lat: 20.8449,
    lng: 106.6881,
    districts: [
      {
        name: "Quận Ngô Quyền",
        wards: ["Phường Lạch Tray", "Phường Máy Tơ", "Phường Cầu Đất"],
      },
    ],
  },
];

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
