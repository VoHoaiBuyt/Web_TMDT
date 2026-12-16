"""Comprehensive pytest suite for VOLTGEAR FastAPI backend."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from project_tmdt import main as cli_main
from project_tmdt.main import app
from project_tmdt.payments import PAYMENT_SESSIONS, USED_CRYPTOGRAMS, USED_NONCES

client = TestClient(app)


@pytest.fixture(autouse=True)
def _clear_payment_state() -> None:
    PAYMENT_SESSIONS.clear()
    USED_NONCES.clear()
    USED_CRYPTOGRAMS.clear()


def test_health_and_cors() -> None:
    res = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "service": "voltgear-api"}
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_list_devices_exact_8() -> None:
    res = client.get("/api/devices")
    assert res.status_code == 200
    devices = res.json()
    expected_ids = {
        "iphone-16-pro-max",
        "iphone-14-pro",
        "macbook-pro-16-m4",
        "macbook-air-13-m3",
        "ipad-pro-13-m4",
        "galaxy-s25-ultra",
        "rog-ally-x",
        "pixel-9-pro",
    }
    assert len(devices) == 8
    assert {d["id"] for d in devices} == expected_ids
    for device in devices:
        assert device["notes"]
        assert isinstance(device["protocols"], list) and len(device["protocols"]) >= 2


def test_list_products_filters_and_device_compat() -> None:
    res = client.get("/api/products")
    assert res.status_code == 200
    products = res.json()
    assert len(products) == 12
    categories = {p["category"] for p in products}
    assert categories == {"charger", "cable", "powerbank", "hub", "protection"}
    for p in products:
        assert p["compatibility"] is None
        if p["category"] in ("charger", "powerbank"):
            assert p["power_distribution"] and len(p["power_distribution"]) >= 2

    # Category filter
    chargers = client.get("/api/products", params={"category": "charger"}).json()
    assert len(chargers) == 3
    assert all(p["category"] == "charger" for p in chargers)

    # Search filter
    oled = client.get("/api/products", params={"search": "OLED"}).json()
    assert any(p["id"] == "cable-usb4-240w-oled" for p in oled)

    # Device compatibility enrichment
    with_device = client.get("/api/products", params={"device_id": "macbook-pro-16-m4"}).json()
    assert all(p["compatibility"] is not None for p in with_device)

    # Empty string device_id behaves as unset
    empty_device = client.get("/api/products", params={"device_id": ""}).json()
    assert all(p["compatibility"] is None for p in empty_device)

    # Invalid device_id -> 404
    bad_dev = client.get("/api/products", params={"device_id": "unknown-phone"})
    assert bad_dev.status_code == 404


def test_get_single_product() -> None:
    res = client.get("/api/products/charger-gan-140w-pro", params={"device_id": "macbook-pro-16-m4"})
    assert res.status_code == 200
    data = res.json()
    assert data["id"] == "charger-gan-140w-pro"
    assert data["compatibility"]["status"] == "full"
    assert data["compatibility"]["label"] == "Tương thích 100%"
    assert data["compatibility"]["max_supported_watts"] == 140

    missing = client.get("/api/products/does-not-exist")
    assert missing.status_code == 404


def test_compatibility_check_bottlenecks() -> None:
    # 1. 140W GaN charger + 60W USB-C cable -> cable caps output at 60W
    res1 = client.post(
        "/api/compatibility/check",
        json={
            "device_id": "macbook-pro-16-m4",
            "product_ids": ["charger-gan-140w-pro", "cable-usbc-60w-soft"],
        },
    )
    assert res1.status_code == 200
    d1 = res1.json()
    assert any("60W" in b for b in d1["combo_bottlenecks"])
    assert d1["synergy_score"] < 90

    # 2. iPhone 14 Pro (Lightning) + USB-C to USB-C cable -> incompatible
    res2 = client.post(
        "/api/compatibility/check",
        json={
            "device_id": "iphone-14-pro",
            "product_ids": ["charger-gan-35w-mini", "cable-usbc-60w-soft"],
        },
    )
    assert res2.status_code == 200
    d2 = res2.json()
    cable_item = next(item for item in d2["items"] if item["product_id"] == "cable-usbc-60w-soft")
    assert cable_item["status"] == "incompatible"
    assert cable_item["label"] == "Không tương thích"
    assert any("Lightning" in b for b in d2["combo_bottlenecks"])

    # 3. Galaxy S25 Ultra + MagSafe Qi2 powerbank WITHOUT magnetic case -> warns needs case
    res3 = client.post(
        "/api/compatibility/check",
        json={
            "device_id": "galaxy-s25-ultra",
            "product_ids": ["pb-qi2-magsafe-10k"],
        },
    )
    assert res3.status_code == 200
    d3 = res3.json()
    assert any("ốp lưng từ tính" in b.lower() for b in d3["combo_bottlenecks"])

    # With magnetic case -> bottleneck resolved & higher synergy score
    res3_with_case = client.post(
        "/api/compatibility/check",
        json={
            "device_id": "galaxy-s25-ultra",
            "product_ids": ["pb-qi2-magsafe-10k", "case-qi2-aramid-armor"],
        },
    )
    assert res3_with_case.status_code == 200
    d3_case = res3_with_case.json()
    assert not any("thiếu ốp lưng từ tính" in b.lower() for b in d3_case["combo_bottlenecks"])
    assert d3_case["synergy_score"] > d3["synergy_score"]

    # 4. MacBook Pro 16" M4 + low-wattage 35W charger -> warns slower charging under load
    res4 = client.post(
        "/api/compatibility/check",
        json={
            "device_id": "macbook-pro-16-m4",
            "product_ids": ["charger-gan-35w-mini"],
        },
    )
    assert res4.status_code == 200
    d4 = res4.json()
    assert d4["items"][0]["status"] == "partial"
    assert d4["items"][0]["label"] == "Có giới hạn"
    assert any("35W" in b for b in d4["items"][0]["bottlenecks"])

    # 5. ROG Ally X + 35W charger -> warns needs >=65W for Turbo 30W
    res5 = client.post(
        "/api/compatibility/check",
        json={
            "device_id": "rog-ally-x",
            "product_ids": ["charger-gan-35w-mini"],
        },
    )
    assert res5.status_code == 200
    assert res5.json()["items"][0]["status"] == "partial"


@pytest.mark.parametrize("use_case", ["all-in-one", "travel", "desk-pro", "fast-charge"])
def test_recommend_combo_all_use_cases(use_case: str) -> None:
    for device_id in ("macbook-pro-16-m4", "iphone-14-pro", "galaxy-s25-ultra", "rog-ally-x"):
        res = client.post(
            "/api/compatibility/recommend-combo",
            json={"device_id": device_id, "use_case": use_case},
        )
        assert res.status_code == 200
        body = res.json()
        assert body["device"]["id"] == device_id
        assert body["use_case"] == use_case
        assert len(body["products"]) >= 2
        assert body["total_vnd"] - body["bundle_discount_vnd"] == body["final_vnd"]
        assert body["synergy_score"] >= 80
        for p in body["products"]:
            assert p["compatibility"] is not None
            assert p["compatibility"]["status"] != "incompatible"


def test_one_tap_apple_pay_and_google_pay_valid_flows() -> None:
    # Apple Pay flow (>= 1M VND -> free shipping)
    sess_res = client.post(
        "/api/payments/one-tap/session",
        json={
            "wallet_type": "apple_pay",
            "items": [{"product_id": "charger-gan-140w-pro", "quantity": 1}],
            "device_id": "macbook-pro-16-m4",
        },
    )
    assert sess_res.status_code == 200
    sess = sess_res.json()
    assert sess["merchant_name"] == "VOLTGEAR VN"
    assert sess["merchant_domain"] == "checkout.voltgear.vn"
    assert sess["shipping_vnd"] == 0
    assert sess["total_vnd"] == sess["subtotal_vnd"]

    auth_res = client.post(
        "/api/payments/one-tap/authorize",
        json={
            "session_id": sess["session_id"],
            "wallet_type": "apple_pay",
            "biometric_method": "face_id",
            "simulate_attack": "none",
        },
    )
    assert auth_res.status_code == 200
    auth = auth_res.json()
    assert auth["status"] == "approved"
    assert auth["order_id"].startswith("VG-")
    assert auth["tokenization_payload"]["fpan_exposed_to_merchant"] is False
    assert auth["tokenization_payload"]["cryptogram_tavv"].startswith("TAVV-SHA256-")
    assert len(auth["steps_trace"]) == 6
    assert all(s["status"] == "ok" for s in auth["steps_trace"])
    assert auth["ux_metrics"]["typed_fields"] == 0
    assert auth["ux_metrics"]["traditional_fields"] == 14

    # Reusing the same session/nonce must trigger anti-replay rejection
    replay_same = client.post(
        "/api/payments/one-tap/authorize",
        json={
            "session_id": sess["session_id"],
            "wallet_type": "apple_pay",
            "biometric_method": "face_id",
            "simulate_attack": "none",
        },
    )
    assert replay_same.status_code == 200
    assert replay_same.json()["status"] == "rejected_security"
    assert replay_same.json()["order_id"] is None

    # Google Pay flow (< 1M VND -> 30,000 VND shipping)
    gp_sess = client.post(
        "/api/payments/one-tap/session",
        json={
            "wallet_type": "google_pay",
            "items": [{"product_id": "cable-usb4-240w-oled", "quantity": 1}],
            "device_id": "galaxy-s25-ultra",
        },
    ).json()
    assert gp_sess["shipping_vnd"] == 30_000
    assert gp_sess["total_vnd"] == gp_sess["subtotal_vnd"] + 30_000

    gp_auth = client.post(
        "/api/payments/one-tap/authorize",
        json={
            "session_id": gp_sess["session_id"],
            "wallet_type": "google_pay",
            "biometric_method": "android_biometric_prompt",
            "simulate_attack": "none",
        },
    ).json()
    assert gp_auth["status"] == "approved"
    assert gp_auth["wallet_type"] == "google_pay"
    assert gp_auth["tokenization_payload"]["fpan_exposed_to_merchant"] is False


def test_one_tap_attack_simulations() -> None:
    # 1. Replay cryptogram attack simulation
    s1 = client.post(
        "/api/payments/one-tap/session",
        json={
            "wallet_type": "apple_pay",
            "items": [{"product_id": "charger-gan-65w-slim", "quantity": 1}],
            "device_id": None,
        },
    ).json()
    a1 = client.post(
        "/api/payments/one-tap/authorize",
        json={
            "session_id": s1["session_id"],
            "wallet_type": "apple_pay",
            "biometric_method": "touch_id",
            "simulate_attack": "replay_cryptogram",
        },
    )
    assert a1.status_code == 200
    d1 = a1.json()
    assert d1["status"] == "rejected_security"
    assert d1["order_id"] is None
    assert "REPLAY" in d1["status_message"].upper()
    assert d1["steps_trace"][4]["status"] == "blocked"
    assert d1["steps_trace"][5]["status"] == "blocked"

    # 2. Stolen DPAN wrong domain simulation
    s2 = client.post(
        "/api/payments/one-tap/session",
        json={
            "wallet_type": "google_pay",
            "items": [{"product_id": "hub-usbc-travel-7in1", "quantity": 1}],
            "device_id": "ipad-pro-13-m4",
        },
    ).json()
    a2 = client.post(
        "/api/payments/one-tap/authorize",
        json={
            "session_id": s2["session_id"],
            "wallet_type": "google_pay",
            "biometric_method": "android_biometric_prompt",
            "simulate_attack": "stolen_dpan_wrong_domain",
        },
    )
    assert a2.status_code == 200
    d2 = a2.json()
    assert d2["status"] == "rejected_security"
    assert d2["order_id"] is None
    assert "DOMAIN BINDING" in d2["status_message"].upper()
    assert "evil-voltgear-pay.xyz" in d2["tokenization_payload"]["merchant_domain_bound"]
    assert d2["steps_trace"][4]["status"] == "blocked"


def test_security_comparison_and_cli_status(capsys: pytest.CaptureFixture[str]) -> None:
    res = client.get("/api/payments/security-comparison")
    assert res.status_code == 200
    data = res.json()
    assert "apple_pay" in data["wallets"]
    assert "google_pay" in data["wallets"]
    assert len(data["comparison_matrix"]) >= 5
    assert data["ux_benchmark"]["one_tap"]["typed_fields"] == 0
    assert data["ux_benchmark"]["traditional_form"]["typed_fields"] == 14

    cli_main([])
    captured = capsys.readouterr()
    assert "VOLTGEAR API ready" in captured.out
