import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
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
  const [toast, setToast] = useState<string | null>(null);

  // Apply dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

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
      // Sync cart product compatibility references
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
    <div className="min-h-screen flex flex-col bg-[var(--vg-bg)] text-[var(--vg-text)]">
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-28">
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
      </main>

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

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold shadow-2xl border border-cyan-500/40">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 dark:text-cyan-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
