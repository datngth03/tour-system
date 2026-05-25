using TourRequest.API.Models;

namespace TourRequest.API.Services;

public interface ITourRequestRepository
{
    TourRequestModel Create(TourRequestModel request);
    IReadOnlyList<TourRequestModel> GetAll();
    TourRequestModel? GetById(Guid id);
}

/// <summary>
/// Thread-safe in-memory store. Replace with EF Core + DB in production.
/// </summary>
public class InMemoryTourRequestRepository : ITourRequestRepository
{
    private readonly List<TourRequestModel> _store = new();
    private readonly Lock _lock = new();

    public TourRequestModel Create(TourRequestModel request)
    {
        lock (_lock) { _store.Add(request); }
        return request;
    }

    public IReadOnlyList<TourRequestModel> GetAll()
    {
        lock (_lock) { return _store.AsReadOnly(); }
    }

    public TourRequestModel? GetById(Guid id)
    {
        lock (_lock) { return _store.FirstOrDefault(r => r.Id == id); }
    }
}
