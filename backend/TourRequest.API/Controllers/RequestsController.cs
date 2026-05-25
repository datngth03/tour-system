using Microsoft.AspNetCore.Mvc;
using TourRequest.API.DTOs;
using TourRequest.API.Services;

namespace TourRequest.API.Controllers;

[ApiController]
[Route("api/requests")]
[Produces("application/json")]
public class RequestsController : ControllerBase
{
    private readonly ITourRequestRepository _repo;

    public RequestsController(ITourRequestRepository repo) => _repo = repo;

    /// <summary>Tạo phiếu đề nghị đặt dịch vụ tour mới</summary>
    [HttpPost]
    [ProducesResponseType(typeof(TourRequestResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public IActionResult Create([FromBody] CreateTourRequestDto dto)
    {
        // Extra validation not covered by DataAnnotations
        if (dto.Services == null || dto.Services.Count == 0)
            return BadRequest(new { error = "Phải có ít nhất 1 dịch vụ." });

        var invalidServices = dto.Services
            .Select((s, i) => new { s, i })
            .Where(x => x.s.Quantity <= 0 || x.s.UnitPrice <= 0)
            .Select(x => $"Dịch vụ [{x.i + 1}]: Số lượng và đơn giá phải > 0")
            .ToList();

        if (invalidServices.Any())
            return BadRequest(new { errors = invalidServices });

        var domain   = TourRequestMapper.ToDomain(dto);
        var created  = _repo.Create(domain);
        var response = TourRequestMapper.ToResponseDto(created);

        return CreatedAtAction(nameof(GetById), new { id = created.Id }, response);
    }

    /// <summary>Lấy danh sách tất cả phiếu đề nghị</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<TourRequestListItemDto>), StatusCodes.Status200OK)]
    public IActionResult GetAll()
    {
        var list = _repo.GetAll()
                        .OrderByDescending(r => r.CreatedAt)
                        .Select(TourRequestMapper.ToListItemDto);
        return Ok(list);
    }

    /// <summary>Lấy chi tiết một phiếu đề nghị theo ID</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(TourRequestResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult GetById(Guid id)
    {
        var model = _repo.GetById(id);
        if (model is null)
            return NotFound(new { error = $"Không tìm thấy phiếu với ID: {id}" });

        return Ok(TourRequestMapper.ToResponseDto(model));
    }
}
