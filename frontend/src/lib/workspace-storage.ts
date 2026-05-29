const ACTIVE_WORKSPACE_KEY = "activeWorkspaceId";

export function getActiveWorkspaceId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(ACTIVE_WORKSPACE_KEY);
}

export function setActiveWorkspaceId(id: string) {
  localStorage.setItem(ACTIVE_WORKSPACE_KEY, id);
}

export function clearActiveWorkspaceId() {
  localStorage.removeItem(ACTIVE_WORKSPACE_KEY);
}
