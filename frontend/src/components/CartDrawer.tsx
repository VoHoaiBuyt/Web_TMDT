import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import type { CartItem, Device, WalletType } from '../types/api';
import { formatVND } from '../utils/format';
import { HardwareSvg } from './HardwareSvg';
import {
  AnimatedNumber,
  AppleLogoSvg,
  GoogleLogoSvg,
  useDialogA11y,
} from './MotionPrimitives';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  selectedDevice: Device | undefined;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (wallet: WalletType) => void;
}

const FREE_SHIP_THRESHOLD = 1500000;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  selectedDevice,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  const dialogRef = useDialogA11y(open, onClose);

  if (!open) return null;

  const subtotal = items.reduce((s, it) => s + it.product.price_vnd * it.quantity, 0);
  const shipping = subtotal >= FREE_SHIP_THRESHOLD || subtotal === 0 ? 0 : 30000;
  const total = subtotal + shipping;
  const freeShipRemaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const freeShipProgress = Math.min(1, subtotal / FREE_SHIP_THRESHOLD);

  const incompatibleCount = items.filter(
    (it) => it.product.compatibility?.status === 'incompatible'
  ).length;
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div
      className="vg-backdrop-in fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        className="vg-drawer-in w-full max-w-md h-full bg-white dark:bg-[#0d111a] border-l border-zinc-200 dark:border-white/15 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between bg-zinc-50/70 dark:bg-[#111726]/70">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-cyan-500" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-display text-base font-bold text-zinc-900 dark:text-white"
            >
              Giỏ hàng của bạn ({totalQty})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="p-2 rounded-xl hover:bg-zinc-200/70 dark:hover:bg-white/10 text-zinc-500 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Progress Meter */}
        {items.length > 0 && (
          <div className="px-5 py-3 border-b border-zinc-200/80 dark:border-white/10 bg-cyan-500/[0.06] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200">
                {freeShipRemaining === 0 ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      Đã đạt Miễn phí vận chuyển!
                    </span>
                  </>
                ) : (
                  <>
                    <Truck className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                    <span>
                      Mua thêm{' '}
                      <strong className="font-mono-tech text-cyan-700 dark:text-cyan-300">
                        {formatVND(freeShipRemaining)}
                      </strong>{' '}
                      để miễn phí ship
                    </span>
                  </>
                )}
              </span>
              <span className="font-mono-tech text-zinc-500 dark:text-zinc-400">
                {Math.round(freeShipProgress * 100)}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-transform duration-500 ease-out origin-left ${
                  freeShipRemaining === 0
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-cyan-500 to-sky-400'
                }`}
                style={{ transform: `scaleX(${freeShipProgress})` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
              </div>
              <p className="font-display text-sm font-bold text-zinc-800 dark:text-zinc-200">
                Giỏ hàng đang trống
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                Chọn củ sạc GaN, cáp Kevlar 240W hoặc pin dự phòng để trải nghiệm Thanh toán Một chạm.
              </p>
            </div>
          ) : (
            <>
              {incompatibleCount > 0 && selectedDevice && (
                <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/35 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Có {incompatibleCount} sản phẩm không tương thích với{' '}
                    <strong>{selectedDevice.name}</strong>. Hãy kiểm tra lại trước khi đặt mua.
                  </span>
                </div>
              )}

              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="p-3 rounded-2xl bg-zinc-50 dark:bg-[#111726]/80 border border-zinc-200 dark:border-white/10 hover:border-cyan-500/35 transition-colors flex gap-3"
                >
                  <div className="w-20 h-20 rounded-xl bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/10 flex items-center justify-center shrink-0 p-1.5 tech-grid-bg">
                    <HardwareSvg
                      category={product.category}
                      productId={product.id}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xs font-bold text-zinc-900 dark:text-white line-clamp-2">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Xóa ${product.name}`}
                        className="p-1 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs font-mono-tech font-bold text-cyan-700 dark:text-cyan-300 mt-1">
                      {formatVND(product.price_vnd)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/10 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`Giảm số lượng ${product.name}`}
                          className="w-6 h-6 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors active:scale-90 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="font-mono-tech text-xs font-bold px-2 min-w-[24px] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`Tăng số lượng ${product.name}`}
                          className="w-6 h-6 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors active:scale-90 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-mono-tech text-xs font-bold text-zinc-800 dark:text-zinc-200">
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
          <div className="p-5 border-t border-zinc-200 dark:border-white/10 bg-zinc-50/90 dark:bg-[#111726]/90 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Tạm tính</span>
                <span className="font-mono-tech font-medium">
                  <AnimatedNumber value={subtotal} formatter={formatVND} />
                </span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Phí vận chuyển</span>
                <span className="font-mono-tech font-medium">
                  {shipping === 0 ? (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Miễn phí</span>
                  ) : (
                    formatVND(shipping)
                  )}
                </span>
              </div>
              <div className="flex justify-between items-baseline text-sm font-bold text-zinc-900 dark:text-white pt-2 border-t border-zinc-200 dark:border-white/10">
                <span>Tổng thanh toán</span>
                <span className="font-mono-tech text-lg text-cyan-700 dark:text-cyan-300">
                  <AnimatedNumber value={total} formatter={formatVND} />
                </span>
              </div>
            </div>

            <div className="rounded-xl p-2.5 bg-cyan-500/10 border border-cyan-500/25 flex items-center gap-2 text-[11px] text-cyan-900 dark:text-cyan-200">
              <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0" aria-hidden="true" />
              <span>
                Thanh toán Một chạm: <strong>0 trường nhập liệu</strong> · Bảo mật EMVCo DPAN + TAVV
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onCheckout('apple_pay')}
                className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg"
              >
                <AppleLogoSvg className="w-3.5 h-3.5" />
                <span>Pay</span>
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onCheckout('google_pay')}
                className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-xs font-bold hover:border-cyan-400 active:scale-95 transition-all cursor-pointer shadow-lg"
              >
                <GoogleLogoSvg className="w-3.5 h-3.5" />
                <span>Pay</span>
                <Zap className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
