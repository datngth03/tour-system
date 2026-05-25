namespace TourRequest.API.Models;

public enum TourType
{
    FIT,
    GIT,
    MICE
}

public class ServiceItem
{
    public string ServiceType { get; set; } = string.Empty;
    public string ServiceName { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public string? Note { get; set; }

    // Computed
    public decimal LineTotal => Quantity * UnitPrice;
}

public class TourRequestModel
{
    public Guid Id { get; set; } = Guid.NewGuid();

    // Thông tin chung
    public string TourName { get; set; } = string.Empty;
    public DateTime DepartureDate { get; set; }
    public string? PersonInCharge { get; set; }
    public TourType TourType { get; set; }
    public int GuestCount { get; set; }

    // Danh sách dịch vụ
    public List<ServiceItem> Services { get; set; } = new();

    // Computed fields
    public decimal TotalCost => Services.Sum(s => s.LineTotal);

    public string Status => TotalCost > 100_000_000
        ? "Chờ duyệt quản lý"
        : "Đã tiếp nhận";

    public bool MiceWarning => TourType == TourType.MICE && GuestCount < 10;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
