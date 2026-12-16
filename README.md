# VOLTGEAR — Cửa Hàng Phụ Kiện Công Nghệ & Mô Phỏng Thanh Toán One-Tap EMVCo

Hệ thống thương mại điện tử phụ kiện công nghệ **VOLTGEAR** (100% tiếng Việt, đơn vị tiền tệ `VNĐ`) gồm:
- **Backend FastAPI (`src/project_tmdt/`)**: Catalog 8 thiết bị & 12 phụ kiện công nghệ, Engine phân tích độ tương thích thiết bị & nghẽn cổ chai combo (GaN Wattage, cáp E-Marker, chuẩn Lightning/USB-C, vòng từ tính Qi2/MagSafe), gợi ý combo tối ưu, và mô phỏng thanh toán một chạm **Apple Pay / Google Pay** sử dụng **EMVCo Tokenization** (HMAC-SHA256 TAVV Cryptogram, chống Replay Attack & Phishing Domain Binding).
- **Frontend React + TypeScript + Vite (`frontend/`)**: Giao diện Dark-Tech Precision, hỗ trợ so sánh thông số, biểu đồ phân bổ công suất đa cổng, tư vấn combo tương thích, ví thanh toán một chạm và **Security X-Ray Inspector**.
- **Tài liệu nghiên cứu & Generative UI (`docs/`)**: Báo cáo chuyên sâu về UI/UX, EMVCo Tokenization, Apple Pay vs Google Pay và ứng dụng mô phỏng tương tác.

---

## 1. Yêu cầu môi trường

- Python `>= 3.12` và `uv`
- Node.js `>= 18` và `npm` (cho thư mục `frontend/`)

---

## 2. Chạy Backend (FastAPI)

Cài đặt thư viện (nếu chưa có `.venv`):

```powershell
uv sync
```

Khởi chạy máy chủ API tại `http://127.0.0.1:8000` (Swagger Docs tại `http://127.0.0.1:8000/docs`):

```powershell
uv run uvicorn project_tmdt.main:app --host 127.0.0.1 --port 8000 --reload
```

Hoặc dùng CLI entrypoint `project-tmdt`:

```powershell
uv run project-tmdt --serve --host 127.0.0.1 --port 8000
```

Kiểm tra nhanh trạng thái CLI:

```powershell
uv run project-tmdt
```

### Danh sách API Endpoints chính

| Method | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Kiểm tra tình trạng dịch vụ (`voltgear-api`) |
| `GET` | `/api/devices` | Lấy danh sách 8 thiết bị hỗ trợ |
| `GET` | `/api/products` | Lọc phụ kiện theo `category`, `search`, `device_id` |
| `GET` | `/api/products/{product_id}` | Chi tiết phụ kiện & độ tương thích theo `device_id` |
| `POST` | `/api/compatibility/check` | Phân tích độ tương thích & nghẽn cổ chai chéo của combo |
| `POST` | `/api/compatibility/recommend-combo` | Gợi ý combo tối ưu theo thiết bị & `use_case` |
| `POST` | `/api/payments/one-tap/session` | Khởi tạo phiên Apple Pay / Google Pay (0 trường nhập tay) |
| `POST` | `/api/payments/one-tap/authorize` | Xác thực sinh trắc học, sinh TAVV Cryptogram & mô phỏng tấn công |
| `GET` | `/api/payments/security-comparison` | Dữ liệu so sánh Apple Pay vs Google Pay & chỉ số UX |

---

## 3. Chạy Kiểm thử Backend (`pytest`)

```powershell
uv run pytest -v
```

*(Hoặc chạy trực tiếp trong virtual environment trên Windows PowerShell: `.venv\Scripts\pytest.exe -v`)*

---

## 4. Chạy Frontend (React + Vite)

Mở một cửa sổ PowerShell mới tại thư mục `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

Truy cập ứng dụng tại `http://localhost:5173`. Vite đã được cấu hình proxy `/api` trỏ về `http://127.0.0.1:8000`.
