"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { loginUser } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { useUserStore } from "@/store/use-user-store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const data = await loginUser({ email, password });

      if (data.token) {
        setToken(data.token);
        toast.success("Welcome back!");
        router.push("/dashboard");
      } else {
        toast.error(data.message || "Invalid credentials");
      }
    } catch {
      toast.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-zinc-900 p-8 md:p-10 rounded-3xl w-full max-w-[450px] border border-zinc-800 animate-in fade-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">Login</h1>
        <p className="text-zinc-400 mb-8">Sign in to your Mini Jira workspace</p>

        <div className="space-y-5">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full p-4 rounded-2xl bg-zinc-800 text-white border border-zinc-700 outline-none focus:border-zinc-500 transition"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full p-4 rounded-2xl bg-zinc-800 text-white border border-zinc-700 outline-none focus:border-zinc-500 transition"
          />

          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-white text-black py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

          <p className="text-center text-sm text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-white hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
