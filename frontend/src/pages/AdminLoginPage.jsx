import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  LockKeyhole,
  Mail,
} from "lucide-react";
import ThemeToggleButton from "@/components/ui/ThemeToggleButton";
import { getErrorMessage, isUnauthorizedError } from "@/services/api";
import {
  clearAdminSession,
  getStoredAdminToken,
  hasWarmVerifiedAdminSession,
  isAdminTokenExpiredLocally,
  loginAdmin,
  verifyAdminSession,
} from "@/services/auth.service";
import { preloadAdminDashboard } from "@/utils/prefetchRoute";

const MotionDiv = motion.div;

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasExistingSession, setHasExistingSession] = useState(() =>
    hasWarmVerifiedAdminSession(),
  );

  const redirectTo = useMemo(() => {
    if (location.state?.from && location.state.from !== "/admin/login") {
      return location.state.from;
    }
    return "/admin";
  }, [location.state]);

  useEffect(() => {
    preloadAdminDashboard().catch(() => undefined);

    const token = getStoredAdminToken();
    if (!token || isAdminTokenExpiredLocally(token)) {
      clearAdminSession();
      return undefined;
    }

    let active = true;
    verifyAdminSession()
      .then(() => {
        if (active) {
          setHasExistingSession(true);
        }
      })
      .catch((err) => {
        if (isUnauthorizedError(err)) {
          clearAdminSession();
          if (active) {
            setHasExistingSession(false);
          }
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
    if (error) setError("");
  };

  const handleSignInClick = async () => {
    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter both admin email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await loginAdmin({
        email,
        password,
      });
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to sign in right now."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Sign In | Nikhil Agrahari</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-[#f5f7fa] text-slate-900 dark:bg-[#090a0f] dark:text-[#eef0f5]">
        <section className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10 lg:px-10">
          {/* Top Utility Bar */}
          <div className="mb-8 flex items-center justify-between gap-3 sm:mb-12">
            <Link
              to="/"
              className="group btn-craft inline-flex items-center gap-2 rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 sm:text-sm dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.2] dark:hover:text-[#eef0f5]"
            >
              <ArrowLeft size={15} strokeWidth={1.5} className="btn-icon-left" />
              <span>Back to portfolio</span>
            </Link>

            <ThemeToggleButton
              size={15}
              ariaLabel="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.2] dark:hover:text-[#eef0f5]"
            />
          </div>

          {/* Focused Login Card right up top */}
          <MotionDiv
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-[420px]"
          >
            <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
              <div className="p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/[0.08] bg-[#f8fafc] text-emerald-700 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-emerald-400">
                    <LockKeyhole size={18} strokeWidth={1.5} />
                  </span>
                  <div>
                    <h1 className="font-serif text-2xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                      Admin Console
                    </h1>
                    <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                      Sign in with admin credentials
                    </p>
                  </div>
                </div>

                {hasExistingSession ? (
                  <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-600/30 bg-emerald-500/[0.08] px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-500/30 dark:text-emerald-300">
                    <span>Existing admin session active</span>
                    <button
                      type="button"
                      onClick={() => navigate("/admin", { replace: true })}
                      className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
                    >
                      <span>Continue</span>
                      <ArrowRight size={13} strokeWidth={1.6} />
                    </button>
                  </div>
                ) : null}

                {location.state?.reason ? (
                  <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                    {location.state.reason}
                  </p>
                ) : null}

                {error ? (
                  <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                    {error}
                  </p>
                ) : null}

                {/* Explicit click-only sign-in prevents autofill/input auto-submission */}
                <form
                  className="mt-6 space-y-4"
                  onSubmit={(event) => event.preventDefault()}
                  noValidate
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-email-input"
                      className="block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                    >
                      Admin email
                    </label>
                    <div className="relative">
                      <Mail
                        size={15}
                        strokeWidth={1.5}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#666d80]"
                      />
                      <input
                        id="admin-email-input"
                        name="email"
                        value={formData.email}
                        onChange={updateField("email")}
                        type="email"
                        autoComplete="username"
                        required
                        className="w-full rounded-xl border border-black/[0.1] bg-[#f8fafc] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password-input"
                      className="block text-xs font-medium text-slate-700 dark:text-[#a3a9b8]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={15}
                        strokeWidth={1.5}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#666d80]"
                      />
                      <input
                        id="admin-password-input"
                        name="password"
                        value={formData.password}
                        onChange={updateField("password")}
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        className="w-full rounded-xl border border-black/[0.1] bg-[#f8fafc] py-2.5 pl-10 pr-20 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-pressed={showPassword}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-lg border border-black/[0.08] bg-white px-2 py-1 font-mono text-[11px] font-medium text-slate-600 transition-colors hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#161922] dark:text-[#c2c7d4] dark:hover:border-white/[0.2] dark:hover:text-white"
                      >
                        {showPassword ? (
                          <>
                            <EyeOff size={13} strokeWidth={1.6} />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <Eye size={13} strokeWidth={1.6} />
                            <span>Show</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSignInClick}
                    disabled={loading}
                    className="group btn-craft mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-55 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                  >
                    <span>{loading ? "Signing in..." : "Sign in to console"}</span>
                    {!loading ? (
                      <ArrowRight size={15} strokeWidth={1.6} className="btn-icon-right" />
                    ) : null}
                  </button>
                </form>
              </div>
            </div>
          </MotionDiv>
        </section>
      </div>
    </>
  );
};

export default AdminLoginPage;
