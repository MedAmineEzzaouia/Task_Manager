"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DndContext, DragEndEvent, useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  ApiError,
  Project,
  Task,
  TaskStatus,
  createTask,
  deleteTask,
  getMe,
  getProjects,
  getTasks,
  updateTask,
} from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const columns: Array<{ id: TaskStatus; title: string; hint: string }> = [
  { id: "todo", title: "To Do", hint: "Queue up what matters next." },
  { id: "in_progress", title: "In Progress", hint: "Focus on active work." },
  { id: "done", title: "Done", hint: "Archive the wins." },
];

export default function ProjectBoardPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = Array.isArray(params.projectId)
    ? params.projectId[0]
    : params.projectId;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formStatus, setFormStatus] = useState<TaskStatus>("todo");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadBoard = async () => {
    if (!projectId) {
      return;
    }

    try {
      await getMe();
      const [projectList, taskList] = await Promise.all([
        getProjects(),
        getTasks(projectId),
      ]);
      setProject(projectList.find((item) => item.id === projectId) ?? null);
      setTasks(taskList);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to load board.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const openCreate = (status: TaskStatus = "todo") => {
    setEditingTask(null);
    setFormTitle("");
    setFormDescription("");
    setFormStatus(status);
    setFormError("");
    setDialogOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description ?? "");
    setFormStatus(task.status);
    setFormError("");
    setDialogOpen(true);
  };

  const getNextPosition = (status: TaskStatus) => {
    const positions = tasks.filter((task) => task.status === status).map((task) => task.position);
    return (positions.length ? Math.max(...positions) : -1) + 1;
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      if (!projectId) {
        return;
      }

      if (editingTask) {
        const nextPosition =
          editingTask.status === formStatus
            ? editingTask.position
            : getNextPosition(formStatus);
        const updated = await updateTask(editingTask.id, {
          title: formTitle,
          description: formDescription || null,
          status: formStatus,
          position: nextPosition,
        });
        setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      } else {
        const created = await createTask(projectId, {
          title: formTitle,
          description: formDescription || null,
          status: formStatus,
          position: getNextPosition(formStatus),
        });
        setTasks((prev) => [created, ...prev]);
      }
      setDialogOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task: Task) => {
    const confirmed = window.confirm(`Delete "${task.title}"?`);
    if (!confirmed) {
      return;
    }

    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete task.");
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const overId = event.over?.id;
    if (!overId) {
      return;
    }

    const targetStatus = String(overId) as TaskStatus;
    if (!columns.some((column) => column.id === targetStatus)) {
      return;
    }

    const activeId = String(event.active.id);
    const task = tasks.find((item) => item.id === activeId);
    if (!task || task.status === targetStatus) {
      return;
    }

    const updated: Task = {
      ...task,
      status: targetStatus,
      position: getNextPosition(targetStatus),
    };

    setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));

    try {
      await updateTask(updated.id, {
        title: updated.title,
        description: updated.description || null,
        status: updated.status,
        position: updated.position,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to move task.");
      await loadBoard();
    }
  };

  const groupedTasks = useMemo(() => {
    return columns.reduce<Record<TaskStatus, Task[]>>((acc, column) => {
      acc[column.id] = tasks
        .filter((task) => task.status === column.id)
        .sort((a, b) => a.position - b.position);
      return acc;
    }, {} as Record<TaskStatus, Task[]>);
  }, [tasks]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading board...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-16">
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader>
            <CardTitle>Unable to load</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/projects">Back to projects</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <header className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 pb-8 pt-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Project</p>
          <h1 className="text-3xl font-semibold">{project?.name ?? "Kanban board"}</h1>
          {project?.description ? (
            <p className="text-sm text-muted-foreground">{project.description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/projects">All projects</Link>
          </Button>
          <Button onClick={() => openCreate("todo")}>New task</Button>
        </div>
      </header>

      <DndContext onDragEnd={handleDragEnd}>
        <main className="mx-auto grid w-full max-w-6xl gap-4 px-6 pb-16 md:grid-cols-3">
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              column={column}
              tasks={groupedTasks[column.id] ?? []}
              onAdd={() => openCreate(column.id)}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </main>
      </DndContext>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit task" : "New task"}</DialogTitle>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSave}>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-title">
                Title
              </label>
              <Input
                id="task-title"
                value={formTitle}
                onChange={(event) => setFormTitle(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-description">
                Description
              </label>
              <Textarea
                id="task-description"
                value={formDescription}
                onChange={(event) => setFormDescription(event.target.value)}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-status">
                Status
              </label>
              <select
                id="task-status"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={formStatus}
                onChange={(event) => setFormStatus(event.target.value as TaskStatus)}
              >
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))}
              </select>
            </div>
            {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save task"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BoardColumn({
  column,
  tasks,
  onAdd,
  onEdit,
  onDelete,
}: {
  column: { id: TaskStatus; title: string; hint: string };
  tasks: Task[];
  onAdd: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex min-h-88 flex-col gap-4 rounded-2xl border border-foreground/10 bg-background/70 p-4 shadow-sm",
        isOver && "ring-2 ring-primary/40"
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {column.title}
          </p>
          <p className="text-sm text-muted-foreground">{column.hint}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onAdd}>
          Add
        </Button>
      </header>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-foreground/20 p-4 text-sm text-muted-foreground">
          Drop a card here to keep momentum.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn("rounded-xl border border-foreground/10 bg-card p-3", isDragging && "opacity-60")}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{task.title}</h3>
          {task.description ? (
            <p className="mt-1 text-xs text-muted-foreground">{task.description}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="xs" onClick={() => onEdit(task)}>
            Edit
          </Button>
          <Button variant="ghost" size="xs" onClick={() => onDelete(task)}>
            Delete
          </Button>
          <button
            className="rounded-md border border-foreground/10 px-2 py-1 text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground"
            {...listeners}
            {...attributes}
            type="button"
          >
            Drag
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <Badge className="bg-primary/15 text-primary">{task.status.replace("_", " ")}</Badge>
        <span className="text-xs text-muted-foreground">#{task.position + 1}</span>
      </div>
    </div>
  );
}
