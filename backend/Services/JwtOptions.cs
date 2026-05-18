namespace Backend.Services;

public class JwtOptions
{
    public string Issuer { get; set; } = "TaskManager";
    public string Audience { get; set; } = "TaskManager";
    public string Key { get; set; } = string.Empty;
    public int ExpirationDays { get; set; } = 7;
}
