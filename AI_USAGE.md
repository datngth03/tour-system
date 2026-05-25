# AI Usage Log

---

## 1. Những phần đã dùng AI

| Phần | Ghi chú |
|------|---------|
| Phân tích yêu cầu (BA) |  Tự đọc đề, AI gợi ý thêm câu hỏi |
| Thiết kế data model | Tự thiết kế, AI review |
| Backend ASP.NET Core | AI sinh code khung, tự bổ sung business logic |
| Frontend Next.js + Form | AI sinh code component, tự chỉnh validation |
| HUONG_DAN.md | AI mô tả dựa trên cấu trúc thư mục và nội dung đã có |

---

## 2. Các Prompt chính đã dùng

### Prompt 1 — Phân tích đề bài
```
Đọc đề bài sau và giúp tôi:
1. Liệt kê các entity chính cần model
2. Xác định các business rule cụ thể
3. Đề xuất data model (class diagram)

```

### Prompt 2 — Sinh backend ASP.NET Core
```
Tạo ASP.NET Core 8 Web API với:
- Model: TourRequest (tourName, departureDate, personInCharge, tourType enum FIT/GIT/MICE, guestCount, List<ServiceItem>)
- ServiceItem: serviceType, serviceName, provider, quantity, unitPrice, lineTotal (computed)
- TourRequest computed: totalCost = sum(lineTotal), status = totalCost > 100_000_000 ? "Chờ duyệt quản lý" : "Đã tiếp nhận", miceWarning = tourType==MICE && guestCount < 10
- In-memory repository (singleton)
- 3 endpoints: POST /api/requests, GET /api/requests, GET /api/requests/{id}
- DTOs tách biệt với domain model
- Data annotations validation
- Swagger
```

### Prompt 3 — Sinh frontend Next.js form
```
Tạo Next.js 15 TypeScript form component để tạo phiếu tour với:
- Fields: tourName (required), departureDate (required), personInCharge, tourType select FIT/GIT/MICE (required), guestCount (required)
- Dynamic service list: thêm/xóa dòng, mỗi dòng có serviceType, serviceName, provider, quantity, unitPrice, note
- Real-time computed: lineTotal = qty * price, totalCost = sum(lineTotal)
- Hiển thị MICE warning nếu tourType=MICE && guestCount < 10
- Hiển thị preview status dựa trên totalCost
- Validation trước khi submit
- Tailwind CSS, gọn gàng, không dùng form tag
```

### Prompt 4 — Review business rules
```
Review lại code này và kiểm tra:
1. Có đúng business rules không?
2. Edge cases nào chưa handle?
3. UX trên form có gì cần cải thiện?
```
### Additional prompts
- Hỏi thêm chi tiết cụ thể cho từng phần promt chính nếu cần (cách tính lineTotal, format ngày tháng, UX dynamic service list...)

---

## 3. Những gì đã tự chỉnh sửa từ output AI

### Backend
- Thêm `Lock` để an toàn khi concurrent
- Đổi sang static mapper thủ công để tránh dependency không cần thiết
- Bổ sung validation riêng cho services.Count == 0 (DataAnnotations không handle được list rỗng tốt)

### Frontend
- AI sinh validation tách thành từng field riêng → gộp lại thành 1 `validate()` function gọn hơn
- Bổ sung preview trạng thái real-time 
- Bổ sung màu khác nhau cho 3 loại tour type (FIT/GIT/MICE) để dễ nhận diện
- Thêm loading state và error state cho cả list và detail page

### README / BA
- AI viết toàn bộ phần câu hỏi BA và giả định nghiệp vụ
- AI chỉ gợi ý format table + kết hợp ý tưởng cá nhân (kinh nghiệm thực tế) để tạo ra nội dung phân tích
- AI viết phần hướng dẫn triển khai dựa trên cấu trúc thư mục và code đã có, tự tổng hợp thành hướng dẫn chi tiết
---

