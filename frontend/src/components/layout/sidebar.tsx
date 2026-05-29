"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Layers, Users, Bell, Settings, Menu, X,
  LogOut, BarChart2, CalendarDays, ScrollText, Sparkles,
} from "lucide-react";
import { useState,useEffect } from "react";
import { useTheme } from "next-themes";
import { logout } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/use-user-store";

const PRIMARY_LINKS = [
  { name: "Dashboard",   icon: LayoutDashboard, href: "/dashboard" },
  { name: "Workspaces",  icon: Layers,           href: "/projects" },
  { name: "Calendar",    icon: CalendarDays,      href: "/calendar" },
  { name: "Analytics",   icon: BarChart2,         href: "/analytics" },
];

const SECONDARY_LINKS = [
  { name: "Team & People", icon: Users,       href: "/teams" },
  { name: "Notifications", icon: Bell,        href: "/notifications" },
  { name: "Audit Logs",    icon: ScrollText,  href: "/audit-logs" },
  { name: "Settings",      icon: Settings,    href: "/settings" },
];

function NavGroup({
  links,
  pathname,
  onNavigate,
}: {
  links: typeof PRIMARY_LINKS;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-1">
      {links.map(({ name, icon: Icon, href }) => {
        const isActive = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition text-sm",
              isActive
                ? "bg-primary text-primary-foreground font-semibold"
                : "hover:bg-accent text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon size={18} />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        type="button"
        className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs text-muted-foreground"
      >
        <span>🌙</span>
        Theme
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition"
    >
      <span>{theme === "dark" ? "☀️" : "🌙"}</span>
      {theme === "dark" ? "Light mode" : "Dark mode"}
    </button>
  );
}

function UserFooter({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useUserStore();
  const router = useRouter();

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="mt-4 space-y-2 border-t border-border pt-4">
      <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-accent/60">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{user?.name || "..."}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email || ""}</p>
        </div>
      </div>

      <ThemeToggle />

      <button
        type="button"
        onClick={() => { onNavigate?.(); logout(router); }}
        className="flex items-center gap-3 w-full px-3 py-2 rounded-xl border border-border hover:bg-red-500/10 hover:border-red-500/30 text-muted-foreground hover:text-red-400 transition text-sm"
      >
        <LogOut size={17} />
        Log out
      </button>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shrink-0">
          <Sparkles size={16} className="text-white" />
        </div>
        <h1 className="text-lg font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          Mini Jira
        </h1>
      </div>

      <div className="flex-1 space-y-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 px-3 mb-1.5">Main</p>
          <NavGroup links={PRIMARY_LINKS} pathname={pathname} onNavigate={onNavigate} />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 px-3 mb-1.5">Workspace</p>
          <NavGroup links={SECONDARY_LINKS} pathname={pathname} onNavigate={onNavigate} />
        </div>
      </div>

      <UserFooter onNavigate={onNavigate} />
    </>
  );
}

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-card p-2 rounded-xl border border-border shadow-lg"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close overlay"
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={cn(
          "md:hidden fixed top-0 left-0 z-50 h-screen w-64 bg-card border-r border-border p-5 flex flex-col transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between mb-2">
          <span />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg hover:bg-accent"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 h-screen bg-card border-r border-border p-5 flex-col sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
}
