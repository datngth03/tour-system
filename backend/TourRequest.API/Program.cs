using TourRequest.API.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new()
    {
        Title       = "Tour Request API",
        Version     = "v1",
        Description = "Mini system quản lý Phiếu đề nghị đặt dịch vụ tour"
    });
});

// Register in-memory store as singleton (single instance across requests)
builder.Services.AddSingleton<ITourRequestRepository, InMemoryTourRequestRepository>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "Tour Request API v1"));
}

app.UseCors("Frontend");
app.UseAuthorization();
app.MapControllers();

app.Run();
