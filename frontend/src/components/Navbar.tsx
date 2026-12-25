import React from 'react';
import {
  Cpu,
  Layers,
  Moon,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sun,
  Zap,
} from 'lucide-react';
import type { Device } from '../types/api';
import { SlidingPillNav } from './MotionPrimitives';

export type NavTab = 'catalog' | 'compare' | 'advisor' | 'security';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  devices: Device[];
  selectedDeviceId: string;
  onSelectDevice: (id: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  xrayEnabled: boolean;
  onToggleXray: () => void;
  cartCount: number;
  compareCount: number;
  onOpenCart: () => void;
  isOfflineFallback: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  devices,
  selectedDeviceId,
  onSelectDevice,
  theme,
  onToggleTheme,
  xrayEnabled,
  onToggleXray,
  cartCount,
  compareCount,
  onOpenCart,
  isOfflineFallback,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'catalog', label: 'Sản phẩm', icon: <Layers className="w-3.5 h-3.5" /> },
    {
      id: 'compare',
      label: 'So sánh thông số',
      icon: <Scale className="w-3.5 h-3.5" />,
      badge: compareCount > 0 ? compareCount : undefined,
    },
    { id: 'advisor', label: 'Tư vấn tương thích', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'security', label: 'Kiến trúc Bảo mật', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ];

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-zinc-200/80 dark:border-white/10">
      {/* Subtle cyan specular bottom hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-500/45 to-transparent"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('catalog')}
            className="flex items-center gap-2.5 group shrink-0 cursor-pointer"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <Zap className="w-5 h-5 text-zinc-950 fill-zinc-950" aria-hidden="true" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold tracking-tight text-base text-zinc-900 dark:text-white">
                  VOLTGEAR
                </span>
                <span className="text-[10px] font-mono-tech uppercase px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 font-semibold">
                  VN
                </span>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 hidden sm:flex items-center gap-1.5 leading-none mt-0.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOfflineFallback ? 'bg-amber-500' : 'bg-emerald-500 vg-led-blink'
                  }`}
                  aria-hidden="true"
                />
                <span>{isOfflineFallback ? 'Dữ liệu cục bộ' : 'API Live · FastAPI'}</span>
              </p>
            </div>
          </button>

          {/* Desktop Sliding Pill Navigation */}
          <div className="hidden lg:block">
            <SlidingPillNav
              ariaLabel="Điều hướng chính"
              value={activeTab}
              onChange={(id) => onTabChange(id as NavTab)}
              options={navItems}
            />
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Persistent My Device Telemetry Capsule */}
            <div className="hidden md:flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-xl bg-zinc-100/90 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 transition-colors hover:border-cyan-500/40">
              <Smartphone
                className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0"
                aria-hidden="true"
              />
              <span className="text-[11px] text-zinc-600 dark:text-zinc-400 whitespace-nowrap hidden xl:inline">
                Thiết bị:
              </span>
              <select
                aria-label="Thiết bị của tôi"
                value={selectedDeviceId}
                onChange={(e) => onSelectDevice(e.target.value)}
                className="bg-transparent text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer max-w-[148px] truncate"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id} className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
                    {d.name} ({d.max_charging_watts}W)
                  </option>
                ))}
              </select>
              {selectedDevice && (
                <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-mono-tech text-[10px] font-bold">
                  {selectedDevice.max_charging_watts}W
                </span>
              )}
            </div>

            {/* Security X-Ray Toggle */}
            <button
              type="button"
              onClick={onToggleXray}
              aria-pressed={xrayEnabled}
              title="Bật/Tắt Security X-Ray khi thanh toán Một chạm"
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 active:scale-95 cursor-pointer ${
                xrayEnabled
                  ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                  : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10 hover:border-cyan-500/30'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  xrayEnabled ? 'bg-cyan-500 vg-led-blink' : 'bg-zinc-400'
                }`}
                aria-hidden="true"
              />
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">X-Ray</span>
              <span className="font-mono-tech text-[10px] font-bold">
                {xrayEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Dark/Light Theme Toggle with icon rotation */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
              className="relative w-9 h-9 rounded-xl bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-300 transition-all duration-200 active:scale-95 flex items-center justify-center cursor-pointer overflow-hidden"
            >
              <Sun
                className={`w-4 h-4 absolute transition-all duration-300 ${
                  theme === 'dark' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
                }`}
                aria-hidden="true"
              />
              <Moon
                className={`w-4 h-4 absolute transition-all duration-300 ${
                  theme === 'light' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-90 scale-50'
                }`}
                aria-hidden="true"
              />
            </button>

            {/* Cart Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Mở giỏ hàng (${cartCount} sản phẩm)`}
              className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold hover:opacity-90 active:scale-95 transition-all duration-150 cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              <span
                key={cartCount}
                className="vg-badge-pop font-mono-tech px-1.5 py-0.5 rounded-md bg-cyan-500 text-zinc-950 text-[11px] font-bold leading-none"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav + Device Picker Row */}
        <div className="lg:hidden pb-3 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/40'
                      : 'text-zinc-600 dark:text-zinc-400 bg-zinc-100/80 dark:bg-white/[0.04] border-transparent'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 rounded-full text-[10px] font-mono-tech bg-cyan-500 text-zinc-950 font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="md:hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-100/90 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10">
            <Smartphone className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span className="text-[11px] text-zinc-600 dark:text-zinc-400">Thiết bị:</span>
            <select
              aria-label="Thiết bị của tôi"
              value={selectedDeviceId}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="bg-transparent text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex-1 focus:outline-none min-w-0 truncate"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id} className="bg-white dark:bg-zinc-900">
                  {d.name} ({d.max_charging_watts}W)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
