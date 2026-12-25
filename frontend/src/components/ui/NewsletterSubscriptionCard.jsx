import { useState } from "react";
import { Mail, Check, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { subscribeNewsletter } from "@/services/newsletter.service";

export default function NewsletterSubscriptionCard({ className = "" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
    if (!emailRegex.test(cleanEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    try {
      setStatus("loading");
      setMessage("");

      const response = await subscribeNewsletter(cleanEmail, "engineering-docs-bottom");

      setStatus("success");
      setMessage(
        response?.message ||
          "Subscribed. Check your inbox for the welcome digest and featured notes.",
      );
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to subscribe right now. Please try again later.",
      );
    }
  };

  return (
    <div className={`border-t border-black/[0.08] pt-8 dark:border-white/[0.08] ${className}`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="font-serif text-xl font-normal tracking-[-0.01em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
          Subscribe to engineering notes
        </h3>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
          <ShieldCheck size={13} strokeWidth={1.5} className="text-emerald-700 dark:text-emerald-400" />
          Zero spam · unsubscribe anytime
        </span>
      </div>

      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
        Get system design blueprints, backend notes, and newly published articles directly by email.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 max-w-lg">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Mail
              size={15}
              strokeWidth={1.5}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
            />
            <input
              type="email"
              id="newsletter-email"
              name="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              disabled={status === "loading" || status === "success"}
              className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-9 pr-3.5 text-sm text-slate-900 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={status === "loading" || status === "success"}
            className="btn-craft inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800 disabled:cursor-default disabled:opacity-75 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
          >
            {status === "loading" ? (
              <>
                <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
                <span>Subscribing</span>
              </>
            ) : status === "success" ? (
              <>
                <Check size={14} strokeWidth={1.6} />
                <span>Subscribed</span>
              </>
            ) : (
              <>
                <span>Subscribe</span>
                <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
              </>
            )}
          </button>
        </div>

        {status === "success" ? (
          <p className="mt-3 flex items-center gap-2 font-mono text-xs text-emerald-700 dark:text-emerald-400">
            <Check size={13} strokeWidth={1.6} className="shrink-0" />
            <span>{message}</span>
          </p>
        ) : null}

        {status === "error" ? (
          <p className="mt-3 font-mono text-xs text-rose-700 dark:text-rose-400">
            {message}
          </p>
        ) : null}
      </form>
    </div>
  );
}
