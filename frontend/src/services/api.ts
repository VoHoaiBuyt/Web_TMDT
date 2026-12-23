import {
  FALLBACK_DEVICES,
  FALLBACK_PRODUCTS,
  FALLBACK_SECURITY_COMPARISON,
  buildLocalComboRecommendation,
  buildLocalCompatibilityCheck,
  createLocalAuthorize,
  createLocalSession,
  evaluateLocalCompatibility,
} from '../data/fallbackData';
import type {
  AttackSimulation,
  BiometricMethod,
  CartItemInput,
  CompatibilityCheckResponse,
  Device,
  OneTapAuthorizeResponse,
  OneTapSessionResponse,
  Product,
  RecommendComboResponse,
  SecurityComparisonResponse,
  UseCaseType,
  WalletType,
} from '../types/api';

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/+$/, '') || '/api';

// Keeps local session copies in case backend is offline during One-Tap demo
const localSessionCache = new Map<string, OneTapSessionResponse>();

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      throw new Error(`Unexpected content-type: ${contentType || 'none'}`);
    }
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timeout);
  }
}

export interface ApiResult<T> {
  data: T;
  fromFallback: boolean;
}

export async function fetchDevices(): Promise<ApiResult<Device[]>> {
  try {
    const data = await requestJson<Device[]>('/devices');
    if (!Array.isArray(data)) {
      throw new Error('Invalid devices response');
    }
    return { data, fromFallback: false };
  } catch {
    return { data: FALLBACK_DEVICES, fromFallback: true };
  }
}

export async function fetchProducts(params: {
  category?: string;
  search?: string;
  device_id?: string | null;
}): Promise<ApiResult<Product[]>> {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params.search && params.search.trim() !== '') {
    query.set('search', params.search.trim());
  }
  if (params.device_id) {
    query.set('device_id', params.device_id);
  }
  const qs = query.toString() ? `?${query.toString()}` : '';

  try {
    const data = await requestJson<Product[]>(`/products${qs}`);
    if (!Array.isArray(data)) {
      throw new Error('Invalid products response');
    }
    return { data, fromFallback: false };
  } catch {
    const device = params.device_id
      ? FALLBACK_DEVICES.find((d) => d.id === params.device_id)
      : undefined;
    const filtered = FALLBACK_PRODUCTS.filter((p) => {
      if (params.category && params.category !== 'all' && p.category !== params.category) {
        return false;
      }
      if (params.search && params.search.trim() !== '') {
        const q = params.search.trim().toLowerCase();
        const hay = `${p.name} ${p.tagline} ${p.brand} ${JSON.stringify(p.specs)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).map((p) => ({
      ...p,
      compatibility: device ? evaluateLocalCompatibility(device, p) : null,
    }));
    return { data: filtered, fromFallback: true };
  }
}

export async function fetchProductDetail(
  productId: string,
  deviceId?: string | null
): Promise<ApiResult<Product | null>> {
  const qs = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : '';
  try {
    const data = await requestJson<Product>(`/products/${encodeURIComponent(productId)}${qs}`);
    return { data, fromFallback: false };
  } catch {
    const found = FALLBACK_PRODUCTS.find((p) => p.id === productId);
    if (!found) return { data: null, fromFallback: true };
    const device = deviceId ? FALLBACK_DEVICES.find((d) => d.id === deviceId) : undefined;
    return {
      data: {
        ...found,
        compatibility: device ? evaluateLocalCompatibility(device, found) : null,
      },
      fromFallback: true,
    };
  }
}

export async function checkCompatibility(
  deviceId: string,
  productIds: string[]
): Promise<ApiResult<CompatibilityCheckResponse>> {
  try {
    const data = await requestJson<CompatibilityCheckResponse>('/compatibility/check', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId, product_ids: productIds }),
    });
    return { data, fromFallback: false };
  } catch {
    return {
      data: buildLocalCompatibilityCheck(deviceId, productIds),
      fromFallback: true,
    };
  }
}

export async function recommendCombo(
  deviceId: string,
  useCase: UseCaseType
): Promise<ApiResult<RecommendComboResponse>> {
  try {
    const data = await requestJson<RecommendComboResponse>('/compatibility/recommend-combo', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId, use_case: useCase }),
    });
    return { data, fromFallback: false };
  } catch {
    return {
      data: buildLocalComboRecommendation(deviceId, useCase),
      fromFallback: true,
    };
  }
}

export async function createOneTapSession(payload: {
  wallet_type: WalletType;
  items: CartItemInput[];
  device_id?: string | null;
}): Promise<ApiResult<OneTapSessionResponse>> {
  try {
    const data = await requestJson<OneTapSessionResponse>('/payments/one-tap/session', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    localSessionCache.set(data.session_id, data);
    return { data, fromFallback: false };
  } catch {
    const fallback = createLocalSession(payload.wallet_type, payload.items);
    localSessionCache.set(fallback.session_id, fallback);
    return { data: fallback, fromFallback: true };
  }
}

export async function authorizeOneTapPayment(payload: {
  session_id: string;
  wallet_type: WalletType;
  biometric_method: BiometricMethod;
  simulate_attack: AttackSimulation;
}): Promise<ApiResult<OneTapAuthorizeResponse>> {
  try {
    const data = await requestJson<OneTapAuthorizeResponse>('/payments/one-tap/authorize', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { data, fromFallback: false };
  } catch {
    const session =
      localSessionCache.get(payload.session_id) ??
      createLocalSession(payload.wallet_type, [{ product_id: 'charger-gan-140w-pro', quantity: 1 }]);
    return {
      data: createLocalAuthorize(session, payload.biometric_method, payload.simulate_attack),
      fromFallback: true,
    };
  }
}

export async function fetchSecurityComparison(): Promise<ApiResult<SecurityComparisonResponse>> {
  try {
    const data = await requestJson<SecurityComparisonResponse>('/payments/security-comparison');
    return { data, fromFallback: false };
  } catch {
    return { data: FALLBACK_SECURITY_COMPARISON, fromFallback: true };
  }
}
