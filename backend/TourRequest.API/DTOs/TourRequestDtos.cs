using System.ComponentModel.DataAnnotations;
using TourRequest.API.Models;

namespace TourRequest.API.DTOs;

// ── Request DTOs ──────────────────────────────────────────────────────────────

public class ServiceItemDto
{
    [Required(ErrorMessage = "Loại dịch vụ là bắt buộc")]
    public string ServiceType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tên dịch vụ là bắt buộc")]
    public string ServiceName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Nhà cung cấp là bắt buộc")]
    public string Provider { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Số lượng phải > 0")]
    public int Quantity { get; set; }

    [Range(0.01, double.MaxValue, ErrorMessage = "Đơn giá phải > 0")]
    public decimal UnitPrice { get; set; }

    public string? Note { get; set; }
}

public class CreateTourRequestDto
{
    [Required(ErrorMessage = "Tên tour là bắt buộc")]
    public string TourName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Ngày khởi hành là bắt buộc")]
    public DateTime DepartureDate { get; set; }

    public string? PersonInCharge { get; set; }

    [Required(ErrorMessage = "Loại tour là bắt buộc")]
    public TourType TourType { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Số lượng khách phải > 0")]
    public int GuestCount { get; set; }

    [MinLength(1, ErrorMessage = "Phải có ít nhất 1 dịch vụ")]
    public List<ServiceItemDto> Services { get; set; } = new();
}

// ── Response DTOs ─────────────────────────────────────────────────────────────

public class ServiceItemResponseDto
{
    public string ServiceType { get; set; } = string.Empty;
    public string ServiceName { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
    public string? Note { get; set; }
}

public class TourRequestResponseDto
{
    public Guid Id { get; set; }
    public string TourName { get; set; } = string.Empty;
    public DateTime DepartureDate { get; set; }
    public string? PersonInCharge { get; set; }
    public string TourType { get; set; } = string.Empty;
    public int GuestCount { get; set; }
    public List<ServiceItemResponseDto> Services { get; set; } = new();
    public decimal TotalCost { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool MiceWarning { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class TourRequestListItemDto
{
    public Guid Id { get; set; }
    public string TourName { get; set; } = string.Empty;
    public DateTime DepartureDate { get; set; }
    public string? PersonInCharge { get; set; }
    public string TourType { get; set; } = string.Empty;
    public int GuestCount { get; set; }
    public decimal TotalCost { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool MiceWarning { get; set; }
    public int ServiceCount { get; set; }
    public DateTime CreatedAt { get; set; }
}
