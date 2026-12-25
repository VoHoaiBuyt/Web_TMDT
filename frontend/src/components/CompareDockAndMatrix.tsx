import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Plus,
  Scale,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { Device, Product, WalletType } from '../types/api';
import { categoryLabel, compatibilityClasses, formatVND } from '../utils/format';
import { HardwareSvg } from './HardwareSvg';
import { AppleLogoSvg, GoogleLogoSvg, SpotlightCard } from './MotionPrimitives';

interface CompareDockProps {
  products: Product[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenMatrix: () => void;
}

export const CompareDock: React.FC<CompareDockProps> = ({
  products,
  onRemove,
  onClear,
  onOpenMatrix,
}) => {
  if (products.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Thanh so sánh nhanh"
      className="vg-dock-in fixed bottom-4 left-1/2 z-40 w-[94%] max-w-4xl rounded-2xl glass-panel shadow-2xl border border-cyan-500/40 px-4 py-3"
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-300 shrink-0 mr-1">
            <Scale className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono-tech">So sánh ({products.length}/4)</span>
          </div>
          {products.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-white/10 shrink-0 transition-colors hover:border-cyan-500/40"
            >
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[140px] truncate">
                {p.name}
              </span>
              <button
                type="button"
                onClick={() => onRemove(p.id)}
                aria-label={`Bỏ ${p.name} khỏi so sánh`}
                className="text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Xóa hết</span>
          </button>
          <button
            type="button"
            onClick={onOpenMatrix}
            className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold hover:bg-cyan-400 active:scale-95 transition-all cursor-pointer shadow-md shadow-cyan-500/25"
          >
            <span>So sánh ngay</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface CompareMatrixViewProps {
  compareProducts: Product[];
  allProducts: Product[];
  selectedDevice: Device | undefined;
  onToggleCompare: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onExpressCheckout: (product: Product, wallet: WalletType) => void;
  onBackToCatalog: () => void;
}

export const CompareMatrixView: React.FC<CompareMatrixViewProps> = ({
  compareProducts,
  allProducts,
  selectedDevice,
  onToggleCompare,
  onAddToCart,
  onExpressCheckout,
  onBackToCatalog,
}) => {
  const [diffOnly, setDiffOnly] = useState(false);

  if (compareProducts.length === 0) {
    return (
      <SpotlightCard className="rounded-3xl p-10 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 text-center space-y-4 tech-grid-bg">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/12 border border-cyan-500/30 flex items-center justify-center mx-auto">
          <Scale className="w-8 h-8 text-cyan-500" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
          Chưa có sản phẩm trong Ma trận So sánh
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
          Chọn tối đa 4 phụ kiện từ danh mục hoặc chọn nhanh gợi ý bên dưới để đối chiếu công suất,
          băng thông và mức tương thích thiết bị.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {allProducts.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onToggleCompare(p.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-xs font-semibold hover:border-cyan-500/45 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="px-5 py-2.5 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold hover:bg-cyan-400 active:scale-95 transition-all cursor-pointer"
        >
          Quay lại Danh mục Sản phẩm
        </button>
      </SpotlightCard>
    );
  }

  // Compute Best-in-Class benchmarks
  const maxWatt = Math.max(...compareProducts.map((p) => Number(p.specs.wattage ?? 0)));
  const maxSpeed = Math.max(...compareProducts.map((p) => Number(p.specs.speed_gbps ?? 0)));
  const validWeights = compareProducts
    .map((p) => Number(p.specs.weight_g ?? Infinity))
    .filter((w) => Number.isFinite(w));
  const minWeight = validWeights.length > 0 ? Math.min(...validWeights) : Infinity;
  const minPrice = Math.min(...compareProducts.map((p) => p.price_vnd));

  type RowSpec = {
    key: string;
    label: string;
    values: (string | number)[];
    renderCell: (p: Product) => React.ReactNode;
  };

  const rows: RowSpec[] = [
    {
      key: 'compat',
      label: `Tương thích với ${selectedDevice?.name ?? 'Thiết bị'}`,
      values: compareProducts.map((p) => p.compatibility?.label ?? '—'),
      renderCell: (p) => {
        const c = p.compatibility;
        const st = compatibilityClasses(c?.status);
        return c ? (
          <div className="space-y-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${st.badge}`}
            >
              {c.label} ({c.score}%)
            </span>
            {c.bottlenecks[0] && (
              <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-snug">
                {c.bottlenecks[0]}
              </p>
            )}
          </div>
        ) : (
          <span className="text-xs text-zinc-400">—</span>
        );
      },
    },
    {
      key: 'price',
      label: 'Giá bán (VNĐ)',
      values: compareProducts.map((p) => p.price_vnd),
      renderCell: (p) => {
        const best = p.price_vnd === minPrice && compareProducts.length > 1;
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`font-mono-tech text-sm font-bold ${
                best ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-900 dark:text-white'
              }`}
            >
              {formatVND(p.price_vnd)}
            </span>
            {best && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <Crown className="w-3 h-3" aria-hidden="true" /> Rẻ nhất
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'wattage',
      label: 'Công suất tối đa (Watt)',
      values: compareProducts.map((p) => Number(p.specs.wattage ?? 0)),
      renderCell: (p) => {
        const w = Number(p.specs.wattage ?? 0);
        const best = w > 0 && w === maxWatt && compareProducts.length > 1;
        const pct = maxWatt > 0 ? Math.round((w / maxWatt) * 100) : 0;
        return w > 0 ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-tech">
              <span className={`font-bold ${best ? 'text-cyan-700 dark:text-cyan-300' : ''}`}>
                {w}W
              </span>
              {best && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                  <Crown className="w-3 h-3" aria-hidden="true" /> Mạnh nhất
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 transition-transform duration-500 ease-out origin-left"
                style={{ transform: `scaleX(${pct / 100})` }}
              />
            </div>
          </div>
        ) : (
          <span className="text-xs text-zinc-400">—</span>
        );
      },
    },
    {
      key: 'speed_gbps',
      label: 'Tốc độ truyền dữ liệu (Gbps)',
      values: compareProducts.map((p) => Number(p.specs.speed_gbps ?? 0)),
      renderCell: (p) => {
        const g = Number(p.specs.speed_gbps ?? 0);
        const best = g > 0 && g === maxSpeed && compareProducts.length > 1;
        const pct = maxSpeed > 0 ? Math.round((g / maxSpeed) * 100) : 0;
        return g > 0 ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-tech">
              <span className="font-bold">{g} Gbps</span>
              {best && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                  <Crown className="w-3 h-3" aria-hidden="true" /> Nhanh nhất
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-transform duration-500 ease-out origin-left"
                style={{ transform: `scaleX(${pct / 100})` }}
              />
            </div>
          </div>
        ) : (
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Chỉ sạc / Không truyền data</span>
        );
      },
    },
    {
      key: 'ports',
      label: 'Cấu hình cổng',
      values: compareProducts.map((p) => String(p.specs.ports ?? '—')),
      renderCell: (p) => (
        <span className="text-xs font-mono-tech text-zinc-700 dark:text-zinc-300">
          {String(p.specs.ports ?? '—')}
        </span>
      ),
    },
    {
      key: 'protocols',
      label: 'Chuẩn sạc / Giao thức',
      values: compareProducts.map((p) => String(p.specs.protocols ?? '—')),
      renderCell: (p) => (
        <span className="text-xs text-zinc-700 dark:text-zinc-300">
          {String(p.specs.protocols ?? '—')}
        </span>
      ),
    },
    {
      key: 'weight_g',
      label: 'Trọng lượng (gram)',
      values: compareProducts.map((p) => Number(p.specs.weight_g ?? 0)),
      renderCell: (p) => {
        const w = Number(p.specs.weight_g ?? 0);
        const best = w > 0 && w === minWeight && compareProducts.length > 1;
        return w > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono-tech text-xs font-semibold">{w} g</span>
            {best && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Nhẹ nhất
              </span>
            )}
          </div>
        ) : (
          <span className="text-xs text-zinc-400">—</span>
        );
      },
    },
  ];

  const visibleRows = diffOnly
    ? rows.filter((r) => new Set(r.values.map(String)).size > 1)
    : rows;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
            Ma trận So sánh Thông số Kỹ thuật
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Tự động đánh dấu Best-in-Class và kiểm tra tương thích với{' '}
            <strong className="text-cyan-700 dark:text-cyan-300">
              {selectedDevice?.name ?? 'thiết bị của bạn'}
            </strong>
            .
          </p>
        </div>

        {/* Tactile Switch Toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={diffOnly}
          onClick={() => setDiffOnly((v) => !v)}
          className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/12 text-xs font-semibold hover:border-cyan-500/40 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
              diffOnly ? 'bg-cyan-500' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
                diffOnly ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </span>
          <span>Chỉ hiện điểm khác biệt</span>
        </button>
      </div>

      {/* Quick add bar if < 4 */}
      {compareProducts.length < 4 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <span className="text-xs font-medium text-zinc-500 shrink-0">Thêm nhanh:</span>
          {allProducts
            .filter((p) => !compareProducts.some((c) => c.id === p.id))
            .slice(0, 5)
            .map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onToggleCompare(p.id)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 text-[11px] font-medium hover:border-cyan-500/45 transition-colors shrink-0 cursor-pointer"
              >
                <Plus className="w-3 h-3 text-cyan-500" aria-hidden="true" />
                <span>{p.name}</span>
              </button>
            ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0d111a] shadow-sm">
        <table className="w-full min-w-[720px] border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50/90 dark:bg-[#111726]/80">
              <th className="p-4 text-left text-[11px] font-mono-tech uppercase tracking-wider text-zinc-500 dark:text-zinc-400 w-52">
                Tiêu chí so sánh
              </th>
              {compareProducts.map((p, idx) => (
                <th
                  key={p.id}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className="vg-fade-up p-4 text-left align-top min-w-[205px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono-tech font-semibold px-2 py-0.5 rounded-md bg-cyan-500/12 text-cyan-800 dark:text-cyan-300 border border-cyan-500/25">
                      {categoryLabel(p.category)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(p.id)}
                      className="p-1 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      aria-label={`Xóa ${p.name}`}
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="my-2.5 h-24 rounded-xl bg-white dark:bg-[#090d16] border border-zinc-200/80 dark:border-white/10 p-2 flex items-center justify-center tech-grid-bg">
                    <HardwareSvg
                      category={p.category}
                      productId={p.id}
                      className="w-full h-full"
                    />
                  </div>
                  <p className="font-display text-xs font-bold text-zinc-900 dark:text-white leading-snug">
                    {p.name}
                  </p>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-200/80 dark:divide-white/10">
            {visibleRows.map((row) => (
              <tr
                key={row.key}
                className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-white/[0.025]"
              >
                <td className="p-4 text-xs font-semibold text-zinc-700 dark:text-zinc-300 align-top">
                  {row.label}
                </td>
                {compareProducts.map((p) => (
                  <td key={p.id} className="p-4 align-top">
                    {row.renderCell(p)}
                  </td>
                ))}
              </tr>
            ))}

            {/* Express Actions Row */}
            <tr className="bg-zinc-50/90 dark:bg-[#111726]/60">
              <td className="p-4 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Mua nhanh 1 chạm
              </td>
              {compareProducts.map((p) => (
                <td key={p.id} className="p-4">
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white hover:bg-zinc-300/80 dark:hover:bg-white/15 text-xs font-semibold transition-colors active:scale-95 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Thêm vào giỏ</span>
                    </button>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onExpressCheckout(p, 'apple_pay')}
                        className="flex items-center justify-center gap-1 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                      >
                        <AppleLogoSvg className="w-3 h-3" />
                        <span>Pay</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onExpressCheckout(p, 'google_pay')}
                        className="flex items-center justify-center gap-1 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-[11px] font-bold hover:border-cyan-400 active:scale-95 transition-all cursor-pointer"
                      >
                        <GoogleLogoSvg className="w-3 h-3" />
                        <span>Pay</span>
                      </button>
                    </div>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
