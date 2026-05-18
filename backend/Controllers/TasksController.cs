using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TaskStatus = Backend.Models.TaskStatus;

namespace Backend.Controllers;

[ApiController]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _db;

    public TasksController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("api/projects/{projectId:guid}/tasks")]
    public async Task<ActionResult<List<TaskDto>>> GetByProject(Guid projectId)
    {
        var userId = GetUserId();
        var projectExists = await _db.Projects.AnyAsync(p => p.Id == projectId && p.UserId == userId);
        if (!projectExists)
        {
            return NotFound();
        }

        var tasks = await _db.Tasks
            .Where(t => t.ProjectId == projectId)
            .OrderBy(t => t.Status)
            .ThenBy(t => t.Position)
            .Select(t => new TaskDto(t.Id, t.Title, t.Description, ToApiStatus(t.Status), t.Position))
            .ToListAsync();

        return tasks;
    }

    [HttpPost("api/projects/{projectId:guid}/tasks")]
    public async Task<ActionResult<TaskDto>> Create(Guid projectId, TaskCreateRequest request)
    {
        var userId = GetUserId();
        var project = await _db.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);
        if (project is null)
        {
            return NotFound();
        }

        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return BadRequest("Title is required.");
        }

        if (!TryParseStatus(request.Status, out var status))
        {
            return BadRequest("Invalid status.");
        }

        var task = new TaskItem
        {
            ProjectId = projectId,
            Title = request.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            Status = status,
            Position = request.Position
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        return Created($"/api/tasks/{task.Id}", new TaskDto(task.Id, task.Title, task.Description, ToApiStatus(task.Status), task.Position));
    }

    [HttpPut("api/tasks/{id:guid}")]
    public async Task<ActionResult<TaskDto>> Update(Guid id, TaskUpdateRequest request)
    {
        var userId = GetUserId();
        var task = await _db.Tasks
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id && t.Project != null && t.Project.UserId == userId);
        if (task is null)
        {
            return NotFound();
        }

        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return BadRequest("Title is required.");
        }

        if (!TryParseStatus(request.Status, out var status))
        {
            return BadRequest("Invalid status.");
        }

        task.Title = request.Title.Trim();
        task.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        task.Status = status;
        task.Position = request.Position;

        await _db.SaveChangesAsync();

        return new TaskDto(task.Id, task.Title, task.Description, ToApiStatus(task.Status), task.Position);
    }

    [HttpDelete("api/tasks/{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var userId = GetUserId();
        var task = await _db.Tasks
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id && t.Project != null && t.Project.UserId == userId);
        if (task is null)
        {
            return NotFound();
        }

        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    private Guid GetUserId()
    {
        var idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return idValue is null ? throw new InvalidOperationException("User id missing.") : Guid.Parse(idValue);
    }

    private static bool TryParseStatus(string input, out TaskStatus status)
    {
        var normalized = input.Trim().Replace(" ", "").Replace("_", "").Replace("-", "").ToLowerInvariant();
        status = normalized switch
        {
            "todo" => TaskStatus.ToDo,
            "inprogress" => TaskStatus.InProgress,
            "done" => TaskStatus.Done,
            _ => TaskStatus.ToDo
        };

        return normalized is "todo" or "inprogress" or "done";
    }

    private static string ToApiStatus(TaskStatus status)
    {
        return status switch
        {
            TaskStatus.ToDo => "todo",
            TaskStatus.InProgress => "in_progress",
            TaskStatus.Done => "done",
            _ => "todo"
        };
    }
}
