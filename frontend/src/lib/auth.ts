import { clearActiveWorkspaceId } from "@/lib/workspace-storage";

const TOKEN_KEY = "token";

export function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  document.cookie = "token=; path=/; max-age=0; SameSite=Lax";
  clearActiveWorkspaceId();
}

export function clearAuthSession() {
  clearToken();
}

export function logout(router: { push: (path: string) => void }) {
  clearAuthSession();
  router.push("/login");
}
