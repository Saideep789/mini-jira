"use client";

import { LogOut, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth";
import WorkspaceSwitcher from "@/components/workspace/workspace-switcher";
import NotificationDropdown from "@/components/notifications/notification-dropdown";
import { useUserStore } from "@/store/use-user-store";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export default function Navbar({ searchQuery = "", onSearchChange }: NavbarProps) {
  const router = useRouter();
  const { user } = useUserStore();

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <header className="w-full h-14 border-b border-border bg-card/80 backdrop-blur-sm px-4 md:px-5 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Left: workspace switcher + search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <WorkspaceSwitcher />
        <div className="relative flex-1 max-w-sm hidden sm:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search tasks…"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            disabled={!onSearchChange}
            className="w-full bg-accent border border-border rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-primary/40 transition disabled:opacity-50"
          />
        </div>
      </div>

      {/* Right: notifications + avatar + logout */}
      <div className="flex items-center gap-2 shrink-0">
        <NotificationDropdown />

        <div
          title={user?.name || "Profile"}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 ring-2 ring-border flex items-center justify-center text-[11px] font-bold text-white cursor-default"
        >
          {initials}
        </div>

        <button
          type="button"
          onClick={() => logout(router)}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent border border-border hover:bg-accent/80 transition text-sm text-muted-foreground hover:text-foreground"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  );
}
