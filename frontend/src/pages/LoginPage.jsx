import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ReceiptText,
  ShieldCheck,
  Terminal,
  User as UserIcon,
} from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import { useUserAuth } from "@/context/UserAuthContext";
import {
  getGoogleAuthUrl,
  loginUserService,
  registerUserService,
} from "@/services/userAuth.service";

const GoogleIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const BENEFIT_ROWS = [
  {
    icon: ShieldCheck,
    title: "One-click Google or email access",
    desc: "Continue with Google OAuth 2.0 or sign in directly using your email credentials.",
  },
  {
    icon: ReceiptText,
    title: "Verified digital receipts",
    desc: "Cashfree support contributions and service bookings link straight to your profile.",
  },
  {
    icon: Terminal,
    title: "Saved AI & article activity",
    desc: "Keep your Nikhil AI conversations and system design notes synced across sessions.",
  },
];

const sanitizeRedirectPath = (rawPath) => {
  if (!rawPath || typeof rawPath !== "string") return "/";
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/login") ||
    trimmed.startsWith("/auth")
  ) {
    return "/";
  }
  return trimmed;
};

const LoginPage = () => {
  const { isLoggedIn, loading: authLoading, login } = useUserAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [isRegister, setIsRegister] = useState(
    searchParams.get("mode") === "register",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = useMemo(() => {
    const fromParam = searchParams.get("redirect");
    const fromState = location.state?.from;
    return sanitizeRedirectPath(fromParam || fromState || "/");
  }, [searchParams, location.state?.from]);

  const contextTitle = location.state?.title;
  const contextSubtitle = location.state?.subtitle;

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      const destination = redirectPath === "/" ? "/profile" : redirectPath;
      navigate(destination, { replace: true });
    }
  }, [authLoading, isLoggedIn, navigate, redirectPath]);

  const handleGoogleSignIn = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("auth_return_url", redirectPath);
    }
    window.location.href = getGoogleAuthUrl(redirectPath);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isRegister) {
        if (!name.trim()) {
          throw new Error("Please enter your full name.");
        }
        const res = await registerUserService({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (res.data?.token && res.data?.user) {
          login(res.data.token, res.data.user);
          navigate(redirectPath === "/" ? "/profile" : redirectPath, {
            replace: true,
          });
        }
      } else {
        const res = await loginUserService({
          email: email.trim(),
          password,
        });
        if (res.data?.token && res.data?.user) {
          login(res.data.token, res.data.user);
          navigate(redirectPath === "/" ? "/profile" : redirectPath, {
            replace: true,
          });
        }
      }
    } catch (err) {
      setError(err?.message || "Authentication failed. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const backTarget = redirectPath;
  const backLabel =
    backTarget === "/" ? "Back to portfolio" : "Return to previous page";

  return (
    <>
      <SeoHead
        title="Sign in | Nikhil Agrahari"
        noTitleSuffix
        description="Sign in to access digital receipts, service bookings, saved Nikhil AI sessions, and profile activity."
        pathname="/login"
        robots="noindex, nofollow"
      />

      <section className="section-wrap py-10 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              to={backTarget}
              className="group btn-craft-secondary inline-flex items-center gap-2 rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-emerald-600/35 hover:text-slate-950 sm:text-sm dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-emerald-500/35 dark:hover:text-[#eef0f5]"
            >
              <ArrowLeft
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5"
              />
              <span>{backLabel}</span>
            </Link>

            <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
              Account access · Portfolio remains public
            </span>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,440px)] lg:gap-14">
            {/* Left column: Clear context & portfolio value */}
            <div className="space-y-7">
              <div>
                <h1 className="font-display text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-slate-900 sm:text-4xl lg:text-[2.65rem] dark:text-[#eef0f5]">
                  Sign in once.
                  <span className="mt-1.5 block">
                    Keep your{" "}
                    <span className="relative inline-block text-emerald-700 dark:text-emerald-400">
                      session synced
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 left-0 right-0 h-[2px] rounded-full bg-emerald-600/70 dark:bg-emerald-400/70"
                      />
                    </span>
                    .
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-[#a3a9b8]">
                  Sign in to manage PDF receipts, track service bookings, and save
                  your Nikhil AI conversations. Every project, security lab, and
                  article remains open without an account.
                </p>
              </div>

              <div className="max-w-xl divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                {BENEFIT_ROWS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4 py-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-emerald-700 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-emerald-400">
                        <Icon size={16} strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display text-sm font-semibold text-slate-900 sm:text-[15px] dark:text-[#eef0f5]">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-[#a3a9b8]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right column: Console-style auth frame */}
            <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
              <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                {/* Quiet terminal window bar */}
                <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#f8fafc] px-5 py-3 dark:border-white/[0.08] dark:bg-[#0c0e14]">
                  <span className="font-mono text-xs text-slate-600 dark:text-[#a3a9b8]">
                    auth / user-session
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400"
                    />
                    HTTP-only JWT
                  </span>
                </div>

                <div className="p-6 sm:p-7">
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-[-0.015em] text-slate-900 dark:text-[#eef0f5]">
                      {isRegister
                        ? "Create an account"
                        : contextTitle || "Account sign in"}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                      {contextSubtitle ||
                        (isRegister
                          ? "Register to access receipts, bookings, and synced AI sessions."
                          : "Continue with Google or sign in with your email and password.")}
                    </p>
                  </div>

                  {error ? (
                    <div
                      role="alert"
                      className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {error}
                    </div>
                  ) : null}

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-black/[0.12] bg-slate-50 px-4 text-sm font-medium text-slate-900 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-[#181c27] dark:text-[#eef0f5] dark:hover:border-white/[0.2] dark:hover:bg-[#202635]"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>

                    <div className="mt-3 flex items-center justify-between gap-2 px-1 font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                      <span>Choose account</span>
                      <span className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
                      <span>Verify</span>
                      <span className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
                      <span>Return</span>
                    </div>
                  </div>

                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
                    <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                      or with email
                    </span>
                    <div className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {isRegister ? (
                      <div>
                        <label
                          htmlFor="login-name"
                          className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                        >
                          Full name
                        </label>
                        <div className="relative">
                          <UserIcon
                            size={16}
                            strokeWidth={1.5}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
                          />
                          <input
                            id="login-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Nikhil Agrahari"
                            className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#0b0d14] dark:text-[#eef0f5] dark:placeholder:text-[#7a8296] dark:focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    ) : null}

                    <div>
                      <label
                        htmlFor="login-email"
                        className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                      >
                        Email address
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          strokeWidth={1.5}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
                        />
                        <input
                          id="login-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#0b0d14] dark:text-[#eef0f5] dark:placeholder:text-[#7a8296] dark:focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="login-password"
                        className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          size={16}
                          strokeWidth={1.5}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
                        />
                        <input
                          id="login-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete={
                            isRegister ? "new-password" : "current-password"
                          }
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter password"
                          className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#0b0d14] dark:text-[#eef0f5] dark:placeholder:text-[#7a8296] dark:focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
                        >
                          {showPassword ? (
                            <EyeOff size={15} strokeWidth={1.5} />
                          ) : (
                            <Eye size={15} strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    >
                      {submitting ? (
                        <span>Signing in...</span>
                      ) : isRegister ? (
                        <>
                          <span>Create account</span>
                          <ArrowRight size={16} strokeWidth={1.5} />
                        </>
                      ) : (
                        <>
                          <span>Sign in</span>
                          <ArrowRight size={16} strokeWidth={1.5} />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-5 flex flex-col items-center gap-2 border-t border-black/[0.06] pt-4 text-center text-xs text-slate-600 dark:border-white/[0.08] dark:text-[#a3a9b8]">
                    <div>
                      {isRegister ? (
                        <>
                          Already have an account?{" "}
                          <button
                            type="button"
                            onClick={() => {
                              setIsRegister(false);
                              setError("");
                            }}
                            className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                          >
                            Sign in
                          </button>
                        </>
                      ) : (
                        <>
                          New to the portfolio?{" "}
                          <button
                            type="button"
                            onClick={() => {
                              setIsRegister(true);
                              setError("");
                            }}
                            className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                          >
                            Create an account
                          </button>
                        </>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-[#7a8296]">
                      Only your name, email, and avatar are stored. Read the{" "}
                      <Link
                        to="/privacy-policy"
                        className="underline decoration-slate-400/60 underline-offset-2 hover:text-slate-800 dark:hover:text-[#eef0f5]"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default LoginPage;
