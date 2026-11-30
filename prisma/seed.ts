import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminName =
    process.env.ADMIN_NAME?.trim() || "Quản trị Làng nghề Đồng Thịnh";

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "Thiếu ADMIN_EMAIL hoặc ADMIN_PASSWORD trong biến môi trường (.env). Không dùng mật khẩu mặc định trong mã nguồn."
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      fullName: adminName,
    },
    create: {
      email: adminEmail,
      passwordHash,
      fullName: adminName,
      role: "ADMIN",
    },
  });

  const settings = [
    {
      key: "origin_hub",
      valueJson: {
        name: "Làng nghề Mành cọ Làng Bầng — Xã Định Hóa (Đồng Thịnh cũ)",
        address: "Xóm Làng Bầng, xã Định Hóa (xã Đồng Thịnh cũ), tỉnh Thái Nguyên",
        lat: 21.9082,
        lng: 105.6432,
      },
    },
    {
      key: "loom_limits",
      valueJson: {
        minWidthCm: 20,
        maxWidthCm: 200,
        minHeightCm: 20,
        maxHeightCm: 250,
        slatPitchMm: 3,
      },
    },
    {
      key: "shipping_rates",
      valueJson: {
        standardNote:
          "Đóng ống bảo vệ chuẩn; phí ĐVVC thực tế xác nhận sau khi chốt đơn với nghệ nhân.",
        bulkyThresholdCm: 100,
        pickupFee: 0,
      },
    },
    {
      key: "pricing_configs",
      valueJson: {
        basePerM2Vnd: 580000,
        minCraftVnd: 125000,
        stencilAddonVnd: 65000,
        textDecorAddonVnd: 25000,
        platformFeeRate: 0.08,
        attachments: {
          hemp_rope_hanger: 0,
          bottom_tassels: 25000,
          bamboo_chimes: 35000,
          brocade_border: 45000,
          wooden_qr_tag: 15000,
        },
      },
    },
    {
      key: "blocked_words",
      valueJson: {
        words: ["cá độ", "tài xỉu", "nhà cái", "cho vay nặng lãi", "bắn cá đổi thưởng"],
      },
    },
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { valueJson: s.valueJson },
      create: s,
    });
  }

  const materials = [
    // 3 Khổ mẫu phổ thông (khách vẫn có thể nhập Custom W x H cm)
    {
      type: "SIZE",
      code: "A4_DESK",
      name: "Khổ Đan Để Bàn / Treo Góc Trà (21×30 cm)",
      specsJson: {
        widthCm: 21,
        heightCm: 30,
        slatCount: 90,
        stitchCols: 4,
        badge: "Nhỏ gọn mang về",
        description: "Đặt bàn trà, góc làm việc hoặc quà lưu niệm ATK Định Hóa.",
      },
      referencePrice: 125000,
      isActive: true,
      sortOrder: 1,
    },
    {
      type: "SIZE",
      code: "WALL_40_60",
      name: "Khổ Tranh Treo Tường Phòng Khách (40×60 cm)",
      specsJson: {
        widthCm: 40,
        heightCm: 60,
        slatCount: 185,
        stitchCols: 5,
        badge: "Phổ biến nhất",
        description: "Trang trí homestay, quán cà phê, viết thư pháp hoặc tranh ATK.",
      },
      referencePrice: 265000,
      isActive: true,
      sortOrder: 2,
    },
    {
      type: "SIZE",
      code: "BLIND_80_120",
      name: "Khổ Rèm Cửa Sổ & Vách Ngăn (80×120 cm)",
      specsJson: {
        widthCm: 80,
        heightCm: 120,
        slatCount: 380,
        stitchCols: 7,
        badge: "B2B Homestay",
        description: "Che nắng nhẹ, lọc gió mát tự nhiên từ cật cuống lá cọ bánh tẻ.",
      },
      referencePrice: 690000,
      isActive: true,
      sortOrder: 3,
    },
    // 4 Màu nan cọ thảo mộc bản địa
    {
      type: "SLAT_COLOR",
      code: "YOUNG_PALM",
      name: "Xanh cọ non phơi nắng",
      specsJson: {
        hex: "#7C8456",
        secondaryHex: "#9AA16D",
        dyeSource: "Phơi nắng tự nhiên giữ sắc xanh cật cuống cọ bánh tẻ",
      },
      referencePrice: 0,
      isActive: true,
      sortOrder: 1,
    },
    {
      type: "SLAT_COLOR",
      code: "NATURAL_STRAW",
      name: "Vàng rơm mộc truyền thống",
      specsJson: {
        hex: "#C8B87E",
        secondaryHex: "#B5A46A",
        dyeSource: "Phơi 3 nắng sân Làng Bầng ngả vàng óng mộc",
      },
      referencePrice: 0,
      isActive: true,
      sortOrder: 2,
    },
    {
      type: "SLAT_COLOR",
      code: "GOLD_HIGHLIGHT",
      name: "Vàng nan cọ nắng (Dải nhấn)",
      specsJson: {
        hex: "#D6C38B",
        secondaryHex: "#E3D3A3",
        dyeSource: "Chọn nan cọ non già nắng dệt dải băng trang trí",
      },
      referencePrice: 0,
      isActive: true,
      sortOrder: 3,
    },
    {
      type: "SLAT_COLOR",
      code: "INDIGO_HERBAL",
      name: "Chàm thảo mộc Tày/Nùng",
      specsJson: {
        hex: "#3B4D4B",
        secondaryHex: "#2F3F3D",
        dyeSource: "Nhuộm nước lá chàm rừng Định Hóa",
      },
      referencePrice: 15000,
      isActive: true,
      sortOrder: 4,
    },
    {
      type: "SLAT_COLOR",
      code: "RED_CEDAR_PAINTED",
      name: "Nâu gụ sơn mành cổ điển",
      specsJson: {
        hex: "#9E4B2B",
        secondaryHex: "#7D371D",
        dyeSource: "Sơn phủ bóng màu cánh gián trầm chuyên nền vẽ hạc/sen",
      },
      referencePrice: 20000,
      isActive: true,
      sortOrder: 5,
    },
    // 3 Họa tiết khắc gỗ ATK Định Hóa (SVG thật)
    {
      type: "MOTIF",
      code: "DOI_CHE_DINH_HOA",
      name: "Đồi chè & Rừng cọ Định Hóa",
      specsJson: {
        svgUrl: "/stencils/doi-che-rung-co-dinh-hoa.svg",
        culturalOrigin: "Chiến khu ATK Định Hóa — Thái Nguyên",
      },
      referencePrice: 45000,
      isActive: true,
      sortOrder: 1,
    },
    {
      type: "MOTIF",
      code: "DAN_TINH_NHA_SAN",
      name: "Đàn Tính & Nhà sàn mái cọ",
      specsJson: {
        svgUrl: "/stencils/dan-tinh-nha-san-tay.svg",
        culturalOrigin: "Di sản Hát Then Đàn Tính dân tộc Tày/Nùng",
      },
      referencePrice: 55000,
      isActive: true,
      sortOrder: 2,
    },
    {
      type: "MOTIF",
      code: "THO_CAM_HOA_SEN",
      name: "Hoa văn Thổ cẩm & Sen Việt",
      specsJson: {
        svgUrl: "/stencils/tho-cam-hoa-sen-atk.svg",
        culturalOrigin: "Đường diềm quả trám thổ cẩm Đồng Thịnh",
      },
      referencePrice: 45000,
      isActive: true,
      sortOrder: 3,
    },
  ];

  for (const m of materials) {
    await prisma.material.upsert({
      where: { code: m.code },
      update: {
        name: m.name,
        specsJson: m.specsJson,
        referencePrice: m.referencePrice,
        isActive: m.isActive,
        sortOrder: m.sortOrder,
      },
      create: m,
    });
  }

  const aiExamples = [
    {
      slug: "design-tea-room-an-nhien",
      category: "DESIGN_ADVISOR",
      title: "Phòng trà thiền mộc — Thư pháp An Nhiên",
      userPrompt:
        "Phòng trà nhỏ nhìn ra sân vườn, gỗ trầm tối màu, muốn phong cách bình yên thư pháp nhẹ nhàng",
      idealOutputJson: {
        sizeCode: "WALL_40_60",
        widthCm: 40,
        heightCm: 60,
        baseColor: "YOUNG_PALM",
        bandColor: "GOLD_HIGHLIGHT",
        bandStyle: "double",
        woodRail: "DARK_WOOD",
        motifCode: "DOI_CHE_DINH_HOA",
        motifColor: "#2D1F16",
        text: "An Nhiên",
        fontId: "charm",
        inkColor: "#8B261D",
        attachments: ["hemp_rope_hanger", "bottom_tassels", "wooden_qr_tag"],
        rationale:
          "Nan xanh cọ non phối dải vàng nắng tạo cảm giác dịu mắt bên ấm trà; chữ đỏ son nổi bật trên nền thảo mộc.",
      },
      culturalNotes: "Hợp phòng trà Bắc Bộ và quà tặng du lịch ATK Định Hóa.",
      qualityScore: 5,
      positiveVotes: 12,
      negativeVotes: 0,
      isActive: true,
    },
    {
      slug: "design-ancestral-red-cedar",
      category: "DESIGN_ADVISOR",
      title: "Từ đường / Phòng khách truyền thống — Sơn nâu gụ Hoa Sen",
      userPrompt:
        "Treo gian thờ hoặc phòng khách nhà gỗ cổ điển, muốn trang nghiêm, bền màu và có chữ Bình An hoặc Phúc Đức",
      idealOutputJson: {
        sizeCode: "BLIND_80_120",
        widthCm: 80,
        heightCm: 120,
        baseColor: "RED_CEDAR_PAINTED",
        bandColor: "GOLD_HIGHLIGHT",
        bandStyle: "none",
        woodRail: "SMOKED_BROWN",
        motifCode: "THO_CAM_HOA_SEN",
        motifColor: "#F4F1EA",
        text: "Bình An",
        fontId: "playfair",
        inkColor: "#F4F1EA",
        attachments: ["hemp_rope_hanger", "bottom_tassels", "wooden_qr_tag"],
        rationale:
          "Nền nâu gụ cánh gián đồng bộ nội thất gỗ lim/xoan; chữ và họa tiết trắng ngà tương phản rõ ràng.",
      },
      culturalNotes: "Lấy mẫu từ dòng mành vẽ tay truyền thống Đồng Thịnh.",
      qualityScore: 5,
      positiveVotes: 10,
      negativeVotes: 0,
      isActive: true,
    },
    {
      slug: "design-homestay-tay-nung",
      category: "DESIGN_ADVISOR",
      title: "Homestay sinh thái / Nhà sàn Tày Nùng — Chàm Đàn Tính",
      userPrompt:
        "Homestay du lịch cộng đồng Thái Nguyên, trang trí cửa sổ vách ngăn mang bản sắc dân tộc Tày Nùng",
      idealOutputJson: {
        sizeCode: "WALL_40_60",
        widthCm: 40,
        heightCm: 60,
        baseColor: "NATURAL_STRAW",
        bandColor: "INDIGO_HERBAL",
        bandStyle: "double",
        woodRail: "INDIGO_PAINT",
        motifCode: "DAN_TINH_NHA_SAN",
        motifColor: "#3B4D4B",
        text: "Thái Nguyên",
        fontId: "cormorant",
        inkColor: "#2D1F16",
        attachments: ["hemp_rope_hanger", "brocade_border", "bamboo_chimes"],
        rationale:
          "Sắc chàm thảo mộc kết hợp viền thổ cẩm và chuông tre tôn trọn vẹn kiến trúc nhà sàn.",
      },
      culturalNotes: "Tôn vinh di sản Hát Then – Đàn Tính Định Hóa.",
      qualityScore: 5,
      positiveVotes: 9,
      negativeVotes: 0,
      isActive: true,
    },
    {
      slug: "design-cafe-window-sunshade",
      category: "DESIGN_ADVISOR",
      title: "Quán cà phê nắng hướng Tây — Rèm vàng rơm lọc sáng",
      userPrompt:
        "Quán cà phê cần che nắng dịu buổi chiều nhưng vẫn thoáng gió và tạo góc check-in mộc mạc",
      idealOutputJson: {
        sizeCode: "BLIND_80_120",
        widthCm: 80,
        heightCm: 120,
        baseColor: "NATURAL_STRAW",
        bandColor: "YOUNG_PALM",
        bandStyle: "center",
        woodRail: "GOLDEN_BAMBOO",
        motifCode: "DOI_CHE_DINH_HOA",
        motifColor: "#2D1F16",
        text: "Thảnh Thơi",
        fontId: "dancing",
        inkColor: "#3B4D4B",
        attachments: ["hemp_rope_hanger", "wooden_qr_tag"],
        rationale:
          "Khổ 80×120 cm che nắng tốt, dải xanh cọ ở giữa làm điểm nhấn tự nhiên cho quán.",
      },
      culturalNotes: "Tối ưu cho không gian F&B B2B và góc cửa sổ.",
      qualityScore: 5,
      positiveVotes: 8,
      negativeVotes: 0,
      isActive: true,
    },
    {
      slug: "carousel-dong-thinh-heritage",
      category: "CAROUSEL_PROMO",
      title: "Carousel 6 Slide: Từ Rừng Cọ ATK Đến Không Gian Đương Đại",
      userPrompt:
        "Tạo bộ Carousel 6 slide quảng bá du lịch làng nghề Đồng Thịnh và sản phẩm mành cọ Thái Nguyên",
      idealOutputJson: {
        theme: "Heritage Craft meets Modern Living",
        slides: [
          {
            no: 1,
            headline: "Cây cọ ATK Định Hóa kể chuyện mới",
            body: "Từ mái lá nhà sàn 1983 đến tấm mành thủ công giữa phố thị.",
            visual: "Tấm mành cọ xanh non treo bên cửa sổ nắng vàng Thái Nguyên",
          },
          {
            no: 2,
            headline: "9–12 nan dẻo từ một cuống cọ",
            body: "Chẻ tay, phơi 3 nắng sân Làng Bầng, bền bỉ chống mối mọt.",
            visual: "Nghệ nhân ngồi trước khung dệt lược gỗ truyền thống",
          },
          {
            no: 3,
            headline: "Không dùng AI tạo ảnh giả",
            body: "Khách tự phối màu thật, viết thư pháp và ướm Camera lên tường nhà.",
            visual: "Màn hình Studio thiết kế trực tiếp từng nan và dải chỉ dọc",
          },
          {
            no: 4,
            headline: "Phiếu lệnh 1 chạm cho cô chú",
            body: "Hệ thống xuất ảnh từng nan kèm Magic Link chữ to cho xưởng nhận làm.",
            visual: "Phiếu lệnh 1080×1920 rõ ràng trên màn hình Zalo nghệ nhân",
          },
          {
            no: 5,
            headline: "Hành trình ATK Định Hóa – Làng Bầng",
            body: "Ghé Đồi Tỉn Keo, nghe Đàn Tính, thưởng thức cọ ỏm và tự đan mành.",
            visual: "Toàn cảnh bản làng mái cọ xanh ngắt giữa rừng ATK",
          },
          {
            no: 6,
            headline: "Đặt may đo hoặc trải nghiệm ngay",
            body: "Mỗi tấm mành hoàn thiện gắn thẻ gỗ QR lưu danh nghệ nhân.",
            visual: "Thẻ gỗ QR khắc tên xưởng Đồng Thịnh cạnh tách trà Thái Nguyên",
          },
        ],
      },
      culturalNotes: "Chuẩn định dạng 1080×1350 theo skill gemini-carousel.",
      qualityScore: 5,
      positiveVotes: 7,
      negativeVotes: 0,
      isActive: true,
    },
    {
      slug: "infographic-5-steps-palm-blind",
      category: "INFOGRAPHIC_CRAFT",
      title: "Infographic 5 Bước Chế Tác Mành Cọ Làng Bầng",
      userPrompt:
        "Tạo Infographic trực quan quy trình 5 bước làm một tấm mành cọ Đồng Thịnh",
      idealOutputJson: {
        title: "5 Bước Lên Khung Một Tấm Mành Cọ Làng Bầng",
        subtitle: "Xã Đồng Thịnh, Định Hóa, Thái Nguyên",
        steps: [
          {
            step: "01",
            name: "Chọn cuống cọ bánh tẻ",
            detail: "Thu hái cọ đồi đủ tuổi, giữ độ dai tự nhiên không giòn gãy.",
          },
          {
            step: "02",
            name: "Chẻ 9–12 nan & chuốt mịn",
            detail: "Chẻ dọc thành thanh 3 mm, phơi nắng tự nhiên hoặc nhuộm chàm rừng.",
          },
          {
            step: "03",
            name: "Dệt lược gỗ thủ công",
            detail: "Căng cột chỉ dọc trắng ngà, thắt nhịp đều tay từng thanh nan.",
          },
          {
            step: "04",
            name: "Vẽ sơn & Thư pháp bản địa",
            detail: "Sơn nền nâu gụ, vẽ Tùng Hạc, Đồi chè ATK hoặc viết chữ theo yêu cầu.",
          },
          {
            step: "05",
            name: "Kẹp nẹp gỗ & Thẻ QR Di sản",
            detail: "Đóng ống bảo vệ hoặc trao tận tay du khách cùng hồ sơ nghệ nhân.",
          },
        ],
      },
      culturalNotes: "Chuẩn nội dung chuyển sang gemini-infographic 1080×1350.",
      qualityScore: 5,
      positiveVotes: 6,
      negativeVotes: 0,
      isActive: true,
    },
  ];

  for (const ex of aiExamples) {
    await prisma.aiTrainingExample.upsert({
      where: { slug: ex.slug },
      update: {
        category: ex.category,
        title: ex.title,
        userPrompt: ex.userPrompt,
        idealOutputJson: ex.idealOutputJson,
        culturalNotes: ex.culturalNotes,
        qualityScore: ex.qualityScore,
        isActive: ex.isActive,
      },
      create: ex,
    });
  }

  console.log(
    "Seeded Mành Cọ Đồng Thịnh system settings, 11 materials, 6 AI training examples, and admin account."
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
