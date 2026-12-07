import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CreditCard,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import Button from "@/components/ui/Button";
import CashfreeCheckoutBadge, {
  PayPalCheckoutLink,
} from "@/components/ui/CashfreeCheckoutBadge";
import SeoHead from "@/components/seo/SeoHead";
import FadeInUp from "@/components/animations/FadeInUp";
import {
  createSupportPaymentOrder,
  prewarmBackendForCheckout,
  persistLatestReceipt,
} from "@/services/payment.service";
import { getErrorMessage } from "@/services/api";
import { loadCashfreeCheckout } from "@/utils/loadCashfree";
import { createBreadcrumbSchema } from "@/utils/seo";
import { useUserAuth } from "@/context/UserAuthContext";
import { getGoogleAuthUrl } from "@/services/userAuth.service";
import { SUPPORT_PAYMENT_CONFIG } from "@/constants/siteData";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";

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

const supportPillPresets = [
  { amount: 49, label: "Coffee" },
  { amount: 99, label: "Supporter" },
  { amount: 149, label: "Hosting Boost" },
  { amount: 199, label: "Patron" },
  { amount: 499, label: "Sponsor" },
  { amount: 999, label: "Key Backer" },
];

const USD_PAYPAL_PRESETS = [
  { amount: 5, label: "Coffee" },
  { amount: 10, label: "Supporter" },
  { amount: 25, label: "Hosting" },
  { amount: 50, label: "Sponsor" },
];

const featuredOpenSource = SIGNATURE_PROJECTS.slice(0, 6);

const SUPPORT_FAQS = [
  {
    q: "Why contribute to this work?",
    a: "Your contribution funds server hosting, domain renewals, and ongoing maintenance for open-source apps and free developer tools.",
  },
  {
    q: "How is my payment processed?",
    a: "Payments run through Cashfree with 256-bit SSL encryption via UPI, cards, or net banking. No card or PIN details are stored here.",
  },
  {
    q: "Will I receive an official payment receipt?",
    a: "Yes. Completed contributions generate a downloadable PDF receipt in the Receipt Portal (/receipts).",
  },
  {
    q: "How are contributions different from booked services?",
    a: "This page is solely for voluntary contributions to open-source work. Project packages and refund terms live separately on /services and /refund-policy.",
  },
];

const SupportPage = () => {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useUserAuth();
  const [processing, setProcessing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [checkoutError, setCheckoutError] = useState("");
  const [paymentInfo, setPaymentInfo] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [paypalAmountUsd, setPaypalAmountUsd] = useState("10");
  const [supportForm, setSupportForm] = useState(() => {
    const fallback = {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      amountInr: String(SUPPORT_PAYMENT_CONFIG.quickAmounts[1] || 99),
      notes: "",
    };
    if (typeof window === "undefined") return fallback;
    try {
      const saved = sessionStorage.getItem("support_form_draft");
      return saved ? { ...fallback, ...JSON.parse(saved) } : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    if (user) {
      setSupportForm((prev) => ({
        ...prev,
        customerName: user.name || prev.customerName,
        customerEmail: user.email || prev.customerEmail,
      }));
      try {
        sessionStorage.removeItem("support_form_draft");
      } catch {
        // ignore
      }
    }
  }, [user]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      prewarmBackendForCheckout().catch(() => undefined);
    }, 350);

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  const updateSupportForm = (field, value) => {
    setSupportForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
    if (checkoutError) setCheckoutError("");
  };

  const handleGoogleSignIn = () => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(
          "auth_return_url",
          window.location.pathname + window.location.search,
        );
        sessionStorage.setItem(
          "support_form_draft",
          JSON.stringify({
            customerPhone: supportForm.customerPhone,
            amountInr: supportForm.amountInr,
            notes: supportForm.notes,
          }),
        );
      } catch {
        // ignore
      }
    }
    window.location.href = getGoogleAuthUrl();
  };

  const handlePaypalUsdChange = (value) => {
    const cleaned = value.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const normalized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
    if (parts[1]?.length > 2) {
      setPaypalAmountUsd(`${parts[0]}.${parts[1].slice(0, 2)}`);
      return;
    }
    setPaypalAmountUsd(normalized);
  };

  const resolvedPaypalUsd = (() => {
    const parsed = Number(paypalAmountUsd);
    if (!Number.isFinite(parsed) || parsed <= 0) return 10;
    return Math.min(10000, parsed);
  })();

  const handleSupportPayment = async () => {
    setFieldErrors({});
    setCheckoutError("");
    setPaymentInfo("");

    if (!isLoggedIn) {
      setCheckoutError("Please sign in with Google to make a contribution.");
      return;
    }

    const amountValue = Number(supportForm.amountInr);
    const nextFieldErrors = {};

    if (!supportForm.customerName.trim() || supportForm.customerName.trim().length < 2) {
      nextFieldErrors.customerName = "Please enter your full name (at least 2 characters).";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportForm.customerEmail.trim())) {
      nextFieldErrors.customerEmail = "Please enter a valid email address.";
    }

    if (!/^[0-9]{10}$/.test(supportForm.customerPhone.replace(/\D/g, ""))) {
      nextFieldErrors.customerPhone = "Please enter a valid 10-digit phone number.";
    }

    if (
      !Number.isInteger(amountValue) ||
      amountValue < SUPPORT_PAYMENT_CONFIG.minAmountInr ||
      amountValue > SUPPORT_PAYMENT_CONFIG.maxAmountInr
    ) {
      nextFieldErrors.amountInr = `Enter a whole rupee amount between ₹${SUPPORT_PAYMENT_CONFIG.minAmountInr} and ₹${SUPPORT_PAYMENT_CONFIG.maxAmountInr}.`;
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setProcessing(true);

    try {
      setPaymentInfo("Preparing secure checkout session...");

      const [orderResponse, scriptLoaded] = await Promise.all([
        createSupportPaymentOrder({
          amountInr: amountValue,
          customerName: supportForm.customerName.trim(),
          customerEmail: supportForm.customerEmail.trim(),
          customerPhone: supportForm.customerPhone.replace(/\D/g, ""),
          notes: supportForm.notes.trim(),
        }),
        loadCashfreeCheckout(),
      ]);

      const alreadyPaidReceipt = orderResponse?.data?.receipt;
      if (orderResponse?.data?.alreadyPaid && alreadyPaidReceipt) {
        persistLatestReceipt({
          receipt: alreadyPaidReceipt,
          serviceSlug: SUPPORT_PAYMENT_CONFIG.slug,
        });
        navigate("/payment/success");
        return;
      }

      const checkout = orderResponse?.data?.checkout || orderResponse?.data;
      if (!checkout?.orderId || !checkout?.paymentSessionId) {
        throw new Error("Payment session details were not returned.");
      }

      if (String(checkout.paymentSessionId).startsWith("mock_session_")) {
        setPaymentInfo("Demo payment simulated. Redirecting to verified receipt page...");
        window.setTimeout(() => {
          navigate(`/payment/success?order_id=${encodeURIComponent(checkout.orderId)}`);
        }, 700);
        return;
      }

      if (!scriptLoaded || typeof window.Cashfree !== "function") {
        throw new Error("Cashfree checkout SDK failed to load. Please refresh and try again.");
      }

      const cashfreeMode =
        checkout.environment === "production" ||
        (checkout.environment !== "sandbox" && import.meta.env.VITE_CASHFREE_ENV !== "sandbox")
          ? "production"
          : "sandbox";

      const cashfree = window.Cashfree({ mode: cashfreeMode });
      setPaymentInfo("Redirecting to secure Cashfree payment portal...");

      const result = await cashfree.checkout({
        paymentSessionId: checkout.paymentSessionId,
        redirectTarget: "_self",
      });

      if (result?.error) {
        throw new Error(result.error.message || "Payment was cancelled or failed.");
      }

      if (!result?.redirect) {
        navigate(`/payment/success?order_id=${encodeURIComponent(checkout.orderId)}`);
      }
    } catch (err) {
      setPaymentInfo("");
      setCheckoutError(getErrorMessage(err, "Unable to initiate contribution payment right now."));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Support Open-Source Work | Nikhil Agrahari"
        noTitleSuffix
        description="Support Nikhil Agrahari's open-source projects and developer tools with a custom contribution and instant digital PDF receipt."
        pathname="/support"
        keywords={[
          "support nikhil agrahari",
          "sponsor nikhil agrahari",
          "open source support",
          "developer support jar",
        ]}
        jsonLd={createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Support", path: "/support" },
        ])}
      />

      <section className="section-wrap pt-4 sm:pt-6 pb-20">
        <FadeInUp>
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <h1 className="font-display text-3xl font-semibold tracking-tight leading-[1.1] text-ink-950 dark:text-ink-50 sm:text-4xl">
              Support Open-Source <span className="text-emerald-600 dark:text-emerald-400">Work</span>
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-600 dark:text-ink-300 sm:text-base">
              Voluntary contributions help fund hosting, domain renewals, and continued open-source releases.
            </p>
          </div>
        </FadeInUp>

        {/* SIDE-BY-SIDE: DOMESTIC CASHFREE (INR) + INTERNATIONAL PAYPAL (USD) */}
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-stretch">
          {/* Left Card: Domestic Support (INR via Cashfree) */}
          <article className="flex flex-col rounded-2xl border border-black/[0.08] bg-white p-6 dark:border-white/[0.08] dark:bg-[#11141c] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-ink-950 dark:text-ink-50">
                Domestic Support (INR)
              </h2>
              <CashfreeCheckoutBadge />
            </div>

            <p className="mt-1.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
              UPI, cards, or net banking in INR with an official downloadable PDF receipt.
            </p>

            <div className="mt-6 flex flex-1 flex-col gap-5">
              <div>
                <p className="mb-2 text-xs font-medium text-ink-700 dark:text-ink-300">
                  Select preset amount
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {supportPillPresets.map((preset) => {
                    const selected = Number(supportForm.amountInr) === preset.amount;

                    return (
                      <button
                        key={preset.amount}
                        type="button"
                        onClick={() =>
                          updateSupportForm("amountInr", String(preset.amount))
                        }
                        className={`rounded-xl border p-3 text-left transition-colors duration-150 ${
                          selected
                            ? "border-emerald-600/50 bg-emerald-500/10 text-ink-950 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-ink-50"
                            : "border-black/[0.08] bg-[#f8fafc] text-ink-700 hover:border-emerald-600/30 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-ink-300 dark:hover:border-emerald-500/30"
                        }`}
                      >
                        <p className="font-mono text-base font-semibold tabular-nums text-ink-950 dark:text-ink-50">
                          ₹{preset.amount}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-600 dark:text-ink-400">
                          {preset.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink-800 dark:text-ink-200">
                    Full Name
                    <input
                      type="text"
                      value={supportForm.customerName}
                      onChange={(event) =>
                        updateSupportForm("customerName", event.target.value)
                      }
                      aria-invalid={Boolean(fieldErrors.customerName)}
                      className={`mt-1 w-full rounded-xl border bg-[#f8fafc] px-3.5 py-2.5 text-sm text-ink-950 outline-none dark:bg-[#0c0e14] dark:text-ink-50 ${
                        fieldErrors.customerName
                          ? "border-rose-500/70 focus:border-rose-500"
                          : "border-black/[0.1] focus:border-emerald-600 dark:border-white/[0.1] dark:focus:border-emerald-500"
                      }`}
                      placeholder="Your full name"
                    />
                  </label>
                  {fieldErrors.customerName ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                      <AlertCircle size={13} strokeWidth={1.5} className="shrink-0" />
                      <span>{fieldErrors.customerName}</span>
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-800 dark:text-ink-200">
                    Email
                    <input
                      type="email"
                      readOnly
                      value={supportForm.customerEmail}
                      aria-invalid={Boolean(fieldErrors.customerEmail)}
                      className={`mt-1 w-full cursor-not-allowed rounded-xl border bg-black/[0.03] px-3.5 py-2.5 text-sm text-ink-500 outline-none dark:bg-white/[0.03] dark:text-ink-400 ${
                        fieldErrors.customerEmail
                          ? "border-rose-500/70"
                          : "border-black/[0.08] dark:border-white/[0.08]"
                      }`}
                      placeholder="Linked after Google sign-in"
                    />
                  </label>
                  {fieldErrors.customerEmail ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                      <AlertCircle size={13} strokeWidth={1.5} className="shrink-0" />
                      <span>{fieldErrors.customerEmail}</span>
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-800 dark:text-ink-200">
                    Phone Number (Cashfree &amp; Receipt)
                    <input
                      type="text"
                      inputMode="numeric"
                      value={supportForm.customerPhone}
                      onChange={(event) =>
                        updateSupportForm("customerPhone", event.target.value)
                      }
                      aria-invalid={Boolean(fieldErrors.customerPhone)}
                      className={`mt-1 w-full rounded-xl border bg-[#f8fafc] px-3.5 py-2.5 text-sm tabular-nums text-ink-950 outline-none dark:bg-[#0c0e14] dark:text-ink-50 ${
                        fieldErrors.customerPhone
                          ? "border-rose-500/70 focus:border-rose-500"
                          : "border-black/[0.1] focus:border-emerald-600 dark:border-white/[0.1] dark:focus:border-emerald-500"
                      }`}
                      placeholder="9876543210"
                    />
                  </label>
                  {fieldErrors.customerPhone ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                      <AlertCircle size={13} strokeWidth={1.5} className="shrink-0" />
                      <span>{fieldErrors.customerPhone}</span>
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-800 dark:text-ink-200">
                    Custom Amount (INR ₹)
                    <input
                      type="text"
                      inputMode="numeric"
                      value={supportForm.amountInr}
                      onChange={(event) =>
                        updateSupportForm(
                          "amountInr",
                          event.target.value.replace(/\D/g, ""),
                        )
                      }
                      aria-invalid={Boolean(fieldErrors.amountInr)}
                      className={`mt-1 w-full rounded-xl border bg-[#f8fafc] px-3.5 py-2.5 text-sm font-medium tabular-nums text-ink-950 outline-none dark:bg-[#0c0e14] dark:text-ink-50 ${
                        fieldErrors.amountInr
                          ? "border-rose-500/70 focus:border-rose-500"
                          : "border-black/[0.1] focus:border-emerald-600 dark:border-white/[0.1] dark:focus:border-emerald-500"
                      }`}
                      placeholder="Enter custom amount"
                    />
                  </label>
                  {fieldErrors.amountInr ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                      <AlertCircle size={13} strokeWidth={1.5} className="shrink-0" />
                      <span>{fieldErrors.amountInr}</span>
                    </p>
                  ) : null}
                </div>
              </div>

              <label className="block text-xs font-medium text-ink-800 dark:text-ink-200">
                Optional Note
                <textarea
                  value={supportForm.notes}
                  onChange={(event) =>
                    updateSupportForm("notes", event.target.value)
                  }
                  maxLength={500}
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-black/[0.1] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-ink-950 outline-none focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#0c0e14] dark:text-ink-50 dark:focus:border-emerald-500"
                  placeholder="Write an optional note..."
                />
              </label>

              <div className="mt-auto space-y-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.06]">
                <div className="flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
                  <span>Receipt included in Portal</span>
                  <Link
                    to="/refund-policy"
                    className="underline underline-offset-2 hover:text-ink-900 dark:hover:text-ink-100"
                  >
                    Refund Policy
                  </Link>
                </div>

                {checkoutError ? (
                  <p className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                    <AlertCircle size={14} strokeWidth={1.5} className="shrink-0" />
                    <span>{checkoutError}</span>
                  </p>
                ) : null}

                {paymentInfo ? (
                  <p className="flex items-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300">
                    <RefreshCw size={14} strokeWidth={1.5} className="shrink-0" />
                    <span>{paymentInfo}</span>
                  </p>
                ) : null}

                {isLoggedIn ? (
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleSupportPayment}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/[0.08] bg-ink-950 py-3.5 text-sm font-medium text-white transition-colors hover:bg-ink-900 disabled:opacity-60 dark:border-white/[0.1] dark:bg-emerald-500 dark:text-ink-950 dark:hover:bg-emerald-400"
                  >
                    <CreditCard size={16} strokeWidth={1.5} />
                    {processing
                      ? "Opening Cashfree Gateway..."
                      : `Contribute ₹${supportForm.amountInr || 99}`}
                  </button>
                ) : (
                  <div className="rounded-xl border border-black/[0.08] bg-[#f8fafc] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 dark:border-white/[0.08] dark:bg-[#0c0e14]">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-950 dark:text-ink-50">
                        Sign in required for INR
                      </p>
                      <p className="mt-0.5 text-xs text-ink-600 dark:text-ink-400">
                        Sign in with Google for Cashfree ₹{supportForm.amountInr || 99} checkout &amp; receipt.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="mt-3 inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-black/[0.08] bg-ink-950 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-ink-900 sm:mt-0 sm:w-auto dark:border-white/[0.1] dark:bg-white dark:text-ink-950 dark:hover:bg-ink-100"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Right Card: International Support (USD via PayPal) */}
          <article className="flex flex-col rounded-2xl border border-black/[0.08] bg-white p-6 dark:border-white/[0.08] dark:bg-[#11141c] sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-ink-950 dark:text-ink-50">
                International (USD)
              </h2>
              <span className="rounded-md border border-black/[0.08] bg-[#f8fafc] px-2.5 py-1 font-mono text-xs font-medium text-ink-700 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-ink-300">
                PayPal.Me
              </span>
            </div>

            <p className="mt-1.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
              Global cards &amp; PayPal wallet in USD. No portfolio sign-in required.
            </p>

            <div className="mt-6 flex flex-1 flex-col gap-5">
              <div>
                <p className="mb-2 text-xs font-medium text-ink-700 dark:text-ink-300">
                  Select USD preset
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {USD_PAYPAL_PRESETS.map((preset) => {
                    const selected = Number(paypalAmountUsd) === preset.amount;
                    return (
                      <button
                        key={preset.amount}
                        type="button"
                        onClick={() => setPaypalAmountUsd(String(preset.amount))}
                        className={`rounded-xl border p-3 text-left transition-colors duration-150 ${
                          selected
                            ? "border-emerald-600/50 bg-emerald-500/10 text-ink-950 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-ink-50"
                            : "border-black/[0.08] bg-[#f8fafc] text-ink-700 hover:border-emerald-600/30 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-ink-300 dark:hover:border-emerald-500/30"
                        }`}
                      >
                        <p className="font-mono text-base font-semibold tabular-nums text-ink-950 dark:text-ink-50">
                          ${preset.amount}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-600 dark:text-ink-400">
                          {preset.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block text-xs font-medium text-ink-800 dark:text-ink-200">
                Custom Amount (USD $)
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-500 dark:text-ink-400">
                    $
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={paypalAmountUsd}
                    onChange={(e) => handlePaypalUsdChange(e.target.value)}
                    placeholder="10"
                    aria-label="Custom PayPal USD amount"
                    className="w-full rounded-xl border border-black/[0.1] bg-[#f8fafc] py-2.5 pl-8 pr-12 font-mono text-sm font-medium tabular-nums text-ink-950 outline-none focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#0c0e14] dark:text-ink-50 dark:focus:border-emerald-500"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-ink-400 dark:text-ink-500">
                    USD
                  </span>
                </div>
              </label>

              <div className="rounded-xl border border-black/[0.06] bg-[#f8fafc] p-3.5 text-xs dark:border-white/[0.06] dark:bg-[#0c0e14]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-500 dark:text-ink-400">PayPal checkout link</span>
                  <span className="font-mono font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                    ${resolvedPaypalUsd} USD
                  </span>
                </div>
                <p className="mt-1 truncate font-mono text-[11px] text-ink-600 dark:text-ink-300">
                  paypal.com/paypalme/nikhilxagr/{resolvedPaypalUsd}USD
                </p>
              </div>

              <div className="mt-auto border-t border-black/[0.06] pt-4 dark:border-white/[0.06]">
                <p className="mb-3 text-xs text-ink-500 dark:text-ink-400">
                  Opens PayPal in a new tab with ${resolvedPaypalUsd} USD pre-filled.
                </p>
                <PayPalCheckoutLink
                  variant="button"
                  amountUsd={resolvedPaypalUsd}
                  label={`Send $${resolvedPaypalUsd} USD via PayPal`}
                  className="w-full"
                />
              </div>
            </div>
          </article>
        </div>

        {/* SIMPLE OPEN-SOURCE PROJECT LIST (NO TAGS) */}
        <div className="mx-auto mt-12 max-w-5xl">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold text-ink-950 dark:text-ink-50 sm:text-xl">
              Open-Source Projects Supported
            </h2>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <span>All projects</span>
              <ArrowRight size={13} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {featuredOpenSource.map((project) => (
              <article
                key={project.slug}
                className="flex flex-col justify-between rounded-xl border border-black/[0.08] bg-white p-4 transition-colors hover:border-emerald-600/30 dark:border-white/[0.08] dark:bg-[#11141c] dark:hover:border-emerald-500/30"
              >
                <div>
                  <h3 className="text-sm font-semibold text-ink-950 dark:text-ink-50">
                    {project.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-600 dark:text-ink-400">
                    {project.tagline || project.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-4 border-t border-black/[0.06] pt-2.5 text-xs dark:border-white/[0.06]">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Details
                  </Link>
                  {project.liveDemoUrl ? (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-600 hover:text-ink-950 dark:text-ink-400 dark:hover:text-ink-100"
                    >
                      <span>Live</span>
                      <ExternalLink size={11} strokeWidth={1.5} />
                    </a>
                  ) : null}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-600 hover:text-ink-950 dark:text-ink-400 dark:hover:text-ink-100"
                    >
                      <span>GitHub</span>
                      <ExternalLink size={11} strokeWidth={1.5} />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* SUPPORT FAQS */}
        <div className="mx-auto mt-14 max-w-5xl">
          <h2 className="mb-4 text-lg font-semibold text-ink-950 dark:text-ink-50 sm:text-xl">
            Frequently Asked Questions
          </h2>

          <div className="space-y-2.5">
            {SUPPORT_FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-xl border border-black/[0.08] bg-white transition-colors dark:border-white/[0.08] dark:bg-[#11141c]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-medium text-ink-950 transition-colors hover:text-emerald-600 dark:text-ink-50 dark:hover:text-emerald-400"
                  >
                    <span className="flex items-center gap-2.5">
                      <HelpCircle size={16} strokeWidth={1.5} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp size={16} strokeWidth={1.5} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <ChevronDown size={16} strokeWidth={1.5} className="shrink-0 text-ink-400" />
                    )}
                  </button>

                  {isOpen ? (
                    <div className="border-t border-black/[0.06] px-4 pt-3 pb-4 text-xs leading-relaxed text-ink-600 dark:border-white/[0.06] dark:text-ink-300 sm:text-sm">
                      {faq.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* SEPARATE NAVIGATION LINKS: SERVICES & REFUND POLICY */}
        <div className="mx-auto mt-10 flex max-w-5xl flex-wrap items-center justify-between gap-4 rounded-xl border border-black/[0.08] bg-white px-5 py-4 dark:border-white/[0.08] dark:bg-[#11141c]">
          <p className="text-xs leading-relaxed text-ink-600 dark:text-ink-400 sm:text-sm">
            Looking for custom development packages or refund terms?
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button to="/services" variant="primary">
              <span>Service Plans</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Button>
            <Button to="/refund-policy" variant="secondary">
              <ShieldCheck size={14} strokeWidth={1.5} />
              <span>Refund Policy</span>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
};

export default SupportPage;
