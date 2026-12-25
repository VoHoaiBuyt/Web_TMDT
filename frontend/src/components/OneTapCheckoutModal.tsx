import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Check,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { authorizeOneTapPayment, createOneTapSession } from '../services/api';
import type {
  AttackSimulation,
  BiometricMethod,
  CartItem,
  OneTapAuthorizeResponse,
  OneTapSessionResponse,
  WalletType,
} from '../types/api';
import { formatVND } from '../utils/format';
import {
  AnimatedNumber,
  AppleLogoSvg,
  GoogleLogoSvg,
  useDialogA11y,
} from './MotionPrimitives';

interface OneTapCheckoutModalProps {
  open: boolean;
  initialWallet: WalletType;
  items: CartItem[];
  deviceId: string;
  xrayEnabled: boolean;
  onToggleXray: () => void;
  onClose: () => void;
  onSuccessOrder?: (orderId: string) => void;
}

const ATTACK_OPTIONS: { id: AttackSimulation; label: string; desc: string }[] = [
  {
    id: 'none',
    label: 'Giao dịch hợp lệ',
    desc: 'Luồng chuẩn EMVCo + Nonce mới + Domain khớp',
  },
  {
    id: 'replay_cryptogram',
    label: 'Tấn công Replay Cryptogram',
    desc: 'Phát lại TAVV + Nonce cũ đã từng sử dụng',
  },
  {
    id: 'stolen_dpan_wrong_domain',
    label: 'Đánh cắp DPAN sang Domain giả',
    desc: 'Gửi token từ evil-voltgear-pay.xyz thay vì checkout.voltgear.vn',
  },
];

export const OneTapCheckoutModal: React.FC<OneTapCheckoutModalProps> = ({
  open,
  initialWallet,
  items,
  deviceId,
  xrayEnabled,
  onToggleXray,
  onClose,
  onSuccessOrder,
}) => {
  const [wallet, setWallet] = useState<WalletType>(initialWallet);
  const [biometricMethod, setBiometricMethod] = useState<BiometricMethod>(
    initialWallet === 'apple_pay' ? 'face_id' : 'android_biometric_prompt'
  );
  const [attack, setAttack] = useState<AttackSimulation>('none');
  const [session, setSession] = useState<OneTapSessionResponse | null>(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [authorizing, setAuthorizing] = useState(false);
  const [authResult, setAuthResult] = useState<OneTapAuthorizeResponse | null>(null);
  const [showRawJson, setShowRawJson] = useState(true);
  const [copiedJson, setCopiedJson] = useState(false);

  const dialogRef = useDialogA11y(open, onClose);

  useEffect(() => {
    setWallet(initialWallet);
    setBiometricMethod(initialWallet === 'apple_pay' ? 'face_id' : 'android_biometric_prompt');
  }, [initialWallet]);

  useEffect(() => {
    if (!open || items.length === 0) return;
    let active = true;
    setLoadingSession(true);
    setAuthResult(null);
    createOneTapSession({
      wallet_type: wallet,
      items: items.map((it) => ({ product_id: it.product.id, quantity: it.quantity })),
      device_id: deviceId,
    }).then((res) => {
      if (!active) return;
      setSession(res.data);
      setLoadingSession(false);
    });
    return () => {
      active = false;
    };
  }, [open, wallet, items, deviceId]);

  if (!open) return null;

  const isApple = wallet === 'apple_pay';

  const handleWalletSwitch = (next: WalletType) => {
    setWallet(next);
    setBiometricMethod(next === 'apple_pay' ? 'face_id' : 'android_biometric_prompt');
    setAuthResult(null);
  };

  const handleAuthorize = async () => {
    if (!session) return;
    setAuthorizing(true);
    await new Promise((r) => setTimeout(r, 780));
    const res = await authorizeOneTapPayment({
      session_id: session.session_id,
      wallet_type: wallet,
      biometric_method: biometricMethod,
      simulate_attack: attack,
    });
    setAuthResult(res.data);
    setAuthorizing(false);
    if (res.data.status === 'approved' && res.data.order_id && onSuccessOrder) {
      onSuccessOrder(res.data.order_id);
    }
  };

  const handleReinitializeSession = async () => {
    setAuthResult(null);
    setLoadingSession(true);
    const res = await createOneTapSession({
      wallet_type: wallet,
      items: items.map((it) => ({ product_id: it.product.id, quantity: it.quantity })),
      device_id: deviceId,
    });
    setSession(res.data);
    setLoadingSession(false);
  };

  const handleCopyJson = async () => {
    if (!authResult) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(authResult.tokenization_payload, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard API may be restricted; ignore gracefully
    }
  };

  return (
    <div
      className="vg-backdrop-in fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onetap-checkout-title"
        tabIndex={-1}
        className={`vg-modal-in relative w-full ${
          xrayEnabled ? 'max-w-6xl' : 'max-w-lg'
        } rounded-3xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/15 shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col transition-[max-width] duration-300 ease-out`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-zinc-50 dark:bg-[#111726]/90">
          <div className="flex flex-wrap items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-500" aria-hidden="true" />
            <span
              id="onetap-checkout-title"
              className="font-display text-xs sm:text-sm font-bold text-zinc-900 dark:text-white"
            >
              Thanh toán Một chạm (Zero-Form Checkout)
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono-tech font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              0 trường nhập liệu
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={xrayEnabled}
              onClick={onToggleXray}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                xrayEnabled
                  ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/40'
                  : 'bg-white dark:bg-[#090d16] text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-white/15'
              }`}
            >
              {xrayEnabled ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Security X-Ray: {xrayEnabled ? 'BẬT' : 'TẮT'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thanh toán"
              className="p-1.5 rounded-xl hover:bg-zinc-200/70 dark:hover:bg-white/10 text-zinc-500 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body Grid: Wallet Sheet + Optional Security X-Ray */}
        <div
          className={`flex-1 overflow-y-auto grid grid-cols-1 ${
            xrayEnabled ? 'lg:grid-cols-12' : ''
          }`}
        >
          {/* Left Pane: High-Fidelity Apple Pay Sheet OR Google Pay Modal */}
          <div
            className={`${
              xrayEnabled ? 'lg:col-span-5 border-b lg:border-b-0 lg:border-r' : ''
            } border-zinc-200 dark:border-white/10 p-5 space-y-4`}
          >
            {/* Switch between Apple Pay and Google Pay */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-zinc-100 dark:bg-[#131926] border border-zinc-200 dark:border-white/10">
              <button
                type="button"
                aria-pressed={isApple}
                onClick={() => handleWalletSwitch('apple_pay')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isApple
                    ? 'bg-black text-white shadow-md'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <AppleLogoSvg className="w-3.5 h-3.5" />
                <span>Pay (Secure Element)</span>
              </button>
              <button
                type="button"
                aria-pressed={!isApple}
                onClick={() => handleWalletSwitch('google_pay')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  !isApple
                    ? 'bg-zinc-900 text-white border border-cyan-500/45 shadow-md'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <GoogleLogoSvg className="w-3.5 h-3.5" />
                <span>Pay (Cloud HCE)</span>
              </button>
            </div>

            {loadingSession || !session ? (
              <div className="h-96 rounded-3xl shimmer-skeleton" />
            ) : (
              /* Metallic Sheen Wallet Sheet Card */
              <div
                className={`relative overflow-hidden rounded-3xl p-5 border shadow-xl space-y-4 ${
                  isApple
                    ? 'bg-gradient-to-b from-zinc-900 to-[#06080d] text-white border-zinc-700/80'
                    : 'bg-white dark:bg-[#111726] text-zinc-900 dark:text-white border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {/* Sheet Top Specular Accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
                />

                {/* Sheet Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold tracking-tight">
                      {isApple ? (
                        <>
                          <AppleLogoSvg className="w-4 h-4" />
                          <span>Pay</span>
                        </>
                      ) : (
                        <>
                          <GoogleLogoSvg className="w-4 h-4" />
                          <span>Google Pay</span>
                        </>
                      )}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono-tech truncate ${
                        isApple
                          ? 'bg-white/10 text-zinc-300'
                          : 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300'
                      }`}
                    >
                      {session.merchant_domain}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-tech font-semibold opacity-70 shrink-0">
                    {session.wallet_profile.card_network}
                  </span>
                </div>

                {/* Pre-filled Rows (Zero Typing) */}
                <div
                  className={`rounded-2xl divide-y text-xs ${
                    isApple
                      ? 'bg-white/[0.04] divide-white/10 border border-white/10'
                      : 'bg-zinc-50 dark:bg-[#090d16]/70 divide-zinc-200 dark:divide-white/10 border border-zinc-200 dark:border-white/10'
                  }`}
                >
                  <div className="p-3 flex items-center justify-between gap-3">
                    <span className="opacity-65 shrink-0">Thẻ Token</span>
                    <div className="text-right">
                      <p className="font-semibold">{session.wallet_profile.card_label}</p>
                      <p className="text-[10px] font-mono-tech text-cyan-500 dark:text-cyan-400">
                        DPAN: {session.wallet_profile.dpan_preview}
                      </p>
                    </div>
                  </div>
                  <div className="p-3 flex items-start justify-between gap-3">
                    <span className="opacity-65 shrink-0">Giao tới</span>
                    <div className="text-right">
                      <p className="font-semibold">{session.wallet_profile.shipping_name}</p>
                      <p className="text-[11px] opacity-75">
                        {session.wallet_profile.shipping_address}
                      </p>
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between gap-3">
                    <span className="opacity-65 shrink-0">Liên hệ</span>
                    <p className="font-mono-tech text-[11px] text-right truncate">
                      {session.wallet_profile.email} · {session.wallet_profile.phone}
                    </p>
                  </div>
                </div>

                {/* Items & Total */}
                <div className="space-y-1.5 text-xs pt-1">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="flex justify-between opacity-85">
                      <span className="truncate pr-2">
                        {product.name} ×{quantity}
                      </span>
                      <span className="font-mono-tech shrink-0">
                        {formatVND(product.price_vnd * quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between opacity-70">
                    <span>Vận chuyển</span>
                    <span className="font-mono-tech">
                      {session.shipping_vnd === 0 ? 'Miễn phí' : formatVND(session.shipping_vnd)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2.5 border-t border-current/10">
                    <span className="font-display font-bold text-xs tracking-wide">
                      THANH TOÁN {session.merchant_name}
                    </span>
                    <span className="font-mono-tech text-xl font-extrabold text-cyan-600 dark:text-cyan-400">
                      <AnimatedNumber value={session.total_vnd} formatter={formatVND} />
                    </span>
                  </div>
                </div>

                {/* Biometric Method Selector */}
                <div className="space-y-2">
                  <p className="text-[10px] font-mono-tech font-semibold uppercase tracking-wider opacity-70">
                    Phương thức Sinh trắc học ({session.hardware_security.biometric_label})
                  </p>
                  <div className="flex gap-2">
                    {isApple ? (
                      <>
                        <button
                          type="button"
                          aria-pressed={biometricMethod === 'face_id'}
                          onClick={() => setBiometricMethod('face_id')}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            biometricMethod === 'face_id'
                              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500'
                          }`}
                        >
                          <ScanFace className="w-4 h-4" aria-hidden="true" />
                          <span>Face ID</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={biometricMethod === 'touch_id'}
                          onClick={() => setBiometricMethod('touch_id')}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            biometricMethod === 'touch_id'
                              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500'
                          }`}
                        >
                          <Fingerprint className="w-4 h-4" aria-hidden="true" />
                          <span>Touch ID</span>
                        </button>
                      </>
                    ) : (
                      <div className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-xs font-semibold text-cyan-800 dark:text-cyan-300">
                        <Fingerprint className="w-4 h-4" aria-hidden="true" />
                        <span>Android BiometricPrompt (Class 3 StrongBox)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Biometric Scanner Visual OR Trigger OR Outcome */}
                {authorizing ? (
                  <div className="py-5 px-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/40 flex flex-col items-center justify-center gap-3 text-center">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="vg-radar-ring absolute inset-0 rounded-full border-2 border-cyan-400"
                      />
                      <span
                        aria-hidden="true"
                        className="vg-radar-ring absolute inset-0 rounded-full border border-cyan-300"
                        style={{ animationDelay: '0.5s' }}
                      />
                      <div className="relative w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/70 flex items-center justify-center overflow-hidden">
                        {biometricMethod === 'face_id' ? (
                          <ScanFace className="w-7 h-7 text-cyan-400" aria-hidden="true" />
                        ) : (
                          <Fingerprint className="w-7 h-7 text-cyan-400" aria-hidden="true" />
                        )}
                        <span
                          aria-hidden="true"
                          className="vg-scan-line absolute inset-x-0 top-1/2 h-0.5 bg-cyan-300 shadow-[0_0_8px_#22d3ee]"
                        />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-cyan-600 dark:text-cyan-300">
                        Đang xác thực phần cứng & ký TAVV...
                      </p>
                      <p className="text-[10px] font-mono-tech opacity-70 mt-0.5">
                        {session.hardware_security.module}
                      </p>
                    </div>
                  </div>
                ) : !authResult ? (
                  <button
                    type="button"
                    onClick={handleAuthorize}
                    className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.98] cursor-pointer shadow-lg ${
                      isApple
                        ? 'bg-white text-black hover:bg-zinc-200'
                        : 'bg-cyan-500 text-zinc-950 hover:bg-cyan-400 shadow-cyan-500/25'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {biometricMethod === 'face_id' ? (
                        <ScanFace className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Fingerprint className="w-5 h-5" aria-hidden="true" />
                      )}
                      <span>
                        {isApple
                          ? `Xác thực ${biometricMethod === 'face_id' ? 'Face ID' : 'Touch ID'} để Thanh toán`
                          : 'Chạm Vân tay / BiometricPrompt'}
                      </span>
                    </div>
                    <span className="text-[10px] font-normal opacity-75">
                      {session.hardware_security.module}
                    </span>
                  </button>
                ) : (
                  <div
                    className={`rounded-2xl p-4 border space-y-3 ${
                      authResult.status === 'approved'
                        ? 'bg-emerald-500/15 border-emerald-500/45'
                        : 'bg-rose-500/15 border-rose-500/45'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {authResult.status === 'approved' ? (
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center shrink-0">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-5 h-5 text-emerald-500 dark:text-emerald-400"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M5 12.5 L10 17.5 L19 7" className="vg-check-draw" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-400/60 flex items-center justify-center shrink-0">
                          <AlertOctagon className="w-5 h-5 text-rose-500 dark:text-rose-400" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p
                          className={`font-display font-bold text-sm ${
                            authResult.status === 'approved'
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {authResult.status === 'approved'
                            ? `Đặt hàng thành công · ${authResult.order_id}`
                            : 'GIAO DỊCH BỊ CHẶN BỞI BẢO MẬT'}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        isApple ? 'text-zinc-200' : 'text-zinc-700 dark:text-zinc-200'
                      }`}
                    >
                      {authResult.status_message}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleReinitializeSession}
                        className="px-3.5 py-2 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-bold hover:bg-cyan-400 active:scale-95 transition-all cursor-pointer"
                      >
                        Thử lại phiên mới
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-3.5 py-2 rounded-xl bg-zinc-500/20 hover:bg-zinc-500/30 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Đóng
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Pane: Live Security X-Ray Inspector */}
          {xrayEnabled && (
            <div className="lg:col-span-7 p-5 bg-zinc-50/80 dark:bg-[#06080d] space-y-4 overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-500" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-zinc-900 dark:text-white">
                    Security X-Ray Inspector · EMVCo Live Trace
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-white/[0.06] text-[10px] font-mono-tech text-zinc-600 dark:text-zinc-400">
                  Nonce: {session?.nonce.slice(0, 12) ?? '—'}...
                </span>
              </div>

              {/* Attack Simulation Selector */}
              <div className="rounded-2xl p-3.5 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  <ShieldAlert className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  <span>Mô phỏng Tấn công Mật mã (Threat Simulation)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {ATTACK_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={attack === opt.id}
                      onClick={() => setAttack(opt.id)}
                      className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                        attack === opt.id
                          ? opt.id === 'none'
                            ? 'bg-emerald-500/12 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 shadow-sm'
                            : 'bg-rose-500/12 border-rose-500/50 text-rose-800 dark:text-rose-300 shadow-sm'
                          : 'bg-zinc-50 dark:bg-[#090d16] border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-cyan-500/30'
                      }`}
                    >
                      <p className="text-[11px] font-bold">{opt.label}</p>
                      <p className="text-[10px] opacity-80 mt-0.5 leading-snug">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Animated UX Comparison Meter */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-2xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10">
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Trường phải gõ</p>
                  <p className="font-mono-tech text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    <AnimatedNumber value={authResult?.ux_metrics.typed_fields ?? 0} />{' '}
                    <span className="text-[11px] font-normal text-zinc-400">
                      vs {authResult?.ux_metrics.traditional_fields ?? 14}
                    </span>
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10">
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Số bước thanh toán</p>
                  <p className="font-mono-tech text-base font-bold text-cyan-600 dark:text-cyan-400 mt-0.5">
                    <AnimatedNumber value={authResult?.ux_metrics.steps_count ?? 1} />{' '}
                    <span className="text-[11px] font-normal text-zinc-400">
                      vs {authResult?.ux_metrics.traditional_steps ?? 6}
                    </span>
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10">
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Thời gian hoàn tất</p>
                  <p className="font-mono-tech text-base font-bold text-cyan-600 dark:text-cyan-400 mt-0.5">
                    <AnimatedNumber
                      value={authResult?.ux_metrics.elapsed_seconds ?? 2.4}
                      formatter={(v) => `${v.toFixed(1)}s`}
                    />{' '}
                    <span className="text-[11px] font-normal text-zinc-400">
                      vs {authResult?.ux_metrics.traditional_seconds ?? 68}s
                    </span>
                  </p>
                </div>
              </div>

              {/* Live Trace OR Pre-auth Preview */}
              {!authResult ? (
                <div className="rounded-2xl p-6 border border-dashed border-cyan-500/40 bg-cyan-500/[0.04] text-center space-y-2">
                  <Sparkles className="w-6 h-6 text-cyan-500 mx-auto" aria-hidden="true" />
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    Nhấn nút xác thực sinh trắc học bên trái để chạy 6 bước EMVCo Tokenization trực tiếp
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Hệ thống sẽ trả về DPAN Token, HMAC-SHA256 TAVV Cryptogram và trạng thái chống Replay / Domain Spoofing.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Staggered 6-step Execution Timeline with Vertical Rail */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-cyan-500" aria-hidden="true" />
                      <span>Dấu vết 6 bước Xử lý Mật mã (Live Execution Trace)</span>
                    </p>
                    <div className="relative pl-6 space-y-2.5 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-px before:bg-zinc-300 dark:before:bg-white/15">
                      {authResult.steps_trace.map((st, idx) => (
                        <div
                          key={st.step}
                          style={{ '--stagger': idx } as React.CSSProperties}
                          className={`vg-fade-up relative p-3 rounded-xl border text-xs ${
                            st.status === 'blocked'
                              ? 'bg-rose-500/10 border-rose-500/45'
                              : 'bg-white dark:bg-[#0d111a] border-zinc-200 dark:border-white/10'
                          }`}
                        >
                          {/* Timeline Step Node */}
                          <span
                            aria-hidden="true"
                            className={`absolute -left-[22px] top-3.5 w-4 h-4 rounded-full text-[9px] font-mono-tech font-bold flex items-center justify-center border ${
                              st.status === 'ok'
                                ? 'bg-emerald-500 text-zinc-950 border-emerald-300'
                                : 'bg-rose-500 text-white border-rose-300'
                            }`}
                          >
                            {st.step}
                          </span>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-zinc-900 dark:text-white">
                              {st.title}
                            </span>
                            <div className="flex items-center gap-1.5 font-mono-tech text-[10px]">
                              <span className="text-zinc-500 dark:text-zinc-400">{st.actor}</span>
                              <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-white/10">
                                {st.latency_ms}ms
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  st.status === 'ok'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {st.status === 'ok' ? 'OK' : 'BLOCKED'}
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
                            {st.summary}
                          </p>
                          <p className="text-[10px] font-mono-tech text-zinc-500 dark:text-zinc-400 mt-1">
                            Ẩn hoàn toàn: {st.data_hidden.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Exact Tokenization Payload JSON with Copy Button */}
                  <div className="rounded-2xl border border-zinc-300/60 dark:border-white/10 bg-[#0b101b] text-zinc-100 overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono-tech font-bold text-cyan-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        tokenization_payload (FPAN Exposed ={' '}
                        {String(authResult.tokenization_payload.fpan_exposed_to_merchant)})
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyJson}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/15 text-[10px] font-mono-tech text-zinc-200 transition-colors cursor-pointer"
                        >
                          {copiedJson ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                              <span className="text-emerald-300">Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>Sao chép JSON</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRawJson((v) => !v)}
                          className="text-[10px] font-mono-tech text-zinc-400 hover:text-white cursor-pointer"
                        >
                          {showRawJson ? 'Thu gọn' : 'Mở JSON'}
                        </button>
                      </div>
                    </div>
                    {showRawJson && (
                      <pre className="p-3.5 text-[11px] font-mono-tech overflow-x-auto text-emerald-300 leading-relaxed">
                        {JSON.stringify(authResult.tokenization_payload, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
