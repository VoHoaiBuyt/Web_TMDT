import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Cpu,
  Plus,
  Scale,
  Search,
  ShieldCheck,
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
  ScoreGaugeRing,
  SlidingPillNav,
  SpotlightCard,
} from './MotionPrimitives';

interface CatalogViewProps {
  products: Product[];
  loading: boolean;
  selectedDevice: Device | undefined;
  category: string;
  onCategoryChange: (cat: string) => void;
  search: string;
  onSearchChange: (val: string) => void;
  sortBy: string;
  onSortChange: (val: string) => void;
  onlyFullCompat: boolean;
  onToggleOnlyFullCompat: () => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onExpressCheckout: (product: Product, wallet: WalletType) => void;
  onGoToAdvisor: () => void;
}

const CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'charger', label: 'Sạc GaN' },
  { id: 'cable', label: 'Cáp sạc & Data' },
  { id: 'powerbank', label: 'Pin dự phòng' },
  { id: 'hub', label: 'Hub & Dock' },
  { id: 'protection', label: 'Bảo vệ & MagSafe' },
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  loading,
  selectedDevice,
  category,
  onCategoryChange,
  search,
  onSearchChange,
  sortBy,
  onSortChange,
  onlyFullCompat,
  onToggleOnlyFullCompat,
  compareIds,
  onToggleCompare,
  onOpenProduct,
  onAddToCart,
  onExpressCheckout,
  onGoToAdvisor,
}) => {
  const displayedProducts = useMemo(() => {
    let list = [...products];
    if (onlyFullCompat) {
      list = list.filter((p) => p.compatibility?.status === 'full');
    }
    list.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price_vnd - b.price_vnd;
      if (sortBy === 'price_desc') return b.price_vnd - a.price_vnd;
      if (sortBy === 'watt_desc') {
        return Number(b.specs.wattage ?? 0) - Number(a.specs.wattage ?? 0);
      }
      if (sortBy === 'compat_desc') {
        return (b.compatibility?.score ?? 0) - (a.compatibility?.score ?? 0);
      }
      return b.rating - a.rating;
    });
    return list;
  }, [products, onlyFullCompat, sortBy]);

  const fullCount = products.filter((p) => p.compatibility?.status === 'full').length;
  const partialCount = products.filter((p) => p.compatibility?.status === 'partial').length;
  const compatRatio = products.length > 0 ? Math.round((fullCount / products.length) * 100) : 0;

  return (
    <div className="space-y-7">
      {/* Precision Asymmetric Bento Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200/90 dark:border-white/12 bg-white dark:bg-[#0d111a] p-6 sm:p-8 tech-grid-bg shadow-sm">
        {/* Restrained ambient cyan light cone */}
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-28 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -left-20 bottom-0 w-64 h-64 rounded-full bg-sky-500/10 blur-3xl pointer-events-none"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 7 cols: Headline + Telemetry Proof Chips */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-500/30 text-cyan-800 dark:text-cyan-300 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Hệ sinh thái Phụ kiện GaN III & Thanh toán Một chạm EMVCo</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.12]">
              Công suất Chuẩn xác.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-sky-500 dark:from-cyan-300 dark:to-sky-400">
                Tương thích Tuyệt đối.
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              Phân tích độ tương thích phần cứng theo thời gian thực cho thiết bị của bạn, đối chiếu
              thông số kỹ thuật chi tiết và thanh toán chỉ 1 chạm với{' '}
              <strong className="font-semibold text-zinc-900 dark:text-white">
                Security X-Ray Inspector
              </strong>
              .
            </p>

            {/* Telemetry Proof Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono-tech font-semibold bg-zinc-100/90 dark:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                0 trường nhập tay
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono-tech font-semibold bg-zinc-100/90 dark:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-white/10">
                <Zap className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                GaN III · PD 3.1 140W
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono-tech font-semibold bg-zinc-100/90 dark:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
                EMVCo DPAN + TAVV
              </span>
            </div>
          </div>

          {/* Right 5 cols: Active Device Telemetry HUD Card */}
          {selectedDevice && (
            <div className="lg:col-span-5">
              <SpotlightCard className="rounded-2xl p-5 glass-panel space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 vg-led-blink" aria-hidden="true" />
                    Thiết bị đang chọn
                  </span>
                  <button
                    type="button"
                    onClick={onGoToAdvisor}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>Gợi ý Combo</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white leading-snug truncate">
                      {selectedDevice.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1 font-mono-tech">
                        <Cpu className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                        {selectedDevice.port_type}
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-600">·</span>
                      <span className="font-mono-tech font-bold text-cyan-700 dark:text-cyan-300">
                        Tối đa <AnimatedNumber value={selectedDevice.max_charging_watts} formatter={(v) => `${Math.round(v)}W`} />
                      </span>
                    </div>
                  </div>
                  <ScoreGaugeRing score={compatRatio} size={68} strokeWidth={5.5} label="Hợp" tone="auto" />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {selectedDevice.protocols.slice(0, 4).map((proto) => (
                    <span
                      key={proto}
                      className="px-2 py-0.5 rounded-md text-[10px] font-mono-tech font-medium bg-zinc-100 dark:bg-white/[0.07] text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-white/10"
                    >
                      {proto}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{fullCount} tương thích 100%</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{partialCount} có giới hạn</span>
                  </span>
                </div>
              </SpotlightCard>
            </div>
          )}
        </div>
      </section>

      {/* Filter, Search & Sort Controls */}
      <section className="space-y-3.5">
        <div className="overflow-x-auto no-scrollbar pb-1">
          <SlidingPillNav
            ariaLabel="Lọc theo danh mục sản phẩm"
            variant="cyan"
            value={category}
            onChange={onCategoryChange}
            options={CATEGORIES}
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Tìm kiếm phụ kiện"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm GaN 140W, cáp OLED, Qi2, Thunderbolt 4..."
                className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/12 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-cyan-500 transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <span className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-lg bg-zinc-200/60 dark:bg-white/[0.05] text-[11px] font-mono-tech font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
              {displayedProducts.length} phụ kiện
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleOnlyFullCompat}
              aria-pressed={onlyFullCompat}
              className={`min-h-[42px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 active:scale-95 cursor-pointer ${
                onlyFullCompat
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/40 dark:border-emerald-400/45 shadow-sm shadow-emerald-500/10'
                  : 'bg-white dark:bg-[#0d111a] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/12 hover:border-cyan-500/40'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chỉ hiện tương thích 100%</span>
            </button>

            <div className="min-h-[42px] flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/12 hover:border-cyan-500/40 transition-colors">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
              <select
                aria-label="Sắp xếp sản phẩm"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="rating" className="bg-white dark:bg-zinc-900">
                  Đánh giá cao nhất
                </option>
                <option value="compat_desc" className="bg-white dark:bg-zinc-900">
                  Tương thích cao nhất
                </option>
                <option value="watt_desc" className="bg-white dark:bg-zinc-900">
                  Công suất (W) cao nhất
                </option>
                <option value="price_asc" className="bg-white dark:bg-zinc-900">
                  Giá tăng dần
                </option>
                <option value="price_desc" className="bg-white dark:bg-zinc-900">
                  Giá giảm dần
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 overflow-hidden"
            >
              <div className="h-52 shimmer-skeleton" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 rounded-md shimmer-skeleton" />
                <div className="h-5 w-3/4 rounded-md shimmer-skeleton" />
                <div className="h-3.5 w-full rounded-md shimmer-skeleton" />
                <div className="flex gap-2 pt-1">
                  <div className="h-5 w-14 rounded-md shimmer-skeleton" />
                  <div className="h-5 w-16 rounded-md shimmer-skeleton" />
                </div>
                <div className="h-10 w-full rounded-xl shimmer-skeleton mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="rounded-3xl p-12 text-center bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 space-y-3">
          <Search className="w-10 h-10 text-zinc-400 mx-auto" aria-hidden="true" />
          <p className="text-sm font-bold text-zinc-900 dark:text-white">
            Không tìm thấy phụ kiện phù hợp với bộ lọc hiện tại.
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Thử tắt bộ lọc &quot;Chỉ hiện tương thích 100%&quot; hoặc đổi từ khóa tìm kiếm.
          </p>
          <div className="pt-1 flex justify-center gap-2">
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white text-xs font-semibold cursor-pointer"
              >
                Xóa tìm kiếm
              </button>
            )}
            {onlyFullCompat && (
              <button
                type="button"
                onClick={onToggleOnlyFullCompat}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold cursor-pointer"
              >
                Hiện tất cả phụ kiện
              </button>
            )}
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedProducts.map((product, idx) => {
            const compat = product.compatibility;
            const compatStyle = compatibilityClasses(compat?.status);
            const inCompare = compareIds.includes(product.id);
            const watt = product.specs.wattage;
            const speed = product.specs.speed_gbps;
            const ports = product.specs.ports;
            const discountPct =
              product.original_price_vnd && product.original_price_vnd > product.price_vnd
                ? Math.round(
                    ((product.original_price_vnd - product.price_vnd) /
                      product.original_price_vnd) *
                      100
                  )
                : null;

            return (
              <SpotlightCard
                key={product.id}
                as="article"
                style={{ '--stagger': Math.min(idx, 7) } as React.CSSProperties}
                className="vg-fade-up group rounded-3xl bg-white dark:bg-[#0d111a] border border-zinc-200/90 dark:border-white/10 hover:border-cyan-500/50 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-0.5 flex flex-col"
              >
                {/* Accessible Clickable Blueprint Artwork Stage */}
                <button
                  type="button"
                  onClick={() => onOpenProduct(product)}
                  aria-label={`Xem chi tiết ${product.name}`}
                  className="w-full text-left relative p-4 bg-zinc-50/90 dark:bg-[#111726]/80 border-b border-zinc-200/80 dark:border-white/10 cursor-pointer tech-grid-bg block"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-200/80 dark:bg-white/10 text-zinc-700 dark:text-zinc-200">
                      {categoryLabel(product.category)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {discountPct && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-tech font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                          -{discountPct}%
                        </span>
                      )}
                      {product.badge && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono-tech font-semibold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                          {product.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  <HardwareSvg
                    category={product.category}
                    productId={product.id}
                    className="w-full h-36 transition-transform duration-300 ease-out group-hover:scale-[1.045]"
                  />

                  {/* Live Compatibility Pill */}
                  {compat && (
                    <div
                      className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border backdrop-blur-sm ${compatStyle.badge}`}
                    >
                      {compat.status === 'full' && (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      {compat.status === 'partial' && (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      {compat.status === 'incompatible' && (
                        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{compat.label}</span>
                      <span className="font-mono-tech opacity-85">· {compat.score}%</span>
                    </div>
                  )}
                </button>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-mono-tech uppercase tracking-wide">{product.brand}</span>
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-zinc-900 dark:text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                      {product.tagline}
                    </p>

                    {/* Spec Telemetry Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {watt !== undefined && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech font-semibold bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border border-cyan-500/25">
                          {String(watt)}W
                        </span>
                      )}
                      {speed !== undefined && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech bg-zinc-100 dark:bg-white/[0.07] text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-white/10">
                          {String(speed)} Gbps
                        </span>
                      )}
                      {ports !== undefined && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech bg-zinc-100 dark:bg-white/[0.07] text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-white/10 truncate max-w-[185px]">
                          {String(ports)}
                        </span>
                      )}
                    </div>

                    {/* Bottleneck Hint if any */}
                    {compat && compat.bottlenecks.length > 0 && (
                      <div className="flex items-start gap-1.5 text-[11px] text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-2.5 py-1.5 leading-snug">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{compat.bottlenecks[0]}</span>
                      </div>
                    )}
                  </div>

                  {/* Price & Action Row */}
                  <div className="pt-3 border-t border-zinc-200/80 dark:border-white/10 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-lg font-bold font-mono-tech text-zinc-900 dark:text-white">
                          {formatVND(product.price_vnd)}
                        </span>
                        {product.original_price_vnd &&
                          product.original_price_vnd > product.price_vnd && (
                            <span className="text-xs font-mono-tech line-through text-zinc-400">
                              {formatVND(product.original_price_vnd)}
                            </span>
                          )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Chi tiết</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-12 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleCompare(product.id)}
                        aria-pressed={inCompare}
                        aria-label={inCompare ? `Bỏ so sánh ${product.name}` : `Thêm ${product.name} vào so sánh`}
                        title={inCompare ? 'Đã thêm vào so sánh' : 'Thêm vào thanh so sánh'}
                        className={`col-span-3 min-h-[38px] flex items-center justify-center rounded-xl text-xs font-semibold border transition-all duration-150 active:scale-95 cursor-pointer ${
                          inCompare
                            ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/45'
                            : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-cyan-500/40'
                        }`}
                      >
                        <Scale className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="col-span-5 min-h-[38px] flex items-center justify-center gap-1 rounded-xl text-xs font-semibold bg-zinc-900 dark:bg-white/10 text-white hover:bg-zinc-800 dark:hover:bg-white/15 border border-transparent dark:border-white/10 transition-all duration-150 active:scale-95 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Giỏ</span>
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onExpressCheckout(product, 'apple_pay')}
                        title="Mua ngay 1 chạm với Apple Pay"
                        className="col-span-4 min-h-[38px] flex items-center justify-center gap-1 rounded-xl text-xs font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90 transition-all duration-150 active:scale-95 cursor-pointer"
                      >
                        <AppleLogoSvg className="w-3.5 h-3.5" />
                        <span>Pay</span>
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </section>
      )}
    </div>
  );
};
