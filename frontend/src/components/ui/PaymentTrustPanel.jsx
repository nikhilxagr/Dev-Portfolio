import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ReceiptText,
  Mail,
  BadgeCheck,
  Layers,
  TimerReset,
  Lock,
} from "lucide-react";
import clsx from "clsx";
import { LEGAL_LINKS, QUICK_CONTACT } from "@/constants/siteData";

const legalQuickLinks = LEGAL_LINKS.filter((item) =>
  ["Terms and Conditions", "Privacy Policy"].includes(item.label),
);

const serviceHighlights = [
  {
    title: "Execution-First Delivery",
    detail: "Transparent scope, milestone updates, and modular architecture.",
    icon: Layers,
  },
  {
    title: "Security-Aware Builds",
    detail: "Built to OWASP guidelines with input validation and defensive API controls.",
    icon: ShieldCheck,
  },
  {
    title: "Direct Communication",
    detail: "1-on-1 developer support with predictable turnaround and post-launch help.",
    icon: TimerReset,
  },
];

const checkoutAssurances = [
  {
    title: "Secure Cashfree Checkout",
    detail: "Cards, UPI, net banking, and wallets over 256-bit encrypted gateway.",
    icon: Lock,
  },
  {
    title: "Instant Payment Receipt",
    detail: "Auto-generated downloadable invoice with order and payment references.",
    icon: ReceiptText,
  },
  {
    title: "7-Day Refund Window",
    detail: "Clear refund terms available prior to project commencement.",
    icon: BadgeCheck,
  },
];

const defaultTrustPoints = [
  {
    title: "Secure Cashfree Checkout",
    detail: "Cards, UPI, net banking, and wallets are processed on Cashfree encrypted pages.",
    icon: Lock,
  },
  {
    title: "Instant Payment Receipt",
    detail: "Every successful payment generates a downloadable receipt with order references.",
    icon: ReceiptText,
  },
  {
    title: "Professional Support Channel",
    detail: `Billing support is available directly at ${QUICK_CONTACT.supportEmail}.`,
    icon: Mail,
  },
  {
    title: "7-Day Refund Request Window",
    detail: "Clear refund policy terms are visible before checkout and inside your receipt.",
    icon: BadgeCheck,
  },
];

const PaymentTrustPanel = ({ includeHighlights = false, className = "" }) => {
  const points = includeHighlights
    ? [...serviceHighlights, ...checkoutAssurances]
    : defaultTrustPoints;

  return (
    <aside className={clsx("w-full", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h3 className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]">
          {includeHighlights
            ? "Execution & checkout assurance"
            : "Secure checkout assurance"}
        </h3>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
          <span>256-bit SSL</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-white/15">·</span>
          <span>Cashfree Verified</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-white/15">·</span>
          <span>7-day refund window</span>
        </div>
      </div>

      <div className="grid divide-y divide-black/[0.06] sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 dark:divide-white/[0.06]">
        {points.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-3 py-4 sm:border-b sm:border-black/[0.06] dark:sm:border-white/[0.06]"
            >
              <Icon
                size={15}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400"
              />
              <div className="min-w-0">
                <h4 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                  {item.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500 dark:text-[#8b93a7]">
        <div className="flex items-center gap-1.5">
          <span>Billing support:</span>
          <a
            href={`mailto:${QUICK_CONTACT.billingEmail}`}
            className="font-mono text-slate-800 underline decoration-black/25 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#d1d5df] dark:decoration-white/25 dark:hover:text-emerald-400"
          >
            {QUICK_CONTACT.billingEmail}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
          <Link
            to={QUICK_CONTACT.refundPolicyPath}
            className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-slate-950 dark:decoration-white/20 dark:hover:text-white"
          >
            Refund Policy
          </Link>
          {legalQuickLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-slate-950 dark:decoration-white/20 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/contact"
            className="underline decoration-black/20 underline-offset-4 transition-colors hover:text-slate-950 dark:decoration-white/20 dark:hover:text-white"
          >
            Billing Contact
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default PaymentTrustPanel;
