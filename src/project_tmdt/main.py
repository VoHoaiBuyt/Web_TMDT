"""FastAPI application entrypoint for the VOLTGEAR e-commerce backend."""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from project_tmdt.compatibility import (
    check_combo_compatibility,
    enrich_product,
    recommend_combo,
)
from project_tmdt.data import DEVICE_MAP, DEVICES, PRODUCT_MAP, PRODUCTS
from project_tmdt.models import (
    CompatibilityCheckRequest,
    CompatibilityCheckResponse,
    Device,
    OneTapAuthorizeRequest,
    OneTapAuthorizeResponse,
    OneTapSessionRequest,
    OneTapSessionResponse,
    ProductWithCompat,
    RecommendComboRequest,
    RecommendComboResponse,
)
from project_tmdt.payments import (
    PAYMENT_SESSIONS,
    authorize_one_tap_session,
    create_one_tap_session,
    get_security_comparison_data,
)

app = FastAPI(
    title="VOLTGEAR API",
    description="Backend FastAPI cho hệ thống thương mại điện tử phụ kiện công nghệ VOLTGEAR (Tương thích thiết bị & One-Tap EMVCo Tokenization).",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _resolve_device(device_id: str | None) -> Device | None:
    if not device_id:
        return None
    device = DEVICE_MAP.get(device_id)
    if device is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy thiết bị '{device_id}'.")
    return device


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok", "service": "voltgear-api"}


@app.get("/api/devices", response_model=list[Device])
def list_devices() -> list[Device]:
    """Return all supported devices with charging and protocol metadata."""
    return DEVICES


@app.get("/api/products", response_model=list[ProductWithCompat])
def list_products(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    device_id: str | None = Query(default=None),
) -> list[ProductWithCompat]:
    """List accessories with optional category/search filters and device compatibility."""
    device = _resolve_device(device_id)

    filtered = PRODUCTS
    if category:
        cat_clean = category.strip().lower()
        filtered = [p for p in filtered if p.category.lower() == cat_clean]

    if search:
        q = search.strip().lower()
        filtered = [
            p
            for p in filtered
            if q in p.name.lower()
            or q in p.brand.lower()
            or q in p.tagline.lower()
            or q in p.category.lower()
            or any(q in h.lower() for h in p.highlights)
        ]

    return [enrich_product(p, device) for p in filtered]


@app.get("/api/products/{product_id}", response_model=ProductWithCompat)
def get_product(
    product_id: str,
    device_id: str | None = Query(default=None),
) -> ProductWithCompat:
    """Get a single accessory by ID with optional device compatibility."""
    product = PRODUCT_MAP.get(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm '{product_id}'.")
    device = _resolve_device(device_id)
    return enrich_product(product, device)


@app.post("/api/compatibility/check", response_model=CompatibilityCheckResponse)
def compatibility_check(req: CompatibilityCheckRequest) -> CompatibilityCheckResponse:
    """Check individual compatibility and cross-item bottlenecks for a combo."""
    _resolve_device(req.device_id)
    for pid in req.product_ids:
        if pid not in PRODUCT_MAP:
            raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm '{pid}'.")
    return check_combo_compatibility(req.device_id, req.product_ids)


@app.post("/api/compatibility/recommend-combo", response_model=RecommendComboResponse)
def compatibility_recommend_combo(req: RecommendComboRequest) -> RecommendComboResponse:
    """Recommend a curated accessory bundle for a device and use case."""
    _resolve_device(req.device_id)
    return recommend_combo(req.device_id, req.use_case)


@app.post("/api/payments/one-tap/session", response_model=OneTapSessionResponse)
def one_tap_session(req: OneTapSessionRequest) -> OneTapSessionResponse:
    """Create a One-Tap Apple Pay or Google Pay tokenization session."""
    if req.device_id:
        _resolve_device(req.device_id)
    for item in req.items:
        if item.product_id not in PRODUCT_MAP:
            raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm '{item.product_id}'.")
    return create_one_tap_session(req)


@app.post("/api/payments/one-tap/authorize", response_model=OneTapAuthorizeResponse)
def one_tap_authorize(req: OneTapAuthorizeRequest) -> OneTapAuthorizeResponse:
    """Authorize a One-Tap payment session with biometric verification and EMVCo TAVV check."""
    session = PAYMENT_SESSIONS.get(req.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail=f"Không tìm thấy phiên thanh toán '{req.session_id}'.")
    if session["wallet_type"] != req.wallet_type:
        raise HTTPException(
            status_code=400,
            detail=f"Loại ví không khớp với phiên thanh toán (yêu cầu '{session['wallet_type']}').",
        )
    return authorize_one_tap_session(req)


@app.get("/api/payments/security-comparison")
def payment_security_comparison() -> dict[str, Any]:
    """Return structured security architecture and UX comparison for Apple Pay vs Google Pay."""
    return get_security_comparison_data()
