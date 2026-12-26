import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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

const MotionDiv = motion.div;
const EASE = [0.22, 1, 0.36, 1];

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
    title: "Google OAuth or email credentials",
    desc: "Continue with your Google account or register directly using email and password.",
  },
  {
    icon: ReceiptText,
    title: "Verified digital receipts",
    desc: "Cashfree support contributions and service bookings link straight to your profile.",
  },
  {
    icon: Terminal,
    title: "Synced AI & reading sessions",
    desc: "Keep your Nikhil AI conversations and bookmarks available across sessions.",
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
  const prefersReducedMotion = useReducedMotion();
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

      <div className="bg-[#f5f7fa] text-slate-900 dark:bg-[#090a0f] dark:text-[#eef0f5]">
        <section className="mx-auto w-full max-w-6xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10 lg:px-10">
          {/* Top Breadcrumb Bar matching ProjectDetailsPage / Portfolio */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] pb-4 dark:border-white/[0.08]">
            <Link
              to={backTarget}
              onClick={(event) => {
                if (
                  typeof window !== "undefined" &&
                  window.history.state?.idx > 0 &&
                  (searchParams.get("redirect") || location.state?.from)
                ) {
                  event.preventDefault();
                  navigate(-1);
                }
              }}
              className="group inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#8b93a7] dark:hover:text-[#eef0f5]"
            >
              <ArrowLeft size={14} strokeWidth={1.5} className="btn-icon-left" />
              <span>{backLabel}</span>
            </Link>

            <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
              Account access · Portfolio remains public
            </span>
          </div>

          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,430px)] lg:gap-14">
            {/* Upper Form Card: First on Mobile (order-1), Right-Side Top-Aligned on Desktop (lg:order-2) */}
            <MotionDiv
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="order-1 mx-auto w-full max-w-md lg:order-2 lg:mx-0 lg:max-w-none"
            >
              <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                <div className="p-6 sm:p-7">
                  <div>
                    <h1 className="font-serif text-3xl font-normal leading-tight tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                      {isRegister
                        ? "Create an account"
                        : contextTitle || "Account sign in"}
                    </h1>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                      {contextSubtitle ||
                        (isRegister
                          ? "Register to access receipts, bookings, and synced AI sessions."
                          : "Continue with Google or sign in using your email credentials.")}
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
                      className="btn-craft flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-black/[0.10] bg-[#f8fafc] px-4 text-sm font-medium text-slate-900 hover:border-black/[0.22] hover:bg-slate-100 dark:border-white/[0.10] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:hover:border-white/[0.22] dark:hover:bg-[#161922]"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>
                  </div>

                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
                    <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                      or with email
                    </span>
                    <div className="h-px flex-1 bg-black/[0.08] dark:bg-white/[0.08]" />
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <AnimatePresence initial={false}>
                      {isRegister ? (
                        <MotionDiv
                          key="register-name-field"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: "auto" }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{ duration: 0.18, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <label
                            htmlFor="login-name"
                            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                          >
                            Full name
                          </label>
                          <div className="relative">
                            <UserIcon
                              size={15}
                              strokeWidth={1.5}
                              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#666d80]"
                            />
                            <input
                              id="login-name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              required
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              className="h-10 w-full rounded-lg border border-black/[0.10] bg-[#f8fafc] pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                            />
                          </div>
                        </MotionDiv>
                      ) : null}
                    </AnimatePresence>

                    <div>
                      <label
                        htmlFor="login-email"
                        className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                      >
                        Email address
                      </label>
                      <div className="relative">
                        <Mail
                          size={15}
                          strokeWidth={1.5}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#666d80]"
                        />
                        <input
                          id="login-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="h-10 w-full rounded-lg border border-black/[0.10] bg-[#f8fafc] pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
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
                          size={15}
                          strokeWidth={1.5}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#666d80]"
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
                          className="h-10 w-full rounded-lg border border-black/[0.10] bg-[#f8fafc] pl-9 pr-10 text-sm text-slate-900 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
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
                      className="group btn-craft flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                    >
                      {submitting ? (
                        <span>Signing in...</span>
                      ) : isRegister ? (
                        <>
                          <span>Create account</span>
                          <ArrowRight size={15} strokeWidth={1.6} className="btn-icon-right" />
                        </>
                      ) : (
                        <>
                          <span>Sign in</span>
                          <ArrowRight size={15} strokeWidth={1.6} className="btn-icon-right" />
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
                            className="font-medium text-slate-900 underline decoration-black/30 underline-offset-4 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/30 dark:hover:text-emerald-400"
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
                            className="font-medium text-slate-900 underline decoration-black/30 underline-offset-4 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/30 dark:hover:text-emerald-400"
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
            </MotionDiv>

            {/* Editorial Overview Column: Second on Mobile (order-2), Left on Desktop (lg:order-1) */}
            <MotionDiv
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: 0.04, ease: EASE }}
              className="order-2 space-y-6 lg:order-1 lg:pt-2"
            >
              <div>
                <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Member Session
                </p>
                <h2 className="mt-2 font-serif text-3xl font-normal leading-[1.1] tracking-[0.01em] text-slate-900 sm:text-4xl lg:text-[2.75rem] dark:text-[#eef0f5]">
                  Sign in once. Keep your session synced.
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
                  Manage Cashfree digital receipts, track service bookings, and save
                  your Nikhil AI conversations. Every case study, security lab, and
                  article remains open without an account.
                </p>
              </div>

              <div className="max-w-xl divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                {BENEFIT_ROWS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4 py-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8]">
                        <Icon size={16} strokeWidth={1.5} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-slate-900 sm:text-[15px] dark:text-[#eef0f5]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-[#a3a9b8]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </MotionDiv>
          </div>
        </section>
      </div>
    </>
  );
};

export default LoginPage;
