import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { fetchSecurityComparison } from '../services/api';
import type { SecurityComparisonResponse } from '../types/api';
import {
  AnimatedNumber,
  AppleLogoSvg,
  GoogleLogoSvg,
  SlidingPillNav,
  SpotlightCard,
} from './MotionPrimitives';

export const SecurityArchitectureView: React.FC = () => {
  const [data, setData] = useState<SecurityComparisonResponse | null>(null);
  const [selectedCat, setSelectedCat] = useState<string>('Tất cả');

  useEffect(() => {
    let active = true;
    fetchSecurityComparison().then((res) => {
      if (active) setData(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="h-44 rounded-3xl shimmer-skeleton" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="h-72 rounded-3xl shimmer-skeleton" />
          <div className="h-72 rounded-3xl shimmer-skeleton" />
        </div>
      </div>
    );
  }

  const matrix = data.comparison_matrix ?? [];
  const categories = ['Tất cả', ...Array.from(new Set(matrix.map((m) => m.category ?? 'Chung')))];
  const filteredMatrix =
    selectedCat === 'Tất cả' ? matrix : matrix.filter((m) => m.category === selectedCat);

  const oneTap = data.ux_benchmark?.one_tap;
  const trad = data.ux_benchmark?.traditional_form;

  const fieldsRatio = oneTap && trad && trad.typed_fields > 0
    ? Math.max(4, Math.round((oneTap.typed_fields / trad.typed_fields) * 100))
    : 4;
  const timeRatio = oneTap && trad && trad.avg_seconds > 0
    ? Math.max(5, Math.round((oneTap.avg_seconds / trad.avg_seconds) * 100))
    : 6;

  return (
    <div className="space-y-6">
      {/* Precision Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 tech-grid-bg space-y-3 shadow-sm">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none"
        />
        <div className="relative space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 text-xs font-mono-tech font-semibold">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>EMVCo PAYMENT TOKENIZATION ARCHITECTURE</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
            {data.title ?? 'Kiến trúc Bảo mật Phần cứng: Apple Pay vs Google Pay'}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-3xl leading-relaxed">
            Cơ chế tách biệt số thẻ thật (<span className="font-mono-tech font-semibold">FPAN</span>) khỏi giao
            dịch thương mại bằng Token thiết bị (<span className="font-mono-tech font-semibold">DPAN</span>) và mã
            mật mã động một lần (<span className="font-mono-tech font-semibold">TAVV Cryptogram</span>), giúp tối
            ưu trải nghiệm 1 chạm và thu hẹp phạm vi PCI-DSS.
          </p>
        </div>
      </section>

      {/* Wallet Deep-Dive Cards */}
      {data.wallets && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[data.wallets.apple_pay, data.wallets.google_pay].map((w, idx) => {
            const isApple = idx === 0;
            return (
              <SpotlightCard
                key={w.name}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="vg-fade-up rounded-3xl p-6 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 hover:border-cyan-500/40 transition-colors space-y-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isApple
                        ? 'bg-black text-white dark:bg-white dark:text-black shadow-md'
                        : 'bg-cyan-500/12 border border-cyan-500/30'
                    }`}
                  >
                    {isApple ? (
                      <AppleLogoSvg className="w-5 h-5" />
                    ) : (
                      <GoogleLogoSvg className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                      {w.name}
                    </h3>
                    <p className="text-[11px] font-mono-tech font-semibold text-cyan-700 dark:text-cyan-400">
                      {w.hardware_module}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#111726]/80 border border-zinc-200/80 dark:border-white/10">
                    <p className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                      Lưu trữ khóa & Token
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">{w.key_storage}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#111726]/80 border border-zinc-200/80 dark:border-white/10">
                    <p className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <Fingerprint className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                      Xác thực Sinh trắc học
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">{w.biometric_auth}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#111726]/80 border border-zinc-200/80 dark:border-white/10">
                    <p className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
                      Mật mã & Phạm vi PCI-DSS
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">{w.cryptogram_mechanism}</p>
                    <p className="text-emerald-700 dark:text-emerald-400 mt-1.5 font-semibold">
                      {w.pci_dss_scope}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </section>
      )}

      {/* UX & Conversion Benchmark */}
      {oneTap && trad && (
        <section className="rounded-3xl p-6 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-500" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
              Tác động Trải nghiệm (UX) & Tỷ lệ Chuyển đổi Mobile
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#111726]/80 border border-zinc-200 dark:border-white/10 space-y-2.5">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Số trường phải nhập tay</p>
              <div className="flex items-baseline justify-between font-mono-tech">
                <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  <AnimatedNumber value={oneTap.typed_fields} formatter={(v) => `${Math.round(v)} trường`} />
                </span>
                <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                  vs {trad.typed_fields} trường
                </span>
              </div>
              <div className="h-2 rounded-full bg-rose-500/20 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-transform duration-700 ease-out origin-left"
                  style={{ transform: `scaleX(${fieldsRatio / 100})` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#111726]/80 border border-zinc-200 dark:border-white/10 space-y-2.5">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Thời gian hoàn tất thanh toán</p>
              <div className="flex items-baseline justify-between font-mono-tech">
                <span className="text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">
                  <AnimatedNumber value={oneTap.avg_seconds} formatter={(v) => `${v.toFixed(1)} giây`} />
                </span>
                <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                  vs {trad.avg_seconds} giây
                </span>
              </div>
              <div className="h-2 rounded-full bg-rose-500/20 overflow-hidden">
                <div
                  className="h-full bg-cyan-500 rounded-full transition-transform duration-700 ease-out origin-left"
                  style={{ transform: `scaleX(${timeRatio / 100})` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 space-y-1.5">
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                Hiệu quả Chuyển đổi & Tuân thủ
              </p>
              <p className="font-mono-tech text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                +<AnimatedNumber value={oneTap.mobile_conversion_lift_pct} formatter={(v) => `${Math.round(v)}%`} /> Conversion
              </p>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Giảm mạnh tỷ lệ bỏ giỏ hàng ~{trad.cart_abandonment_pct}% trên thiết bị di động.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Comparison Matrix Table */}
      <section className="rounded-3xl p-6 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-500" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
              Bảng Đối chiếu Kỹ thuật Chi tiết
            </h3>
          </div>
          <div className="overflow-x-auto no-scrollbar">
            <SlidingPillNav
              ariaLabel="Lọc nhóm tiêu chí bảo mật"
              variant="cyan"
              size="sm"
              value={selectedCat}
              onChange={setSelectedCat}
              options={categories.map((cat) => ({ id: cat, label: cat }))}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/10 text-[11px] font-mono-tech uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <th className="py-3 px-3">Nhóm</th>
                <th className="py-3 px-3">Tiêu chí</th>
                <th className="py-3 px-3">Apple Pay</th>
                <th className="py-3 px-3">Google Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-white/10 text-xs">
              {filteredMatrix.map((row, idx) => (
                <tr
                  key={`${selectedCat}-${idx}`}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.025]"
                >
                  <td className="py-3 px-3 font-mono-tech text-[11px] font-semibold text-cyan-700 dark:text-cyan-400">
                    {row.category ?? 'Chung'}
                  </td>
                  <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-white">
                    {row.criterion}
                  </td>
                  <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {row.apple_pay}
                  </td>
                  <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {row.google_pay}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Threat Model Defense Cards */}
      {data.emvco_layers && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.emvco_layers.map((layer, idx) => (
            <SpotlightCard
              key={layer.attack}
              style={{ '--stagger': idx } as React.CSSProperties}
              className="vg-fade-up rounded-2xl p-5 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 hover:border-amber-500/40 transition-colors space-y-2 shadow-sm"
            >
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{layer.title}</span>
              </div>
              <p className="text-[11px] font-mono-tech font-semibold text-cyan-700 dark:text-cyan-300">
                {layer.mechanism}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {layer.description}
              </p>
            </SpotlightCard>
          ))}
        </section>
      )}
    </div>
  );
};
