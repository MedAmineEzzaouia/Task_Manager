namespace Backend.Dtos;

public record ProjectDto(Guid Id, string Name, string? Description);
public record ProjectCreateRequest(string Name, string? Description);
public record ProjectUpdateRequest(string Name, string? Description);
