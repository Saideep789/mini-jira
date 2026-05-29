"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getToken } from "@/lib/auth";
import { useWorkspaceStore } from "@/store/use-workspace-store";
import { useUserStore } from "@/store/use-user-store";
import { Sun, Moon, Monitor } from "lucide-react";

const THEMES = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark",  label: "Dark",  icon: Moon },
  { id: "system",label: "System",icon: Monitor },
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const { activeWorkspace } = useWorkspaceStore();
  const { user } = useUserStore();
  const { theme, setTheme } = useTheme();

  const [name,  setName]  = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [router, user]);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setSaving(false);
    toast.success("Profile saved (UI preview — PATCH /auth/me endpoint coming next)");
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account and preferences.</p>
      </div>

      <div className="space-y-5 max-w-2xl">
        {/* Profile */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-5">Profile</h2>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-xl font-bold text-white">
              {(user?.name || "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold">{user?.name || "—"}</p>
              <p className="text-sm text-muted-foreground">{user?.email || "—"}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">Full name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-accent border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary/40 transition"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-accent border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary/40 transition"
              />
            </div>
          </div>
        </section>

        {/* Theme */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-5">Appearance</h2>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTheme(id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition ${
                  theme === id
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border bg-accent hover:bg-accent/80 text-muted-foreground"
                }`}
              >
                <Icon size={20} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Active workspace */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-5">Active workspace</h2>
          {activeWorkspace ? (
            <div className="space-y-3 text-sm">
              {[
                { label: "Name",        value: activeWorkspace.name },
                { label: "Your role",   value: activeWorkspace.role },
                { label: "Description", value: activeWorkspace.description || "—" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="capitalize">{value}</span>
                </div>
              ))}
              <Link
                href={`/teams/${activeWorkspace._id}/settings`}
                className="block mt-2 text-sm text-blue-400 hover:underline"
              >
                Manage workspace settings →
              </Link>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No active workspace.</p>
          )}
        </section>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </DashboardLayout>
  );
}
