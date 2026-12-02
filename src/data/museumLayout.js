export const ROOMS = [
  {
    id: 'main_hall',
    name: 'Sảnh Chính — Khởi Nguyên',
    shortName: 'Sảnh Chính',
    era: 'Di sản Văn hóa & Lịch sử Việt Nam',
    bounds: { minX: -14, maxX: 14, minZ: 16, maxZ: 40, height: 12.5 },
    spawn: { x: 0, z: 36.2, yaw: 0 },
    palette: {
      wall: 0x4d3021,
      trim: 0xd4a448,
      floor: 0x39281d,
      ceiling: 0x2c1d14,
      accent: 0x91221c,
      ambient: 0xffe9c8,
      ambientIntensity: 0.78,
      spotColor: 0xffe3b0
    },
    portals: [
      { wall: 'west', center: 27, width: 6, height: 5.2, label: 'GIAN 1: CÁCH MẠNG THÁNG 8 (1945) →', to: 'gian_1' },
      { wall: 'east', center: 27, width: 6, height: 5.2, label: '← GIAN 4: BẢO VỆ TỔ QUỐC (1975–NAY)', to: 'gian_4' }
    ]
  },
  {
    id: 'gian_1',
    name: 'Gian 1 — Cách mạng tháng Tám năm 1945',
    shortName: 'Gian 1 (1945)',
    era: 'Bài 6 • Tháng 8 – 9/1945',
    bounds: { minX: -48, maxX: -24, minZ: 14, maxZ: 38, height: 9.5 },
    spawn: { x: -27, z: 27, yaw: Math.PI / 2 },
    palette: {
      wall: 0x581f1a,
      trim: 0xd4a448,
      floor: 0x38251c,
      ceiling: 0x2e1511,
      accent: 0xa1251e,
      ambient: 0xffe2be,
      ambientIntensity: 0.76,
      spotColor: 0xffe3b0
    },
    portals: [
      { wall: 'east', center: 27, width: 6, height: 5.2, label: '← VỀ SẢNH CHÍNH', to: 'main_hall' },
      { wall: 'north', center: -36, width: 6, height: 5.2, label: 'GIAN 2: KHÁNG CHIẾN CHỐNG PHÁP ↑', to: 'gian_2' }
    ]
  },
  {
    id: 'gian_2',
    name: 'Gian 2 — Kháng chiến chống thực dân Pháp (1945–1954)',
    shortName: 'Gian 2 (1945–1954)',
    era: 'Bài 7 • 1945 – 1954',
    bounds: { minX: -48, maxX: -24, minZ: -22, maxZ: 4, height: 10.0 },
    spawn: { x: -36, z: 1.5, yaw: 0 },
    palette: {
      wall: 0x2d3e30,
      trim: 0xc99c47,
      floor: 0x362c24,
      ceiling: 0x222d24,
      accent: 0x3e593c,
      ambient: 0xf7e8c8,
      ambientIntensity: 0.76,
      spotColor: 0xffdf9e
    },
    portals: [
      { wall: 'south', center: -36, width: 6, height: 5.2, label: '↓ GIAN 1: CÁCH MẠNG THÁNG 8', to: 'gian_1' },
      { wall: 'east', center: -9, width: 6, height: 5.2, label: 'GIAN 3: KHÁNG CHIẾN CHỐNG MỸ →', to: 'gian_3' }
    ]
  },
  {
    id: 'gian_3',
    name: 'Gian 3 — Kháng chiến chống Mỹ, cứu nước (1954–1975)',
    shortName: 'Gian 3 (1954–1975)',
    era: 'Bài 8 • 1954 – 1975',
    bounds: { minX: -14, maxX: 18, minZ: -26, maxZ: 2, height: 11.5 },
    spawn: { x: -11, z: -9, yaw: -Math.PI / 2 },
    palette: {
      wall: 0x343b34,
      trim: 0xcfa147,
      floor: 0x373633,
      ceiling: 0x242824,
      accent: 0x4c5b43,
      ambient: 0xf8ebcf,
      ambientIntensity: 0.78,
      spotColor: 0xffe4b3
    },
    portals: [
      { wall: 'west', center: -9, width: 6, height: 5.2, label: '← GIAN 2: CHỐNG THỰC DÂN PHÁP', to: 'gian_2' },
      { wall: 'east', center: -9, width: 6, height: 5.2, label: 'GIAN 4: BẢO VỆ TỔ QUỐC 1975–NAY →', to: 'gian_4' }
    ]
  },
  {
    id: 'gian_4',
    name: 'Gian 4 — Đấu tranh bảo vệ Tổ quốc từ sau 4/1975 đến nay & Bài học lịch sử',
    shortName: 'Gian 4 (1975–nay)',
    era: 'Bài 9 • Từ sau 4/1975 – nay',
    bounds: { minX: 28, maxX: 52, minZ: -22, maxZ: 4, height: 10.5 },
    spawn: { x: 31, z: -9, yaw: -Math.PI / 2 },
    palette: {
      wall: 0xcfc6b5,
      trim: 0xbe9039,
      floor: 0x2b3b42,
      ceiling: 0x29373f,
      accent: 0x1e5062,
      ambient: 0xfff5e4,
      ambientIntensity: 0.78,
      spotColor: 0xffefd0
    },
    portals: [
      { wall: 'west', center: -9, width: 6, height: 5.2, label: '← GIAN 3: CHỐNG MỸ CỨU NƯỚC', to: 'gian_3' },
      { wall: 'south', center: 40, width: 6, height: 5.2, label: '↓ HÀNH LANG VỀ SẢNH CHÍNH', to: 'main_hall' }
    ]
  }
];

export const CORRIDORS = [
  {
    id: 'corr_main_g1',
    name: 'Hành lang Khởi Nguyên (Sảnh Chính ↔ Gian 1)',
    bounds: { minX: -24, maxX: -14, minZ: 24, maxZ: 30, height: 6.2 },
    openEnds: ['west', 'east'],
    wallColor: 0x3b2217,
    floorColor: 0x281912
  },
  {
    id: 'corr_g1_g2',
    name: 'Hành lang Chiến Khu (Gian 1 ↔ Gian 2)',
    bounds: { minX: -39, maxX: -33, minZ: 4, maxZ: 14, height: 6.2 },
    openEnds: ['north', 'south'],
    wallColor: 0x35251a,
    floorColor: 0x291e16
  },
  {
    id: 'corr_g2_g3',
    name: 'Hành lang Trường Sơn (Gian 2 ↔ Gian 3)',
    bounds: { minX: -24, maxX: -14, minZ: -12, maxZ: -6, height: 6.2 },
    openEnds: ['west', 'east'],
    wallColor: 0x273126,
    floorColor: 0x262420
  },
  {
    id: 'corr_g3_g4',
    name: 'Hành lang Thống Nhất (Gian 3 ↔ Gian 4)',
    bounds: { minX: 18, maxX: 28, minZ: -12, maxZ: -6, height: 6.2 },
    openEnds: ['west', 'east'],
    wallColor: 0x31383a,
    floorColor: 0x272d30
  },
  {
    id: 'corr_g4_main_a',
    name: 'Hành lang Biển Đảo & Di Sản (Đoạn Bắc-Nam)',
    bounds: { minX: 37, maxX: 43, minZ: 4, maxZ: 24, height: 6.2 },
    openEnds: ['north', 'south'],
    wallColor: 0x28353b,
    floorColor: 0x242c30
  },
  {
    id: 'corr_g4_main_corner',
    name: 'Sảnh Góc Đông Nam',
    bounds: { minX: 37, maxX: 43, minZ: 24, maxZ: 30, height: 6.2 },
    openEnds: ['north', 'west'],
    wallColor: 0x312822,
    floorColor: 0x261d17
  },
  {
    id: 'corr_g4_main_b',
    name: 'Hành lang Trở Về Sảnh Chính',
    bounds: { minX: 14, maxX: 37, minZ: 24, maxZ: 30, height: 6.2 },
    openEnds: ['west', 'east'],
    wallColor: 0x3b2217,
    floorColor: 0x281912
  }
];

export const ARTIFACTS = [
  // Sảnh Chính
  {
    id: 'dong_son_drum',
    modelType: 'dong_son_drum',
    roomId: 'main_hall',
    name: 'Trống đồng Đông Sơn (Ngọc Lũ)',
    era: 'Văn hóa Đông Sơn • Biểu tượng Di sản Việt Nam',
    position: { x: 0, y: 0, z: 23.5 },
    pedestal: { width: 3.4, depth: 3.4, height: 0.9 },
    inspectOffset: { x: 0, y: 2.35, z: 4.3 },
    lookOffset: { x: 0, y: 1.55, z: 0 },
    scale: 1.0,
    mediaIds: ['ngoc_lu_drum'],
    summary:
      'Biểu tượng kết tinh văn minh sông Hồng đặt tại trung tâm Sảnh Chính Bảo tàng Lịch sử Việt Nam. Mặt trống chạm khắc mặt trời 14 tia, các vòng chim Lạc bay ngược chiều kim đồng hồ và sinh hoạt cộng đồng cổ xưa, khẳng định cội nguồn bốn nghìn năm dựng nước và giữ nước.',
    specs: [
      { label: 'Chất liệu nguyên bản', value: 'Đồng thau đúc nghệ thuật' },
      { label: 'Họa tiết tiêu biểu', value: 'Mặt trời nhiều tia & Chim Lạc' },
      { label: 'Vị trí trưng bày', value: 'Trung tâm Sảnh Chính' },
      { label: 'Ý nghĩa', value: 'Biểu tượng cội nguồn dân tộc' }
    ],
    lessonExcerpt:
      'Sự kết tinh lịch sử đấu tranh bốn nghìn năm dựng nước và giữ nước của dân tộc Việt là nền tảng tinh thần xuyên suốt các giai đoạn lịch sử từ Cách mạng tháng Tám năm 1945 đến nay.'
  },
  {
    id: 'museum_architecture_map',
    modelType: 'museum_map_model',
    roomId: 'main_hall',
    name: 'Sa bàn Kiến trúc Tổng thể Bảo tàng',
    era: 'Không gian Tổng quan 5 Khu vực',
    position: { x: -7.5, y: 0, z: 34.0 },
    pedestal: { width: 2.8, depth: 2.4, height: 0.95 },
    inspectOffset: { x: 2.5, y: 2.45, z: -2.6 },
    lookOffset: { x: 0, y: 1.15, z: 0 },
    scale: 1.0,
    mediaIds: [],
    summary:
      'Mô hình thu nhỏ thể hiện cấu trúc kiến trúc liên hoàn gồm Sảnh Chính và 4 Gian triển lãm chuyên đề được nối thông qua hệ thống hành lang trưng bày.',
    specs: [
      { label: 'Cấu trúc', value: 'Sảnh chính + 4 Gian chuyên đề' },
      { label: 'Kết nối', value: 'Hành lang khép kín đi thông nhau' },
      { label: 'Kiến trúc', value: 'Mái đình cách điệu & Kết cấu gỗ' },
      { label: 'Trải nghiệm', value: 'Tự do (FPS) & Có hướng dẫn' }
    ],
    lessonExcerpt:
      'Hành trình tham quan đi theo mạch thời gian: Gian 1 (1945) → Gian 2 (1945–1954) → Gian 3 (1954–1975) → Gian 4 (từ sau 4/1975 đến nay & Bài học lịch sử).'
  },

  // Gian 1: Cách mạng tháng Tám 1945
  {
    id: 'ba_dinh_podium',
    modelType: 'ba_dinh_podium',
    roomId: 'gian_1',
    name: 'Mô hình Lễ đài Quảng trường Ba Đình (2/9/1945)',
    era: '2/9/1945 • Khai sinh nước Việt Nam Dân chủ Cộng hòa',
    position: { x: -36, y: 0, z: 26.5 },
    pedestal: { width: 3.8, depth: 3.2, height: 0.85 },
    inspectOffset: { x: 0, y: 2.6, z: 4.5 },
    lookOffset: { x: 0, y: 1.7, z: 0 },
    scale: 1.0,
    mediaIds: ['ho_chi_minh_ba_dinh_1945', 'ba_dinh_1945_crowd'],
    summary:
      'Tái hiện Lễ đài Độc lập bằng gỗ phủ vải đỏ vàng dựng tại Quảng trường Ba Đình (Hà Nội), nơi ngày 2/9/1945 Chủ tịch Hồ Chí Minh đọc Tuyên ngôn độc lập, thành lập nước Việt Nam Dân chủ Cộng hoà.',
    specs: [
      { label: 'Thời điểm', value: 'Ngày 2/9/1945' },
      { label: 'Địa điểm', value: 'Quảng trường Ba Đình, Hà Nội' },
      { label: 'Sự kiện', value: 'Đọc Tuyên ngôn Độc lập' },
      { label: 'Ý nghĩa', value: 'Nhà nước công nông đầu tiên ở ĐNA' }
    ],
    lessonExcerpt:
      '2/9/1945: Chủ tịch Hồ Chí Minh đọc Tuyên ngôn độc lập, thành lập nước Việt Nam Dân chủ Cộng hoà.\nMở đầu kỉ nguyên mới của Việt Nam: kỉ nguyên độc lập, tự do, nhân dân lao động nắm chính quyền, làm chủ đất nước; giải phóng dân tộc gắn liền với giải phóng xã hội.'
  },
  {
    id: 'mic_loudspeaker_1945',
    modelType: 'mic_loudspeaker',
    roomId: 'gian_1',
    name: 'Micro & Loa phát thanh Tuyên ngôn Độc lập 1945',
    era: 'Tháng 8 – 9/1945 • Tiếng nói Độc lập',
    position: { x: -42.5, y: 0, z: 20 },
    pedestal: { width: 2.2, depth: 2.2, height: 1.0 },
    inspectOffset: { x: 2.3, y: 2.2, z: 2.5 },
    lookOffset: { x: 0, y: 1.55, z: 0 },
    scale: 1.0,
    mediaIds: ['ho_chi_minh_ba_dinh_1945', 'cm_thang8_bac_bo_phu'],
    summary:
      'Hiện vật mô phỏng bộ micro cổ và loa kèn phát thanh truyền đi giọng nói của Chủ tịch Hồ Chí Minh tới hàng chục vạn đồng bào tại Quảng trường Ba Đình chiều 2/9/1945.',
    specs: [
      { label: 'Loại hiện vật', value: 'Micro & Loa phóng thanh cổ 1945' },
      { label: 'Gắn với sự kiện', value: 'Tuyên ngôn Độc lập 2/9/1945' },
      { label: 'Bối cảnh', value: 'Hà Nội sau khởi nghĩa 19/8/1945' },
      { label: 'Tài liệu liên quan', value: 'Bài 6 — Cách mạng tháng 8 năm 1945' }
    ],
    lessonExcerpt:
      '19/8: Khởi nghĩa thắng lợi ở Hà Nội.\n23/8: Khởi nghĩa thắng lợi ở Huế.\n25/8: Khởi nghĩa thắng lợi ở Sài Gòn.\n2/9/1945: Chủ tịch Hồ Chí Minh đọc Tuyên ngôn độc lập, thành lập nước Việt Nam Dân chủ Cộng hoà.'
  },
  {
    id: 'vintage_car_1945',
    modelType: 'vintage_car_1945',
    roomId: 'gian_1',
    name: 'Xe ô tô cổ phục vụ công tác Chính phủ lâm thời (1945)',
    era: 'Tháng 8 – 9/1945 • Hà Nội Tổng khởi nghĩa',
    position: { x: -29.5, y: 0, z: 19.5 },
    pedestal: { width: 3.4, depth: 2.2, height: 0.65 },
    inspectOffset: { x: 2.8, y: 2.1, z: 3.3 },
    lookOffset: { x: 0, y: 1.25, z: 0 },
    scale: 1.0,
    mediaIds: ['viet_minh_aug_1945', 'cm_thang8_bac_bo_phu'],
    summary:
      'Mẫu xe du lịch thập niên 1940 gắn với những ngày tháng Tám lịch sử khi lực lượng cách mạng và Chính phủ lâm thời di chuyển làm việc tại Hà Nội.',
    specs: [
      { label: 'Kiểu xe', value: 'Xe du lịch thập niên 1940' },
      { label: 'Bối cảnh', value: 'Tổng khởi nghĩa tháng 8/1945' },
      { label: 'Lực lượng', value: 'Ủy ban Dân tộc giải phóng Việt Nam' },
      { label: 'Địa bàn', value: 'Tân Trào – Thái Nguyên – Hà Nội' }
    ],
    lessonExcerpt:
      '16-17/8/1945: Đại hội Quốc dân được triệu tập ở Tân Trào. Tán thành chủ trương Tổng khởi nghĩa của Đảng, Thông qua 10 chính sách của Việt Minh, Cử ra Ủy ban Dân tộc giải phóng Việt Nam do Hồ Chí Minh làm Chủ tịch.'
  },

  // Gian 2: Kháng chiến chống thực dân Pháp (1945-1954)
  {
    id: 'dien_bien_phu_terrain',
    modelType: 'dien_bien_phu_terrain',
    roomId: 'gian_2',
    name: 'Sa bàn Địa hình Tập đoàn cứ điểm Điện Biên Phủ (1954)',
    era: '13/3/1954 – 7/5/1954 • 56 ngày đêm lịch sử',
    position: { x: -36, y: 0, z: -9.5 },
    pedestal: { width: 4.4, depth: 3.4, height: 0.9 },
    inspectOffset: { x: 0, y: 2.85, z: 4.2 },
    lookOffset: { x: 0, y: 1.25, z: 0 },
    scale: 1.0,
    mediaIds: ['dbp_battle_map', 'dbp_muong_thanh_1954'],
    summary:
      'Sa bàn tái hiện lòng chảo Mường Thanh, sông Nậm Rốm, các cứ điểm Him Lam, đồi Độc Lập, phân khu Trung tâm, sân bay Mường Thanh và phân khu Nam trong Chiến dịch Điện Biên Phủ qua 3 đợt tiến công.',
    specs: [
      { label: 'Thời gian', value: '13-3-1954 đến 7-5-1954' },
      { label: 'Số đợt tiến công', value: '3 đợt chiến dịch' },
      { label: 'Mốc toàn thắng', value: '17h30 ngày 7-5-1954' },
      { label: 'Kết quả', value: 'Làm phá sản hoàn toàn kế hoạch Na-va' }
    ],
    lessonExcerpt:
      'Chiến dịch Điện Biên Phủ diễn ra qua 3 đợt, từ ngày 13-3-1954 đến ngày 7-5-1954.\nĐỢT 1: Quân ta tấn công cụm cứ điểm Him Lam và đồi Độc Lập.\nĐỢT 2: Quân ta tấn công các cứ điểm phía đông phân khu Trung tâm; tấn công và kiểm soát sân bay Mường Thanh, hạn chế việc tiếp viện của quân Pháp.\nĐỢT 3: Quân ta đồng loạt tấn công phân khu Trung tâm và phân khu Nam. Đến 17 giờ 30 phút ngày 7-5 tướng Đờ Caxtơri cùng toàn bộ Bộ Tham mưu của Pháp đầu hàng.'
  },
  {
    id: 'howitzer_105mm',
    modelType: 'howitzer_105mm',
    roomId: 'gian_2',
    name: 'Lựu pháo 105mm tại Chiến dịch Điện Biên Phủ',
    era: '1954 • Kéo pháo vào, kéo pháo ra',
    position: { x: -42.5, y: 0, z: -16 },
    pedestal: { width: 3.4, depth: 2.4, height: 0.7 },
    inspectOffset: { x: 2.9, y: 2.1, z: 3.2 },
    lookOffset: { x: 0, y: 1.3, z: 0 },
    scale: 1.0,
    mediaIds: ['dbp_105mm_howitzer', 'dbp_aaa_artillery'],
    summary:
      'Khẩu lựu pháo 105mm — biểu tượng cho ý chí "chèn lưng cứu pháo" và hỏa lực pháo binh chủ lực đã chế áp các cụm cứ điểm, sân bay Mường Thanh tại Điện Biên Phủ.',
    specs: [
      { label: 'Cỡ nòng', value: '105mm (Lựu pháo M2A1)' },
      { label: 'Chiến dịch', value: 'Điện Biên Phủ (1954)' },
      { label: 'Kỳ tích', value: 'Vượt đèo núi hiểm trở bằng sức người' },
      { label: 'Tác phẩm gắn liền', value: 'Hoan hô chiến sĩ Điện Biên (Tố Hữu)' }
    ],
    lessonExcerpt:
      '"Những đồng chí chèn lưng cứu pháo\nNát thân, nhắm mắt, còn ôm...\nNhững bàn tay xẻ núi lăn bom\nNhất định mở đường cho xe ta lên chiến trường tiếp viện"'
  },
  {
    id: 'cargo_bicycle_dbp',
    modelType: 'cargo_bicycle',
    roomId: 'gian_2',
    name: 'Xe đạp thồ tiếp vận Điện Biên Phủ',
    era: '1953 – 1954 • Dốc Pha Đin, chị gánh anh thồ',
    position: { x: -42.5, y: 0, z: -2.5 },
    pedestal: { width: 2.6, depth: 2.0, height: 0.75 },
    inspectOffset: { x: 2.4, y: 1.95, z: 2.6 },
    lookOffset: { x: 0, y: 1.3, z: 0 },
    scale: 1.0,
    mediaIds: ['dbp_muong_thanh_1954'],
    summary:
      'Chiếc xe đạp thồ được gia cố tay ngai và khung tre gỗ để chở hàng trăm kilôgam lương thực, đạn dược vượt đèo Pha Đin, đèo Lũng Lô phục vụ tiền tuyến Điện Biên Phủ.',
    specs: [
      { label: 'Chức năng', value: 'Vận tải hậu cần quân sự' },
      { label: 'Cấu tạo đặc trưng', value: 'Tay ngai tre, thanh giằng gỗ, bao thồ' },
      { label: 'Tuyến đường', value: 'Dốc Pha Đin, đèo Lũng Lô' },
      { label: 'Vai trò', value: 'Bảo đảm hậu phương vững chắc cho chiến dịch' }
    ],
    lessonExcerpt:
      '"Dốc Pha Đin, chị gánh anh thồ\nĐèo Lũng Lô, anh hò chị hát\nDù bom đạn xương tan, thịt nát\nKhông sờn lòng, không tiếc tuổi xanh..."'
  },
  {
    id: 'supply_truck_molotova',
    modelType: 'supply_truck_1950',
    roomId: 'gian_2',
    name: 'Xe vận tải quân sự GAZ-51 (Molotova) 1950–1954',
    era: '1950 – 1954 • Mở đường liên lạc quốc tế & tiếp viện',
    position: { x: -29.5, y: 0, z: -16 },
    pedestal: { width: 3.8, depth: 2.4, height: 0.65 },
    inspectOffset: { x: -2.9, y: 2.2, z: 3.4 },
    lookOffset: { x: 0, y: 1.35, z: 0 },
    scale: 1.0,
    mediaIds: ['dbp_aaa_artillery', 'dbp_muong_thanh_1954'],
    summary:
      'Xe tải quân sự GAZ-51 (thường gọi là xe Molotova) được tiếp nhận sau Chiến dịch Biên giới Thu – Đông 1950 khi ta khai thông đường liên lạc quốc tế, dùng vận chuyển pháo, đạn dược và lương thực lên mặt trận.',
    specs: [
      { label: 'Dòng xe', value: 'GAZ-51 (Liên Xô viện trợ từ 1950)' },
      { label: 'Mốc lịch sử', value: 'Sau Chiến dịch Biên giới 1950' },
      { label: 'Nhiệm vụ', value: 'Kéo pháo, vận chuyển đạn dược & gạo' },
      { label: 'Ý nghĩa', value: 'Phát huy nguồn viện trợ hậu phương quốc tế' }
    ],
    lessonExcerpt:
      'Chiến dịch Biên giới Thu - Đông 1950: Việt Nam giải phóng được một vùng rộng lớn dọc biên giới Việt Trung, mở đường liên lạc quốc tế; phá thế bao vây của Pháp cả trong lẫn ngoài với căn cứ Việt Bắc.'
  },

  // Gian 3: Kháng chiến chống Mỹ cứu nước (1954-1975)
  {
    id: 'tank_t54_843',
    modelType: 'tank_t54',
    roomId: 'gian_3',
    name: 'Xe tăng T-54/59 (Tiến vào Dinh Độc Lập 30/4/1975)',
    era: '30/4/1975 • Chiến dịch Hồ Chí Minh toàn thắng',
    position: { x: 2, y: 0, z: -12 },
    pedestal: { width: 4.8, depth: 3.2, height: 0.7 },
    inspectOffset: { x: 3.4, y: 2.35, z: 4.1 },
    lookOffset: { x: 0, y: 1.45, z: 0 },
    scale: 1.0,
    mediaIds: ['tank_843_gate_smasher', 'independence_palace_1975'],
    summary:
      'Mô hình xe tăng T-54/59 lịch sử tái hiện thời khắc 10 giờ 45 phút ngày 30-4-1975, xe tăng và bộ binh của ta tiến vào Dinh Độc Lập, buộc nội các Sài Gòn tuyên bố đầu hàng không điều kiện.',
    specs: [
      { label: 'Chủng loại', value: 'Xe tăng hạng trung T-54 / T-59' },
      { label: 'Thời khắc lịch sử', value: '10 giờ 45 phút ngày 30-4-1975' },
      { label: 'Sự kiện', value: 'Chiến dịch Hồ Chí Minh (26/4 – 30/4/1975)' },
      { label: 'Kết quả', value: '11h30 lá cờ cách mạng tung bay trên Dinh Độc Lập' }
    ],
    lessonExcerpt:
      '10 giờ 45 phút ngày 30 - 4, xe tăng và bộ binh của ta tiến vào Dinh Độc Lập, bắt toàn bộ nội các Sài Gòn, Dương Văn Minh (vừa lên giữ chức Tổng thống Chính phủ Sài Gòn ngày 28 - 4) đã phải tuyên bố đầu hàng không điều kiện. Đến 11 giờ 30 phút cùng ngày, lá cờ cách mạng tung bay trên nóc Dinh Độc Lập, báo hiệu sự toàn thắng của Chiến dịch Hồ Chí Minh lịch sử.'
  },
  {
    id: 'mig21_jet',
    modelType: 'mig21',
    roomId: 'gian_3',
    name: 'Tiêm kích MiG-21 (Bảo vệ bầu trời miền Bắc)',
    era: '1965 – 1972 • Chống chiến tranh phá hoại',
    position: { x: -6.5, y: 0, z: -19.5 },
    pedestal: { width: 4.0, depth: 3.2, height: 0.7 },
    inspectOffset: { x: 3.5, y: 2.9, z: 4.2 },
    lookOffset: { x: 0, y: 2.0, z: 0 },
    scale: 1.0,
    mediaIds: ['mig21_vpaf_4324', 'b52_hanoi_1972'],
    summary:
      'Tiêm kích đánh chặn cánh tam giác MiG-21 của Không quân Nhân dân Việt Nam — lực lượng nòng cốt cùng quân dân miền Bắc bắn rơi 3242 máy bay trong chiến tranh phá hoại lần I và đập tan tập kích B-52 tháng 12/1972.',
    specs: [
      { label: 'Loại máy bay', value: 'Tiêm kích đánh chặn MiG-21' },
      { label: 'Chống phá hoại lần I', value: 'Bắn rơi & phá hủy 3242 máy bay (1965–1968)' },
      { label: 'Điện Biên Phủ trên không', value: '18–29/12/1972 bắn rơi 81 máy bay (34 B-52, 5 F-111)' },
      { label: 'Kết quả ngoại giao', value: 'Buộc Mỹ kí Hiệp định Pa-ri (27/1/1973)' }
    ],
    lessonExcerpt:
      'Qua 12 ngày đêm chiến đấu (18 đến 29-12-1972), quân và dân miền Bắc đã bắn rơi 81 máy bay, trong đó có 34 máy bay B-52 và 5 máy bay F-111. Thắng lợi này được coi như trận “Điện Biên Phủ trên không", buộc Mỹ phải tuyên bố ngừng hẳn các hoạt động chống phá miền Bắc và kí Hiệp định Pa-ri (1973).'
  },
  {
    id: 'uh1_helicopter',
    modelType: 'uh1_helicopter',
    roomId: 'gian_3',
    name: 'Trực thăng UH-1 (Chiến thuật "Trực thăng vận")',
    era: '1961 – 1965 • Chống Chiến tranh đặc biệt',
    position: { x: 10.5, y: 0, z: -19.5 },
    pedestal: { width: 4.0, depth: 3.0, height: 0.7 },
    inspectOffset: { x: -3.4, y: 2.6, z: 4.1 },
    lookOffset: { x: 0, y: 1.85, z: 0 },
    scale: 1.0,
    mediaIds: ['uh1d_vietnam_1966'],
    summary:
      'Mô hình trực thăng UH-1 Iroquois đại diện cho chiến thuật "trực thăng vận và thiết xa vận" của Mỹ và quân đội Sài Gòn trong chiến lược "Chiến tranh đặc biệt", bị quân dân miền Nam đánh bại mở đầu từ chiến thắng Ấp Bắc (1963).',
    specs: [
      { label: 'Phương tiện', value: 'Trực thăng Bell UH-1 Iroquois' },
      { label: 'Chiến thuật địch', value: '"Trực thăng vận và thiết xa vận"' },
      { label: 'Bước ngoặt đánh bại', value: 'Chiến thắng Ấp Bắc (1963)' },
      { label: 'Thắng lợi tiếp theo', value: 'Bình Giã, An Lão (1964), Ba Gia, Đồng Xoài (1965)' }
    ],
    lessonExcerpt:
      'Chiến thắng Ấp Bắc (1963) mở ra khả năng đánh bại chiến lược chiến tranh đặc biệt của Mỹ, bước đầu đánh bại chiến thuật “trực thăng vận và thiết xa vận”. Từ đây phong trào Thi đua Ấp Bắc giết giặc lập công dấy lên khắp miền Nam.'
  },
  {
    id: 'truong_son_truck',
    modelType: 'truong_son_truck',
    roomId: 'gian_3',
    name: 'Xe tải Trường Sơn (Chi viện Bắc – Nam)',
    era: '1959 – 1975 • Thóc không thiếu một cân, quân không thiếu một người',
    position: { x: -7.5, y: 0, z: -3.5 },
    pedestal: { width: 3.6, depth: 2.3, height: 0.65 },
    inspectOffset: { x: 2.8, y: 2.1, z: 3.2 },
    lookOffset: { x: 0, y: 1.3, z: 0 },
    scale: 1.0,
    mediaIds: ['ho_chi_minh_trail'],
    summary:
      'Xe vận tải quân sự ZiL-130 / Giải Phóng chạy dọc tuyến đường Trường Sơn giữ vững huyết mạch chi viện sức người, sức của từ hậu phương lớn miền Bắc cho tiền tuyến lớn miền Nam, Lào và Cam-pu-chia.',
    specs: [
      { label: 'Tuyến vận tải', value: 'Đường Trường Sơn' },
      { label: '1965 – 1968', value: 'Chi viện tăng gấp 10 lần giai đoạn trước' },
      { label: '1973 – 1974', value: 'Đưa vào chiến trường gần 20 vạn bộ đội' },
      { label: 'Đầu 1975', value: 'Tăng thêm 57 000 bộ đội & vật chất - kĩ thuật' }
    ],
    lessonExcerpt:
      'Miền Bắc thực hiện tốt vai trò của hậu phương lớn, duy trì hoạt động sản xuất và chi viện cho tiền tuyến lớn miền Nam với tinh thần “Thóc không thiếu một cân, quân không thiếu một người”. Nhân lực, vật lực từ miền Bắc chuyển vào miền Nam trong 4 năm (1965-1968) tăng gấp 10 lần so với giai đoạn trước.'
  },
  {
    id: 'truong_son_map_3d',
    modelType: 'truong_son_map',
    roomId: 'gian_3',
    name: 'Sa bàn Sông Bến Hải – Đường Trường Sơn & Tổng tiến công Xuân 1975',
    era: '1954 – 1975 • Khát vọng thống nhất non sông',
    position: { x: 2, y: 0, z: -3.5 },
    pedestal: { width: 3.8, depth: 2.8, height: 0.9 },
    inspectOffset: { x: 0, y: 2.6, z: 3.6 },
    lookOffset: { x: 0, y: 1.25, z: 0 },
    scale: 1.0,
    mediaIds: ['ho_chi_minh_trail', 'independence_palace_1975'],
    summary:
      'Sa bàn nổi địa hình Việt Nam thể hiện vĩ tuyến 17 (sông Bến Hải – cầu Hiền Lương), tuyến đường Trường Sơn và 3 chiến dịch lớn Xuân 1975: Tây Nguyên (4/3–24/3), Huế – Đà Nẵng (21/3–29/3) và Chiến dịch Hồ Chí Minh (26/4–30/4).',
    specs: [
      { label: 'Địa danh biểu tượng', value: 'Sông Bến Hải, cầu Hiền Lương, đường Trường Sơn' },
      { label: 'Chiến dịch 1', value: 'Tây Nguyên (4/3 – 24/3/1975)' },
      { label: 'Chiến dịch 2', value: 'Huế - Đà Nẵng (21/3 – 29/3/1975)' },
      { label: 'Chiến dịch 3', value: 'Hồ Chí Minh (26/4 – 30/4/1975)' }
    ],
    lessonExcerpt:
      'Có một đoạn sông chỉ rộng gần 100m mà một dân tộc phải đi hơn 20 năm mới tới bờ. Có một cây cầu không đắp thành xây lũy mà chia cắt hàng triệu gia đình suốt 1/4 thế kỷ. Có một con đường mòn đã hóa thành mảnh đất thiêng rực lửa chiến công, niềm kiêu hãnh, tự hào của người dân đất Việt.'
  },
  {
    id: 'unnumbered_ship',
    modelType: 'naval_ship_1975',
    roomId: 'gian_3',
    name: 'Tàu Vận tải Quân sự Chi viện Chiến trường & Giải phóng Đảo',
    era: '1965 – 1975 • Chi viện & Giải phóng đảo miền Trung (1975)',
    position: { x: 11.5, y: 0, z: -3.5 },
    pedestal: { width: 3.6, depth: 2.2, height: 0.75 },
    inspectOffset: { x: -2.6, y: 2.2, z: 3.4 },
    lookOffset: { x: 0, y: 1.35, z: 0 },
    scale: 1.0,
    mediaIds: ['ho_chi_minh_trail'],
    summary:
      'Mô hình tàu vận tải quân sự gắn với tuyến chi viện đường biển và nhiệm vụ giải phóng các đảo miền Trung, hoàn thành giải phóng toàn bộ miền Nam cùng các đảo và quần đảo ngày 2-5-1975.',
    specs: [
      { label: 'Loại phương tiện', value: 'Tàu vận tải & đổ bộ quân sự' },
      { label: 'Mốc hoàn thành', value: 'Ngày 2-5-1975' },
      { label: 'Sự kiện', value: 'Giải phóng các đảo miền Trung & quần đảo' },
      { label: 'Ý nghĩa', value: 'Thống nhất trọn vẹn non sông đất liền và hải đảo' }
    ],
    lessonExcerpt:
      'Nhân dân các tỉnh còn lại ở ven biển miền Trung, Nam Tây Nguyên và một số tỉnh Nam Bộ có sự hỗ trợ của lực lượng vũ trang địa phương và quân chủ lực, đã nổi dậy đánh địch giành quyền làm chủ. Các đảo miền Trung cũng lần lượt được giải phóng... Đến ngày 2-5-1975, toàn bộ miền Nam cùng các đảo và quần đảo hoàn toàn được giải phóng.'
  },

  // Gian 4: Bảo vệ Tổ quốc từ sau 4/1975 đến nay & Bài học lịch sử
  {
    id: 'vietnam_sovereignty_map',
    modelType: 'vietnam_sovereignty_map',
    roomId: 'gian_4',
    name: 'Mô hình 3D Lãnh thổ & Chủ quyền Biển Đảo Việt Nam',
    era: 'Sau 4/1975 – nay • Biên giới Tây Nam, Phía Bắc & Biển Đông',
    position: { x: 40, y: 0, z: -9.5 },
    pedestal: { width: 4.4, depth: 3.6, height: 0.85 },
    inspectOffset: { x: 0, y: 2.85, z: 4.3 },
    lookOffset: { x: 0, y: 1.35, z: 0 },
    scale: 1.0,
    mediaIds: ['hoang_sa_truong_sa_map', 'song_tu_tay_truong_sa'],
    summary:
      'Bản đồ nổi 3D khẳng định toàn vẹn lãnh thổ đất liền từ biên giới phía Bắc (Cao Bằng, Lạng Sơn, Lào Cai, Vị Xuyên – Hà Giang) đến biên giới Tây Nam (Tây Ninh, An Giang, đảo Phú Quốc, Thổ Chu) cùng vùng biển đặc quyền kinh tế 200 hải lý, hai quần đảo Hoàng Sa và Trường Sa.',
    specs: [
      { label: 'Biên giới Tây Nam', value: '1975 – 1979 (Bảo vệ lãnh thổ & giúp Campuchia)' },
      { label: 'Biên giới phía Bắc', value: '1979 – 1989 (Cao Bằng, Lạng Sơn, Vị Xuyên...)' },
      { label: 'Hành chính biển đảo', value: 'Huyện đảo Hoàng Sa & Trường Sa (1982)' },
      { label: 'Pháp lý quốc tế', value: 'Phê chuẩn UNCLOS 1982 (1994), Luật Biển VN (2012)' }
    ],
    lessonExcerpt:
      'Sau Đại thắng Xuân 1975, Nhà nước Cộng hoà xã hội chủ nghĩa Việt Nam quản lí toàn bộ lãnh thổ Việt Nam, trong đó có quần đảo Hoàng Sa và quần đảo Trường Sa.\nNăm 1994, Việt Nam là quốc gia thứ 63 phê chuẩn Công ước của Liên Hợp quốc về Luật Biển (UNCLOS) năm 1982.\nNăm 2012, Quốc hội thông qua Luật Biển Việt Nam.'
  },
  {
    id: 'truong_sa_lighthouse_stele',
    modelType: 'truong_sa_stele',
    roomId: 'gian_4',
    name: 'Cột mốc Chủ quyền & Hải đăng Quần đảo Trường Sa',
    era: '1982 – nay • Thực thi chủ quyền trên Biển Đông',
    position: { x: 34, y: 0, z: -16.5 },
    pedestal: { width: 3.0, depth: 3.0, height: 0.75 },
    inspectOffset: { x: 2.6, y: 2.5, z: 3.4 },
    lookOffset: { x: 0, y: 1.85, z: 0 },
    scale: 1.0,
    mediaIds: ['truong_sa_sovereignty_stele', 'song_tu_tay_truong_sa'],
    summary:
      'Mô hình kết hợp Bia chủ quyền và ngọn hải đăng tại Trường Sa (thành lập thị trấn Trường Sa cùng hai xã đảo Song Tử Tây và Sinh Tồn năm 2007), thể hiện các hoạt động thực thi chủ quyền hòa bình và bền bỉ.',
    specs: [
      { label: 'Đơn vị hành chính (2007)', value: 'TT Trường Sa, Song Tử Tây, Sinh Tồn' },
      { label: 'Hoạt động thực thi', value: 'Xây dựng bia chủ quyền, hải đăng, trường học, chùa' },
      { label: 'Mốc đấu tranh (1988)', value: 'Cô Lin, Len Đao, Gạc Ma' },
      { label: 'Nguyên tắc', value: 'Đấu tranh phù hợp với luật pháp quốc tế' }
    ],
    lessonExcerpt:
      'Nhà nước Việt Nam cũng triển khai nhiều hoạt động thực thi chủ quyền đối với quần đảo Hoàng Sa và quần đảo Trường Sa: thực hiện các dự án phát triển kinh tế - xã hội, tăng cường tuần tra, chốt giữ, xây dựng bia chủ quyền, triển lãm hiện vật lịch sử, nghiên cứu, khảo sát điều kiện khí hậu, thổ nhưỡng, thiết lập ngọn hải đăng, xây chùa, trường học, bưu điện, hỗ trợ cuộc sống của người dân...'
  },
  {
    id: 'modern_development_pavilion',
    modelType: 'modern_patrol_and_tower',
    roomId: 'gian_4',
    name: 'Tàu Thực thi Pháp luật Biển & Biểu tượng Phát triển Đất nước',
    era: 'Từ sau 1975 – nay • Kết hợp Xây dựng và Bảo vệ Tổ quốc',
    position: { x: 46, y: 0, z: -16.5 },
    pedestal: { width: 3.6, depth: 2.6, height: 0.75 },
    inspectOffset: { x: -2.8, y: 2.35, z: 3.5 },
    lookOffset: { x: 0, y: 1.65, z: 0 },
    scale: 1.0,
    mediaIds: ['song_tu_tay_truong_sa', 'hoang_sa_truong_sa_map'],
    summary:
      'Tổ hợp mô hình tàu tuần tra chấp pháp trên vùng đặc quyền kinh tế 200 hải lý (gắn với cuộc đấu tranh buộc giàn khoan Hải Dương-981 rút lui ngày 16-7-2014) cùng kiến trúc hiện đại biểu trưng cho chiến lược phát triển kinh tế biển gắn với quốc phòng an ninh.',
    specs: [
      { label: 'Mốc tiêu biểu', value: '16-7-2014: Hải Dương-981 rút khỏi EEZ Việt Nam' },
      { label: 'Chiến lược', value: 'Phát triển kinh tế biển gắn với quốc phòng, an ninh' },
      { label: 'Cơ sở pháp lý', value: 'UNCLOS 1982, Luật Biển Việt Nam 2012, DOC' },
      { label: 'Bài học cốt lõi', value: 'Kết hợp chặt chẽ xây dựng và bảo vệ Tổ quốc' }
    ],
    lessonExcerpt:
      'Các cuộc kháng chiến bảo vệ Tổ quốc cũng cho thấy cần kết hợp chặt chẽ hai nhiệm vụ chiến lược: xây dựng và bảo vệ Tổ quốc. Xây dựng đất nước vững mạnh, đời sống của các tầng lớp nhân dân ngày càng nâng cao... là điều kiện vững chắc cho bảo vệ Tổ quốc. Ngược lại, tăng cường quốc phòng, an ninh, giữ vững ổn định chính trị, an ninh quốc gia sẽ tạo sức mạnh cần thiết cho công cuộc xây dựng đất nước.'
  }
];

export const EXHIBIT_BOARDS = [
  { id: 'board_main_intro', roomId: 'main_hall', title: 'Giới Thiệu Bảo Tàng Lịch Sử Việt Nam', pos: { x: -7.5, y: 2.3, z: 16.4 }, rotY: 0, kind: 'welcome', lessonRoom: 'gian_1' },
  { id: 'board_main_guide', roomId: 'main_hall', title: 'Hướng Dẫn Tham Quan 4 Gian Chuyên Đề', pos: { x: 7.5, y: 2.3, z: 16.4 }, rotY: 0, kind: 'guide', lessonRoom: 'gian_4' },

  { id: 'board_g1_topic', roomId: 'gian_1', title: 'Bài 6: Bối Cảnh & Chủ Trương Tổng Khởi Nghĩa 1945', pos: { x: -47.6, y: 2.6, z: 26 }, rotY: Math.PI / 2, lessonRoom: 'gian_1', sectionIndex: 1 },
  { id: 'board_g1_timeline', roomId: 'gian_1', title: 'Dòng Thời Gian Cách Mạng Tháng Tám 1945', pos: { x: -36, y: 2.6, z: 37.6 }, rotY: Math.PI, lessonRoom: 'gian_1', mode: 'timeline' },
  { id: 'board_g1_summary', roomId: 'gian_1', title: 'Nguyên Nhân, Ý Nghĩa & Bài Học Cách Mạng Tháng 8', pos: { x: -24.4, y: 2.6, z: 19 }, rotY: -Math.PI / 2, lessonRoom: 'gian_1', sectionIndex: 3 },

  { id: 'board_g2_topic', roomId: 'gian_2', title: 'Bài 7: Kháng Chiến Chống Pháp (1945–1950)', pos: { x: -47.6, y: 2.6, z: -9 }, rotY: Math.PI / 2, lessonRoom: 'gian_2', sectionIndex: 2 },
  { id: 'board_g2_timeline', roomId: 'gian_2', title: 'Dòng Thời Gian Kháng Chiến Chống Pháp (1945–1954)', pos: { x: -36, y: 2.6, z: -21.6 }, rotY: 0, lessonRoom: 'gian_2', mode: 'timeline' },
  { id: 'board_g2_summary', roomId: 'gian_2', title: 'Chiến Dịch Điện Biên Phủ & Ý Nghĩa Lịch Sử', pos: { x: -24.4, y: 2.6, z: -17 }, rotY: -Math.PI / 2, lessonRoom: 'gian_2', sectionIndex: 4 },

  { id: 'board_g3_topic', roomId: 'gian_3', title: 'Bài 8: Kháng Chiến Chống Mỹ (1954–1975)', pos: { x: 2, y: 2.6, z: -25.6 }, rotY: 0, lessonRoom: 'gian_3', sectionIndex: 2 },
  { id: 'board_g3_timeline', roomId: 'gian_3', title: 'Dòng Thời Gian 21 Năm Chống Mỹ & Xuân 1975', pos: { x: -13.6, y: 2.6, z: -20 }, rotY: Math.PI / 2, lessonRoom: 'gian_3', mode: 'timeline' },
  { id: 'board_g3_summary', roomId: 'gian_3', title: 'Nguyên Nhân Thắng Lợi & Ý Nghĩa Lịch Sử (1954–1975)', pos: { x: 17.6, y: 2.6, z: -20 }, rotY: -Math.PI / 2, lessonRoom: 'gian_3', sectionIndex: 6 },

  { id: 'board_g4_topic', roomId: 'gian_4', title: 'Bài 9: Bảo Vệ Biên Giới Tây Nam, Phía Bắc & Biển Đông', pos: { x: 40, y: 2.6, z: -21.6 }, rotY: 0, lessonRoom: 'gian_4', sectionIndex: 1 },
  { id: 'board_g4_timeline', roomId: 'gian_4', title: 'Dòng Thời Gian Bảo Vệ Tổ Quốc Từ Sau 4/1975 Đến Nay', pos: { x: 51.6, y: 2.6, z: -9 }, rotY: -Math.PI / 2, lessonRoom: 'gian_4', mode: 'timeline' },
  { id: 'board_g4_lessons', roomId: 'gian_4', title: 'Khu Vực Tổng Kết: 4 Bài Học Lịch Sử (1945–Nay)', pos: { x: 31, y: 2.6, z: 3.6 }, rotY: Math.PI, lessonRoom: 'gian_4', sectionIndex: 3 }
];

export const GUIDED_STOPS = [
  { id: 'dong_son_drum', title: 'Sảnh Chính — Trống đồng Đông Sơn (Ngọc Lũ)', subtitle: 'Điểm khởi nguồn di sản văn hóa Việt Nam' },
  { id: 'museum_architecture_map', title: 'Sảnh Chính — Sa bàn Kiến trúc Bảo tàng', subtitle: 'Tổng quan 4 gian triển lãm lịch sử' },
  { id: 'ba_dinh_podium', title: 'Gian 1 — Lễ đài Quảng trường Ba Đình (2/9/1945)', subtitle: 'Bài 6: Cách mạng tháng 8 năm 1945' },
  { id: 'mic_loudspeaker_1945', title: 'Gian 1 — Micro & Loa phát thanh Tuyên ngôn Độc lập', subtitle: 'Giây phút khai sinh nước Việt Nam Dân chủ Cộng hòa' },
  { id: 'vintage_car_1945', title: 'Gian 1 — Xe ô tô cổ Tổng khởi nghĩa 1945', subtitle: 'Hà Nội, Huế, Sài Gòn giành chính quyền' },
  { id: 'cargo_bicycle_dbp', title: 'Gian 2 — Xe đạp thồ tiếp vận Điện Biên Phủ', subtitle: 'Bài 7: Kháng chiến chống thực dân Pháp (1945–1954)' },
  { id: 'supply_truck_molotova', title: 'Gian 2 — Xe vận tải quân sự GAZ-51 (Molotova)', subtitle: 'Sau Chiến dịch Biên giới Thu – Đông 1950' },
  { id: 'howitzer_105mm', title: 'Gian 2 — Lựu pháo 105mm tại Điện Biên Phủ', subtitle: 'Kỳ tích kéo pháo vượt núi rừng Tây Bắc' },
  { id: 'dien_bien_phu_terrain', title: 'Gian 2 — Sa bàn Chiến dịch Điện Biên Phủ (1954)', subtitle: '56 ngày đêm làm phá sản hoàn toàn kế hoạch Na-va' },
  { id: 'uh1_helicopter', title: 'Gian 3 — Trực thăng UH-1 ("Trực thăng vận")', subtitle: 'Bài 8: Chiến thắng Ấp Bắc (1963) đánh bại chiến thuật mới của Mỹ' },
  { id: 'truong_son_truck', title: 'Gian 3 — Xe tải Đường Trường Sơn', subtitle: 'Hậu phương lớn miền Bắc chi viện tiền tuyến lớn miền Nam' },
  { id: 'mig21_jet', title: 'Gian 3 — Tiêm kích MiG-21', subtitle: '12 ngày đêm "Điện Biên Phủ trên không" (12/1972)' },
  { id: 'truong_son_map_3d', title: 'Gian 3 — Sa bàn Đường Trường Sơn & Xuân 1975', subtitle: 'Ba chiến dịch lớn Tây Nguyên, Huế – Đà Nẵng, Hồ Chí Minh' },
  { id: 'unnumbered_ship', title: 'Gian 3 — Tàu vận tải Chi viện & Giải phóng đảo', subtitle: 'Hoàn thành giải phóng hoàn toàn miền Nam (2/5/1975)' },
  { id: 'tank_t54_843', title: 'Gian 3 — Xe tăng T-54/59 tiến vào Dinh Độc Lập', subtitle: '10 giờ 45 phút ngày 30/4/1975 lịch sử' },
  { id: 'vietnam_sovereignty_map', title: 'Gian 4 — Bản đồ Lãnh thổ & Biển Đảo Việt Nam', subtitle: 'Bài 9: Bảo vệ biên giới Tây Nam, Phía Bắc & Biển Đông' },
  { id: 'truong_sa_lighthouse_stele', title: 'Gian 4 — Cột mốc Chủ quyền & Hải đăng Trường Sa', subtitle: 'Thực thi chủ quyền tại Hoàng Sa và Trường Sa' },
  { id: 'modern_development_pavilion', title: 'Gian 4 — Tàu Chấp pháp & Tổng kết Bài học Lịch sử', subtitle: 'Kết hợp xây dựng và bảo vệ Tổ quốc trong thời kỳ mới' }
];
