export type CompatibilityStatus = 'full' | 'partial' | 'incompatible';

export type UseCaseType = 'all-in-one' | 'travel' | 'desk-pro' | 'fast-charge';

export type WalletType = 'apple_pay' | 'google_pay';

export type BiometricMethod = 'face_id' | 'touch_id' | 'android_biometric_prompt';

export type AttackSimulation =
  | 'none'
  | 'replay_cryptogram'
  | 'stolen_dpan_wrong_domain';

export type ProductCategory =
  | 'charger'
  | 'cable'
  | 'powerbank'
  | 'hub'
  | 'protection';

export interface Device {
  id: string;
  name: string;
  brand: string;
  category: string;
  port_type: string;
  max_charging_watts: number;
  protocols: string[];
  supports_pd?: boolean;
  supports_pps?: boolean;
  supports_magsafe?: boolean;
  supports_qi2?: boolean;
  supports_thunderbolt?: boolean;
  supports_usb4?: boolean;
  supports_display_out?: boolean;
  notes: string;
}

export interface PowerPortAllocation {
  port: string;
  watts: number;
  protocol?: string;
}

export interface PowerDistributionScenario {
  scenario: string;
  ports: PowerPortAllocation[];
}

export interface CompatibilityResult {
  product_id: string;
  status: CompatibilityStatus;
  label: string;
  score: number;
  max_supported_watts: number | null;
  bottlenecks: string[];
  reasons: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price_vnd: number;
  original_price_vnd?: number | null;
  tagline: string;
  badge?: string | null;
  rating: number;
  stock: number;
  specs: Record<string, string | number | boolean | string[]>;
  power_distribution?: PowerDistributionScenario[] | null;
  highlights: string[];
  compatibility?: CompatibilityResult | null;
}

export interface CompatibilityCheckResponse {
  device: Device;
  items: CompatibilityResult[];
  synergy_score: number;
  combo_bottlenecks: string[];
  combo_recommendations: string[];
}

export interface RecommendComboResponse {
  device: Device;
  use_case: UseCaseType;
  title: string;
  rationale: string;
  products: Product[];
  synergy_score: number;
  total_vnd: number;
  bundle_discount_vnd: number;
  final_vnd: number;
}

export interface CartItemInput {
  product_id: string;
  quantity: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface WalletProfile {
  card_network: string;
  card_label: string;
  fpan_last4: string;
  dpan_preview: string;
  shipping_name: string;
  shipping_address: string;
  email: string;
  phone: string;
}

export interface HardwareSecurityInfo {
  module: string;
  biometric_label: string;
  token_storage: string;
}

export interface OneTapSessionResponse {
  session_id: string;
  wallet_type: WalletType;
  merchant_name: string;
  merchant_domain: string;
  nonce: string;
  currency: string;
  subtotal_vnd: number;
  shipping_vnd: number;
  total_vnd: number;
  wallet_profile: WalletProfile;
  hardware_security: HardwareSecurityInfo;
}

export interface TokenizationPayload {
  fpan_masked: string;
  fpan_exposed_to_merchant: boolean;
  dpan_token: string;
  token_requestor_id: string;
  cryptogram_tavv: string;
  eci: string;
  merchant_domain_bound: string;
  hardware_root: string;
  biometric_assertion: string;
}

export interface TokenizationStepTrace {
  step: number;
  title: string;
  actor: string;
  latency_ms: number;
  status: 'ok' | 'blocked';
  summary: string;
  data_visible: Record<string, string | number | boolean>;
  data_hidden: string[];
}

export interface UxMetrics {
  typed_fields: number;
  traditional_fields: number;
  elapsed_seconds: number;
  traditional_seconds: number;
  steps_count: number;
  traditional_steps: number;
}

export interface OneTapAuthorizeResponse {
  order_id: string | null;
  status: 'approved' | 'rejected_security';
  status_message: string;
  timestamp: string;
  wallet_type: WalletType;
  total_vnd: number;
  tokenization_payload: TokenizationPayload;
  steps_trace: TokenizationStepTrace[];
  ux_metrics: UxMetrics;
}

export interface SecurityComparisonCriteria {
  criterion: string;
  apple_pay: string;
  google_pay: string;
  category?: string;
}

export interface WalletSecurityCard {
  name: string;
  hardware_module: string;
  key_storage: string;
  biometric_auth: string;
  cryptogram_mechanism: string;
  offline_nfc: string;
  browser_os_scope: string;
  pci_dss_scope: string;
}

export interface EmvcoLayerItem {
  attack: string;
  title: string;
  mechanism: string;
  description: string;
}

export interface SecurityComparisonResponse {
  title?: string;
  summary?: string;
  wallets?: {
    apple_pay: WalletSecurityCard;
    google_pay: WalletSecurityCard;
  };
  comparison_matrix?: SecurityComparisonCriteria[];
  ux_benchmark?: {
    one_tap: {
      label: string;
      typed_fields: number;
      steps: number;
      avg_seconds: number;
      mobile_conversion_lift_pct: number;
    };
    traditional_form: {
      label: string;
      typed_fields: number;
      steps: number;
      avg_seconds: number;
      cart_abandonment_pct: number;
    };
  };
  emvco_layers?: EmvcoLayerItem[];
}
