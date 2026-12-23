import { memo } from "react";
import { toSlug } from "@/utils/slugify";

const INPUT_CLS =
  "w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-xs text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#11141c] dark:text-[#eef0f5] dark:placeholder:text-[#7a8296] dark:focus:border-emerald-500";

const SITE_ORIGIN = "https://nikhilxagr.vercel.app";

/**
 * Shared SEO & canonical URL slug controls for Admin blog and project forms.
 */
const AdminSeoFieldsPanel = ({
  routePrefix,
  title = "",
  slug = "",
  seoTitle = "",
  metaDescription = "",
  onFieldChange,
}) => {
  const autoSlug = toSlug(title);
  const resolvedSlug = toSlug(slug) || autoSlug || "auto-slug";
  const canonicalUrl = `${SITE_ORIGIN}${routePrefix}${resolvedSlug}`;
  const seoTitleLen = seoTitle.trim().length;
  const metaDescLen = metaDescription.trim().length;

  return (
    <div className="space-y-4 rounded-xl border border-black/[0.08] bg-[#f8fafc] p-4 dark:border-white/[0.08] dark:bg-[#0c0e14]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-2.5 dark:border-white/[0.08]">
        <h3 className="font-display text-xs font-semibold text-slate-800 dark:text-[#eef0f5]">
          Search &amp; URL settings
        </h3>
        <span className="truncate font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
          {canonicalUrl}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
            URL Slug (optional)
          </label>
          <input
            type="text"
            value={slug}
            onChange={onFieldChange("slug")}
            placeholder={autoSlug || "e.g. kafka-system-design"}
            className={`${INPUT_CLS} font-mono`}
          />
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#7a8296]">
            Leave blank to generate automatically from the title.
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
              SEO Title (optional)
            </label>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-[#7a8296]">
              {seoTitleLen}/60
            </span>
          </div>
          <input
            type="text"
            maxLength={160}
            value={seoTitle}
            onChange={onFieldChange("seoTitle")}
            placeholder="Custom title tag for Google Search results..."
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <label className="block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
            Meta Description (optional)
          </label>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-[#7a8296]">
            {metaDescLen}/160
          </span>
        </div>
        <textarea
          rows={2}
          maxLength={320}
          value={metaDescription}
          onChange={onFieldChange("metaDescription")}
          placeholder="Concise search snippet summary (defaults to excerpt/description if blank)..."
          className={INPUT_CLS}
        />
      </div>
    </div>
  );
};

const MemoizedAdminSeoFieldsPanel = memo(AdminSeoFieldsPanel);
MemoizedAdminSeoFieldsPanel.displayName = "AdminSeoFieldsPanel";

export default MemoizedAdminSeoFieldsPanel;
