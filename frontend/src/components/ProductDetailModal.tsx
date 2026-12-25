import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Scale,
  ShoppingBag,
  Sparkles,
  Star,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { Device, Product, WalletType } from '../types/api';
import { categoryLabel, compatibilityClasses, formatVND } from '../utils/format';
import { HardwareSvg } from './HardwareSvg';
import {
  AnimatedNumber,
  AppleLogoSvg,
  GoogleLogoSvg,
  ScoreGaugeRing,
  SlidingPillNav,
  useDialogA11y,
} from './MotionPrimitives';

interface ProductDetailModalProps {
  product: Product;
  selectedDevice: Device | undefined;
  inCompare: boolean;
  onToggleCompare: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onExpressCheckout: (product: Product, wallet: WalletType) => void;
  onClose: () => void;
}

const SPEC_LABELS: Record<string, string> = {
  wattage: 'Công suất tối đa',
  single_port_max_watts: 'Công suất 1 cổng tối đa',
  wireless_watts: 'Sạc không dây',
  speed_gbps: 'Tốc độ truyền dữ liệu',
  ports: 'Cấu hình cổng',
  usb_c_ports: 'Số cổng USB-C',
  usb_a_ports: 'Số cổng USB-A',
  protocols: 'Chuẩn sạc / Giao thức',
  supports_pd: 'Hỗ trợ USB-PD',
  supports_pps: 'Hỗ trợ PPS',
  supports_magsafe: 'Hỗ trợ MagSafe',
  supports_qi2: 'Hỗ trợ Qi2',
  has_emarker: 'Chip E-Marker',
  connector: 'Đầu kết nối',
  connector_to: 'Đầu ra thiết bị',
  weight_g: 'Trọng lượng',
  size_mm: 'Kích thước',
  length_m: 'Chiều dài cáp',
  capacity_mah: 'Dung lượng pin',
  display_output: 'Xuất hình ảnh',
  efficiency: 'Hiệu suất chuyển đổi',
  material: 'Vật liệu hoàn thiện',
  airline_safe: 'Tiêu chuẩn hàng không',
};

function formatSpecValue(key: string, val: string | number | boolean | string[]): string {
  if (typeof val === 'boolean') return val ? 'Có' : 'Không';
  const base = Array.isArray(val) ? val.join(', ') : String(val);
  if (key === 'wattage' || key === 'wireless_watts' || key === 'single_port_max_watts') {
    return `${base}W`;
  }
  if (key === 'speed_gbps') return `${base} Gbps`;
  if (key === 'weight_g') return `${base} g`;
  if (key === 'length_m') return `${base} m`;
  if (key === 'capacity_mah') return `${base} mAh`;
  return base;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  selectedDevice,
  inCompare,
  onToggleCompare,
  onAddToCart,
  onExpressCheckout,
  onClose,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const dialogRef = useDialogA11y(true, onClose);
  const compat = product.compatibility;
  const compatStyle = compatibilityClasses(compat?.status);
  const scenarios = product.power_distribution ?? [];
  const activeScenario = scenarios[scenarioIdx] ?? scenarios[0];

  const totalScenarioWatts = activeScenario
    ? activeScenario.ports.reduce((s, p) => s + p.watts, 0)
    : 0;

  return (
    <div
      className="vg-backdrop-in fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        tabIndex={-1}
        className="vg-modal-in relative w-full max-w-4xl rounded-3xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/15 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-[#111726]/70">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
              {categoryLabel(product.category)}
            </span>
            {product.badge && (
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono-tech font-semibold bg-zinc-200/70 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                {product.badge}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-semibold tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết sản phẩm"
            className="p-2 rounded-xl hover:bg-zinc-200/70 dark:hover:bg-white/10 text-zinc-500 dark:text-zinc-400 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Bento Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Bento Grid Row 1: Visual + Core Info */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 rounded-2xl bg-zinc-50 dark:bg-[#090d16] border border-zinc-200/80 dark:border-white/10 p-5 flex flex-col items-center justify-center tech-grid-bg">
              <HardwareSvg
                category={product.category}
                productId={product.id}
                className="w-full h-44"
              />
              <div className="mt-3 w-full flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-mono-tech pt-3 border-t border-zinc-200/70 dark:border-white/10">
                <span>SKU: {product.id.toUpperCase()}</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Còn {product.stock} sp
                </span>
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono-tech font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-400">
                  {product.brand} Precision Hardware
                </p>
                <h2
                  id="product-detail-title"
                  className="font-display text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mt-1"
                >
                  {product.name}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
                  {product.tagline}
                </p>

                <div className="flex items-baseline gap-3 mt-4">
                  <span className="text-2xl sm:text-3xl font-bold font-mono-tech text-zinc-900 dark:text-white">
                    {formatVND(product.price_vnd)}
                  </span>
                  {product.original_price_vnd && product.original_price_vnd > product.price_vnd && (
                    <span className="text-sm font-mono-tech line-through text-zinc-400">
                      {formatVND(product.original_price_vnd)}
                    </span>
                  )}
                </div>
              </div>

              {/* Compatibility Breakdown Bento Card with ScoreGaugeRing */}
              {compat && selectedDevice && (
                <div className={`rounded-2xl p-4 border flex items-start gap-3.5 ${compatStyle.badge}`}>
                  <ScoreGaugeRing score={compat.score} size={58} strokeWidth={5} tone="auto" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-sm">
                      {compat.status === 'full' && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      {compat.status === 'partial' && <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      {compat.status === 'incompatible' && <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      <span>
                        {compat.label} với {selectedDevice.name}
                      </span>
                    </div>
                    {compat.max_supported_watts !== null && (
                      <p className="text-xs font-mono-tech font-semibold">
                        Công suất tối ưu thực tế: {compat.max_supported_watts}W
                      </p>
                    )}
                    {compat.bottlenecks.map((b, i) => (
                      <p key={i} className="text-xs leading-relaxed">
                        • {b}
                      </p>
                    ))}
                    {compat.reasons.map((r, i) => (
                      <p key={i} className="text-xs leading-relaxed opacity-90 flex items-start gap-1">
                        <CheckCircle2 className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{r}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bento Row 2: Interactive Multi-Port Power Distribution Visualizer */}
          {scenarios.length > 0 && activeScenario && (
            <div className="rounded-2xl p-5 bg-zinc-50 dark:bg-[#111726]/70 border border-zinc-200 dark:border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-500" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-zinc-900 dark:text-white">
                    Sơ đồ Chia tải Công suất Đa cổng (Power Distribution)
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/12 border border-cyan-500/25 text-xs font-mono-tech font-bold text-cyan-800 dark:text-cyan-300">
                  Tổng xuất:{' '}
                  <AnimatedNumber value={totalScenarioWatts} formatter={(v) => `${Math.round(v)}W`} />
                </span>
              </div>

              {/* Scenario Selector Sliding Pill Nav */}
              <div className="overflow-x-auto no-scrollbar">
                <SlidingPillNav
                  ariaLabel="Chọn kịch bản chia tải công suất"
                  variant="cyan"
                  size="sm"
                  value={String(scenarioIdx)}
                  onChange={(id) => setScenarioIdx(Number(id))}
                  options={scenarios.map((sc, idx) => ({
                    id: String(idx),
                    label: sc.scenario,
                  }))}
                />
              </div>

              {/* Animated Port Bars (GPU scaleX) */}
              <div className="space-y-3">
                {activeScenario.ports.map((p) => {
                  const maxBase = Math.max(Number(product.specs.wattage ?? 140), 30);
                  const pct = Math.min(100, Math.max(8, Math.round((p.watts / maxBase) * 100)));
                  return (
                    <div key={p.port} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-tech font-semibold text-zinc-800 dark:text-zinc-200">
                          {p.port}
                          {p.protocol && (
                            <span className="ml-2 text-[11px] font-normal text-zinc-500 dark:text-zinc-400">
                              ({p.protocol})
                            </span>
                          )}
                        </span>
                        <span className="font-mono-tech font-bold text-cyan-700 dark:text-cyan-300">
                          <AnimatedNumber value={p.watts} formatter={(v) => `${Math.round(v)}W`} />
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-transform duration-500 ease-out origin-left"
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bento Row 3: Specs Grid + Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7 rounded-2xl p-4 bg-zinc-50 dark:bg-[#111726]/60 border border-zinc-200 dark:border-white/10">
              <h3 className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                Bảng Thông số Kỹ thuật
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div
                    key={key}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#090d16] border border-zinc-200/80 dark:border-white/10"
                  >
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {SPEC_LABELS[key] ?? key}
                    </p>
                    <p className="text-xs font-mono-tech font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5 break-words">
                      {formatSpecValue(key, val)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 rounded-2xl p-4 bg-zinc-50 dark:bg-[#111726]/60 border border-zinc-200 dark:border-white/10">
              <h3 className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                Điểm nổi bật kỹ thuật
              </h3>
              <ul className="space-y-2.5">
                {product.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed flex items-start gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 shrink-0" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer: Actions + Express 1-Tap Checkout */}
        <div className="px-5 sm:px-6 py-4 border-t border-zinc-200 dark:border-white/10 bg-zinc-50/90 dark:bg-[#111726]/90 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={inCompare}
              onClick={() => onToggleCompare(product.id)}
              className={`flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 cursor-pointer ${
                inCompare
                  ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/45'
                  : 'bg-white dark:bg-[#090d16] text-zinc-700 dark:text-zinc-200 border-zinc-300 dark:border-white/15 hover:border-cyan-500/40'
              }`}
            >
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>{inCompare ? 'Đã thêm so sánh' : '+ So sánh'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white hover:bg-zinc-300/80 dark:hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Thêm vào giỏ</span>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onExpressCheckout(product, 'apple_pay')}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg"
            >
              <AppleLogoSvg className="w-3.5 h-3.5" />
              <span>Pay</span>
              <span className="text-[10px] font-normal opacity-75">1-Tap</span>
            </button>
            <button
              type="button"
              onClick={() => onExpressCheckout(product, 'google_pay')}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-xs font-bold hover:border-cyan-400 active:scale-95 transition-all cursor-pointer shadow-lg"
            >
              <GoogleLogoSvg className="w-3.5 h-3.5" />
              <span>Pay</span>
              <span className="text-[10px] font-normal opacity-75">1-Tap</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
