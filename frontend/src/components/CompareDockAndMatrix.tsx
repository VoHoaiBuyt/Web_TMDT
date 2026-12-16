import React, { useState } from 'react';
import {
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
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-4xl rounded-2xl glass-panel shadow-2xl border border-cyan-500/35 px-4 py-3">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-300 shrink-0 mr-1">
            <Scale className="w-4 h-4" />
            <span>So sánh ({products.length}/4)</span>
          </div>
          {products.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 shrink-0"
            >
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 max-w-[140px] truncate">
                {p.name}
              </span>
              <button
                type="button"
                onClick={() => onRemove(p.id)}
                aria-label={`Bỏ ${p.name} khỏi so sánh`}
                className="text-zinc-400 hover:text-rose-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-500 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa hết</span>
          </button>
          <button
            type="button"
            onClick={onOpenMatrix}
            className="px-4 py-2 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold hover:bg-cyan-400 transition-colors cursor-pointer shadow-md shadow-cyan-500/20"
          >
            So sánh ngay →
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
      <div className="rounded-3xl p-10 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 text-center space-y-4">
        <Scale className="w-12 h-12 text-cyan-500 mx-auto" />
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
          Chưa có sản phẩm trong Ma trận So sánh
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
          Chọn tối đa 4 phụ kiện từ danh mục hoặc chọn nhanh gợi ý bên dưới để đối chiếu công suất,
          băng thông và mức tương thích thiết bị.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {allProducts.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onToggleCompare(p.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-medium hover:border-cyan-500/40 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-500" />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="px-5 py-2.5 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold cursor-pointer"
        >
          Quay lại Danh mục Sản phẩm
        </button>
      </div>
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
          <div className="space-y-1">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${st.badge}`}>
              {c.label} ({c.score}%)
            </span>
            {c.bottlenecks[0] && (
              <p className="text-[11px] text-amber-600 dark:text-amber-300 leading-snug">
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
          <div className="flex items-center gap-1.5">
            <span className={`font-mono-tech text-sm font-bold ${best ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
              {formatVND(p.price_vnd)}
            </span>
            {best && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <Crown className="w-3 h-3" /> Rẻ nhất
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
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-mono-tech">
              <span className={`font-bold ${best ? 'text-cyan-600 dark:text-cyan-300' : ''}`}>
                {w}W
              </span>
              {best && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                  <Crown className="w-3 h-3" /> Mạnh nhất
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-400"
                style={{ width: `${pct}%` }}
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
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-mono-tech">
              <span className="font-bold">{g} Gbps</span>
              {best && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                  <Crown className="w-3 h-3" /> Nhanh nhất
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        ) : (
          <span className="text-xs text-zinc-400">Chỉ sạc / Không truyền data</span>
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
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tech text-xs font-semibold">{w} g</span>
            {best && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <CheckCircle2 className="w-3 h-3" /> Nhẹ nhất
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
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Ma trận So sánh Thông số Kỹ thuật
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Tự động đánh dấu Best-in-Class và kiểm tra tương thích với{' '}
            <strong className="text-cyan-600 dark:text-cyan-300">
              {selectedDevice?.name ?? 'thiết bị của bạn'}
            </strong>
            .
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={diffOnly}
            onChange={(e) => setDiffOnly(e.target.checked)}
            className="accent-cyan-500 w-4 h-4 cursor-pointer"
          />
          <span>Chỉ hiện điểm khác biệt</span>
        </label>
      </div>

      {/* Add more quick bar if < 4 */}
      {compareProducts.length < 4 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs text-zinc-500 shrink-0">Thêm nhanh:</span>
          {allProducts
            .filter((p) => !compareProducts.some((c) => c.id === p.id))
            .slice(0, 5)
            .map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onToggleCompare(p.id)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-[11px] hover:border-cyan-500/40 shrink-0 cursor-pointer"
              >
                <Plus className="w-3 h-3 text-cyan-500" />
                <span>{p.name}</span>
              </button>
            ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 shadow-sm">
        <table className="w-full min-w-[720px] border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/70">
              <th className="p-4 text-left text-xs font-mono-tech uppercase tracking-wider text-zinc-500 w-52">
                Tiêu chí so sánh
              </th>
              {compareProducts.map((p) => (
                <th key={p.id} className="p-4 text-left align-top min-w-[200px]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                      {categoryLabel(p.category)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleCompare(p.id)}
                      className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                      aria-label={`Xóa ${p.name}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="my-2 h-24 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-white/10 p-2 flex items-center justify-center">
                    <HardwareSvg
                      category={p.category}
                      productId={p.id}
                      className="w-full h-full"
                    />
                  </div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-white leading-snug">
                    {p.name}
                  </p>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-200/80 dark:divide-white/10">
            {visibleRows.map((row) => (
              <tr key={row.key} className="hover:bg-zinc-50/70 dark:hover:bg-white/[0.02]">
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
            <tr className="bg-zinc-50/80 dark:bg-zinc-900/50">
              <td className="p-4 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Mua nhanh 1 chạm
              </td>
              {compareProducts.map((p) => (
                <td key={p.id} className="p-4">
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white text-xs font-semibold cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Thêm vào giỏ</span>
                    </button>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onExpressCheckout(p, 'apple_pay')}
                        className="py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold cursor-pointer"
                      >
                         Pay
                      </button>
                      <button
                        type="button"
                        onClick={() => onExpressCheckout(p, 'google_pay')}
                        className="py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-[11px] font-bold cursor-pointer"
                      >
                        <span className="text-cyan-400">G</span> Pay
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
