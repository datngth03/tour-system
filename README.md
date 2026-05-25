# Tour Request Manager — Mini System

> Hệ thống quản lý Phiếu Đề Nghị Đặt Dịch Vụ Tour

---

## Kiến trúc

```
tour-system/
├── backend/   ASP.NET Core Web API (.NET 8)
└── frontend/  Next.js 15 + TypeScript + Tailwind CSS
```

---

## Hướng dẫn chạy

### Backend
```bash
cd backend/TourRequest.API
dotnet run
# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Web: http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint              | Mô tả                      |
|--------|-----------------------|----------------------------|
| POST   | /api/requests         | Tạo phiếu đề nghị mới     |
| GET    | /api/requests         | Lấy danh sách tất cả phiếu |
| GET    | /api/requests/{id}    | Lấy chi tiết một phiếu     |

---

## Phân tích BA (Business Analyst)

### 1. Tôi hiểu bài toán này như thế nào?

Đây là bài toán xây dựng **workflow quản lý yêu cầu nội bộ** trong ngành du lịch. Cụ thể:

- Một nhân viên Sale/Operation cần đặt nhiều loại dịch vụ (khách sạn, xe, ăn uống...) cho một tour
- Thay vì gửi email thủ công, họ tạo **Phiếu Đề Nghị** (Request Form) có cấu trúc
- Phiếu được phân loại tự động (cần duyệt hoặc không) dựa trên tổng giá trị
- Hệ thống hỗ trợ 3 loại hình tour khác nhau (FIT/GIT/MICE) với quy trình khác nhau

**Luồng chính:** Nhân viên → Tạo phiếu → Hệ thống validate → Tự động phân loại → Lưu trữ

---

### 2. Các giả định nghiệp vụ đang dùng

| # | Giả định | Lý do |
|---|----------|-------|
| 1 | Lưu trữ in-memory (không DB) | Phù hợp với mini system / demo. Production cần SQL |
| 2 | 1 phiếu = 1 loại tour | Không có usecase phiếu ghép nhiều tour type |
| 3 | Đơn vị tiền tệ mặc định là VNĐ | Bài toán không đề cập multi-currency |
| 4 | Ngưỡng duyệt 100 triệu áp dụng cho tổng phiếu | Không phải từng dịch vụ riêng lẻ |
| 5 | MICE warning là cảnh báo, không phải block | Vẫn cho tạo phiếu, chỉ hiển thị warning |
| 6 | Người phụ trách không bắt buộc | Có thể là phiếu draft chưa assign |
| 7 | Ngày khởi hành chỉ lưu ngày (không giờ) | Tour thường tính theo ngày |
| 8 | Không có chức năng edit/delete | MVP scope — chỉ Create + Read |
| 9 | Mỗi dòng dịch vụ: đơn vị tính không đề cập rõ | Giả định SL = số đêm, số chỗ, số phần... tùy context |
| 10 | Status là computed, không được set thủ công | Business rule tự động, tránh sai sót con người |

---

### 3. Các câu hỏi cần hỏi thêm nếu triển khai thực tế

#### Authentication & Authorization
- Ai được tạo phiếu? (All staff hay chỉ Sale?)
- Quản lý có màn hình riêng để xem phiếu "Chờ duyệt" không?
- Sau khi duyệt, phiếu chuyển sang trạng thái gì? (Đã duyệt / Từ chối?)

#### Nghiệp vụ tài chính
- Ngưỡng 100 triệu có thể thay đổi theo từng loại tour, mùa vụ không?
- Có hỗ trợ nhiều loại tiền tệ (USD, EUR) không?
- Thuế (VAT) có được tính vào tổng tiền không?

#### Quy trình duyệt
- Phiếu "Chờ duyệt quản lý" — ai được duyệt? Có alert/email không?
- Có SLA (thời hạn duyệt) không?
- Có cho phép duyệt từng phần (partial approval) không?

#### Tích hợp hệ thống
- Hệ thống có kết nối với phần mềm kế toán / ERP không?
- Có cần xuất PDF / in phiếu không?
- Lịch sử thay đổi (audit log) có cần thiết không?

#### Nghiệp vụ MICE
- Ngưỡng 10 khách cho MICE — có ngoại lệ không? (VIP group nhỏ?)
- MICE có quy trình duyệt khác FIT/GIT không?

#### Vòng đời phiếu
- Phiếu có thể bị hủy sau khi tạo không?
- Có version control (lịch sử chỉnh sửa) không?
- Phiếu hết hạn nếu tour đã qua ngày khởi hành?

---

## Tech Stack

| Layer    | Technology           | Lý do chọn |
|----------|----------------------|------------|
| Backend  | ASP.NET Core 8       | Yêu cầu đề bài, type-safe, performance tốt |
| Frontend | Next.js 15 + TypeScript | Yêu cầu đề bài, SSR/CSR hybrid, DX tốt |
| Styling  | Tailwind CSS         | Rapid prototyping, consistent design |
| Storage  | In-Memory (Singleton) | MVP/demo — thay bằng EF Core + SQL Server trong production |

---

## Business Rules Summary

```
1. Required: tourName, departureDate, tourType, guestCount
2. services.length >= 1
3. service.quantity > 0 AND service.unitPrice > 0
4. service.lineTotal = quantity × unitPrice
5. request.totalCost = SUM(services.lineTotal)
6. IF tourType == MICE AND guestCount < 10 → SHOW WARNING
7. IF totalCost > 100,000,000 → status = "Chờ duyệt quản lý"
   ELSE                        → status = "Đã tiếp nhận"
```
