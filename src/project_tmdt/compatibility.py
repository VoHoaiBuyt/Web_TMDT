"""Device compatibility engine, cross-item bottleneck analyzer, and combo recommender."""

from __future__ import annotations

from project_tmdt.data import DEVICE_MAP, PRODUCT_MAP, PRODUCTS
from project_tmdt.models import (
    CompatLabel,
    CompatStatus,
    CompatibilityCheckResponse,
    CompatibilityResult,
    Device,
    Product,
    ProductWithCompat,
    RecommendComboResponse,
    UseCaseType,
)


def _status_label(status: CompatStatus) -> CompatLabel:
    if status == "full":
        return "Tương thích 100%"
    if status == "partial":
        return "Có giới hạn"
    return "Không tương thích"


def evaluate_product_compatibility(device: Device, product: Product) -> CompatibilityResult:
    """Evaluate a single accessory against a target device."""
    specs = product.specs
    bottlenecks: list[str] = []
    reasons: list[str] = []
    status: CompatStatus = "full"
    score = 100
    max_watts = 0

    if product.category == "cable":
        connector_to = specs.get("connector_to", "USB-C")
        cable_watts = int(specs.get("wattage", 60))
        has_emarker = bool(specs.get("has_emarker", False))

        if device.port_type == "Lightning":
            if connector_to != "Lightning":
                status = "incompatible"
                score = 0
                max_watts = 0
                bottlenecks.append(
                    f"Đầu cắm {connector_to} không vừa cổng Lightning của {device.name} — cần cáp USB-C to Lightning chuẩn MFi."
                )
            else:
                max_watts = min(device.max_charging_watts, cable_watts)
                score = 98
                reasons.append(
                    f"Đầu nối Apple MFi C94 tương thích hoàn toàn cổng Lightning của {device.name} (tối đa {max_watts}W)."
                )
        else:
            if connector_to == "Lightning":
                status = "incompatible"
                score = 0
                max_watts = 0
                bottlenecks.append(
                    f"Cáp đầu Lightning không cắm được vào cổng {device.port_type} của {device.name}."
                )
            else:
                max_watts = min(device.max_charging_watts, cable_watts)
                if device.max_charging_watts > cable_watts:
                    status = "partial"
                    score = max(48, int((cable_watts / device.max_charging_watts) * 100))
                    bottlenecks.append(
                        f"Cáp giới hạn {cable_watts}W (3A, không chip E-Marker 5A), thấp hơn mức sạc tối đa {device.max_charging_watts}W của {device.name}."
                    )
                elif device.supports_pps and not has_emarker and device.max_charging_watts >= 45:
                    status = "partial"
                    max_watts = 25
                    score = 72
                    bottlenecks.append(
                        f"{device.name} cần cáp có chip E-Marker 5A để đạt PPS 45W (Super Fast Charging 2.0); cáp 3A thường bị giới hạn ở ~25W."
                    )
                else:
                    status = "full"
                    score = 100
                    reasons.append(
                        f"Cáp {cable_watts}W E-Marker truyền tải trọn vẹn công suất sạc {max_watts}W cho {device.name}."
                    )
                    if device.supports_display_out and float(specs.get("speed_gbps", 0)) >= 40:
                        reasons.append("Hỗ trợ băng thông 40Gbps USB4 và xuất màn hình độ phân giải cao.")

                if status != "incompatible" and device.supports_display_out and float(specs.get("speed_gbps", 0)) < 5:
                    reasons.append("Lưu ý: Cáp chuẩn USB 2.0 (480Mbps) chỉ phục vụ sạc và truyền dữ liệu cơ bản, không xuất hình.")

    elif product.category == "charger":
        charger_watts = int(specs.get("wattage", 0))
        max_watts = min(device.max_charging_watts, charger_watts)

        if device.id == "macbook-pro-16-m4" and charger_watts < 100:
            status = "partial"
            if charger_watts <= 35:
                score = 45
                bottlenecks.append(
                    'Công suất 35W quá thấp so với chuẩn 140W PD 3.1 của MacBook Pro 16" M4 — sạc rất chậm và có thể tụt pin khi tải nặng.'
                )
            else:
                score = 72
                bottlenecks.append(
                    'Củ sạc 65W cấp nguồn chậm hơn chuẩn 140W của MacBook Pro 16" M4 khi render hoặc chạy nhiều tác vụ nặng.'
                )
        elif device.id == "macbook-air-13-m3" and charger_watts < 60:
            status = "partial"
            score = 65
            bottlenecks.append(
                'Nguồn 35W thấp hơn mức sạc nhanh tối ưu 65W–70W của MacBook Air 13" M3.'
            )
        elif device.id == "rog-ally-x" and charger_watts < 65:
            status = "partial"
            score = 56
            bottlenecks.append(
                "ASUS ROG Ally X yêu cầu tối thiểu 65W PD để mở khóa chế độ Turbo 30W khi cắm sạc; nguồn 35W không đủ tải khi chơi game nặng."
            )
        elif device.id == "galaxy-s25-ultra" and charger_watts < 45:
            status = "partial"
            max_watts = 33
            score = 82
            bottlenecks.append(
                "Củ sạc 35W chỉ cấp tối đa 33W PPS, chưa kích hoạt hết tốc độ 45W của Galaxy S25 Ultra."
            )
        else:
            status = "full"
            score = 100 if charger_watts >= device.max_charging_watts else 95
            reasons.append(
                f"Cung cấp công suất ổn định tối đa {max_watts}W phù hợp với {device.name}."
            )
            if device.supports_pps and specs.get("supports_pps"):
                reasons.append("Hỗ trợ chuẩn PPS giúp tối ưu nhiệt độ và tốc độ sạc nhanh cho máy.")
            if device.port_type == "Lightning":
                reasons.append("Ghép với cáp USB-C to Lightning MFi để sạc nhanh 0–50% trong ~28 phút.")

    elif product.category == "powerbank":
        wired_watts = int(specs.get("single_port_max_watts") or specs.get("wattage", 0))
        wireless_watts = int(specs.get("wireless_watts", 0))
        is_magsafe_pb = bool(specs.get("supports_magsafe") or specs.get("supports_qi2"))

        if is_magsafe_pb:
            if device.category in ("laptop", "handheld"):
                status = "partial"
                max_watts = min(device.max_charging_watts, wired_watts)
                score = 42
                bottlenecks.append(
                    f"{device.name} không hỗ trợ sạc từ tính Qi2/MagSafe; cổng USB-C {wired_watts}W chỉ đủ duy trì pin khi tắt máy, không đủ gánh tải nặng."
                )
            elif device.category == "tablet":
                status = "partial"
                max_watts = min(device.max_charging_watts, wired_watts)
                score = 76
                bottlenecks.append(
                    f"{device.name} không hít nam châm Qi2/MagSafe ở mặt lưng, nhưng vẫn sạc ổn định {max_watts}W qua cổng USB-C."
                )
            elif device.supports_magsafe:
                status = "full"
                max_watts = min(device.max_charging_watts, wired_watts)
                score = 100
                reasons.append(
                    f"Hít nam châm Qi2/MagSafe chuẩn {wireless_watts}W trực tiếp vào mặt lưng {device.name}, hoặc sạc dây USB-C tới {max_watts}W."
                )
            else:
                # Non-MagSafe Android flagship (Galaxy S25 Ultra, Pixel 9 Pro)
                status = "partial"
                max_watts = min(device.max_charging_watts, wired_watts)
                score = 72
                bottlenecks.append(
                    f"{device.name} chưa tích hợp vòng nam châm — cần dùng thêm ốp lưng từ tính Qi2/MagSafe để hít chắc chắn ở mức {wireless_watts}W (không cần ốp vẫn sạc dây {max_watts}W)."
                )
                reasons.append(
                    f"Cổng USB-C xuất tối đa {max_watts}W tương thích sạc nhanh PD cho {device.name}."
                )
        else:
            # High-power 145W wired powerbank
            max_watts = min(device.max_charging_watts, wired_watts)
            status = "full"
            score = 98 if device.port_type == "Lightning" else 100
            reasons.append(
                f"Pin dự phòng PD 3.1 công suất 140W/cổng cấp tối đa {max_watts}W cho {device.name}, dung lượng 90Wh hợp lệ mang lên máy bay."
            )
            if device.supports_pps and specs.get("supports_pps"):
                reasons.append("Hỗ trợ PPS 45W giúp kích hoạt Super Fast Charging 2.0 khi di chuyển.")

    elif product.category == "hub":
        host_pd = int(specs.get("host_pd_max_watts", 85))
        requires_tb_or_usb4 = bool(specs.get("requires_thunderbolt_or_usb4", False))

        if device.port_type == "Lightning":
            status = "incompatible"
            score = 0
            max_watts = 0
            bottlenecks.append(
                f"{device.name} sử dụng cổng Lightning, không tương thích với Hub USB-C / Thunderbolt và không hỗ trợ xuất hình trực tiếp."
            )
        elif requires_tb_or_usb4 and not (device.supports_thunderbolt or device.supports_usb4):
            status = "partial"
            max_watts = min(device.max_charging_watts, host_pd)
            score = 74
            bottlenecks.append(
                f"{device.name} chỉ hỗ trợ USB 3.2 (10Gbps), chưa khai thác hết băng thông Thunderbolt 4 / USB4 (40Gbps) và tính năng Dual 4K của Dock."
            )
            reasons.append("Vẫn sử dụng tốt các cổng USB-A, LAN, thẻ nhớ và xuất 1 màn hình 4K60Hz qua DP Alt Mode.")
        else:
            status = "full"
            max_watts = min(device.max_charging_watts, host_pd)
            score = 94 if device.id == "macbook-pro-16-m4" else 100
            reasons.append(
                f"Tương thích hoàn toàn giao thức dữ liệu tốc độ cao và xuất hình {specs.get('display_output')} trên {device.name}."
            )
            if device.id == "macbook-pro-16-m4":
                reasons.append(
                    'Hub hỗ trợ sạc ngược tối đa 85W về máy (nếu cần 140W tối đa, khuyên cắm trực tiếp cổng MagSafe 3).'
                )

    elif product.category == "protection":
        compat_cats: list[str] = list(specs.get("compatible_categories", []))
        if device.category not in compat_cats:
            status = "incompatible"
            score = 0
            max_watts = 0
            bottlenecks.append(
                f"{product.name} được thiết kế cho nhóm thiết bị {', '.join(compat_cats)}, không phù hợp kích thước với {device.name}."
            )
        else:
            status = "full"
            score = 100
            max_watts = int(specs.get("wattage", 0))
            if specs.get("provides_magnetic_ring"):
                if device.supports_magsafe:
                    reasons.append(f"Gia cường lực hít MagSafe/Qi2 cho {device.name} với vòng nam châm N52 mỏng 1.1mm.")
                else:
                    reasons.append(
                        f"Bổ sung vòng nam châm chuẩn Qi2/MagSafe cho {device.name}, mở khóa khả năng hít pin dự phòng & đế sạc từ tính."
                    )
            else:
                reasons.append(f"Kích thước ngăn chống sốc EVA 360° vừa vặn để bảo vệ {device.name} cùng phụ kiện đi kèm.")

    return CompatibilityResult(
        product_id=product.id,
        status=status,
        label=_status_label(status),
        score=score,
        max_supported_watts=max_watts,
        bottlenecks=bottlenecks,
        reasons=reasons,
    )


def enrich_product(product: Product, device: Device | None) -> ProductWithCompat:
    """Attach compatibility analysis to a product when a device is provided."""
    compat = evaluate_product_compatibility(device, product) if device is not None else None
    return ProductWithCompat(**product.model_dump(), compatibility=compat)


def check_combo_compatibility(device_id: str, product_ids: list[str]) -> CompatibilityCheckResponse:
    """Analyze individual and cross-item compatibility for a device + accessory combo."""
    device = DEVICE_MAP[device_id]
    products = [PRODUCT_MAP[pid] for pid in product_ids]
    item_results = [evaluate_product_compatibility(device, p) for p in products]

    combo_bottlenecks: list[str] = []
    combo_recommendations: list[str] = []

    chargers = [p for p in products if p.category == "charger"]
    cables = [p for p in products if p.category == "cable"]
    powerbanks = [p for p in products if p.category == "powerbank"]
    hubs = [p for p in products if p.category == "hub"]
    has_magnetic_case = any(p.specs.get("provides_magnetic_ring") for p in products)

    # 1. Power source + cable bottleneck check
    sources = chargers + powerbanks
    max_source_watts = max(
        (int(s.specs.get("single_port_max_watts") or s.specs.get("wattage", 0)) for s in sources),
        default=0,
    )
    usbc_cables = [c for c in cables if c.specs.get("connector_to") == "USB-C"]

    if max_source_watts > 60 and usbc_cables:
        max_cable_watts = max(int(c.specs.get("wattage", 0)) for c in usbc_cables)
        if max_cable_watts <= 60:
            combo_bottlenecks.append(
                f"Nghẽn cổ chai dây cáp: Nguồn sạc cung cấp tới {max_source_watts}W nhưng cáp trong combo chỉ chịu tối đa {max_cable_watts}W (3A), làm công suất thực tế bị chặn ở {max_cable_watts}W."
            )
            combo_recommendations.append(
                "Đổi sang VOLTGEAR Cáp Dù USB4 240W Có Màn Hình OLED để mở khóa toàn bộ công suất PD 3.1 và dòng PPS 5A."
            )

    # 2. Lightning device + USB-C cable / USB-C Hub
    if device.port_type == "Lightning":
        if usbc_cables:
            combo_bottlenecks.append(
                f"Xung đột cổng kết nối: {device.name} dùng cổng Lightning, không thể cắm cáp USB-C to USB-C."
            )
            combo_recommendations.append(
                "Thay cáp USB-C to USB-C bằng Anker PowerLine III USB-C to Lightning MFi 30W."
            )
        if hubs:
            combo_bottlenecks.append(
                f"Xung đột Hub: {device.name} (cổng Lightning) không hỗ trợ kết nối trực tiếp Hub USB-C / Thunderbolt."
            )

    # 3. Non-MagSafe smartphone + MagSafe/Qi2 powerbank with or without magnetic case
    magsafe_pbs = [
        p for p in powerbanks if p.specs.get("supports_magsafe") or p.specs.get("supports_qi2")
    ]
    if magsafe_pbs and device.category == "smartphone" and not device.supports_magsafe:
        if not has_magnetic_case:
            combo_bottlenecks.append(
                f"Thiếu ốp lưng từ tính: {device.name} không có nam châm tích hợp; pin dự phòng Qi2/MagSafe sẽ không thể hít chắc vào mặt lưng."
            )
            combo_recommendations.append(
                "Thêm Pitaka Ốp Lưng Sợi Aramid Từ Tính Chuẩn Qi2 / MagSafe vào combo để hít nam châm N52 và giữ căn chỉnh cuộn sạc 15W tối ưu."
            )
        else:
            combo_recommendations.append(
                f"Phối hợp chuẩn xác: Ốp lưng Aramid Qi2 đã bổ sung vòng nam châm N52 giúp {device.name} hít chặt pin dự phòng Qi2."
            )

    # 4. Hub + charger passthrough check
    if hubs and chargers:
        best_charger_w = max(int(c.specs.get("wattage", 0)) for c in chargers)
        passthrough_w = max(0, min(best_charger_w, 100) - 15)
        if device.max_charging_watts >= 65 and passthrough_w < 60:
            combo_bottlenecks.append(
                f"Sụt áp qua Hub: Hub giữ lại ~15W vận hành các cổng ngoại vi; với củ sạc {best_charger_w}W, công suất truyền về {device.name} chỉ còn ~{passthrough_w}W."
            )
            combo_recommendations.append(
                "Nâng cấp lên củ sạc VOLTGEAR GaN Titan 140W cấp nguồn cho Hub để giữ mức sạc ngược 85W ổn định."
            )

    # 5. High-wattage device under-powered warning across combo
    if sources and device.max_charging_watts >= 100:
        effective_cap = max_source_watts
        if usbc_cables:
            effective_cap = min(max_source_watts, max(int(c.specs.get("wattage", 0)) for c in usbc_cables))
        if effective_cap < 65:
            combo_bottlenecks.append(
                f"Thiếu hụt công suất cho {device.name}: Tổng chuỗi sạc chỉ đạt tối đa {effective_cap}W, chưa đáp ứng tốt ngưỡng tải cao của thiết bị ({device.max_charging_watts}W)."
            )

    # 6. Missing cable hint when user selects a charger alone
    if chargers and not cables and device.port_type != "Lightning":
        combo_recommendations.append(
            "Combo hiện chỉ có củ sạc — cân nhắc thêm cáp USB4 240W để theo dõi Watt thực tế và đạt tốc độ sạc tối đa."
        )
    elif chargers and not cables and device.port_type == "Lightning":
        combo_recommendations.append(
            "Củ sạc USB-C cần đi kèm cáp USB-C to Lightning MFi 30W để kết nối với iPhone 14 Pro."
        )

    # Compute synergy score
    avg_item_score = sum(r.score for r in item_results) / len(item_results)
    incompatible_count = sum(1 for r in item_results if r.status == "incompatible")
    penalty = (len(combo_bottlenecks) * 16) + (incompatible_count * 24)
    bonus = 8 if (magsafe_pbs and device.category == "smartphone" and not device.supports_magsafe and has_magnetic_case) else 0

    # If magnetic case resolved the MagSafe PB partial score on non-MagSafe phone, soften PB penalty
    if magsafe_pbs and device.category == "smartphone" and not device.supports_magsafe and has_magnetic_case:
        bonus += 6

    synergy_score = max(0, min(100, round(avg_item_score - penalty + bonus)))

    if not combo_bottlenecks and incompatible_count == 0 and not combo_recommendations:
        combo_recommendations.append(
            f"Chuỗi phụ kiện đồng bộ 100% cho {device.name} — không phát hiện điểm nghẽn công suất hay giao thức."
        )

    return CompatibilityCheckResponse(
        device=device,
        items=item_results,
        synergy_score=synergy_score,
        combo_bottlenecks=combo_bottlenecks,
        combo_recommendations=combo_recommendations,
    )


def _select_bundle_for_device(device: Device, use_case: UseCaseType) -> tuple[str, str, list[str]]:
    """Return curated (title, rationale, product_ids) for any device and use case."""
    if device.id == "macbook-pro-16-m4":
        mapping = {
            "all-in-one": (
                'Hệ Sinh Thái Toàn Diện MacBook Pro 16" M4',
                "Đủ combo sạc GaN 140W PD 3.1, cáp OLED 240W 40Gbps, Dock Thunderbolt 4 xuất Dual 4K và túi EVA bảo vệ 360°.",
                ["charger-gan-140w-pro", "cable-usb4-240w-oled", "hub-tb4-dock-11in1", "sleeve-tech-armor-16"],
            ),
            "travel": (
                'Combo Công Tác Bay Xa MacBook Pro 16" M4',
                "Pin dự phòng 25.000mAh 145W chuẩn hàng không 90Wh kết hợp sạc GaN 140W và cáp OLED 240W cho hiệu năng tối đa mọi lúc.",
                ["charger-gan-140w-pro", "cable-usb4-240w-oled", "pb-laptop-25k-145w", "sleeve-tech-armor-16"],
            ),
            "desk-pro": (
                'Trạm Làm Việc Studio Thunderbolt 4',
                "Khai thác trọn vẹn băng thông 40Gbps, xuất 2 màn hình 4K60Hz, mạng LAN 2.5GbE và cấp nguồn ổn định bằng củ GaN 140W.",
                ["hub-tb4-dock-11in1", "charger-gan-140w-pro", "cable-usb4-240w-oled"],
            ),
            "fast-charge": (
                'Combo Sạc Siêu Tốc 140W PD 3.1 EPR',
                "Cặp đôi hoàn hảo VOLTGEAR GaN 140W + Cáp E-Marker 240W hiển thị Watt giúp MacBook Pro 16\" nạp 0–50% chỉ trong ~28 phút.",
                ["charger-gan-140w-pro", "cable-usb4-240w-oled"],
            ),
        }
        return mapping[use_case]

    if device.id == "macbook-air-13-m3":
        mapping = {
            "all-in-one": (
                'Combo Tối Ưu MacBook Air 13" M3',
                "Gọn nhẹ đúng chất Air với củ GaN 65W, cáp USB4 240W, Hub 7-in-1 4K60Hz và túi chống sốc 360°.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled", "hub-usbc-travel-7in1", "sleeve-tech-armor-16"],
            ),
            "travel": (
                'Combo Di Chuyển Nhẹ Nhàng MacBook Air M3',
                "Củ sạc gập gọn 132g, pin dự phòng 145W sạc đầy hơn 1.5 lần MacBook Air cùng Hub du lịch chỉ 82g.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled", "pb-laptop-25k-145w", "hub-usbc-travel-7in1"],
            ),
            "desk-pro": (
                'Góc Làm Việc Chuyên Nghiệp MacBook Air M3',
                "Mở rộng 11 cổng kết nối Thunderbolt 4 cùng sạc GaN 140W dư dả cho cả MacBook lẫn thiết bị ngoại vi.",
                ["hub-tb4-dock-11in1", "charger-gan-140w-pro", "cable-usb4-240w-oled"],
            ),
            "fast-charge": (
                'Combo Sạc Nhanh 65W Siêu Gọn',
                "Đạt mức sạc nhanh tối ưu ~65W cho MacBook Air M3 với chi phí tiết kiệm và kích thước bỏ túi.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled"],
            ),
        }
        return mapping[use_case]

    if device.id == "ipad-pro-13-m4":
        mapping = {
            "all-in-one": (
                'Bộ Sáng Tạo Toàn Diện iPad Pro 13" M4',
                "Khai phóng cổng Thunderbolt/USB4 của iPad Pro M4 để xuất màn hình rời 4K/6K, đọc thẻ nhớ SD và bảo vệ thân máy siêu mỏng.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled", "hub-usbc-travel-7in1", "sleeve-tech-armor-16"],
            ),
            "travel": (
                'Combo Làm Việc Di Động iPad Pro M4',
                "Pin dự phòng 145W + Hub 7-in-1 mỏng nhẹ giúp chỉnh ảnh RAW và trình chiếu ở bất kỳ đâu.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled", "pb-laptop-25k-145w", "sleeve-tech-armor-16"],
            ),
            "desk-pro": (
                'Biến iPad Pro M4 Thành Desktop 40Gbps',
                "Kết hợp Dock Thunderbolt 4 11-in-1 xuất màn hình lớn, gắn SSD tốc độ cao và cấp nguồn ổn định.",
                ["hub-tb4-dock-11in1", "charger-gan-65w-slim", "cable-usb4-240w-oled"],
            ),
            "fast-charge": (
                'Combo Sạc Nhanh 45W Cho iPad Pro M4',
                "Củ sạc GaN 65W + cáp dù 240W đảm bảo iPad Pro 13\" nhận đủ 35W–45W và dư cổng sạc thêm iPhone.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled"],
            ),
        }
        return mapping[use_case]

    if device.id == "rog-ally-x":
        mapping = {
            "all-in-one": (
                "Combo Gaming Toàn Diện ASUS ROG Ally X",
                "Đảm bảo nguồn 100W–140W để mở khóa Turbo Mode 30W ngay cả khi nối Hub xuất màn hình chơi game 4K60Hz.",
                ["charger-gan-140w-pro", "cable-usb4-240w-oled", "hub-usbc-travel-7in1", "sleeve-tech-armor-16"],
            ),
            "travel": (
                "Combo Chiến Game Xuyên Chuyến Bay ROG Ally X",
                "Pin dự phòng 25.000mAh 145W tăng gấp đôi thời lượng chơi game AAA ở mức Turbo 30W mà vẫn chuẩn hàng không 90Wh.",
                ["pb-laptop-25k-145w", "cable-usb4-240w-oled", "charger-gan-65w-slim", "sleeve-tech-armor-16"],
            ),
            "desk-pro": (
                "Dock Gaming Desktop 40Gbps ROG Ally X",
                "Kết nối màn hình rời, mạng LAN 2.5GbE độ trễ cực thấp và cấp đủ 85W–100W qua Dock Thunderbolt 4 / USB4.",
                ["hub-tb4-dock-11in1", "charger-gan-140w-pro", "cable-usb4-240w-oled"],
            ),
            "fast-charge": (
                "Combo Sạc Turbo 30W Mode ROG Ally X",
                "Củ GaN 65W + cáp USB4 240W đủ điện áp 20V mở khóa chế độ Turbo tối đa trên ROG Ally X.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled"],
            ),
        }
        return mapping[use_case]

    if device.id == "iphone-14-pro":
        mapping = {
            "all-in-one": (
                "Combo Hoàn Hảo iPhone 14 Pro (MFi + MagSafe)",
                "Kết hợp cáp USB-C to Lightning MFi chính hãng, pin hít từ tính Qi2 15W và ốp Aramid siêu mỏng.",
                ["charger-gan-35w-mini", "cable-mfi-lightning-30w", "pb-qi2-magsafe-10k", "case-qi2-aramid-armor"],
            ),
            "travel": (
                "Combo Du Lịch Gọn Nhẹ iPhone 14 Pro",
                "Pin hít nam châm Qi2 10.000mAh kiêm chân đế xem phim cùng củ sạc mini 35W và cáp MFi siêu bền.",
                ["pb-qi2-magsafe-10k", "charger-gan-35w-mini", "cable-mfi-lightning-30w"],
            ),
            "desk-pro": (
                "Góc Làm Việc Sạc Đa Thiết Bị iPhone 14 Pro",
                "Củ sạc GaN 65W 3 cổng kèm cáp Lightning MFi giúp sạc nhanh iPhone 14 Pro cùng lúc với iPad hoặc tai nghe.",
                ["charger-gan-65w-slim", "cable-mfi-lightning-30w", "case-qi2-aramid-armor"],
            ),
            "fast-charge": (
                "Combo Sạc Nhanh Chuẩn Apple MFi 27W",
                "Nạp 0–50% pin iPhone 14 Pro trong 28 phút với chứng chỉ MFi C94 an toàn tuyệt đối cho pin.",
                ["charger-gan-35w-mini", "cable-mfi-lightning-30w"],
            ),
        }
        return mapping[use_case]

    if device.id in ("galaxy-s25-ultra", "pixel-9-pro"):
        is_samsung = device.id == "galaxy-s25-ultra"
        charger_fast = "charger-gan-65w-slim" if is_samsung else "charger-gan-35w-mini"
        mapping = {
            "all-in-one": (
                f"Hệ Sinh Thái Qi2 & Sạc Siêu Nhanh {device.name}",
                "Bổ sung ốp Aramid nam châm N52 chuẩn Qi2 để hít chặt pin dự phòng 15W, kết hợp cáp E-Marker 5A đạt sạc nhanh PPS tối đa.",
                ["charger-gan-65w-slim", "cable-usb4-240w-oled", "pb-qi2-magsafe-10k", "case-qi2-aramid-armor"],
            ),
            "travel": (
                f"Combo Du Lịch Không Dây Qi2 Cho {device.name}",
                "Ốp từ tính Aramid kết hợp pin hít Anker MagGo Qi2 và củ sạc mini gọn nhẹ loại bỏ dây rợ vướng víu.",
                ["case-qi2-aramid-armor", "pb-qi2-magsafe-10k", "charger-gan-35w-mini"],
            ),
            "desk-pro": (
                f"Combo Xuất Hình DeX / Desktop {device.name}",
                "Xuất màn hình 4K60Hz qua Hub 7-in-1 kết hợp cáp 40Gbps và củ GaN 65W cấp nguồn PPS ổn định.",
                ["hub-usbc-travel-7in1", "charger-gan-65w-slim", "cable-usb4-240w-oled"],
            ),
            "fast-charge": (
                f"Combo Sạc Siêu Nhanh PPS Chuẩn 5A ({device.name})",
                "Củ sạc hỗ trợ PPS kết hợp cáp E-Marker 5A giúp kích hoạt công suất đỉnh không bị tụt dòng.",
                [charger_fast, "cable-usb4-240w-oled"],
            ),
        }
        return mapping[use_case]

    # Default: iphone-16-pro-max
    mapping = {
        "all-in-one": (
            "Combo Flagship Toàn Diện iPhone 16 Pro Max",
            "Đủ bộ sạc nhanh USB-C PD, cáp USB4 40Gbps quay ProRes ra SSD, pin hít Qi2 15W và ốp Aramid MagSafe.",
            ["charger-gan-65w-slim", "cable-usb4-240w-oled", "pb-qi2-magsafe-10k", "case-qi2-aramid-armor"],
        ),
        "travel": (
            "Combo Du Lịch MagSafe / Qi2 iPhone 16 Pro Max",
            "Pin hít không dây Qi2 15W + ốp Aramid lực bám 1.4x và củ GaN mini 35W bỏ túi cực gọn.",
            ["pb-qi2-magsafe-10k", "case-qi2-aramid-armor", "charger-gan-35w-mini"],
        ),
        "desk-pro": (
            "Combo Creator Xuất Hình 4K60Hz iPhone 16 Pro Max",
            "Xuất màn hình rời qua HDMI 4K60Hz, đọc thẻ SD máy ảnh trực tiếp vào iPhone và truyền file 10Gbps.",
            ["hub-usbc-travel-7in1", "cable-usb4-240w-oled", "charger-gan-65w-slim"],
        ),
        "fast-charge": (
            "Combo Sạc Nhanh USB-C PD 45W Peak",
            "Sạc nhanh USB-C PD kèm màn hình OLED kiểm tra công suất Watt thời gian thực trên cáp.",
            ["charger-gan-35w-mini", "cable-usb4-240w-oled"],
        ),
    }
    return mapping[use_case]


def recommend_combo(device_id: str, use_case: UseCaseType) -> RecommendComboResponse:
    """Build a curated accessory bundle with compatibility scores and bundle discount."""
    device = DEVICE_MAP[device_id]
    title, rationale, product_ids = _select_bundle_for_device(device, use_case)

    products = [PRODUCT_MAP[pid] for pid in product_ids]
    enriched = [enrich_product(p, device) for p in products]
    check = check_combo_compatibility(device_id, product_ids)

    total_vnd = sum(p.price_vnd for p in products)
    # 10% bundle discount rounded to nearest 1,000 VND
    bundle_discount_vnd = round((total_vnd * 0.10) / 1000) * 1000
    final_vnd = total_vnd - bundle_discount_vnd

    return RecommendComboResponse(
        device=device,
        use_case=use_case,
        title=title,
        rationale=rationale,
        products=enriched,
        synergy_score=check.synergy_score,
        total_vnd=total_vnd,
        bundle_discount_vnd=bundle_discount_vnd,
        final_vnd=final_vnd,
    )
