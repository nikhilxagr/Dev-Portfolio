import { memo, useCallback, useMemo, useState } from "react";
import { Download, Search, X } from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";

const escapeCsvCell = (value) => {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

const AdminPaymentsTab = ({
  paymentsLoading,
  paymentsError,
  paymentHistory,
  paymentMeta,
  loadPayments,
  paymentStatusFilter,
  setPaymentStatusFilter,
  paymentServiceFilter,
  setPaymentServiceFilter,
  PAYMENT_STATUS_OPTIONS,
  PAYMENT_SERVICE_OPTIONS,
  formatCurrency,
  formatCount,
  formatDate,
  formatShortId,
  getPaymentBadgeClasses,
}) => {
  const [search, setSearch] = useState("");

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return paymentHistory;
    return paymentHistory.filter((pmt) =>
      [
        pmt.customerName,
        pmt.customerEmail,
        pmt.serviceName,
        pmt.serviceSlug,
        pmt.orderId,
        pmt.paymentId,
        pmt.receiptNumber,
        pmt.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [paymentHistory, search]);

  const handleExportCsv = useCallback(() => {
    if (!filteredPayments.length || typeof window === "undefined") return;
    const headers = [
      "Date",
      "Customer Name",
      "Customer Email",
      "Service",
      "Service Slug",
      "Amount INR",
      "Status",
      "Order ID",
      "Payment ID",
      "Receipt Number",
    ];
    const rows = filteredPayments.map((pmt) => [
      pmt.createdAt ? new Date(pmt.createdAt).toISOString() : "",
      pmt.customerName || "Anonymous",
      pmt.customerEmail || "",
      pmt.serviceName || "",
      pmt.serviceSlug || "",
      Number(pmt.amountInr) || 0,
      pmt.status || "",
      pmt.orderId || "",
      pmt.paymentId || "",
      pmt.receiptNumber || "",
    ]);

    const csvText = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ].join("\n");

    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `portfolio-payments-${paymentMeta.rangeDays || 90}d.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [filteredPayments, paymentMeta.rangeDays]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-[42px] dark:text-[#eef0f5]">
            Payments &amp; Orders
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Cashfree bookings and support contributions over the last {paymentMeta.rangeDays} days (
            {filteredPayments.length} of {paymentMeta.totalCount} records).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            aria-label="Filter payments by status"
            className="rounded-lg border border-black/[0.08] bg-white px-3 py-2 font-mono text-xs text-slate-800 outline-none focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
          >
            {PAYMENT_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={paymentServiceFilter}
            onChange={(e) => setPaymentServiceFilter(e.target.value)}
            aria-label="Filter payments by service"
            className="rounded-lg border border-black/[0.08] bg-white px-3 py-2 font-mono text-xs text-slate-800 outline-none focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
          >
            {PAYMENT_SERVICE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!filteredPayments.length}
            className="btn-craft inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-2 font-mono text-xs font-medium text-slate-800 hover:border-black/[0.2] disabled:opacity-45 dark:border-white/[0.1] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-white/[0.22]"
          >
            <Download size={13} strokeWidth={1.6} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Status Summary Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Paid", value: paymentMeta.statusCounts.paid, color: "text-emerald-700 dark:text-emerald-400" },
          { label: "Created", value: paymentMeta.statusCounts.created, color: "text-slate-900 dark:text-[#eef0f5]" },
          { label: "Failed", value: paymentMeta.statusCounts.failed, color: "text-rose-600 dark:text-rose-400" },
          { label: "Refunded", value: paymentMeta.statusCounts.refunded, color: "text-amber-600 dark:text-amber-400" },
        ].map((tile) => (
          <div
            key={tile.label}
            className="rounded-xl border border-black/[0.08] bg-white p-3.5 text-center dark:border-white/[0.08] dark:bg-[#11141c]"
          >
            <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">{tile.label}</p>
            <p className={`mt-1 font-serif text-3xl font-normal tabular-nums ${tile.color}`}>
              {formatCount(tile.value)}
            </p>
          </div>
        ))}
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
          aria-label="Search payment ledger"
          placeholder="Search customer, email, service, or Cashfree order ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-black/[0.08] bg-[#f8fafc] py-2.5 pl-9 pr-8 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
        />
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear payment search"
            className="absolute right-6 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
          >
            <X size={13} strokeWidth={1.6} />
          </button>
        ) : null}
      </div>

      {paymentsLoading ? (
        <LoadingState message="Loading payment records..." cards={4} />
      ) : paymentsError ? (
        <ErrorState message={paymentsError} onRetry={() => loadPayments({ useLoader: true })} />
      ) : filteredPayments.length === 0 ? (
        <EmptyState
          title="No payment records found"
          message="Transactions matching the current filter will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-black/[0.08] bg-[#f8fafc] font-mono text-slate-500 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#7a8296]">
              <tr>
                <th className="p-3.5 font-medium">Date</th>
                <th className="p-3.5 font-medium">Customer</th>
                <th className="p-3.5 font-medium">Service / Tier</th>
                <th className="p-3.5 text-right font-medium">Amount</th>
                <th className="p-3.5 font-medium">Status</th>
                <th className="p-3.5 font-medium">IDs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {filteredPayments.map((pmt) => (
                <tr
                  key={pmt.id || pmt.orderId}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                >
                  <td className="p-3.5 font-mono text-slate-500 tabular-nums dark:text-[#7a8296]">
                    {formatDate(pmt.createdAt)}
                  </td>
                  <td className="p-3.5">
                    <p className="font-medium text-slate-900 dark:text-[#eef0f5]">
                      {pmt.customerName || "Anonymous"}
                    </p>
                    <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      {pmt.customerEmail}
                    </p>
                  </td>
                  <td className="p-3.5">
                    <p className="font-medium text-slate-800 dark:text-[#d1d5df]">
                      {pmt.serviceName}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                      {pmt.serviceSlug}
                    </p>
                  </td>
                  <td className="p-3.5 text-right font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(pmt.amountInr)}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium capitalize ${getPaymentBadgeClasses(
                        pmt.status,
                      )}`}
                    >
                      {pmt.status}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                    <p>Order: {formatShortId(pmt.orderId)}</p>
                    <p>Pay: {formatShortId(pmt.paymentId)}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const MemoizedAdminPaymentsTab = memo(AdminPaymentsTab);
MemoizedAdminPaymentsTab.displayName = "AdminPaymentsTab";

export default MemoizedAdminPaymentsTab;
