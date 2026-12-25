import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import clsx from "clsx";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Heart,
  Layers,
  Lock,
  Monitor,
  Server,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";
import CashfreeCheckoutBadge, {
  PayPalCheckoutLink,
} from "@/components/ui/CashfreeCheckoutBadge";
import SeoHead from "@/components/seo/SeoHead";
import PaymentTrustPanel from "@/components/ui/PaymentTrustPanel";
import { useSiteContent } from "@/context/SiteContentContext";
import {
  createPaymentOrder,
  prewarmBackendForCheckout,
  persistLatestReceipt,
} from "@/services/payment.service";
import { getErrorMessage } from "@/services/api";
import { loadCashfreeCheckout } from "@/utils/loadCashfree";
import { createBreadcrumbSchema } from "@/utils/seo";
import { useUserAuth } from "@/context/UserAuthContext";
import { getGoogleAuthUrl } from "@/services/userAuth.service";
import { SERVICE_OFFERINGS } from "@/data/servicesData";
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

const CATEGORY_ICONS = {
  Frontend: Monitor,
  Backend: Server,
  "Full Stack": Layers,
  Security: ShieldAlert,
};

const SERVICE_DETAILS = {
  "frontend-development": {
    idealFor:
      "Founders, startups, and creators needing responsive React or Next.js web applications.",
    deliverables: [
      "Mobile & tablet responsive interface built with React/Next & Tailwind",
      "Fast page loads with accessible controls & dark mode support",
      "Clean, component-driven codebase with complete Git repository delivery",
    ],
    stack: ["React.js", "Next.js", "Tailwind CSS", "Framer Motion", "Vite"],
  },
  "backend-development": {
    idealFor:
      "Applications needing secure RESTful APIs, JWT user authentication, and database controllers.",
    deliverables: [
      "Secure REST API endpoints with input validation & rate limiting",
      "Database schema modeling (MongoDB / PostgreSQL) with error handling",
      "Complete Postman API collection & integration documentation",
    ],
    stack: ["Node.js", "Express.js", "MongoDB", "JWT Auth", "Postman"],
  },
  "full-stack-development": {
    idealFor:
      "Clients requiring turnkey full-stack web applications from idea to live production deployment.",
    deliverables: [
      "Full-stack MERN / Next.js web application with dashboard UI",
      "Payment gateway setup (Razorpay/Cashfree) & role-based authentication",
      "Production deployment on Vercel/Render with SSL & environment config",
    ],
    stack: [
      "React / Next.js",
      "Node.js & Express",
      "MongoDB Atlas",
      "Payment Gateways",
      "Vercel / Render",
    ],
  },
  "security-software-project": {
    idealFor:
      "Founders, enterprises, and teams needing tailored security software, OWASP audits, or custom scopes.",
    deliverables: [
      "OWASP security architecture review & API defense assessment",
      "Tailored software build or security modules with auth & rate hardening",
      "Direct 1-on-1 scope discussion, roadmap & complete Git handover",
    ],
    stack: [
      "Node.js / Express",
      "React / Next.js",
      "Python / Fastify",
      "OWASP Standards",
      "Burp Suite",
    ],
  },
};

const FAQS = [
  {
    q: "How does the payment and booking process work?",
    a: "Select a package, click Book Now, enter your contact details, and pay via Cashfree's 256-bit encrypted gateway (UPI, Cards, NetBanking). You receive an instant digital receipt and booking confirmation.",
  },
  {
    q: "What happens after I complete payment?",
    a: "You are redirected to the receipt portal where you can download your PDF invoice. Nikhil reaches out to your registered email or phone within 2–4 hours to begin onboarding.",
  },
  {
    q: "Can I request a custom scope beyond listed packages?",
    a: "Yes. If your project requires custom APIs or a tailored architecture, click Discuss custom project to share your brief directly.",
  },
  {
    q: "Is payment safe and eligible for refunds?",
    a: "All payments run securely through Cashfree. Every booking includes transparent terms and a 7-day refund window if work has not started under agreed scope.",
  },
];

const ServicesPage = () => {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useUserAuth();
  const { services: servicesContent } = useSiteContent();
  const activeOfferings =
    Array.isArray(servicesContent?.offerings) && servicesContent.offerings.length > 0
      ? servicesContent.offerings
      : SERVICE_OFFERINGS;
  const [activeServiceSlug, setActiveServiceSlug] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [buyerForm, setBuyerForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });
  const [processingSlug, setProcessingSlug] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [paymentInfo, setPaymentInfo] = useState("");
  const [detailsOpenSlug, setDetailsOpenSlug] = useState("");

  const toggleDetails = (slug) => {
    setDetailsOpenSlug((prev) => (prev === slug ? "" : slug));
  };

  useEffect(() => {
    if (user) {
      setBuyerForm((prev) => ({
        ...prev,
        customerName: user.name || prev.customerName,
        customerEmail: user.email || prev.customerEmail,
      }));
    }
  }, [user]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      prewarmBackendForCheckout().catch(() => undefined);
    }, 350);
    return () => window.clearTimeout(timerId);
  }, []);

  const updateBuyerForm = (field, value) => {
    setBuyerForm((previous) => ({ ...previous, [field]: value }));
  };

  const generateIdempotencyKey = (prefix = "svc") => {
    if (typeof window !== "undefined" && window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  };

  const validateBuyerForm = () => {
    if (buyerForm.customerName.trim().length < 2) {
      return "Please enter a valid name before checkout.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerForm.customerEmail.trim())) {
      return "Please enter a valid email for payment confirmation.";
    }
    const normalizedPhone = buyerForm.customerPhone.replace(/\D/g, "");
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return "Enter a valid 10-digit phone number for Cashfree checkout.";
    }
    return "";
  };

  const handlePayAndBook = async (service) => {
    setPaymentError("");
    setPaymentInfo("");

    if (!isLoggedIn) {
      const returnUrl = window.location.pathname + window.location.search;
      if (typeof window !== "undefined") {
        sessionStorage.setItem("auth_return_url", returnUrl);
      }
      window.location.href = getGoogleAuthUrl(returnUrl);
      return;
    }

    const validationError = validateBuyerForm();
    if (validationError) {
      setPaymentError(validationError);
      return;
    }

    setProcessingSlug(service.slug);

    try {
      const orderPayload = {
        serviceSlug: service.slug,
        customerName: buyerForm.customerName.trim(),
        customerEmail: buyerForm.customerEmail.trim(),
        customerPhone: buyerForm.customerPhone.replace(/\D/g, ""),
        idempotencyKey: generateIdempotencyKey(),
        notes: `Services page checkout for ${service.name}`,
      };

      setPaymentInfo("Preparing secure checkout session...");

      const [orderResponse, scriptLoaded] = await Promise.all([
        createPaymentOrder(orderPayload),
        loadCashfreeCheckout(),
      ]);

      const alreadyPaidReceipt = orderResponse?.data?.receipt;
      if (orderResponse?.data?.alreadyPaid && alreadyPaidReceipt) {
        persistLatestReceipt({ receipt: alreadyPaidReceipt, serviceSlug: service.slug });
        navigate("/payment/success");
        return;
      }

      if (!scriptLoaded || typeof window.Cashfree !== "function") {
        throw new Error("Unable to load Cashfree checkout. Please try again.");
      }

      const checkout = orderResponse?.data?.checkout;
      if (!checkout?.orderId || !checkout?.paymentSessionId) {
        throw new Error("Checkout initialization failed. Please retry.");
      }

      const cashfree = window.Cashfree({
        mode: checkout.environment === "production" ? "production" : "sandbox",
      });
      setPaymentInfo("Redirecting to secure Cashfree payment portal...");

      const result = await cashfree.checkout({
        paymentSessionId: checkout.paymentSessionId,
        redirectTarget: "_self",
      });

      if (result?.error) {
        throw new Error(
          result.error?.message || "Cashfree checkout could not be opened. Please retry.",
        );
      }

      if (!result?.redirect) {
        navigate(`/payment/success?order_id=${encodeURIComponent(checkout.orderId)}`);
      }
    } catch (error) {
      setPaymentError(getErrorMessage(error, "Could not initialize payment gateway."));
      setProcessingSlug("");
    }
  };

  const categories = ["All", "Frontend", "Backend", "Full Stack", "Security"];

  const filteredOfferings = activeOfferings.filter((service) =>
    selectedCategory === "All" ? true : service.category === selectedCategory,
  );

  return (
    <>
      <SeoHead
        title="Services | Nikhil Agrahari"
        noTitleSuffix
        description="Freelance frontend, backend, and full-stack MERN web development services by Nikhil Agrahari with transparent pricing and turnaround."
        pathname="/services"
        keywords={[
          "Nikhil Agrahari services",
          "freelance frontend developer",
          "freelance backend developer",
          "full stack developer",
          "MERN stack development",
          "REST API development",
          "software engineering services",
        ]}
        jsonLd={createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Page Header */}
        <header className="pb-8">
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            Services
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Frontend interfaces, REST backend APIs, full-stack MERN builds, and OWASP security reviews with transparent turnaround and direct checkout.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2 sm:gap-2.5">
            <Link
              to="/contact"
              onMouseEnter={() => prefetchRoute("/contact")}
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <span>Discuss custom project</span>
              <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
            </Link>

            <Link
              to="/support"
              onMouseEnter={() => prefetchRoute("/support")}
              className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-pink-500/35 hover:text-pink-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-pink-400/35 dark:hover:text-[#eef0f5]"
            >
              <Heart
                size={13}
                strokeWidth={1.5}
                className="btn-icon-pop text-pink-600 dark:text-[#db61a2]"
              />
              <span>Support</span>
            </Link>

            <Link
              to="/refund-policy"
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <ShieldCheck size={13} strokeWidth={1.5} />
              <span>Refund policy</span>
            </Link>
          </div>
        </header>

        {/* Status Alerts */}
        {paymentError ? (
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
            <Zap size={15} className="mt-0.5 shrink-0" />
            <span>{paymentError}</span>
          </div>
        ) : null}
        {paymentInfo ? (
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-emerald-600/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:text-emerald-300">
            <CheckCircle2 size={15} strokeWidth={1.5} className="mt-0.5 shrink-0" />
            <span>{paymentInfo}</span>
          </div>
        ) : null}

        {/* Catalog Section Header + Filters */}
        <section aria-labelledby="services-catalog-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="services-catalog-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Service packages
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#7a8296]">
              {filteredOfferings.length} {filteredOfferings.length === 1 ? "package" : "packages"} · 3–7 day turnaround
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1.5 sm:gap-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count =
                cat === "All"
                  ? activeOfferings.length
                  : activeOfferings.filter((s) => s.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={clsx(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150",
                    isSelected
                      ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                      : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]",
                  )}
                >
                  <span>{cat}</span>
                  <span
                    className={clsx(
                      "font-mono text-[11px] tabular-nums",
                      isSelected
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-slate-400 dark:text-[#666d80]",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dashed Hairline-Divided Package Rows */}
          <div className="mt-3 divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {filteredOfferings.map((service, idx) => {
              const CategoryIcon = CATEGORY_ICONS[service.category] || Layers;
              const isActive = activeServiceSlug === service.slug;
              const isDetailsOpen = detailsOpenSlug === service.slug;
              const isProcessing = processingSlug === service.slug;
              const details =
                SERVICE_DETAILS[service.slug] || SERVICE_DETAILS["frontend-development"];

              return (
                <article key={service.slug} className="py-7">
                  <div className="flex items-start gap-3 sm:gap-5">
                    <span className="hidden pt-1 font-mono text-xs font-medium tabular-nums text-slate-400 sm:inline dark:text-[#5e667b]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1">
                      {/* Header Row: Category + Badge on left, Price + Turnaround on right */}
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                            <CategoryIcon size={13} strokeWidth={1.6} />
                            <span>{service.category}</span>
                          </span>
                          {service.badge ? (
                            <span className="text-slate-400 dark:text-[#6e778c]">
                              · {service.badge}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                            <Clock size={11} strokeWidth={1.5} className="mr-1 inline" />
                            {service.turnaround}
                          </span>
                          <span className="font-display text-lg font-semibold tabular-nums text-slate-900 dark:text-[#eef0f5]">
                            {service.price}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-1.5 font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
                        {service.name}
                      </h3>

                      <p className="mt-2 text-sm leading-[1.7] text-slate-600 dark:text-[#a3a9b8]">
                        {service.summary}
                      </p>

                      {service.bullets?.length > 0 ? (
                        <ul className="mt-3.5 space-y-1.5">
                          {service.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#d1d5df]"
                            >
                              <CheckCircle2
                                size={14}
                                strokeWidth={1.5}
                                className="mt-1 shrink-0 text-emerald-700 dark:text-emerald-400"
                              />
                              <span className="leading-snug">{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {service.expectedOutcome ? (
                        <p className="mt-3 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Outcome:{" "}
                          </span>
                          {service.expectedOutcome}
                        </p>
                      ) : null}

                      {/* Expandable Details Drawer */}
                      {isDetailsOpen ? (
                        <div className="mt-4 space-y-3 border-l-2 border-emerald-600/35 pl-4 text-xs dark:border-emerald-500/35">
                          <div>
                            <p className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                              Best for
                            </p>
                            <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-[#d1d5df]">
                              {details.idealFor}
                            </p>
                          </div>

                          <div>
                            <p className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                              Deliverables
                            </p>
                            <ul className="mt-1 space-y-1">
                              {details.deliverables.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-2 text-slate-700 dark:text-[#d1d5df]"
                                >
                                  <span className="text-emerald-700 dark:text-emerald-400">
                                    →
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            {details.stack.map((tech) => (
                              <span key={tech}>{tech}</span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {/* Inline Actions Row */}
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={Boolean(
                            processingSlug && processingSlug !== service.slug,
                          )}
                          onClick={() => {
                            setPaymentError("");
                            setPaymentInfo("");
                            if (isActive) {
                              handlePayAndBook(service);
                            } else {
                              setActiveServiceSlug(service.slug);
                            }
                          }}
                          className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                        >
                          <CreditCard size={13} strokeWidth={1.6} />
                          <span>
                            {isActive
                              ? isProcessing
                                ? "Opening checkout..."
                                : `Pay · INR ${service.amountInr}`
                              : "Book now"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleDetails(service.slug)}
                          className="font-mono text-xs text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors hover:text-slate-950 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5]"
                        >
                          {isDetailsOpen ? "Hide details" : "Inspect deliverables"}
                        </button>

                        <Link
                          to="/contact"
                          className="font-mono text-xs text-emerald-700 transition-colors hover:underline dark:text-emerald-400"
                        >
                          Custom scope
                        </Link>
                      </div>

                      {/* Inline Checkout Drawer */}
                      {isActive ? (
                        <div className="mt-5 rounded-xl border border-black/[0.10] bg-white p-5 dark:border-white/[0.10] dark:bg-[#11141c]">
                          <div className="mb-4 flex items-center justify-between border-b border-black/[0.06] pb-3 dark:border-white/[0.06]">
                            <div>
                              <p className="flex items-center gap-1.5 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                <Lock size={12} strokeWidth={1.6} />
                                <span>Secure Cashfree checkout · {service.name}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveServiceSlug("")}
                              aria-label="Close checkout drawer"
                              className="rounded-md p-1 text-slate-500 transition-colors hover:text-slate-950 dark:text-[#7a8296] dark:hover:text-white"
                            >
                              <ChevronUp size={15} strokeWidth={1.6} />
                            </button>
                          </div>

                          {!isLoggedIn ? (
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                                  Sign in required
                                </p>
                                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#a3a9b8]">
                                  Sign in with Google to lock in booking and generate your receipt.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (typeof window !== "undefined") {
                                    sessionStorage.setItem(
                                      "auth_return_url",
                                      window.location.pathname + window.location.search,
                                    );
                                  }
                                  window.location.href = getGoogleAuthUrl();
                                }}
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-black/[0.10] bg-slate-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:border-white/[0.10] dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                              >
                                <GoogleIcon />
                                <span>Continue with Google</span>
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="grid gap-3 sm:grid-cols-2">
                                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                                  Full name
                                  <input
                                    type="text"
                                    value={buyerForm.customerName}
                                    onChange={(e) =>
                                      updateBuyerForm("customerName", e.target.value)
                                    }
                                    className="mt-1 h-9 w-full rounded-lg border border-black/[0.10] bg-[#f8fafc] px-3 text-xs text-slate-900 outline-none focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#090a0f] dark:text-[#eef0f5]"
                                  />
                                </label>

                                <label className="text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                                  Email
                                  <input
                                    type="email"
                                    readOnly
                                    value={buyerForm.customerEmail}
                                    className="mt-1 h-9 w-full cursor-not-allowed rounded-lg border border-black/[0.08] bg-slate-100 px-3 text-xs text-slate-500 outline-none dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#7a8296]"
                                  />
                                </label>

                                <label className="text-xs font-medium text-slate-700 sm:col-span-2 dark:text-[#d1d5df]">
                                  Phone number (10 digits for Cashfree OTP)
                                  <input
                                    type="text"
                                    value={buyerForm.customerPhone}
                                    onChange={(e) =>
                                      updateBuyerForm("customerPhone", e.target.value)
                                    }
                                    className="mt-1 h-9 w-full rounded-lg border border-black/[0.10] bg-[#f8fafc] px-3 text-xs text-slate-900 outline-none focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#090a0f] dark:text-[#eef0f5]"
                                  />
                                </label>
                              </div>

                              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-black/[0.06] pt-3 text-xs text-slate-500 dark:border-white/[0.06] dark:text-[#8b93a7]">
                                <div className="flex flex-wrap items-center gap-3">
                                  <CashfreeCheckoutBadge />
                                  <PayPalCheckoutLink />
                                </div>
                                <Link
                                  to="/refund-policy"
                                  className="underline underline-offset-2 hover:text-slate-900 dark:hover:text-[#eef0f5]"
                                >
                                  Refund Policy
                                </Link>
                              </div>

                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() => handlePayAndBook(service)}
                                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 text-xs font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                              >
                                <CreditCard size={14} strokeWidth={1.6} />
                                {isProcessing
                                  ? "Opening Cashfree Gateway..."
                                  : `Complete Payment · INR ${service.amountInr}`}
                              </button>
                            </>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Assurance Panel (Hairline ledger style) */}
        <PaymentTrustPanel includeHighlights className="mt-8" />

        {/* FAQ Accordion (Dashed hairline rows, no outer cards) */}
        <section aria-labelledby="services-faq-heading" className="mt-12">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="services-faq-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {FAQS.map((faq, index) => {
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
        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-dashed border-black/[0.12] pt-8 sm:flex-row sm:items-center dark:border-white/[0.14]">
          <div>
            <h2 className="font-serif text-2xl font-normal text-slate-900 dark:text-[#eef0f5]">
              Have a custom requirement?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#a3a9b8]">
              Share your timeline or architecture scope and I will reply within 12–24 hours.
            </p>
          </div>

          <Link
            to="/contact"
            className="btn-craft inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
          >
            <span>Contact Nikhil</span>
            <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
          </Link>
        </div>
      </div>
    </>
  );
};

export default ServicesPage;
