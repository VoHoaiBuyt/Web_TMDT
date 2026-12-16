import type {
  AttackSimulation,
  BiometricMethod,
  CartItemInput,
  CompatibilityCheckResponse,
  CompatibilityResult,
  Device,
  OneTapAuthorizeResponse,
  OneTapSessionResponse,
  Product,
  RecommendComboResponse,
  SecurityComparisonResponse,
  UseCaseType,
  WalletType,
} from '../types/api';

export const FALLBACK_DEVICES: Device[] = [
  {
    id: 'iphone-16-pro-max',
    name: 'iPhone 16 Pro Max',
    brand: 'Apple',
    category: 'Smartphone',
    port_type: 'USB-C',
    max_charging_watts: 45,
    protocols: ['USB-PD', 'Qi2', 'MagSafe 25W', 'USB 3.2 Gen 2 (10Gbps)'],
    supports_magsafe: true,
    supports_qi2: true,
    supports_thunderbolt: false,
    supports_usb4: false,
    supports_display_out: true,
    notes: 'Hỗ trợ sạc nhanh USB-PD lên đến ~45W đỉnh và MagSafe 25W / Qi2 15W.',
  },
  {
    id: 'iphone-14-pro',
    name: 'iPhone 14 Pro',
    brand: 'Apple',
    category: 'Smartphone',
    port_type: 'Lightning',
    max_charging_watts: 27,
    protocols: ['USB-PD', 'Lightning', 'MagSafe 15W', 'Qi'],
    supports_magsafe: true,
    supports_qi2: false,
    supports_thunderbolt: false,
    supports_usb4: false,
    supports_display_out: false,
    notes: 'Sử dụng cổng Lightning (không dùng trực tiếp cáp USB-C to USB-C).',
  },
  {
    id: 'macbook-pro-16-m4',
    name: 'MacBook Pro 16" M4 Max',
    brand: 'Apple',
    category: 'Laptop',
    port_type: 'USB-C / Thunderbolt 5',
    max_charging_watts: 140,
    protocols: ['USB-PD 3.1 EPR', 'Thunderbolt 5', 'USB4', 'DisplayPort Alt Mode'],
    supports_magsafe: false,
    supports_qi2: false,
    supports_thunderbolt: true,
    supports_usb4: true,
    supports_display_out: true,
    notes: 'Yêu cầu sạc PD 3.1 140W và cáp 240W E-Marker để đạt công suất tối đa.',
  },
  {
    id: 'macbook-air-13-m3',
    name: 'MacBook Air 13" M3',
    brand: 'Apple',
    category: 'Laptop',
    port_type: 'USB-C / Thunderbolt 3',
    max_charging_watts: 70,
    protocols: ['USB-PD 3.0', 'Thunderbolt 3', 'USB4', 'DisplayPort Alt Mode'],
    supports_magsafe: false,
    supports_qi2: false,
    supports_thunderbolt: true,
    supports_usb4: true,
    supports_display_out: true,
    notes: 'Sạc nhanh tối ưu với củ GaN 65W–70W trở lên.',
  },
  {
    id: 'ipad-pro-13-m4',
    name: 'iPad Pro 13" M4',
    brand: 'Apple',
    category: 'Tablet',
    port_type: 'USB-C / Thunderbolt 3',
    max_charging_watts: 45,
    protocols: ['USB-PD 3.0', 'Thunderbolt 3', 'USB4', 'DisplayPort Alt Mode'],
    supports_magsafe: false,
    supports_qi2: false,
    supports_thunderbolt: true,
    supports_usb4: true,
    supports_display_out: true,
    notes: 'Tương thích xuất màn hình 6K và SSD tốc độ cao qua Thunderbolt.',
  },
  {
    id: 'galaxy-s25-ultra',
    name: 'Samsung Galaxy S25 Ultra',
    brand: 'Samsung',
    category: 'Smartphone',
    port_type: 'USB-C',
    max_charging_watts: 45,
    protocols: ['USB-PD 3.0', 'PPS 45W', 'Qi2 Ready (cần ốp từ tính)', 'USB 3.2'],
    supports_magsafe: false,
    supports_qi2: true,
    supports_thunderbolt: false,
    supports_usb4: false,
    supports_display_out: true,
    notes: 'Cần củ sạc & cáp hỗ trợ PPS 45W; cần ốp từ tính để hít sạc MagSafe/Qi2.',
  },
  {
    id: 'rog-ally-x',
    name: 'ASUS ROG Ally X',
    brand: 'ASUS',
    category: 'Handheld',
    port_type: 'USB-C / USB4',
    max_charging_watts: 100,
    protocols: ['USB-PD 3.0', 'USB4 (40Gbps)', 'DisplayPort 1.4'],
    supports_magsafe: false,
    supports_qi2: false,
    supports_thunderbolt: false,
    supports_usb4: true,
    supports_display_out: true,
    notes: 'Cần sạc từ 65W–100W để kích hoạt Turbo Mode 30W khi vừa chơi vừa sạc.',
  },
  {
    id: 'pixel-9-pro',
    name: 'Google Pixel 9 Pro',
    brand: 'Google',
    category: 'Smartphone',
    port_type: 'USB-C',
    max_charging_watts: 37,
    protocols: ['USB-PD 3.0', 'PPS', 'Qi'],
    supports_magsafe: false,
    supports_qi2: false,
    supports_thunderbolt: false,
    supports_usb4: false,
    supports_display_out: true,
    notes: 'Sạc tối ưu qua chuẩn USB-PD PPS 37W.',
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'charger-gan-140w-pro',
    name: 'VOLTGEAR GaN Prime 140W PD 3.1 (4 Cổng)',
    brand: 'VOLTGEAR',
    category: 'charger',
    price_vnd: 1890000,
    original_price_vnd: 2290000,
    tagline: 'Củ sạc GaN III công suất thực 140W EPR cho MacBook Pro & 4 thiết bị cùng lúc',
    badge: 'Flagship PD 3.1',
    rating: 4.9,
    stock: 24,
    specs: {
      wattage: 140,
      ports: '3× USB-C + 1× USB-A',
      protocols: 'PD 3.1 EPR, PPS 5A, QC 4+',
      weight_g: 275,
      size_mm: '74 × 70 × 32 mm',
      efficiency: '94.2% GaN III',
    },
    power_distribution: [
      {
        scenario: '1 cổng USB-C1 (Max EPR)',
        ports: [{ port: 'USB-C1', watts: 140, protocol: 'PD 3.1 28V/5A' }],
      },
      {
        scenario: '2 Laptop (C1 + C2)',
        ports: [
          { port: 'USB-C1', watts: 100, protocol: 'PD 3.0' },
          { port: 'USB-C2', watts: 40, protocol: 'PD 3.0' },
        ],
      },
      {
        scenario: '3 thiết bị (Laptop + Phone + Tablet)',
        ports: [
          { port: 'USB-C1', watts: 65, protocol: 'PD 3.0' },
          { port: 'USB-C2', watts: 45, protocol: 'PPS' },
          { port: 'USB-C3', watts: 30, protocol: 'PD 3.0' },
        ],
      },
      {
        scenario: 'Tất cả 4 cổng cùng lúc',
        ports: [
          { port: 'USB-C1', watts: 65, protocol: 'PD 3.0' },
          { port: 'USB-C2', watts: 45, protocol: 'PPS' },
          { port: 'USB-C3', watts: 18, protocol: 'PD' },
          { port: 'USB-A', watts: 12, protocol: 'QC 3.0' },
        ],
      },
    ],
    highlights: [
      'Chip GaN thế hệ 3 kiểm soát nhiệt ActiveShield 2.0 đo nhiệt 3 triệu lần/ngày',
      'Chia tải thông minh không ngắt kết nối khi cắm thêm cổng phụ',
      'Chân cắm gập gọn chuẩn US kèm đầu chuyển EU/VN chắc chắn',
    ],
  },
  {
    id: 'charger-gan-65w-slim',
    name: 'VOLTGEAR Nano GaN 65W Ultra-Slim (2 Cổng)',
    brand: 'VOLTGEAR',
    category: 'charger',
    price_vnd: 890000,
    original_price_vnd: 1090000,
    tagline: 'Siêu mỏng 14.5mm bỏ túi áo, hỗ trợ PPS 45W chuẩn Samsung & MacBook Air',
    badge: 'Nhỏ gọn nhất',
    rating: 4.8,
    stock: 42,
    specs: {
      wattage: 65,
      ports: '2× USB-C',
      protocols: 'PD 3.0, PPS 45W, Apple 2.4A',
      weight_g: 108,
      size_mm: '82 × 44 × 14.5 mm',
      efficiency: '93.5% GaN',
    },
    power_distribution: [
      {
        scenario: '1 cổng USB-C1',
        ports: [{ port: 'USB-C1', watts: 65, protocol: 'PD 3.0 / PPS' }],
      },
      {
        scenario: '2 cổng (C1 + C2)',
        ports: [
          { port: 'USB-C1', watts: 45, protocol: 'PD 3.0' },
          { port: 'USB-C2', watts: 20, protocol: 'PD 3.0' },
        ],
      },
    ],
    highlights: [
      'Độ dày chỉ 14.5mm lọt gọn ngăn túi nhỏ hoặc ổ cắm sát tường',
      'Tối ưu Samsung Super Fast Charging 2.0 45W PPS',
    ],
  },
  {
    id: 'charger-gan-35w-mini',
    name: 'VOLTGEAR Cube GaN 30W Pocket',
    brand: 'VOLTGEAR',
    category: 'charger',
    price_vnd: 420000,
    original_price_vnd: 520000,
    tagline: 'Củ sạc mini bỏ túi 30W cho iPhone, Pixel và tai nghe',
    badge: 'Giá tốt',
    rating: 4.7,
    stock: 60,
    specs: {
      wattage: 30,
      ports: '1× USB-C',
      protocols: 'PD 3.0, PPS 30W',
      weight_g: 52,
      size_mm: '32 × 32 × 34 mm',
      efficiency: '92% GaN',
    },
    power_distribution: [
      {
        scenario: '1 cổng USB-C',
        ports: [{ port: 'USB-C', watts: 30, protocol: 'PD 3.0 / PPS' }],
      },
    ],
    highlights: [
      'Kích thước nhỏ hơn 55% củ sạc 30W truyền thống',
      'Vỏ chống cháy PC V0 cao cấp phủ nhám chống trầy',
    ],
  },
  {
    id: 'cable-usb4-240w-oled',
    name: 'VOLTGEAR Kevlar USB-C 240W OLED Wattmeter (1.5m)',
    brand: 'VOLTGEAR',
    category: 'cable',
    price_vnd: 490000,
    original_price_vnd: 590000,
    tagline: 'Màn hình OLED hiển thị công suất Watt thực tế + chip E-Marker 240W PD 3.1',
    badge: 'OLED Wattmeter',
    rating: 4.9,
    stock: 55,
    specs: {
      wattage: 240,
      speed_gbps: 40,
      ports: 'USB-C to USB-C',
      protocols: 'PD 3.1 EPR 240W, USB4 40Gbps, 8K@60Hz',
      length_m: 1.5,
      weight_g: 62,
      material: 'Sợi dù Kevlar Aramid + Đầu hợp kim CNC',
    },
    highlights: [
      'Màn hình OLED sắc nét đo trực tiếp Watt, Volt và trạng thái PD',
      'Chip E-Marker thế hệ mới truyền tải 240W + dữ liệu 40Gbps',
      'Chịu uốn gập 35.000 lần với lõi Kevlar chống đứt ngầm',
    ],
  },
  {
    id: 'cable-usbc-60w-soft',
    name: 'VOLTGEAR Flex USB-C to USB-C 60W (2m)',
    brand: 'VOLTGEAR',
    category: 'cable',
    price_vnd: 240000,
    original_price_vnd: 290000,
    tagline: 'Cáp bọc dù siêu mềm dài 2m phục vụ sạc điện thoại & tablet hằng ngày',
    badge: 'Bền bỉ 2m',
    rating: 4.6,
    stock: 90,
    specs: {
      wattage: 60,
      speed_gbps: 0.48,
      ports: 'USB-C to USB-C',
      protocols: 'USB-PD 60W (20V/3A), USB 2.0',
      length_m: 2.0,
      weight_g: 48,
      material: 'Silicone bọc dù chống rối',
    },
    highlights: [
      'Không có chip E-Marker 5A — giới hạn tối đa 60W (lưu ý nếu dùng với sạc 100W–140W)',
      'Độ dài 2m thoải mái sạc từ đầu giường hoặc bàn làm việc',
    ],
  },
  {
    id: 'cable-mfi-lightning-30w',
    name: 'VOLTGEAR ProLink USB-C to Lightning MFi 30W (1.2m)',
    brand: 'VOLTGEAR',
    category: 'cable',
    price_vnd: 390000,
    original_price_vnd: 450000,
    tagline: 'Chứng nhận Apple MFi chuẩn C94 dành riêng cho iPhone 14 series trở về trước',
    badge: 'Chuẩn MFi C94',
    rating: 4.8,
    stock: 38,
    specs: {
      wattage: 30,
      speed_gbps: 0.48,
      ports: 'USB-C to Lightning',
      protocols: 'Apple MFi C94, USB-PD',
      length_m: 1.2,
      weight_g: 34,
      material: 'Vỏ bện Nylon kép + Đầu mạ Rhodium',
    },
    highlights: [
      'Chip chính hãng Apple C94 không báo lỗi phụ kiện qua các bản iOS',
      'Sạc iPhone 14 Pro từ 0 lên 50% trong 28 phút',
    ],
  },
  {
    id: 'pb-laptop-25k-145w',
    name: 'VOLTGEAR TitanBank 20.000mAh 140W Smart OLED',
    brand: 'VOLTGEAR',
    category: 'powerbank',
    price_vnd: 2390000,
    original_price_vnd: 2790000,
    tagline: 'Pin dự phòng 72Wh chuẩn hàng không, xuất 140W PD 3.1 nuôi MacBook Pro & ROG Ally X',
    badge: 'Bay được / 140W',
    rating: 4.9,
    stock: 19,
    specs: {
      wattage: 140,
      capacity_mah: 20000,
      ports: '2× USB-C + 1× USB-A',
      protocols: 'PD 3.1 EPR 140W, PPS 5A',
      weight_g: 445,
      airline_safe: '72Wh (Dưới mức 100Wh mang lên máy bay)',
    },
    power_distribution: [
      {
        scenario: '1 cổng USB-C1',
        ports: [{ port: 'USB-C1', watts: 140, protocol: 'PD 3.1 EPR' }],
      },
      {
        scenario: '2 cổng (C1 + C2)',
        ports: [
          { port: 'USB-C1', watts: 100, protocol: 'PD 3.0' },
          { port: 'USB-C2', watts: 40, protocol: 'PD 3.0' },
        ],
      },
      {
        scenario: '3 cổng đồng thời',
        ports: [
          { port: 'USB-C1', watts: 65, protocol: 'PD 3.0' },
          { port: 'USB-C2', watts: 45, protocol: 'PPS' },
          { port: 'USB-A', watts: 18, protocol: 'QC 3.0' },
        ],
      },
    ],
    highlights: [
      'Màn hình TFT màu hiển thị Watt từng cổng, nhiệt độ cell pin & thời gian còn lại',
      'Nạp lại siêu tốc 100W đầy pin trong 52 phút',
    ],
  },
  {
    id: 'pb-qi2-magsafe-10k',
    name: 'VOLTGEAR MagCore Qi2 10.000mAh 15W + Cáp 35W',
    brand: 'VOLTGEAR',
    category: 'powerbank',
    price_vnd: 1290000,
    original_price_vnd: 1550000,
    tagline: 'Chứng nhận Qi2 15W hít nam châm N52 siêu chặt + chân đế Titanium gập gọn',
    badge: 'Qi2 Certified',
    rating: 4.8,
    stock: 31,
    specs: {
      wattage: 35,
      wireless_watts: 15,
      capacity_mah: 10000,
      ports: 'MagSafe/Qi2 + 1× USB-C (35W)',
      protocols: 'Qi2 15W, MagSafe, USB-PD 35W',
      weight_g: 210,
      material: 'Nhôm CNC tản nhiệt + Mặt kính mờ',
    },
    power_distribution: [
      {
        scenario: 'Sạc không dây Qi2 đơn lẻ',
        ports: [{ port: 'Qi2 Pad', watts: 15, protocol: 'Qi2 MPP' }],
      },
      {
        scenario: 'Cáp USB-C đơn lẻ',
        ports: [{ port: 'USB-C', watts: 35, protocol: 'PD 3.0' }],
      },
      {
        scenario: 'Sạc kép (Qi2 + USB-C)',
        ports: [
          { port: 'Qi2 Pad', watts: 7.5, protocol: 'Qi' },
          { port: 'USB-C', watts: 15, protocol: 'PD' },
        ],
      },
    ],
    highlights: [
      'Nam châm Neodymium N52 lực hít 12N không trượt khi bỏ túi quần',
      'Chân đế StandBy tích hợp dựng ngang/dọc tiện xem video',
    ],
  },
  {
    id: 'hub-tb4-dock-11in1',
    name: 'VOLTGEAR ThunderDock 11-in-1 Thunderbolt 4 (40Gbps)',
    brand: 'VOLTGEAR',
    category: 'hub',
    price_vnd: 3490000,
    original_price_vnd: 3990000,
    tagline: 'Băng thông 40Gbps, xuất kép 2× 4K@60Hz hoặc 1× 8K, sạc ngược Host 98W',
    badge: 'Thunderbolt 4',
    rating: 4.9,
    stock: 14,
    specs: {
      wattage: 98,
      speed_gbps: 40,
      ports: '3× TB4, HDMI 2.1, 2.5GbE LAN, SD UHS-II, 3× USB-A 10Gbps, Audio',
      protocols: 'Thunderbolt 4, USB4, DisplayPort 1.4',
      display_output: 'Dual 4K@60Hz / Single 8K@30Hz',
      weight_g: 380,
      material: 'Nhôm nguyên khối tản nhiệt vây cá',
    },
    highlights: [
      'Mở rộng 11 cổng chuyên nghiệp chỉ qua 1 sợi cáp Thunderbolt 4',
      'Cổng mạng 2.5Gbps Ethernet ổn định cho render NAS và livestream',
    ],
  },
  {
    id: 'hub-usbc-travel-7in1',
    name: 'VOLTGEAR AeroHub 7-in-1 USB-C 10Gbps + 4K60',
    brand: 'VOLTGEAR',
    category: 'hub',
    price_vnd: 1190000,
    original_price_vnd: 1450000,
    tagline: 'Hub di động mỏng nhẹ hỗ trợ Pass-through PD 100W và HDMI 4K@60Hz HDR',
    badge: 'Di động 10Gbps',
    rating: 4.7,
    stock: 36,
    specs: {
      wattage: 100,
      speed_gbps: 10,
      ports: 'HDMI 4K60, PD 100W In, 2× USB-C 10G, 2× USB-A 10G, SD/TF',
      protocols: 'USB 3.2 Gen 2, DP Alt Mode, PD 3.0',
      display_output: '4K@60Hz HDR10',
      weight_g: 95,
      material: 'Hợp kim Titan + Cáp bện liền thân',
    },
    highlights: [
      'Trọng lượng chỉ 95g bỏ gọn túi đựng laptop hoặc cầm tay cùng ROG Ally X / iPad Pro',
      'Tương thích plug-and-play với macOS, Windows, iPadOS và Samsung DeX',
    ],
  },
  {
    id: 'case-qi2-aramid-armor',
    name: 'VOLTGEAR Aramid Armor MagSafe (iPhone 16 Pro Max)',
    brand: 'VOLTGEAR',
    category: 'protection',
    price_vnd: 950000,
    original_price_vnd: 1150000,
    tagline: 'Sợi Aramid 600D chuẩn hàng không mỏng 0.95mm + vòng nam châm MagSafe 25W',
    badge: 'Aramid 600D',
    rating: 4.9,
    stock: 29,
    specs: {
      wattage: 25,
      ports: 'MagSafe / Qi2 Ring',
      protocols: 'MagSafe 25W, Qi2, Camera Control Cutout',
      weight_g: 22,
      material: 'Sợi Aramid 600D + Viền camera CNC',
    },
    highlights: [
      'Siêu mỏng 0.95mm và nhẹ 22g giữ nguyên cảm giác cầm trần',
      'Vòng nam châm N52 tích hợp tăng 40% lực bám với pin dự phòng Qi2',
    ],
  },
  {
    id: 'sleeve-tech-armor-16',
    name: 'VOLTGEAR Hybrid Shield Qi2 Magnetic (Galaxy S25 Ultra)',
    brand: 'VOLTGEAR',
    category: 'protection',
    price_vnd: 790000,
    original_price_vnd: 950000,
    tagline: 'Ốp chống sốc đạt chuẩn MIL-STD-810G bổ sung vòng từ tính Qi2 Ready cho S25 Ultra',
    badge: 'Qi2 Ready',
    rating: 4.8,
    stock: 33,
    specs: {
      wattage: 15,
      ports: 'Qi2 Magnetic Ring',
      protocols: 'Qi2 Ready, MagSafe Accessories',
      weight_g: 36,
      material: 'Polycarbonate trong mờ + Đệm khí TPU',
    },
    highlights: [
      'Biến Galaxy S25 Ultra thành thiết bị hít nam châm tương thích mọi phụ kiện Qi2/MagSafe',
      'Không gây nhiễu bút S-Pen nhờ lớp che chắn từ tính chuyên dụng',
    ],
  },
];

export function evaluateLocalCompatibility(
  device: Device,
  product: Product
): CompatibilityResult {
  const specsWatt = Number(product.specs.wattage ?? 0);
  const portsStr = String(product.specs.ports ?? '');
  const bottlenecks: string[] = [];
  const reasons: string[] = [];
  let status: 'full' | 'partial' | 'incompatible' = 'full';
  let score = 96;
  let maxWatts: number | null = specsWatt || null;

  if (product.id === 'case-qi2-aramid-armor' && device.id !== 'iphone-16-pro-max') {
    return {
      product_id: product.id,
      status: 'incompatible',
      label: 'Không tương thích',
      score: 10,
      max_supported_watts: null,
      bottlenecks: [`Ốp lưng thiết kế riêng kích thước camera của iPhone 16 Pro Max, không vừa ${device.name}.`],
      reasons: ['Sai khuôn máy vật lý.'],
    };
  }

  if (product.id === 'sleeve-tech-armor-16' && device.id !== 'galaxy-s25-ultra') {
    return {
      product_id: product.id,
      status: 'incompatible',
      label: 'Không tương thích',
      score: 10,
      max_supported_watts: null,
      bottlenecks: [`Ốp lưng chỉ dành cho khung viền và khe S-Pen của Samsung Galaxy S25 Ultra.`],
      reasons: ['Sai khuôn máy vật lý.'],
    };
  }

  if (device.port_type === 'Lightning') {
    if (product.category === 'cable' && portsStr.includes('USB-C to USB-C')) {
      return {
        product_id: product.id,
        status: 'incompatible',
        label: 'Không tương thích',
        score: 15,
        max_supported_watts: 0,
        bottlenecks: [`${device.name} dùng cổng Lightning, không cắm được cáp USB-C to USB-C.`],
        reasons: ['Cần cáp USB-C to Lightning chuẩn MFi.'],
      };
    }
    if (product.category === 'hub') {
      return {
        product_id: product.id,
        status: 'incompatible',
        label: 'Không tương thích',
        score: 15,
        max_supported_watts: 0,
        bottlenecks: [`Hub USB-C không hỗ trợ trực tiếp cổng Lightning trên ${device.name}.`],
        reasons: ['Không tương thích chuẩn cổng giao tiếp.'],
      };
    }
  } else {
    if (portsStr.includes('Lightning')) {
      return {
        product_id: product.id,
        status: 'incompatible',
        label: 'Không tương thích',
        score: 12,
        max_supported_watts: 0,
        bottlenecks: [`${device.name} dùng cổng USB-C, không dùng cáp đầu Lightning.`],
        reasons: ['Sai đầu cắm vật lý.'],
      };
    }
  }

  if (product.category === 'charger' || product.category === 'powerbank') {
    if (product.id === 'pb-qi2-magsafe-10k') {
      if (!device.supports_magsafe && !device.supports_qi2) {
        status = 'partial';
        score = 68;
        bottlenecks.push(`${device.name} không hỗ trợ sạc không dây từ tính Qi2/MagSafe (chỉ sạc được qua dây USB-C 35W).`);
      } else if (device.id === 'galaxy-s25-ultra') {
        status = 'partial';
        score = 82;
        bottlenecks.push('Galaxy S25 Ultra cần thêm ốp từ tính Qi2 Ready để hít nam châm chắc chắn.');
      }
      maxWatts = Math.min(device.max_charging_watts, specsWatt);
    } else if (specsWatt < device.max_charging_watts) {
      status = 'partial';
      score = Math.max(55, Math.round((specsWatt / device.max_charging_watts) * 90));
      maxWatts = specsWatt;
      bottlenecks.push(
        `Công suất ${specsWatt}W thấp hơn mức tối đa ${device.max_charging_watts}W của ${device.name} — tốc độ sạc sẽ chậm hơn khi tải nặng.`
      );
    } else {
      maxWatts = device.max_charging_watts;
      reasons.push(`Đáp ứng đủ ${device.max_charging_watts}W tối đa của ${device.name}.`);
    }
  } else if (product.category === 'cable') {
    if (specsWatt < device.max_charging_watts) {
      status = 'partial';
      score = 72;
      maxWatts = specsWatt;
      bottlenecks.push(`Cáp giới hạn ${specsWatt}W, thấp hơn công suất sạc ${device.max_charging_watts}W của ${device.name}.`);
    } else {
      maxWatts = device.max_charging_watts;
      reasons.push(`Truyền tải ổn định tới ${specsWatt}W, không gây nghẽn công suất.`);
    }
  } else if (product.category === 'hub') {
    if (product.id === 'hub-tb4-dock-11in1' && !device.supports_thunderbolt && !device.supports_usb4) {
      status = 'partial';
      score = 65;
      bottlenecks.push(`${device.name} không có Thunderbolt/USB4 nên chỉ chạy chế độ USB-C thường (giới hạn xuất màn hình).`);
    } else {
      reasons.push(`Tương thích băng thông & xuất hình ảnh trên ${device.name}.`);
    }
  } else {
    reasons.push(`Tương thích hoàn hảo với ${device.name}.`);
  }

  return {
    product_id: product.id,
    status,
    label:
      status === 'full'
        ? 'Tương thích 100%'
        : status === 'partial'
          ? 'Có giới hạn'
          : 'Không tương thích',
    score,
    max_supported_watts: maxWatts,
    bottlenecks,
    reasons,
  };
}

export function buildLocalCompatibilityCheck(
  deviceId: string,
  productIds: string[]
): CompatibilityCheckResponse {
  const device = FALLBACK_DEVICES.find((d) => d.id === deviceId) ?? FALLBACK_DEVICES[0];
  const selected = productIds
    .map((id) => FALLBACK_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const items = selected.map((p) => evaluateLocalCompatibility(device, p));
  const combo_bottlenecks: string[] = [];
  const combo_recommendations: string[] = [];

  const chargers = selected.filter((p) => p.category === 'charger' || p.category === 'powerbank');
  const cables = selected.filter((p) => p.category === 'cable');

  for (const ch of chargers) {
    const chW = Number(ch.specs.wattage ?? 0);
    for (const cb of cables) {
      const cbW = Number(cb.specs.wattage ?? 0);
      if (chW > 60 && cbW > 0 && cbW < chW) {
        combo_bottlenecks.push(
          `Nghẽn cổ chai công suất: "${ch.name}" (${chW}W) bị bóp xuống tối đa ${cbW}W do dùng chung với "${cb.name}".`
        );
        combo_recommendations.push('Nâng cấp lên cáp VOLTGEAR Kevlar 240W OLED để mở khóa 100% công suất sạc PD 3.1.');
      }
    }
  }

  if (
    device.id === 'galaxy-s25-ultra' &&
    selected.some((p) => p.id === 'pb-qi2-magsafe-10k') &&
    !selected.some((p) => p.id === 'sleeve-tech-armor-16')
  ) {
    combo_bottlenecks.push(
      'Galaxy S25 Ultra cần thêm ốp Hybrid Shield Qi2 Magnetic để hít chặt pin dự phòng MagCore Qi2.'
    );
  }

  items.forEach((it) => {
    it.bottlenecks.forEach((b) => {
      if (!combo_bottlenecks.includes(b)) combo_bottlenecks.push(b);
    });
  });

  if (combo_bottlenecks.length === 0 && selected.length > 0) {
    combo_recommendations.push(`Combo đạt độ đồng bộ tối ưu cho ${device.name}, không có điểm nghẽn công suất hay cổng cắm.`);
  }

  const avgScore =
    items.length > 0
      ? Math.round(items.reduce((acc, i) => acc + i.score, 0) / items.length)
      : 100;
  const penalty = Math.min(35, combo_bottlenecks.length * 12);
  const synergy_score = Math.max(15, avgScore - penalty);

  return {
    device,
    items,
    synergy_score,
    combo_bottlenecks,
    combo_recommendations,
  };
}

export function buildLocalComboRecommendation(
  deviceId: string,
  useCase: UseCaseType
): RecommendComboResponse {
  const device = FALLBACK_DEVICES.find((d) => d.id === deviceId) ?? FALLBACK_DEVICES[0];
  let ids: string[] = [];
  let title = '';
  let rationale = '';

  if (device.port_type === 'Lightning') {
    ids = ['charger-gan-35w-mini', 'cable-mfi-lightning-30w', 'pb-qi2-magsafe-10k'];
    title = `Combo Chuẩn MFi & MagSafe cho ${device.name}`;
    rationale = `Sử dụng cáp Apple MFi C94 đầu Lightning kết hợp sạc GaN 35W và pin từ tính MagSafe giúp tối ưu tốc độ sạc cho ${device.name}.`;
  } else if (useCase === 'desk-pro') {
    ids = ['charger-gan-140w-pro', 'cable-usb4-240w-oled', 'hub-tb4-dock-11in1'];
    title = `Trạm làm việc Pro 140W + Thunderbolt 4 cho ${device.name}`;
    rationale = `Khai thác trọn vẹn băng thông 40Gbps và công suất sạc PD 3.1 giúp xuất màn hình 4K/8K mượt mà chỉ qua một sợi cáp.`;
  } else if (useCase === 'travel') {
    ids = [
      device.max_charging_watts >= 100 ? 'pb-laptop-25k-145w' : 'pb-qi2-magsafe-10k',
      'charger-gan-65w-slim',
      'cable-usb4-240w-oled',
    ];
    title = `Bộ Du lịch Gọn nhẹ Bay được cho ${device.name}`;
    rationale = `Pin dự phòng chuẩn hàng không dưới 100Wh kết hợp củ sạc GaN siêu mỏng 14.5mm và cáp Kevlar 240W không lo đứt gãy.`;
  } else if (useCase === 'fast-charge') {
    ids = [
      device.max_charging_watts > 65 ? 'charger-gan-140w-pro' : 'charger-gan-65w-slim',
      'cable-usb4-240w-oled',
    ];
    title = `Combo Sạc Nhanh Tối Đa Không Nghẽn cho ${device.name}`;
    rationale = `Đồng bộ công suất củ sạc GaN và cáp E-Marker 240W OLED đảm bảo kích hoạt đúng chuẩn ${device.protocols.join(' / ')}.`;
  } else {
    ids = [
      device.max_charging_watts > 65 ? 'charger-gan-140w-pro' : 'charger-gan-65w-slim',
      'cable-usb4-240w-oled',
      device.max_charging_watts >= 100 ? 'pb-laptop-25k-145w' : 'pb-qi2-magsafe-10k',
      'hub-usbc-travel-7in1',
    ];
    if (device.id === 'iphone-16-pro-max') ids[3] = 'case-qi2-aramid-armor';
    if (device.id === 'galaxy-s25-ultra') ids[3] = 'sleeve-tech-armor-16';
    title = `Hệ sinh thái Toàn diện 4 món cho ${device.name}`;
    rationale = `Bao phủ đầy đủ nhu cầu sạc tại bàn, di chuyển, kết nối ngoại vi và bảo vệ thiết bị với độ tương thích 100%.`;
  }

  const products = ids
    .map((id) => FALLBACK_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .map((p) => ({
      ...p,
      compatibility: evaluateLocalCompatibility(device, p),
    }));

  const total_vnd = products.reduce((s, p) => s + p.price_vnd, 0);
  const bundle_discount_vnd = Math.round(total_vnd * 0.08);

  return {
    device,
    use_case: useCase,
    title,
    rationale,
    products,
    synergy_score: 97,
    total_vnd,
    bundle_discount_vnd,
    final_vnd: total_vnd - bundle_discount_vnd,
  };
}

export function createLocalSession(
  walletType: WalletType,
  items: CartItemInput[]
): OneTapSessionResponse {
  const subtotal_vnd = items.reduce((sum, item) => {
    const p = FALLBACK_PRODUCTS.find((prod) => prod.id === item.product_id);
    return sum + (p ? p.price_vnd * item.quantity : 0);
  }, 0);
  const shipping_vnd = subtotal_vnd >= 1500000 || subtotal_vnd === 0 ? 0 : 30000;
  const total_vnd = subtotal_vnd + shipping_vnd;

  const isApple = walletType === 'apple_pay';
  return {
    session_id: `local-sess-${Math.random().toString(36).slice(2, 10)}`,
    wallet_type: walletType,
    merchant_name: 'VOLTGEAR VN',
    merchant_domain: 'checkout.voltgear.vn',
    nonce: `N-${Date.now().toString(16).toUpperCase()}`,
    currency: 'VND',
    subtotal_vnd,
    shipping_vnd,
    total_vnd,
    wallet_profile: {
      card_network: isApple ? 'Visa Infinite' : 'Mastercard World',
      card_label: isApple ? 'Techcombank Visa Priority' : 'Vietcombank Mastercard',
      fpan_last4: isApple ? '4829' : '9104',
      dpan_preview: isApple ? '4921 •••• •••• 7731' : '5412 •••• •••• 3389',
      shipping_name: 'Nguyễn Minh Quân',
      shipping_address: 'Tầng 12, Tòa nhà Bitexco, Q.1, TP. Hồ Chí Minh',
      email: 'quan.nguyen@voltgear-demo.vn',
      phone: '0908 ••• 456',
    },
    hardware_security: {
      module: isApple
        ? 'Apple Secure Element (SE) + Secure Enclave'
        : 'Google Cloud HCE + Android StrongBox / TEE',
      biometric_label: isApple ? 'Face ID / Touch ID' : 'Android BiometricPrompt',
      token_storage: isApple
        ? 'Hardware SE Chip (Offline-capable)'
        : 'Limited-Use Keys (LUK) trong TEE/Keymaster',
    },
  };
}

export function createLocalAuthorize(
  session: OneTapSessionResponse,
  biometricMethod: BiometricMethod,
  simulateAttack: AttackSimulation
): OneTapAuthorizeResponse {
  const isApple = session.wallet_type === 'apple_pay';
  const blocked = simulateAttack !== 'none';
  const dpanToken = isApple ? '4921880019207731' : '5412770091843389';
  const cryptogram = `TAVV_${session.nonce}_9F26A8E4C1B0`;

  const statusMessage =
    simulateAttack === 'replay_cryptogram'
      ? 'BỊ CHẶN: Phát hiện Replay Attack! Dynamic Cryptogram (TAVV) và Nonce đã được sử dụng trước đó nên Token Service Provider từ chối cấp phép.'
      : simulateAttack === 'stolen_dpan_wrong_domain'
        ? 'BỊ CHẶN: Phát hiện Domain Spoofing! DPAN bị đánh cắp gửi từ domain giả mạo (evil-phish.shop) không khớp chữ ký checkout.voltgear.vn.'
        : 'Thanh toán Một chạm đã được xác thực thành công qua EMVCo Tokenization!';

  return {
    order_id: blocked ? null : `VG-${Math.floor(100000 + Math.random() * 900000)}`,
    status: blocked ? 'rejected_security' : 'approved',
    status_message: statusMessage,
    timestamp: new Date().toISOString(),
    wallet_type: session.wallet_type,
    total_vnd: session.total_vnd,
    tokenization_payload: {
      fpan_masked: `•••• •••• •••• ${session.wallet_profile.fpan_last4}`,
      fpan_exposed_to_merchant: false,
      dpan_token: dpanToken,
      token_requestor_id: isApple ? '40010030273 (Apple TRID)' : '40010075001 (Google TRID)',
      cryptogram_tavv: cryptogram,
      eci: isApple ? '05 (3DS / Biometric Verified)' : '07 (Tokenized Wallet)',
      merchant_domain_bound:
        simulateAttack === 'stolen_dpan_wrong_domain'
          ? 'MISMATCH: evil-phish.shop ≠ checkout.voltgear.vn'
          : 'checkout.voltgear.vn',
      hardware_root: session.hardware_security.module,
      biometric_assertion: `${biometricMethod.toUpperCase()}_SIGNED_${session.nonce}`,
    },
    steps_trace: [
      {
        step: 1,
        title: 'Khởi tạo Payment Sheet & Domain Check',
        actor: 'Trình duyệt / Merchant',
        latency_ms: 42,
        status: 'ok',
        summary: 'Xác thực chứng chỉ merchant checkout.voltgear.vn và hiển thị thẻ mặc định.',
        data_visible: { merchant_domain: 'checkout.voltgear.vn', total_vnd: session.total_vnd },
        data_hidden: ['FPAN (Số thẻ thật)', 'CVV tĩnh'],
      },
      {
        step: 2,
        title: 'Xác thực Sinh trắc học Phần cứng',
        actor: isApple ? 'Secure Enclave' : 'Android TEE / BiometricPrompt',
        latency_ms: 310,
        status: 'ok',
        summary: `Người dùng xác thực ${biometricMethod} cục bộ; dữ liệu khuôn mặt/vân tay không rời thiết bị.`,
        data_visible: { biometric_verified: true, local_only: true },
        data_hidden: ['Mẫu sinh trắc học thô'],
      },
      {
        step: 3,
        title: 'Sinh Token DPAN & Dynamic Cryptogram (TAVV)',
        actor: isApple ? 'Secure Element (SE)' : 'Cloud HCE + LUK',
        latency_ms: 68,
        status: 'ok',
        summary: 'Ký mật mã một lần gắn chặt với DPAN, số tiền VNĐ, Nonce và tên miền Merchant.',
        data_visible: { dpan: dpanToken, cryptogram_preview: `${cryptogram.slice(0, 18)}...` },
        data_hidden: ['FPAN gốc', 'Khóa bí mật TSP'],
      },
      {
        step: 4,
        title: 'Truyền Payment Token tới VOLTGEAR Backend',
        actor: 'Merchant Server',
        latency_ms: 55,
        status: 'ok',
        summary: 'VOLTGEAR chỉ nhận DPAN + TAVV, hoàn toàn không thấy số thẻ thật (giảm phạm vi PCI-DSS).',
        data_visible: { fpan_exposed: false, payload_format: 'EMVCo Token' },
        data_hidden: ['FPAN', 'Mã PIN thẻ'],
      },
      {
        step: 5,
        title: 'Kiểm tra Chống Replay & Domain Binding tại TSP',
        actor: 'Visa VTS / Mastercard MDES',
        latency_ms: 94,
        status: blocked ? 'blocked' : 'ok',
        summary: blocked
          ? statusMessage
          : 'Xác nhận Nonce chưa từng dùng, TAVV khớp domain checkout.voltgear.vn và Detokenize về FPAN.',
        data_visible: {
          nonce_fresh: simulateAttack !== 'replay_cryptogram',
          domain_match: simulateAttack !== 'stolen_dpan_wrong_domain',
        },
        data_hidden: ['Khóa giải mã nội bộ ngân hàng'],
      },
      {
        step: 6,
        title: 'Cấp phép Ngân hàng Phát hành (Issuer Auth)',
        actor: 'Issuer Bank',
        latency_ms: blocked ? 0 : 120,
        status: blocked ? 'blocked' : 'ok',
        summary: blocked
          ? 'Giao dịch bị hủy trước khi chạm tài khoản chủ thẻ.'
          : 'Ngân hàng cấp phép giao dịch tức thì và trả mã đơn hàng về ví.',
        data_visible: { approved: !blocked },
        data_hidden: ['Số dư tài khoản'],
      },
    ],
    ux_metrics: {
      typed_fields: 0,
      traditional_fields: 14,
      elapsed_seconds: 2.4,
      traditional_seconds: 68.0,
      steps_count: 1,
      traditional_steps: 6,
    },
  };
}

export const FALLBACK_SECURITY_COMPARISON: SecurityComparisonResponse = {
  title: 'So sánh Kiến trúc Bảo mật Phần cứng & Trải nghiệm One-Tap',
  wallets: {
    apple_pay: {
      name: 'Apple Pay',
      hardware_module: 'Dedicated Secure Element (SE) + Secure Enclave',
      key_storage: 'DPAN và khóa mật mã lưu trực tiếp trong chip phần cứng Secure Element tách biệt khỏi hệ điều hành iOS.',
      biometric_auth: 'Face ID / Touch ID (LocalAuthentication) + Double-Click nút nguồn phần cứng xác nhận ý định.',
      cryptogram_mechanism: 'Dynamic Cryptogram (TAVV) sinh ngay trong Secure Element cho mỗi giao dịch.',
      offline_nfc: 'Hỗ trợ thanh toán NFC ngay cả khi mất mạng nhờ chip SE tự sinh cryptogram cục bộ.',
      browser_os_scope: 'Safari (iOS, iPadOS, macOS) và Chrome/Edge trên iOS 16+ (ApplePaySession).',
      pci_dss_scope: 'Giảm phạm vi xuống SAQ A / SAQ A-EP do Merchant chỉ xử lý PKPaymentToken mã hóa.',
    },
    google_pay: {
      name: 'Google Pay',
      hardware_module: 'Cloud HCE (Host Card Emulation) + Android TEE / StrongBox Keymaster',
      key_storage: 'Limited-Use Keys (LUK) cấp phát từ đám mây và bảo vệ bởi Android Keystore / StrongBox phần cứng.',
      biometric_auth: 'Android BiometricPrompt (Class 3) trên app / FIDO2 WebAuthn trên trình duyệt Chrome.',
      cryptogram_mechanism: 'LUK kết hợp CRYPTOGRAM_3DS (với DPAN token) ràng buộc Merchant & số tiền.',
      offline_nfc: 'Dùng bộ đệm Limited-Use Keys (LUK) dự phòng cho phép chạm offline giới hạn lượt trước khi đồng bộ lại.',
      browser_os_scope: 'Đa nền tảng (Chrome, Edge, Safari, Android, Windows, macOS) thông qua W3C Payment Request & Google Pay API.',
      pci_dss_scope: 'Giảm phạm vi xuống SAQ A khi dùng chế độ CRYPTOGRAM_3DS qua PSP chuẩn EMVCo.',
    },
  },
  comparison_matrix: [
    {
      category: 'Phần cứng & Lưu khóa',
      criterion: 'Nơi lưu trữ DPAN & Khóa ký',
      apple_pay: 'Chip Secure Element (SE) phần cứng độc lập',
      google_pay: 'Cloud HCE + Limited-Use Keys (LUK) trong TEE/StrongBox',
    },
    {
      category: 'Sinh trắc học',
      criterion: 'Xác thực ý định người dùng',
      apple_pay: 'Face ID / Touch ID + nhấn đúp phím cứng vật lý',
      google_pay: 'Android BiometricPrompt / FIDO2 WebAuthn',
    },
    {
      category: 'Mật mã & Token',
      criterion: 'Cơ chế chống Replay Attack',
      apple_pay: 'TAVV Cryptogram động + ATC Counter + Single-Use Nonce',
      google_pay: 'Cryptogram từ LUK giới hạn lượt + Single-Use Nonce',
    },
    {
      category: 'Mật mã & Token',
      criterion: 'Ràng buộc tên miền (Domain Binding)',
      apple_pay: 'Apple Pay Merchant Identity Certificate + Domain Verification',
      google_pay: 'Origin / Merchant ID binding trong PaymentDataRequest',
    },
    {
      category: 'Triển khai Web',
      criterion: 'Độ phủ thiết bị & trình duyệt',
      apple_pay: 'Hệ sinh thái Apple (iPhone, iPad, Mac)',
      google_pay: 'Đa trình duyệt & đa hệ điều hành (Android, Desktop Web)',
    },
    {
      category: 'Tuân thủ',
      criterion: 'Tác động PCI-DSS cho VOLTGEAR',
      apple_pay: 'Không lưu FPAN — giảm từ SAQ D xuống SAQ A / A-EP',
      google_pay: 'Không lưu FPAN (khi dùng CRYPTOGRAM_3DS) — SAQ A / A-EP',
    },
  ],
  ux_benchmark: {
    one_tap: {
      label: 'One-Tap (Apple Pay / Google Pay)',
      typed_fields: 0,
      steps: 1,
      avg_seconds: 2.4,
      mobile_conversion_lift_pct: 42,
    },
    traditional_form: {
      label: 'Form thanh toán truyền thống (14 trường)',
      typed_fields: 14,
      steps: 6,
      avg_seconds: 68.0,
      cart_abandonment_pct: 70,
    },
  },
  emvco_layers: [
    {
      attack: 'replay_cryptogram',
      title: 'Chống Replay Attack',
      mechanism: 'Dynamic TAVV Cryptogram + Single-Use Nonce + ATC',
      description: 'Mỗi mã Cryptogram chỉ có hiệu lực cho đúng 1 phiên và 1 bộ đếm giao dịch; gửi lại lần 2 bị TSP chặn ngay.',
    },
    {
      attack: 'stolen_dpan_wrong_domain',
      title: 'Chống Phishing / Sai Domain',
      mechanism: 'Cryptographic Domain Binding',
      description: 'DPAN và TAVV được ký ràng buộc với tên miền checkout.voltgear.vn; không thể dùng lại trên website giả mạo.',
    },
    {
      attack: 'merchant_breach',
      title: 'Giảm thiểu rủi ro Lộ DB Merchant',
      mechanism: 'Tách biệt FPAN & DPAN (fpan_exposed_to_merchant = false)',
      description: 'Kể cả khi cơ sở dữ liệu cửa hàng bị rò rỉ, kẻ tấn công không thu được số thẻ thật (FPAN) hay mã CVV.',
    },
  ],
};
