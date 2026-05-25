using TourRequest.API.DTOs;
using TourRequest.API.Models;

namespace TourRequest.API.Services;

public static class TourRequestMapper
{
    public static TourRequestModel ToDomain(CreateTourRequestDto dto) =>
        new()
        {
            TourName       = dto.TourName.Trim(),
            DepartureDate  = dto.DepartureDate.Date,
            PersonInCharge = dto.PersonInCharge?.Trim(),
            TourType       = dto.TourType,
            GuestCount     = dto.GuestCount,
            Services       = dto.Services.Select(s => new ServiceItem
            {
                ServiceType = s.ServiceType.Trim(),
                ServiceName = s.ServiceName.Trim(),
                Provider    = s.Provider.Trim(),
                Quantity    = s.Quantity,
                UnitPrice   = s.UnitPrice,
                Note        = s.Note?.Trim()
            }).ToList()
        };

    public static TourRequestResponseDto ToResponseDto(TourRequestModel m) =>
        new()
        {
            Id             = m.Id,
            TourName       = m.TourName,
            DepartureDate  = m.DepartureDate,
            PersonInCharge = m.PersonInCharge,
            TourType       = m.TourType.ToString(),
            GuestCount     = m.GuestCount,
            TotalCost      = m.TotalCost,
            Status         = m.Status,
            MiceWarning    = m.MiceWarning,
            CreatedAt      = m.CreatedAt,
            Services       = m.Services.Select(s => new ServiceItemResponseDto
            {
                ServiceType = s.ServiceType,
                ServiceName = s.ServiceName,
                Provider    = s.Provider,
                Quantity    = s.Quantity,
                UnitPrice   = s.UnitPrice,
                LineTotal   = s.LineTotal,
                Note        = s.Note
            }).ToList()
        };

    public static TourRequestListItemDto ToListItemDto(TourRequestModel m) =>
        new()
        {
            Id             = m.Id,
            TourName       = m.TourName,
            DepartureDate  = m.DepartureDate,
            PersonInCharge = m.PersonInCharge,
            TourType       = m.TourType.ToString(),
            GuestCount     = m.GuestCount,
            TotalCost      = m.TotalCost,
            Status         = m.Status,
            MiceWarning    = m.MiceWarning,
            ServiceCount   = m.Services.Count,
            CreatedAt      = m.CreatedAt
        };
}
