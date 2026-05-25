# Hướng Dẫn Chạy Tour Request Manager — Step by Step

---

## Mục lục

1. [Yêu cầu cài đặt](#1-yêu-cầu-cài-đặt)
2. [Cấu trúc thư mục](#2-cấu-trúc-thư-mục)
3. [Chạy Backend (ASP.NET Core)](#3-chạy-backend-aspnet-core)
4. [Chạy Frontend (Next.js)](#4-chạy-frontend-nextjs)
5. [Kiểm tra hệ thống hoạt động](#5-kiểm-tra-hệ-thống-hoạt-động)
6. [Dùng Web UI — Hướng dẫn từng bước](#6-dùng-web-ui--hướng-dẫn-từng-bước)
7. [Test API bằng Swagger](#7-test-api-bằng-swagger)
8. [Test API bằng curl](#8-test-api-bằng-curl)
9. [Hiểu luồng dữ liệu](#9-hiểu-luồng-dữ-liệu)
10. [Business Rules — Giải thích chi tiết](#10-business-rules--giải-thích-chi-tiết)
11. [Xử lý lỗi thường gặp](#11-xử-lý-lỗi-thường-gặp)

---

## 1. Yêu cầu cài đặt

Trước khi bắt đầu, đảm bảo máy bạn đã cài:

### .NET 8 SDK (cho Backend)

```bash
# Kiểm tra đã cài chưa
dotnet --version
# Kết quả mong đợi: 8.x.x
```

Nếu chưa có → Tải tại: **https://dotnet.microsoft.com/download/dotnet/8.0**

Chọn đúng OS của bạn:
- Windows: `.exe` installer
- macOS: `.pkg` installer
- Linux (Ubuntu): chạy lệnh sau

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y dotnet-sdk-8.0
```

---

### Node.js 18+ và npm (cho Frontend)

```bash
# Kiểm tra
node --version    # Phải >= 18.x
npm --version     # Phải >= 9.x
```

Nếu chưa có → Tải tại: **https://nodejs.org** (chọn LTS version)

Hoặc dùng nvm (khuyên dùng):
```bash
# Cài nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
# Restart terminal, rồi:
nvm install 20
nvm use 20
```

---

## 2. Cấu trúc thư mục


```
tour-system/
│
├── backend/
│   └── TourRequest.API/              ← ASP.NET Core Web API
│       ├── Controllers/
│       │   └── RequestsController.cs ← 3 API endpoints
│       ├── DTOs/
│       │   └── TourRequestDtos.cs    ← Data Transfer Objects
│       ├── Models/
│       │   └── TourRequestModel.cs   ← Domain model + business logic
│       ├── Services/
│       │   ├── TourRequestMapper.cs  ← Chuyển đổi model ↔ DTO
│       │   └── TourRequestRepository.cs ← In-memory data store
│       ├── Program.cs                ← Entry point, DI config
│       └── TourRequest.API.csproj   ← Project config
│
├── frontend/                         ← Next.js 15 App
│   ├── app/
│   │   ├── page.tsx                  ← Trang danh sách phiếu (/)
│   │   ├── create/
│   │   │   └── page.tsx              ← Trang tạo phiếu (/create)
│   │   ├── requests/[id]/
│   │   │   └── page.tsx              ← Trang chi tiết (/requests/:id)
│   │   ├── layout.tsx                ← Layout chung (navbar)
│   │   └── globals.css               ← CSS toàn cục
│   ├── lib/
│   │   ├── api.ts                    ← Gọi API backend
│   │   └── utils.ts                  ← Format tiền, ngày, constants
│   ├── types/
│   │   └── index.ts                  ← TypeScript types
│   ├── .env.local                    ← Biến môi trường (API URL)
│   └── package.json
│
├── README.md                         ← BA Analysis
├── AI_USAGE.md                       ← AI usage log
└── docker-compose.yml               ← (tùy chọn) chạy bằng Docker
```

---

## 4. Chạy Backend (ASP.NET Core)

> **Mở Terminal/Command Prompt thứ nhất**

### Bước 4.1 — Di chuyển vào thư mục backend

```bash
cd tour-system/backend/TourRequest.API
```

### Bước 4.2 — Restore packages (lần đầu bắt buộc)

```bash
dotnet restore
```

Kết quả thành công sẽ hiện:
```
  Determining projects to restore...
  All projects are up-to-date for restore.
```

### Bước 4.3 — Build để kiểm tra lỗi

```bash
dotnet build
```

Kết quả thành công:
```
Build succeeded.
    0 Warning(s)
    0 Error(s)
```

### Bước 4.4 — Chạy ứng dụng

```bash
dotnet run
```

Kết quả thành công — bạn sẽ thấy:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
```

> ⚠️ **Quan trọng:** Giữ nguyên terminal này đang chạy. ĐỪNG tắt.

### Xác nhận backend hoạt động

Mở trình duyệt, truy cập: **http://localhost:5000/swagger**

Bạn sẽ thấy giao diện Swagger UI với 3 endpoint:
- `POST /api/requests`
- `GET /api/requests`
- `GET /api/requests/{id}`

---

## 5. Chạy Frontend (Next.js)

> **Mở Terminal/Command Prompt thứ hai** (giữ terminal backend vẫn chạy)

### Bước 5.1 — Di chuyển vào thư mục frontend

```bash
cd tour-system/frontend
```

### Bước 5.2 — Kiểm tra file cấu hình API

Mở file `.env.local` và đảm bảo nội dung là:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Nếu backend chạy port khác, sửa số port ở đây cho khớp.

### Bước 5.3 — Cài dependencies (lần đầu bắt buộc)

```bash
npm install
```

Quá trình này mất 1–2 phút. Kết quả thành công:
```
added 123 packages in 45s
```

### Bước 5.4 — Chạy development server

```bash
npm run dev
```

Kết quả thành công:
```
  ▲ Next.js 16.x
  - Local:        http://localhost:3000
  - Ready in 1.2s
```

> ⚠️ **Quan trọng:** Giữ nguyên terminal này cũng đang chạy.

---

## 6. Kiểm tra hệ thống hoạt động

Lúc này bạn cần có **2 terminal đang chạy song song:**

| Terminal | Lệnh đang chạy | URL |
|----------|---------------|-----|
| Terminal 1 | `dotnet run` (backend) | http://localhost:5000 |
| Terminal 2 | `npm run dev` (frontend) | http://localhost:3000 |

### Checklist nhanh

```
☐ http://localhost:5000/swagger  → thấy Swagger UI
☐ http://localhost:3000          → thấy trang danh sách phiếu
☐ http://localhost:3000/create   → thấy form tạo phiếu
```

---

## 7. Dùng Web UI — Hướng dẫn từng bước

### 7.1 Trang danh sách phiếu — `http://localhost:3000`

Khi mới vào lần đầu, trang hiển thị trống và thông báo "Chưa có phiếu nào". Đây là bình thường vì backend dùng in-memory (mỗi lần restart sẽ reset).

**Các thành phần:**
- Navbar ở trên: logo, link "Danh sách" và nút "+ Tạo phiếu"
- Bảng danh sách phiếu (hiện ra sau khi có dữ liệu)
- Cột trạng thái với màu xanh (Đã tiếp nhận) hoặc vàng (Chờ duyệt quản lý)
- Icon ⚠️ hiện ở tên tour nếu là MICE với ít hơn 10 khách

---

### 7.2 Tạo phiếu mới — `http://localhost:3000/create`

**Điền Section 1 — Thông tin chung:**

| Field | Bắt buộc | Ví dụ |
|-------|---------|-------|
| Tên Tour | ✅ | `Tour Đà Nẵng – Hội An 4N3Đ` |
| Ngày khởi hành | ✅ | `15/06/2025` |
| Người phụ trách | ❌ | `Nguyễn Văn A` |
| Loại tour | ✅ | `FIT` hoặc `GIT` hoặc `MICE` |
| Số lượng khách | ✅ | `20` |

> 💡 Nếu chọn **MICE** và số khách < 10 → cảnh báo màu vàng hiện ra ngay lập tức

**Điền Section 2 — Danh sách dịch vụ:**

Mặc định có sẵn 1 dịch vụ. Điền:

| Field | Bắt buộc | Ví dụ |
|-------|---------|-------|
| Loại dịch vụ | ✅ | `Khách sạn` |
| Tên dịch vụ | ✅ | `Khách sạn Mường Thanh` |
| Nhà cung cấp | ✅ | `Mường Thanh Group` |
| Số lượng | ✅ | `40` (số đêm × số phòng) |
| Đơn giá (VNĐ) | ✅ | `800000` |
| Ghi chú | ❌ | `Phòng standard, bao gồm ăn sáng` |

→ **Thành tiền** tự động tính: `40 × 800,000 = 32,000,000 ₫`

**Thêm dịch vụ:**
- Nhấn nút **"+ Thêm dịch vụ"** để thêm dòng mới
- Nhấn **"✕ Xóa"** ở góc phải để xóa dịch vụ (giữ lại ít nhất 1)

**Preview trạng thái real-time:**
- Tổng tiền hiện ở cuối form
- Banner xanh: `"Với tổng chi phí X, phiếu sẽ có trạng thái: Đã tiếp nhận"`
- Banner vàng: khi tổng > 100,000,000 ₫ → `"Chờ duyệt quản lý"`

**Nhấn "✓ Tạo phiếu":**
- Nếu có lỗi → các field lỗi highlight đỏ kèm thông báo
- Nếu thành công → tự động redirect sang trang chi tiết phiếu vừa tạo

---

### 7.3 Trang chi tiết phiếu — `http://localhost:3000/requests/{id}`

Hiển thị đầy đủ thông tin:
- Tên tour + ID + thời gian tạo
- Badge trạng thái (✅ Đã tiếp nhận / ⏳ Chờ duyệt quản lý)
- Cảnh báo MICE nếu có
- Card thông tin chung
- Bảng dịch vụ với đầy đủ cột và tổng tiền ở footer
- Nút quay lại danh sách và tạo phiếu mới

---

## 8. Test API bằng Swagger

Truy cập: **http://localhost:5000/swagger**

### Test POST /api/requests

1. Click vào `POST /api/requests`
2. Click nút **"Try it out"**
3. Dán JSON body sau vào ô Request body:

```json
{
  "tourName": "Tour Phú Quốc 3N2Đ",
  "departureDate": "2025-07-20T00:00:00",
  "personInCharge": "Trần Thị B",
  "tourType": 0,
  "guestCount": 25,
  "services": [
    {
      "serviceType": "Khách sạn",
      "serviceName": "Vinpearl Resort Phú Quốc",
      "provider": "Vinpearl",
      "quantity": 50,
      "unitPrice": 1500000,
      "note": "Phòng deluxe sea view"
    },
    {
      "serviceType": "Vận chuyển",
      "serviceName": "Xe đưa đón sân bay",
      "provider": "Phú Quốc Travel",
      "quantity": 2,
      "unitPrice": 2500000,
      "note": ""
    }
  ]
}
```

> Lưu ý: `tourType` dùng số nguyên → `0 = FIT`, `1 = GIT`, `2 = MICE`

4. Click **"Execute"**
5. Kết quả HTTP 201 Created → copy `id` trong response để dùng bước sau

---

### Test GET /api/requests

1. Click `GET /api/requests`
2. Click "Try it out" → "Execute"
3. Sẽ thấy danh sách tất cả phiếu đã tạo

---

### Test GET /api/requests/{id}

1. Click `GET /api/requests/{id}`
2. Click "Try it out"
3. Paste `id` vừa copy vào field `id`
4. Click "Execute" → xem chi tiết phiếu

---

## 9. Test API bằng curl

Mở terminal bất kỳ và chạy các lệnh sau:

### Tạo phiếu mới

```bash
curl -X POST http://localhost:5000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "tourName": "Tour Hạ Long 2N1Đ",
    "departureDate": "2025-08-15T00:00:00",
    "personInCharge": "Lê Văn C",
    "tourType": 1,
    "guestCount": 30,
    "services": [
      {
        "serviceType": "Khách sạn",
        "serviceName": "Paradise Cruise",
        "provider": "Paradise Luxury",
        "quantity": 30,
        "unitPrice": 3500000,
        "note": "Cabin đôi, bao gồm 3 bữa"
      }
    ]
  }'
```

**Kết quả mong đợi:** HTTP 201, body JSON chứa id, status, totalCost...

---

### Test cảnh báo MICE (< 10 khách)

```bash
curl -X POST http://localhost:5000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "tourName": "MICE Hội Nghị Sức Khỏe",
    "departureDate": "2025-09-01T00:00:00",
    "tourType": 2,
    "guestCount": 5,
    "services": [
      {
        "serviceType": "Hội nghị",
        "serviceName": "Phòng họp Grand Ballroom",
        "provider": "Intercontinental Hanoi",
        "quantity": 1,
        "unitPrice": 15000000
      }
    ]
  }'
```

→ Kết quả: `"miceWarning": true`

---

### Test phiếu cần duyệt (> 100 triệu)

```bash
curl -X POST http://localhost:5000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "tourName": "Incentive Trip Europe 10N9Đ",
    "departureDate": "2025-10-01T00:00:00",
    "tourType": 0,
    "guestCount": 50,
    "services": [
      {
        "serviceType": "Vé máy bay",
        "serviceName": "VN Airlines HAN-CDG",
        "provider": "Vietnam Airlines",
        "quantity": 50,
        "unitPrice": 45000000
      }
    ]
  }'
```

→ Kết quả: `"totalCost": 2250000000`, `"status": "Chờ duyệt quản lý"`

---

### Lấy danh sách tất cả phiếu

```bash
curl http://localhost:5000/api/requests
```

---

### Lấy chi tiết theo ID (thay YOUR_ID)

```bash
curl http://localhost:5000/api/requests/YOUR_ID_HERE
```

---

## 10. Hiểu luồng dữ liệu

```
Người dùng nhấn "Tạo phiếu"
        │
        ▼
Frontend validate()
  ├── Thiếu field bắt buộc? → Hiện lỗi đỏ, DỪNG
  ├── Services rỗng? → Hiện lỗi, DỪNG
  └── Quantity/Price <= 0? → Hiện lỗi, DỪNG
        │
        ▼ (nếu hợp lệ)
POST /api/requests → Backend
        │
        ▼
Backend DataAnnotations validate
  └── Lỗi? → 400 Bad Request
        │
        ▼ (nếu hợp lệ)
Business Logic:
  ├── lineTotal = qty × price (per service)
  ├── totalCost = Σ lineTotal
  ├── status = totalCost > 100M ? "Chờ duyệt" : "Đã tiếp nhận"
  └── miceWarning = (tourType==MICE && guestCount < 10)
        │
        ▼
InMemoryRepository.Create(model)
        │
        ▼
201 Created + JSON response
        │
        ▼
Frontend redirect → /requests/{id}
```

---

## 11. Business Rules — Giải thích chi tiết

### Rule 1: Validation bắt buộc

| Field | Điều kiện |
|-------|-----------|
| `tourName` | Không rỗng, không chỉ khoảng trắng |
| `departureDate` | Phải có giá trị hợp lệ |
| `tourType` | Một trong: FIT, GIT, MICE |
| `guestCount` | Số nguyên > 0 |
| `services` | List có ít nhất 1 phần tử |
| `service.quantity` | Số nguyên > 0 |
| `service.unitPrice` | Số thực > 0 |

### Rule 2: Tính toán tự động

```
LineTotal(dịch vụ) = quantity × unitPrice
TotalCost(phiếu)  = Σ LineTotal của tất cả dịch vụ
```

### Rule 3: Tự động xác định trạng thái

```
IF TotalCost > 100,000,000 VNĐ
    → Status = "Chờ duyệt quản lý"    (cần manager approve)
ELSE
    → Status = "Đã tiếp nhận"          (tự động xử lý)
```

### Rule 4: Cảnh báo MICE

```
IF TourType == MICE AND GuestCount < 10
    → MiceWarning = true               (chỉ cảnh báo, không block)
```

---

## 12. Xử lý lỗi thường gặp

### ❌ Lỗi: `dotnet: command not found`

**Nguyên nhân:** Chưa cài .NET SDK  
**Giải pháp:** Cài .NET 8 SDK từ https://dotnet.microsoft.com/download/dotnet/8.0

---

### ❌ Lỗi: `Error: listen EADDRINUSE :::3000`

**Nguyên nhân:** Port 3000 đang bị chiếm  
**Giải pháp:**
```bash
# Chạy trên port khác
npm run dev -- -p 3001
# Rồi cập nhật .env.local nếu cần
```

---

### ❌ Lỗi: `Error: listen EADDRINUSE :::5000`

**Nguyên nhân:** Port 5000 đang bị chiếm  
**Giải pháp:**

Mở file `Properties/launchSettings.json` (tạo nếu chưa có) hoặc chạy:
```bash
dotnet run --urls "http://localhost:5001"
```
Rồi cập nhật `.env.local` của frontend:
```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

---

### ❌ Lỗi Frontend: `Failed to fetch` hoặc `NetworkError`

**Nguyên nhân:** Backend chưa chạy hoặc CORS bị chặn  
**Giải pháp:**
1. Đảm bảo terminal backend đang hiện `Now listening on: http://localhost:5000`
2. Đảm bảo `.env.local` đúng port
3. Đảm bảo frontend đang chạy tại `http://localhost:3000` (backend đã whitelist port này)

---

### ❌ Lỗi: `Build succeeded` nhưng dữ liệu mất sau khi restart

**Nguyên nhân:** Backend dùng **in-memory store** — đây là thiết kế cố ý cho mini system  
**Lưu ý:** Mỗi lần tắt/bật `dotnet run`, dữ liệu sẽ reset. Đây là bình thường.  
**Production fix:** Thay `InMemoryTourRequestRepository` bằng EF Core + SQL Server

---

### ❌ Lỗi TypeScript khi build Next.js

```bash
# Chạy typecheck thủ công
npm run build

# Nếu lỗi, xem chi tiết
npx tsc --noEmit
```

---

## 🎯 Tóm tắt nhanh (cheat sheet)

```bash
# ─── BACKEND ───────────────────────────
cd tour-system/backend/TourRequest.API
dotnet restore && dotnet run
# → http://localhost:5000/swagger

# ─── FRONTEND (terminal mới) ───────────
cd tour-system/frontend
npm install && npm run dev
# → http://localhost:3000

# ─── TEST NHANH ────────────────────────
curl http://localhost:5000/api/requests         # GET all
curl http://localhost:3000                      # Web UI
```

---

## 📌 Ports mặc định

| Service | URL | Chức năng |
|---------|-----|-----------|
| Backend API | http://localhost:5000 | REST API |
| Swagger UI | http://localhost:5000/swagger | API documentation & testing |
| Frontend | http://localhost:3000 | Web UI |
| Frontend - Danh sách | http://localhost:3000/ | Xem tất cả phiếu |
| Frontend - Tạo mới | http://localhost:3000/create | Tạo phiếu |
| Frontend - Chi tiết | http://localhost:3000/requests/{id} | Xem chi tiết phiếu |
