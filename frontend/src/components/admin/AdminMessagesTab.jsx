import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Mail, Search, Send, Trash2, X } from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";

const MotionSpan = motion.span;

const AdminMessagesTab = ({
  contactsLoading,
  contactsError,
  contacts,
  contactStatus,
  setContactStatus,
  loadContacts,
  handleMarkRead,
  handleDeleteContact,
  formatDate,
  submitting,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return contacts;
    return contacts.filter((msg) =>
      [msg.name, msg.email, msg.phone, msg.service, msg.message]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [contacts, search]);

  const handleCopyEmail = useCallback((id, email) => {
    if (!email || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return;
    }
    navigator.clipboard
      .writeText(email)
      .then(() => {
        setCopiedId(id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedId(""), 1600);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-[42px] dark:text-[#eef0f5]">
            Enquiries &amp; Messages
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Inbound contact form submissions and service enquiries ({filteredContacts.length} of{" "}
            {contacts.length}).
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white p-1 dark:border-white/[0.08] dark:bg-[#11141c]">
          {[
            { id: "all", label: "All" },
            { id: "new", label: "Unread" },
            { id: "read", label: "Read" },
          ].map((tab) => {
            const isSelected = contactStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setContactStatus(tab.id)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "text-white dark:text-[#090a0f]"
                    : "text-slate-500 hover:text-slate-900 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
                }`}
              >
                {isSelected ? (
                  <MotionSpan
                    layoutId={prefersReducedMotion ? undefined : "admin-messages-status-pill"}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-lg bg-slate-900 dark:bg-[#eef0f5]"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative rounded-xl border border-black/[0.08] bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#11141c]">
        <Search
          size={15}
          strokeWidth={1.5}
          className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
        />
        <input
          type="text"
          aria-label="Search enquiries"
          placeholder="Search sender, email, service, or message text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-black/[0.08] bg-[#f8fafc] py-2.5 pl-9 pr-8 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
        />
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear enquiry search"
            className="absolute right-6 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
          >
            <X size={13} strokeWidth={1.6} />
          </button>
        ) : null}
      </div>

      {contactsLoading ? (
        <LoadingState message="Loading contact messages..." cards={4} />
      ) : contactsError ? (
        <ErrorState
          message={contactsError}
          onRetry={() => loadContacts({ status: contactStatus, useLoader: true })}
        />
      ) : filteredContacts.length === 0 ? (
        <EmptyState
          title="No contact messages"
          message="Messages matching this filter or search query will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filteredContacts.map((msg) => {
            const isRead = msg.status === "read";
            const isCopied = copiedId === msg._id;
            return (
              <article
                key={msg._id}
                className={`rounded-xl border p-5 transition-colors ${
                  isRead
                    ? "border-black/[0.08] bg-white opacity-90 dark:border-white/[0.08] dark:bg-[#11141c]"
                    : "border-amber-500/35 bg-white dark:border-amber-500/35 dark:bg-[#11141c]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/[0.06] pb-3.5 dark:border-white/[0.08]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-lg font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                        {msg.name || "Anonymous"}
                      </h3>
                      {!isRead && (
                        <span className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300">
                          Unread
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                        {msg.email}
                      </span>
                      {msg.email ? (
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(msg._id, msg.email)}
                          aria-label="Copy sender email"
                          title={isCopied ? "Copied" : "Copy email"}
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-black/[0.05] hover:text-slate-700 dark:text-[#6e778c] dark:hover:bg-white/[0.06] dark:hover:text-[#eef0f5]"
                        >
                          {isCopied ? (
                            <Check size={12} strokeWidth={1.7} className="text-emerald-500" />
                          ) : (
                            <Copy size={12} strokeWidth={1.5} />
                          )}
                        </button>
                      ) : null}
                    </div>
                    {msg.phone && (
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-500 dark:text-[#7a8296]">
                        {msg.phone}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1 text-right font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                    <span>{formatDate(msg.createdAt)}</span>
                    {msg.service && (
                      <span className="rounded-md border border-black/[0.08] bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#d1d5df]">
                        {msg.service}
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap rounded-lg border border-black/[0.06] bg-[#f8fafc] p-3.5 text-sm leading-relaxed text-slate-700 dark:border-white/[0.06] dark:bg-[#0c0e14] dark:text-[#d1d5df]">
                  {msg.message}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                  <a
                    href={`mailto:${msg.email}?subject=Re: Portfolio Enquiry - Nikhil Agrahari&body=Hi ${encodeURIComponent(
                      msg.name || "",
                    )},%0D%0A%0D%0AThank you for reaching out via my portfolio.`}
                    className="btn-craft inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                  >
                    <Send size={13} strokeWidth={1.5} /> Reply via Email
                  </a>

                  <div className="flex items-center gap-2">
                    {!isRead && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleMarkRead(msg._id)}
                        className="btn-craft inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.1] dark:bg-[#1a1e28] dark:text-[#d1d5df] dark:hover:border-white/[0.22]"
                      >
                        <Mail size={13} strokeWidth={1.5} /> Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDeleteContact(msg._id, msg.name || msg.email)}
                      className="btn-craft inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                    >
                      <Trash2 size={13} strokeWidth={1.5} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

const MemoizedAdminMessagesTab = memo(AdminMessagesTab);
MemoizedAdminMessagesTab.displayName = "AdminMessagesTab";

export default MemoizedAdminMessagesTab;
