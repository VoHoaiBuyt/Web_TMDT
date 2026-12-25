import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ShieldCheck, X, Zap } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CompareDock, CompareMatrixView } from './components/CompareDockAndMatrix';
import { CompatibilityAdvisorView } from './components/CompatibilityAdvisorView';
import { Navbar, type NavTab } from './components/Navbar';
import { OneTapCheckoutModal } from './components/OneTapCheckoutModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SecurityArchitectureView } from './components/SecurityArchitectureView';
import { FALLBACK_DEVICES, FALLBACK_PRODUCTS } from './data/fallbackData';
import { fetchDevices, fetchProductDetail, fetchProducts } from './services/api';
import type { CartItem, Device, Product, WalletType } from './types/api';

interface ToastState {
  id: number;
  message: string;
}

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<NavTab>('catalog');
  const [xrayEnabled, setXrayEnabled] = useState<boolean>(true);

  const [devices, setDevices] = useState<Device[]>(FALLBACK_DEVICES);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('macbook-pro-16-m4');
  const [isOfflineFallback, setIsOfflineFallback] = useState<boolean>(false);

  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [allProductsForRefs, setAllProductsForRefs] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);

  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('rating');
  const [onlyFullCompat, setOnlyFullCompat] = useState<boolean>(false);

  const [compareIds, setCompareIds] = useState<string[]>([
    'charger-gan-140w-pro',
    'cable-usb4-240w-oled',
  ]);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const [cart, setCart] = useState<CartItem[]>([
    { product: FALLBACK_PRODUCTS[0], quantity: 1 },
    { product: FALLBACK_PRODUCTS[3], quantity: 1 },
  ]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);
  const [checkoutWallet, setCheckoutWallet] = useState<WalletType>('apple_pay');
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Apply dark class & update theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (theme === 'dark') {
      root.classList.add('dark');
      meta?.setAttribute('content', '#06080d');
    } else {
      root.classList.remove('dark');
      meta?.setAttribute('content', '#f4f6fa');
    }
  }, [theme]);

  const showToast = (message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ id, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Load devices on mount
  useEffect(() => {
    let active = true;
    fetchDevices().then((res) => {
      if (!active) return;
      setDevices(res.data);
      setIsOfflineFallback(res.fromFallback);
      if (res.data.length > 0 && !res.data.some((d) => d.id === selectedDeviceId)) {
        setSelectedDeviceId(res.data[0].id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Load full catalog enriched with selectedDeviceId (for Compare/Advisor/Cart references)
  useEffect(() => {
    let active = true;
    fetchProducts({ device_id: selectedDeviceId }).then((res) => {
      if (!active) return;
      setAllProductsForRefs(res.data);
      setIsOfflineFallback(res.fromFallback);
      setCart((prev) =>
        prev.map((item) => {
          const fresh = res.data.find((p) => p.id === item.product.id);
          return fresh ? { ...item, product: fresh } : item;
        })
      );
    });
    return () => {
      active = false;
    };
  }, [selectedDeviceId]);

  // Load filtered catalog
  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    fetchProducts({
      category: category === 'all' ? undefined : category,
      search,
      device_id: selectedDeviceId,
    }).then((res) => {
      if (!active) return;
      setProducts(res.data);
      setIsOfflineFallback(res.fromFallback);
      setLoadingProducts(false);
    });
    return () => {
      active = false;
    };
  }, [category, search, selectedDeviceId]);

  const selectedDevice = useMemo(
    () => devices.find((d) => d.id === selectedDeviceId),
    [devices, selectedDeviceId]
  );

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => allProductsForRefs.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [compareIds, allProductsForRefs]
  );

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        showToast('Tối đa 4 sản phẩm trong bảng so sánh.');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleOpenProduct = async (product: Product) => {
    setDetailProduct(product);
    const res = await fetchProductDetail(product.id, selectedDeviceId);
    if (res.data) {
      setDetailProduct(res.data);
    }
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((it) => it.product.id === product.id);
      if (existing) {
        return prev.map((it) =>
          it.product.id === product.id ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
  };

  const handleAddBundleToCart = (bundleProducts: Product[]) => {
    setCart((prev) => {
      const next = [...prev];
      for (const p of bundleProducts) {
        const idx = next.findIndex((it) => it.product.id === p.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({ product: p, quantity: 1 });
        }
      }
      return next;
    });
    showToast(`Đã thêm combo ${bundleProducts.length} phụ kiện vào giỏ hàng`);
    setCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) =>
          it.product.id === productId ? { ...it, quantity: it.quantity + delta } : it
        )
        .filter((it) => it.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((it) => it.product.id !== productId));
  };

  const handleExpressCheckoutProduct = (product: Product, wallet: WalletType) => {
    setCheckoutItems([{ product, quantity: 1 }]);
    setCheckoutWallet(wallet);
    setDetailProduct(null);
    setCheckoutOpen(true);
  };

  const handleExpressCheckoutBundle = (bundleProducts: Product[], wallet: WalletType) => {
    setCheckoutItems(bundleProducts.map((product) => ({ product, quantity: 1 })));
    setCheckoutWallet(wallet);
    setCheckoutOpen(true);
  };

  const handleCartCheckout = (wallet: WalletType) => {
    if (cart.length === 0) return;
    setCheckoutItems(cart);
    setCheckoutWallet(wallet);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const cartCount = cart.reduce((s, it) => s + it.quantity, 0);

  return (
    <div className="min-h-dvh flex flex-col text-[var(--vg-text)]">
      {/* Skip to main content for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-cyan-500 focus:text-zinc-950 focus:font-bold focus:text-xs focus:shadow-lg"
      >
        Chuyển tới nội dung chính
      </a>

      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        devices={devices}
        selectedDeviceId={selectedDeviceId}
        onSelectDevice={setSelectedDeviceId}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        xrayEnabled={xrayEnabled}
        onToggleXray={() => setXrayEnabled((v) => !v)}
        cartCount={cartCount}
        compareCount={compareIds.length}
        onOpenCart={() => setCartOpen(true)}
        isOfflineFallback={isOfflineFallback}
      />

      <main
        id="main-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24"
      >
        <div key={activeTab} className="vg-tab-enter">
          {activeTab === 'catalog' && (
            <CatalogView
              products={products}
              loading={loadingProducts}
              selectedDevice={selectedDevice}
              category={category}
              onCategoryChange={setCategory}
              search={search}
              onSearchChange={setSearch}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onlyFullCompat={onlyFullCompat}
              onToggleOnlyFullCompat={() => setOnlyFullCompat((v) => !v)}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onOpenProduct={handleOpenProduct}
              onAddToCart={handleAddToCart}
              onExpressCheckout={handleExpressCheckoutProduct}
              onGoToAdvisor={() => setActiveTab('advisor')}
            />
          )}

          {activeTab === 'compare' && (
            <CompareMatrixView
              compareProducts={compareProducts}
              allProducts={allProductsForRefs}
              selectedDevice={selectedDevice}
              onToggleCompare={handleToggleCompare}
              onAddToCart={handleAddToCart}
              onExpressCheckout={handleExpressCheckoutProduct}
              onBackToCatalog={() => setActiveTab('catalog')}
            />
          )}

          {activeTab === 'advisor' && (
            <CompatibilityAdvisorView
              devices={devices}
              selectedDeviceId={selectedDeviceId}
              onSelectDevice={setSelectedDeviceId}
              products={allProductsForRefs}
              onAddBundleToCart={handleAddBundleToCart}
              onCheckoutBundle={handleExpressCheckoutBundle}
            />
          )}

          {activeTab === 'security' && <SecurityArchitectureView />}
        </div>
      </main>

      {/* Precision Footer */}
      <footer className="border-t border-zinc-200/80 dark:border-white/10 bg-white/60 dark:bg-[#090d16]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-400">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan-400 to-sky-600 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-zinc-950 fill-zinc-950" aria-hidden="true" />
            </span>
            <span className="font-display font-bold text-zinc-900 dark:text-white tracking-tight">
              VOLTGEAR VN
            </span>
            <span className="text-zinc-400 dark:text-zinc-600">·</span>
            <span>Phụ kiện GaN III & Thanh toán Một chạm EMVCo</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Sản phẩm
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('compare')}
              className="hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              So sánh thông số
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('advisor')}
              className="hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Tư vấn tương thích
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="inline-flex items-center gap-1 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
              <span>Kiến trúc Bảo mật</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Sticky Compare Dock on Catalog tab */}
      {activeTab === 'catalog' && (
        <CompareDock
          products={compareProducts}
          onRemove={handleToggleCompare}
          onClear={() => setCompareIds([])}
          onOpenMatrix={() => setActiveTab('compare')}
        />
      )}

      {/* Bento Product Detail Modal */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          selectedDevice={selectedDevice}
          inCompare={compareIds.includes(detailProduct.id)}
          onToggleCompare={handleToggleCompare}
          onAddToCart={handleAddToCart}
          onExpressCheckout={handleExpressCheckoutProduct}
          onClose={() => setDetailProduct(null)}
        />
      )}

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        selectedDevice={selectedDevice}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleCartCheckout}
      />

      {/* One-Tap Apple Pay / Google Pay + Security X-Ray Modal */}
      <OneTapCheckoutModal
        open={checkoutOpen}
        initialWallet={checkoutWallet}
        items={checkoutItems}
        deviceId={selectedDeviceId}
        xrayEnabled={xrayEnabled}
        onToggleXray={() => setXrayEnabled((v) => !v)}
        onClose={() => setCheckoutOpen(false)}
        onSuccessOrder={(orderId) =>
          showToast(`Thanh toán thành công! Mã đơn hàng: ${orderId}`)
        }
      />

      {/* Accessible Toast Notification with Countdown Progress Bar */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="vg-toast-in fixed top-20 right-4 sm:right-6 z-50 max-w-sm rounded-2xl bg-zinc-900/95 dark:bg-zinc-100/95 text-white dark:text-zinc-950 text-xs font-semibold shadow-2xl border border-cyan-500/40 overflow-hidden backdrop-blur-md"
        >
          <div className="flex items-center gap-2.5 pl-4 pr-2.5 py-3">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 dark:text-cyan-600 shrink-0" aria-hidden="true" />
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Đóng thông báo"
              className="p-1 rounded-lg opacity-70 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="h-0.5 w-full bg-white/10 dark:bg-zinc-950/10">
            <div className="vg-toast-progress h-full w-full bg-cyan-400 dark:bg-cyan-600" />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
