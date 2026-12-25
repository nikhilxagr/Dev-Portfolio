import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import CashfreeCheckoutBadge, {
  PayPalCheckoutLink,
} from "@/components/ui/CashfreeCheckoutBadge";
import SeoHead from "@/components/seo/SeoHead";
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
import { prefetchRoute } from "@/utils/prefetchRoute";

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
  { amount: 149, label: "Hosting" },
  { amount: 199, label: "Patron" },
  { amount: 499, label: "Sponsor" },
  { amount: 999, label: "Backer" },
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

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Header */}
        <header className="pb-8">
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            Support
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Support open-source builds, hosting, and free developer utilities. Choose INR via Cashfree (with PDF receipt) or USD via PayPal.
          </p>
        </header>

        {/* Domestic (Cashfree INR) Section */}
        <section aria-labelledby="domestic-support-heading" className="pb-12">
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="domestic-support-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Domestic INR
            </h2>
            <CashfreeCheckoutBadge />
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
            UPI, cards, or net banking in INR with an official downloadable PDF receipt.
          </p>

          <div className="mt-5 space-y-5">
            <div>
              <p className="mb-2 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                Preset amount
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {supportPillPresets.map((preset) => {
                  const selected = Number(supportForm.amountInr) === preset.amount;
                  return (
                    <button
                      key={preset.amount}
                      type="button"
                      onClick={() => updateSupportForm("amountInr", String(preset.amount))}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors duration-150 ${
                        selected
                          ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                          : "border-black/[0.08] bg-white text-slate-700 hover:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#c2c7d4] dark:hover:border-white/[0.18]"
                      }`}
                    >
                      <p className="font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-[#eef0f5]">
                        ₹{preset.amount}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-[#7a8296]">
                        {preset.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                  Full name
                  <input
                    type="text"
                    value={supportForm.customerName}
                    onChange={(event) => updateSupportForm("customerName", event.target.value)}
                    aria-invalid={Boolean(fieldErrors.customerName)}
                    className={`mt-1 h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 outline-none dark:bg-[#11141c] dark:text-[#eef0f5] ${
                      fieldErrors.customerName
                        ? "border-rose-500/70 focus:border-rose-500"
                        : "border-black/[0.10] focus:border-emerald-600 dark:border-white/[0.10] dark:focus:border-emerald-500"
                    }`}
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
                <label className="block text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                  Email (linked via Google sign-in)
                  <input
                    type="email"
                    readOnly
                    value={supportForm.customerEmail}
                    aria-invalid={Boolean(fieldErrors.customerEmail)}
                    className={`mt-1 h-10 w-full cursor-not-allowed rounded-lg border bg-slate-100 px-3.5 text-sm text-slate-500 outline-none dark:bg-[#1a1e28] dark:text-[#7a8296] ${
                      fieldErrors.customerEmail
                        ? "border-rose-500/70"
                        : "border-black/[0.08] dark:border-white/[0.08]"
                    }`}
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
                <label className="block text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                  Phone number (Cashfree &amp; receipt)
                  <input
                    type="text"
                    inputMode="numeric"
                    value={supportForm.customerPhone}
                    onChange={(event) => updateSupportForm("customerPhone", event.target.value)}
                    aria-invalid={Boolean(fieldErrors.customerPhone)}
                    className={`mt-1 h-10 w-full rounded-lg border bg-white px-3.5 text-sm tabular-nums text-slate-900 outline-none dark:bg-[#11141c] dark:text-[#eef0f5] ${
                      fieldErrors.customerPhone
                        ? "border-rose-500/70 focus:border-rose-500"
                        : "border-black/[0.10] focus:border-emerald-600 dark:border-white/[0.10] dark:focus:border-emerald-500"
                    }`}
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
                <label className="block text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                  Custom amount (INR ₹)
                  <input
                    type="text"
                    inputMode="numeric"
                    value={supportForm.amountInr}
                    onChange={(event) =>
                      updateSupportForm("amountInr", event.target.value.replace(/\D/g, ""))
                    }
                    aria-invalid={Boolean(fieldErrors.amountInr)}
                    className={`mt-1 h-10 w-full rounded-lg border bg-white px-3.5 text-sm font-medium tabular-nums text-slate-900 outline-none dark:bg-[#11141c] dark:text-[#eef0f5] ${
                      fieldErrors.amountInr
                        ? "border-rose-500/70 focus:border-rose-500"
                        : "border-black/[0.10] focus:border-emerald-600 dark:border-white/[0.10] dark:focus:border-emerald-500"
                    }`}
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

            <label className="block text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
              Optional note
              <textarea
                value={supportForm.notes}
                onChange={(event) => updateSupportForm("notes", event.target.value)}
                maxLength={500}
                rows={2}
                className="mt-1 w-full rounded-lg border border-black/[0.10] bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
              />
            </label>

            {checkoutError ? (
              <p className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                <AlertCircle size={14} strokeWidth={1.5} className="shrink-0" />
                <span>{checkoutError}</span>
              </p>
            ) : null}

            {paymentInfo ? (
              <p className="flex items-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-300">
                <RefreshCw size={14} strokeWidth={1.5} className="shrink-0" />
                <span>{paymentInfo}</span>
              </p>
            ) : null}

            {isLoggedIn ? (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleSupportPayment}
                  className="btn-craft inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                >
                  <CreditCard size={15} strokeWidth={1.5} />
                  <span>
                    {processing
                      ? "Opening Cashfree Gateway..."
                      : `Contribute ₹${supportForm.amountInr || 99}`}
                  </span>
                </button>

                <Link
                  to="/refund-policy"
                  className="font-mono text-xs text-slate-500 underline decoration-black/20 underline-offset-4 hover:text-slate-950 dark:text-[#8b93a7] dark:decoration-white/20 dark:hover:text-[#eef0f5]"
                >
                  Receipt &amp; Refund Policy
                </Link>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-black/[0.08] bg-white p-4 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#11141c]">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                    Sign in required for INR contribution
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-[#a3a9b8]">
                    Sign in with Google for Cashfree ₹{supportForm.amountInr || 99} checkout &amp; receipt.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                >
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* International (PayPal USD) Section */}
        <section aria-labelledby="paypal-support-heading" className="pb-12">
          <div className="flex items-center justify-between gap-2 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="paypal-support-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              International USD
            </h2>
            <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
              PayPal.Me · No sign-in required
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
            Global cards and PayPal wallet in USD. Opens directly with your chosen amount pre-filled.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {USD_PAYPAL_PRESETS.map((preset) => {
                  const selected = Number(paypalAmountUsd) === preset.amount;
                  return (
                    <button
                      key={preset.amount}
                      type="button"
                      onClick={() => setPaypalAmountUsd(String(preset.amount))}
                      className={`rounded-lg border px-2.5 py-2 text-left transition-colors duration-150 ${
                        selected
                          ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                          : "border-black/[0.08] bg-white text-slate-700 hover:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#c2c7d4] dark:hover:border-white/[0.18]"
                      }`}
                    >
                      <p className="font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-[#eef0f5]">
                        ${preset.amount}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-[#7a8296]">
                        {preset.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500 dark:text-[#7a8296]">
                  $
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={paypalAmountUsd}
                  onChange={(e) => handlePaypalUsdChange(e.target.value)}
                  aria-label="Custom PayPal USD amount"
                  className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-8 pr-12 font-mono text-sm font-medium tabular-nums text-slate-900 outline-none focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400 dark:text-[#666d80]">
                  USD
                </span>
              </div>
            </div>

            <PayPalCheckoutLink
              variant="button"
              amountUsd={resolvedPaypalUsd}
              label={`Send $${resolvedPaypalUsd} USD via PayPal`}
              className="sm:min-w-[230px]"
            />
          </div>
        </section>

        {/* Open-Source Projects Supported (Hairline list rows, no card grid) */}
        <section aria-labelledby="open-source-supported-heading" className="pb-12">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="open-source-supported-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Open-source projects supported
            </h2>
            <Link
              to="/projects"
              onMouseEnter={() => prefetchRoute("/projects")}
              className="group inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
            >
              <span>All projects</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>

          <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {featuredOpenSource.map((project) => (
              <div
                key={project.slug}
                className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="font-serif text-lg font-normal text-slate-900 transition-colors hover:text-emerald-700 sm:text-xl dark:text-[#eef0f5] dark:hover:text-emerald-400"
                  >
                    {project.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-600 dark:text-[#a3a9b8]">
                    {project.tagline || project.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-xs sm:text-[13px]">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="font-medium text-slate-900 underline decoration-black/25 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/30 dark:hover:text-emerald-400"
                  >
                    Details
                  </Link>
                  {project.liveDemoUrl ? (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-600 underline decoration-black/20 underline-offset-4 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5]"
                    >
                      Live
                    </a>
                  ) : null}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-600 underline decoration-black/20 underline-offset-4 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5]"
                    >
                      GitHub
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs (Dashed hairline rows, no outer boxes) */}
        <section aria-labelledby="support-faq-heading">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="support-faq-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {SUPPORT_FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 transition-colors hover:text-emerald-700 dark:text-[#eef0f5] dark:hover:text-emerald-400"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp
                        size={15}
                        strokeWidth={1.5}
                        className="shrink-0 text-emerald-700 dark:text-emerald-400"
                      />
                    ) : (
                      <ChevronDown
                        size={15}
                        strokeWidth={1.5}
                        className="shrink-0 text-slate-400 dark:text-[#7a8296]"
                      />
                    )}
                  </button>

                  {isOpen ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                      {faq.a}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Quiet Closing Row */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-black/[0.08] pt-8 sm:flex-row sm:items-center dark:border-white/[0.08]">
          <p className="text-sm text-slate-600 dark:text-[#a3a9b8]">
            Looking for custom development packages or refund terms?
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/services"
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <span>Service plans</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
            <Link
              to="/refund-policy"
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Refund policy</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default SupportPage;
