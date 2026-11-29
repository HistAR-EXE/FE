/**
 * G5 / M2 Full World Expansion Contract (Baseline 01/11/2026 Chapters 6, 10, 14, 15, 25, 27):
 * - 18 zones: S0..S5, L1-A..L1-D, L2-A..L2-D, L3-A..L3-D
 * - 24 activities: A01..A24 with truth labels, 6-step rhythm, 1-tap accessibility alternatives, and source notes
 * - 8 cross-activity chains: C01..C08 (Table 105, Chapter 27)
 * - Free multi-turn NPC conversations (A22), sound echoes (A16), Cedar Falls context table (A23),
 *   and owner-scoped personal creative tools (A18 Postcard, A19 Exhibition, A20 Director's Cut, A21 Future Letter)
 */

export type TruthClassification = 'RECONSTRUCTED' | 'FICTIONAL_EDUCATIONAL' | 'MODERN_MEMORIAL' | 'GATED_SOURCE_PENDING'

export type M2InteractiveTarget = {
  id: string
  activity: string
  zone: 'S2' | 'S3' | 'S4' | 'L2-B'
  label: string
  action: string
  requires?: string
  description: string
  why: string
  payoff: string
  oneTapHint: string
  truth: TruthClassification
  at: [number, number]
  approach: [number, number]
  anchor: [number, number, number]
}

export const m2SurfaceTargets: Record<string, M2InteractiveTarget> = {
  // S2 FULL: A03 (Tráng bánh tráng Củ Chi) & A12 (Nghề dép cao su)
  A03_BATTER: {
    id: 'A03_BATTER',
    activity: 'A03',
    zone: 'S2',
    label: 'Dàn lò tráng bánh · Thau bột gạo và khuôn vải hơi',
    action: 'Múc bột gạo từ thau sành lên khuôn vải căng hơi nước',
    description: 'Bên dàn lò đất đun củi và vỏ dừa khô đỏ lửa, người thợ ngồi ghế thấp múc bột gạo trắng sánh từ thau sành da lươn, xoay đều gáo dừa trên mặt vải căng hơi nước nóng.',
    why: 'Góc tráng bánh gợi nghề bánh tráng Phú Hòa Đông – Củ Chi và vai trò của lao động chế biến lương thực trong đời sống xóm làng.',
    payoff: 'Lớp bột gạo mỏng tròn đã chín dẻo trên mặt vải hơi nước. Hãy dùng ống tre nhấc bánh sang giàn xào phên tre phơi nắng.',
    oneTapHint: 'Có thể dùng nút một chạm “Múc bột gạo từ thau sành lên khuôn vải căng hơi nước” thay cho thao tác kéo tay.',
    truth: 'RECONSTRUCTED',
    at: [-2.5, -1.0],
    approach: [-2.0, -1.0],
    anchor: [-2.5, 0.85, -1.0],
  },
  A03_SPREAD: {
    id: 'A03_SPREAD',
    activity: 'A03',
    zone: 'S2',
    label: 'Giàn xào phên tre phơi bánh tráng Củ Chi',
    action: 'Lăn ống tre trải bánh lên giàn phên mắt cáo',
    requires: 'A03_BATTER',
    description: 'Chiếc bánh mỏng chín bằng hơi nước được nhấc khéo bằng ống tre bọc vải và trải ngay ngắn lên các tấm phên tre đan mắt cáo trên giàn xào đón nắng vàng.',
    why: 'Hoàn tất mẻ bánh tráng Phú Hòa Đông nối liền mạch lương thực từ cối giã gạo đôi (S2) xuống bếp Hoàng Cầm (L1-C) và nguồn nước (L3-C).',
    payoff: 'Những chiếc bánh tráng trắng ngần in vân mắt cáo tre đã xếp đều trên giàn xào phơi nắng. Tuyến lương thực (C01) tiến thêm một mắt xích.',
    oneTapHint: 'Nút một chạm “Lăn ống tre trải bánh lên giàn phên mắt cáo” thực hiện trọn thao tác nhấc bánh không giới hạn thời gian.',
    truth: 'RECONSTRUCTED',
    at: [-3.5, 0.5],
    approach: [-3.0, 0.5],
    anchor: [-3.5, 0.88, 0.5],
  },
  A12_SOLE: {
    id: 'A12_SOLE',
    activity: 'A12',
    zone: 'S2',
    label: 'Bàn thợ dép · Đèn bão, thau ngâm quai & đế lốp khía rãnh',
    action: 'Quan sát thau nước ngâm quai và đục rãnh đế dép',
    description: 'Trên mặt bàn ván gỗ đặt cây đèn bão xanh ngọc và thau nhôm đựng nước ngâm các sợi quai cao su, cặp đế lốp xe cũ dày lộ lớp bố vải được vát gót và khía rãnh ngang chống trượt.',
    why: 'Ngâm ướt sợi quai cao su giúp dùi sắt kẹp luồn qua khe đế trơn tru, khi khô cao su nở khít chặt vào lớp bố vải mà không cần đinh hay keo dán.',
    payoff: 'Đế dép cao su khía rãnh đã được mở khe cân đối bên thau nước ngâm quai. Hãy luồn bốn quai chéo và quai hậu ở bàn kế bên.',
    oneTapHint: 'Thao tác minh họa an toàn bằng một chạm, không mô phỏng dao cắt sắc nhọn.',
    truth: 'RECONSTRUCTED',
    at: [2.5, -1.0],
    approach: [2.0, -1.0],
    anchor: [2.5, 0.78, -1.0],
  },
  A12_STRAP: {
    id: 'A12_STRAP',
    activity: 'A12',
    zone: 'S2',
    label: 'Bàn hoàn thiện · Đôi dép râu bốn quai chéo & quai hậu',
    action: 'Luồn quai dép chéo và quai hậu bằng dùi kẹp',
    requires: 'A12_SOLE',
    description: 'Chiếc dùi sắt cán gỗ kẹp từng đầu quai cao su dẹt vừa vớt khỏi thau nước, rút khít qua khe đế tạo thành hai quai bắt chéo ở mũi và vòng quai hậu ôm chắc cổ chân.',
    why: 'Đôi dép râu bốn quai bền bỉ theo bước chân người dân đi làm đồng, xách ki tre đào hầm (S3) rồi xếp gọn bên góc chiếu nghỉ dưới tầng 2 (L2-C).',
    payoff: 'Đôi dép râu bốn quai chéo và quai hậu đã hoàn thiện chắc chắn. Bạn sẽ gặp lại chính đôi dép này bên kệ nghỉ ngơi tầng 2 (L2-C).',
    oneTapHint: 'Nút một chạm “Luồn quai dép chéo và quai hậu bằng dùi kẹp” hoàn tất thao tác thủ công chính xác.',
    truth: 'RECONSTRUCTED',
    at: [3.5, 0.5],
    approach: [3.0, 0.5],
    anchor: [3.5, 0.78, 0.5],
  },

  // S3 FULL: A05 (Đan lát dưới ánh trăng), A06 (Lao động đào địa đạo), A10 (Hò đối đáp trên đồng ruộng)
  A05_STRIPS: {
    id: 'A05_STRIPS',
    activity: 'A05',
    zone: 'S3',
    label: 'Chiếu cói đan tre · Bó nan bên đèn dầu & nến sáp',
    action: 'Chọn và xếp nan tre đều tay trên chiếu cói',
    description: 'Trên đôi chiếu cói dệt viền đỏ trải phẳng bên ngọn đèn dầu chân thủy tinh xanh và cây nến sáp trắng cháy ấm, những thanh nan tre chẻ mỏng được xếp vuông góc làm khung đáy nong, rổ bên đôi dép râu tháo gọn mép chiếu.',
    why: 'Khi mặt trời lặn để tránh máy bay trinh sát ban ngày, ánh trăng chiến khu và ngọn đèn nhỏ là lúc bà con Củ Chi quây quần đan nong phơi lúa, thúng cạp vành vàng và chiếc ki xúc đất.',
    payoff: 'Khung nan dọc và nan ngang trên chiếu cói đã vào nếp. Hãy đan cài vành rổ ở điểm kế bên để hoàn thành chiếc thúng tre.',
    oneTapHint: 'Nút một chạm “Chọn và xếp nan tre đều tay trên chiếu cói” hỗ trợ xếp nan không cần kéo thả phức tạp.',
    truth: 'RECONSTRUCTED',
    at: [-2.5, -1.5],
    approach: [-2.0, -1.0],
    anchor: [-2.5, 0.55, -1.5],
  },
  A05_WEAVE: {
    id: 'A05_WEAVE',
    activity: 'A05',
    zone: 'S3',
    label: 'Vành nong & chồng thúng tre cạp vành vàng',
    action: 'Đan cài nan tre theo nhịp một đè một',
    requires: 'A05_STRIPS',
    description: 'Từng nan tre dẻo dai đan khít quanh vành mây tròn bên chồng thúng rổ cạp vành vàng, tạo nên vật dụng vừa đựng thóc mùa gặt vừa chuyền đất sét đào hầm trong đêm.',
    why: 'Nghề đan lát dưới trăng nối liền sản xuất lúa gạo trên cánh đồng với công cuộc kiến tạo mạng lưới địa đạo ngầm.',
    payoff: 'Chiếc thúng tre đã cạp xong vành miệng chắc chắn. Tiếng trò chuyện trên chiếu cói hòa cùng tiếng côn trùng đêm trăng ấm áp.',
    oneTapHint: 'Nút một chạm hoàn tất nhịp đan truyền thống.',
    truth: 'RECONSTRUCTED',
    at: [-3.5, -0.5],
    approach: [-3.0, -0.5],
    anchor: [-3.5, 0.58, -0.5],
  },
  A06_DIG: {
    id: 'A06_DIG',
    activity: 'A06',
    zone: 'S3',
    label: 'Điểm đào đất · Cuốc ngắn và sọt đất sét',
    action: 'Quan sát phân công đào và xúc đất vào thúng',
    description: 'Mô hình diễn giải cảnh người dân chia tổ đào đất sét pha sỏi bằng cuốc cán ngắn và gom đất vào thúng tre.',
    why: 'Cho thấy hệ thống địa đạo nhiều tầng (Q1–Q3) được hình thành từ sức lao động tập thể bền bỉ, không phải tự nhiên mà có.',
    payoff: 'Đất sét đã được xúc đầy thúng tre. Bước tiếp theo là chuyền thúng đất đi tản gọn để giữ kín dấu vết.',
    oneTapHint: 'Mô phỏng giáo dục về phân công lao động tập thể; không hướng dẫn kỹ thuật công sự thực chiến.',
    truth: 'RECONSTRUCTED',
    at: [2.5, -1.5],
    approach: [2.0, -1.0],
    anchor: [2.5, 0.65, -1.5],
  },
  A06_BASKET: {
    id: 'A06_BASKET',
    activity: 'A06',
    zone: 'S3',
    label: 'Đường chuyền thúng đất',
    action: 'Chuyền thúng đất theo hàng người cùng làm',
    requires: 'A06_DIG',
    description: 'Những chiếc thúng tre đan tay (A05) được chuyền nhịp nhàng từ miệng hố đào ra bờ đất xa để san phẳng.',
    why: 'Kết nối trực tiếp lao động trên mặt đất với cấu trúc cửa hầm ngụy trang (Q1), thông khí (Q2) và ba tầng hầm (Q3).',
    payoff: 'Chuyền thúng đất hoàn tất. Bạn đã thấy rõ gốc rễ lao động con người phía sau mạng lưới địa đạo (Tuyến công trình C02).',
    oneTapHint: 'Nút một chạm thực hiện nhịp chuyền thúng phối hợp cùng NPC.',
    truth: 'RECONSTRUCTED',
    at: [3.5, -0.5],
    approach: [3.0, -0.5],
    anchor: [3.5, 0.68, -0.5],
  },
  A10_LISTEN: {
    id: 'A10_LISTEN',
    activity: 'A10',
    zone: 'S3',
    label: 'Bờ mẫu đuốc tre · Nhịp hò cấy lúa đêm trăng',
    action: 'Lắng nghe câu hò mở đầu từ ruộng mạ đêm trăng',
    description: 'Bên hàng đuốc ống tre bập bùng soi bóng xuống ruộng nước, bà con và du kích đội nón tai bèo tay cầm bó mạ non vừa cấy lúa đêm vừa cất cao câu hò lao động đối đáp.',
    why: 'Trong vùng đất thép Củ Chi, đêm trăng là thời khắc vàng để bà con xuống đồng cấy lúa, gặt mùa và dùng tiếng hò giữ nhịp lạc quan.',
    payoff: 'Đã nghe trọn câu hò xướng vang lên bên ánh đuốc tre: “Trăng lên soi bóng bờ tre / Ai đan chiếc thúng, ai nghe câu hò…”.',
    oneTapHint: 'Hiển thị đầy đủ lời câu hò bằng văn bản rõ ràng cho cả chế độ tắt âm thanh.',
    truth: 'FICTIONAL_EDUCATIONAL',
    at: [-0.5, -2.2],
    approach: [-0.5, -1.5],
    anchor: [-0.5, 0.9, -2.2],
  },
  A10_CHANT: {
    id: 'A10_CHANT',
    activity: 'A10',
    zone: 'S3',
    label: 'Nhịp đáp lời hò bên ruộng lúa trăng chiến khu',
    action: 'Hòa giọng đáp lại câu hò cùng tổ cấy mạ',
    requires: 'A10_LISTEN',
    description: 'Chọn lời đáp mộc mạc bên bờ ruộng rực ánh đuốc tre để nối nhịp câu hò cùng những người dân và chiến sĩ đang cấy lúa dưới trăng.',
    why: 'Từ tiếng hò cấy mạ dưới trăng chiến khu (A10), mạch văn hóa cộng đồng sẽ nối tiếp sang sân khấu Đoàn văn công (A07) ở khu sinh hoạt (S4).',
    payoff: 'Câu hò đáp vang lên ấm áp giữa đồng lúa đêm trăng: “Thúng đan giữ hạt lúa vàng / Giữ tình xóm nhỏ, giữ làng bình yên.” (Biên tập phục dựng văn hóa).',
    oneTapHint: 'Chọn lời đáp bằng một nút bấm, không yêu cầu thu âm giọng nói hay chấm điểm nhịp.',
    truth: 'FICTIONAL_EDUCATIONAL',
    at: [0.8, -2.2],
    approach: [0.5, -1.5],
    anchor: [0.8, 0.9, -2.2],
  },

  // S4 FULL: A07 (Một đêm văn nghệ), A09 (Thanh niên đăng ký tòng quân), A11 (Phiên chợ kể chuyện)
  A07_WATCH: {
    id: 'A07_WATCH',
    activity: 'A07',
    zone: 'S4',
    label: 'Sân khấu phông màn xanh · Đêm văn nghệ Đoàn văn công',
    action: 'Dừng lại xem tiết mục song ca chiến khu dưới ánh đèn sân khấu',
    description: 'Giữa tán rừng tre đêm trăng, sân khấu căng phông màn vải xanh lá xếp nếp và cờ Mặt trận rực sáng ánh đèn; đôi nam nữ diễn viên văn công cùng tiếng đàn guitar mộc mạc hát vang phục vụ bộ đội và bà con ngồi kín chiếu cói.',
    why: 'Đời sống chiến khu Củ Chi về đêm luôn rực cháy niềm tin nhờ những buổi biểu diễn văn công sưởi ấm tinh thần quân dân.',
    payoff: 'Khúc hát chiến khu mộc mạc kết nối mọi người quanh sân. Hãy hòa nhịp vỗ tay cổ vũ cùng bà con trên chiếu cói ở điểm kế bên.',
    oneTapHint: 'Có lời mô tả tiết mục bằng văn bản; bạn có thể đọc và thực hiện bằng một chạm, không bắt buộc bật âm thanh.',
    truth: 'FICTIONAL_EDUCATIONAL',
    at: [-2.5, -1.8],
    approach: [-2.0, -1.0],
    anchor: [-2.5, 1.0, -1.8],
  },
  A07_CHORUS: {
    id: 'A07_CHORUS',
    activity: 'A07',
    zone: 'S4',
    label: 'Hàng ghế tre cổ vũ văn nghệ',
    action: 'Hòa nhịp vỗ tay và sẻ chia cùng bà con',
    requires: 'A07_WATCH',
    description: 'Tiếng vỗ tay nhịp nhàng và ánh mắt sẻ chia của người già, người trẻ sau mỗi câu hát giữ ấm tinh thần cả xóm.',
    why: 'Khi đi qua nhịp bầu trời đổi sắc (A08) rồi trở lại tiếng hát (A07), sự kiên cường của đời sống văn hóa càng hiện rõ.',
    payoff: 'Nhịp vỗ tay hòa cùng khúc ca khép lại tiết mục trong sự gắn kết ấm áp của cộng đồng.',
    oneTapHint: 'Nút một chạm “Hòa nhịp vỗ tay” hoàn tất trọn vẹn trải nghiệm văn nghệ.',
    truth: 'FICTIONAL_EDUCATIONAL',
    at: [-3.5, -0.5],
    approach: [-3.0, -0.5],
    anchor: [-3.5, 0.85, -0.5],
  },
  A09_LISTEN: {
    id: 'A09_LISTEN',
    activity: 'A09',
    zone: 'S4',
    label: 'Điểm đăng ký tòng quân · Tâm sự tuổi trẻ',
    action: 'Lắng nghe tâm sự bên bàn đăng ký tòng quân',
    description: 'Trong gian nhà vách phên tre đan trang nghiêm có bàn thờ Tổ quốc treo cờ Mặt trận nửa đỏ nửa xanh sao vàng và bình hoa cúc vàng, người thanh niên áo xanh chàm quấn khăn rằn đang nghiêng mình ghi tên lên đường.',
    why: 'Tái hiện góc nhìn nhân văn, chân thực về lòng yêu nước gắn liền với nỗi lưu luyến gia đình, ruộng vườn của tuổi trẻ Củ Chi.',
    payoff: 'Bạn đã lắng nghe lời trò chuyện trầm ấm giữa người cán bộ tuyển quân và người thanh niên trước giờ lên đường.',
    oneTapHint: 'Trải nghiệm quan sát và lắng nghe tự nguyện; không bắt người chơi đăng ký hay chấm điểm.',
    truth: 'FICTIONAL_EDUCATIONAL',
    at: [2.5, -1.8],
    approach: [2.0, -1.0],
    anchor: [2.5, 0.9, -1.8],
  },
  A09_FAREWELL: {
    id: 'A09_FAREWELL',
    activity: 'A09',
    zone: 'S4',
    label: 'Bàn trà tre · Lời dặn dò và khăn rằn kỷ vật',
    action: 'Chứng kiến lời dặn bên ấm trà và mảnh thư gửi lại',
    requires: 'A09_LISTEN',
    description: 'Bên bộ bàn ghế tre mộc mạc đặt ấm trà gốm trắng hoa lam, gia đình trao chiếc khăn rằn kỷ vật và lời dặn giữ gìn sức khỏe; người trẻ gửi lại mảnh thư hẹn ngày quê hương bình yên.',
    why: 'Mảnh thư của tuổi trẻ tại điểm đăng ký tòng quân (A09) dẫn mạch cảm xúc tới hoạt động “Một lá thư gửi tương lai” (A21) dưới ánh đèn dầu L2-B.',
    payoff: 'Khoảnh khắc chia tay bên bàn trà tre đã được ghi nhận, nối liền với tuyến Văn hóa cộng đồng (C04).',
    oneTapHint: 'Nút một chạm ghi nhận câu chuyện nhân văn mà không tạo áp lực lựa chọn đúng/sai.',
    truth: 'FICTIONAL_EDUCATIONAL',
    at: [3.5, -0.5],
    approach: [3.0, -0.5],
    anchor: [3.5, 0.85, -0.5],
  },
  A11_BROWSE: {
    id: 'A11_BROWSE',
    activity: 'A11',
    zone: 'S4',
    label: 'Gian chợ quê · Nông sản và vật dụng đời thường',
    action: 'Quan sát các sạp bánh tráng, rau củ và đồ đan tre',
    description: 'Phiên chợ nhỏ quy tụ bánh tráng từ xóm nghề (S2), thúng rổ đan tay từ bờ ruộng (S3) và củ mì, rau xanh cho bữa ăn.',
    why: 'Mỗi món hàng nhỏ trong chợ là một đầu mối kể chuyện về cách người dân tự túc và san sẻ nguồn lực.',
    payoff: 'Bạn đã nhận ra mối liên hệ giữa các vật phẩm trên sạp chợ với những khu lao động vừa đi qua.',
    oneTapHint: 'Quan sát trực quan bằng một chạm trên từng nhóm vật phẩm.',
    truth: 'RECONSTRUCTED',
    at: [-1.2, 1.2],
    approach: [-1.0, 0.5],
    anchor: [-1.2, 0.82, 1.2],
  },
  A11_CONNECT: {
    id: 'A11_CONNECT',
    activity: 'A11',
    zone: 'S4',
    label: 'Góc sẻ chia nhu yếu phẩm xuống hầm',
    action: 'Kết nối nguồn lương thực, thuốc lá cây và vải sạch',
    requires: 'A11_BROWSE',
    description: 'Một phần gạo, bánh tráng, thảo dược và vải sạch từ phiên chợ được gói gọn để chuyển xuống bếp (L1-C) và nơi chăm sóc (L3-B).',
    why: 'Hoàn chỉnh bức tranh hậu cần nhân dân: mặt đất và lòng đất nuôi dưỡng, nâng đỡ lẫn nhau (Tuyến con người C05).',
    payoff: 'Chuỗi sẻ chia từ phiên chợ mặt đất xuống không gian chăm sóc dưới hầm đã được kết nối trọn vẹn.',
    oneTapHint: 'Nút một chạm kết nối mạch hậu cần đời sống.',
    truth: 'RECONSTRUCTED',
    at: [1.2, 1.2],
    approach: [1.0, 0.5],
    anchor: [1.2, 0.82, 1.2],
  },
}

export const isM2SurfaceTarget = (id: string): boolean => Object.hasOwn(m2SurfaceTargets, id)
export const getM2SurfaceTarget = (id: string): M2InteractiveTarget | undefined => m2SurfaceTargets[id]

export const ALL_M2_ACTIVITY_TARGET_IDS: readonly string[] = [
  ...Object.keys(m2SurfaceTargets),
  'L2B_RECORDS',
  'L2B_LETTER',
  'A23_CAMPAIGN',
]

export const SERVER_CHECKPOINT_ZONES = new Set<string>([
  'S0', 'S1', 'S2', 'S3', 'S4', 'S5',
  'L1-A', 'L1-B', 'L1-C', 'L1-D',
  'L2-A', 'L2-B', 'L2-C', 'L2-D',
  'L3-A', 'L3-B', 'L3-C', 'L3-D',
])

export const SERVER_ACTIVITY_TARGETS = new Set<string>([
  'A02_PREPARE', 'A02_SMOKE',
  'A13_BELONGINGS', 'A13_REST',
  'A14_WATER', 'A14_SHARE',
  'A15_CLOTH', 'A15_CARE',
  ...ALL_M2_ACTIVITY_TARGET_IDS,
])

export type PostcardItem = {
  id: string
  zone: string
  zoneTitle: string
  caption: string
  frameStyle: 'SEPIA_SKETCH' | 'LANTERN_GLOW' | 'DAYLIGHT_ARCHIVE'
  watermark: 'TÁI DỰNG GIÁO DỤC / ẢNH SÁNG TẠO · TIMELENS'
  createdAt: string
  /** Missing on legacy metadata drafts; completed postcards contain an actual image. */
  imageDataUrl?: string
}

export type HeritageExhibitItem = {
  id: string
  title: string
  zone: string
  truth: TruthClassification
  reflection: string
}

export type HeritageExhibition = {
  themeTitle: string
  curatorNote: string
  itemIds: string[]
  updatedAt: string
  previewVerified?: true
}

export type DirectorsCutPlan = {
  title: string
  momentIds: string[]
  narrationStyle: 'EMPATHY' | 'ARCHITECTURAL' | 'COMMUNITY'
  durationSeconds: 45
  completed: boolean
  updatedAt: string
  rendered?: true
  playbackVerified?: true
}

export type FutureLetterEntry = {
  promptId: string
  recipient: string
  message: string
  savedAt: string
}

export type M2OwnerState = {
  version: 1
  activities: string[]
  echoesHeard: string[]
  npcTopicsSeen: string[]
  cedarFallsSections: string[]
  consentAccepted: boolean
  consentVersion?: 2
  postcards: PostcardItem[]
  exhibition: HeritageExhibition | null
  directorsCut: DirectorsCutPlan | null
  futureLetter: FutureLetterEntry | null
}

const M2_STORAGE_PREFIX = 'timelens-m2-state:'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const textValue = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const timestamp = (value: unknown): value is string => textValue(value) && Number.isFinite(Date.parse(value))
const stringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string')
const uniqueStrings = (value: unknown): string[] => Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string'))] : []

function isImageDataUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 4 * 1024 * 1024) return false
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match || match[2].length % 4 !== 0) return false
  // Reject placeholder strings and mismatched MIME signatures without decoding private images.
  return match[1] === 'png' ? match[2].startsWith('iVBORw0KGgo') && match[2].length >= 64
    : match[1] === 'jpeg' ? match[2].startsWith('/9j/') && match[2].length >= 64
      : match[2].length >= 32 && atob(match[2].slice(0, 24)).slice(0, 4) === 'RIFF' && atob(match[2].slice(0, 24)).slice(8, 12) === 'WEBP'
}

function readPostcard(value: unknown): PostcardItem | null {
  if (!isRecord(value) || !textValue(value.id) || !textValue(value.zone) || !textValue(value.zoneTitle)
    || typeof value.caption !== 'string' || typeof value.frameStyle !== 'string' || !['SEPIA_SKETCH', 'LANTERN_GLOW', 'DAYLIGHT_ARCHIVE'].includes(value.frameStyle)
    || value.watermark !== 'TÁI DỰNG GIÁO DỤC / ẢNH SÁNG TẠO · TIMELENS' || !timestamp(value.createdAt)) return null
  return {
    id: value.id, zone: value.zone, zoneTitle: value.zoneTitle, caption: value.caption,
    frameStyle: value.frameStyle as PostcardItem['frameStyle'], watermark: value.watermark, createdAt: value.createdAt,
    ...(isImageDataUrl(value.imageDataUrl) ? { imageDataUrl: value.imageDataUrl } : {}),
  }
}

export function isValidPostcard(value: unknown): value is PostcardItem {
  return readPostcard(value) !== null && isRecord(value) && isImageDataUrl(value.imageDataUrl)
}

function readExhibition(value: unknown): HeritageExhibition | null {
  if (!isRecord(value) || !textValue(value.themeTitle) || typeof value.curatorNote !== 'string'
    || !stringArray(value.itemIds) || !timestamp(value.updatedAt)) return null
  return {
    themeTitle: value.themeTitle, curatorNote: value.curatorNote, itemIds: [...value.itemIds], updatedAt: value.updatedAt,
    ...(value.previewVerified === true ? { previewVerified: true } : {}),
  }
}

export function isValidHeritageExhibition(value: unknown): value is HeritageExhibition {
  const exhibit = readExhibition(value)
  return exhibit !== null && exhibit.previewVerified === true && exhibit.itemIds.length >= 3 && exhibit.itemIds.length <= 5
    && new Set(exhibit.itemIds).size === exhibit.itemIds.length
    && exhibit.itemIds.every(id => HERITAGE_CANDIDATE_ITEMS.some(item => item.id === id))
}

function readDirectorsCut(value: unknown): DirectorsCutPlan | null {
  if (!isRecord(value) || !textValue(value.title) || !stringArray(value.momentIds)
    || typeof value.narrationStyle !== 'string' || !['EMPATHY', 'ARCHITECTURAL', 'COMMUNITY'].includes(value.narrationStyle)
    || value.durationSeconds !== 45 || !timestamp(value.updatedAt)) return null
  return {
    title: value.title, momentIds: [...value.momentIds], narrationStyle: value.narrationStyle as DirectorsCutPlan['narrationStyle'],
    durationSeconds: 45, updatedAt: value.updatedAt,
    completed: value.completed === true && value.rendered === true && value.playbackVerified === true,
    ...(value.rendered === true ? { rendered: true } : {}),
    ...(value.playbackVerified === true ? { playbackVerified: true } : {}),
  }
}

export function isValidDirectorsCut(value: unknown): value is DirectorsCutPlan {
  const film = readDirectorsCut(value)
  return film !== null && film.completed && film.rendered === true && film.playbackVerified === true
    && film.momentIds.length === 3 && new Set(film.momentIds).size === 3
    && film.momentIds.every(id => DIRECTORS_CUT_MOMENTS.some(moment => moment.id === id))
}

export function isValidFutureLetter(value: unknown): value is FutureLetterEntry {
  return isRecord(value) && textValue(value.promptId) && FUTURE_LETTER_PROMPTS.some(prompt => prompt.id === value.promptId)
    && textValue(value.recipient) && textValue(value.message) && timestamp(value.savedAt)
}

function normalizeM2OwnerState(value: unknown): M2OwnerState {
  if (!isRecord(value) || value.version !== 1) return initialM2OwnerState()
  const directorsCut = readDirectorsCut(value.directorsCut)
  if (directorsCut && !isValidDirectorsCut(value.directorsCut)) directorsCut.completed = false
  return {
    version: 1,
    activities: uniqueStrings(value.activities), echoesHeard: uniqueStrings(value.echoesHeard),
    npcTopicsSeen: uniqueStrings(value.npcTopicsSeen), cedarFallsSections: uniqueStrings(value.cedarFallsSections),
    consentAccepted: value.consentAccepted === true && value.consentVersion === 2, consentVersion: 2,
    postcards: Array.isArray(value.postcards) ? value.postcards.map(readPostcard).filter((item): item is PostcardItem => item !== null) : [],
    exhibition: readExhibition(value.exhibition), directorsCut,
    futureLetter: isValidFutureLetter(value.futureLetter) ? {
      promptId: value.futureLetter.promptId, recipient: value.futureLetter.recipient,
      message: value.futureLetter.message, savedAt: value.futureLetter.savedAt,
    } : null,
  }
}

export function initialM2OwnerState(): M2OwnerState {
  return {
    version: 1,
    activities: [],
    echoesHeard: [],
    npcTopicsSeen: [],
    cedarFallsSections: [],
    consentAccepted: false, consentVersion: 2,
    postcards: [],
    exhibition: null,
    directorsCut: null,
    futureLetter: null,
  }
}

export function readM2OwnerState(owner = 'guest', storage?: Pick<Storage, 'getItem'>): M2OwnerState {
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem(M2_STORAGE_PREFIX + owner)
    if (!raw) return initialM2OwnerState()
    return normalizeM2OwnerState(JSON.parse(raw))
  } catch {
    return initialM2OwnerState()
  }
}

export function saveM2OwnerState(owner = 'guest', state: M2OwnerState, storage?: Pick<Storage, 'setItem'>): boolean {
  try {
    const target = storage ?? globalThis.localStorage
    if (!target) return false
    target.setItem(M2_STORAGE_PREFIX + owner, JSON.stringify(normalizeM2OwnerState(state)))
    return true
  } catch {
    return false
  }
}

export function clearM2PersonalCreations(owner = 'guest', storage?: Pick<Storage, 'getItem' | 'setItem'>): M2OwnerState {
  const current = readM2OwnerState(owner, storage)
  const next: M2OwnerState = {
    ...current,
    consentAccepted: false, consentVersion: 2,
    postcards: [],
    exhibition: null,
    directorsCut: null,
    futureLetter: null,
  }
  if (!saveM2OwnerState(owner, next, storage)) throw new Error('Không thể xóa dữ liệu: bộ nhớ lưu trữ của thiết bị không khả dụng.')
  return next
}

export type ActivityCatalogEntry = {
  code: string
  title: string
  zone: string
  category: 'CRAFT_LABOR' | 'CULTURE_COMMUNITY' | 'UNDERGROUND_LIFE' | 'CREATIVE_REFLECTION' | 'BRIDGE_CONTEXT'
  truth: TruthClassification
  summary: string
  isCompleted: (ctx: ActivityCompletionContext) => boolean
}

export type ActivityCompletionContext = {
  facts: readonly string[]
  livingDone: readonly string[]
  riceProcessed: number
  memorialChoice?: string | null
  memorialPhase?: string | null
  epilogueReturned?: boolean
  atmosphereSeen?: boolean
  echoSeen?: boolean
  modelCompared?: boolean
  m2: M2OwnerState
}

export const ACTIVITY_CATALOG_24: readonly ActivityCatalogEntry[] = [
  {
    code: 'A01',
    title: 'Tưởng niệm yên lặng',
    zone: 'S5',
    category: 'CREATIVE_REFLECTION',
    truth: 'MODERN_MEMORIAL',
    summary: 'Đặt hoa, thắp hương hoặc đứng lặng tự nguyện tại không gian tưởng niệm Củ Chi hiện đại (khởi công 1993, khánh thành 1995).',
    isCompleted: ctx => Boolean(ctx.memorialPhase && ctx.memorialPhase !== 'IDLE'),
  },
  {
    code: 'A02',
    title: 'Nấu cơm bếp Hoàng Cầm',
    zone: 'L1-C',
    category: 'UNDERGROUND_LIFE',
    truth: 'RECONSTRUCTED',
    summary: 'Chuẩn bị nồi gạo, nước và quan sát nguyên lý tản khói qua các khoang đất ẩm dưới lòng đất.',
    isCompleted: ctx => ctx.livingDone.includes('A02_PREPARE') && ctx.livingDone.includes('A02_SMOKE'),
  },
  {
    code: 'A03',
    title: 'Tráng bánh tráng Củ Chi',
    zone: 'S2',
    category: 'CRAFT_LABOR',
    truth: 'RECONSTRUCTED',
    summary: 'Múc bột gạo lên khuôn vải căng hơi nước và trải bánh lên phen tre phơi nắng tại xóm nghề.',
    isCompleted: ctx => ctx.livingDone.includes('A03_BATTER') && ctx.livingDone.includes('A03_SPREAD'),
  },
  {
    code: 'A04',
    title: 'Giã gạo cùng nhau',
    zone: 'S2',
    category: 'CRAFT_LABOR',
    truth: 'RECONSTRUCTED',
    summary: 'Phối hợp 6 nhịp chày luân phiên cùng người dân xóm nghề và đối chiếu mẻ lúa trước/sau.',
    isCompleted: ctx => ctx.riceProcessed >= 6,
  },
  {
    code: 'A05',
    title: 'Đan lát dưới ánh trăng',
    zone: 'S3',
    category: 'CRAFT_LABOR',
    truth: 'RECONSTRUCTED',
    summary: 'Chọn nan tre và đan nong, thúng dưới ánh trăng chiều tối nơi bờ ruộng.',
    isCompleted: ctx => ctx.livingDone.includes('A05_STRIPS') && ctx.livingDone.includes('A05_WEAVE'),
  },
  {
    code: 'A06',
    title: 'Lao động đào địa đạo',
    zone: 'S3',
    category: 'CRAFT_LABOR',
    truth: 'RECONSTRUCTED',
    summary: 'Quan sát phân công đào đất sét và chuyền thúng đất tập thể tạo dựng mạng lưới hầm ngầm.',
    isCompleted: ctx => ctx.livingDone.includes('A06_DIG') && ctx.livingDone.includes('A06_BASKET'),
  },
  {
    code: 'A07',
    title: 'Một đêm văn nghệ',
    zone: 'S4',
    category: 'CULTURE_COMMUNITY',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Xem tiết mục ca kịch dưới ánh đèn dầu và hòa nhịp vỗ tay cổ vũ đời sống tinh thần.',
    isCompleted: ctx => ctx.livingDone.includes('A07_WATCH') && ctx.livingDone.includes('A07_CHORUS'),
  },
  {
    code: 'A08',
    title: 'Khi bầu trời đổi sắc',
    zone: 'S1 / S3 / S4 / L1-C',
    category: 'BRIDGE_CONTEXT',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Trải nghiệm nhịp cảnh báo trước – lắng nghe – trở lại nhịp sống yên bình, có phụ đề và quyền bỏ qua.',
    isCompleted: ctx => Boolean(ctx.atmosphereSeen),
  },
  {
    code: 'A09',
    title: 'Thanh niên đăng ký tòng quân',
    zone: 'S4',
    category: 'CULTURE_COMMUNITY',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Lắng nghe tâm sự đa chiều của người trẻ và gia đình trước lúc lên đường, giữ sắc thái nhân văn.',
    isCompleted: ctx => ctx.livingDone.includes('A09_LISTEN') && ctx.livingDone.includes('A09_FAREWELL'),
  },
  {
    code: 'A10',
    title: 'Hò đối đáp trên đồng ruộng',
    zone: 'S3',
    category: 'CULTURE_COMMUNITY',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Lắng nghe và đáp lại câu hò lao động đã biên tập trên cánh đồng lúa Củ Chi.',
    isCompleted: ctx => ctx.livingDone.includes('A10_LISTEN') && ctx.livingDone.includes('A10_CHANT'),
  },
  {
    code: 'A11',
    title: 'Phiên chợ kể chuyện',
    zone: 'S4',
    category: 'CULTURE_COMMUNITY',
    truth: 'RECONSTRUCTED',
    summary: 'Khám phá sạp nông sản, bánh tráng, đồ đan và kết nối nguồn hậu cần sẻ chia xuống hầm.',
    isCompleted: ctx => ctx.livingDone.includes('A11_BROWSE') && ctx.livingDone.includes('A11_CONNECT'),
  },
  {
    code: 'A12',
    title: 'Nghề dép cao su',
    zone: 'S2',
    category: 'CRAFT_LABOR',
    truth: 'RECONSTRUCTED',
    summary: 'Quan sát đế cao su tái chế, mở rãnh và luồn quai dép bằng dùi kẹp thủ công.',
    isCompleted: ctx => ctx.livingDone.includes('A12_SOLE') && ctx.livingDone.includes('A12_STRAP'),
  },
  {
    code: 'A13',
    title: 'Góc nghỉ ngơi và đồ dùng',
    zone: 'L2-C',
    category: 'UNDERGROUND_LIFE',
    truth: 'RECONSTRUCTED',
    summary: 'Xếp túi vải, dép cao su lên kệ gỗ và trải lại góc chiếu nghỉ ngơi nơi tầng hầm giữa.',
    isCompleted: ctx => ctx.livingDone.includes('A13_BELONGINGS') && ctx.livingDone.includes('A13_REST'),
  },
  {
    code: 'A14',
    title: 'Gánh nước và chia nước',
    zone: 'L3-C',
    category: 'UNDERGROUND_LIFE',
    truth: 'RECONSTRUCTED',
    summary: 'Múc nước từ chum dự trữ và chia sẻ nguồn nước quý cho cả gian bếp lẫn nơi chăm sóc.',
    isCompleted: ctx => ctx.livingDone.includes('A14_WATER') && ctx.livingDone.includes('A14_SHARE'),
  },
  {
    code: 'A15',
    title: 'Chuẩn bị góc chăm sóc',
    zone: 'L3-B',
    category: 'UNDERGROUND_LIFE',
    truth: 'RECONSTRUCTED',
    summary: 'Chuẩn bị khăn sạch, nước ấm tại bàn sơ cứu và đưa khay vật dụng tới bên giường chăm sóc.',
    isCompleted: ctx => ctx.livingDone.includes('A15_CLOTH') && ctx.livingDone.includes('A15_CARE'),
  },
  {
    code: 'A16',
    title: 'Đi theo tiếng vọng',
    zone: 'S1 / S2 / S3 / S4 / L1-C / L2-B',
    category: 'BRIDGE_CONTEXT',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Lần theo âm thanh không gian (hoặc chỉ dẫn chữ tương đương khi tắt tiếng) để gặp con người và câu chuyện.',
    isCompleted: ctx => Boolean(ctx.echoSeen || ctx.m2.echoesHeard.length > 0),
  },
  {
    code: 'A17',
    title: 'Hai lớp thời gian, một địa điểm',
    zone: 'S4 / L2-D / S5',
    category: 'BRIDGE_CONTEXT',
    truth: 'GATED_SOURCE_PENDING',
    summary: 'Cầu nối đối chiếu 1967 và hiện tại; giữ trạng thái khóa tọa độ thực địa cho tới khi có hai lớp tư liệu cùng vị trí đủ căn cứ.',
    // Reading a limitation or completing synthesis cannot supply the missing same-site sources.
    isCompleted: () => false,
  },
  {
    code: 'A18',
    title: 'Máy ảnh thời gian & Bưu thiếp',
    zone: 'Mọi khu / L2-B',
    category: 'CREATIVE_REFLECTION',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Lưu lại khung hình ấn tượng kèm chú thích cá nhân và nhãn “TÁI DỰNG GIÁO DỤC / ẢNH SÁNG TẠO”.',
    isCompleted: ctx => ctx.m2.consentAccepted && ctx.m2.postcards.some(isValidPostcard),
  },
  {
    code: 'A19',
    title: 'Triển lãm di sản của tôi',
    zone: 'Atlas / L2-B',
    category: 'CREATIVE_REFLECTION',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Chọn 3–5 hiện vật, công việc hoặc mảnh chuyện để sắp xếp thành góc trưng bày ký ức cá nhân.',
    isCompleted: ctx => ctx.m2.consentAccepted && isValidHeritageExhibition(ctx.m2.exhibition),
  },
  {
    code: 'A20',
    title: 'Phim hành trình 30–60 giây',
    zone: 'Atlas / S5',
    category: 'CREATIVE_REFLECTION',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Kết hợp ba minh họa giáo dục gốc với phụ đề thành trình chiếu tóm tắt hành trình 45 giây.',
    isCompleted: ctx => ctx.m2.consentAccepted && isValidDirectorsCut(ctx.m2.directorsCut),
  },
  {
    code: 'A21',
    title: 'Một lá thư gửi tương lai',
    zone: 'L2-B / S5',
    category: 'CREATIVE_REFLECTION',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Đọc mảnh ghi chép tại phòng họp ngầm (L2-B) và lưu lại lời nhắn suy ngẫm gửi từ hôm nay.',
    isCompleted: ctx => ctx.m2.consentAccepted && isValidFutureLetter(ctx.m2.futureLetter),
  },
  {
    code: 'A22',
    title: 'Trò chuyện tự do với người dân',
    zone: 'S1 / S2 / S3 / S4 / L1-C / L2-B / L2-C / L3-B / L3-C',
    category: 'CULTURE_COMMUNITY',
    truth: 'FICTIONAL_EDUCATIONAL',
    summary: 'Trò chuyện nhiều lượt theo chủ đề với các nhân vật hư cấu giáo dục; lời kể đổi theo những gì bạn đã khám phá.',
    isCompleted: ctx => Boolean(ctx.echoSeen || ctx.m2.npcTopicsSeen.length > 0),
  },
  {
    code: 'A23',
    title: 'Sa bàn bối cảnh chiến dịch Cedar Falls',
    zone: 'S4',
    category: 'BRIDGE_CONTEXT',
    truth: 'RECONSTRUCTED',
    summary: 'Đọc bản đồ bối cảnh tháng 01/1967 có dẫn nguồn [R01, R02, R03], phân biệt vùng Tam giác sắt với địa đạo Củ Chi.',
    isCompleted: ctx => ctx.livingDone.includes('A23_CAMPAIGN'),
  },
  {
    code: 'A24',
    title: 'Xem mô hình tương tác & đối chiếu tư liệu',
    zone: 'L2-D',
    category: 'BRIDGE_CONTEXT',
    truth: 'RECONSTRUCTED',
    summary: 'Tách/ghép 4 lớp địa đạo trên sa bàn L2-D kèm sơ đồ 2D; phần video/360 thực địa giữ cổng chờ tư liệu bản quyền.',
    isCompleted: ctx => Boolean(ctx.modelCompared),
  },
]

export type ActivityStatus = 'LOCKED' | 'PARTIAL' | 'COMPLETE' | 'AVAILABLE'

/** Catalog status includes source scope; A24's working model does not clear its gated video/360 material. */
export function getActivityStatus(entryOrCode: ActivityCatalogEntry | string, ctx: ActivityCompletionContext): ActivityStatus {
  const entry = typeof entryOrCode === 'string' ? ACTIVITY_CATALOG_24.find(item => item.code === entryOrCode) : entryOrCode
  if (!entry || entry.truth === 'GATED_SOURCE_PENDING') return 'LOCKED'
  if (entry.code === 'A24') return ctx.modelCompared ? 'PARTIAL' : 'AVAILABLE'
  if (entry.isCompleted(ctx)) return 'COMPLETE'
  const partial = ctx.livingDone.some(id => id.startsWith(`${entry.code}_`))
    || (entry.code === 'A04' && ctx.riceProcessed > 0)
    || (entry.code === 'A18' && ctx.m2.postcards.length > 0)
    || (entry.code === 'A19' && ctx.m2.exhibition !== null)
    || (entry.code === 'A20' && ctx.m2.directorsCut !== null)
    || (entry.code === 'A21' && (ctx.livingDone.includes('L2B_LETTER') || ctx.m2.futureLetter !== null))
    || (entry.code === 'A23' && ctx.m2.cedarFallsSections.length > 0)
  return partial ? 'PARTIAL' : 'AVAILABLE'
}

export type CrossActivityChain = {
  code: 'C01' | 'C02' | 'C03' | 'C04' | 'C05' | 'C06' | 'C07' | 'C08'
  title: string
  steps: readonly string[]
  meaning: string
  callbackLine: string
  isUnlocked: (ctx: ActivityCompletionContext) => boolean
  progressCount: (ctx: ActivityCompletionContext) => { done: number; total: number }
}

const hasActivity = (code: string, ctx: ActivityCompletionContext): boolean =>
  ACTIVITY_CATALOG_24.find(a => a.code === code)?.isCompleted(ctx) ?? false

export const CROSS_ACTIVITY_CHAINS_8: readonly CrossActivityChain[] = [
  {
    code: 'C01',
    title: 'Tuyến Lương thực',
    steps: ['A04', 'A03', 'A02', 'A14'],
    meaning: 'Hạt gạo đi qua bàn tay giã gạo, khuôn bánh tráng, căn bếp không khói và từng gàu nước chia sẻ dưới đất.',
    callbackLine: 'Người nấu bếp (L1-C) & Người tráng bánh (S2): “Mẻ gạo giã trên sân và gàu nước tầng sâu đã gặp nhau trong bữa ăn ấm của cả xóm.”',
    progressCount: ctx => {
      const checks = [hasActivity('A04', ctx), hasActivity('A03', ctx), hasActivity('A02', ctx), hasActivity('A14', ctx)]
      return { done: checks.filter(Boolean).length, total: 4 }
    },
    isUnlocked: ctx => ['A04', 'A03', 'A02', 'A14'].every(c => hasActivity(c, ctx)),
  },
  {
    code: 'C02',
    title: 'Tuyến Công trình',
    steps: ['A06', 'Q1', 'Q2', 'Q3'],
    meaning: 'Mỗi đoạn hầm, nắp cửa ngụy trang và lỗ thông khí đều là kết quả của lao động tập thể bền bỉ.',
    callbackLine: 'Người đào đất (S3): “Từng thúng đất chuyền tay trên mặt ruộng chính là điểm khởi đầu của ba tầng hầm vững chãi dưới chân bạn.”',
    progressCount: ctx => {
      const checks = [
        hasActivity('A06', ctx),
        ctx.facts.includes('ENTRANCE_CONFIRMED'),
        ctx.facts.includes('AIR_MEANING_CONFIRMED'),
        ctx.facts.includes('STRUCT_MEANING_CONFIRMED'),
      ]
      return { done: checks.filter(Boolean).length, total: 4 }
    },
    isUnlocked: ctx =>
      hasActivity('A06', ctx) &&
      ctx.facts.includes('ENTRANCE_CONFIRMED') &&
      ctx.facts.includes('AIR_MEANING_CONFIRMED') &&
      ctx.facts.includes('STRUCT_MEANING_CONFIRMED'),
  },
  {
    code: 'C03',
    title: 'Tuyến Nghề và sáng tạo',
    steps: ['A12', 'A13', 'A22'],
    meaning: 'Những vật dụng nhỏ như đôi dép cao su và chiếc túi vải giữ nhịp sống bình thường trong hoàn cảnh đặc biệt.',
    callbackLine: 'Người thợ dép (S2) & Người vá áo (L2-C): “Đôi dép luồn quai trên sân nắng nay nằm gọn bên góc chiếu nghỉ dưới hầm.”',
    progressCount: ctx => {
      const checks = [hasActivity('A12', ctx), hasActivity('A13', ctx), hasActivity('A22', ctx)]
      return { done: checks.filter(Boolean).length, total: 3 }
    },
    isUnlocked: ctx => ['A12', 'A13', 'A22'].every(c => hasActivity(c, ctx)),
  },
  {
    code: 'C04',
    title: 'Tuyến Văn hóa cộng đồng',
    steps: ['A10', 'A07', 'A09', 'A21'],
    meaning: 'Tiếng hò đồng ruộng, đêm văn nghệ, lời tiễn biệt tuổi trẻ và lá thư gửi tương lai đặt niềm vui cạnh hy vọng.',
    callbackLine: 'Đội văn nghệ (S4) & Người ghi chép (L2-B): “Câu hò ngoài đồng và lời ca dưới ánh đèn dầu đã hóa thành dòng chữ gửi lại cho mai sau.”',
    progressCount: ctx => {
      const checks = [hasActivity('A10', ctx), hasActivity('A07', ctx), hasActivity('A09', ctx), hasActivity('A21', ctx)]
      return { done: checks.filter(Boolean).length, total: 4 }
    },
    isUnlocked: ctx => ['A10', 'A07', 'A09', 'A21'].every(c => hasActivity(c, ctx)),
  },
  {
    code: 'C05',
    title: 'Tuyến Con người',
    steps: ['A11', 'A04', 'A15', 'Q5'],
    meaning: 'Một cộng đồng đứng vững nhờ sự nâng đỡ lẫn nhau từ phiên chợ mặt đất tới giường chăm sóc tầng sâu.',
    callbackLine: 'Người chăm sóc (L3-B): “Mảnh vải sạch từ phiên chợ và phần gạo giã chung đã trở thành sự chăm lo ấm áp dưới lòng đất.”',
    progressCount: ctx => {
      const checks = [hasActivity('A11', ctx), hasActivity('A04', ctx), hasActivity('A15', ctx), ctx.facts.includes('CARE_MEANING_CONFIRMED')]
      return { done: checks.filter(Boolean).length, total: 4 }
    },
    isUnlocked: ctx => hasActivity('A11', ctx) && hasActivity('A04', ctx) && hasActivity('A15', ctx) && ctx.facts.includes('CARE_MEANING_CONFIRMED'),
  },
  {
    code: 'C06',
    title: 'Tuyến Không gian / thời gian',
    steps: ['Q3', 'A17', 'A23'],
    meaning: 'Hiểu cả cấu trúc ba tầng dưới đất lẫn bối cảnh lịch sử tháng 01/1967 và giới hạn tư liệu đối chiếu trên mặt đất.',
    callbackLine: 'Chrono: “Khi đặt mặt cắt ba tầng cạnh sa bàn bối cảnh 01/1967, ta hiểu vì sao từng lớp đất lại gắn chặt với lịch sử vùng đất này.”',
    progressCount: ctx => {
      const checks = [ctx.facts.includes('STRUCT_MEANING_CONFIRMED'), hasActivity('A17', ctx), hasActivity('A23', ctx)]
      return { done: checks.filter(Boolean).length, total: 3 }
    },
    isUnlocked: ctx => ctx.facts.includes('STRUCT_MEANING_CONFIRMED') && hasActivity('A17', ctx) && hasActivity('A23', ctx),
  },
  {
    code: 'C07',
    title: 'Tuyến Ký ức cá nhân',
    steps: ['A16', 'A18', 'A19', 'A20'],
    meaning: 'Người chơi đi từ lắng nghe tiếng vọng đến lưu giữ bưu thiếp, trưng bày di sản và kể lại thước phim hành trình.',
    callbackLine: 'An Miên: “Từ một người ghé thăm, bạn đã trở thành người lưu giữ và kể lại câu chuyện Mạch Sống bằng góc nhìn trân trọng.”',
    progressCount: ctx => {
      const checks = [hasActivity('A16', ctx), hasActivity('A18', ctx), hasActivity('A19', ctx), hasActivity('A20', ctx)]
      return { done: checks.filter(Boolean).length, total: 4 }
    },
    isUnlocked: ctx => ['A16', 'A18', 'A19', 'A20'].every(c => hasActivity(c, ctx)),
  },
  {
    code: 'C08',
    title: 'Tuyến Khép lại',
    steps: ['Q6', 'Epilogue', 'A01', 'A21'],
    meaning: 'Lịch sử khép lại bằng sự hội tụ Mạch Sống, bước trở về Củ Chi hôm nay, nghi thức tri ân và lời nhắn gửi tương lai.',
    callbackLine: 'Chrono: “Hành trình 1967 khép lại nơi sân tưởng niệm hôm nay, nhưng lời nhắn bạn gửi lại vẫn tiếp nối mạch ký ức ấy.”',
    progressCount: ctx => {
      const checks = [
        ctx.facts.includes('MS_SYNTHESIS_COMPLETE'),
        ctx.epilogueReturned === true,
        hasActivity('A01', ctx),
        hasActivity('A21', ctx),
      ]
      return { done: checks.filter(Boolean).length, total: 4 }
    },
    isUnlocked: ctx => ctx.facts.includes('MS_SYNTHESIS_COMPLETE') && ctx.epilogueReturned === true && hasActivity('A01', ctx) && hasActivity('A21', ctx),
  },
]

export type NpcTopicDefinition = {
  id: string
  question: string
  title: string
  reply: (ctx: ActivityCompletionContext) => string
}

export type ZoneNpcProfile = {
  targetId: string
  zone: string
  speakerLabel: string
  roleTitle: string
  sceneIntro: string
  echoId: string
  echoPrompt: string
  echoDescription: string
  topics: readonly NpcTopicDefinition[]
}

export const ZONE_NPC_PROFILES: Record<string, ZoneNpcProfile> = {
  NPC_LIAISON: {
    targetId: 'NPC_LIAISON',
    zone: 'S1',
    speakerLabel: 'CHIẾN SĨ GIAO LIÊN · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người dẫn đường thầm lặng nơi chốt gác chòi lá bìa rừng',
    sceneIntro: 'Dưới mái chòi lợp lá dừa nước bên hàng rào gỗ chắn miệng hầm trú ẩn, nữ chiến sĩ giao liên áo bà ba đen quàng khăn rằn Nam Bộ, khoác áo choàng vải dù ngụy trang khẽ đưa tay phải lên vành nón tai bèo chào bạn.',
    echoId: 'ECHO_S1_CANOPY',
    echoPrompt: 'Tiếng lá khô xào xạc rất khẽ và tiếng quai dép cao su dừng lại dưới mái chòi phía tây.',
    echoDescription: 'Âm thanh rừng cây và tiếng trò chuyện nhỏ của người giao liên tại bìa rừng S1. Âm thanh tổng hợp minh họa.',
    topics: [
      {
        id: 'S1_LIAISON_ATTIRE',
        question: 'Trang phục này có gì đặc biệt?',
        title: 'Trang phục hòa vào tán lá rừng Củ Chi',
        reply: () =>
          'Chiếc nón mềm giúp tránh vướng cành thấp. Áo choàng trong cảnh tái dựng lấy màu lá mục làm tham chiếu.',
      },
      {
        id: 'S1_LIAISON_OBSERVE',
        question: 'Tôi nên nhìn ở đâu?',
        title: 'Dấu vết trên lối mòn',
        reply: ctx =>
          ctx.facts.includes('ENTRANCE_CONFIRMED')
            ? 'Bạn đã tìm thấy lối vào. Xuống dưới, hãy để ý đường đi và không khí.'
            : 'Thấy chỗ lối mòn đột ngột mất dấu không? Lại gần rồi quan sát mặt đất.',
      },
      {
        id: 'S1_LIAISON_PERIMETER',
        question: 'Cổng tre căn cứ, ụ mối và giao thông hào quanh đây liên kết với nhau thế nào?',
        title: 'Lớp vỏ xanh che chở cả một xóm ngầm',
        reply: ctx =>
          ctx.facts.includes('AIR_MEANING_CONFIRMED') && ctx.facts.includes('STRUCT_MEANING_CONFIRMED')
            ? 'Bạn đã đi qua cả tuyến thông khí (L1-B) lẫn ba tầng hầm nên thấy trọn bức tranh rồi: cổng tre mở vào vùng căn cứ, giao thông hào chữ Z và hầm chữ A đỡ áp lực trên mặt đất, còn những ụ mối đất sét âm thầm đưa dưỡng khí xuống nuôi sự sống bên dưới.'
            : 'Bìa rừng không chỉ là khoảng cây trống: phía bắc có cổng tre khu căn cứ dưới vòm tầm vông, bên đông là giao thông hào chữ Z phủ rêu dẫn sang hầm chữ A, còn các ụ mối đất sét lại giấu ống thông hơi cho lòng đất.',
      },
    ],
  },
  NPC_SENTRY: {
    targetId: 'NPC_SENTRY',
    zone: 'S1',
    speakerLabel: 'CHIẾN SĨ DU KÍCH TRỰC GÁC · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người canh giữ chốt gác chòi lá và tuyến giao thông hào bìa rừng',
    sceneIntro: 'Đứng cạnh hàng rào gỗ tròn và ngọn đèn dầu ấm dưới mái chòi lá dừa nước, người chiến sĩ du kích trong bộ quân phục xanh lá, nón tai bèo gắn sao Giải phóng, khăn rằn và áo choàng vải dù giơ tay phải chào điều lệnh ngay ngắn.',
    echoId: 'ECHO_S1_SENTRY',
    echoPrompt: 'Tiếng lá tầm vông rì rào trên cao và nhịp bước tuần tra rất êm dọc mép giao thông hào phủ rêu.',
    echoDescription: 'Âm thanh gió rừng Củ Chi và tiếng động nhẹ tại chốt trực gác bìa rừng S1. Âm thanh tổng hợp minh họa.',
    topics: [
      {
        id: 'S1_SENTRY_DUTY',
        question: 'Chốt trực gác dưới mái chòi lá này đảm nhiệm công việc gì hằng ngày?',
        title: 'Đôi mắt canh giữ bình yên cho xóm làng và căn cứ',
        reply: ctx =>
          ctx.atmosphereSeen
            ? 'Bạn vừa trải qua khoảnh khắc bầu trời đổi sắc (A08) nên hiểu vì sao chốt gác luôn phải có người trực: chỉ cần nghe tiếng động từ xa, anh em lập tức báo hiệu cho bà con trên đồng (S3), sân xóm (S4) rồi rút gọn xuống miệng hầm ngay sau hàng rào gỗ này.'
            : 'Chốt gác chòi lá là trạm đón đầu ở vành đai bìa rừng: vừa đón dẫn cán bộ, bà con qua cổng căn cứ an toàn, vừa quan sát bầu trời để kịp báo tin cho xóm nghề và các khoang sinh hoạt ngầm bên dưới.',
      },
      {
        id: 'S1_SENTRY_TRENCH_BUNKER',
        question: 'Vì sao giao thông hào bên đông lại đào gấp khúc chữ Z và nối với hầm chữ A?',
        title: 'Giao thông hào phủ rêu xanh và kết cấu hầm chữ A chịu lực',
        reply: ctx =>
          ctx.facts.includes('STRUCT_MEANING_CONFIRMED')
            ? 'Khi đối chiếu với hệ thống ba tầng dưới đất mà bạn đã khám phá, giao thông hào chữ Z và hầm chữ A chính là lớp đệm đầu tiên trên mặt đất: đường hào gấp khúc triệt sóng chấn động, còn khung gỗ chữ A chịu sức ép lớn trước khi mọi người chuyển xuống tầng hầm sâu.'
            : 'Đào hào theo đường gấp khúc chữ Z giúp che khuất tầm nhìn dọc và giảm chấn động. Đất sét pha sỏi ở Củ Chi giữ vách hào rất bền, lâu ngày rêu xanh phủ kín hai bờ tự nhiên như thảm rừng, dẫn thẳng sang căn hầm kèo gỗ chữ A lợp mái lá.',
      },
      {
        id: 'S1_SENTRY_BAMBOO_VENT',
        question: 'Cây tầm vông và những ụ mối đất sét có ý nghĩa đặc biệt ra sao ở Củ Chi?',
        title: 'Tầm vông che nắng gió, ụ mối giữ hơi thở lòng đất',
        reply: ctx =>
          ctx.facts.includes('AIR_MEANING_CONFIRMED')
            ? 'Đúng như điều bạn đã tìm ra ở khu Hơi thở lòng đất (L1-B): khe nhỏ trên sườn ụ mối đất sét kia chính là đầu trên của ống thông hơi ngụy trang, đưa gió rừng tươi mát xuống tận các khoang hầm.'
            : 'Cây tầm vông Củ Chi ruột đặc, dẻo bền, vừa kết vòm che kín cổng căn cứ, vừa làm kèo chòi, đòn võng cáng, nan thúng chuyền đất và hàng rào cảnh giới; còn những ụ mối đất sét tự nhiên ven gốc cây lại là nơi lý tưởng để giấu miệng ống thông hơi cho địa đạo.',
      },
    ],
  },
  NPC_CRAFTER: {
    targetId: 'NPC_CRAFTER',
    zone: 'S2',
    speakerLabel: 'NGƯỜI TRÁNG BÁNH · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người giữ lửa lò bánh tráng Phú Hòa Đông bên thau bột gạo',
    sceneIntro: 'Ngồi trên chiếc ghế đẩu gỗ thấp cạnh dàn lò đất đun củi và vỏ dừa đỏ lửa, người thợ múc bột gạo trắng mịn từ thau sành da lươn tráng đều lên mặt vải căng hơi nước, tay trái nâng ống tre chuyển bánh ra giàn xào phơi nắng.',
    echoId: 'ECHO_S2_STEAM',
    echoPrompt: 'Tiếng nước sôi lăn tăn trong lò đất, tiếng gáo dừa xoay nhẹ và tiếng phên tre khẽ chạm ngoài giàn xào.',
    echoDescription: 'Âm thanh hơi nước và tiếng liếp tre đưa bạn tới lò tráng bánh Phú Hòa Đông – Củ Chi. Âm thanh tổng hợp minh họa.',
    topics: [
      {
        id: 'S2_CRAFT_RICE',
        question: 'Một mẻ bánh tráng Phú Hòa Đông ra đời từ cối giã và dàn lò đất thế nào?',
        title: 'Từ cối giã gạo đôi đến thau bột sành và giàn xào phên tre',
        reply: ctx =>
          ctx.riceProcessed >= 6
            ? 'Nhờ mẻ gạo bạn vừa phụ giã đôi ngoài sân đó! Gạo giã trắng đem ngâm rồi xay thành bột nước sánh mịn trong chiếc thau sành da lươn này. Lò đắp đất trát kín đun vỏ dừa khô cho hơi nước bốc đều; múc một gáo dừa xoay tròn vài giây là bánh chín trong, dùng ống tre vớt trải ngay lên dãy giàn xào phên tre ngoài nắng.'
            : 'Muốn bột tráng bánh dẻo thơm thì trước hết phải giã gạo đều tay ở chiếc cối gỗ giữa sân. Rảnh tay bạn thử vào nắm chày phối hợp vài nhịp cùng anh chị bên cối rồi ghé lại xem lò tráng bánh nhé.',
      },
      {
        id: 'S2_CRAFT_UNDERGROUND',
        question: 'Vì sao bánh tráng phơi trên giàn xào lại quý với quân và dân dưới địa đạo?',
        title: 'Lương thực khô nuôi sống cả mặt đất lẫn lòng hầm',
        reply: ctx =>
          ctx.facts.includes('KITCHEN_MEANING_CONFIRMED')
            ? 'Bạn đã xuống tận bếp Hoàng Cầm (L1-C) nên thấy rõ: những ngày bom pháo ác liệt không thể nhóm bếp lâu, những xấp bánh tráng phơi khô từ xóm nghề này cất trong lu sành hoặc túi vải chỉ cần nhúng qua chút nước sạch tầng sâu (L3-C) là thành bữa ăn dẻo thơm cho cả tổ.'
            : 'Bánh tráng phơi đủ nắng trên liếp tre mắt cáo vừa nhẹ, vừa để dành được hàng tháng không mốc. Bà con gói từng xấp chuyển ra chợ quê (S4) và dự trữ dưới các căn hầm cho bộ đội, du kích.',
      },
      {
        id: 'S2_CRAFT_VILLAGE',
        question: 'Quanh sân xóm nghề này, các nếp nhà và sinh hoạt gắn bó với nhau ra sao?',
        title: 'Mỗi nếp nhà vừa giữ nghề quê hương vừa là pháo đài che chở',
        reply: () =>
          'Nhìn quanh sân bạn sẽ thấy trọn nếp sống vùng giải phóng Củ Chi: phía bắc là ngôi nhà gỗ ba gian mái ngói treo kẻng báo động, bên đông là nhà lá có sập phản tre che ngay miệng hầm bí mật và chiếc xe bò vàng chở lúa, còn dưới mái hiên tây là kệ lu khạp sành da lươn đựng nước mưa ngọt lành.',
      },
    ],
  },
  NPC_COBBLER: {
    targetId: 'NPC_COBBLER',
    zone: 'S2',
    speakerLabel: 'NGƯỜI THỢ DÉP · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người chế tác dép râu cao su bên đèn bão và thau nước ngâm quai',
    sceneIntro: 'Bên bàn ván gỗ đặt cây đèn bão sơn xanh ngọc, thau nhôm ngâm các sợi quai cao su và chồng vỏ lốp xe tải gai lớn, người chiến sĩ thợ dép khoác áo vải dù đang dùng dùi sắt kẹp luồn bốn quai chéo qua đế dép khía rãnh.',
    echoId: 'ECHO_S2_COBBLER',
    echoPrompt: 'Tiếng dùi sắt rút quai cao su ướt qua khe đế và tiếng bễ ống tre đôi phì phò từ gian xưởng rèn góc đông nam.',
    echoDescription: 'Tiếng gõ đều đặn trên bàn làm dép râu và tiếng rèn nông cụ bên hiên xóm nghề. Âm thanh tổng hợp phục vụ dẫn hướng.',
    topics: [
      {
        id: 'S2_SHOE_MATERIAL',
        question: 'Vì sao trên bàn làm dép râu lại có thau nước ngâm quai cao su và đèn bão?',
        title: 'Bí quyết nhúng nước luồn quai khít chặt không cần đinh keo',
        reply: () =>
          'Đế dép xẻ từ vỏ lốp xe tải dày có sẵn lớp bố vải bền dai, vát gót và khía rãnh ngang để đi đất sét không trượt. Còn các sợi quai cắt từ săm cao su phải ngâm sẵn trong thau nhôm nước này cho trơn: khi dùng dùi sắt kẹp rút qua khe đục hẹp, nước khô đi là cao su tự mút chặt vào lớp bố vải, lội bùn vượt rừng suốt mùa mưa không tuột.',
      },
      {
        id: 'S2_SHOE_TUNNEL',
        question: 'Đôi dép râu và chiếc dùi sắt này gắn kết với xưởng rèn, lòng hầm thế nào?',
        title: 'Từ bễ lò rèn ống tre đôi đến dấu chân dưới tầng hầm L2-C',
        reply: ctx =>
          ctx.livingDone.includes('A13_BELONGINGS')
            ? 'Bạn đã xếp chính đôi dép râu bốn quai chéo ấy bên kệ nghỉ tầng 2 (L2-C) rồi đó! Ngay góc đông nam sân này, anh em xưởng rèn thụt bễ hai ống tre đứng để rèn dùi làm dép và lưỡi cuốc đào hầm; còn đôi dép làm xong lại theo chân tổ dân công xách ki tre đi mở thêm từng mét địa đạo.'
            : 'Chiếc dùi kẹp quai và dao vát trên bàn tôi đều do anh em gian xưởng rèn bễ ống tre đôi ngay góc sân rèn giúp. Làm xong mỗi đôi dép râu bốn quai, bà con và chiến sĩ mang đi làm đồng, đào hầm rồi xếp gọn bên góc chiếu nghỉ tầng 2 (L2-C).',
      },
    ],
  },
  NPC_WEAVER: {
    targetId: 'NPC_WEAVER',
    zone: 'S3',
    speakerLabel: 'NGƯỜI ĐAN TRE · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Nghệ nhân đan nong, thúng trên chiếu cói bên đèn dầu & nến sáp',
    sceneIntro: 'Ngồi trên đòn gỗ thấp giữa đôi chiếu cói dệt viền đỏ có tháo gọn đôi dép râu bên mép, dưới ánh đèn dầu chân thủy tinh xanh và ngọn nến sáp trắng ấm áp, đôi tay người phụ nữ áo bà ba nâu thoăn thoắt đan từng nan tre mảnh bên chồng thúng cạp vành vàng.',
    echoId: 'ECHO_S3_BAMBOO',
    echoPrompt: 'Tiếng nan tre cọ xào xạc trên chiếu cói, hòa cùng tiếng hò cấy mạ bên ánh đuốc tre và tiếng sáo mục đồng phía đồng xa.',
    echoDescription: 'Âm thanh nan tre chạm nhau dưới ánh trăng chiến khu nơi góc chiếu cói đan lát. Âm thanh tổng hợp minh họa.',
    topics: [
      {
        id: 'S3_WEAVE_MOON',
        question: 'Vì sao về đêm cánh đồng chiến khu Củ Chi lại đông vui từ cấy lúa, đan lát đến họp dân?',
        title: '“Trăng chiến khu” — khi màn đêm buông xuống là lúc nhịp sống bừng lên',
        reply: () =>
          'Ban ngày máy bay trinh sát và pháo kích rình rập nên bà con phải giấu mình dưới bóng tre hoặc trong lòng hầm. Khi trăng vừa lên trên ngọn tầm vông, cả vùng giải phóng bừng sức sống: ngoài ruộng thắp đuốc ống tre cấy mạ và hò đối đáp, bên cây rơm vàng trẻ nhỏ cưỡi trâu, còn trên đôi chiếu cói này chị em chong ngọn đèn dầu và nến sáp đan nong, đan thúng tới khuya.',
      },
      {
        id: 'S3_WEAVE_BASKET',
        question: 'Những chiếc thúng cạp vành vàng và vành nong trên chiếu cói phục vụ việc gì?',
        title: 'Đôi chiếu cói nối hạt lúa mùa trăng với từng mét hầm đất sét',
        reply: ctx =>
          ctx.livingDone.includes('A06_BASKET')
            ? 'Chính những chiếc thúng cạp vành vàng và chiếc ki tre bạn vừa chuyền tay ở miệng hầm phía đông được đan từ đôi chiếu cói này đó! Đan thưa làm rổ, đan khít cạp mây chắc chắn thì đựng lúa về nhà xay quạt hòm (S2) và gánh hàng ngàn thúng đất sét mở rộng địa đạo.'
            : 'Vành tre tròn bên cạnh tôi là cạp dở chiếc nong phơi lúa cho nhà kho xóm nghề (S2), còn chồng thúng dày cạp vành vàng kia sẽ chuyển ngay sang tổ dân công phía đông để gánh đất đào địa đạo trong đêm.',
      },
    ],
  },
  NPC_EXCAVATOR: {
    targetId: 'NPC_EXCAVATOR',
    zone: 'S3',
    speakerLabel: 'NGƯỜI ĐÀO ĐẤT · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Tổ trưởng dân công đào địa đạo & cập nhật bảng tiến độ đêm trăng',
    sceneIntro: 'Bên miệng hầm kèo gỗ và gò đất sét đỏ vừa xúc lên dưới ánh đèn dầu, người tổ trưởng đội nón tai bèo lau mồ hôi, hướng ánh nhìn về phía Trạm thông tin mái lá có tiếng loa tay đang đọc tiến độ đào hầm của toàn xã.',
    echoId: 'ECHO_S3_DIG',
    echoPrompt: 'Tiếng cuốc chim chạm đất sét trầm đục, tiếng đòn gánh thúng đất kẽo kẹt và tiếng loa phóng thanh vang từ chòi thông tin.',
    echoDescription: 'Tiếng lao động nhịp nhàng và tiếng đọc tin đêm từ khu đào địa đạo phía đông cánh đồng. Âm thanh tổng hợp giáo dục.',
    topics: [
      {
        id: 'S3_DIG_SOIL',
        question: 'Chất đất Củ Chi và cách phân công đào hầm ban đêm có gì đặc biệt?',
        title: 'Đất sét pha sỏi đá ong kết dính tự nhiên dưới bàn tay tập thể',
        reply: ctx =>
          ctx.facts.includes('STRUCT_MEANING_CONFIRMED')
            ? 'Bạn đã nối sơ đồ ba tầng hầm (Q3) nên thấy rõ: tầng đất sét pha sỏi đá ong ở đây kết dính cực chặt, càng vào sâu càng dẻo bền, nhờ vậy các khoang hầm mới đứng vững qua bao mùa mưa bão và chấn động.'
            : 'Đất gò Củ Chi là đất sét pha sỏi đá ong rất chắc. Ban đêm chia mỗi tổ ba người: một người cầm cuốc cán ngắn đào trong lòng hầm, một người xúc đất vào chiếc ki tre kéo lên miệng gỗ, người trên mặt đất gánh đôi thúng đi tản dấu.',
      },
      {
        id: 'S3_DIG_TEAMWORK',
        question: 'Trạm thông tin có bảng đen và chiếc loa tay phía sau đóng vai trò gì trong đêm?',
        title: 'Bảng phấn trắng tiến độ đào địa đạo và tiếng loa tay gắn kết toàn xã',
        reply: () =>
          'Đó là Trạm thông tin vùng giải phóng của xã! Dưới ánh đèn bão soi sáng, cán bộ đọc bản tin mới, chị phát thanh viên nâng chiếc loa sắt phóng thanh báo tin vui, còn hai tấm bảng đen ghi rõ tiến độ từng mét địa đạo của ấp Bến Đình, Phú Hòa Đông và lịch đêm hội tòng quân bên sân văn nghệ (S4).',
      },
    ],
  },
  NPC_TROUPE: {
    targetId: 'NPC_TROUPE',
    zone: 'S4',
    speakerLabel: 'NGƯỜI ĐỘI VĂN NGHỆ · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Diễn viên Đoàn văn công bên sân khấu phông màn xanh chiến khu',
    sceneIntro: 'Trên sân khấu gỗ căng phông màn vải xanh lá xếp nếp và cờ Mặt trận nổi bật trên nền phông trắng, bên tiếng đàn guitar mộc mạc từ cánh gà và bà con ngồi kín chiếu cói phía trước, người nghệ sĩ văn công mỉm cười chào bạn.',
    echoId: 'ECHO_S4_SONG',
    echoPrompt: 'Tiếng đàn thùng dạo khúc hát chiến khu và tiếng vỗ tay rộn ràng của bà con ngồi trên chiếu cói.',
    echoDescription: 'Tiếng đàn guitar, lời ca song ca và tiếng trò chuyện ấm áp tại sân sinh hoạt cộng đồng S4. Âm thanh tổng hợp minh họa.',
    topics: [
      {
        id: 'S4_ART_SPIRIT',
        question: 'Đêm văn nghệ dưới tán rừng tre có ý nghĩa thế nào với quân và dân chiến khu?',
        title: 'Tiếng hát át tiếng bom — ngọn lửa tinh thần giữa đêm trăng đất thép',
        reply: ctx =>
          hasActivity('A10', ctx)
            ? 'Từ câu hò cấy lúa bên ánh đuốc tre bạn vừa hòa giọng ngoài đồng (S3) bước vào sân khấu phông màn xanh này (S4), bạn đã cảm nhận trọn linh hồn đêm chiến khu rồi đó: dù ngày mai gian khó thế nào, tiếng đàn guitar và lời ca quê hương vẫn giữ lòng người ấm áp, kiên cường.'
            : 'Chỉ cần căng tấm phông trắng treo cờ Mặt trận, vén rèm vải xanh giữa hai hàng cây rừng và thắp đèn lên là thành sân khấu! Sau mỗi lần bầu trời đổi sắc (A08), tiếng hát văn công lại vang lên tiếp thêm nghị lực cho bộ đội, du kích và bà con.',
      },
      {
        id: 'S4_ART_MARKET',
        question: 'Sân sinh hoạt đêm nay kết nối những hoạt động nào của vùng giải phóng?',
        title: 'Nơi hội tụ của Chợ Quê, sân khấu văn công và lễ tiễn thanh niên tòng quân',
        reply: () =>
          'Quanh khoảng sân dưới trăng này là trọn nhịp sống cộng đồng Củ Chi: cổng tre phía nam họp phiên Chợ Quê sẻ chia bánh tráng, nông sản; bên tây là sân khấu Đoàn văn công; còn gian nhà sáng rực ánh đèn măng-xông bên đông là nơi bà con và tuổi trẻ giơ cao cánh tay đồng lòng đăng ký tòng quân.',
      },
    ],
  },
  NPC_YOUTH: {
    targetId: 'NPC_YOUTH',
    zone: 'S4',
    speakerLabel: 'THANH NIÊN ĐĂNG KÝ TÒNG QUÂN · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người trẻ áo xanh chàm quấn khăn rằn tại Điểm đăng ký tòng quân',
    sceneIntro: 'Trong gian nhà phên tre ấm ánh đèn dầu, cạnh bàn thờ Tổ quốc treo lá cờ nửa đỏ nửa xanh sao vàng và bình hoa cúc vàng, người thanh niên vừa ghi tên vào sổ tòng quân.',
    echoId: 'ECHO_S4_YOUTH',
    echoPrompt: 'Tiếng trò chuyện trầm ấm và lời dặn dò bên bàn gỗ phía đông sân.',
    echoDescription: 'Lời trò chuyện chân thành của những người trẻ và gia đình tại góc sân sinh hoạt.',
    topics: [
      {
        id: 'S4_YOUTH_THOUGHTS',
        question: 'Bạn nghĩ gì trước giờ tạm biệt gia đình và xóm nhỏ?',
        title: 'Nỗi nhớ nhà và ước mong ngày bình yên',
        reply: () =>
          'Ai lớn lên trên mảnh đất này cũng thương ruộng lúa, thương mái nhà và bữa cơm chiều của mẹ. Quyết định lên đường không phải vì thích hiểm nguy, mà vì mong sớm có ngày quê mình được sống yên lành.',
      },
      {
        id: 'S4_YOUTH_LETTER',
        question: 'Mảnh thư bạn đang giữ viết về điều gì?',
        title: 'Lời nhắn gửi tới những người ở tương lai',
        reply: ctx =>
          hasActivity('A21', ctx)
            ? 'Bạn cũng đã viết một lá thư gửi tương lai ở phòng họp tầng 2 (L2-B) rồi phải không? Những dòng chữ của chúng tôi năm 1967 và suy ngẫm của bạn hôm nay đã gặp nhau qua thời gian.'
            : 'Tôi viết vài dòng gửi lại ở bàn họp tầng hầm giữa (L2-B), mong những người đến sau sẽ hiểu chúng tôi đã yêu cuộc sống và mảnh đất này biết nhường nào.',
      },
    ],
  },
  NPC_ORGANIZER: {
    targetId: 'NPC_ORGANIZER',
    zone: 'L2-B',
    speakerLabel: 'NGƯỜI PHỤ TRÁCH CUỘC HỌP · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người phụ trách sổ phân công và lưu giữ thư từ tại L2-B',
    sceneIntro: 'Người đứng đầu bàn trao đổi với các tổ về phần ăn, nước uống và việc chăm sóc. Bên cạnh, một người ngồi ghi lại phần việc vào sổ.',
    echoId: 'ECHO_L2B_PEN',
    echoPrompt: 'Tiếng lật trang sổ giấy và tiếng trao đổi khẽ bên bàn họp gỗ.',
    echoDescription: 'Âm thanh lật sổ và tiếng thì thầm bàn bạc công việc trong phòng họp ngầm L2-B.',
    topics: [
      {
        id: 'L2B_ORG_COORDINATE',
        question: 'Căn phòng này kết nối công việc của các tầng hầm như thế nào?',
        title: 'Trái tim tổ chức của đời sống dưới lòng đất',
        reply: ctx =>
          ctx.facts.includes('CARE_MEANING_CONFIRMED') && ctx.facts.includes('KITCHEN_MEANING_CONFIRMED')
            ? 'Bạn đã đi qua cả gian bếp (L1-C), nguồn nước (L3-C) và nơi chăm sóc (L3-B). Tại bàn họp này, từng gàu nước, từng phần cơm và lịch đào hầm được điều phối để không ai bị bỏ lại phía sau.'
            : 'Mọi việc dưới lòng đất từ giờ nấu bếp ở tầng 1, góc nghỉ tầng 2 đến việc chia nước và chăm sóc ở tầng 3 đều cần sự bàn bạc, phân công rõ ràng tại đây.',
      },
      {
        id: 'L2B_ORG_LETTER',
        question: 'Vì sao trên bàn họp lại có những phong thư để ngỏ?',
        title: 'Những lá thư gửi cho ngày mai bình yên',
        reply: () =>
          'Giữa những trang sổ phân công công việc, nhiều người vẫn viết lại vài dòng ước nguyện cho gia đình và cho thế hệ mai sau. Bạn có thể đọc và gửi lại lời nhắn của chính mình ở góc bàn bên phải (A21).',
      },
    ],
  },
  NPC_MENDER: {
    targetId: 'NPC_MENDER',
    zone: 'L2-C',
    speakerLabel: 'NGƯỜI VÁ ÁO · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người sắp xếp đồ dùng và khâu vá tại khu nghỉ tầng 2',
    sceneIntro: 'Bên kệ gỗ nhỏ, người phụ việc đang xếp lại chiếc túi vải và đôi dép cao su để nhường chỗ nằm nghỉ cho người vừa đổi ca.',
    echoId: 'ECHO_L2C_REST',
    echoPrompt: 'Tiếng trải chiếu cói và tiếng đặt túi vải nhẹ nhàng bên kệ gỗ.',
    echoDescription: 'Âm thanh sinh hoạt yên tĩnh trong khoang nghỉ ngơi tầng hầm giữa L2-C.',
    topics: [
      {
        id: 'L2C_REST_ORDER',
        question: 'Vì sao việc xếp gọn từng món đồ nhỏ lại quan trọng đến vậy?',
        title: 'Trật tự nhỏ giữ sự bình tâm trong không gian hẹp',
        reply: ctx =>
          hasActivity('A12', ctx)
            ? 'Đôi dép cao su bạn vừa thấy người thợ làm trên sân (S2) khi xuống đây đều được lau sạch, đặt ngay ngắn lên kệ. Không gian chỉ rộng vài mét vuông nên sự ngăn nắp chính là sự tôn trọng nhau.'
            : 'Khoang hầm nhỏ nhưng nhiều người thay phiên nghỉ ngơi. Xếp gọn chiếc túi, đôi dép và vuốt phẳng góc chiếu giúp người vừa làm việc mệt có ngay một chỗ ngả lưng ấm áp.',
      },
      {
        id: 'L2C_REST_NEIGHBORS',
        question: 'Từ góc nghỉ này liên hệ thế nào với phòng họp và tầng sâu?',
        title: 'Điểm dừng chân giữa các tầng sinh hoạt',
        reply: () =>
          'Từ đây qua ngách bên phải là tới phòng họp tầng 2 (L2-B), còn xuống thang sâu hơn là tới nơi chăm sóc (L3-B) và nguồn nước (L3-C). Nghỉ lại sức rồi mọi người lại tiếp tục phần việc của mình.',
      },
    ],
  },
  NPC_CARER: {
    targetId: 'NPC_CARER',
    zone: 'L3-B',
    speakerLabel: 'CHIẾN SĨ QUÂN Y · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Chiến sĩ quân y chăm sóc bên giường chiếu cói tầng 3',
    sceneIntro: 'Dưới ánh sáng dịu của ngọn đèn dầu truyền thống bóng thủy tinh cao, người chiến sĩ quân y đội nón tai bèo xanh lá đang ân cần chăm sóc người dân quấn khăn rằn nằm nghỉ bên chiếc võng cáng đòn tre dựng góc vách.',
    echoId: 'ECHO_L3B_CARE',
    echoPrompt: 'Tiếng vắt khăn nước ấm và lời hỏi thăm khẽ bên giường tre.',
    echoDescription: 'Âm thanh chăm sóc tận tình trong không gian sâu và yên tĩnh của tầng 3 (L3-B).',
    topics: [
      {
        id: 'L3B_CARE_WATER',
        question: 'Việc chăm sóc dưới tầng sâu phụ thuộc vào những điều kiện nào?',
        title: 'Mỗi tấm khăn sạch đều gắn với nguồn nước và sự sẻ chia',
        reply: ctx =>
          ctx.facts.includes('CARE_MEANING_CONFIRMED')
            ? 'Bạn đã kết nối trọn vẹn nguồn nước (L3-C) với góc chăm sóc này (Q5). Dưới tầng đất sâu, từng ca nước sạch và từng tấm vải chuyển từ phiên chợ (S4) đều quý như sự sống.'
            : 'Để lau vết thương hay hạ sốt cho người ốm, chúng tôi cần nước sạch chia sẻ từ khoang dự trữ bên cạnh (L3-C) và những tấm khăn sạch được chuẩn bị sẵn từ bàn bên trái.',
      },
      {
        id: 'L3B_CARE_HUMANITY',
        question: 'Điều gì giúp người bị thương hay mệt mỏi vững tâm nhất?',
        title: 'Sự hiện diện của bàn tay chăm lo',
        reply: () =>
          'Dưới lòng đất thiếu ánh mặt trời, biết rằng luôn có người thức canh bên giường, có phần cháo nóng từ bếp (L1-C) đưa xuống là liều thuốc tinh thần lớn nhất.',
      },
    ],
  },
  NPC_WATER: {
    targetId: 'NPC_WATER',
    zone: 'L3-C',
    speakerLabel: 'NGƯỜI GIỮ NGUỒN NƯỚC · NHÂN VẬT HƯ CẤU GIÁO DỤC',
    roleTitle: 'Người trông coi chum nước dự trữ và phân phối tầng 3',
    sceneIntro: 'Bên những chiếc chum sành đặt nơi góc hầm mát lạnh, người giữ nước đang cẩn thận đậy lại nắp gỗ sau khi múc từng gàu. Cạnh đó, một người khác kéo gàu lên từ miệng giếng ngầm tối sâu qua chiếc ròng rọc khung tre; góc hầm phía cửa có chậu giặt, rãnh dẫn nước thải và dây phơi áo.',
    echoId: 'ECHO_L3C_WATER',
    echoPrompt: 'Tiếng gàu múc nước chạm thành chum sành vang nhẹ nơi tầng sâu.',
    echoDescription: 'Âm thanh nước nhỏ giọt và tiếng gàu múc nước trong khoang lưu trữ tầng 3 (L3-C).',
    topics: [
      {
        id: 'L3C_WATER_SHARE',
        question: 'Nguồn nước dự trữ ở đây được chia cho những đâu?',
        title: 'Một nguồn nước nuôi nhiều mạch sống',
        reply: ctx =>
          ctx.facts.includes('WATER_USES_CONNECTED')
            ? 'Như bạn vừa thực hành trên mô hình chia nước: một nửa dành cho bếp Hoàng Cầm (L1-C) nấu cơm, một nửa chuyển sang phòng bên (L3-B) để rửa vết thương và chăm sóc người ốm.'
            : 'Nước dưới hầm phải tính từng gàu. Chúng tôi chia đều cho hai nơi cần nhất: gian bếp ở tầng 1 để nấu bữa ăn chung và phòng chăm sóc ngay kế bên.',
      },
      {
        id: 'L3C_WATER_WELL',
        question: 'Vì sao lại phải đào giếng ngay dưới lòng đất?',
        title: 'Giếng ngầm giữ nguồn nước an toàn',
        reply: () =>
          'Giếng trên mặt đất dễ bị đối phương phát hiện, đầu độc hoặc gài bẫy, nên nước phải lấy từ giếng ngầm trong địa đạo. Một giếng ngầm ở khu Bến Dược được ghi nhận sâu khoảng 15 m, cấp nước uống và sinh hoạt cho cả khu. Nước kéo lên được đổ vào chum có nắp hoặc bịt vải cho lắng và sạch, đun sôi trước khi uống, rồi rót vào bi-đông cho người đi chiến đấu. Nước giặt và nước thải được dẫn theo rãnh vào hố thấm để nền hầm không lầy. Giếng và đồ vật trong phòng này là phục dựng diễn giải.',
      },
      {
        id: 'L3C_WATER_SYNTHESIS',
        question: 'Khi nhìn từ nguồn nước này, bạn thấy toàn bộ hệ thống hầm ra sao?',
        title: 'Hội tụ về bức tranh cộng đồng ở L3-D',
        reply: ctx =>
          ctx.facts.includes('CARE_MEANING_CONFIRMED')
            ? 'Khi đã hiểu chuyện nước và chăm sóc, bạn hãy bước qua lối nối tới hầm trú ẩn sâu (L3-D). Tất cả năm nền tảng của Mạch Sống đã sẵn sàng hội tụ ở đó.'
            : 'Hãy hoàn tất việc chia nước ở đây và chuẩn bị góc chăm sóc ở L3-B, bạn sẽ thấy công trình ngầm này thực sự là một ngôi nhà chung giữ gìn sự sống.',
      },
    ],
  },
}

export type CedarFallsSection = {
  id: 'TIMELINE_1967' | 'GEOGRAPHY_DISTINCTION' | 'CIVILIAN_IMPACT' | 'TIME_LAYER_GATE'
  title: string
  period: string
  truth: TruthClassification
  sourceCitation: string
  content: string
  takeaway: string
}

export const CEDAR_FALLS_SECTIONS: readonly CedarFallsSection[] = [
  {
    id: 'TIMELINE_1967',
    title: '1. Bối cảnh tháng 01/1967 (Chiến dịch Cedar Falls)',
    period: '08/01/1967 – 26/01/1967',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Cục Di sản văn hóa [R01]; Mangold & Penycate (1985), The Tunnels of Cu Chi [R03].',
    content:
      'Tháng 01/1967, chiến dịch quy mô lớn mang tên Cedar Falls diễn ra tại khu vực phía bắc Sài Gòn (vùng Tam giác sắt và lân cận Củ Chi) với mục tiêu triệt phá hệ thống căn cứ, làng mạc và mạng lưới địa đạo.',
    takeaway: 'Giải thích vì sao mốc thời gian 01/1967 trong TimeLens đặt người chơi vào bối cảnh áp lực bên ngoài rất cao đối với đời sống ngầm.',
  },
  {
    id: 'GEOGRAPHY_DISTINCTION',
    title: '2. Phân biệt địa bàn: Tam giác sắt (Bến Súc) và Củ Chi (Bến Dược / Bến Đình)',
    period: 'Không gian lịch sử & di tích',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Hồ sơ Di tích quốc gia đặc biệt Địa đạo Củ Chi [R01]; Ban Quản lý Di tích Lịch sử Địa đạo Củ Chi [R02].',
    content:
      'Trọng tâm càn quét mặt đất của Cedar Falls nằm ở vùng Tam giác sắt (Bến Súc, Bến Cát, dọc sông Sài Gòn), tiếp giáp mạng lưới địa đạo Củ Chi. Hai điểm di tích mở cửa tham quan hôm nay là Bến Dược (xã Phú Mỹ Hưng) và Bến Đình (xã Nhuận Đức) đại diện cho hệ thống địa đạo Củ Chi rộng lớn.',
    takeaway: 'Tránh nhầm lẫn toàn bộ các phân khu diễn giải (S1–S4, L1–L3) là bản đo vẽ GPS 1:1 của một căn hầm duy nhất tại Bến Súc hay Bến Dược.',
  },
  {
    id: 'CIVILIAN_IMPACT',
    title: '3. Đời sống con người giữa biến động mặt đất và lòng đất',
    period: 'Góc nhìn nhân văn & giáo dục',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Tư liệu trưng bày Di tích Địa đạo Củ Chi [R01, R02].',
    content:
      'Trước sự tàn phá làng mạc, đồng ruộng trên mặt đất, hệ thống hầm ngầm nhiều tầng, bếp không khói, chum nước dự trữ và góc chăm sóc trở thành không gian duy trì sự sống, sinh hoạt và tinh thần tương trợ của cộng đồng.',
    takeaway: 'Trải nghiệm TimeLens tập trung vào sức sống, lao động và nghị lực con người thay vì mô phỏng bạo lực hay mini-game chiến sự.',
  },
  {
    id: 'TIME_LAYER_GATE',
    title: '4. Đối chiếu hai lớp thời gian (Cầu nối A17 · Giới hạn tư liệu)',
    period: '01/1967 ↔ Củ Chi hiện tại',
    truth: 'GATED_SOURCE_PENDING',
    sourceCitation: 'Quy tắc kiểm chứng tư liệu TimeLens Baseline (Chương 8 & Chương 25.17).',
    content:
      'Hoạt động A17 (“Hai lớp thời gian, một địa điểm”) yêu cầu tư liệu ảnh/bản đồ khảo sát xác minh cùng một tọa độ thực địa ở cả hai mốc 1967 và hiện tại. Hiện nay bản web hiển thị đối chiếu chủ đề giữa khu tái dựng 1967 và khu tưởng niệm hiện đại (S5, xây dựng 1993–1995), đồng thời giữ khóa tính năng trượt chồng tọa độ thực địa 1:1 cho đến khi hồ sơ khảo sát được duyệt.',
    takeaway: 'Minh bạch ranh giới giữa đối chiếu chủ đề đã có căn cứ và tính năng đối chiếu tọa độ thực địa đang chờ duyệt tư liệu.',
  },
]

export const HERITAGE_CANDIDATE_ITEMS: readonly HeritageExhibitItem[] = [
  {
    id: 'EX_HATCH_Q1',
    title: 'Nắp hầm ngụy trang dưới lớp lá rừng (Q1)',
    zone: 'S1',
    truth: 'RECONSTRUCTED',
    reflection: 'Ranh giới mỏng manh giữa mặt đất rừng cây và không gian trú ẩn bên dưới.',
  },
  {
    id: 'EX_S1_PERIMETER',
    title: 'Cổng tre căn cứ, ụ mối thông hơi và giao thông hào chữ Z (S1)',
    zone: 'S1',
    truth: 'RECONSTRUCTED',
    reflection: 'Lớp kiến trúc dân gian từ tầm vông, đất sét và rêu rừng che chở trọn vẹn hơi thở của lòng đất.',
  },
  {
    id: 'EX_MORTAR_A04',
    title: 'Cối giã gạo đôi và hai mẹt lúa – gạo (A04)',
    zone: 'S2',
    truth: 'RECONSTRUCTED',
    reflection: 'Nhịp lao động phối hợp mở đầu cho chuỗi lương thực nuôi sống cộng đồng.',
  },
  {
    id: 'EX_S2_VILLAGE_LIFE',
    title: 'Lò bánh tráng Phú Hòa Đông, giàn phên tre & nếp nhà hầm bí mật (S2)',
    zone: 'S2',
    truth: 'RECONSTRUCTED',
    reflection: 'Bức tranh làng nghề và khu dân cư vùng giải phóng Củ Chi vừa sản xuất nuôi quân vừa che chở mạch sống địa đạo.',
  },
  {
    id: 'EX_RICEPAPER_A03',
    title: 'Khuôn vải tráng bánh và phen tre phơi nắng (A03)',
    zone: 'S2',
    truth: 'RECONSTRUCTED',
    reflection: 'Nghề truyền thống Củ Chi tạo ra nguồn lương thực khô gọn nhẹ.',
  },
  {
    id: 'EX_SANDAL_A12',
    title: 'Đôi dép cao su luồn quai thủ công (A12)',
    zone: 'S2',
    truth: 'RECONSTRUCTED',
    reflection: 'Sự tháo vát tận dụng vật liệu cũ thành vật dụng bền bỉ gắn với từng bước chân.',
  },
  {
    id: 'EX_BASKET_A05_A06',
    title: 'Chiếc thúng tre đan tay và đất sét đào hầm (A05/A06)',
    zone: 'S3',
    truth: 'RECONSTRUCTED',
    reflection: 'Mỗi đoạn địa đạo nhiều tầng đều bắt nguồn từ đôi tay đan thúng và chuyền đất.',
  },
  {
    id: 'EX_S3_MOONLIT_WARZONE',
    title: 'Đêm trăng chiến khu: Đuốc tre cấy lúa, chiếu cói đan rổ & Trạm thông tin loa tay (S3)',
    zone: 'S3',
    truth: 'RECONSTRUCTED',
    reflection: 'Khi màn đêm buông xuống trên đất thép Củ Chi, ánh trăng và ánh đuốc tre thắp sáng cả nhịp sống sản xuất, đào hầm lẫn ý chí cách mạng.',
  },
  {
    id: 'EX_STAGE_A07_A10',
    title: 'Khúc hò đồng ruộng và ánh đèn đêm văn nghệ (A10/A07)',
    zone: 'S3 / S4',
    truth: 'FICTIONAL_EDUCATIONAL',
    reflection: 'Tiếng hát và câu hò giữ ấm đời sống tinh thần giữa những ngày gian khó.',
  },
  {
    id: 'EX_HEARTH_A02_Q4',
    title: 'Bếp Hoàng Cầm và rãnh tản khói âm đất (A02/Q4)',
    zone: 'L1-C',
    truth: 'RECONSTRUCTED',
    reflection: 'Sáng tạo kỹ thuật dân gian gắn liền với bữa cơm ấm của cả cộng đồng ngầm.',
  },
  {
    id: 'EX_CARE_A14_A15_Q5',
    title: 'Chum nước chia sẻ và khay khăn chăm sóc (A14/A15/Q5)',
    zone: 'L3-C / L3-B',
    truth: 'RECONSTRUCTED',
    reflection: 'Sự sống dưới tầng sâu được giữ gìn bằng từng gàu nước và bàn tay chăm lo.',
  },
  {
    id: 'EX_MEMORIAL_A01',
    title: 'Nhành hoa và nén hương tri ân tại Củ Chi hôm nay (A01)',
    zone: 'S5',
    truth: 'MODERN_MEMORIAL',
    reflection: 'Khoảng lặng trang trọng nối ký ức năm 1967 với lòng biết ơn của thế hệ hôm nay.',
  },
]

export const DIRECTORS_CUT_MOMENTS: readonly { id: string; title: string; zone: string; subtitle: string; visualNote: string }[] = [
  {
    id: 'DC_M1_ENTRANCE',
    title: 'Cảnh 1 · Từ dấu lá rừng đến lòng đất ba tầng',
    zone: 'S1 → L1-B → L2-A',
    subtitle: 'Dưới lớp lá khô bình lặng ở bìa rừng Củ Chi là cả một hệ thống hầm ba tầng có thông khí và phân lớp chặt chẽ.',
    visualNote: 'Khung hình: Nắp hầm S1 mở ra → luồng khí L1-B → mặt cắt ba tầng.',
  },
  {
    id: 'DC_M2_LABOR',
    title: 'Cảnh 2 · Nhịp chày, phen bánh và thúng đất đêm trăng',
    zone: 'S2 → S3',
    subtitle: 'Trên mặt đất, nhịp giã gạo, tráng bánh và chuyền thúng đất dưới ánh trăng âm thầm nuôi dưỡng mạch sống bên dưới.',
    visualNote: 'Khung hình: Cối giã gạo S2 → bếp tráng bánh → cánh đồng đêm trăng S3.',
  },
  {
    id: 'DC_M3_COMMUNITY',
    title: 'Cảnh 3 · Tiếng hát sân tre và phiên chợ sẻ chia',
    zone: 'S4 → L2-B',
    subtitle: 'Giữa hoàn cảnh khắc nghiệt tháng 01/1967, tiếng đàn đêm văn nghệ và những lời dặn dò vẫn thắp sáng niềm hy vọng.',
    visualNote: 'Khung hình: Sân khấu đèn dầu S4 → gian chợ quê → bàn sổ ghi chép L2-B.',
  },
  {
    id: 'DC_M4_HEARTH_CARE',
    title: 'Cảnh 4 · Lửa ấm không khói, nước quý và bàn tay chăm sóc',
    zone: 'L1-C → L3-C → L3-B',
    subtitle: 'Từ làn khói tản qua đất ẩm của bếp Hoàng Cầm đến từng gàu nước chia cho giường chăm sóc, con người nâng đỡ nhau vượt qua tất cả.',
    visualNote: 'Khung hình: Gian bếp L1-C → chum nước L3-C → khay khăn ấm L3-B.',
  },
  {
    id: 'DC_M5_EPILOGUE',
    title: 'Cảnh 5 · Hội tụ Mạch Sống và khoảng lặng hôm nay',
    zone: 'L3-D → S5',
    subtitle: 'Năm nền tảng hội tụ thành bức tranh cộng đồng, khép lại nơi sân tưởng niệm Củ Chi yên bình hôm nay.',
    visualNote: 'Khung hình: Sa bàn tổng hợp L3-D → bia tưởng niệm và nhành hoa tại S5.',
  },
]

export const FUTURE_LETTER_PROMPTS: readonly { id: string; title: string; excerpt1967: string; suggestedReply: string }[] = [
  {
    id: 'LETTER_PEACE',
    title: 'Mảnh thư 1 · Gửi ngày mặt đất nở hoa',
    excerpt1967:
      '“Đêm nay dưới ánh đèn dầu tầng hầm giữa, nghe tiếng cuốc đào đất xa xa mà lòng nhớ mùi lúa mới trên đồng. Mong người của ngày mai khi bước trên mặt đất bình yên sẽ nhớ chúng tôi đã trân quý từng ngọn cỏ, từng gàu nước nơi này…” (Bản dựng hư cấu giáo dục)',
    suggestedReply:
      'Gửi những con người năm 1967: Hôm nay Củ Chi đã xanh bóng cây và bình yên. Chúng tôi bước đi với lòng biết ơn những bàn tay đã giữ gìn sự sống nơi lòng đất.',
  },
  {
    id: 'LETTER_COMMUNITY',
    title: 'Mảnh thư 2 · Gửi những người giữ lửa và chăm sóc',
    excerpt1967:
      '“Bếp cơm hôm nay chia đủ cho cả tổ đào hầm và mấy anh chị đang nghỉ dưỡng sức ở tầng sâu. Chỉ mong mai sau, dù ở hoàn cảnh nào, con người vẫn giữ được sự đùm bọc, nhường nhau từng ca nước ấm như thế…” (Bản dựng hư cấu giáo dục)',
    suggestedReply:
      'Câu chuyện về bếp không khói, gàu nước chia đôi và góc chăm sóc dưới lòng đất nhắc chúng tôi rằng sức mạnh lớn nhất luôn nằm ở sự tương trợ và lòng nhân ái.',
  },
  {
    id: 'LETTER_YOUTH',
    title: 'Mảnh thư 3 · Gửi tuổi trẻ của những mùa sau',
    excerpt1967:
      '“Trước giờ lên đường sau đêm văn nghệ, tôi kẹp lại trang viết này nơi bàn họp L2-B. Tuổi trẻ của chúng tôi gắn với những lối hầm hẹp, để tuổi trẻ mai sau được tự do học tập và dựng xây dưới bầu trời rộng mở…” (Bản dựng hư cấu giáo dục)',
    suggestedReply:
      'Chúng tôi xin lưu giữ ký ức về những ước mơ giản dị mà cao đẹp của tuổi trẻ Củ Chi, để mỗi bước đi hướng tới tương lai đều có chiều sâu của lòng tri ân.',
  },
]

export type S1FieldExhibitFacet = {
  id: string
  tabLabel: string
  heading: string
  body: string
  detailNote: string
}

export type S1FieldExhibit = {
  targetId:
    | 'S1_BASE_GATE'
    | 'S1_TERMITE_VENT'
    | 'S1_TRENCH_BUNKER'
    | 'S1_BAMBOO_DEFENSE'
    | 'S2_RICE_DRYING_RACKS'
    | 'S2_TUNNEL_HOUSE'
    | 'S2_TRADITIONAL_HOUSE_OXCART'
    | 'S2_FORGE_AND_MILL'
    | 'S3_MOONLIT_PADDY_TORCHES'
    | 'S3_LIBERATION_INFO_PAVILION'
    | 'S3_GUERRILLA_CAMPFIRE_SONG'
  eyebrow: string
  subtitle: string
  truth: TruthClassification
  sourceCitation: string
  linkedNpc: 'NPC_LIAISON' | 'NPC_SENTRY' | 'NPC_CRAFTER' | 'NPC_COBBLER' | 'NPC_WEAVER' | 'NPC_EXCAVATOR'
  linkedZone: 'S2' | 'S3' | 'S4' | 'L1-A' | 'L1-B' | 'L1-C' | 'L1-D' | 'L2-B' | 'L2-C' | 'L3-C'
  linkedZoneLabel: string
  facets: readonly [S1FieldExhibitFacet, S1FieldExhibitFacet]
  connectionNote: (ctx: ActivityCompletionContext) => string
}

export const S1_FIELD_EXHIBITS: Record<
  'S1_BASE_GATE' | 'S1_TERMITE_VENT' | 'S1_TRENCH_BUNKER' | 'S1_BAMBOO_DEFENSE',
  S1FieldExhibit
> = {
  S1_BASE_GATE: {
    targetId: 'S1_BASE_GATE',
    eyebrow: 'KHẢO CỨU THỰC ĐỊA BÌA RỪNG · KIẾN TRÚC TRE TẦM VÔNG',
    subtitle: 'Cổng chào khu căn cứ kết từ những bó tầm vông tròn dưới tán rừng xanh mát.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Tư liệu khu tái hiện vùng giải phóng Địa đạo Củ Chi [R01, R02].',
    linkedNpc: 'NPC_LIAISON',
    linkedZone: 'S4',
    linkedZoneLabel: 'Sân sinh hoạt cộng đồng & Điểm đăng ký tòng quân (S4)',
    facets: [
      {
        id: 'S1_EX_GATE_ARCH',
        tabLabel: '1. Cổng tre bó tròn & cờ Mặt trận',
        heading: 'Dáng đứng mộc mạc từ những thân tầm vông bó chặt',
        body: 'Hai trụ cổng được bó tròn từ nhiều thân tầm vông già thẳng tắp, cố định bằng các vòng đai mây ngang bền chắc mà không cần đinh sắt. Phía trên treo bảng gỗ sơn xanh kẻ chữ trắng ngay ngắn cùng lá cờ Mặt trận Dân tộc Giải phóng miền Nam Việt Nam nửa đỏ nửa xanh sao vàng tung bay giữa vòm lá.',
        detailNote: 'Đối chiếu thực địa: Kiến trúc cổng tre và hàng tầm vông đan vòm tại khu tái hiện vùng giải phóng Củ Chi.',
      },
      {
        id: 'S1_EX_GATE_COMMUNITY',
        tabLabel: '2. Ý nghĩa tinh thần vùng căn cứ',
        heading: 'Cửa ngõ nối rừng che chở với nhịp sống xóm ấp',
        body: 'Giữa hoàn cảnh khắc nghiệt năm 1967, cánh cổng tre nơi bìa rừng đánh dấu không gian tự quản của cộng đồng: bước qua vành đai cảnh giới này là tới xóm nghề giã gạo, tráng bánh (S2), đồng ruộng đan lát đêm trăng (S3) và sân văn nghệ quần chúng (S4).',
        detailNote: 'Phân loại RECONSTRUCTED · Bố cục phục dựng theo chủ đề giáo dục, không gán tọa độ khảo cổ đơn lẻ.',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A09_LISTEN')
        ? 'Bạn đã ghé Điểm đăng ký tòng quân ở sân sinh hoạt (S4): lá cờ nửa đỏ nửa xanh sao vàng trên cổng tre bìa rừng này cùng chung một mạch biểu tượng với gian nhà tre trang nghiêm nơi tuổi trẻ Củ Chi lên đường.'
        : 'Từ cổng tre này đi sâu vào đời sống mặt đất (S2–S4), bạn sẽ gặp lại hình ảnh lá cờ Mặt trận và tinh thần đoàn kết trong các buổi văn nghệ, chợ quê và tiễn thanh niên lên đường.',
  },
  S1_TERMITE_VENT: {
    targetId: 'S1_TERMITE_VENT',
    eyebrow: 'KHẢO CỨU THỰC ĐỊA BÌA RỪNG · THÔNG KHÍ DÂN GIAN',
    subtitle: 'Gò đất sét nâu đỏ tự nhiên ven gốc cây ẩn giấu mạch dưỡng khí của lòng đất.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'UNESCO Tentative List #7038 [R01]; Hồ sơ Di tích quốc gia đặc biệt Địa đạo Củ Chi [R02].',
    linkedNpc: 'NPC_SENTRY',
    linkedZone: 'L1-B',
    linkedZoneLabel: 'Không gian Hơi thở của lòng đất (L1-B)',
    facets: [
      {
        id: 'S1_EX_VENT_CAMOUFLAGE',
        tabLabel: '1. Ống thông hơi trong ụ mối',
        heading: 'Mượn hình dáng tự nhiên của rừng để giấu hơi thở',
        body: 'Trên nền đất sét pha sỏi Củ Chi vốn có rất nhiều ụ mối tự nhiên cao 40–70 cm. Người dân khéo léo đặt ống thông hơi bằng tre hoặc khoét rỗng đất sét xuyên từ trần hầm lên sườn trên của ụ mối, mở khe nghiêng đón gió mát mà không bị nước mưa xối thẳng hay lộ dấu vết từ trên cao.',
        detailNote: 'Đối chiếu thực địa: Mẫu ụ mối thông hơi bảo tồn dọc đường rừng khu di tích Bến Dược – Bến Đình.',
      },
      {
        id: 'S1_EX_VENT_SYSTEM',
        tabLabel: '2. Nhịp nối mặt đất ↔ lòng hầm',
        heading: 'Mỗi khe gió nhỏ nuôi sống hàng chục con người bên dưới',
        body: 'Nếu không có hàng trăm lỗ thông hơi ngụy trang khéo léo trong ụ mối và gốc cây như thế này, các khoang họp (L2-B), góc nghỉ (L2-C) và trạm chăm sóc (L3-B) sâu dưới lòng đất sẽ không đủ dưỡng khí để duy trì sinh hoạt dài ngày.',
        detailNote: 'Liên kết kiến thức trực tiếp với tuyến khám phá Thông khí ở tầng trên (L1-B).',
      },
    ],
    connectionNote: ctx =>
      ctx.facts.includes('AIR_MEANING_CONFIRMED')
        ? 'Kết nối đã mở sáng: Bạn từng lần theo lỗ mở, đoạn dẫn và không gian bên trong tại L1-B — giờ nhìn từ mặt đất rừng S1, chính ụ mối đất sét bình dị này là đầu trên thực tế của mạch dưỡng khí ấy!'
        : 'Gợi mở liên nhiệm vụ: Khi xuống khám phá khu Hơi thở của lòng đất (L1-B), hãy nhớ lại hình dáng khe nhỏ trên sườn ụ mối đất sét này để hiểu không khí đi vào địa đạo từ đâu.',
  },
  S1_TRENCH_BUNKER: {
    targetId: 'S1_TRENCH_BUNKER',
    eyebrow: 'KHẢO CỨU THỰC ĐỊA BÌA RỪNG · GIAO THÔNG HÀO & HẦM CHỮ A',
    subtitle: 'Đường hào gấp khúc phủ thảm rêu xanh nối tấm đan cầu vượt sang mái lá hầm chữ A.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Cục Di sản văn hóa – Bộ VHTTDL [R02]; Tư liệu thực địa Địa đạo Củ Chi [R01].',
    linkedNpc: 'NPC_SENTRY',
    linkedZone: 'L1-D',
    linkedZoneLabel: 'Hệ thống Thành phố nhiều tầng (L1-D)',
    facets: [
      {
        id: 'S1_EX_TRENCH_ZIGZAG',
        tabLabel: '1. Giao thông hào chữ Z phủ rêu',
        heading: 'Đường hào gấp khúc đào trong tầng đất sét pha sỏi',
        body: 'Hệ thống địa đạo Củ Chi không chỉ nằm ngầm dưới sâu mà còn kết nối chặt chẽ với mạng lưới giao thông hào trên mặt đất. Hào được đào gấp khúc hình chữ Z để phân tán sóng chấn động và che tầm nhìn thẳng; qua mùa mưa ẩm, hai bờ đất sét phủ lớp rêu xanh mướt hòa lẫn vào thảm thực vật rừng, có tấm đan bắc ngang ở khúc cua làm cầu vượt.',
        detailNote: 'Đối chiếu thực địa: Tuyến giao thông hào phủ rêu xanh và tấm đan vượt hào tại di tích Củ Chi.',
      },
      {
        id: 'S1_EX_BUNKER_AFRAME',
        tabLabel: '2. Hầm chữ A lợp mái lá',
        heading: 'Khung kèo tam giác chịu lực nơi rìa căn cứ',
        body: 'Cuối nhánh giao thông hào là căn hầm trú ẩn nửa chìm nửa nổi có mái lá che mưa nắng; bên trong chống bằng các cặp cột gỗ tròn chụm đầu thành hình chữ A vững chãi. Đây là trạm trú ẩn tức thời cho người trực gác và bà con làm đồng trước khi di chuyển xuống ba tầng địa đạo sâu hơn.',
        detailNote: 'Liên kết kiến thức với tổ chức không gian nhiều lớp (L1-D → L2-A → L3-A).',
      },
    ],
    connectionNote: ctx =>
      ctx.facts.includes('STRUCT_MEANING_CONFIRMED')
        ? 'Kết nối cấu trúc: Bạn đã ghép trọn ba tầng hầm dưới đất — đặt cạnh giao thông hào chữ Z và hầm chữ A trên mặt đất S1, toàn bộ kiến trúc từ mặt rừng xuống tầng sâu hiện ra như một hệ thống bảo vệ sự sống liên hoàn.'
        : 'Gợi mở cấu trúc: Từ lớp giao thông hào và hầm chữ A trên mặt đất này, người dân Củ Chi còn phát triển thêm ba tầng hầm ngầm nối tiếp nhau bên dưới.',
  },
  S1_BAMBOO_DEFENSE: {
    targetId: 'S1_BAMBOO_DEFENSE',
    eyebrow: 'KHẢO CỨU THỰC ĐỊA BÌA RỪNG · CÂY TẦM VÔNG & VÀNH ĐAI CẢNH GIỚI',
    subtitle: 'Loài cây dẻo bền gắn bó với cả lao động đời thường lẫn vành đai bảo vệ làng xã Củ Chi.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Hồ sơ Di tích quốc gia đặc biệt Địa đạo Củ Chi [R02]; UNESCO #7038 [R01].',
    linkedNpc: 'NPC_LIAISON',
    linkedZone: 'S3',
    linkedZoneLabel: 'Đồng ruộng đan tre & đào đất đêm trăng (S3)',
    facets: [
      {
        id: 'S1_EX_BAMBOO_PLANT',
        tabLabel: '1. Cây tầm vông đất thép',
        heading: 'Từ vòm xanh che mát đến từng vật dụng nuôi sống cộng đồng',
        body: 'Cây tầm vông mọc thành từng bụi dày trên đất gò Củ Chi, thân đặc ruột, dẻo và rất chắc. Trong đời sống kháng chiến, tầm vông hiện diện ở khắp nơi: dựng cổng căn cứ, làm đòn tay mái chòi, đòn gánh, cán cuốc đào hầm, võng cáng quân y (L3-B) và chẻ nan đan thúng chuyền đất dưới ánh trăng (S3).',
        detailNote: 'Kết nối chất liệu bản địa xuyên suốt các khu S1, S3, S4 và L3-B.',
      },
      {
        id: 'S1_EX_BAMBOO_ETHICS',
        tabLabel: '2. Vành đai cảnh giới & góc nhìn di sản',
        heading: 'Bảo tồn chứng tích lịch sử trong khuôn khổ giáo dục nhân văn',
        body: 'Ngoài thực địa di tích Củ Chi hôm nay, các cụm chông tầm vông ven bìa rừng được khoanh rào bảo tồn để du khách hiểu cách du kích thiết lập vành đai ngăn bước tiến cơ giới, bảo vệ xóm làng và miệng hầm. Trong TimeLens, cụm hiện vật này nằm ngoài đường đi sau hàng rào tre an toàn, chỉ phục vụ nhận thức lịch sử mà không mô phỏng sát thương.',
        detailNote: 'Tuân thủ nguyên tắc an toàn & phi bạo lực của TimeLens (Chương 3 & Chương 28 Baseline).',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A05_WEAVE')
        ? 'Bạn đã tự tay đan nan tre dưới ánh trăng ở bờ ruộng (S3): cùng một thân tre tầm vông quê hương, nơi vành đai ngoài là rào chắn giữ làng, còn nơi sân trong là chiếc thúng, chiếc nong nuôi dưỡng sự sống.'
        : 'Khi sang cánh đồng đêm trăng (S3), bạn sẽ gặp lại chính chất liệu tre tầm vông này dưới bàn tay người thợ đan nong, đan thúng phục vụ mùa màng và đào đất.',
  },
}

export const S2_FIELD_EXHIBITS: Record<
  'S2_RICE_DRYING_RACKS' | 'S2_TUNNEL_HOUSE' | 'S2_TRADITIONAL_HOUSE_OXCART' | 'S2_FORGE_AND_MILL',
  S1FieldExhibit
> = {
  S2_RICE_DRYING_RACKS: {
    targetId: 'S2_RICE_DRYING_RACKS',
    eyebrow: 'KHẢO CỨU LÀNG NGHỀ CỦ CHI · BÁNH TRÁNG PHÚ HÒA ĐÔNG',
    subtitle: 'Dãy giàn xào gác phên tre mắt cáo phơi bánh tráng trắng ngần bên lò hơi đỏ lửa.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Ảnh tham chiếu khu tái hiện do người dùng cung cấp; bối cảnh sinh hoạt: Znews, “Tái hiện vùng giải phóng ở đất thép Củ Chi” (25/04/2015).',
    linkedNpc: 'NPC_CRAFTER',
    linkedZone: 'L1-C',
    linkedZoneLabel: 'Gian bếp Hoàng Cầm không khói dưới lòng đất (L1-C)',
    facets: [
      {
        id: 'S2_EX_RICE_FURNACE',
        tabLabel: '1. Dàn lò đất, thau sành & ống tre',
        heading: 'Gợi nghề tráng bánh thủ công ở Củ Chi',
        body: 'Làng nghề Phú Hòa Đông (Củ Chi) nổi tiếng với những dàn lò đắp đất sét trát vữa tròn đun củi và vỏ dừa khô. Bột gạo xay mịn lắng trong thau sành da lươn được múc bằng gáo dừa, xoay mỏng trên mặt vải căng miệng nồi hơi. Chỉ vài giây khi bánh chín trong, người thợ dùng ống tre tròn khéo léo nhấc bánh mà không rách mép.',
        detailNote: 'Đối chiếu thực tế: Dàn lò tráng bánh, thau bột sành da lươn và ống tre vớt bánh tại Củ Chi.',
      },
      {
        id: 'S2_EX_RICE_RACKS',
        tabLabel: '2. Giàn xào phên tre nuôi quân',
        heading: 'Những tấm liếp tre đan mắt cáo nối xóm nghề với chiến hào',
        body: 'Trong cảnh tái dựng, bánh vừa tráng được trải lên những tấm phên tre đặt dọc giàn phơi. Nhịp làm bánh nối với góc giã gạo và gian bếp, giúp bạn hình dung công sức chế biến, bảo quản lương thực của cộng đồng.',
        detailNote: 'Kết nối trực tiếp với Tuyến Lương thực (C01: Giã gạo A04 → Tráng bánh A03 → Bếp Hoàng Cầm A02).',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A03_SPREAD')
        ? 'Bạn đã tự tay hoàn thành mẻ bánh tráng trên phên tre (A03): từ hạt gạo giã đôi giữa sân đến những giàn xào trắng nắng này là trọn vẹn tinh thần vừa sản xuất vừa chiến đấu của nhân dân Củ Chi.'
        : 'Bạn có thể ghé ngay dàn lò tráng bánh kế bên (A03) để thử múc bột từ thau sành và trải bánh lên phên tre cùng người thợ.',
  },
  S2_TUNNEL_HOUSE: {
    targetId: 'S2_TUNNEL_HOUSE',
    eyebrow: 'KHẢO CỨU KHU DÂN CƯ VÙNG GIẢI PHÓNG · NHÀ LÁ CÓ HẦM BÍ MẬT',
    subtitle: 'Nếp nhà tranh vách phên mộc mạc có bộ phản tre che sát miệng hầm thông xuống lòng đất.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Ảnh tham chiếu khu tái hiện do người dùng cung cấp; Znews, “Tái hiện vùng giải phóng ở đất thép Củ Chi” (25/04/2015).',
    linkedNpc: 'NPC_COBBLER',
    linkedZone: 'L2-C',
    linkedZoneLabel: 'Không gian góc nghỉ ngơi và đồ dùng tầng 2 (L2-C)',
    facets: [
      {
        id: 'S2_EX_HOUSE_INTERIOR',
        tabLabel: '1. Phản tre, chạn gỗ & nếp nhà Nam Bộ',
        heading: 'Không gian gia đình giản dị dưới mái lá dừa nước',
        body: 'Những nếp nhà trong vùng giải phóng Củ Chi thường lợp lá dừa nước hoặc cỏ tranh dày sà thấp che mưa nắng, vách dừng bằng phên tre đan. Bên trong đặt bộ phản (sập) ghép từ những thân tre tròn mát rượi kèm gối gỗ mộc, chiếc chạn gỗ gác chén bát và đôi quang gánh nông sản.',
        detailNote: 'Đối chiếu thực địa: Cụm nhà dân vách phên mái lá tại Khu tái hiện Vùng giải phóng Địa đạo Củ Chi.',
      },
      {
        id: 'S2_EX_HOUSE_TUNNEL',
        tabLabel: '2. Miệng hầm bí mật ngay cạnh chân phản',
        heading: 'Mặt đất và lòng đất chỉ cách nhau một tấm nắp gỗ',
        body: 'Cảnh tái dựng đặt một nắp hầm cạnh bộ phản tre để gợi mối liên hệ giữa nếp nhà trên mặt đất và đời sống dưới lòng đất. Cách bố trí này giúp bạn đối chiếu hai không gian trong hành trình; đây không phải bản đo của một ngôi nhà lịch sử cụ thể.',
        detailNote: 'Phản ánh thế trận lòng dân gắn kết chặt chẽ giữa sinh hoạt gia đình và phòng thủ cộng đồng.',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A13_REST')
        ? 'Khi đối chiếu bộ phản tre trên nhà lá này với góc chiếu nghỉ hẹp ở tầng 2 (L2-C) bạn đã đi qua, càng thấy rõ sự hy sinh và sức thích nghi phi thường của người dân Củ Chi.'
        : 'Từ bộ phản tre trên mặt đất này xuống góc nghỉ ngơi tầng hầm giữa (L2-C), người dân vẫn giữ nguyên sự ngăn nắp và đùm bọc nhau.',
  },
  S2_TRADITIONAL_HOUSE_OXCART: {
    targetId: 'S2_TRADITIONAL_HOUSE_OXCART',
    eyebrow: 'KHẢO CỨU ĐỜI SỐNG LÀNG XÃ · NHÀ GỖ MÁI NGÓI, KẺNG GỖ & XE BÒ',
    subtitle: 'Kiến trúc nhà gỗ 3 gian Nam Bộ, chiếc mõ báo động trước hiên, lu sành da lươn và đôi bò vàng kéo xe.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Ảnh tham chiếu khu tái hiện do người dùng cung cấp; bối cảnh làng xã và trạm thông tin: Znews (25/04/2015), Báo Cà Mau, “Tái hiện sinh động vùng giải phóng Củ Chi”.',
    linkedNpc: 'NPC_CRAFTER',
    linkedZone: 'S4',
    linkedZoneLabel: 'Cổng Chợ Quê, đêm văn nghệ & Điểm đăng ký tòng quân (S4)',
    facets: [
      {
        id: 'S2_EX_TILED_HOUSE_BELL',
        tabLabel: '1. Nhà gỗ 3 gian & mõ báo động',
        heading: 'Nét kiến trúc cổ truyền và tiếng kẻng canh giữ bình yên',
        body: 'Bên cạnh những nếp nhà tranh, vùng nông thôn Củ Chi còn có những ngôi nhà gỗ 3 gian lợp ngói âm dương cổ kính với hệ cửa bức bàn gỗ nâu trầm và giàn cây leo trước ngõ. Ngay cột hiên treo chiếc mõ tre / kẻng gỗ: tiếng kẻng vừa báo giờ sinh hoạt hợp tác, vừa kịp thời báo hiệu khi bầu trời đổi sắc (A08).',
        detailNote: 'Đối chiếu thực địa: Nhà gỗ mái ngói có mõ báo động tại Khu tái hiện Vùng giải phóng Củ Chi.',
      },
      {
        id: 'S2_EX_OXCART_POTTERY',
        tabLabel: '2. Xe bò vàng & kệ lu sành da lươn',
        heading: 'Hậu cần nông nghiệp nuôi dưỡng sức mạnh kháng chiến',
        body: 'Chiếc xe bò bánh gỗ và những lu, khạp nâu bóng trong cảnh tái dựng gợi công việc vận chuyển, tích trữ của nhà nông. Chúng được đặt cạnh gian xay lúa và nối về mặt trải nghiệm với khoang nước L3-C; vị trí, số lượng và tuyến vận chuyển là cách sắp đặt của mô hình giáo dục.',
        detailNote: 'Kết nối trực tiếp hiện vật lu khạp sành trên mặt đất S2 với khoang trữ nước L3-C và Chợ Quê S4.',
      },
    ],
    connectionNote: ctx =>
      ctx.facts.includes('WATER_STORAGE_INSPECTED')
        ? 'Bạn đã quan sát chum nước ở L3-C. Hãy đối chiếu hình dáng, vật liệu của chúng với những lu, khạp ở xóm nghề để suy nghĩ về nhu cầu trữ nước trong đời sống cộng đồng.'
        : 'Từ sân xóm nghề đông vui này bước sang Cổng Chợ Quê (S4), bạn sẽ gặp tiếp các sạp nông sản vườn nhà, đêm văn nghệ và bàn đăng ký tòng quân của tuổi trẻ Củ Chi.',
  },
  S2_FORGE_AND_MILL: {
    targetId: 'S2_FORGE_AND_MILL',
    eyebrow: 'KHẢO CỨU TỰ TÚC SẢN XUẤT · XƯỞNG RÈN BỄ TRE & NHÀ XAY LÚA QUẠT HÒM',
    subtitle: 'Gian vách đất thụt bễ hai ống tre rèn nông cụ đặt cạnh nhà kho cối xay lúa, quạt hòm gỗ và cối thuyền.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Ảnh tham chiếu xưởng thủ công do người dùng cung cấp; cảnh rèn nông cụ tại khu tái hiện: Znews, “Tái hiện vùng giải phóng ở đất thép Củ Chi” (25/04/2015).',
    linkedNpc: 'NPC_COBBLER',
    linkedZone: 'S3',
    linkedZoneLabel: 'Đồng ruộng đan tre & công trường ki tre đào đất (S3)',
    facets: [
      {
        id: 'S2_EX_BAMBOO_BELLOWS_FORGE',
        tabLabel: '1. Bễ lò rèn hai ống tre đứng',
        heading: 'Sáng tạo cơ khí dân gian tự túc nông cụ giữa vùng đất thép',
        body: 'Gian nhà vách đất, mái lá gợi cảnh rèn nông cụ trong khu tái hiện. Hai ống tre đứng, người thợ áo bà ba, đèn bão và kệ tre được dựng theo hình dáng trong ảnh tham chiếu. Chuyển động của người thợ minh họa nhịp lao động; bố cục và dụng cụ trong mô hình không đại diện cho một xưởng lịch sử đã được xác định.',
        detailNote: 'Quan sát dấu ám khói, màu kim loại đã dùng và cách sắp đồ trên kệ tre để nhận ra không gian lao động dân sinh.',
      },
      {
        id: 'S2_EX_RICE_MILL_WINNOWER',
        tabLabel: '2. Cối xay tre, quạt hòm & cối thuyền',
        heading: 'Dây chuyền chế biến hạt lúa Nam Bộ nuôi sống vùng giải phóng',
        body: 'Dưới mái nhà kho là cối xay đan tre, quạt hòm gỗ và cối thuyền. Các hình khối gợi những công cụ chế biến lúa gạo truyền thống, nối về mặt trải nghiệm với cối giã đôi A04, góc tráng bánh A03 và gian bếp L1-C. Đây là chuỗi hoạt động được sắp đặt để tìm hiểu lao động và lương thực, không phải một dây chuyền lịch sử được phục dựng nguyên trạng.',
        detailNote: 'Đối chiếu thực địa: Nhà nông cụ xay xát và xưởng cơ khí tự túc tại Khu tái hiện Vùng giải phóng Củ Chi.',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A06_BASKET')
        ? 'Bạn đã tham gia tổ chuyền đất ở bờ ruộng (S3). Xưởng rèn và chiếc ki tre ở đây gợi mối liên hệ giữa nghề thủ công, lao động và đời sống cộng đồng trong khu tái hiện.'
        : 'Khi sang cánh đồng đêm trăng (S3), bạn có thể đối chiếu chiếc ki tre và nông cụ với góc lao động dân sinh được tái dựng tại đây.',
  },
}

export const S3_FIELD_EXHIBITS: Record<
  'S3_MOONLIT_PADDY_TORCHES' | 'S3_LIBERATION_INFO_PAVILION' | 'S3_GUERRILLA_CAMPFIRE_SONG',
  S1FieldExhibit
> = {
  S3_MOONLIT_PADDY_TORCHES: {
    targetId: 'S3_MOONLIT_PADDY_TORCHES',
    eyebrow: 'KHẢO CỨU ĐÊM TRĂNG CHIẾN KHU · ĐỒNG LÚA ĐUỐC TRE & HÒ ĐỐI ĐÁP',
    subtitle: 'Bà con và chiến sĩ du kích thắp đuốc ống tre cấy mạ, hò đối đáp bên cây rơm vàng và mục đồng cưỡi trâu.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Tư liệu chương trình đêm “Trăng chiến khu” – Khu Di tích Lịch sử Địa đạo Củ Chi [R02]; UNESCO #7038 [R01].',
    linkedNpc: 'NPC_WEAVER',
    linkedZone: 'S2',
    linkedZoneLabel: 'Xóm nghề xay lúa quạt hòm & tráng bánh tráng (S2)',
    facets: [
      {
        id: 'S3_EX_TORCH_TRANSPLANTING',
        tabLabel: '1. Cấy lúa đêm dưới ánh trăng & đuốc tre',
        heading: 'Biến màn đêm thành thời khắc sản xuất nuôi sống chiến khu',
        body: 'Tại vùng giải phóng và vùng tranh chấp Củ Chi giai đoạn 1961–1967, ban ngày máy bay và pháo kích thường xuyên uy hiếp mặt ruộng nên bà con chuyển nhịp lao động chính vào những đêm trăng sáng. Dọc bờ mẫu cắm những ngọn đuốc ống tre tẩm dầu rái soi mặt nước lung linh; người dân và du kích đội nón tai bèo, quàng khăn rằn xắn quần lội bùn cấy từng hàng mạ non thẳng tắp.',
        detailNote: 'Đối chiếu thực địa: Hoạt cảnh cấy lúa và hò đối đáp đêm trăng tại Khu Di tích Địa đạo Củ Chi.',
      },
      {
        id: 'S3_EX_STRAW_BUFFALO_CHANT',
        tabLabel: '2. Cây rơm vàng, trâu quê & điệu hò đất thép',
        heading: 'Bức tranh làng quê Nam Bộ bình dị mà bất khuất',
        body: 'Bên bờ ruộng là cây rơm vàng cao vút, giàn bầu bí xanh mướt và bóng em nhỏ đội nón lá ngồi lưng trâu giữa đom đóm lập lòe. Giữa nhịp tay cấy mạ và tiếng nan tre đan rổ trên đôi chiếu cói, điệu hò đối đáp Nam Bộ ngân vang xóa tan mệt nhọc, giữ trọn tình yêu đất nước, xóm làng trước khi hạt lúa mùa gặt theo xe bò về nhà xay xát (S2).',
        detailNote: 'Kết nối trực tiếp với hoạt động Hò đối đáp (A10), Đan lát đêm trăng (A05) và Tuyến Lương thực (C01).',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A10_CHANT')
        ? 'Bạn đã tự mình hòa giọng đáp lời câu hò bên bờ mẫu (A10): giữa ánh trăng và ngọn đuốc tre, tiếng hát lao động của bạn đã hòa vào nhịp cấy mạ và tình làng nghĩa xóm Củ Chi!'
        : 'Bạn có thể bước lại gần bờ ruộng trung tâm (A10) để lắng nghe và đáp lại câu hò lao động cùng tổ cấy mạ dưới trăng.',
  },
  S3_LIBERATION_INFO_PAVILION: {
    targetId: 'S3_LIBERATION_INFO_PAVILION',
    eyebrow: 'KHẢO CỨU TRẠM THÔNG TIN VÙNG GIẢI PHÓNG · LOA TAY & BẢNG PHẤN TRẮNG',
    subtitle: 'Chòi mái lá treo cờ Mặt trận cập nhật tiến độ đào địa đạo, đọc bản tin dưới đèn bão và gọi loa phóng thanh.',
    truth: 'RECONSTRUCTED',
    sourceCitation: 'Khu tái hiện Vùng giải phóng & Tour đêm “Trăng chiến khu” – Ban Quản lý Di tích Địa đạo Củ Chi [R02].',
    linkedNpc: 'NPC_EXCAVATOR',
    linkedZone: 'S4',
    linkedZoneLabel: 'Sân khấu Đoàn văn công & Điểm đăng ký tòng quân (S4)',
    facets: [
      {
        id: 'S3_EX_CHALKBOARD_PROGRESS',
        tabLabel: '1. Hai bảng đen tiến độ đào địa đạo',
        heading: 'Nơi ghi nhận từng mét hầm mồ hôi công sức của toàn dân',
        body: 'Dưới mái chòi lá dừa nước dựng trên nền đất nện cao ráo, hai tấm bảng đen viết phấn trắng dưới lá cờ Mặt trận Dân tộc Giải phóng miền Nam liên tục cập nhật chỉ tiêu đào địa đạo, giao thông hào của từng ấp (Bến Đình, Phú Hòa Đông, Phú Mỹ Hưng...) cùng thông báo lịch trực gác và đêm hội tòng quân.',
        detailNote: 'Đối chiếu thực tế: Trạm thông tin bảng đen, đèn bão và mõ tre tại Khu tái hiện Vùng giải phóng Củ Chi.',
      },
      {
        id: 'S3_EX_TIN_MEGAPHONE',
        tabLabel: '2. Đèn bão soi bản tin & chiếc loa sắt cầm tay',
        heading: 'Mạch thông tin truyền miệng ấm áp giữa đêm chiến khu',
        body: 'Khi chưa có điện lưới, một người dân giơ cao cây đèn bão soi trang giấy cho cán bộ đọc bản tin, trong khi nữ phát thanh viên nâng chiếc loa gò bằng tôn dài hướng ra cánh đồng truyền thông báo tới từng tổ đào đất và cấy lúa. Ngay khi có báo động bầu trời đổi sắc (A08), tiếng mõ tre trên cột chòi lập tức vang lên để bà con tắt đèn rút xuống hầm.',
        detailNote: 'Kết nối trực tiếp công trường đào địa đạo S3 (A06) với đêm văn nghệ & đăng ký tòng quân S4 (A07/A09) và phòng họp ngầm L2-B.',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A06_BASKET')
        ? 'Những thúng đất sét bạn vừa góp sức chuyền tay ở miệng hầm kế bên (A06) chính là những con số mét hầm mới được viết phấn trắng lên bảng tiến độ của Trạm thông tin đêm nay!'
        : 'Từ Trạm thông tin này bước sang khu sinh hoạt cộng đồng (S4), bạn sẽ chứng kiến trực tiếp đêm văn nghệ Đoàn văn công và lễ đăng ký tòng quân vừa được thông báo trên bảng.',
  },
  S3_GUERRILLA_CAMPFIRE_SONG: {
    targetId: 'S3_GUERRILLA_CAMPFIRE_SONG',
    eyebrow: 'KHẢO CỨU ĐỜI SỐNG TINH THẦN · VÒNG TRÒN CA HÁT BỘ ĐỘI – DU KÍCH & KHOAI MÌ ĐÊM',
    subtitle: 'Bộ đội và du kích quây quần trên chiếu cói đàn guitar, thổi sáo trúc, gõ phách tre ca hát bên mẹt khoai mì luộc và võng dù.',
    truth: 'FICTIONAL_EDUCATIONAL',
    sourceCitation: 'Tư liệu sinh hoạt văn nghệ chiến khu & ẩm thực khoai mì Củ Chi – Khu Di tích Lịch sử Địa đạo Củ Chi [R02].',
    linkedNpc: 'NPC_EXCAVATOR',
    linkedZone: 'S4',
    linkedZoneLabel: 'Sân khấu Đoàn văn công & Đêm hội tòng quân (S4)',
    facets: [
      {
        id: 'S3_EX_GUERRILLA_GUITAR_FLUTE',
        tabLabel: '1. Tiếng đàn guitar, sáo trúc & phách tre',
        heading: 'Lời ca tự biên tự diễn tiếp lửa lạc quan giữa giờ giải lao',
        body: 'Giữa những ca đào địa đạo và cấy lúa đêm căng thẳng, ngay bên rặng tre đầu xóm, các chiến sĩ bộ đội khoác áo vải dù và nữ du kích quàng khăn rằn thường quây quần trên chiếu cói dạo đàn guitar thùng, thổi sáo trúc và gõ thanh phách tre. Tiếng hát mộc mạc át đi sự mệt nhọc, gắn kết tình quân dân keo sơn.',
        detailNote: 'Bố cục phục dựng giáo dục (FICTIONAL_EDUCATIONAL) lấy cảm hứng từ sinh hoạt văn nghệ dã chiến tại chiến khu Củ Chi.',
      },
      {
        id: 'S3_EX_CASSAVA_HAMMOCK_REST',
        tabLabel: '2. Mẹt khoai mì chấm muối mè & võng dù',
        heading: 'Hương vị bình dị nuôi dưỡng sức bền vùng đất thép',
        body: 'Giữa vòng tròn văn nghệ là mẹt khoai mì (sắn) luộc trắng ngần chấm muối mè cùng ấm nước chè xanh — thức quà đêm quen thuộc ấm lòng người đào hầm và tuần tra. Phía bên kia lối mòn là chiếc võng dù quân giải phóng mắc dưới mái lá ngụy trang cùng giá treo ba-lô con cóc, bi-đông luôn sẵn sàng lên đường.',
        detailNote: 'Kết nối mạch Lương thực (Bếp Hoàng Cầm L1-C) với mạch Văn hóa cộng đồng (Sân khấu Đoàn văn công S4).',
      },
    ],
    connectionNote: ctx =>
      ctx.livingDone.includes('A07_WATCH')
        ? 'Bạn đã xem cả đêm biểu diễn trên sân khấu Đoàn văn công (S4) lẫn vòng tròn đàn hát dã chiến bên gốc tre này: ở đâu có quân và dân Củ Chi, ở đó có tiếng hát yêu đời!'
        : 'Theo biển chỉ dẫn ngay đầu lối mòn phía đông, bạn có thể bước tiếp sang Khu sinh hoạt cộng đồng (S4) để hòa mình vào sân khấu Đoàn văn công lớn của toàn xã.',
  },
}

export const ALL_FIELD_EXHIBITS: Record<S1FieldExhibit['targetId'], S1FieldExhibit> = {
  ...S1_FIELD_EXHIBITS,
  ...S2_FIELD_EXHIBITS,
  ...S3_FIELD_EXHIBITS,
}

export const isS1FieldExhibit = (id: string): id is keyof typeof S1_FIELD_EXHIBITS => Object.hasOwn(S1_FIELD_EXHIBITS, id)
export const getS1FieldExhibit = (id: string): S1FieldExhibit | undefined =>
  isS1FieldExhibit(id) ? S1_FIELD_EXHIBITS[id] : undefined

export const isFieldExhibit = (id: string): id is S1FieldExhibit['targetId'] => Object.hasOwn(ALL_FIELD_EXHIBITS, id)
export const getFieldExhibit = (id: string): S1FieldExhibit | undefined =>
  isFieldExhibit(id) ? ALL_FIELD_EXHIBITS[id] : undefined
