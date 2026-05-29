"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, ArrowLeft, Mail, KeyRound, User } from "lucide-react";
import { sendOtp, verifyOtp, createAccount, resendOtp } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────
type Step = "email" | "otp" | "password" | "success";

// ─── Constants ───────────────────────────────────────────────────────────
const OTP_LENGTH = 6;
const COUNTDOWN_SECONDS = 300; // 5 minutes

// ─── OTP Input Component ─────────────────────────────────────────────────
function OtpInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] || "");

  const handleChange = (idx: number, raw: string) => {
    // Only accept digits
    const char = raw.replace(/\D/g, "").slice(-1);
    const next = digits.map((d, i) => (i === idx ? char : d)).join("");
    onChange(next);
    if (char && idx < OTP_LENGTH - 1) {
      refs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        // Clear current
        const next = digits.map((d, i) => (i === idx ? "" : d)).join("");
        onChange(next);
      } else if (idx > 0) {
        // Move to previous
        refs.current[idx - 1]?.focus();
        const next = digits.map((d, i) => (i === idx - 1 ? "" : d)).join("");
        onChange(next);
      }
    }
    if (e.key === "ArrowLeft" && idx > 0) refs.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < OTP_LENGTH - 1)
      refs.current[idx + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    onChange(pasted.padEnd(OTP_LENGTH, "").slice(0, OTP_LENGTH).trimEnd());
    // Focus last filled box
    const lastIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    refs.current[lastIdx]?.focus();
  };

  return (
    <div className="flex gap-3 justify-center" onPaste={handlePaste}>
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => { refs.current[idx] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onFocus={(e) => e.target.select()}
          className={`
            w-12 h-14 text-center text-2xl font-bold rounded-xl border
            bg-zinc-800 outline-none transition
            ${digit ? "border-white text-white" : "border-zinc-700 text-zinc-400"}
            focus:border-zinc-400 focus:ring-2 focus:ring-zinc-700
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        />
      ))}
    </div>
  );
}

// ─── Countdown timer hook ─────────────────────────────────────────────────
function useCountdown(initialSeconds: number) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback((from?: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSeconds(from ?? initialSeconds);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }, [initialSeconds]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const fmt = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return { seconds, fmt, start };
}

// ─── Step indicator ───────────────────────────────────────────────────────
function StepDots({ step }: { step: Step }) {
  const order: Step[] = ["email", "otp", "password"];
  const idx = order.indexOf(step);
  return (
    <div className="flex gap-2 justify-center mb-8">
      {order.map((s, i) => (
        <div
          key={s}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i < idx
              ? "w-6 bg-zinc-500"
              : i === idx
              ? "w-6 bg-white"
              : "w-3 bg-zinc-700"
          }`}
        />
      ))}
    </div>
  );
}

// ─── Main Register Page ───────────────────────────────────────────────────
export default function RegisterPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const countdown = useCountdown(COUNTDOWN_SECONDS);

  // ── Step 1: Send OTP ────────────────────────────────────────────────────
  const handleSendOtp = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) { toast.error("Enter your email address"); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) { toast.error("Enter a valid email address"); return; }

    setLoading(true);
    try {
      await sendOtp(trimmed);
      toast.success("Verification code sent! Check your inbox.");
      setEmail(trimmed);
      setStep("otp");
      countdown.start();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send code");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────
  const handleVerifyOtp = async () => {
    if (otp.length < OTP_LENGTH) { toast.error("Enter all 6 digits"); return; }

    setLoading(true);
    try {
      await verifyOtp(email, otp);
      toast.success("Email verified!");
      setStep("password");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
      // Clear OTP on wrong code
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ──────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (countdown.seconds > 0) return;
    setLoading(true);
    try {
      await resendOtp(email);
      toast.success("New code sent!");
      setOtp("");
      countdown.start();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to resend code");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Create Account ──────────────────────────────────────────────
  const handleCreateAccount = async () => {
    if (!name.trim()) { toast.error("Enter your full name"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (password !== confirmPassword) { toast.error("Passwords do not match"); return; }

    setLoading(true);
    try {
      await createAccount({ name: name.trim(), email, password });
      setStep("success");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Account creation failed");
    } finally {
      setLoading(false);
    }
  };

  // Auto-verify when all 6 digits are entered
  useEffect(() => {
    if (step === "otp" && otp.length === OTP_LENGTH && !loading) {
      handleVerifyOtp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp]);

  // ── Password strength indicator ─────────────────────────────────────────
  const strength = password.length === 0 ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : 3;
  const strengthLabel = ["", "Weak", "Good", "Strong"][strength];
  const strengthColor = ["", "bg-red-500", "bg-yellow-500", "bg-green-500"][strength];

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-[420px]">

        {/* Back to login */}
        {step !== "success" && (
          <div className="mb-6 flex items-center gap-3">
            {step !== "email" && (
              <button
                type="button"
                onClick={() => {
                  if (step === "otp") { setStep("email"); setOtp(""); }
                  if (step === "password") setStep("otp");
                }}
                className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-zinc-800 transition"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <Link href="/login" className="text-sm text-zinc-500 hover:text-zinc-300 transition ml-auto">
              Already have an account? <span className="text-white underline">Login</span>
            </Link>
          </div>
        )}

        {/* Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">

          {/* ─── Step 1: Email ──────────────────────────────────────────── */}
          {step === "email" && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <StepDots step="email" />
              <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-5">
                <Mail size={22} className="text-zinc-300" />
              </div>
              <h1 className="text-3xl font-bold mb-1">Create account</h1>
              <p className="text-zinc-400 text-sm mb-7">
                Enter your email. We&apos;ll send a verification code.
              </p>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                autoFocus
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-zinc-500 transition mb-4"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full bg-white text-black py-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Sending code…</>
                ) : "Send verification code"}
              </button>
            </div>
          )}

          {/* ─── Step 2: OTP ────────────────────────────────────────────── */}
          {step === "otp" && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <StepDots step="otp" />
              <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-5">
                <KeyRound size={22} className="text-zinc-300" />
              </div>
              <h1 className="text-3xl font-bold mb-1">Check your email</h1>
              <p className="text-zinc-400 text-sm mb-1">
                We sent a 6-digit code to:
              </p>
              <p className="text-white font-medium text-sm mb-7 break-all">{email}</p>

              <OtpInput value={otp} onChange={setOtp} disabled={loading} />

              {/* Countdown */}
              <div className="mt-5 text-center">
                {countdown.seconds > 0 ? (
                  <p className="text-zinc-500 text-sm">
                    Code expires in{" "}
                    <span className={`font-mono font-bold ${countdown.seconds <= 60 ? "text-red-400" : "text-zinc-300"}`}>
                      {countdown.fmt}
                    </span>
                  </p>
                ) : (
                  <p className="text-zinc-500 text-sm text-red-400">Code expired.</p>
                )}
              </div>

              {/* Manual verify button (for users who don't auto-trigger) */}
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={loading || otp.length < OTP_LENGTH}
                className="w-full mt-5 bg-white text-black py-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Verifying…</>
                ) : "Verify code"}
              </button>

              {/* Resend */}
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={countdown.seconds > 0 || loading}
                  className="text-sm text-zinc-400 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {countdown.seconds > 0
                    ? `Resend available in ${countdown.fmt}`
                    : "Resend code"}
                </button>
              </div>
            </div>
          )}

          {/* ─── Step 3: Password ────────────────────────────────────────── */}
          {step === "password" && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <StepDots step="password" />
              <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-5">
                <User size={22} className="text-zinc-300" />
              </div>
              <h1 className="text-3xl font-bold mb-1">Almost there</h1>
              <p className="text-zinc-400 text-sm mb-7">
                Set your name and a secure password.
              </p>

              <div className="space-y-4">
                {/* Name */}
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-zinc-500 transition"
                />

                {/* Password */}
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 pr-12 outline-none focus:border-zinc-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {/* Strength bar */}
                {password.length > 0 && (
                  <div>
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-all ${
                            i <= strength ? strengthColor : "bg-zinc-700"
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`text-xs ${["", "text-red-400", "text-yellow-400", "text-green-400"][strength]}`}>
                      {strengthLabel}
                    </p>
                  </div>
                )}

                {/* Confirm password */}
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCreateAccount()}
                    className={`w-full bg-zinc-800 border rounded-xl px-4 py-3 pr-12 outline-none transition ${
                      confirmPassword.length > 0
                        ? password === confirmPassword
                          ? "border-green-600 focus:border-green-500"
                          : "border-red-700 focus:border-red-600"
                        : "border-zinc-700 focus:border-zinc-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
                  >
                    {showConfirm ? "Hide" : "Show"}
                  </button>
                </div>

                {confirmPassword.length > 0 && password !== confirmPassword && (
                  <p className="text-xs text-red-400">Passwords do not match</p>
                )}

                <button
                  type="button"
                  onClick={handleCreateAccount}
                  disabled={loading || !name.trim() || password.length < 6 || password !== confirmPassword}
                  className="w-full bg-white text-black py-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Creating account…</>
                  ) : "Create account"}
                </button>
              </div>
            </div>
          )}

          {/* ─── Step 4: Success ─────────────────────────────────────────── */}
          {step === "success" && (
            <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={32} className="text-green-400" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Account created!</h1>
              <p className="text-zinc-400 text-sm mb-2">
                Welcome to Mini Jira.
              </p>
              <p className="text-zinc-500 text-sm mb-8">
                Signed up as <span className="text-zinc-300">{email}</span>
              </p>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="w-full bg-white text-black py-3 rounded-xl font-semibold hover:opacity-90 transition"
              >
                Go to login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
