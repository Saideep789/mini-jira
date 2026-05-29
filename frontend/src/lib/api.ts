import { getToken } from "@/lib/auth";

import { handleUnauthorized } from "@/lib/session";

import { getActiveWorkspaceId } from "@/lib/workspace-storage";

import { Task, TaskPriority, TaskStatus } from "@/types/task";

import {
  Workspace,
  WorkspaceInvite,
  WorkspaceMember,
  WorkspaceRole,
} from "@/types/workspace";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

function authHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function workspaceHeaders(): HeadersInit {
  const headers = authHeaders() as Record<string, string>;
  const workspaceId = getActiveWorkspaceId();

  if (!workspaceId) {
    throw new Error(
      "No workspace selected. Create or select a workspace first."
    );
  }

  headers["X-Workspace-Id"] = workspaceId;

  return headers;
}

function ensureWorkspace() {
  ensureToken();

  if (!getActiveWorkspaceId()) {
    throw new Error(
      "No workspace selected. Create or select a workspace first."
    );
  }
}

function getErrorMessage(
  data: { message?: string | string[] },
  fallback: string
): string {
  if (Array.isArray(data.message)) {
    return data.message.join(", ");
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  return fallback;
}

async function parseResponse<T>(response: Response): Promise<T> {
  let data: { message?: string | string[] } = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    if (response.status === 401) {
      handleUnauthorized();
      throw new Error(
        "Session expired. Please log in again."
      );
    }

    throw new Error(
      getErrorMessage(data, "Request failed")
    );
  }

  return data as T;
}

function ensureToken() {
  const token = getToken();

  if (!token) {
    throw new Error(
      "Not logged in. Please log in again."
    );
  }

  return token;
}

export const registerUser = async (userData: {
  name: string;
  email: string;
  password: string;
}) => {
  const response = await fetch(
    `${API_URL}/auth/register`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    }
  );

  return response.json();
};

export const loginUser = async (userData: {
  email: string;
  password: string;
}) => {
  const response = await fetch(
    `${API_URL}/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    }
  );

  return response.json();
};

export const getWorkspaces = async () => {
  ensureToken();

  const response = await fetch(`${API_URL}/workspaces`, {
    headers: authHeaders(),
  });

  return parseResponse<Workspace[]>(response);
};

export const createWorkspace = async (data: {
  name: string;
  description?: string;
}) => {
  ensureToken();

  const response = await fetch(`${API_URL}/workspaces`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });

  return parseResponse<Workspace>(response);
};

export const getWorkspace = async (id: string) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/${id}`,
    { headers: authHeaders() }
  );

  return parseResponse<Workspace>(response);
};

export const deleteWorkspace = async (id: string) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/${id}`,
    { method: "DELETE", headers: authHeaders() }
  );

  return parseResponse<{ deleted: boolean }>(response);
};

export const getWorkspaceMembers = async (
  workspaceId: string
) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/${workspaceId}/members`,
    { headers: authHeaders() }
  );

  return parseResponse<WorkspaceMember[]>(response);
};

export const inviteWorkspaceMember = async (
  workspaceId: string,
  data: { email: string; role?: WorkspaceRole }
) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/${workspaceId}/invites`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(data),
    }
  );

  return parseResponse<WorkspaceInvite>(response);
};

export const getWorkspaceInvites = async (
  workspaceId: string
) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/${workspaceId}/invites`,
    { headers: authHeaders() }
  );

  return parseResponse<WorkspaceInvite[]>(response);
};

export const getMyInvites = async () => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/invites/me`,
    { headers: authHeaders() }
  );

  return parseResponse<WorkspaceInvite[]>(response);
};

export const acceptInvite = async (token: string) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/invites/accept`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ token }),
    }
  );

  return parseResponse<{
    workspace: Workspace;
    inviteId: string;
  }>(response);
};

export const removeWorkspaceMember = async (
  workspaceId: string,
  memberId: string
) => {
  ensureToken();

  const response = await fetch(
    `${API_URL}/workspaces/${workspaceId}/members/${memberId}`,
    { method: "DELETE", headers: authHeaders() }
  );

  return parseResponse<{ removed: boolean }>(response);
};

export const getTasks = async (queryString?: string) => {
  ensureWorkspace();

  // queryString can be a bare search term OR a full "?key=val&..." string
  let qs = "";
  if (queryString) {
    qs = queryString.startsWith("?") ? queryString : `?search=${encodeURIComponent(queryString)}`;
  }

  const response = await fetch(
    `${API_URL}/tasks${qs}`,
    { headers: workspaceHeaders() }
  );

  return parseResponse<Task[]>(response);
};

export const getTask = async (id: string) => {
  ensureWorkspace();

  const response = await fetch(
    `${API_URL}/tasks/${id}`,
    { headers: workspaceHeaders() }
  );

  return parseResponse<Task>(response);
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeName?: string;
};

export const createTask = async (
  taskData: CreateTaskInput
) => {
  ensureWorkspace();

  const response = await fetch(
    `${API_URL}/tasks`,
    {
      method: "POST",
      headers: workspaceHeaders(),
      body: JSON.stringify(taskData),
    }
  );

  return parseResponse<Task>(response);
};

export type UpdateTaskInput = Partial<CreateTaskInput>;

export const updateTask = async (
  taskId: string,
  taskData: UpdateTaskInput
) => {
  ensureWorkspace();

  const response = await fetch(
    `${API_URL}/tasks/${taskId}`,
    {
      method: "PATCH",
      headers: workspaceHeaders(),
      body: JSON.stringify(taskData),
    }
  );

  return parseResponse<Task>(response);
};

export const updateTaskStatus = async (
  taskId: string,
  status: TaskStatus
) => {
  return updateTask(taskId, { status });
};

export const getCurrentUser = async (): Promise<{
  id: string;
  name: string;
  email: string;
}> => {
  ensureToken();

  const response = await fetch(`${API_URL}/auth/me`, {
    headers: authHeaders(),
  });

  return parseResponse<{ id: string; name: string; email: string }>(response);
};

export const deleteTask = async (
  taskId: string
) => {
  ensureWorkspace();

  const response = await fetch(
    `${API_URL}/tasks/${taskId}`,
    {
      method: "DELETE",
      headers: workspaceHeaders(),
    }
  );

  return parseResponse<{ deleted: boolean }>(
    response
  );
};

// ─── OTP Registration Flow ────────────────────────────────────────────────

export const sendOtp = async (email: string) => {
  const response = await fetch(`${API_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return parseResponse<{ message: string; expiresIn: number }>(response);
};

export const verifyOtp = async (email: string, otp: string) => {
  const response = await fetch(`${API_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp }),
  });
  return parseResponse<{ message: string }>(response);
};

export const createAccount = async (data: {
  name: string;
  email: string;
  password: string;
}) => {
  const response = await fetch(`${API_URL}/auth/create-account`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseResponse<{ message: string; user: { id: string; name: string; email: string } }>(response);
};

export const resendOtp = async (email: string) => {
  const response = await fetch(`${API_URL}/auth/resend-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return parseResponse<{ message: string; expiresIn: number }>(response);
};

// ─── Activities ───────────────────────────────────────────────────────────

export const getWorkspaceActivities = async (limit = 50) => {
  const response = await fetch(`${API_URL}/activities?limit=${limit}`, {
    headers: workspaceHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

export const getTaskActivities = async (taskId: string) => {
  const response = await fetch(`${API_URL}/activities/task/${taskId}`, {
    headers: workspaceHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

// ─── Comments ─────────────────────────────────────────────────────────────

export const getTaskComments = async (taskId: string) => {
  const response = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
    headers: workspaceHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

export const addComment = async (taskId: string, content: string) => {
  const response = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
    method: "POST",
    headers: workspaceHeaders() as Record<string, string>,
    body: JSON.stringify({ content }),
  });
  return parseResponse(response);
};

export const deleteComment = async (taskId: string, commentId: string) => {
  const response = await fetch(`${API_URL}/tasks/${taskId}/comments/${commentId}`, {
    method: "DELETE",
    headers: workspaceHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

// ─── Notifications ────────────────────────────────────────────────────────

export const getMyNotifications = async (limit = 30) => {
  const response = await fetch(`${API_URL}/notifications/me?limit=${limit}`, {
    headers: authHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

export const getUnreadCount = async (): Promise<{ count: number }> => {
  const response = await fetch(`${API_URL}/notifications/unread-count`, {
    headers: authHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

export const markNotificationRead = async (id: string) => {
  const response = await fetch(`${API_URL}/notifications/${id}/read`, {
    method: "PATCH",
    headers: authHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

export const markAllNotificationsRead = async () => {
  const response = await fetch(`${API_URL}/notifications/read-all`, {
    method: "PATCH",
    headers: authHeaders() as Record<string,string>,
  });
  return parseResponse(response);
};

// ─── AI ───────────────────────────────────────────────────────────────────

const aiPost = async (endpoint: string, body: object) => {
  const response = await fetch(`${API_URL}/ai/${endpoint}`, {
    method: "POST",
    headers: authHeaders() as Record<string, string>,
    body: JSON.stringify(body),
  });
  return parseResponse(response);
};

export const aiGenerateDescription = (title: string, context?: string) =>
  aiPost("generate-description", { title, context });
export const aiSuggestPriority = (title: string, description?: string) =>
  aiPost("suggest-priority", { title, description });
export const aiBreakIntoSubtasks = (title: string, description?: string) =>
  aiPost("subtasks", { title, description });
export const aiImproveTitle = (title: string) =>
  aiPost("improve-title", { title });
export const aiSprintSummary = (taskTitles: string[]) =>
  aiPost("sprint-summary", { taskTitles });

