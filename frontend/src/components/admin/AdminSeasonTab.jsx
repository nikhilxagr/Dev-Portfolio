import { memo, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  CloudRain,
  EyeOff,
  Flower2,
  Leaf,
  Moon,
  Power,
  RotateCcw,
  Save,
  Snowflake,
  Sun,
  Wind,
} from "lucide-react";
import SeasonalAmbience from "@/components/layout/SeasonalAmbience";
import { useTheme } from "@/context/ThemeContext";
import {
  DEFAULT_SEASON_SETTINGS,
  FLOW_PRESETS,
  INDIAN_DEFAULT_MONTH_MAP,
  INDIAN_MONTHS,
  SEASON_OPTIONS,
  getSeasonMeta,
  normalizeSeasonSettings,
  resolveEffectiveSeason,
} from "@/constants/seasonConfig";

const MotionSpan = motion.span;

const SEASON_ICONS = {
  winter: Snowflake,
  spring: Flower2,
  summer: Sun,
  monsoon: CloudRain,
  autumn: Leaf,
  off: EyeOff,
};

const RANGE_INPUT_CLS =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/[0.1] accent-emerald-600 dark:bg-white/[0.12] dark:accent-emerald-400";

const CHECK_CLS =
  "h-4 w-4 cursor-pointer rounded border-black/20 text-emerald-600 focus:ring-emerald-500 dark:border-white/20";

const SliderControl = ({
  id,
  label,
  valueLabel,
  hint,
  min,
  max,
  step = 1,
  value,
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={id}
        className="text-xs font-medium text-slate-700 dark:text-[#d1d5df]"
      >
        {label}
      </label>
      <span className="font-mono text-xs tabular-nums text-slate-900 dark:text-[#eef0f5]">
        {valueLabel}
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={RANGE_INPUT_CLS}
    />
    {hint ? (
      <p className="text-[11px] leading-snug text-slate-500 dark:text-[#7a8296]">
        {hint}
      </p>
    ) : null}
  </div>
);

const AdminSeasonTab = ({ seasonConfig, onSaveSection, submitting }) => {
  const prefersReducedMotion = useReducedMotion();
  const { isDark } = useTheme();

  const initialNormalized = useMemo(
    () => normalizeSeasonSettings(seasonConfig || DEFAULT_SEASON_SETTINGS),
    [seasonConfig],
  );

  const [prevSeasonConfig, setPrevSeasonConfig] = useState(seasonConfig);
  const [draft, setDraft] = useState(initialNormalized);
  const [previewOverride, setPreviewOverride] = useState("live");
  const [previewDark, setPreviewDark] = useState(isDark);

  if (seasonConfig !== prevSeasonConfig) {
    const prevNormalized = normalizeSeasonSettings(
      prevSeasonConfig || DEFAULT_SEASON_SETTINGS,
    );
    setPrevSeasonConfig(seasonConfig);
    if (JSON.stringify(draft) === JSON.stringify(prevNormalized)) {
      setDraft(initialNormalized);
    }
  }

  const resolved = useMemo(() => resolveEffectiveSeason(draft), [draft]);
  const activeOption = resolved.seasonMeta;
  const ActiveIcon = SEASON_ICONS[resolved.activeSeason] || Snowflake;

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(initialNormalized),
    [draft, initialNormalized],
  );

  const previewConfig = useMemo(() => {
    if (previewOverride === "live") {
      return draft;
    }
    return {
      ...draft,
      enabled: previewOverride !== "off",
      mode: "manual",
      manualSeason: previewOverride,
    };
  }, [draft, previewOverride]);

  const previewResolved = useMemo(
    () => resolveEffectiveSeason(previewConfig),
    [previewConfig],
  );

  const updateField = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSelectSeasonCard = (seasonId) => {
    setPreviewOverride("live");
    setDraft((prev) => ({
      ...prev,
      enabled: seasonId !== "off",
      mode: "manual",
      manualSeason: seasonId,
    }));
  };

  const handleApplySeasonDefaults = (seasonId) => {
    const meta = getSeasonMeta(seasonId);
    if (!meta?.defaults || seasonId === "off") return;
    setDraft((prev) => ({
      ...prev,
      ...meta.defaults,
    }));
  };

  const handleApplyFlowPreset = (preset) => {
    setDraft((prev) => ({
      ...prev,
      intensity: preset.intensity,
      speed: preset.speed,
      windFlow: preset.windFlow,
      opacity: preset.opacity,
      atmosphereStrength: preset.atmosphereStrength,
    }));
  };

  const handleMonthSeasonChange = (monthKey, nextSeason) => {
    setDraft((prev) => ({
      ...prev,
      monthMap: {
        ...prev.monthMap,
        [monthKey]: nextSeason,
      },
    }));
  };

  const handleResetDefaults = () => {
    setPreviewOverride("live");
    setDraft({
      ...DEFAULT_SEASON_SETTINGS,
      monthMap: { ...INDIAN_DEFAULT_MONTH_MAP },
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    await onSaveSection({ season: draft });
  };

  const handleInstantToggleEnabled = async (nextEnabled) => {
    const nextDraft = {
      ...draft,
      enabled: nextEnabled,
      mode: nextEnabled && draft.mode === "manual" && draft.manualSeason === "off"
        ? "auto"
        : draft.mode,
    };
    setDraft(nextDraft);
    await onSaveSection({ season: nextDraft });
  };

  const windDescription =
    draft.windFlow === 0
      ? "Calm (0)"
      : draft.windFlow > 0
        ? `Right +${draft.windFlow}`
        : `Left ${draft.windFlow}`;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-[42px] dark:text-[#eef0f5]">
            Seasons &amp; Weather
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Run snowfall, summer heat, or monsoon rain automatically on the Indian weather timeline or manually tune the flow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleInstantToggleEnabled(!draft.enabled)}
            className={`btn-craft inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium disabled:opacity-55 ${
              draft.enabled
                ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-700 hover:bg-rose-500/[0.14] dark:border-rose-500/35 dark:text-rose-300"
                : "border-emerald-600/35 bg-emerald-500/[0.1] text-emerald-800 hover:bg-emerald-500/[0.16] dark:border-emerald-500/35 dark:text-emerald-300"
            }`}
          >
            <Power size={14} strokeWidth={1.6} />
            <span>{draft.enabled ? "Turn Off Effects" : "Turn On Effects"}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="btn-craft inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.1] dark:bg-[#11141c] dark:text-[#d1d5df] dark:hover:border-white/[0.22]"
          >
            <RotateCcw size={14} strokeWidth={1.5} />
            <span>Reset Indian Defaults</span>
          </button>
        </div>
      </div>

      {/* Top Status Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#11141c]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b93a7]">
            <span>Indian Date (IST)</span>
            <Calendar size={15} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-lg font-medium tabular-nums text-slate-900 dark:text-[#eef0f5]">
            {resolved.istDateLabel || resolved.monthMeta.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#7a8296]">
            {resolved.monthMeta.name} · {resolved.monthMeta.traditional}
          </p>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#11141c]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b93a7]">
            <span>Resolved Active Season</span>
            <ActiveIcon size={15} strokeWidth={1.5} />
          </div>
          <p className="mt-2 text-lg font-medium text-slate-900 dark:text-[#eef0f5]">
            {activeOption.label}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#7a8296]">
            {draft.mode === "auto"
              ? `Auto via ${resolved.monthMeta.short} timeline rule`
              : "Locked by manual override"}
          </p>
        </div>

        <div className="rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#11141c]">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8b93a7]">
            <span>Live Visibility</span>
            <Wind size={15} strokeWidth={1.5} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
              <span
                className={`h-2 w-2 rounded-full ${
                  draft.enabled && resolved.activeSeason !== "off"
                    ? "bg-emerald-500"
                    : "bg-slate-400"
                }`}
              />
              {draft.enabled ? "Enabled on site" : "Paused globally"}
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-[#a3a9b8]">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => updateField("enabled", e.target.checked)}
                className={CHECK_CLS}
              />
              <span>Active</span>
            </label>
          </div>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#7a8296]">
            Speed {draft.speed.toFixed(2)}x · Density {draft.intensity}%
          </p>
        </div>
      </div>

      {/* Mode Switch & Manual Override Selector */}
      <div className="space-y-4 rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4 dark:border-white/[0.06]">
          <div>
            <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
              Schedule &amp; Season Control
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b93a7]">
              Let the Indian monthly calendar drive weather automatically or choose one season manually.
            </p>
          </div>

          <div className="flex flex-wrap rounded-lg border border-black/[0.08] bg-[#f8fafc] p-1 dark:border-white/[0.08] dark:bg-[#0c0e14]">
            {[
              { id: "auto", label: "Indian Weather Timeline (Auto)" },
              { id: "manual", label: "Manual Override" },
            ].map((modeTab) => {
              const isSelected = draft.mode === modeTab.id;
              return (
                <button
                  key={modeTab.id}
                  type="button"
                  onClick={() => updateField("mode", modeTab.id)}
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "text-white dark:text-[#090a0f]"
                      : "text-slate-600 hover:text-slate-900 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
                  }`}
                >
                  {isSelected ? (
                    <MotionSpan
                      layoutId={prefersReducedMotion ? undefined : "admin-season-mode"}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-md bg-slate-900 dark:bg-[#eef0f5]"
                    />
                  ) : null}
                  <span className="relative z-10">{modeTab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Season Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SEASON_OPTIONS.map((option) => {
            const Icon = SEASON_ICONS[option.id] || Snowflake;
            const isManualSelected =
              draft.mode === "manual" && draft.manualSeason === option.id;
            const isAutoMatched =
              draft.mode === "auto" && resolved.activeSeason === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectSeasonCard(option.id)}
                className={`group rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                  isManualSelected
                    ? "border-emerald-600/50 bg-emerald-500/[0.06] dark:border-emerald-500/50 dark:bg-emerald-500/10"
                    : isAutoMatched
                      ? "border-emerald-600/35 bg-[#f8fafc] dark:border-emerald-500/35 dark:bg-[#0c0e14]"
                      : "border-black/[0.08] bg-[#f8fafc]/60 hover:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#0c0e14] dark:hover:border-white/[0.18]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-900 dark:text-[#eef0f5]">
                    <Icon
                      size={15}
                      strokeWidth={1.5}
                      className={
                        isManualSelected || isAutoMatched
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-slate-500 dark:text-[#8b93a7]"
                      }
                    />
                    <span>{option.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-[#7a8296]">
                    {isManualSelected
                      ? "Selected"
                      : isAutoMatched
                        ? "Active now"
                        : option.timelineSpan}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-[#8b93a7]">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Indian 12-Month Weather Timeline Mapper */}
      <div className="space-y-4 rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-4 dark:border-white/[0.06]">
          <div>
            <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
              Indian Weather Timeline (Month by Month)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b93a7]">
              Customize which weather runs automatically during each month in IST (India Standard Time).
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
            {draft.mode === "auto" ? "Auto mode active" : "Switch to Auto to follow timeline"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {INDIAN_MONTHS.map((m) => {
            const assignedSeason = draft.monthMap[m.key] || m.defaultSeason;
            const MonthIcon = SEASON_ICONS[assignedSeason] || Snowflake;
            const isCurrentMonth = resolved.istMonth === m.month;

            return (
              <div
                key={m.key}
                className={`rounded-lg border p-2.5 transition-colors ${
                  isCurrentMonth
                    ? "border-emerald-600/45 bg-emerald-500/[0.05] dark:border-emerald-500/45 dark:bg-emerald-500/10"
                    : "border-black/[0.08] bg-[#f8fafc] dark:border-white/[0.08] dark:bg-[#0c0e14]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-medium text-slate-900 dark:text-[#eef0f5]">
                    {m.short}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isCurrentMonth ? (
                      <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                        IST Now
                      </span>
                    ) : null}
                    <MonthIcon
                      size={13}
                      strokeWidth={1.5}
                      className={
                        isCurrentMonth
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-slate-500 dark:text-[#8b93a7]"
                      }
                    />
                  </div>
                </div>

                <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-[#7a8296]">
                  {m.traditional}
                </p>

                <select
                  aria-label={`Season for ${m.name}`}
                  value={assignedSeason}
                  onChange={(e) => handleMonthSeasonChange(m.key, e.target.value)}
                  className="mt-2 w-full cursor-pointer rounded-md border border-black/[0.1] bg-white px-2 py-1 text-[11px] font-medium text-slate-800 outline-none focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#161922] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                >
                  {SEASON_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.shortLabel} ({opt.effectLabel})
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Flow Tuning + Real-Time Sandbox Preview */}
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Flow Controls */}
        <div className="space-y-5 rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5 dark:border-white/[0.06]">
            <div>
              <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                Manual Flow &amp; Physics
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b93a7]">
                Fine-tune particle speed, breeze angle, and softness smoothly.
              </p>
            </div>

            {resolved.activeSeason !== "off" ? (
              <button
                type="button"
                onClick={() => handleApplySeasonDefaults(resolved.activeSeason)}
                className="font-mono text-[11px] text-emerald-700 underline decoration-emerald-600/40 underline-offset-4 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Use {activeOption.shortLabel} preset
              </button>
            ) : null}
          </div>

          {/* Quick Flow Speed Presets */}
          <div className="grid grid-cols-3 gap-2">
            {FLOW_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyFlowPreset(preset)}
                className="rounded-lg border border-black/[0.08] bg-[#f8fafc] px-2.5 py-2 text-left transition-colors hover:border-black/[0.2] dark:border-white/[0.08] dark:bg-[#0c0e14] dark:hover:border-white/[0.2]"
              >
                <p className="text-xs font-medium text-slate-900 dark:text-[#eef0f5]">
                  {preset.label}
                </p>
                <p className="mt-0.5 truncate font-mono text-[10px] tabular-nums text-slate-500 dark:text-[#7a8296]">
                  {preset.speed}x · {preset.intensity}%
                </p>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <SliderControl
              id="season-speed"
              label="Fall / Drift Flow Speed"
              valueLabel={`${draft.speed.toFixed(2)}x`}
              hint="Lower values produce slower, smoother snowfall and calm rain."
              min={0.3}
              max={1.8}
              step={0.05}
              value={draft.speed}
              onChange={(v) => updateField("speed", Number(v.toFixed(2)))}
            />

            <SliderControl
              id="season-intensity"
              label="Particle Density"
              valueLabel={`${draft.intensity}%`}
              hint="Controls how many snowflakes, raindrops, or heat motes appear."
              min={10}
              max={100}
              step={2}
              value={draft.intensity}
              onChange={(v) => updateField("intensity", v)}
            />

            <SliderControl
              id="season-wind"
              label="Wind Flow &amp; Slant"
              valueLabel={windDescription}
              hint="Negative drifts left, zero falls straight, positive drifts right."
              min={-100}
              max={100}
              step={2}
              value={draft.windFlow}
              onChange={(v) => updateField("windFlow", v)}
            />

            <SliderControl
              id="season-opacity"
              label="Particle Softness"
              valueLabel={`${draft.opacity}%`}
              min={15}
              max={95}
              step={5}
              value={draft.opacity}
              onChange={(v) => updateField("opacity", v)}
            />

            <SliderControl
              id="season-atmosphere"
              label="Atmospheric Tint Strength"
              valueLabel={`${draft.atmosphereStrength}%`}
              min={0}
              max={100}
              step={5}
              value={draft.atmosphereStrength}
              onChange={(v) => updateField("atmosphereStrength", v)}
            />

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
                Display Coverage
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "full", label: "Full Page (Hero to Footer)" },
                  { id: "upper", label: "Upper Sky Only" },
                ].map((opt) => {
                  const selected = draft.zone === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("zone", opt.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        selected
                          ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                          : "border-black/[0.08] bg-[#f8fafc] text-slate-600 hover:border-black/[0.18] dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] leading-snug text-slate-500 dark:text-[#7a8296]">
                Full Page flows smoothly from header to footer behind solid cards without altering background contrast.
              </p>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-black/[0.08] bg-[#f8fafc] px-3.5 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#0c0e14]">
              <span className="font-medium text-slate-700 dark:text-[#d1d5df]">
                Optional horizon mist / glow tint
              </span>
              <input
                type="checkbox"
                checked={draft.showSurfaceTint}
                onChange={(e) => updateField("showSurfaceTint", e.target.checked)}
                className={CHECK_CLS}
              />
            </label>
          </div>
        </div>

        {/* Live Interactive Preview Window */}
        <div className="flex flex-col space-y-3 rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                Live Ambience Preview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8b93a7]">
                Test how readability and flow feel before publishing live.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPreviewDark((d) => !d)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.08] bg-[#f8fafc] px-2.5 font-mono text-[11px] text-slate-700 hover:border-black/[0.2] dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#c2c7d4] dark:hover:border-white/[0.2]"
            >
              {previewDark ? (
                <>
                  <Moon size={13} strokeWidth={1.5} />
                  <span>Dark surface</span>
                </>
              ) : (
                <>
                  <Sun size={13} strokeWidth={1.5} />
                  <span>Light surface</span>
                </>
              )}
            </button>
          </div>

          {/* Preview Switcher Pills */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "live", label: "Current Setting" },
              { id: "winter", label: "Snowfall" },
              { id: "summer", label: "Summer Heat" },
              { id: "monsoon", label: "Monsoon Rain" },
              { id: "spring", label: "Spring" },
              { id: "autumn", label: "Autumn" },
            ].map((chip) => {
              const active = previewOverride === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setPreviewOverride(chip.id)}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    active
                      ? "border-emerald-600/45 bg-emerald-500/10 text-emerald-800 dark:border-emerald-500/45 dark:text-emerald-300"
                      : "border-black/[0.08] bg-[#f8fafc] text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8] dark:hover:text-white"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {/* Embedded Stage Canvas */}
          <div
            className={`relative flex min-h-[300px] flex-1 flex-col justify-between overflow-hidden rounded-xl border p-5 transition-colors duration-200 ${
              previewDark
                ? "border-white/[0.10] bg-[#090a0f] text-[#eef0f5]"
                : "border-black/[0.10] bg-[#f5f7fa] text-slate-900"
            }`}
          >
            <SeasonalAmbience
              embedded
              previewConfig={previewConfig}
              forcedThemeDark={previewDark}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span
                className={`font-mono text-[11px] ${
                  previewDark ? "text-[#8b93a7]" : "text-slate-500"
                }`}
              >
                {previewResolved.seasonMeta.label}
              </span>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                  previewDark
                    ? "border-white/[0.12] bg-[#11141c]/80 text-[#c2c7d4]"
                    : "border-black/[0.10] bg-white/80 text-slate-600"
                }`}
              >
                {previewConfig.speed.toFixed(2)}x · {previewConfig.intensity}%
              </span>
            </div>

            <div className="relative z-10 my-auto max-w-sm space-y-2 py-4">
              <p className="font-serif text-2xl font-normal tracking-[0.01em]">
                Nikhil Agrahari
              </p>
              <p
                className={`text-xs leading-relaxed ${
                  previewDark ? "text-[#a3a9b8]" : "text-slate-600"
                }`}
              >
                Full-Stack Developer working with AI alongside SOC analysis. Readable typography and quiet chrome stay sharp over seasonal motion.
              </p>
            </div>

            <div className="relative z-10 flex items-center gap-2">
              <span
                className={`inline-flex h-7 items-center rounded-md px-3 text-[11px] font-medium ${
                  previewDark
                    ? "bg-[#eef0f5] text-[#090a0f]"
                    : "bg-slate-900 text-white"
                }`}
              >
                Services
              </span>
              <span
                className={`inline-flex h-7 items-center rounded-md border px-3 text-[11px] font-medium ${
                  previewDark
                    ? "border-white/[0.12] bg-[#11141c]/80 text-[#c2c7d4]"
                    : "border-black/[0.12] bg-white/80 text-slate-700"
                }`}
              >
                GitHub
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Save Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white px-5 py-4 dark:border-white/[0.08] dark:bg-[#11141c]">
        <span className="font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
          {isDirty ? "Unsaved seasonal settings in draft" : "Synced with live portfolio"}
        </span>

        <button
          type="submit"
          disabled={submitting}
          className="btn-craft inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
        >
          <Save size={14} strokeWidth={1.75} />
          <span>{submitting ? "Publishing..." : "Save & Publish Season"}</span>
        </button>
      </div>
    </form>
  );
};

const MemoizedAdminSeasonTab = memo(AdminSeasonTab);
MemoizedAdminSeasonTab.displayName = "AdminSeasonTab";

export default MemoizedAdminSeasonTab;
