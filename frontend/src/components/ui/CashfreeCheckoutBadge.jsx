import { QUICK_CONTACT } from "@/constants/siteData";

const PayPalMark = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d="M7.5 20.5H4.2a.7.7 0 0 1-.69-.82L6.1 3.7A.9.9 0 0 1 7 3h6.4c3.1 0 5.1 1.6 4.6 4.7-.5 3.3-2.9 5-6.2 5H9.6l-.9 5.5a.8.8 0 0 1-.79.68H7.5z"
      fill="#003087"
      className="dark:fill-[#38bdf8]"
    />
    <path
      d="M10.4 21h-2.6a.6.6 0 0 1-.59-.7l1.8-11.2a.8.8 0 0 1 .79-.68h5c2.6 0 4.3 1.3 3.9 4-.4 2.8-2.4 4.3-5.2 4.3h-1.8l-.7 3.7a.7.7 0 0 1-.6.58z"
      fill="#0070BA"
      className="dark:fill-[#60a5fa]"
    />
  </svg>
);

const CashfreeCheckoutBadge = ({ className = "" }) => (
  <span className={`inline-flex items-center gap-2 text-xs font-medium text-ink-700 dark:text-ink-200 ${className}`}>
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="6" fill="#00C48C" />
      <path
        d="M15.8 8.3A5 5 0 0 0 7.5 12a5 5 0 0 0 8.3 3.7"
        stroke="#0B1220"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12.2 10.2h5.1M12.2 13.8h3.7"
        stroke="#0B1220"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
    <span>Cashfree Checkout</span>
  </span>
);

const buildPayPalUrl = (baseUrl, amountUsd) => {
  const rawBase = String(baseUrl || "https://www.paypal.com/paypalme/nikhilxagr").trim();
  const normalizedBase = rawBase
    .replace(/^https?:\/\/(www\.)?paypal\.me\//i, "https://www.paypal.com/paypalme/")
    .replace(/\/+$/, "");

  const numericAmount = Number(amountUsd);
  if (Number.isFinite(numericAmount) && numericAmount > 0) {
    const formatted = Number.isInteger(numericAmount)
      ? String(numericAmount)
      : numericAmount.toFixed(2).replace(/\.?0+$/, "");
    return `${normalizedBase}/${formatted}USD`;
  }

  return normalizedBase;
};

export const PayPalCheckoutLink = ({
  variant = "compact",
  amountUsd,
  label,
  className = "",
}) => {
  const isButton = variant === "button";
  const href = buildPayPalUrl(QUICK_CONTACT.paypal, amountUsd);
  const displayLabel =
    label || (amountUsd ? `Pay $${amountUsd} USD via PayPal` : "PayPal");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`International payments via PayPal (${href})`}
      className={
        isButton
          ? `inline-flex items-center justify-center gap-2.5 rounded-xl border border-black/[0.1] bg-[#f8fafc] px-5 py-3.5 text-sm font-medium text-ink-900 transition-colors hover:border-[#0070BA]/50 hover:text-[#0070BA] dark:border-white/[0.12] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:hover:border-[#38bdf8]/50 dark:hover:text-[#38bdf8] ${className}`
          : `inline-flex items-center gap-2 rounded-lg border border-black/[0.1] bg-[#f8fafc] px-3.5 py-2 text-xs font-medium text-ink-800 transition-colors hover:border-[#0070BA]/50 hover:text-[#0070BA] dark:border-white/[0.12] dark:bg-[#0c0e14] dark:text-ink-100 dark:hover:border-[#38bdf8]/45 dark:hover:text-[#38bdf8] ${className}`
      }
    >
      <PayPalMark size={isButton ? 18 : 16} />
      <span>{displayLabel}</span>
    </a>
  );
};

export default CashfreeCheckoutBadge;
