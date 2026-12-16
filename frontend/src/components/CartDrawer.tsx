import React from 'react';
import {
  AlertTriangle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { CartItem, Device, WalletType } from '../types/api';
import { formatVND } from '../utils/format';
import { HardwareSvg } from './HardwareSvg';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  selectedDevice: Device | undefined;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (wallet: WalletType) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  selectedDevice,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((s, it) => s + it.product.price_vnd * it.quantity, 0);
  const shipping = subtotal >= 1500000 || subtotal === 0 ? 0 : 30000;
  const total = subtotal + shipping;

  const incompatibleCount = items.filter(
    (it) => it.product.compatibility?.status === 'incompatible'
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-white/15 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-cyan-500" />
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Giỏ hàng của bạn ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mb-3" />
              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Giỏ hàng đang trống
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
                Chọn củ sạc GaN, cáp Kevlar 240W hoặc pin dự phòng để trải nghiệm Thanh toán Một chạm.
              </p>
            </div>
          ) : (
            <>
              {incompatibleCount > 0 && selectedDevice && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Có {incompatibleCount} sản phẩm không tương thích với{' '}
                    <strong>{selectedDevice.name}</strong>. Hãy kiểm tra lại trước khi đặt mua.
                  </span>
                </div>
              )}

              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 flex gap-3"
                >
                  <div className="w-20 h-20 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 flex items-center justify-center shrink-0 p-1">
                    <HardwareSvg
                      category={product.category}
                      productId={product.id}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-2">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Xóa ${product.name}`}
                        className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs font-mono-tech font-bold text-cyan-600 dark:text-cyan-300 mt-1">
                      {formatVND(product.price_vnd)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-lg px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-tech text-xs font-semibold px-1.5">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-mono-tech text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        {formatVND(product.price_vnd * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/90 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Tạm tính</span>
                <span className="font-mono-tech">{formatVND(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Phí vận chuyển (Miễn phí từ 1.500.000 ₫)</span>
                <span className="font-mono-tech">
                  {shipping === 0 ? 'Miễn phí' : formatVND(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-zinc-900 dark:text-white pt-2 border-t border-zinc-200 dark:border-white/10">
                <span>Tổng thanh toán</span>
                <span className="font-mono-tech text-base text-cyan-600 dark:text-cyan-300">
                  {formatVND(total)}
                </span>
              </div>
            </div>

            <div className="rounded-xl p-2.5 bg-cyan-500/10 border border-cyan-500/25 flex items-center gap-2 text-[11px] text-cyan-800 dark:text-cyan-200">
              <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>
                Thanh toán Một chạm: <strong>0 trường nhập liệu</strong> · Bảo mật EMVCo DPAN + TAVV
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onCheckout('apple_pay')}
                className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shadow-lg"
              >
                <span> Pay</span>
                <Zap className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onCheckout('google_pay')}
                className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-xs font-bold hover:border-cyan-400 transition-colors cursor-pointer shadow-lg"
              >
                <span className="text-cyan-400 font-extrabold">G</span>
                <span>Pay</span>
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
