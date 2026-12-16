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
    { id: 'catalog', label: 'Sản phẩm', icon: <Layers className="w-4 h-4" /> },
    {
      id: 'compare',
      label: 'So sánh thông số',
      icon: <Scale className="w-4 h-4" />,
      badge: compareCount > 0 ? compareCount : undefined,
    },
    { id: 'advisor', label: 'Tư vấn tương thích', icon: <Cpu className="w-4 h-4" /> },
    { id: 'security', label: 'Kiến trúc Bảo mật', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-zinc-200/80 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('catalog')}
            className="flex items-center gap-2.5 group shrink-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Zap className="w-5 h-5 text-zinc-950 fill-zinc-950" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-base text-zinc-900 dark:text-white">
                  VOLTGEAR
                </span>
                <span className="text-[10px] font-mono-tech uppercase px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                  VN
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block">
                {isOfflineFallback ? 'Chế độ dữ liệu cục bộ' : 'API Live · FastAPI'}
              </p>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-zinc-100/80 dark:bg-white/5 p-1 rounded-xl border border-zinc-200/70 dark:border-white/10">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-zinc-900 text-cyan-600 dark:text-cyan-300 shadow-sm border border-zinc-200/80 dark:border-cyan-500/30'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono-tech bg-cyan-500 text-zinc-950 font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Persistent My Device Selector */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10">
              <Smartphone className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                Thiết bị của tôi:
              </span>
              <select
                aria-label="Thiết bị của tôi"
                value={selectedDeviceId}
                onChange={(e) => onSelectDevice(e.target.value)}
                className="bg-transparent text-xs font-semibold text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer max-w-[165px] truncate"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id} className="bg-white dark:bg-zinc-900">
                    {d.name} ({d.max_charging_watts}W)
                  </option>
                ))}
              </select>
            </div>

            {/* Security X-Ray Toggle */}
            <button
              type="button"
              onClick={onToggleXray}
              title="Bật/Tắt Security X-Ray khi thanh toán Một chạm"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                xrayEnabled
                  ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                  : 'bg-zinc-100 dark:bg-white/5 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-white/10'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">X-Ray</span>
              <span className="font-mono-tech text-[10px] font-bold">
                {xrayEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Dark/Light Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Chuyển giao diện Sáng / Tối"
              className="p-2 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Cart Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Mở giỏ hàng"
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              <span className="font-mono-tech px-1.5 py-0.5 rounded-md bg-cyan-500 text-zinc-950 text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav + Device Picker Row */}
        <div className="lg:hidden pb-2.5 flex flex-col gap-2">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30'
                      : 'text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/5'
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
          <div className="md:hidden flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10">
            <Smartphone className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Thiết bị:</span>
            <select
              value={selectedDeviceId}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="bg-transparent text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex-1 focus:outline-none"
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
