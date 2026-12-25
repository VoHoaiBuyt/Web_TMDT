import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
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
import {
  AnimatedNumber,
  AppleLogoSvg,
  GoogleLogoSvg,
  ScoreGaugeRing,
  SpotlightCard,
} from './MotionPrimitives';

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

const FlowConnector: React.FC<{ throttled?: boolean }> = ({ throttled = false }) => (
  <div
    className="flex items-center justify-center shrink-0 py-1 md:py-0 md:px-1"
    aria-hidden="true"
  >
    {/* Desktop Horizontal Animated Flow Line */}
    <svg viewBox="0 0 48 16" className="hidden md:block w-12 h-4 overflow-visible">
      <line
        x1="0"
        y1="8"
        x2="40"
        y2="8"
        stroke={throttled ? '#f59e0b' : '#22d3ee'}
        strokeWidth="2.5"
        strokeLinecap="round"
        className={throttled ? 'vg-energy-throttled' : 'vg-energy-flow'}
      />
      <polygon
        points="38,3 47,8 38,13"
        fill={throttled ? '#f59e0b' : '#22d3ee'}
      />
    </svg>
    {/* Mobile Vertical Animated Flow Line */}
    <svg viewBox="0 0 16 28" className="md:hidden w-4 h-7 overflow-visible">
      <line
        x1="8"
        y1="0"
        x2="8"
        y2="21"
        stroke={throttled ? '#f59e0b' : '#22d3ee'}
        strokeWidth="2.5"
        strokeLinecap="round"
        className={throttled ? 'vg-energy-throttled' : 'vg-energy-flow'}
      />
      <polygon
        points="3,19 8,27 13,19"
        fill={throttled ? '#f59e0b' : '#22d3ee'}
      />
    </svg>
  </div>
);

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
  const rawMin = Math.min(chargerW || 999, cableW || 999, deviceMaxW || 999);
  const effectiveChainW = rawMin === 999 ? 0 : rawMin;
  const efficiencyPct = deviceMaxW > 0 ? Math.min(100, Math.round((effectiveChainW / deviceMaxW) * 100)) : 0;
  const cableBottleneck = chargerW > 60 && cableW > 0 && cableW < chargerW;

  return (
    <div className="space-y-7">
      {/* Header + Device Picker */}
      <section className="rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 tech-grid-bg shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/12 border border-cyan-500/30 text-[11px] font-mono-tech font-semibold text-cyan-800 dark:text-cyan-300">
              <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
              <span>VOLTGEAR COMPATIBILITY ENGINE</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mt-1">
              Tư vấn Combo Tối ưu & Kiểm tra Nghẽn cổ chai
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Phát hiện xung đột công suất (W), chuẩn sạc (PD/PPS/Qi2/MagSafe) và đầu cắm vật lý
              trước khi đặt hàng.
            </p>
          </div>

          <div className="shrink-0">
            <label htmlFor="advisor-device-select" className="block text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Thiết bị phân tích
            </label>
            <select
              id="advisor-device-select"
              value={selectedDeviceId}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-zinc-100 dark:bg-[#131926] border border-zinc-200 dark:border-white/15 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id} className="bg-white dark:bg-zinc-900">
                  {d.name} ({d.port_type} · {d.max_charging_watts}W)
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Section 1: Curated Combo Synergy Recommender */}
      <section className="rounded-3xl p-6 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 space-y-5 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-500" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
              Combo Gợi ý Theo Nhu cầu (Giảm 8% Bundle)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {USE_CASES.map((uc) => {
              const active = useCase === uc.id;
              return (
                <button
                  key={uc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setUseCase(uc.id)}
                  className={`p-3.5 rounded-2xl text-left border transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${
                    active
                      ? 'bg-cyan-500/12 border-cyan-500 text-cyan-800 dark:text-cyan-300 shadow-md shadow-cyan-500/10'
                      : 'bg-zinc-50 dark:bg-[#111726]/70 border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/35'
                  }`}
                >
                  <p className="text-xs font-bold">{uc.label}</p>
                  <p className="text-[11px] opacity-80 mt-0.5">{uc.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {loadingCombo || !combo ? (
          <div className="h-52 rounded-2xl shimmer-skeleton" />
        ) : (
          <div className="rounded-2xl p-5 bg-zinc-50 dark:bg-[#111726]/70 border border-zinc-200/80 dark:border-white/10 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <ScoreGaugeRing score={combo.synergy_score} size={74} strokeWidth={6} label="Sync" tone="emerald" />
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-tech font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      Synergy {combo.synergy_score}/100
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-tech">
                      {combo.products.length} phụ kiện đồng bộ
                    </span>
                  </div>
                  <h4 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                    {combo.title}
                  </h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
                    {combo.rationale}
                  </p>
                </div>
              </div>

              <div className="shrink-0 rounded-2xl p-4 bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/10 space-y-2 min-w-[270px] shadow-sm">
                <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span>Tổng giá lẻ</span>
                  <span className="font-mono-tech line-through">{formatVND(combo.total_vnd)}</span>
                </div>
                <div className="flex justify-between text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Ưu đãi Combo (-8%)</span>
                  <span className="font-mono-tech">
                    -<AnimatedNumber value={combo.bundle_discount_vnd} formatter={formatVND} />
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-base font-bold text-zinc-900 dark:text-white pt-2 border-t border-zinc-200 dark:border-white/10">
                  <span className="text-sm">Giá Combo</span>
                  <span className="font-mono-tech text-lg text-cyan-700 dark:text-cyan-300">
                    <AnimatedNumber value={combo.final_vnd} formatter={formatVND} />
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1.5">
                  <button
                    type="button"
                    onClick={() => onAddBundleToCart(combo.products)}
                    className="py-2 rounded-xl bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white text-[11px] font-semibold flex items-center justify-center gap-1 hover:bg-zinc-300/80 dark:hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Giỏ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCheckoutBundle(combo.products, 'apple_pay')}
                    className="py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-[11px] font-bold flex items-center justify-center gap-1 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    <AppleLogoSvg className="w-3 h-3" />
                    <span>Pay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCheckoutBundle(combo.products, 'google_pay')}
                    className="py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 text-white border border-zinc-700 text-[11px] font-bold flex items-center justify-center gap-1 hover:border-cyan-400 active:scale-95 transition-all cursor-pointer"
                  >
                    <GoogleLogoSvg className="w-3 h-3" />
                    <span>Pay</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {combo.products.map((p, idx) => {
                const st = compatibilityClasses(p.compatibility?.status);
                return (
                  <SpotlightCard
                    key={p.id}
                    style={{ '--stagger': idx } as React.CSSProperties}
                    className="vg-fade-up rounded-2xl p-3.5 bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/10 hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="rounded-xl bg-zinc-50 dark:bg-[#111726]/70 p-2 tech-grid-bg">
                        <HardwareSvg
                          category={p.category}
                          productId={p.id}
                          className="w-full h-24"
                        />
                      </div>
                      <h5 className="font-display text-xs font-bold text-zinc-900 dark:text-white mt-2.5 line-clamp-2">
                        {p.name}
                      </h5>
                    </div>
                    <div className="flex items-center justify-between gap-1 pt-1">
                      <span className="font-mono-tech text-xs font-bold text-cyan-700 dark:text-cyan-300">
                        {formatVND(p.price_vnd)}
                      </span>
                      {p.compatibility && (
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono-tech font-semibold border ${st.badge}`}
                        >
                          {p.compatibility.score}%
                        </span>
                      )}
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Custom Combo Synergy Lab & Animated Power/Data Flow Chain */}
      <section className="rounded-3xl p-6 bg-white dark:bg-[#0d111a] border border-zinc-200 dark:border-white/10 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-cyan-500 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                Phòng thí nghiệm Tự phối Combo (Power & Data Flow Chain)
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Thử chọn củ sạc 140W kết hợp với cáp 60W để xem dòng năng lượng bị nghẽn cổ chai theo thời gian thực.
              </p>
            </div>
          </div>
          {checkResult && (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-[#131926] border border-zinc-200 dark:border-white/12 self-start sm:self-auto">
              <Gauge className="w-4 h-4 text-cyan-500" aria-hidden="true" />
              <span className="text-xs font-semibold">Điểm đồng bộ:</span>
              <span
                className={`font-mono-tech text-sm font-bold ${
                  checkResult.synergy_score >= 85
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : checkResult.synergy_score >= 65
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                <AnimatedNumber value={checkResult.synergy_score} formatter={(v) => `${Math.round(v)}/100`} />
              </span>
            </div>
          )}
        </div>

        {/* 3-Slot Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#111726]/70 border border-zinc-200 dark:border-white/10 space-y-2">
            <label htmlFor="lab-charger" className="block text-[11px] font-mono-tech font-semibold uppercase text-zinc-500 dark:text-zinc-400">
              1. Nguồn sạc (Củ sạc GaN)
            </label>
            <select
              id="lab-charger"
              value={pickedCharger}
              onChange={(e) => setPickedCharger(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/15 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {chargers.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-zinc-900">
                  {c.name} ({String(c.specs.wattage ?? 0)}W)
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#111726]/70 border border-zinc-200 dark:border-white/10 space-y-2">
            <label htmlFor="lab-cable" className="block text-[11px] font-mono-tech font-semibold uppercase text-zinc-500 dark:text-zinc-400">
              2. Cáp truyền (Năng lượng & Data)
            </label>
            <select
              id="lab-cable"
              value={pickedCable}
              onChange={(e) => setPickedCable(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/15 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {cables.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-zinc-900">
                  {c.name} ({String(c.specs.wattage ?? 0)}W)
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#111726]/70 border border-zinc-200 dark:border-white/10 space-y-2">
            <label htmlFor="lab-extra" className="block text-[11px] font-mono-tech font-semibold uppercase text-zinc-500 dark:text-zinc-400">
              3. Pin dự phòng / Hub / Bảo vệ
            </label>
            <select
              id="lab-extra"
              value={pickedExtra}
              onChange={(e) => setPickedExtra(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white dark:bg-[#090d16] border border-zinc-200 dark:border-white/15 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {extras.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-zinc-900">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Animated Power & Data Flow Chain */}
        <div className="rounded-2xl p-5 sm:p-6 bg-[#06080d] text-white border border-white/12 tech-grid-bg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-mono-tech font-semibold uppercase tracking-widest text-cyan-400">
              Chuỗi Truyền tải Năng lượng & Tín hiệu (Live Flow Chain)
            </p>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech font-bold border ${
                cableBottleneck
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full vg-led-blink ${
                  cableBottleneck ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                aria-hidden="true"
              />
              {cableBottleneck ? 'PHÁT HIỆN NGHẼN CỔ CHAI' : 'DÒNG ĐIỆN TỐI ƯU'}
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-1">
            {/* Node 1: Charger */}
            <div className="flex-1 min-w-0 p-3.5 rounded-xl bg-[#0d111a] border border-white/12">
              <p className="text-[10px] font-mono-tech text-zinc-400 uppercase">Nguồn sạc</p>
              <p className="text-xs font-bold mt-0.5 truncate">{chargerObj?.name ?? '—'}</p>
              <p className="text-sm font-mono-tech font-bold text-cyan-400 mt-1.5">
                Xuất: <AnimatedNumber value={chargerW} formatter={(v) => `${Math.round(v)}W`} />
              </p>
            </div>

            <FlowConnector throttled={cableBottleneck} />

            {/* Node 2: Cable */}
            <div
              className={`flex-1 min-w-0 p-3.5 rounded-xl border transition-colors ${
                cableBottleneck
                  ? 'bg-amber-950/40 border-amber-500/60 shadow-lg shadow-amber-500/10'
                  : 'bg-[#0d111a] border-white/12'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-[10px] font-mono-tech text-zinc-400 uppercase">Cáp truyền</p>
                {cableBottleneck && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-300 text-[9px] font-mono-tech font-bold">
                    NGHẼN
                  </span>
                )}
              </div>
              <p className="text-xs font-bold mt-0.5 truncate">{cableObj?.name ?? '—'}</p>
              <p
                className={`text-sm font-mono-tech font-bold mt-1.5 ${
                  cableBottleneck ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                Giới hạn: <AnimatedNumber value={cableW} formatter={(v) => `${Math.round(v)}W`} />
              </p>
            </div>

            <FlowConnector throttled={cableBottleneck} />

            {/* Node 3: Extra */}
            <div className="flex-1 min-w-0 p-3.5 rounded-xl bg-[#0d111a] border border-white/12">
              <p className="text-[10px] font-mono-tech text-zinc-400 uppercase">Phụ kiện bổ sung</p>
              <p className="text-xs font-bold mt-0.5 truncate">{extraObj?.name ?? '—'}</p>
              <p className="text-xs font-mono-tech text-zinc-300 mt-1.5 truncate">
                {String(extraObj?.specs.ports ?? 'Tương thích')}
              </p>
            </div>

            <FlowConnector throttled={cableBottleneck} />

            {/* Node 4: Target Device */}
            <div className="flex-1 min-w-0 p-3.5 rounded-xl bg-cyan-950/35 border border-cyan-500/45 space-y-1.5">
              <p className="text-[10px] font-mono-tech text-cyan-300 uppercase">Thiết bị đích</p>
              <p className="text-xs font-bold truncate">{deviceObj?.name ?? '—'}</p>
              <p className="text-sm font-mono-tech font-bold text-emerald-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  ~<AnimatedNumber value={effectiveChainW} formatter={(v) => `${Math.round(v)}W`} /> / {deviceMaxW}W
                </span>
              </p>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-transform duration-500 ease-out origin-left ${
                    cableBottleneck
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                      : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                  }`}
                  style={{ transform: `scaleX(${efficiencyPct / 100})` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottlenecks & Recommendations Output */}
        {checking ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-24 rounded-2xl shimmer-skeleton" />
            <div className="h-24 rounded-2xl shimmer-skeleton" />
          </div>
        ) : (
          checkResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-amber-500/8 border border-amber-500/30 space-y-2">
                <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Cảnh báo Nghẽn cổ chai & Xung đột ({checkResult.combo_bottlenecks.length})</span>
                </h4>
                {checkResult.combo_bottlenecks.length === 0 ? (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Không phát hiện điểm nghẽn nào trong chuỗi phụ kiện này!</span>
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {checkResult.combo_bottlenecks.map((b, i) => (
                      <li key={i} className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-500/30 space-y-2">
                <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Khuyến nghị Tối ưu hóa</span>
                </h4>
                {checkResult.combo_recommendations.length === 0 ? (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Chuỗi phụ kiện đã đạt trạng thái ổn định.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {checkResult.combo_recommendations.map((r, i) => (
                      <li key={i} className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" aria-hidden="true" />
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
