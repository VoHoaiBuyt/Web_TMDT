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
      <div className="h-72 rounded-3xl bg-zinc-200/60 dark:bg-zinc-900/60 animate-pulse" />
    );
  }

  const matrix = data.comparison_matrix ?? [];
  const categories = ['Tất cả', ...Array.from(new Set(matrix.map((m) => m.category ?? 'Chung')))];
  const filteredMatrix =
    selectedCat === 'Tất cả' ? matrix : matrix.filter((m) => m.category === selectedCat);

  const oneTap = data.ux_benchmark?.one_tap;
  const trad = data.ux_benchmark?.traditional_form;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 tech-grid-bg space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 text-xs font-mono-tech">
          <ShieldCheck className="w-4 h-4" />
          <span>EMVCo PAYMENT TOKENIZATION ARCHITECTURE</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white">
          {data.title ?? 'Kiến trúc Bảo mật Phần cứng: Apple Pay vs Google Pay'}
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-3xl leading-relaxed">
          Cơ chế tách biệt số thẻ thật (<span className="font-mono-tech">FPAN</span>) khỏi giao
          dịch thương mại bằng Token thiết bị (<span className="font-mono-tech">DPAN</span>) và mã
          mật mã động một lần (<span className="font-mono-tech">TAVV Cryptogram</span>), giúp tối
          ưu trải nghiệm 1 chạm và thu hẹp phạm vi PCI-DSS.
        </p>
      </section>

      {/* Wallet Deep-Dive Cards */}
      {data.wallets && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[data.wallets.apple_pay, data.wallets.google_pay].map((w, idx) => {
            const isApple = idx === 0;
            return (
              <div
                key={w.name}
                className="rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                        isApple
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      {isApple ? '' : 'G'}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{w.name}</h3>
                      <p className="text-[11px] font-mono-tech text-cyan-600 dark:text-cyan-400">
                        {w.hardware_module}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-white/10">
                    <p className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-cyan-500" />
                      Lưu trữ khóa & Token
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-300 mt-1">{w.key_storage}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-white/10">
                    <p className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <Fingerprint className="w-3.5 h-3.5 text-cyan-500" />
                      Xác thực Sinh trắc học
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-300 mt-1">{w.biometric_auth}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-white/10">
                    <p className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-cyan-500" />
                      Mật mã & Phạm vi PCI-DSS
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-300 mt-1">{w.cryptogram_mechanism}</p>
                    <p className="text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
                      {w.pci_dss_scope}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* UX & Conversion Benchmark */}
      {oneTap && trad && (
        <section className="rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-500" />
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Tác động Trải nghiệm (UX) & Tỷ lệ Chuyển đổi Mobile
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 space-y-2">
              <p className="text-xs text-zinc-500">Số trường phải nhập tay</p>
              <div className="flex items-baseline justify-between font-mono-tech">
                <span className="text-2xl font-extrabold text-emerald-500">
                  {oneTap.typed_fields} trường
                </span>
                <span className="text-xs text-rose-500">vs {trad.typed_fields} trường</span>
              </div>
              <div className="h-2 rounded-full bg-rose-500/20 overflow-hidden">
                <div className="h-full w-[4%] bg-emerald-500 rounded-full" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 space-y-2">
              <p className="text-xs text-zinc-500">Thời gian hoàn tất thanh toán</p>
              <div className="flex items-baseline justify-between font-mono-tech">
                <span className="text-2xl font-extrabold text-cyan-500">
                  {oneTap.avg_seconds} giây
                </span>
                <span className="text-xs text-rose-500">vs {trad.avg_seconds} giây</span>
              </div>
              <div className="h-2 rounded-full bg-rose-500/20 overflow-hidden">
                <div className="h-full w-[6%] bg-cyan-500 rounded-full" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                Hiệu quả Chuyển đổi & Tuân thủ
              </p>
              <p className="font-mono-tech text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                +{oneTap.mobile_conversion_lift_pct}% Conversion
              </p>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                Giảm mạnh tỷ lệ bỏ giỏ hàng ~{trad.cart_abandonment_pct}% trên thiết bị di động.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Comparison Matrix Table */}
      <section className="rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-500" />
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Bảng Đối chiếu Kỹ thuật Chi tiết
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-cyan-500 text-zinc-950 border-cyan-400'
                    : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/10 text-xs font-mono-tech uppercase text-zinc-500">
                <th className="py-3 px-3">Nhóm</th>
                <th className="py-3 px-3">Tiêu chí</th>
                <th className="py-3 px-3">Apple Pay</th>
                <th className="py-3 px-3">Google Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-white/10 text-xs">
              {filteredMatrix.map((row, idx) => (
                <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02]">
                  <td className="py-3 px-3 font-mono-tech text-[11px] text-cyan-600 dark:text-cyan-400">
                    {row.category ?? 'Chung'}
                  </td>
                  <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-white">
                    {row.criterion}
                  </td>
                  <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">{row.apple_pay}</td>
                  <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">{row.google_pay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Threat Model Defense Cards */}
      {data.emvco_layers && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.emvco_layers.map((layer) => (
            <div
              key={layer.attack}
              className="rounded-2xl p-5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-2"
            >
              <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{layer.title}</span>
              </div>
              <p className="text-[11px] font-mono-tech text-cyan-600 dark:text-cyan-300">
                {layer.mechanism}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {layer.description}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
