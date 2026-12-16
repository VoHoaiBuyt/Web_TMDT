"""Pydantic schemas for the VOLTGEAR FastAPI backend."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


CompatStatus = Literal["full", "partial", "incompatible"]
CompatLabel = Literal["Tương thích 100%", "Có giới hạn", "Không tương thích"]
UseCaseType = Literal["all-in-one", "travel", "desk-pro", "fast-charge"]
ProductCategory = Literal["charger", "cable", "powerbank", "hub", "protection"]
WalletType = Literal["apple_pay", "google_pay"]
BiometricMethod = Literal["face_id", "touch_id", "android_biometric_prompt"]
SimulateAttackType = Literal["none", "replay_cryptogram", "stolen_dpan_wrong_domain"]


class Device(BaseModel):
    """Represents a user device supported by the compatibility engine."""

    id: str
    name: str
    brand: str
    category: Literal["smartphone", "laptop", "tablet", "handheld"]
    port_type: str
    max_charging_watts: int
    supports_pd: bool
    supports_pps: bool
    supports_magsafe: bool
    supports_qi2: bool
    supports_thunderbolt: bool
    supports_usb4: bool
    supports_display_out: bool
    protocols: list[str]
    notes: str


class PortWattage(BaseModel):
    """Single port power allocation inside a power distribution scenario."""

    port: str
    watts: int | float


class PowerDistributionScenario(BaseModel):
    """Multi-port power split scenario for GaN chargers and powerbanks."""

    scenario: str
    ports: list[PortWattage]


class CompatibilityResult(BaseModel):
    """Per-product compatibility evaluation against a specific device."""

    product_id: str
    status: CompatStatus
    label: CompatLabel
    score: int = Field(ge=0, le=100)
    max_supported_watts: int = Field(ge=0)
    bottlenecks: list[str]
    reasons: list[str]


class Product(BaseModel):
    """Tech accessory item in the VOLTGEAR catalog."""

    id: str
    name: str
    brand: str
    category: ProductCategory
    price_vnd: int
    original_price_vnd: int
    tagline: str
    badge: str | None = None
    rating: float = Field(ge=0.0, le=5.0)
    stock: int = Field(ge=0)
    specs: dict[str, Any]
    power_distribution: list[PowerDistributionScenario] | None = None
    highlights: list[str]


class ProductWithCompat(Product):
    """Product enriched with optional compatibility result for a selected device."""

    compatibility: CompatibilityResult | None = None


class CompatibilityCheckRequest(BaseModel):
    """Request payload for checking a device against multiple accessories."""

    device_id: str
    product_ids: list[str] = Field(min_length=1)


class CompatibilityCheckResponse(BaseModel):
    """Combo compatibility and cross-item bottleneck analysis."""

    device: Device
    items: list[CompatibilityResult]
    synergy_score: int = Field(ge=0, le=100)
    combo_bottlenecks: list[str]
    combo_recommendations: list[str]


class RecommendComboRequest(BaseModel):
    """Request payload for curated accessory bundle recommendation."""

    device_id: str
    use_case: UseCaseType


class RecommendComboResponse(BaseModel):
    """Curated accessory bundle tailored to a device and use case."""

    device: Device
    use_case: UseCaseType
    title: str
    rationale: str
    products: list[ProductWithCompat]
    synergy_score: int = Field(ge=0, le=100)
    total_vnd: int
    bundle_discount_vnd: int
    final_vnd: int


class CartItemInput(BaseModel):
    """Line item for One-Tap payment session creation."""

    product_id: str
    quantity: int = Field(ge=1, le=20)


class OneTapSessionRequest(BaseModel):
    """Request payload to initialize an Apple Pay / Google Pay session."""

    wallet_type: WalletType
    items: list[CartItemInput] = Field(min_length=1)
    device_id: str | None = None


class WalletProfile(BaseModel):
    """Pre-filled tokenized wallet profile eliminating manual form typing."""

    card_network: str
    card_label: str
    fpan_last4: str
    dpan_preview: str
    shipping_name: str
    shipping_address: str
    email: str
    phone: str


class HardwareSecurityInfo(BaseModel):
    """Hardware-backed key storage and biometric summary for the wallet."""

    module: str
    biometric_label: str
    token_storage: str


class OneTapSessionResponse(BaseModel):
    """Initialized payment session ready for biometric authorization."""

    session_id: str
    wallet_type: WalletType
    merchant_name: str
    merchant_domain: str
    nonce: str
    currency: str
    subtotal_vnd: int
    shipping_vnd: int
    total_vnd: int
    wallet_profile: WalletProfile
    hardware_security: HardwareSecurityInfo


class OneTapAuthorizeRequest(BaseModel):
    """Request payload to authorize a One-Tap session with optional attack test."""

    session_id: str
    wallet_type: WalletType
    biometric_method: BiometricMethod
    simulate_attack: SimulateAttackType = "none"


class TokenizationPayload(BaseModel):
    """EMVCo tokenization cryptographic payload exposed in Security X-Ray."""

    fpan_masked: str
    fpan_exposed_to_merchant: bool
    dpan_token: str
    token_requestor_id: str
    cryptogram_tavv: str
    eci: str
    merchant_domain_bound: str
    hardware_root: str
    biometric_assertion: str


class StepTrace(BaseModel):
    """Single step in the 6-step EMVCo tokenization execution trace."""

    step: int
    title: str
    actor: str
    latency_ms: int
    status: Literal["ok", "blocked"]
    summary: str
    data_visible: dict[str, Any]
    data_hidden: list[str]


class UxMetrics(BaseModel):
    """UX friction comparison metrics between One-Tap and traditional checkout."""

    typed_fields: int
    traditional_fields: int
    elapsed_seconds: float
    traditional_seconds: float
    steps_count: int
    traditional_steps: int


class OneTapAuthorizeResponse(BaseModel):
    """Authorization outcome, EMVCo tokenization payload, and full step trace."""

    order_id: str | None
    status: Literal["approved", "rejected_security"]
    status_message: str
    timestamp: str
    wallet_type: WalletType
    total_vnd: int
    tokenization_payload: TokenizationPayload
    steps_trace: list[StepTrace]
    ux_metrics: UxMetrics
