# Báo cáo Kỹ thuật Chuyên sâu: Kiến trúc UI/UX Thương mại Điện tử Phụ kiện Công nghệ, Thanh toán Một chạm & EMVCo Payment Tokenization

**Hệ thống tham chiếu:** VOLTGEAR — Nền tảng Thương mại Điện tử Phụ kiện Công nghệ  
**Phạm vi tài liệu:** Thiết kế UI/UX chuyên biệt, Quy trình One-Tap Checkout, Giao thức EMVCo Payment Tokenization, Bảo mật Phần cứng Apple Pay vs Google Pay, Mô hình Đe dọa (Threat Model) và Chiến lược Tuân thủ PCI-DSS tại Việt Nam.

---

## Mục lục

1. [Phần 1: Thiết kế UI/UX cho Website Phụ kiện Công nghệ](#phần-1-thiết-kế-uiux-cho-website-phụ-kiện-công-nghệ)
2. [Phần 2: Thiết kế Quy trình Thanh toán Một chạm (One-Tap Checkout)](#phần-2-thiết-kế-quy-trình-thanh-toán-một-chạm-one-tap-checkout)
3. [Phần 3: Phân tích Chuyên sâu Cơ chế EMVCo Payment Tokenization](#phần-3-phân-tích-chuyên-sâu-cơ-chế-emvco-payment-tokenization)
4. [Phần 4: So sánh Kiến trúc Bảo mật Phần cứng & Xác thực Sinh trắc học: Apple Pay vs Google Pay](#phần-4-so-sánh-kiến-trúc-bảo-mật-phần-cứng--xác-thực-sinh-trắc-học-apple-pay-vs-google-pay)
5. [Phần 5: Phân tích Mô hình Đe dọa & Phòng thủ (Threat Model)](#phần-5-phân-tích-mô-hình-đe-dọa--phòng-thủ-threat-model)
6. [Phần 6: Khuyến nghị Triển khai tại Thị trường Việt Nam & Tối ưu PCI-DSS](#phần-6-khuyến-nghị-triển-khai-tại-thị-trường-việt-nam--tối-ưu-pci-dss)

---

## Phần 1: Thiết kế UI/UX cho Website Phụ kiện Công nghệ

Khác với ngành hàng thời trang hay tiêu dùng nhanh (FMCG) vốn phụ thuộc nhiều vào cảm xúc hình ảnh, hành vi mua sắm **phụ kiện công nghệ** (củ sạc GaN, cáp sạc công suất cao, pin dự phòng, hub chuyển đổi USB4/Thunderbolt, phụ kiện từ tính Qi2/MagSafe) mang tính **kỹ thuật cao và nhạy cảm với sự tương thích**. Người dùng thường rời bỏ trang sản phẩm do ba rào cản chính: (1) thông số kỹ thuật rời rạc, khó đọc; (2) không rõ sản phẩm nào vượt trội khi so sánh nhiều mã (SKU); và (3) lo ngại mua nhầm phụ kiện gây **nghẽn cổ chai công suất** hoặc không khớp chuẩn giao tiếp với thiết bị hiện có.

### 1.1. Tối ưu Hiển thị Thông số Kỹ thuật (Technical Spec Presentation)

#### a) Bố cục Bento Grid cho Thông số Trọng tâm
Thay vì đặt một bảng HTML dài 20–30 dòng chữ nhỏ gây quá tải nhận thức (cognitive overload), trang chi tiết sản phẩm (PDP) tổ chức thông số theo **Bento Grid** (lưới bất đối xứng phân cụm theo ngữ nghĩa):
- **Ô lớn (Primary Power Tile):** Nhấn mạnh công suất đỉnh (`140W PD 3.1`), kiến trúc bán dẫn (`GaN II / GaNPro`), và chứng nhận an toàn nhiệt.
- **Ô giao thức (Protocol Matrix Tile):** Liệt kê dưới dạng chip/badge trực quan (`USB-PD 3.1 EPR`, `PPS 3.3–21V`, `QC 4+`, `Qi2 15W`).
- **Ô băng thông & xuất hình (I/O & Bandwidth Tile):** Hiển thị tốc độ truyền (`40 Gbps USB4`), chuẩn xuất hình (`Dual 4K@60Hz / 8K@30Hz`), hoặc dây dẫn (`E-Marker 5A / 240W`).
- **Ô cơ lý (Physical Form Tile):** Trọng lượng (`g`), kích thước (`mm`), chiều dài dây (`m`), chất liệu vỏ chống cháy (`PC V0` / nhôm CNC).

#### b) Sơ đồ Phân bổ Công suất Đa cổng (Power Distribution Diagram)
Một lỗi UX phổ biến ở củ sạc nhiều cổng là ghi *"Tổng công suất 140W"* nhưng không giải thích cách chia điện khi cắm đồng thời nhiều thiết bị. Giao diện VOLTGEAR trực quan hóa **Power Distribution Matrix** theo từng kịch bản sử dụng:
- **1 cổng đơn (Single-Port):** `USB-C1: 140W (28V⎓5A)` — đủ cho MacBook Pro 16" M4 sạc nhanh.
- **2 cổng đồng thời (Dual-Port):** `USB-C1: 100W` + `USB-C2: 35W` — vừa sạc laptop văn phòng vừa sạc nhanh điện thoại.
- **3–4 cổng đồng thời (Full Load):** `USB-C1: 65W` + `USB-C2: 45W` + `USB-A: 18W` — minh họa bằng thanh tỷ lệ (proportional wattage bar) kèm cảnh báo ngưỡng sụt áp tức thời khi cắm thêm thiết bị (re-negotiation handshake).

#### c) Chuẩn hóa Typography với `tabular-nums`
Toàn bộ giá trị định lượng (giá tiền VND, công suất `W`, dung lượng `mAh`, tốc độ `Gbps`, độ trễ `ms`, tỷ lệ `%`) bắt buộc áp dụng thuộc tính CSS `font-variant-numeric: tabular-nums` (trong Tailwind: class `tabular-nums`). Cơ chế này đảm bảo mọi chữ số từ `0` đến `9` chiếm cùng một độ rộng ngang (monospaced digits trong font proportional):
- Khi đặt giá `1.890.000 ₫` bên dưới `950.000 ₫` hoặc so sánh `140 W` với `65 W` theo cột dọc, các chữ số và đơn vị thẳng hàng tuyệt đối theo trục phải, giúp mắt quét (visual scanning) nhanh hơn và loại bỏ hiện tượng giật layout (layout shift) khi bộ đếm thời gian/giá tiền thay đổi động.

### 1.2. Ma trận So sánh Sản phẩm (Product Comparison Matrix)

Để hỗ trợ người dùng ra quyết định giữa 2–4 phụ kiện cùng phân khúc (ví dụ: so sánh 3 củ sạc GaN 100W–140W), thanh **Compare Dock** nổi cố định ở đáy màn hình kích hoạt Ma trận So sánh với hai tính năng trọng yếu:

1. **Diff Toggle ("Chỉ hiện điểm khác biệt"):**
   - So sánh đối xứng từng cặp thuộc tính `specs[key]` trên tập sản phẩm đang chọn.
   - Khi bật chế độ Diff, các hàng có giá trị đồng nhất trên tất cả sản phẩm (ví dụ: cùng thương hiệu, cùng chuẩn `USB-C`, cùng bảo hành 24 tháng) sẽ được ẩn đi; chỉ giữ lại các thông số phân biệt (công suất, số cổng, trọng lượng, hiệu suất giá/Watt). Cơ chế này giảm trung bình 40%–55% số dòng cần đọc.
2. **Best-in-Class Highlight:**
   - Hệ thống gán quy tắc tối ưu cho từng đại lượng số:
     - **Maximize (Càng cao càng tốt):** Công suất (`W`), Dung lượng (`mAh`), Băng thông (`Gbps`), Số cổng (`ports`), Điểm đánh giá (`rating`).
     - **Minimize (Càng thấp càng tốt):** Giá bán (`price_vnd`), Trọng lượng (`weight_g`), Độ dày (`mm`).
   - Ô đạt ngưỡng tốt nhất được đánh dấu bằng badge `Tốt nhất nhóm` với màu nhấn ngữ nghĩa (`--success`), giúp người dùng nhận diện ngay SKU tối ưu nhất cho tiêu chí họ quan tâm.

### 1.3. Kiến trúc Công cụ Tư vấn Độ tương thích Thiết bị (Compatibility Rule Engine)

Thay vì để người dùng tự suy đoán chuẩn sạc, VOLTGEAR xây dựng **Device Compatibility & Synergy Rule Engine** hoạt động theo mô hình đồ thị phụ thuộc (`Device -> Accessory -> Cross-Accessory`):

#### Mô hình Dữ liệu Đầu vào
- **Hồ sơ Thiết bị (`Device Profile`):** Định danh cổng vật lý (`USB-C`, `Lightning`), chuẩn sạc hỗ trợ (`USB-PD 3.1`, `PPS`, `MagSafe`, `Qi2`), công suất nhận tối đa (`max_charge_watts`), khả năng xuất hình (`DP Alt Mode`, `Thunderbolt 4 / USB4`), và yêu cầu từ tính.
- **Hồ sơ Phụ kiện (`Accessory Spec`):** Nhóm (`charger`, `cable`, `powerbank`, `hub`, `protection`), công suất phát/tải tối đa (`max_watts`), chip nội tuyến (`E-Marker`), chuẩn giao tiếp, băng thông.

#### Cơ chế Phát hiện Nghẽn Cổ Chai (Bottleneck Detection Rules)
Rule Engine đánh giá hai cấp độ: **Tương thích đơn lẻ (Item-to-Device)** và **Tương thích tổ hợp chéo (Cross-Item Synergy)**:

| Mã quy tắc | Kịch bản tổ hợp / Thiết bị | Điều kiện kích hoạt (Rule Condition) | Trạng thái & Cảnh báo kỹ thuật |
| :--- | :--- | :--- | :--- |
| `RULE_CABLE_BOTTLENECK` | Củ sạc công suất cao + Cáp thường + Thiết bị hỗ trợ sạc nhanh | `charger.watts > cable.max_watts` và `device.max_watts > cable.max_watts` | **Có giới hạn:** Ví dụ củ GaN 140W ghép với cáp 60W (3A không có E-Marker 5A) → toàn mạch bị nghẽn tại **60W**, mất 57% công suất thiết kế. |
| `RULE_CONNECTOR_MISMATCH` | Thiết bị cổng cũ + Cáp chuẩn mới (hoặc ngược lại) | `device.port == "Lightning"` và `cable.connectors == "USB-C to USB-C"` | **Không tương thích:** iPhone 14 Pro sử dụng cổng Lightning không thể cắm trực tiếp cáp USB-C to USB-C (cần cáp USB-C to Lightning). |
| `RULE_MAGNETIC_GAP` | Thiết bị Android không có vòng từ tính + Sạc dự phòng MagSafe/Qi2 | `!device.native_magsafe` và `accessory.requires_magnetic_snap` và chưa có ốp từ tính trong giỏ | **Có giới hạn:** Galaxy S25 Ultra hỗ trợ sạc không dây nhưng thiếu nam châm căn chỉnh, dễ lệch cuộn dây gây nóng và rớt công suất xuống 5W–7.5W nếu không dùng ốp Qi2/MagSafe. |
| `RULE_UNDER_WATTAGE` | Laptop hiệu năng cao + Củ sạc công suất nhỏ | `device.category == "laptop"` và `charger.watts < device.recommended_min_watts` | **Có giới hạn:** MacBook Pro 16" M4 (chuẩn 140W) dùng củ 30W–45W vẫn nhận điện khi máy nghỉ nhưng sẽ sụt pin khi chạy tác vụ nặng (render/compile). |
| `RULE_DISPLAY_ALTMODE` | Hub xuất hình 4K/8K + Cáp sạc thuần USB 2.0 | `hub.supports_display` và `cable.speed_gbps <= 0.48` | **Nghẽn xuất hình:** Cáp sạc USB 2.0 (480 Mbps) thiếu làn dữ liệu SuperSpeed nên không truyền được tín hiệu DisplayPort Alt Mode qua Hub. |

Kết quả cuối cùng được tổng hợp thành **Synergy Score (0–100)** kèm gợi ý nâng cấp thành phần yếu nhất trong chuỗi (ví dụ: *"Thay cáp 60W bằng cáp USB-C 240W E-Marker để mở khóa đủ 140W cho MacBook Pro"*), đồng thời cung cấp bộ đề xuất Combo tự động theo ngữ cảnh (`all-in-one`, `travel`, `desk-pro`, `fast-charge`).

---

## Phần 2: Thiết kế Quy trình Thanh toán Một chạm (One-Tap Checkout)

Trong thương mại điện tử hiện đại, bước thanh toán (Checkout) là điểm rò rỉ doanh thu lớn nhất. Trên thiết bị di động — nơi chiếm hơn 70% lưu lượng truy cập mua phụ kiện công nghệ — việc bắt người dùng điền biểu mẫu dài dòng trên bàn phím ảo tạo ra ma sát cực lớn cả về thao tác vật lý lẫn tâm lý bảo mật.

### 2.1. Phân tích Funnel: Thanh toán Truyền thống vs One-Tap Apple Pay / Google Pay

#### Luồng Truyền thống (Traditional Card Checkout — 6 bước, 14 trường nhập liệu, ~68 giây)
1. **Bước 1 — Giỏ hàng:** Kiểm tra SKU, nhấn "Tiến hành thanh toán", chờ chuyển trang.
2. **Bước 2 — Định danh tài khoản:** Đăng nhập hoặc chọn mua không cần tài khoản (Guest Email).
3. **Bước 3 — Nhập địa chỉ giao hàng (6–7 trường):** Họ tên, Số điện thoại, Email, Tỉnh/Thành phố, Quận/Huyện, Phường/Xã, Địa chỉ chi tiết.
4. **Bước 4 — Chọn phương thức vận chuyển:** Chờ tính cước, chọn đơn vị giao nhận.
5. **Bước 5 — Nhập thông tin thẻ (4–5 trường):** Số thẻ PAN 16 chữ số, Ngày hết hạn (MM/YY), Mã bảo mật CVV/CVC, Tên chủ thẻ, (và địa chỉ thanh toán nếu khác).
6. **Bước 6 — Xác thực 3-D Secure (3DS1/3DS2):** Chờ chuyển hướng sang trang ngân hàng phát hành, mở app SMS/Banking lấy OTP 6 số và nhập lại.

Tổng cộng người dùng phải thực hiện **14 trường nhập liệu thủ công**, mất trung bình **~68 giây** trong điều kiện lý tưởng, với rủi ro gõ sai số thẻ/địa chỉ hoặc hết phiên OTP.

#### Luồng Một chạm (One-Tap Express Checkout — 1 bước, 0 trường nhập liệu, ~2.4 giây)
1. **Chạm nút `Apple Pay` hoặc `Google Pay`:** Hệ điều hành bật **Native Payment Sheet** ngay trên ngữ cảnh trang hiện tại (không chuyển hướng).
2. **Xác nhận mặc định (0 trường gõ phím):** Ví đã lưu sẵn địa chỉ giao hàng, email, số điện thoại và thẻ mặc định; chi phí ship được tính bất đồng bộ trong vòng vài trăm mili-giây.
3. **Xác thực sinh trắc học cục bộ:** Người dùng nhấn đúp nút sườn + Face ID / Touch ID (iOS) hoặc xác nhận qua `BiometricPrompt` (Android) / Passkey.
4. **Hoàn tất:** Ví trả về token mã hóa (DPAN + Dynamic Cryptogram), backend gửi PSP cấp phép và hiển thị màn hình xác nhận đơn hàng trong **~2.4 giây**.

### 2.2. Bảng So sánh Chỉ số UX & Hiệu suất Chuyển đổi

| Tiêu chí UX / Kỹ thuật | Thanh toán Thẻ Truyền thống | One-Tap (Apple Pay / Google Pay) | Mức cải thiện |
| :--- | :--- | :--- | :--- |
| **Số bước (Funnel Steps)** | **6 bước** tuần tự qua nhiều trang/modal | **1 bước** (1 Payment Sheet duy nhất) | **-83.3%** số bước |
| **Số trường nhập liệu (Typed Fields)** | **14 trường** (địa chỉ + liên hệ + thông tin thẻ + OTP) | **0 trường** (lấy từ OS Wallet Profile) | **-100%** thao tác gõ |
| **Thời gian hoàn tất trung bình** | **~68.0 giây** | **~2.4 giây** | Nhanh gấp **28.3 lần** |
| **Xác thực chủ thẻ (SCA/3DS)** | Chuyển hướng/Popup OTP SMS (~15–25s, hay rớt mạng) | Sinh trắc học phần cứng CDCVM (~0.6s, miễn challenge) | Giảm mạnh tỷ lệ rớt bước OTP |
| **Rủi ro sai dữ liệu (Human Error)** | Cao (nhầm 16 số thẻ, sai CVV, thiếu số nhà) | Gần như bằng 0 (dữ liệu đã xác minh trong ví) | Loại bỏ lỗi nhập liệu |
| **Tỷ lệ chuyển đổi trên Mobile** | Thấp (~1.8% – 2.5%, bỏ giỏ ~75%+) | Cao (~4.5% – 6.2%, tăng 1.8x – 2.5x ở express funnel) | Tăng mạnh doanh thu mobile |

### 2.3. Thiết kế Điểm Chạm Express Checkout (Entry Points)

Để tối đa hóa hiệu quả, nút One-Tap phải xuất hiện đúng thời điểm ý định mua hàng đạt đỉnh (Peak Purchase Intent):
1. **Trang Chi tiết Sản phẩm (PDP Express Buy):** Đặt cạnh nút *"Thêm vào giỏ"*. Khi người dùng chỉ mua 1 phụ kiện cấp bách (ví dụ: cáp sạc hoặc củ GaN), hệ thống khởi tạo phiên One-Tap cho 1 SKU đó ngay lập tức mà không cần qua giỏ hàng.
2. **Mini-Cart Drawer (Ngăn kéo Giỏ hàng):** Đặt tại phần footer của ngăn kéo giỏ hàng trượt bên phải, cho phép chốt đơn ngay sau khi xem lại Combo tương thích.
3. **Đầu trang Checkout (Express Checkout Header):** Đặt ở vùng trên cùng của trang thanh toán với nhãn *"Thanh toán nhanh không cần nhập thông tin"*, tách biệt rõ bằng đường kẻ phân cách (`Hoặc nhập địa chỉ & thẻ thủ công bên dưới`) để người dùng không bị ép điền form trước khi thấy tùy chọn ví.

> [!NOTE]
> **Xử lý cập nhật địa chỉ & phí vận chuyển bất đồng bộ:** Khi người dùng thay đổi địa chỉ giao hàng ngay bên trong Apple Pay Sheet (`onshippingcontactselected`) hoặc Google Pay Sheet (`onPaymentDataChanged`), trình duyệt gửi yêu cầu nhẹ (`POST /api/shipping/quote` chỉ chứa quận/tỉnh, chưa tiết lộ địa chỉ chi tiết trước khi nhấn Pay) để tính lại `shipping_vnd` và `total_vnd` theo thời gian thực trước khi sinh chữ ký mật mã khóa cứng số tiền cuối cùng.

---

## Phần 3: Phân tích Chuyên sâu Cơ chế EMVCo Payment Tokenization

Chuẩn **EMVCo Payment Tokenisation Specification (Technical Framework)** ra đời nhằm loại bỏ việc lưu trữ và truyền tải số thẻ thật (**FPAN**) trên môi trường mạng công cộng và máy chủ thương mại điện tử, thay thế bằng mã định danh giao dịch giới hạn phạm vi gọi là **Payment Token (DPAN)**.

### 3.1. Vai trò của FPAN vs DPAN (Network Token)

- **FPAN (Funding Primary Account Number):** Là dãy 16–19 chữ số in trên thẻ vật lý (hoặc thẻ ảo gốc), gắn trực tiếp với tài khoản ngân hàng của chủ thẻ tại Tổ chức Phát hành (Issuer). Nếu lộ FPAN + ngày hết hạn + CVV, kẻ tấn công có thể tái sử dụng thẻ trên nhiều website không bật 3DS (đặc biệt là giao dịch MOTO hoặc merchant bảo mật yếu).
- **DPAN (Device/Domain Primary Account Number — Network Token):** Là dãy số thay thế có cùng định dạng 16 chữ số và thỏa mãn thuật toán kiểm tra Luhn (để tương thích hạ tầng thanh toán kế thừa ISO 8583), nhưng **không phải số thẻ thật**. Một FPAN có thể sinh ra nhiều DPAN độc lập:
  - DPAN #1 gắn riêng với iPhone 16 Pro Max của người dùng.
  - DPAN #2 gắn riêng với Pixel 9 Pro.
  - DPAN #3 là Merchant Token của nền tảng lưu thẻ.
  Khi người dùng mất điện thoại hoặc hệ thống Merchant bị tấn công, nhà phát hành chỉ cần thu hồi (revoke/suspend) DPAN bị ảnh hưởng mà **không cần khóa hay phát hành lại thẻ vật lý FPAN**.

### 3.2. Các Thực thể & Thành phần Mật mã Cốt lõi

1. **Token Service Provider (TSP):** Thực thể vận hành hạ tầng cấp phát, quản lý vòng đời và giải mã Token theo chuẩn EMVCo. Trong hệ sinh thái thẻ quốc tế, TSP chính là các mạng thẻ:
   - **Visa Token Service (VTS)**
   - **Mastercard Digital Enablement Service (MDES)**
   - **American Express Token Service (AETS) / JCB Token Service**
   TSP nắm giữ **Token Vault** — cơ sở dữ liệu bảo mật cao (HSM-backed) lưu bảng ánh xạ `DPAN <-> FPAN` cùng trạng thái (`Active`, `Suspended`, `Deactivated`) và các ràng buộc miền/thiết bị.
2. **Token Requestor & Token Requestor ID (TRID):** Thực thể yêu cầu cấp phát DPAN (như Apple Pay, Google Pay, hoặc PSP). Mỗi Token Requestor được cấp một mã **TRID gồm 11 chữ số** duy nhất (ví dụ `40010030273` cho Apple Pay trên mạng lưới tương ứng). TSP sử dụng TRID để xác định chính sách bảo mật và khóa mã hóa áp dụng cho Token.
3. **Dynamic Cryptogram (TAVV / DTVV):**
   - Trong thanh toán truyền thống, CVV/CVC2 là mã tĩnh in sau thẻ. Trong EMVCo Tokenization, mỗi giao dịch sinh ra một **Dynamic Cryptogram** dùng một lần duy nhất (Single-use): gọi là **TAVV** (*Token Authentication Verification Value* trong Visa) hoặc **DTVV** (*Digital Token Verification Value* trong Mastercard).
   - Cryptogram được tính bằng thuật toán mật mã đối xứng/HMAC hoặc chuẩn EMV 3DES/AES từ:
     $$\text{Cryptogram} = \text{Sign}_{K_{\text{token}}}(\text{DPAN} \parallel \text{ATC} \parallel \text{Amount} \parallel \text{Currency} \parallel \text{Nonce} \parallel \text{Merchant\_Domain\_Hash})$$
   - Trong đó **ATC** (*Application Transaction Counter*) tăng đơn điệu sau mỗi giao dịch, và **Nonce** (*Unpredictable Number*) do Merchant/PSP hoặc mạng lưới cấp ngẫu nhiên cho phiên thanh toán.
4. **ECI (Electronic Commerce Indicator):** Mã 2 chữ số (ví dụ Visa `05` / `07`, Mastercard UCAF `2`) đi kèm trong thông điệp cấp phép để báo cho Ngân hàng phát hành biết giao dịch đã được xác thực chủ thẻ trên thiết bị (**CDCVM — Consumer Device Cardholder Verification Method** như Face ID/BiometricPrompt) kết hợp với Network Token Cryptogram hợp lệ, qua đó đạt trạng thái tin cậy tương đương 3DS đã xác thực thành công.
5. **Domain / Merchant Binding:** Khi thanh toán trên Web, Apple Pay / Google Pay ràng buộc danh tính tên miền thanh toán (ví dụ `checkout.voltgear.vn`) và `Merchant ID` vào ngữ cảnh phiên làm việc đã ký chứng thư mTLS. Hash của domain này tham gia trực tiếp vào quá trình xác thực giao dịch, khiến Token/Cryptogram bị đánh cắp sẽ vô hiệu nếu gửi từ tên miền giả mạo.

### 3.3. Chu trình Detokenization tại Payment Gateway / Acquirer

1. **Merchant (VOLTGEAR):** Nhận gói dữ liệu thanh toán đã mã hóa từ trình duyệt (`PKPaymentToken` hoặc Google `PaymentData`), chuyển tiếp (pass-through) sang **PSP / Payment Gateway**. Server VOLTGEAR không giải mã được FPAN và thực tế chỉ lưu `order_id`, `dpan_last4` hoặc mã tham chiếu giao dịch từ PSP.
2. **PSP / Payment Gateway:** Giải mã lớp vỏ vận chuyển (transport encryption) bằng Private Key của PSP (nếu PSP giữ khóa giải mã Apple/Google) để trích xuất `DPAN`, `Expiry`, `Dynamic Cryptogram (TAVV/DTVV)`, `TRID`, `ECI`, và `Merchant Domain`. PSP gửi yêu cầu cấp phép (Authorization Request) qua **Acquirer** lên **Card Network**.
3. **Card Network & TSP (Detokenization):**
   - Bộ định tuyến mạng thẻ nhận thấy dải BIN của số thẻ thuộc dải Token BIN (`Token Range`) nên điều hướng qua **TSP (VTS / MDES)**.
   - TSP kiểm tra: (a) DPAN còn `Active` không? (b) `TRID` có khớp với Apple/Google Pay đã cấp DPAN này không? (c) `Dynamic Cryptogram` có khớp với `Amount`, `Nonce`, `ATC`, `Domain` không và `Nonce/ATC` đã từng được sử dụng trước đây chưa?
   - Nếu toàn bộ kiểm tra mật mã hợp lệ, TSP truy vấn **Token Vault** để thực hiện **Detokenization**: thay thế `DPAN` bằng `FPAN` thật tương ứng, đính kèm kết quả kiểm chứng Cryptogram (`Token Verification Result = Pass`) và chỉ số `ECI`.
4. **Issuer Bank (Ngân hàng Phát hành):** Nhận bản tin ISO 8583 / ISO 20022 chứa `FPAN` thật cùng cờ xác nhận từ TSP rằng giao dịch đã qua xác thực sinh trắc học thiết bị (CDCVM) và Token hợp lệ. Ngân hàng kiểm tra số dư/hạn mức, ghi nợ và trả mã `00 (Approved)` ngược về TSP → Acquirer → PSP → VOLTGEAR.

### 3.4. Sơ đồ Kiến trúc & Ranh giới Tin cậy (Flowchart)

```mermaid
flowchart TD
    subgraph TRUST_DEVICE["Vùng Phần cứng Thiết bị (SE / Secure Enclave / TEE)"]
        BIO["Xác thực Sinh trắc học<br/>(Face ID / Touch ID / BiometricPrompt)"]
        KEY["Khóa Ký Phần cứng & DPAN<br/>(Cô lập khỏi OS Kernel)"]
        CRYPTO["Sinh Dynamic Cryptogram<br/>(TAVV / DTVV + ATC + Nonce + Domain)"]
        BIO -->|"Mở khóa quyền ký (CDCVM)"| KEY
        KEY --> CRYPTO
    end

    subgraph TRUST_MERCHANT["Vùng Merchant (VOLTGEAR Web & Backend)"]
        UI["Trình duyệt Khách hàng<br/>(Apple Pay JS / Google Pay API)"]
        BE["VOLTGEAR API Server<br/>(Chỉ nhận Opaque Token, KHÔNG thấy FPAN)"]
        UI -->|"Payload mã hóa"| BE
    end

    subgraph TRUST_NETWORK["Hạ tầng Thanh toán & TSP (HSM Protected)"]
        PSP["PSP / Payment Gateway & Acquirer"]
        TSP["TSP (Visa VTS / Mastercard MDES)<br/>Kiểm tra TAVV + Anti-Replay + Domain Binding"]
        VAULT[("Token Vault<br/>Ánh xạ DPAN <-> FPAN")]
        ISSUER["Ngân hàng Phát hành (Issuer)<br/>Kiểm tra số dư & Cấp phép"]
        PSP -->|"Auth Req (DPAN + TAVV + TRID + ECI)"| TSP
        TSP <-->|"Detokenize nếu TAVV hợp lệ"| VAULT
        TSP -->|"ISO 8583 Auth (FPAN + Verified Flag)"| ISSUER
    end

    CRYPTO -->|"PKPaymentToken / PaymentData"| UI
    BE -->|"Chuyển tiếp qua TLS/mTLS"| PSP
```

### 3.5. Sơ đồ Tuần tự Luồng Giao dịch & Detokenization (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant HW as Ví & Phần cứng (SE / TEE)
    participant Web as VOLTGEAR Checkout (Web/API)
    participant PSP as PSP / Acquirer
    participant TSP as TSP (Visa VTS / MDES)
    participant Bank as Ngân hàng Phát hành (Issuer)

    Note over User,Bank: Pha 1: Token Provisioning (Thực hiện trước 1 lần khi thêm thẻ vào Ví)
    User->>HW: Quét/Nhập FPAN vào Apple Wallet / Google Wallet
    HW->>TSP: Yêu cầu cấp Token (FPAN + Device Posture + TRID)
    TSP->>Bank: Xác minh chủ thẻ (ID&V / OTP Ngân hàng)
    Bank-->>TSP: Chấp thuận phát hành Token
    TSP-->>HW: Cấp DPAN + Khóa ký Token (lưu vào SE / TEE-LUK)

    Note over User,Bank: Pha 2: Giao dịch One-Tap Checkout tại VOLTGEAR
    User->>Web: Chạm nút One-Tap (Apple Pay / Google Pay)
    Web->>PSP: Khởi tạo phiên + Lấy Unpredictable Nonce & Merchant Session
    PSP-->>Web: Trả về session_id, nonce, merchant_domain ("checkout.voltgear.vn")
    Web->>HW: Yêu cầu thanh toán (Amount, Currency, Nonce, Domain)
    HW->>User: Hiển thị Payment Sheet & Yêu cầu Face ID / BiometricPrompt
    User-->>HW: Xác thực sinh trắc học thành công (CDCVM)
    HW->>HW: Tính Dynamic Cryptogram (TAVV) từ DPAN + Amount + Nonce + Domain + ATC
    HW-->>Web: Trả Encrypted Payload (DPAN + TAVV + ECI + Nonce) — KHÔNG có FPAN
    Web->>PSP: Gửi Payload giao dịch
    PSP->>TSP: Authorization Request (DPAN, TAVV, TRID, ECI, Domain)
    TSP->>TSP: Kiểm tra TAVV, Anti-Replay (Nonce/ATC), khớp Merchant Domain
    alt Kiểm tra mật mã hợp lệ
        TSP->>TSP: Detokenize (Token Vault: DPAN -> FPAN)
        TSP->>Bank: Forward ISO 8583 Auth (FPAN + Token Verified + ECI)
        Bank-->>TSP: Approved (Auth Code)
        TSP-->>PSP: Approved (ẩn FPAN, trả DPAN ref)
        PSP-->>Web: Trạng thái Approved + Order ID
    else Phát hiện Replay hoặc Sai Domain
        TSP-->>PSP: Decline (ERR_CRYPTOGRAM_OR_DOMAIN_INVALID)
        PSP-->>Web: Rejected Security (Chặn giao dịch)
    end
```

---

## Phần 4: So sánh Kiến trúc Bảo mật Phần cứng & Xác thực Sinh trắc học: Apple Pay vs Google Pay

Mặc dù cả Apple Pay và Google Pay đều tuân thủ đặc tả EMVCo Payment Tokenization, hai nền tảng lựa chọn kiến trúc bảo mật phần cứng khác biệt rõ rệt xuất phát từ triết lý hệ sinh thái: **tích hợp dọc phần cứng khép kín** của Apple đối lập với **kiến trúc mở đa nhà sản xuất (OEM)** của Google.

### 4.1. Kiến trúc Apple Pay: Secure Element (SE) + Secure Enclave (SEP)

1. **Chip phần cứng Secure Element (SE) chuyên biệt:**
   - Mọi thiết bị iPhone/Apple Watch hỗ trợ Apple Pay đều sở hữu chip **Secure Element** riêng biệt (chuẩn bảo mật phần cứng tương đương thẻ thông minh EAL5+/EMVCo), chạy hệ điều hành JavaCard/GlobalPlatform độc lập hoàn toàn với iOS kernel và bộ nhớ chính.
   - `DPAN` và khóa bí mật sinh Dynamic Cryptogram được nạp trực tiếp từ TSP vào **Apple Pay Applet** nằm bên trong SE thông qua kênh mã hóa đầu-cuối (Apple không lưu giữ số thẻ hay khóa giao dịch trên máy chủ đám mây sau khi provisioning).
2. **Secure Enclave Processor (SEP) & Xác thực Sinh trắc học (`LocalAuthentication`):**
   - Dữ liệu khuôn mặt (`Face ID`) và vân tay (`Touch ID`) được xử lý và lưu giữ dưới dạng biểu diễn toán học trong **Secure Enclave** (bộ đồng xử lý bảo mật tích hợp trong SoC Apple Silicon).
   - **Double-click Hardware Intent:** Khi thanh toán, iOS yêu cầu người dùng nhấn đúp nút sườn (Side Button) hoặc đặt ngón tay lên Touch ID. Tín hiệu điện từ nút vật lý được nối mạch phần cứng trực tiếp tới Secure Enclave/SE, ngăn chặn hoàn toàn kịch bản mã độc phần mềm giả lập sự kiện chạm màn hình (UI tapjacking / accessibility overlay attack).
   - Chỉ khi Secure Enclave xác thực thành công sinh trắc học và nhận được tín hiệu ý định phần cứng, nó mới gửi **cryptographic authorization token** sang Secure Element để SE mở khóa phép tính sinh `Cryptogram TAVV`.
3. **Triển khai Web với Apple Pay JS (`ApplePaySession`):**
   - **Domain Verification:** Merchant bắt buộc tải lên tệp xác minh do Apple cấp tại đường dẫn `https://<domain>/.well-known/apple-developer-merchantid-domain-association`. Apple định kỳ kiểm tra tên miền để xác nhận quyền sở hữu.
   - **Merchant Validation Handshake:** Ở mỗi phiên thanh toán, backend Merchant hoặc PSP dùng **Merchant Identity Certificate** kết nối mTLS tới Apple Pay Gateway (`validationURL`) để xin cấp `merchantSession` ngắn hạn gắn cứng với tên miền hiện tại.
   - Kết quả trả về client là đối tượng `PKPaymentToken` chứa trường `paymentData` đã được mã hóa bằng khóa công khai ECC (`EC_v1`) của Merchant/PSP.

### 4.2. Kiến trúc Google Pay: Cloud HCE + Limited-Use Keys (LUK) + TEE / StrongBox

Vì Android chạy trên hàng nghìn mẫu máy thuộc nhiều OEM khác nhau (không phải thiết bị nào cũng có chip eSE đồng nhất), Google thiết kế kiến trúc **Cloud-based HCE (Host Card Emulation)** kết hợp bảo vệ phần cứng theo cấp độ:

1. **Android TEE & StrongBox Keymaster:**
   - **TEE (Trusted Execution Environment — như ARM TrustZone):** Môi trường thực thi cô lập chạy song song với Android OS nhưng tách biệt bộ nhớ và quyền truy cập, dùng để bảo vệ khóa mật mã và quy trình sinh trắc học.
   - **StrongBox Keymaster:** Trên các thiết bị hiện đại (Google Pixel với chip **Titan M2**, Samsung Galaxy với **Knox Vault**), Android cung cấp API StrongBox lưu khóa trong bộ xử lý bảo mật vật lý rời (discrete HSM trên bo mạch), nâng mức chống tấn công vật lý/side-channel tiệm cận Secure Element.
2. **Cloud HCE & Limited-Use Keys (LUK):**
   - Thay vì giữ một Master Key vĩnh viễn trên chip phần cứng cho mọi giao dịch như SE, Google Wallet sử dụng cơ chế **Limited-Use Keys (LUK)**: đám mây Google/TSP cấp phát một lô khóa dùng giới hạn (ví dụ chỉ dùng được 5–10 giao dịch hoặc hết hạn sau 24–72 giờ) và lưu trữ an toàn trong TEE/StrongBox.
   - Mỗi lần thanh toán, thiết bị dùng một LUK để tạo Dynamic Cryptogram và tiêu hủy/đánh dấu đã dùng khóa đó. Khi gần cạn LUK hoặc hết TTL, ứng dụng đồng bộ ngầm với đám mây (yêu cầu kiểm tra tính toàn vẹn thiết bị qua **Play Integrity API** trước khi cấp lô LUK mới).
3. **Xác thực Sinh trắc học (`BiometricPrompt` & FIDO2 WebAuthn):**
   - Trên Android, Google Pay gọi `Android BiometricPrompt` yêu cầu **Class 3 (Strong) Biometrics** (tỷ lệ chấp nhận nhầm FAR $\le 1/50.000$ và chống giả mạo cao), gắn với CryptoObject trong TEE/Keystore.
   - Trên trình duyệt Chrome Desktop hoặc môi trường Web rộng hơn, Google Pay tận dụng chuẩn **FIDO2 / WebAuthn** (Platform Authenticator như Windows Hello, Touch ID trên macOS, hoặc Passkey đồng bộ) để chứng minh ý định người dùng mà không cần nhập lại CVV.
4. **Google Pay API (`PaymentDataRequest`) — `CRYPTOGRAM_3DS` vs `PAN_ONLY`:**
   - **`CRYPTOGRAM_3DS`:** Khi thẻ được token hóa trên Android/Google Wallet, API trả về **DPAN + Dynamic Cryptogram + ECI** (kiến trúc EMVCo Tokenization đầy đủ, không lộ FPAN, hỗ trợ miễn 3DS).
   - **`PAN_ONLY`:** Khi người dùng thanh toán trên trình duyệt Desktop bằng thẻ đã lưu trên tài khoản Google (Card-on-File) mà chưa gắn Network Token thiết bị, Google trả về **FPAN đã mã hóa** cho PSP. Trong trường hợp `PAN_ONLY`, PSP và Ngân hàng phát hành thường bắt buộc chạy thêm **3DS2 Challenge (OTP/App Auth)** và rủi ro cao hơn `CRYPTOGRAM_3DS`. Đây là điểm khác biệt kỹ thuật quan trọng mà kỹ sư thanh toán phải cấu hình `allowedAuthMethods` phù hợp.

### 4.3. Bảng So sánh Chi tiết Apple Pay vs Google Pay (12 Tiêu chí)

| # | Tiêu chí phân tích | Apple Pay | Google Pay |
| :--- | :--- | :--- | :--- |
| **1** | **Lưu trữ DPAN & Khóa gốc** | Chip **Secure Element (SE)** chuyên biệt, tách rời hoàn toàn iOS và SoC chính. | **TEE** (ARM TrustZone) hoặc **StrongBox** (Titan M2 / Knox Vault) kết hợp Cloud HCE. |
| **2** | **Cơ chế khóa chống Replay** | Khóa vĩnh viễn nằm cứng trong SE + Bộ đếm **ATC** đơn điệu sinh TAVV/DTVV động mỗi giao dịch. | **Limited-Use Keys (LUK)** giới hạn số lần/TTL + Nonce/ATC sinh Cryptogram động. |
| **3** | **Module Xác thực Sinh trắc học** | **Secure Enclave** (`Face ID` 3D TrueDepth / `Touch ID`) qua `LocalAuthentication`. | Android **BiometricPrompt** (Class 3 Strong) trên mobile; **FIDO2/WebAuthn** trên Web/Desktop. |
| **4** | **Xác nhận ý định phần cứng** | **Bắt buộc nhấn đúp nút vật lý** (nối mạch cứng tới SE/SEP), chống clickjacking tuyệt đối. | Nút bấm UI trên Payment Sheet + xác nhận sinh trắc học CryptoObject (không bắt buộc nút cơ học riêng). |
| **5** | **Khả năng thanh toán Offline (NFC/POS)** | **Không cần mạng** (SE tự sinh Cryptogram vô hạn theo ATC cho tới khi hết pin/hủy thẻ). | **Hỗ trợ offline có giới hạn** (tới khi dùng hết lô LUK đã tải trước; hết LUK cần online nạp lại). |
| **6** | **Cơ chế giao dịch trên Web** | 100% EMVCo Token (`PKPaymentToken` với DPAN + Cryptogram), không có chế độ PAN thô. | Hỗ trợ 2 chế độ: **`CRYPTOGRAM_3DS`** (DPAN + Cryptogram) và **`PAN_ONLY`** (FPAN mã hóa, cần 3DS2). |
| **7** | **Xác thực tên miền (Domain Binding)** | Bắt buộc host file `apple-developer-merchantid-domain-association` + mTLS `MerchantSession` mỗi phiên. | Khai báo Origin/Domain trên Google Pay Console + chữ ký Origin trong `PaymentData`. |
| **8** | **Phạm vi OS & Trình duyệt** | iOS, iPadOS, macOS, watchOS. Từ iOS 16+/18+ mở rộng qua Safari và một số trình duyệt bên thứ 3 (iOS 18 cho phép Chrome/Edge trên iOS kích hoạt Apple Pay). | Đa nền tảng rộng: Android, Chrome, Edge, Firefox, Safari trên Windows, macOS, Linux, Android. |
| **9** | **Chứng thực CDCVM & 3DS2** | Đạt chuẩn **CDCVM** mặc định ở mọi giao dịch, tỷ lệ miễn trừ 3DS (Frictionless) rất cao. | Đạt CDCVM khi dùng **`CRYPTOGRAM_3DS`** trên Android; chế độ `PAN_ONLY` thường vẫn kích hoạt 3DS2. |
| **10** | **Tác động phạm vi PCI-DSS** | Rất thấp (**SAQ A / SAQ A-EP**) khi chuyển tiếp `PKPaymentToken` nguyên khối sang PSP. | Rất thấp (**SAQ A / SAQ A-EP**) khi dùng Gateway Tokenization (`PAYMENT_GATEWAY`). |
| **11** | **Phát hiện thiết bị Root/Jailbreak** | Bảo vệ từ phần cứng Secure Boot + Secure Enclave; Jailbreak không trích xuất được khóa trong SE. | **Play Integrity API** (kiểm tra bootloader/root) + Hardware Key Attestation; thu hồi LUK nếu phát hiện can thiệp. |
| **12** | **Độ đồng nhất phần cứng** | **Tuyệt đối đồng nhất** do Apple tự thiết kế cả SE, SEP, SoC và OS. | **Phân mảnh theo OEM** (máy flagship có StrongBox/Titan M2, máy phổ thông chỉ có TEE). |

---

## Phần 5: Phân tích Mô hình Đe dọa & Phòng thủ (Threat Model)

Dưới đây là phân tích 4 vector tấn công phổ biến nhất nhắm vào quy trình thanh toán trực tuyến và cơ chế mà kiến trúc **EMVCo Tokenization + Hardware Root of Trust** triệt tiêu từng mối đe dọa.

### 5.1. Kịch bản 1: Replay Attack (Tấn công Phát lại Cryptogram)
- **Kịch bản tấn công:** Kẻ tấn công dùng proxy MITM phía client bị nhiễm malware hoặc công cụ sniff lưu lượng nội bộ để thu thập một bản tin thanh toán hợp lệ (`DPAN + Cryptogram TAVV + ECI`) đã từng giao dịch thành công 500.000 VNĐ, sau đó phát lại (replay) gói tin đó để mua đơn hàng mới hoặc tạo đơn trùng lặp.
- **Lớp phòng thủ chặn đứng:**
  1. **Single-use Nonce & ATC:** `Cryptogram TAVV` được ký phủ lên một `Unpredictable Number (Nonce)` duy nhất cho phiên thanh toán đó và bộ đếm `ATC` tăng dần trong SE/TEE.
  2. **Replay Cache tại TSP & Gateway:** Ngay khi Cryptogram hoặc cặp `(DPAN, ATC, Nonce)` được xác thực lần đầu, TSP và Payment Gateway ghi nhận vào bộ nhớ chống phát lại. Mọi nỗ lực gửi lại gói tin cũ nhận mã từ chối tức thì **`ERR_NONCE_REPLAY_DETECTED`** (hoặc `ATC out of sequence`) trước khi chạm tới bước trừ tiền tại Issuer.
  3. **Amount Binding:** Nếu kẻ tấn công sửa `total_vnd` từ `500.000` thành `5.000.000` rồi gửi kèm Cryptogram cũ, chữ ký HMAC/TAVV kiểm chứng tại TSP sẽ sai lệch hoàn toàn vì không có khóa bí mật trong SE/TEE để tính lại Cryptogram cho số tiền mới.

### 5.2. Kịch bản 2: Phishing / Domain Spoofing (Đánh cắp DPAN dùng trên Domain giả)
- **Kịch bản tấn công:** Kẻ tấn công dựng website giả mạo `https://voltgear-khuyenmai.vn` hoặc chiếm quyền một trang thương mại khác, dụ người dùng hoặc tái sử dụng `DPAN` thu thập được từ VOLTGEAR để gửi yêu cầu thanh toán sang cổng thanh toán dưới danh nghĩa tên miền giả mạo.
- **Lớp phòng thủ chặn đứng:**
  1. **Domain Verification & mTLS Session:** Trên Web, Apple Pay từ chối bật Payment Sheet nếu domain hiện tại chưa xác minh tệp `.well-known` và không khớp với `MerchantSession` vừa xin từ Apple bằng chứng thư mTLS của Merchant thật.
  2. **Cryptographic Domain Binding trong TAVV:** Giá trị `Merchant Domain` (`checkout.voltgear.vn`) và `TRID` được băm đưa vào tham số sinh/kiểm tra `Cryptogram`. Khi TSP nhận yêu cầu từ tên miền lạ `evil-voltgear.vn` kèm token gắn domain cũ, phép đối chiếu tại TSP thất bại ngay lập tức với lỗi **`ERR_TAVV_DOMAIN_MISMATCH`**.

### 5.3. Kịch bản 3: Merchant Data Breach (Rò rỉ Cơ sở dữ liệu hoặc Log của Merchant)
- **Kịch bản tấn công:** Tin tặc khai thác lỗ hổng SQL Injection / RCE / S3 bucket công khai, chiếm toàn bộ cơ sở dữ liệu đơn hàng và log API của VOLTGEAR.
- **Lớp phòng thủ chặn đứng:**
  1. **Zero FPAN Footprint:** Hệ thống VOLTGEAR không bao giờ nhận, xử lý hay lưu trữ `FPAN` hay `CVV`. Cơ sở dữ liệu chỉ lưu `order_id`, 4 số cuối hiển thị, hoặc chuỗi `DPAN` / `PSP Transaction ID`.
  2. **Inert Stolen Token:** Ngay cả khi kẻ tấn công lấy được nguyên vẹn chuỗi `DPAN` 16 số từ log Merchant, `DPAN` này hoàn toàn **vô dụng (cryptographically inert)** ở bên ngoài vì: (a) giao dịch thương mại điện tử qua mạng Token bắt buộc phải có `Dynamic Cryptogram` khớp với `TRID` của Apple/Google; (b) `DPAN` bị khóa cứng theo `TRID` và kênh giao dịch; kẻ tấn công không thể nhập `DPAN` đó vào một form thanh toán thẻ thông thường ở website khác.

### 5.4. Kịch bản 4: Malware / Rooted Device & Giả mạo Sinh trắc học
- **Kịch bản tấn công:** Thiết bị người dùng bị Root (Android) hoặc Jailbreak (iOS) và cài mã độc có quyền Accessibility/Overlay, cố gắng tự động bấm thanh toán ngầm hoặc giả mạo tín hiệu xác thực sinh trắc học để rút tiền qua ví.
- **Lớp phòng thủ chặn đứng:**
  1. **Hardware Intent & Secure Enclave Liveness (iOS):** Mã độc ở tầng user-space hoặc kernel iOS đã jailbreak không thể tạo ra tín hiệu vật lý nhấn đúp nút nguồn (nối cứng tới SE) và không thể truy xuất khóa giải mã nếu thiếu bản đồ chiều sâu 3D/nhiệt sinh học sống của Face ID tại Secure Enclave.
  2. **Play Integrity API & StrongBox Attestation (Android):** Trước khi cấp mới hoặc làm mới lô `LUK`, Google Wallet thực thi kiểm tra **Play Integrity API** (`MEETS_STRONG_INTEGRITY`) và **Hardware Key Attestation** để xác minh bootloader chưa mở khóa và OS không bị sửa đổi. Nếu thiết bị có dấu hiệu root/hook Frida/Xposed, TSP lập tức treo Token và vô hiệu hóa LUK.
  3. **Velocity Checks & Risk Scoring:** TSP và Ngân hàng phát hành áp dụng kiểm soát tần suất (số giao dịch/phút, số thiết bị gắn cùng 1 FPAN, bất thường địa lý IP/GPS) để chặn đứng hành vi bòn rút tự động.

---

## Phần 6: Khuyến nghị Triển khai tại Thị trường Việt Nam & Tối ưu PCI-DSS

### 6.1. Tối ưu Phạm vi Tuân thủ PCI-DSS v4.0 (Từ SAQ D xuống SAQ A / SAQ A-EP)

Tiêu chuẩn bảo mật dữ liệu ngành thẻ thanh toán (**PCI-DSS v4.0**) quy định mức độ kiểm toán phụ thuộc trực tiếp vào việc máy chủ Merchant có chạm vào dữ liệu chủ thẻ (**CHD — Cardholder Data**, bao gồm PAN) hay không:

- **PCI-DSS SAQ D (Phạm vi nặng nhất — >300 yêu cầu kiểm soát):** Áp dụng nếu backend VOLTGEAR tự nhận số thẻ thô (`FPAN`, `CVV`) qua API của mình rồi mới gọi sang ngân hàng. Chi phí hạ tầng (network segmentation, WAF, SIEM, FIM, quét ASV hàng quý, đánh giá QSA hàng năm) cực kỳ tốn kém và rủi ro pháp lý cao.
- **PCI-DSS SAQ A-EP (Phạm vi trung bình):** Áp dụng khi trang web của VOLTGEAR trực tiếp nhúng JavaScript điều phối thanh toán (như Apple Pay JS / Google Pay API) và truyền payload về backend Merchant để relay hoặc sử dụng kết hợp form thẻ tùy biến (tuy backend không lưu FPAN nhưng mã JS trang checkout có thể ảnh hưởng tính toàn vẹn dữ liệu thanh toán). Yêu cầu quản lý chặt chẽ tính toàn vẹn script (CSP, SRI — Subresource Integrity theo mục 6.4.3 & 11.6.1 của PCI-DSS v4.0).
- **PCI-DSS SAQ A (Phạm vi tối giản nhất — ~22–30 yêu cầu):** Áp dụng khi toàn bộ quá trình thu thập dữ liệu thẻ và nút Express Checkout được **ủy quyền hoàn toàn (offloaded)** thông qua **Hosted Fields / Iframe / SDK của PSP** (ví dụ Stripe Elements, Adyen Drop-in, CyberSource Unified Checkout). Backend VOLTGEAR chỉ nhận `payment_method_token` hoặc `webhook` kết quả, **zero exposure** với dữ liệu nhạy cảm.

> [!IMPORTANT]
> **Khuyến nghị kiến trúc cho VOLTGEAR:** Áp dụng mô hình **PSP-hosted SDK (SAQ A)** kết hợp chính sách **Content-Security-Policy (CSP)** nghiêm ngặt và **Subresource Integrity (SRI)** cho mọi script trên trang Checkout để đáp ứng trọn vẹn điều khoản bảo vệ client-side của PCI-DSS v4.0 (Mục 6.4.3 & 11.6.1).

### 6.2. Chiến lược Tích hợp PSP & Cổng thanh toán Hỗ trợ Apple Pay / Google Pay tại Việt Nam

Từ giai đoạn 2023–2025 trở lại đây, Apple Pay và Google Pay đã chính thức phủ sóng rộng rãi tại Việt Nam thông qua phần lớn ngân hàng thương mại lớn (Vietcombank, Techcombank, MB Bank, ACB, Sacombank, VPBank, BIDV, TPBank, VIB...) cho các dòng thẻ Visa, Mastercard, JCB. Để vận hành thanh toán One-Tap hợp pháp và ổn định cho đơn vị tiền tệ VND:

1. **Tích hợp qua Global/Regional PSP có kết nối Acquirer nội địa hoặc Cross-border:**
   - **Adyen / Checkout.com / CyberSource (Visa) / Stripe (nếu có pháp nhân phù hợp):** Cung cấp sẵn Apple Pay & Google Pay Tokenization chuẩn `GATEWAY` (`CRYPTOGRAM_3DS`), tự động xử lý giải mã `PKPaymentToken`, duy trì chứng thư Apple Merchant Identity và xử lý Detokenization trực tiếp tới VTS/MDES.
   - **Cổng thanh toán nội địa kết nối MPGS (Mastercard Payment Gateway Services) / CyberSource (như OnePAY, Payoo, VNPay Gateway, Alepay):** Cho phép thanh toán nội địa bằng VND về tài khoản ngân hàng Việt Nam mà vẫn tận dụng hạ tầng Network Tokenization quốc tế.
2. **Cấu hình bắt buộc cho Google Pay tại VN:**
   - Thiết lập `allowedAuthMethods: ["CRYPTOGRAM_3DS", "PAN_ONLY"]` nhưng ưu tiên nhận diện cờ `CRYPTOGRAM_3DS` để miễn bước OTP 3DS2; với giao dịch `PAN_ONLY` (khách hàng dùng Chrome Desktop), cấu hình PSP tự động kích hoạt **3DS2 Frictionless/Challenge** nhằm tuân thủ quy định xác thực giao dịch trực tuyến tại Việt Nam (Thông tư của Ngân hàng Nhà nước về hạn mức & xác thực sinh trắc học/OTP).

### 6.3. Kiến trúc Fallback Đa tầng cho Thị trường Việt Nam

Thực tế tại Việt Nam, dù tỷ lệ thẻ Visa/Mastercard gắn vào Apple Pay/Google Pay tăng nhanh ở phân khúc khách hàng mua phụ kiện công nghệ cao cấp (người dùng iPhone, MacBook, Galaxy Flagship), vẫn tồn tại tỷ trọng lớn người dùng ưu tiên **thẻ ghi nợ nội địa NAPAS** và **ví điện tử / chuyển khoản QR**. Do đó, VOLTGEAR triển khai **Smart Payment Waterfall (3 Tầng)**:

1. **Tầng 1 — Express One-Tap (Ưu tiên cao nhất nếu thiết bị sẵn sàng):**
   - Kiểm tra đồng thời khả năng phần cứng trình duyệt:
     - `window.ApplePaySession && ApplePaySession.canMakePayments()` → hiển thị nút **Apple Pay**.
     - `paymentsClient.isReadyToPay({ allowedPaymentMethods })` → hiển thị nút **Google Pay**.
   - Tối ưu tốc độ chốt đơn xuống `~2.4s`, `0` trường nhập liệu.
2. **Tầng 2 — Instant QR & Ví Điện tử Nội địa (Fallback phổ biến tại VN):**
   - **VietQR (Napas 247) / VNPay-QR:** Hiển thị mã QR động gắn `order_id` và số tiền chính xác; khách quét bằng app ngân hàng bất kỳ (xác thực sinh trắc học theo Quyết định 2345/QĐ-NHNN), nhận webhook xác nhận sau 3–8 giây.
   - **MoMo / ZaloPay App-Switch:** Deep-link chuyển thẳng sang ứng dụng ví trên mobile để xác thực 1 chạm bằng Face ID/vân tay của ví.
3. **Tầng 3 — Thẻ Quốc tế & Thẻ Nội địa NAPAS (PSP Hosted Fields):**
   - Dành cho khách hàng chưa liên kết ví: nhúng Iframe của PSP cho phép nhập thẻ Visa/Mastercard/JCB hoặc thẻ nội địa NAPAS (`9704xx`) kèm xác thực 3DS2 / OTP ngân hàng phát hành, đảm bảo giữ vững phạm vi tuân thủ **PCI-DSS SAQ A**.
