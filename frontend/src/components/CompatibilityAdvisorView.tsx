import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gauge,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { checkCompatibility, recommendCombo } from '../services/api';
import type {
  CompatibilityCheckResponse,
  Device,
  Product,
  RecommendComboResponse,
  UseCaseType,
  WalletType,
} from '../types/api';
import { compatibilityClasses, formatVND } from '../utils/format';
import { HardwareSvg } from './HardwareSvg';

interface CompatibilityAdvisorViewProps {
  devices: Device[];
  selectedDeviceId: string;
  onSelectDevice: (id: string) => void;
  products: Product[];
  onAddBundleToCart: (products: Product[]) => void;
  onCheckoutBundle: (products: Product[], wallet: WalletType) => void;
}

const USE_CASES: { id: UseCaseType; label: string; desc: string }[] = [
  { id: 'all-in-one', label: 'Toàn diện (All-in-One)', desc: 'Đủ sạc, cáp, pin & mở rộng cổng' },
  { id: 'fast-charge', label: 'Sạc nhanh tối đa', desc: 'Ưu tiên PD 3.1 / PPS không nghẽn' },
  { id: 'travel', label: 'Du lịch & Công tác', desc: 'Gọn nhẹ, chuẩn bay dưới 100Wh' },
  { id: 'desk-pro', label: 'Bàn làm việc Pro', desc: 'Dock Thunderbolt 4 & nguồn 140W' },
];

export const CompatibilityAdvisorView: React.FC<CompatibilityAdvisorViewProps> = ({
  devices,
  selectedDeviceId,
  onSelectDevice,
  products,
  onAddBundleToCart,
  onCheckoutBundle,
}) => {
  const [useCase, setUseCase] = useState<UseCaseType>('all-in-one');
  const [combo, setCombo] = useState<RecommendComboResponse | null>(null);
  const [loadingCombo, setLoadingCombo] = useState(false);

  // Custom Combo Lab selections
  const chargers = products.filter((p) => p.category === 'charger');
  const cables = products.filter((p) => p.category === 'cable');
  const extras = products.filter(
    (p) => p.category === 'powerbank' || p.category === 'hub' || p.category === 'protection'
  );

  const [pickedCharger, setPickedCharger] = useState<string>('');
  const [pickedCable, setPickedCable] = useState<string>('');
  const [pickedExtra, setPickedExtra] = useState<string>('');
  const [checkResult, setCheckResult] = useState<CompatibilityCheckResponse | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!pickedCharger && chargers.length > 0) {
      setPickedCharger(chargers[0].id);
    }
    if (!pickedCable && cables.length > 0) {
      const sixtyW = cables.find((c) => Number(c.specs.wattage ?? 0) === 60);
      setPickedCable((sixtyW ?? cables[0]).id);
    }
    if (!pickedExtra && extras.length > 0) {
      setPickedExtra(extras[0].id);
    }
  }, [chargers, cables, extras, pickedCharger, pickedCable, pickedExtra]);

  useEffect(() => {
    let active = true;
    setLoadingCombo(true);
    recommendCombo(selectedDeviceId, useCase).then((res) => {
      if (!active) return;
      setCombo(res.data);
      setLoadingCombo(false);
    });
    return () => {
      active = false;
    };
  }, [selectedDeviceId, useCase]);

  useEffect(() => {
    const ids = [pickedCharger, pickedCable, pickedExtra].filter(Boolean);
    if (ids.length === 0) return;
    let active = true;
    setChecking(true);
    checkCompatibility(selectedDeviceId, ids).then((res) => {
      if (!active) return;
      setCheckResult(res.data);
      setChecking(false);
    });
    return () => {
      active = false;
    };
  }, [selectedDeviceId, pickedCharger, pickedCable, pickedExtra]);

  const chargerObj = products.find((p) => p.id === pickedCharger);
  const cableObj = products.find((p) => p.id === pickedCable);
  const extraObj = products.find((p) => p.id === pickedExtra);
  const deviceObj = devices.find((d) => d.id === selectedDeviceId);

  const chargerW = Number(chargerObj?.specs.wattage ?? 0);
  const cableW = Number(cableObj?.specs.wattage ?? 0);
  const deviceMaxW = deviceObj?.max_charging_watts ?? 0;
  const effectiveChainW = Math.min(chargerW || 999, cableW || 999, deviceMaxW || 999);
  const cableBottleneck = chargerW > 60 && cableW > 0 && cableW < chargerW;

  return (
    <div className="space-y-8">
      {/* Header + Device Picker */}
      <section className="rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 tech-grid-bg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-cyan-600 dark:text-cyan-400">
              <Cpu className="w-4 h-4" />
              <span>VOLTGEAR COMPATIBILITY ENGINE</span>
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">
              Tư vấn Combo Tối ưu & Kiểm tra Nghẽn cổ chai
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Phát hiện xung đột công suất (W), chuẩn sạc (PD/PPS/Qi2/MagSafe) và đầu cắm vật lý
              trước khi đặt hàng.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              aria-label="Chọn thiết bị cần tư vấn"
              value={selectedDeviceId}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/15 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-cyan-500"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.port_type} · {d.max_charging_watts}W)
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Section 1: Curated Combo Synergy Recommender */}
      <section className="rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-500" />
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Combo Gợi ý Theo Nhu cầu (Giảm 8% Bundle)
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {USE_CASES.map((uc) => (
              <button
                key={uc.id}
                type="button"
                onClick={() => setUseCase(uc.id)}
                className={`px-3 py-2 rounded-xl text-left border transition-all cursor-pointer ${
                  useCase === uc.id
                    ? 'bg-cyan-500/15 border-cyan-500 text-cyan-700 dark:text-cyan-300'
                    : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <p className="text-xs font-bold">{uc.label}</p>
                <p className="text-[10px] opacity-80">{uc.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {loadingCombo || !combo ? (
          <div className="h-48 rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
        ) : (
          <div className="rounded-2xl p-5 bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-tech font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                    Synergy Score: {combo.synergy_score}/100
                  </span>
                  <span className="text-xs text-zinc-500 font-mono-tech">
                    {combo.products.length} phụ kiện đồng bộ
                  </span>
                </div>
                <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{combo.title}</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 max-w-3xl">
                  {combo.rationale}
                </p>
              </div>

              <div className="shrink-0 rounded-2xl p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-2 min-w-[260px]">
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>Tổng giá lẻ</span>
                  <span className="font-mono-tech line-through">{formatVND(combo.total_vnd)}</span>
                </div>
                <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Ưu đãi Combo</span>
                  <span className="font-mono-tech">-{formatVND(combo.bundle_discount_vnd)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-zinc-900 dark:text-white pt-1.5 border-t border-zinc-200 dark:border-white/10">
                  <span>Giá Combo</span>
                  <span className="font-mono-tech text-cyan-600 dark:text-cyan-300">
                    {formatVND(combo.final_vnd)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onAddBundleToCart(combo.products)}
                    className="py-2 rounded-xl bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Giỏ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCheckoutBundle(combo.products, 'apple_pay')}
                    className="py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold cursor-pointer"
                  >
                     Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => onCheckoutBundle(combo.products, 'google_pay')}
                    className="py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-[11px] font-bold cursor-pointer"
                  >
                    <span className="text-cyan-400">G</span> Pay
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {combo.products.map((p) => {
                const st = compatibilityClasses(p.compatibility?.status);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl p-3.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <HardwareSvg
                        category={p.category}
                        productId={p.id}
                        className="w-full h-24"
                      />
                      <h5 className="text-xs font-bold text-zinc-900 dark:text-white mt-2 line-clamp-2">
                        {p.name}
                      </h5>
                    </div>
                    <div className="flex items-center justify-between gap-1 pt-1">
                      <span className="font-mono-tech text-xs font-bold text-cyan-600 dark:text-cyan-300">
                        {formatVND(p.price_vnd)}
                      </span>
                      {p.compatibility && (
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${st.badge}`}>
                          {p.compatibility.score}%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Custom Combo Synergy Lab & Power/Data Flow Chain */}
      <section className="rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-500" />
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                Phòng thí nghiệm Tự phối Combo (Power & Data Flow Chain)
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Thử chọn củ sạc 140W kết hợp với cáp 60W để xem công cụ phát hiện điểm nghẽn cổ chai!
              </p>
            </div>
          </div>
          {checkResult && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10">
              <Gauge className="w-4 h-4 text-cyan-500" />
              <span className="text-xs font-semibold">Điểm đồng bộ:</span>
              <span
                className={`font-mono-tech text-sm font-bold ${
                  checkResult.synergy_score >= 85
                    ? 'text-emerald-500'
                    : checkResult.synergy_score >= 65
                      ? 'text-amber-500'
                      : 'text-rose-500'
                }`}
              >
                {checkResult.synergy_score}/100
              </span>
            </div>
          )}
        </div>

        {/* 3-Slot Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 space-y-2">
            <label className="text-[11px] font-mono-tech uppercase text-zinc-500">
              1. Nguồn sạc (Củ sạc GaN)
            </label>
            <select
              value={pickedCharger}
              onChange={(e) => setPickedCharger(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/15 text-xs font-semibold"
            >
              {chargers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({String(c.specs.wattage ?? 0)}W)
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 space-y-2">
            <label className="text-[11px] font-mono-tech uppercase text-zinc-500">
              2. Cáp truyền (Năng lượng & Data)
            </label>
            <select
              value={pickedCable}
              onChange={(e) => setPickedCable(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/15 text-xs font-semibold"
            >
              {cables.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({String(c.specs.wattage ?? 0)}W)
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-white/10 space-y-2">
            <label className="text-[11px] font-mono-tech uppercase text-zinc-500">
              3. Pin dự phòng / Hub / Bảo vệ
            </label>
            <select
              value={pickedExtra}
              onChange={(e) => setPickedExtra(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/15 text-xs font-semibold"
            >
              {extras.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Power & Data Flow Chain */}
        <div className="rounded-2xl p-5 bg-zinc-950 text-white border border-white/10 tech-grid-bg">
          <p className="text-[11px] font-mono-tech uppercase tracking-wider text-cyan-400 mb-4">
            Chuỗi Truyền tải Năng lượng & Tín hiệu (Live Flow Chain)
          </p>
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Node 1: Charger */}
            <div className="flex-1 p-3.5 rounded-xl bg-zinc-900 border border-white/10">
              <p className="text-[10px] font-mono-tech text-zinc-400">NGUỒN SẠC</p>
              <p className="text-xs font-bold mt-0.5 truncate">{chargerObj?.name ?? '—'}</p>
              <p className="text-sm font-mono-tech font-bold text-cyan-400 mt-1">
                Xuất tối đa: {chargerW}W
              </p>
            </div>

            <ArrowRight
              className={`w-5 h-5 shrink-0 self-center rotate-90 md:rotate-0 ${
                cableBottleneck ? 'text-amber-400 animate-pulse' : 'text-cyan-400'
              }`}
            />

            {/* Node 2: Cable */}
            <div
              className={`flex-1 p-3.5 rounded-xl border ${
                cableBottleneck
                  ? 'bg-amber-950/40 border-amber-500/60'
                  : 'bg-zinc-900 border-white/10'
              }`}
            >
              <p className="text-[10px] font-mono-tech text-zinc-400">CÁP TRUYỀN</p>
              <p className="text-xs font-bold mt-0.5 truncate">{cableObj?.name ?? '—'}</p>
              <p
                className={`text-sm font-mono-tech font-bold mt-1 ${
                  cableBottleneck ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                Giới hạn cáp: {cableW}W
                {cableBottleneck && ' (NGHẼN!)'}
              </p>
            </div>

            <ArrowRight className="w-5 h-5 shrink-0 self-center rotate-90 md:rotate-0 text-cyan-400" />

            {/* Node 3: Extra */}
            <div className="flex-1 p-3.5 rounded-xl bg-zinc-900 border border-white/10">
              <p className="text-[10px] font-mono-tech text-zinc-400">PHỤ KIỆN BỔ SUNG</p>
              <p className="text-xs font-bold mt-0.5 truncate">{extraObj?.name ?? '—'}</p>
              <p className="text-xs font-mono-tech text-zinc-300 mt-1">
                {String(extraObj?.specs.ports ?? '')}
              </p>
            </div>

            <ArrowRight className="w-5 h-5 shrink-0 self-center rotate-90 md:rotate-0 text-cyan-400" />

            {/* Node 4: Target Device */}
            <div className="flex-1 p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/40">
              <p className="text-[10px] font-mono-tech text-cyan-300">THIẾT BỊ ĐÍCH</p>
              <p className="text-xs font-bold mt-0.5 truncate">{deviceObj?.name ?? '—'}</p>
              <p className="text-sm font-mono-tech font-bold text-emerald-400 mt-1 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                Nhận thực tế: ~{effectiveChainW}W / {deviceMaxW}W
              </p>
            </div>
          </div>
        </div>

        {/* Bottlenecks & Recommendations Output */}
        {checking ? (
          <p className="text-xs text-zinc-500">Đang phân tích tương thích chuỗi thiết bị...</p>
        ) : (
          checkResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-amber-500/8 border border-amber-500/25 space-y-2">
                <h4 className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Cảnh báo Nghẽn cổ chai & Xung đột ({checkResult.combo_bottlenecks.length})
                </h4>
                {checkResult.combo_bottlenecks.length === 0 ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    ✓ Không phát hiện điểm nghẽn nào trong chuỗi phụ kiện này!
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {checkResult.combo_bottlenecks.map((b, i) => (
                      <li key={i} className="text-xs text-zinc-700 dark:text-zinc-300">
                        • {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-500/25 space-y-2">
                <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4" />
                  Khuyến nghị Tối ưu hóa
                </h4>
                {checkResult.combo_recommendations.length === 0 ? (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Chuỗi phụ kiện đã đạt trạng thái ổn định.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {checkResult.combo_recommendations.map((r, i) => (
                      <li key={i} className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )
        )}
      </section>
    </div>
  );
};
