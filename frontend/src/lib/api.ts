export type User = {
  id: string;
  email: string;
};

export type Project = {
  id: string;
  name: string;
  description?: string | null;
};

export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  position: number;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message || "Request failed");
    this.status = status;
  }
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5204").replace(
  /\/$/,
  ""
);

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new ApiError(response.status, message || response.statusText);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function register(email: string, password: string) {
  return request<User>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function login(email: string, password: string) {
  return request<User>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return request<void>("/api/auth/logout", { method: "POST" });
}

export function getMe() {
  return request<User>("/api/auth/me");
}

export function getProjects() {
  return request<Project[]>("/api/projects");
}

export function createProject(data: { name: string; description?: string | null }) {
  return request<Project>("/api/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateProject(
  id: string,
  data: { name: string; description?: string | null }
) {
  return request<Project>(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteProject(id: string) {
  return request<void>(`/api/projects/${id}`, { method: "DELETE" });
}

export function getTasks(projectId: string) {
  return request<Task[]>(`/api/projects/${projectId}/tasks`);
}

export function createTask(
  projectId: string,
  data: {
    title: string;
    description?: string | null;
    status: TaskStatus;
    position: number;
  }
) {
  return request<Task>(`/api/projects/${projectId}/tasks`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateTask(
  id: string,
  data: {
    title: string;
    description?: string | null;
    status: TaskStatus;
    position: number;
  }
) {
  return request<Task>(`/api/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteTask(id: string) {
  return request<void>(`/api/tasks/${id}`, { method: "DELETE" });
}
