"use client";
import { useState, useEffect, useRef } from "react";
import {
  Feather,
  FileText,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  Github,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ChangeEvent } from "react";
import {
  logIn,
  logInWithGitHub,
  logInWithGoogle,
  signUp,
} from "@/lib/firebase/auth-actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { firebaseAuthErrorMessage } from "@/lib/firebase/error-message";

/**
 * InkNest — Authentication page
 *
 * Design notes:
 * - Palette: warm paper + deep warm ink + muted brass accent (deliberately
 *   avoiding the cream/terracotta combo that's become an AI-design default).
 * - Type: Fraunces (display serif, used sparingly) + Inter (body/UI) +
 *   IBM Plex Mono (small-caps-style labels, eyebrows).
 * - Signature element: a hand-drawn ink-stroke underline. It draws itself
 *   once under the wordmark on load, and reappears as the active-tab
 *   indicator — the same motif doing two jobs, literalizing "Ink" in InkNest
 *   as working UI rather than decoration.
 * - Left panel echoes the app's own empty-state pattern (rounded-2xl accent
 *   badge + serif headline) so the auth page reads as the same product.
 */

// TYpes

type InkStrokeProps = {
  animKey: string;
  width?: number;
  className?: string;
  color?: string;
};
type FieldProps = {
  id: string;
  label: string;
  type: React.HTMLInputTypeAttribute;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: LucideIcon;
  rightSlot?: React.ReactNode;
  autoComplete?: string;
};
type AuthMode = "login" | "signup";
type AuthForm = {
  name: string;
  email: string;
  password: string;
  confirm: string;
};

const FONT_IMPORT_URL =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap";

function InkStroke({
  animKey,
  width = 64,
  className = "",
  color = "var(--brass)",
}: InkStrokeProps) {
  const ref = useRef<SVGPathElement | null>(null);

  // A slightly irregular hand-drawn underline that draws itself on mount.

  useEffect(() => {
    const path = ref.current;
    if (!path) return;
    const length = path.getTotalLength();
    path.style.transition = "none";
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    // force reflow so the transition below actually runs
    path.getBoundingClientRect();
    path.style.transition =
      "stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
    path.style.strokeDashoffset = "0";
  }, [animKey, width]);

  return (
    <svg
      key={animKey}
      width={width}
      height="10"
      viewBox={`0 0 ${width} 10`}
      className={className}
      aria-hidden="true"
    >
      <path
        ref={ref}
        d={`M1 6 C ${width * 0.28} 2, ${width * 0.62} 9, ${width - 1} 4`}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  icon: Icon,
  rightSlot,
  autoComplete,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-medium tracking-wide"
        style={{ color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon
          className="pointer-events-none absolute left-3 size-4"
          style={{ color: "var(--ink-soft)" }}
        />
        <input
          id={id}
          name={id}
          type={type}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-lg border py-2.5 pl-9 pr-10 text-sm outline-none transition-colors"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--paper)",
            color: "var(--ink)",
          }}
          onFocus={(e) => (e.target.style.borderColor = "var(--moss)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />
        {rightSlot}
      </div>
    </div>
  );
}

export default function AuthPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState<AuthForm>({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const update =
    (key: keyof AuthForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({
        ...f,
        [key]: e.target.value,
      }));
    };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mode === "signup" && form.password !== form.confirm) {
      toast.error("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        await signUp(form.name, form.email, form.password);
        toast.success("Account created — welcome to InkNest.");
      } else {
        await logIn(form.email, form.password);
        toast.success("Signed in — welcome back.");
      }
      router.push("/"); // or wherever your dashboard lives
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "An unknown error occurred";

      toast.error(firebaseAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  const handleGoogle = async () => {
    try {
      await logInWithGoogle();
      router.push("/");
    } catch (err) {
      toast.error(firebaseAuthErrorMessage(err));
    }
  };

  const handleGithub = async () => {
    try {
      await logInWithGitHub();
      router.push("/");
    } catch (err) {
      toast.error(firebaseAuthErrorMessage(err));
    }
  };

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    setMode(next);
    setDone(false);
  };

  return (
    <div
      className="inknest-auth min-h-screen w-full"
      style={{ backgroundColor: "var(--paper-deep)" }}
    >
      <div className="grid min-h-screen md:grid-cols-2">
        {/* LEFT — brand / product context */}
        <div
          className="relative hidden flex-col justify-between overflow-hidden p-12 md:flex"
          style={{ backgroundColor: "var(--paper)" }}
        >
          <div className="inknest-grain pointer-events-none absolute inset-0 opacity-40" />

          <div className="relative inknest-fade-up">
            <div className="flex items-center gap-3">
              <div
                className="flex size-11 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: "var(--warm)",
                  color: "var(--paper)",
                }}
              >
                <Feather className="size-5" />
              </div>
              <span
                className="text-lg font-semibold"
                style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
              >
                InkNest
              </span>
            </div>
          </div>

          <div
            className="relative max-w-sm inknest-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            <h1
              className="text-4xl leading-[1.15] font-semibold"
              style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
            >
              A calm place
              <br />
              to think
            </h1>
            <InkStroke animKey="hero" width={72} className="mt-3" />
            <p
              className="mt-5 text-sm leading-relaxed"
              style={{ color: "var(--ink-soft)" }}
            >
              Your notes, organized without friction. Sign in to pick up exactly
              where you left off.
            </p>

            {/* Mock note preview — echoes the app's own card language */}
            <div
              className="mt-10 rounded-2xl border p-5"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: "var(--warm)",
                    color: "var(--paper)",
                  }}
                >
                  <FileText className="size-4" />
                </div>
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-medium"
                    style={{ color: "var(--ink)" }}
                  >
                    Reading notes — Q3
                  </p>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    "The best interfaces disappear. What's left is the work
                    itself…"
                  </p>
                  <p
                    className="mt-2 text-[11px]"
                    style={{
                      color: "var(--ink-soft)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    edited 2h ago
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            className="relative inknest-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            <p
              className="text-xs"
              style={{
                color: "var(--ink-soft)",
                fontFamily: "var(--font-mono)",
              }}
            >
              press{" "}
              <kbd
                className="rounded border px-1.5 py-0.5"
                style={{ borderColor: "var(--border)" }}
              >
                ctrl
              </kbd>
              +
              <kbd
                className="rounded border px-1.5 py-0.5"
                style={{ borderColor: "var(--border)" }}
              >
                k
              </kbd>{" "}
              to search, once you're in
            </p>
          </div>
        </div>

        {/* RIGHT — form */}
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            {/* mobile-only brand mark */}
            <div className="mb-8 flex items-center gap-2.5 md:hidden">
              <div
                className="flex size-9 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: "var(--warm)",
                  color: "var(--paper)",
                }}
              >
                <Feather className="size-4" />
              </div>
              <span
                className="font-semibold"
                style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
              >
                InkNest
              </span>
            </div>

            <div
              className="rounded-2xl border p-7 sm:p-8"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--border)",
              }}
            >
              {/* Tabs */}
              <div className="mb-7 flex items-center gap-6">
                {[
                  { id: "login", label: "Log in" },
                  { id: "signup", label: "Sign up" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchMode(tab.id as AuthMode)}
                    className="relative pb-1 text-sm font-medium transition-colors"
                    style={{
                      color: mode === tab.id ? "var(--ink)" : "var(--ink-soft)",
                    }}
                  >
                    {tab.label}
                    {mode === tab.id && (
                      <div className="absolute -bottom-1 left-0">
                        <InkStroke
                          animKey={tab.id}
                          width={tab.id === "login" ? 46 : 56}
                        />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <h2
                className="text-2xl font-semibold"
                style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
              >
                {mode === "login" ? "Welcome back" : "Start your nest"}
              </h2>
              <p
                className="mt-1.5 mb-6 text-sm"
                style={{ color: "var(--ink-soft)" }}
              >
                {mode === "login"
                  ? "Sign in to keep writing."
                  : "A few details and you're in."}
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {mode === "signup" && (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="name"
                      className="text-xs font-medium tracking-wide"
                      style={{
                        color: "var(--ink-soft)",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      NAME
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={update("name")}
                      placeholder="Ada Lovelace"
                      className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--paper)",
                        color: "var(--ink)",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = "var(--warm)")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = "var(--border)")
                      }
                    />
                  </div>
                )}

                <Field
                  id="email"
                  label="EMAIL"
                  type="email"
                  icon={Mail}
                  autoComplete="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@example.com"
                />

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-xs font-medium tracking-wide"
                      style={{
                        color: "var(--ink-soft)",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      PASSWORD
                    </label>
                    {mode === "login" && (
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="text-xs hover:underline"
                        style={{ color: "var(--warm)" }}
                      >
                        Forgot?
                      </a>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <Lock
                      className="pointer-events-none absolute left-3 size-4"
                      style={{ color: "var(--ink-soft)" }}
                    />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      value={form.password}
                      onChange={update("password")}
                      placeholder="••••••••"
                      className="w-full rounded-lg border py-2.5 pl-9 pr-10 text-sm outline-none transition-colors"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--paper)",
                        color: "var(--ink)",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = "var(--warm)")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = "var(--border)")
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 flex items-center"
                      style={{ color: "var(--ink-soft)" }}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                {mode === "signup" && (
                  <Field
                    id="confirm"
                    label="CONFIRM PASSWORD"
                    type={showPassword ? "text" : "password"}
                    icon={Lock}
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={update("confirm")}
                    placeholder="••••••••"
                  />
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-opacity disabled:opacity-70"
                  style={{
                    backgroundColor: "var(--warm)",
                    color: "var(--paper)",
                  }}
                  onMouseEnter={(e) =>
                    !loading &&
                    (e.currentTarget.style.backgroundColor = "var(--warm-dark)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "var(--warm)")
                  }
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <>
                      {mode === "login" ? "Log in" : "Create account"}
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>

                {done && (
                  <p
                    className="text-center text-xs inknest-fade-up"
                    style={{ color: "var(--warm)" }}
                    role="status"
                  >
                    {mode === "login"
                      ? "Signed in — welcome back."
                      : "Account created — welcome to InkNest."}
                  </p>
                )}
              </form>

              <div className="my-6 flex items-center gap-3">
                <div
                  className="h-px flex-1"
                  style={{ backgroundColor: "var(--border)" }}
                />
                <span
                  className="text-[11px] tracking-wide"
                  style={{
                    color: "var(--ink-soft)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  OR CONTINUE WITH
                </span>
                <div
                  className="h-px flex-1"
                  style={{ backgroundColor: "var(--border)" }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--ink)",
                    backgroundColor: "var(--paper)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      "var(--paper-deep)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "var(--paper)")
                  }
                  onClick={handleGoogle}
                >
                  <GoogleMark />
                  Google
                </button>
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--ink)",
                    backgroundColor: "var(--paper)",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      "var(--paper-deep)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "var(--paper)")
                  }
                  onClick={handleGithub}
                >
                  <Github className="size-4" />
                  GitHub
                </button>
              </div>
            </div>

            <p
              className="mt-6 text-center text-sm"
              style={{ color: "var(--ink-soft)" }}
            >
              {mode === "login"
                ? "New to InkNest?"
                : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() =>
                  switchMode(mode === "login" ? "signup" : "login")
                }
                className="font-medium hover:underline"
                style={{ color: "var(--warm)" }}
              >
                {mode === "login" ? "Create an account" : "Log in"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg className="size-4" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.98v2.33A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72A5.4 5.4 0 0 1 3.69 9c0-.6.1-1.18.28-1.72V4.95H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.05l2.99-2.33z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.95l2.99 2.33C4.68 5.16 6.66 3.58 9 3.58z"
      />
    </svg>
  );
}
