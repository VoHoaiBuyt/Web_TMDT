"""One-Tap Apple Pay / Google Pay EMVCo Tokenization & Cryptogram (TAVV) simulation."""

from __future__ import annotations

import hashlib
import hmac
import secrets
from datetime import datetime, timezone
from typing import Any

from project_tmdt.data import PRODUCT_MAP
from project_tmdt.models import (
    HardwareSecurityInfo,
    OneTapAuthorizeRequest,
    OneTapAuthorizeResponse,
    OneTapSessionRequest,
    OneTapSessionResponse,
    StepTrace,
    TokenizationPayload,
    UxMetrics,
    WalletProfile,
    WalletType,
)

MERCHANT_NAME = "VOLTGEAR VN"
MERCHANT_DOMAIN = "checkout.voltgear.vn"
ATTACKER_PHISHING_DOMAIN = "evil-voltgear-pay.xyz"
FREE_SHIPPING_THRESHOLD_VND = 1_000_000
STANDARD_SHIPPING_VND = 30_000

# In-memory session and anti-replay state
PAYMENT_SESSIONS: dict[str, dict[str, Any]] = {}
USED_NONCES: set[str] = set()
USED_CRYPTOGRAMS: set[str] = set()


def _wallet_defaults(wallet_type: WalletType) -> dict[str, Any]:
    if wallet_type == "apple_pay":
        return {
            "profile": WalletProfile(
                card_network="Visa Signature",
                card_label="Visa Signature •••• 8842",
                fpan_last4="8842",
                dpan_preview="4532 91•• •••• 1094",
                shipping_name="Nguyễn Minh Quân",
                shipping_address="Tầng 12, Tòa nhà Bitexco, 2 Hải Triều, Quận 1, TP.HCM",
                email="quan.nguyen@voltgear-demo.vn",
                phone="0909 884 210",
            ),
            "hardware": HardwareSecurityInfo(
                module="Dedicated Secure Element (SE) + Apple Secure Enclave",
                biometric_label="Face ID / Touch ID (LocalAuthentication)",
                token_storage="Secure Element (SE) phần cứng độc lập — tách biệt hoàn toàn với iOS & iCloud",
            ),
            "fpan_masked": "4111 •••• •••• 8842 (Lưu tại Ngân hàng phát hành)",
            "dpan_token": "453291••••••1094",
            "dpan_raw": "4532910088421094",
            "token_requestor_id": "40010030273 (Apple Pay VTS)",
            "eci": "05 (Biometric Authenticated EMVCo Token)",
            "hardware_root": "Apple Secure Element (GlobalPlatform) + Secure Enclave ECC P-256",
        }
    return {
        "profile": WalletProfile(
            card_network="Mastercard World",
            card_label="Mastercard World •••• 5190",
            fpan_last4="5190",
            dpan_preview="5412 84•• •••• 7321",
            shipping_name="Trần Thảo Vy",
            shipping_address="68 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM",
            email="vy.tran@voltgear-demo.vn",
            phone="0918 519 032",
        ),
        "hardware": HardwareSecurityInfo(
            module="Cloud HCE + Android StrongBox Keymaster / TEE",
            biometric_label="Android BiometricPrompt (Class 3 StrongBox / FIDO2)",
            token_storage="Cloud HCE kết hợp Limited-Use Keys (LUK) lưu trong Android TEE / StrongBox",
        ),
        "fpan_masked": "5401 •••• •••• 5190 (Lưu tại Ngân hàng phát hành)",
        "dpan_token": "541284••••••7321",
        "dpan_raw": "5412840051907321",
        "token_requestor_id": "50120834693 (Google Pay MDES)",
        "eci": "07 (Tokenized HCE + Device Biometric)",
        "hardware_root": "Android StrongBox / TEE Keystore + Cloud HCE Limited-Use Key",
    }


def _biometric_assertion_label(method: str, digest_hex: str) -> str:
    short_sig = digest_hex[:16].upper()
    if method == "face_id":
        return f"FaceID-LocalAuth-ECDSA-{short_sig}"
    if method == "touch_id":
        return f"TouchID-SecureEnclave-ECDSA-{short_sig}"
    return f"AndroidBiometricPrompt-StrongBox-{short_sig}"


def _compute_tavv_hmac(
    tsp_key: bytes,
    dpan_raw: str,
    amount_vnd: int,
    currency: str,
    domain: str,
    nonce: str,
) -> str:
    """Compute EMVCo-style dynamic TAVV cryptogram bound to DPAN, amount, domain, and nonce."""
    canonical = f"{dpan_raw}|{amount_vnd}|{currency}|{domain}|{nonce}".encode("utf-8")
    digest = hmac.new(tsp_key, canonical, hashlib.sha256).hexdigest().upper()
    return f"TAVV-SHA256-{digest[:32]}"


def create_one_tap_session(req: OneTapSessionRequest) -> OneTapSessionResponse:
    """Create a One-Tap checkout session with pre-filled wallet profile and nonce."""
    subtotal_vnd = 0
    item_summaries: list[dict[str, Any]] = []
    for line in req.items:
        product = PRODUCT_MAP[line.product_id]
        line_total = product.price_vnd * line.quantity
        subtotal_vnd += line_total
        item_summaries.append(
            {
                "product_id": product.id,
                "name": product.name,
                "quantity": line.quantity,
                "unit_price_vnd": product.price_vnd,
            }
        )

    shipping_vnd = 0 if subtotal_vnd >= FREE_SHIPPING_THRESHOLD_VND else STANDARD_SHIPPING_VND
    total_vnd = subtotal_vnd + shipping_vnd

    session_id = f"sess_{secrets.token_hex(8)}"
    nonce = secrets.token_hex(16)
    tsp_key = secrets.token_bytes(32)
    defaults = _wallet_defaults(req.wallet_type)

    PAYMENT_SESSIONS[session_id] = {
        "session_id": session_id,
        "wallet_type": req.wallet_type,
        "device_id": req.device_id,
        "items": item_summaries,
        "subtotal_vnd": subtotal_vnd,
        "shipping_vnd": shipping_vnd,
        "total_vnd": total_vnd,
        "currency": "VND",
        "merchant_name": MERCHANT_NAME,
        "merchant_domain": MERCHANT_DOMAIN,
        "nonce": nonce,
        "tsp_key": tsp_key,
        "atc": 1001,
        "used": False,
        "defaults": defaults,
    }

    return OneTapSessionResponse(
        session_id=session_id,
        wallet_type=req.wallet_type,
        merchant_name=MERCHANT_NAME,
        merchant_domain=MERCHANT_DOMAIN,
        nonce=nonce,
        currency="VND",
        subtotal_vnd=subtotal_vnd,
        shipping_vnd=shipping_vnd,
        total_vnd=total_vnd,
        wallet_profile=defaults["profile"],
        hardware_security=defaults["hardware"],
    )


def authorize_one_tap_session(req: OneTapAuthorizeRequest) -> OneTapAuthorizeResponse:
    """Verify biometric intent and execute HMAC-SHA256 EMVCo Tokenization & anti-attack checks."""
    session = PAYMENT_SESSIONS[req.session_id]
    defaults = session["defaults"]
    total_vnd: int = session["total_vnd"]
    currency: str = session["currency"]
    nonce: str = session["nonce"]
    tsp_key: bytes = session["tsp_key"]
    dpan_raw: str = defaults["dpan_raw"]
    dpan_token: str = defaults["dpan_token"]
    wallet_type: WalletType = session["wallet_type"]

    # Compute the legitimate dynamic cryptogram bound to checkout.voltgear.vn + nonce + amount
    legitimate_tavv = _compute_tavv_hmac(
        tsp_key=tsp_key,
        dpan_raw=dpan_raw,
        amount_vnd=total_vnd,
        currency=currency,
        domain=MERCHANT_DOMAIN,
        nonce=nonce,
    )
    bio_digest = hashlib.sha256(
        f"{req.session_id}|{req.biometric_method}|{nonce}".encode("utf-8")
    ).hexdigest()
    biometric_assertion = _biometric_assertion_label(req.biometric_method, bio_digest)
    timestamp = datetime.now(timezone.utc).isoformat()

    is_replay_attack = (
        req.simulate_attack == "replay_cryptogram"
        or session["used"]
        or nonce in USED_NONCES
        or legitimate_tavv in USED_CRYPTOGRAMS
    )
    is_wrong_domain_attack = req.simulate_attack == "stolen_dpan_wrong_domain"

    # Verify HMAC against presented domain
    presented_domain = ATTACKER_PHISHING_DOMAIN if is_wrong_domain_attack else MERCHANT_DOMAIN
    expected_for_presented_domain = _compute_tavv_hmac(
        tsp_key=tsp_key,
        dpan_raw=dpan_raw,
        amount_vnd=total_vnd,
        currency=currency,
        domain=presented_domain,
        nonce=nonce,
    )
    domain_hmac_valid = hmac.compare_digest(legitimate_tavv, expected_for_presented_domain)

    wallet_label = "Apple Pay (Secure Element)" if wallet_type == "apple_pay" else "Google Pay (Cloud HCE)"
    token_network_actor = "Visa VTS (TSP)" if wallet_type == "apple_pay" else "Mastercard MDES (TSP)"

    if is_wrong_domain_attack or not domain_hmac_valid:
        status = "rejected_security"
        order_id = None
        domain_bound_display = f"{MERCHANT_DOMAIN} (Phát hiện sai domain: {ATTACKER_PHISHING_DOMAIN})"
        status_message = (
            "BỊ CHẶN BỞI DOMAIN BINDING: Kẻ tấn công đánh cắp DPAN và gửi lên trang giả mạo "
            f"'{ATTACKER_PHISHING_DOMAIN}'. Chữ ký HMAC-SHA256 của Cryptogram TAVV chỉ ràng buộc với "
            f"'{MERCHANT_DOMAIN}', dẫn đến sai lệch xác thực mật mã và bị TSP từ chối ngay lập tức."
        )
        step5_summary = (
            f"TSP kiểm tra hmac.compare_digest(TAVV, HMAC(LUK, DPAN|{total_vnd}|{ATTACKER_PHISHING_DOMAIN}|{nonce[:8]}...)) -> THẤT BẠI. "
            "Domain Binding không khớp."
        )
        step6_summary = "Ngân hàng phát hành không nhận được yêu cầu cấp phép vì TSP đã hủy giao dịch ở bước 5."
        step5_status = "blocked"
        step6_status = "blocked"
        elapsed = 0.62

    elif is_replay_attack:
        # Mark consumed to reflect a previously captured nonce/cryptogram being replayed
        USED_NONCES.add(nonce)
        USED_CRYPTOGRAMS.add(legitimate_tavv)
        session["used"] = True
        status = "rejected_security"
        order_id = None
        domain_bound_display = MERCHANT_DOMAIN
        status_message = (
            "BỊ CHẶN BỞI ANTI-REPLAY: Phát hiện Cryptogram TAVV và Nonce phiên giao dịch đã từng được sử dụng "
            "(trùng bộ đếm ATC / Single-Use Nonce). Cơ chế Dynamic Cryptogram của EMVCo khiến gói tin bị đánh cắp hoàn toàn vô giá trị khi phát lại."
        )
        step5_summary = (
            f"TSP phát hiện Nonce ({nonce[:10]}...) và {legitimate_tavv[:18]}... đã tồn tại trong sổ cái đã sử dụng -> TỪ CHỐI REPLAY ATTACK."
        )
        step6_summary = "Ngân hàng phát hành chặn giao dịch do mã Cryptogram dùng một lần không còn hiệu lực."
        step5_status = "blocked"
        step6_status = "blocked"
        elapsed = 0.54

    else:
        # Legitimate single-use authorization
        session["used"] = True
        USED_NONCES.add(nonce)
        USED_CRYPTOGRAMS.add(legitimate_tavv)
        status = "approved"
        order_id = f"VG-{secrets.token_hex(3).upper()}"
        domain_bound_display = MERCHANT_DOMAIN
        status_message = (
            f"Thanh toán thành công qua {wallet_label}. Số thẻ thật (FPAN) không hề rời khỏi ngân hàng "
            "và không bao giờ đi qua máy chủ VOLTGEAR."
        )
        step5_summary = (
            f"{token_network_actor} xác thực thành công HMAC-SHA256 TAVV, đối chiếu Single-Use Nonce & Domain '{MERCHANT_DOMAIN}', "
            "sau đó giải mã DPAN -> FPAN trong vùng bảo mật PCI-DSS Level 1."
        )
        step6_summary = (
            f"Ngân hàng phát hành phê duyệt {total_vnd:,} ₫ với mã đơn {order_id} và trả về kết quả đã mã hóa."
        )
        step5_status = "ok"
        step6_status = "ok"
        elapsed = 1.85

    tokenization_payload = TokenizationPayload(
        fpan_masked=defaults["fpan_masked"],
        fpan_exposed_to_merchant=False,
        dpan_token=dpan_token,
        token_requestor_id=defaults["token_requestor_id"],
        cryptogram_tavv=legitimate_tavv,
        eci=defaults["eci"],
        merchant_domain_bound=domain_bound_display,
        hardware_root=defaults["hardware_root"],
        biometric_assertion=biometric_assertion,
    )

    steps_trace = [
        StepTrace(
            step=1,
            title="Khởi tạo Phiên & Ràng buộc Domain",
            actor="Trình duyệt & VOLTGEAR API",
            latency_ms=42,
            status="ok",
            summary=f"Tạo phiên {req.session_id} kèm Single-Use Nonce và khóa ràng buộc tên miền {MERCHANT_DOMAIN}.",
            data_visible={
                "merchant_domain": presented_domain,
                "nonce": nonce[:16] + "...",
                "total_vnd": total_vnd,
            },
            data_hidden=["Số thẻ thật (FPAN)", "Mã CVV", "Khóa mật mã TSP"],
        ),
        StepTrace(
            step=2,
            title="Xác thực Sinh trắc học Phần cứng",
            actor=defaults["hardware"].module,
            latency_ms=310,
            status="ok",
            summary=f"Người dùng xác nhận bằng {req.biometric_method}. Khóa sinh trắc học không rời khỏi chip bảo mật phần cứng.",
            data_visible={
                "biometric_assertion": biometric_assertion,
                "hardware_intent": "Xác nhận ý định thanh toán cục bộ",
            },
            data_hidden=["Dữ liệu khuôn mặt / vân tay gốc", "PIN thiết bị"],
        ),
        StepTrace(
            step=3,
            title="Sinh Cryptogram Động (TAVV)",
            actor="Secure Element / Cloud HCE LUK",
            latency_ms=85,
            status="ok",
            summary="Ký HMAC-SHA256 ràng buộc (DPAN + Số tiền VNĐ + Domain + Nonce) tạo mã Cryptogram dùng duy nhất 1 lần.",
            data_visible={
                "dpan_token": dpan_token,
                "cryptogram_tavv": legitimate_tavv,
                "eci": defaults["eci"],
            },
            data_hidden=["Số thẻ gốc FPAN", "Khóa bí mật LUK / Master Key"],
        ),
        StepTrace(
            step=4,
            title="Truyền Token Payload qua Merchant",
            actor="VOLTGEAR Payment Gateway",
            latency_ms=110,
            status="ok",
            summary="VOLTGEAR chỉ nhận DPAN, TAVV Cryptogram và địa chỉ giao hàng từ ví; tuyệt đối không chạm vào số thẻ thật FPAN.",
            data_visible={
                "fpan_exposed_to_merchant": False,
                "dpan_token": dpan_token,
                "token_requestor_id": defaults["token_requestor_id"],
            },
            data_hidden=["FPAN thật (16 số thẻ)", "Ngày hết hạn FPAN", "CVV tĩnh"],
        ),
        StepTrace(
            step=5,
            title="TSP Xác thực Cryptogram & Detokenize",
            actor=token_network_actor,
            latency_ms=195,
            status=step5_status,
            summary=step5_summary,
            data_visible={
                "expected_domain": MERCHANT_DOMAIN,
                "presented_domain": presented_domain,
                "anti_replay_check": "PASS" if step5_status == "ok" else "BLOCKED",
            },
            data_hidden=["Chi tiết khóa nội bộ ngân hàng"],
        ),
        StepTrace(
            step=6,
            title="Ngân hàng Phát hành Cấp phép",
            actor="Issuing Bank Core",
            latency_ms=260 if step6_status == "ok" else 0,
            status=step6_status,
            summary=step6_summary,
            data_visible={
                "authorization_status": status,
                "order_id": order_id,
                "amount_vnd": total_vnd,
            },
            data_hidden=["Số dư tài khoản chi tiết"],
        ),
    ]

    ux_metrics = UxMetrics(
        typed_fields=0,
        traditional_fields=14,
        elapsed_seconds=elapsed,
        traditional_seconds=68.0,
        steps_count=1,
        traditional_steps=6,
    )

    return OneTapAuthorizeResponse(
        order_id=order_id,
        status=status,
        status_message=status_message,
        timestamp=timestamp,
        wallet_type=wallet_type,
        total_vnd=total_vnd,
        tokenization_payload=tokenization_payload,
        steps_trace=steps_trace,
        ux_metrics=ux_metrics,
    )


def get_security_comparison_data() -> dict[str, Any]:
    """Return structured Vietnamese security and UX comparison data for Apple Pay vs Google Pay."""
    return {
        "title": "So sánh Kiến trúc Bảo mật Phần cứng & Trải nghiệm One-Tap",
        "wallets": {
            "apple_pay": {
                "name": "Apple Pay",
                "hardware_module": "Dedicated Secure Element (SE) + Secure Enclave",
                "key_storage": "DPAN và khóa mật mã lưu trực tiếp trong chip phần cứng Secure Element tách biệt khỏi hệ điều hành iOS.",
                "biometric_auth": "Face ID / Touch ID (LocalAuthentication) + Double-Click nút nguồn phần cứng xác nhận ý định.",
                "cryptogram_mechanism": "Dynamic Cryptogram (TAVV) sinh ngay trong Secure Element cho mỗi giao dịch.",
                "offline_nfc": "Hỗ trợ thanh toán NFC ngay cả khi mất mạng nhờ chip SE tự sinh cryptogram cục bộ.",
                "browser_os_scope": "Safari (iOS, iPadOS, macOS) và Chrome/Edge trên iOS 16+ (ApplePaySession).",
                "pci_dss_scope": "Giảm phạm vi xuống SAQ A / SAQ A-EP do Merchant chỉ xử lý PKPaymentToken mã hóa.",
            },
            "google_pay": {
                "name": "Google Pay",
                "hardware_module": "Cloud HCE (Host Card Emulation) + Android TEE / StrongBox Keymaster",
                "key_storage": "Limited-Use Keys (LUK) cấp phát từ đám mây và bảo vệ bởi Android Keystore / StrongBox phần cứng.",
                "biometric_auth": "Android BiometricPrompt (Class 3) trên app / FIDO2 WebAuthn trên trình duyệt Chrome.",
                "cryptogram_mechanism": "LUK kết hợp CRYPTOGRAM_3DS (với DPAN token) ràng buộc Merchant & số tiền.",
                "offline_nfc": "Dùng bộ đệm Limited-Use Keys (LUK) dự phòng cho phép chạm offline giới hạn lượt trước khi đồng bộ lại.",
                "browser_os_scope": "Đa nền tảng (Chrome, Edge, Safari, Android, Windows, macOS) thông qua W3C Payment Request & Google Pay API.",
                "pci_dss_scope": "Giảm phạm vi xuống SAQ A khi dùng chế độ CRYPTOGRAM_3DS qua PSP chuẩn EMVCo.",
            },
        },
        "comparison_matrix": [
            {
                "category": "Phần cứng & Lưu khóa",
                "criterion": "Nơi lưu trữ DPAN & Khóa ký",
                "apple_pay": "Chip Secure Element (SE) phần cứng độc lập",
                "google_pay": "Cloud HCE + Limited-Use Keys (LUK) trong TEE/StrongBox",
            },
            {
                "category": "Sinh trắc học",
                "criterion": "Xác thực ý định người dùng",
                "apple_pay": "Face ID / Touch ID + nhấn đúp phím cứng vật lý",
                "google_pay": "Android BiometricPrompt / FIDO2 WebAuthn",
            },
            {
                "category": "Mật mã & Token",
                "criterion": "Cơ chế chống Replay Attack",
                "apple_pay": "TAVV Cryptogram động + ATC Counter + Single-Use Nonce",
                "google_pay": "Cryptogram từ LUK giới hạn lượt + Single-Use Nonce",
            },
            {
                "category": "Mật mã & Token",
                "criterion": "Ràng buộc tên miền (Domain Binding)",
                "apple_pay": "Apple Pay Merchant Identity Certificate + Domain Verification",
                "google_pay": "Origin / Merchant ID binding trong PaymentDataRequest",
            },
            {
                "category": "Triển khai Web",
                "criterion": "Độ phủ thiết bị & trình duyệt",
                "apple_pay": "Hệ sinh thái Apple (iPhone, iPad, Mac)",
                "google_pay": "Đa trình duyệt & đa hệ điều hành (Android, Desktop Web)",
            },
            {
                "category": "Tuân thủ",
                "criterion": "Tác động PCI-DSS cho VOLTGEAR",
                "apple_pay": "Không lưu FPAN — giảm từ SAQ D xuống SAQ A / A-EP",
                "google_pay": "Không lưu FPAN (khi dùng CRYPTOGRAM_3DS) — SAQ A / A-EP",
            },
        ],
        "ux_benchmark": {
            "one_tap": {
                "label": "One-Tap (Apple Pay / Google Pay)",
                "typed_fields": 0,
                "steps": 1,
                "avg_seconds": 2.4,
                "mobile_conversion_lift_pct": 42,
            },
            "traditional_form": {
                "label": "Form thanh toán truyền thống (14 trường)",
                "typed_fields": 14,
                "steps": 6,
                "avg_seconds": 68.0,
                "cart_abandonment_pct": 70,
            },
        },
        "emvco_layers": [
            {
                "attack": "replay_cryptogram",
                "title": "Chống Replay Attack",
                "mechanism": "Dynamic TAVV Cryptogram + Single-Use Nonce + ATC",
                "description": "Mỗi mã Cryptogram chỉ có hiệu lực cho đúng 1 phiên và 1 bộ đếm giao dịch; gửi lại lần 2 bị TSP chặn ngay.",
            },
            {
                "attack": "stolen_dpan_wrong_domain",
                "title": "Chống Phishing / Sai Domain",
                "mechanism": "Cryptographic Domain Binding",
                "description": "DPAN và TAVV được ký ràng buộc với tên miền checkout.voltgear.vn; không thể dùng lại trên website giả mạo.",
            },
            {
                "attack": "merchant_breach",
                "title": "Giảm thiểu rủi ro Lộ DB Merchant",
                "mechanism": "Tách biệt FPAN & DPAN (fpan_exposed_to_merchant = false)",
                "description": "Kể cả khi cơ sở dữ liệu cửa hàng bị rò rỉ, kẻ tấn công không thu được số thẻ thật (FPAN) hay mã CVV.",
            },
        ],
    }
