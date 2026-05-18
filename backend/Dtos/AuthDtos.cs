namespace Backend.Dtos;

public record AuthRegisterRequest(string Email, string Password);
public record AuthLoginRequest(string Email, string Password);
public record AuthResponse(Guid Id, string Email);
