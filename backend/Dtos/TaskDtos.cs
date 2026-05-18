namespace Backend.Dtos;

public record TaskDto(Guid Id, string Title, string? Description, string Status, int Position);
public record TaskCreateRequest(string Title, string? Description, string Status, int Position);
public record TaskUpdateRequest(string Title, string? Description, string Status, int Position);
