import { clearAuthSession } from "@/lib/auth";

let isHandlingUnauthorized = false;

/**
 * Clears auth + workspace and sends user to login.
 * Safe to call once per 401 response.
 */
export function handleUnauthorized() {
  if (typeof window === "undefined") {
    return;
  }

  if (isHandlingUnauthorized) {
    return;
  }

  isHandlingUnauthorized = true;

  clearAuthSession();

  const onLoginPage =
    window.location.pathname === "/login" ||
    window.location.pathname === "/register";

  if (!onLoginPage) {
    window.location.href = "/login";
  } else {
    isHandlingUnauthorized = false;
  }
}
