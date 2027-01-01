import { memo } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CloudSun,
  Compass,
  CreditCard,
  FolderKanban,
  Mail,
  Power,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { resolveEffectiveSeason } from "@/constants/seasonConfig";
import { normalizeNewYearSettings } from "@/constants/celebrationConfig";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";

const AdminOverviewTab = ({
  overviewLoading,
  overviewError,
  overview,
  loadOverview,
  rangeDays,
  projectsCount,
  blogsCount,
  journeyCount,
  usersCount,
  paymentCount,
  onNavigateTab,
  seasonConfig,
  onToggleSeasonEnabled,
  newYearConfig,
  onToggleNewYearEnabled,
  submitting,
  formatCurrency,
  formatCount,
  formatPercent,
  formatDate,
  getPaymentBadgeClasses,
}) => {
  const seasonState = resolveEffectiveSeason(seasonConfig);
  const newYearState = normalizeNewYearSettings(newYearConfig);
  const totalPayments = overview?.payments?.total || 0;
  const paidPayments = overview?.payments?.paid || 0;
  const createdPayments = overview?.payments?.created || 0;
  const failedPayments = overview?.payments?.failed || 0;
  const refundedPayments = overview?.payments?.refunded || 0;
  const paymentSuccessRate = totalPayments
    ? (paidPayments / totalPayments) * 100
    : null;
  const unreadContacts = overview?.contacts?.unread || 0;
  const newContacts = overview?.contacts?.new || 0;
  const totalUsers = usersCount ?? overview?.users?.total ?? 0;
  const newUsers = overview?.users?.new || 0;
  const recentPayments = Array.isArray(overview?.recentPayments)
    ? overview.recentPayments
    : [];

  const serviceRevenueInr = overview?.payments?.serviceRevenueInr || 0;
  const serviceCount = overview?.payments?.serviceCount || 0;
  const supportRevenueInr = overview?.payments?.supportRevenueInr || 0;
  const supportCount = overview?.payments?.supportCount || 0;

  const statusBars = [
    { label: "Paid", count: paidPayments, barCls: "bg-emerald-500" },
    { label: "Created", count: createdPayments, barCls: "bg-slate-400 dark:bg-[#5c6478]" },
    { label: "Failed", count: failedPayments, barCls: "bg-rose-500" },
    { label: "Refunded", count: refundedPayments, barCls: "bg-amber-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-[42px] dark:text-[#eef0f5]">
          Overview
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
          Live metrics, revenue breakdown, recent checkout activity, and quick workspace navigation.
        </p>
      </div>

      {overviewLoading ? (
        <LoadingState message="Loading workspace metrics..." cards={4} />
      ) : overviewError ? (
        <ErrorState
          message={overviewError}
          onRetry={() => loadOverview({ range: rangeDays, useLoader: true })}
        />
      ) : (
        <>
          {/* Primary Metric Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#7a8296]">
                <span className="font-mono text-xs">Revenue</span>
                <CreditCard size={16} strokeWidth={1.5} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="mt-2 font-serif text-3xl font-normal tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatCurrency(overview?.payments?.revenueInr)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-[#7a8296]">
                Last {overview?.rangeDays || rangeDays} days
              </p>
            </div>

            <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#7a8296]">
                <span className="font-mono text-xs">Paid orders</span>
                <CreditCard size={16} strokeWidth={1.5} />
              </div>
              <p className="mt-2 font-serif text-3xl font-normal tabular-nums text-slate-900 dark:text-[#eef0f5]">
                {formatCount(paidPayments)}{" "}
                <span className="font-mono text-xs font-normal text-slate-400 dark:text-[#7a8296]">
                  / {formatCount(totalPayments)}
                </span>
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                {formatPercent(paymentSuccessRate)} completion rate
              </p>
            </div>

            <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#7a8296]">
                <span className="font-mono text-xs">Unread enquiries</span>
                <Mail size={16} strokeWidth={1.5} />
              </div>
              <p className="mt-2 font-serif text-3xl font-normal tabular-nums text-amber-600 dark:text-amber-400">
                {formatCount(unreadContacts)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-[#7a8296]">
                {formatCount(newContacts)} new in range
              </p>
            </div>

            <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#7a8296]">
                <span className="font-mono text-xs">Registered users</span>
                <Users size={16} strokeWidth={1.5} />
              </div>
              <p className="mt-2 font-serif text-3xl font-normal tabular-nums text-slate-900 dark:text-[#eef0f5]">
                {formatCount(totalUsers)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-[#7a8296]">
                {newUsers > 0 ? `+${formatCount(newUsers)} in range · ` : ""}
                {formatCount(projectsCount)} projects · {formatCount(blogsCount)} articles
              </p>
            </div>
          </div>

          {/* Revenue Split & Order Status Breakdown (Real API Data) */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                  Revenue Breakdown
                </h2>
                <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                  {rangeDays}d paid mix
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-black/[0.06] bg-[#f8fafc] p-3.5 dark:border-white/[0.06] dark:bg-[#0c0e14]">
                  <p className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                    Services
                  </p>
                  <p className="mt-1 font-serif text-2xl tabular-nums text-slate-900 dark:text-[#eef0f5]">
                    {formatCurrency(serviceRevenueInr)}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#7a8296]">
                    {formatCount(serviceCount)} order{serviceCount === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="rounded-lg border border-black/[0.06] bg-[#f8fafc] p-3.5 dark:border-white/[0.06] dark:bg-[#0c0e14]">
                  <p className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                    Support Contributions
                  </p>
                  <p className="mt-1 font-serif text-2xl tabular-nums text-slate-900 dark:text-[#eef0f5]">
                    {formatCurrency(supportRevenueInr)}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#7a8296]">
                    {formatCount(supportCount)} contribution{supportCount === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              {/* Status Stacked Ratio Bar */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                  <span>Order status mix</span>
                  <span className="tabular-nums">{formatCount(totalPayments)} total</span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.06]">
                  {totalPayments > 0
                    ? statusBars.map((item) => {
                        const pct = (item.count / totalPayments) * 100;
                        if (pct <= 0) return null;
                        return (
                          <div
                            key={item.label}
                            style={{ width: `${pct}%` }}
                            className={`${item.barCls} h-full transition-[width] duration-300`}
                            title={`${item.label}: ${item.count}`}
                          />
                        );
                      })
                    : null}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 dark:text-[#a3a9b8]">
                  {statusBars.map((item) => (
                    <span key={item.label} className="inline-flex items-center gap-1.5 tabular-nums">
                      <span className={`h-2 w-2 rounded-full ${item.barCls}`} />
                      {item.label}: {formatCount(item.count)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Checkout Activity */}
            <div className="flex flex-col justify-between rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                    Recent Transactions
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigateTab("payments")}
                    className="group inline-flex items-center gap-1 font-mono text-xs text-slate-600 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
                  >
                    <span>Full ledger</span>
                    <ArrowRight size={12} strokeWidth={1.5} className="btn-icon-right" />
                  </button>
                </div>

                {recentPayments.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500 dark:text-[#7a8296]">
                    No transactions recorded in the last {rangeDays} days.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {recentPayments.slice(0, 4).map((pmt) => (
                      <div
                        key={pmt.id || pmt.orderId}
                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900 dark:text-[#eef0f5]">
                            {pmt.customerName || pmt.customerEmail || "Supporter"}
                          </p>
                          <p className="truncate font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                            {pmt.serviceName} · {formatDate(pmt.createdAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-[#eef0f5]">
                            {formatCurrency(pmt.amountInr)}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] capitalize ${getPaymentBadgeClasses(
                              pmt.status,
                            )}`}
                          >
                            {pmt.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Seasonal Ambience Quick Bar (1-click Turn Off / Configure) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white px-5 py-4 dark:border-white/[0.08] dark:bg-[#11141c]">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-[#f8fafc] text-emerald-700 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-emerald-400">
                <CloudSun size={17} strokeWidth={1.5} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                    Seasonal Ambience
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      seasonState.settings.enabled && seasonState.activeSeason !== "off"
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                        : "bg-slate-200/70 text-slate-600 dark:bg-white/[0.08] dark:text-[#8b93a7]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        seasonState.settings.enabled && seasonState.activeSeason !== "off"
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                    />
                    {seasonState.settings.enabled && seasonState.activeSeason !== "off"
                      ? seasonState.seasonMeta.label
                      : "Off"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b93a7]">
                  {seasonState.settings.enabled && seasonState.activeSeason !== "off"
                    ? `${
                        seasonState.settings.zone === "full" ? "Full viewport" : "Upper sky"
                      } · ${
                        seasonState.settings.mode === "auto"
                          ? `Auto IST (${seasonState.monthMeta.short})`
                          : "Manual override"
                      }`
                    : "All snow, rain, and heat effects are currently stopped."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => onToggleSeasonEnabled(!seasonState.settings.enabled)}
                className={`btn-craft inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium disabled:opacity-55 ${
                  seasonState.settings.enabled
                    ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-700 hover:bg-rose-500/[0.14] dark:border-rose-500/35 dark:text-rose-300"
                    : "border-emerald-600/35 bg-emerald-500/[0.1] text-emerald-800 hover:bg-emerald-500/[0.16] dark:border-emerald-500/35 dark:text-emerald-300"
                }`}
              >
                <Power size={13} strokeWidth={1.6} />
                <span>{seasonState.settings.enabled ? "Turn Off" : "Turn On"}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab("seasons")}
                className="btn-craft inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.08] bg-[#f8fafc] px-3 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#d1d5df] dark:hover:border-white/[0.2]"
              >
                <span>Tune Timeline</span>
                <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
              </button>
            </div>
          </div>

          {/* New Year Greeting Popup Quick Bar (1-click Turn Off / Customize) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white px-5 py-4 dark:border-white/[0.08] dark:bg-[#11141c]">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-[#f8fafc] text-emerald-700 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-emerald-400">
                <Calendar size={17} strokeWidth={1.5} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                    New Year Greeting Popup
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      newYearState.enabled
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                        : "bg-slate-200/70 text-slate-600 dark:bg-white/[0.08] dark:text-[#8b93a7]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        newYearState.enabled ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {newYearState.enabled
                      ? `Active · ${(newYearState.durationMs / 1000).toFixed(1)}s`
                      : "Off"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b93a7]">
                  {newYearState.enabled
                    ? `Shows "${newYearState.headline}" (${newYearState.yearLabel}) briefly on site entry.`
                    : "Greeting popup is currently turned off for visitors."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => onToggleNewYearEnabled(!newYearState.enabled)}
                className={`btn-craft inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium disabled:opacity-55 ${
                  newYearState.enabled
                    ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-700 hover:bg-rose-500/[0.14] dark:border-rose-500/35 dark:text-rose-300"
                    : "border-emerald-600/35 bg-emerald-500/[0.1] text-emerald-800 hover:bg-emerald-500/[0.16] dark:border-emerald-500/35 dark:text-emerald-300"
                }`}
              >
                <Power size={13} strokeWidth={1.6} />
                <span>{newYearState.enabled ? "Turn Off" : "Turn On"}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab("site", { sub: "newYear" })}
                className="btn-craft inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.08] bg-[#f8fafc] px-3 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#d1d5df] dark:hover:border-white/[0.2]"
              >
                <span>Customize Popup</span>
                <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                Quick Shortcuts
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                Changes sync directly to the live site
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  id: "site",
                  label: "Customize Hero, About & Socials",
                  icon: SlidersHorizontal,
                },
                {
                  id: "projects",
                  label: `Edit Projects (${projectsCount})`,
                  icon: FolderKanban,
                },
                {
                  id: "blogs",
                  label: `Manage Articles (${blogsCount})`,
                  icon: BookOpen,
                },
                {
                  id: "journey",
                  label: `Edit Journey Milestones (${journeyCount})`,
                  icon: Compass,
                },
                {
                  id: "users",
                  label: `Manage User Details (${formatCount(totalUsers)})`,
                  icon: Users,
                },
                {
                  id: "messages",
                  label: `Review Enquiries (${unreadContacts} unread)`,
                  icon: Mail,
                },
                {
                  id: "payments",
                  label: `Payment Ledger (${paymentCount})`,
                  icon: CreditCard,
                },
                {
                  id: "system",
                  label: "System & Diagnostics",
                  icon: ShieldCheck,
                },
              ].map((shortcut) => {
                const Icon = shortcut.icon;
                return (
                  <button
                    key={shortcut.id}
                    type="button"
                    onClick={() => onNavigateTab(shortcut.id)}
                    className="group btn-craft flex items-center justify-between gap-2 rounded-lg border border-black/[0.08] bg-[#f8fafc] px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#d1d5df] dark:hover:border-white/[0.2] dark:hover:text-[#eef0f5]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        size={15}
                        strokeWidth={1.5}
                        className="shrink-0 text-emerald-700 dark:text-emerald-400"
                      />
                      <span className="truncate">{shortcut.label}</span>
                    </span>
                    <ArrowRight
                      size={13}
                      strokeWidth={1.5}
                      className="btn-icon-right shrink-0 text-slate-400 dark:text-[#666d80]"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const MemoizedAdminOverviewTab = memo(AdminOverviewTab);
MemoizedAdminOverviewTab.displayName = "AdminOverviewTab";

export default MemoizedAdminOverviewTab;
