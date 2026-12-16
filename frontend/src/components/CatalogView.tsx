import React, { useMemo } from 'react';
import {
  AlertTriangle,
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
  XCircle,
  Zap,
} from 'lucide-react';
import type { Device, Product, WalletType } from '../types/api';
import { categoryLabel, compatibilityClasses, formatVND } from '../utils/format';
import { HardwareSvg } from './HardwareSvg';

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

  return (
    <div className="space-y-6">
      {/* Dark-Tech Precision Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 sm:p-8 tech-grid-bg">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs font-medium">
              <Zap className="w-3.5 h-3.5" />
              <span>Hệ sinh thái Phụ kiện GaN III & Thanh toán Một chạm EMVCo</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-tight">
              Công suất Chuẩn xác.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-sky-400">
                Tương thích Tuyệt đối.
              </span>
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Kiểm tra độ tương thích phần cứng theo thời gian thực cho thiết bị của bạn, so sánh
              thông số kỹ thuật chi tiết và thanh toán chỉ 1 chạm qua Apple Pay / Google Pay với{' '}
              <span className="font-semibold text-zinc-900 dark:text-white">
                Security X-Ray Inspector
              </span>
              .
            </p>
          </div>

          {/* Active Device Telemetry Card */}
          {selectedDevice && (
            <div className="lg:w-[370px] rounded-2xl p-4 glass-panel shadow-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono-tech uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Thiết bị đang chọn
                </span>
                <button
                  type="button"
                  onClick={onGoToAdvisor}
                  className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  Gợi ý Combo
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                    {selectedDevice.name}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Cổng: <span className="font-mono-tech">{selectedDevice.port_type}</span> · Tối đa{' '}
                    <span className="font-mono-tech text-cyan-600 dark:text-cyan-300 font-bold">
                      {selectedDevice.max_charging_watts}W
                    </span>
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
                  <Cpu className="w-5 h-5 text-cyan-500" />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedDevice.protocols.slice(0, 3).map((proto) => (
                  <span
                    key={proto}
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono-tech bg-zinc-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-300"
                  >
                    {proto}
                  </span>
                ))}
              </div>
              <div className="pt-2 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between text-[11px]">
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  ✓ {fullCount} tương thích 100%
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  ! {partialCount} có giới hạn
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filter, Search & Sort Controls */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-500 text-zinc-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-white dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-cyan-500/40'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm GaN 140W, cáp OLED, Qi2, Thunderbolt 4..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-xs sm:text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleOnlyFullCompat}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                onlyFullCompat
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                  : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-white/10'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Chỉ hiện tương thích 100%</span>
            </button>

            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <select
                aria-label="Sắp xếp sản phẩm"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="bg-transparent text-xs font-medium text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer"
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
              className="h-96 rounded-3xl bg-zinc-200/60 dark:bg-zinc-900/60 animate-pulse border border-zinc-200 dark:border-white/10"
            />
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="rounded-3xl p-12 text-center bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            Không tìm thấy phụ kiện phù hợp với bộ lọc hiện tại.
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Thử tắt bộ lọc "Chỉ hiện tương thích 100%" hoặc đổi từ khóa tìm kiếm.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedProducts.map((product) => {
            const compat = product.compatibility;
            const compatStyle = compatibilityClasses(compat?.status);
            const inCompare = compareIds.includes(product.id);
            const watt = product.specs.wattage;
            const speed = product.specs.speed_gbps;
            const ports = product.specs.ports;

            return (
              <article
                key={product.id}
                className="group rounded-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 hover:border-cyan-500/45 transition-all duration-200 shadow-sm hover:shadow-xl hover:shadow-cyan-500/5 flex flex-col overflow-hidden"
              >
                {/* Clickable Artwork Header */}
                <div
                  onClick={() => onOpenProduct(product)}
                  className="relative p-4 bg-zinc-50 dark:bg-zinc-900/80 border-b border-zinc-200/70 dark:border-white/10 cursor-pointer tech-grid-bg"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-200/70 dark:bg-white/10 text-zinc-700 dark:text-zinc-300">
                      {categoryLabel(product.category)}
                    </span>
                    {product.badge && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono-tech font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <HardwareSvg
                    category={product.category}
                    productId={product.id}
                    className="w-full h-36 group-hover:scale-[1.03] transition-transform duration-200"
                  />

                  {/* Live Compatibility Pill */}
                  {compat && (
                    <div
                      className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${compatStyle.badge}`}
                    >
                      {compat.status === 'full' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                      {compat.status === 'partial' && (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      {compat.status === 'incompatible' && (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{compat.label}</span>
                      <span className="font-mono-tech opacity-80">· {compat.score}%</span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-mono-tech uppercase">{product.brand}</span>
                      <span className="flex items-center gap-1 text-amber-500 font-medium">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <h3
                      onClick={() => onOpenProduct(product)}
                      className="text-base font-bold text-zinc-900 dark:text-white leading-snug cursor-pointer hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {product.tagline}
                    </p>

                    {/* Spec Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {watt !== undefined && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech font-semibold bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
                          {String(watt)}W
                        </span>
                      )}
                      {speed !== undefined && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech bg-zinc-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-300">
                          {String(speed)} Gbps
                        </span>
                      )}
                      {ports !== undefined && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono-tech bg-zinc-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 truncate max-w-[180px]">
                          {String(ports)}
                        </span>
                      )}
                    </div>

                    {/* Bottleneck Hint if any */}
                    {compat && compat.bottlenecks.length > 0 && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-2.5 py-1.5 leading-snug">
                        {compat.bottlenecks[0]}
                      </p>
                    )}
                  </div>

                  {/* Price & Actions */}
                  <div className="pt-3 border-t border-zinc-200/80 dark:border-white/10 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-2">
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
                        className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                      >
                        Chi tiết Bento →
                      </button>
                    </div>

                    <div className="grid grid-cols-12 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleCompare(product.id)}
                        title="Thêm vào thanh so sánh"
                        className={`col-span-3 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          inCompare
                            ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40'
                            : 'bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:border-cyan-500/30'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="col-span-5 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold bg-zinc-900 dark:bg-white/10 text-white hover:bg-zinc-800 dark:hover:bg-white/15 transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Giỏ</span>
                        <Plus className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onExpressCheckout(product, 'apple_pay')}
                        title="Mua ngay 1 chạm với Apple Pay"
                        className="col-span-4 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold bg-black text-white dark:bg-white dark:text-black hover:opacity-90 cursor-pointer"
                      >
                        <span> Pay</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
