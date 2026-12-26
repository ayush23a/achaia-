import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Type,
} from "lucide-react";
import {
  getExperience,
  saveExperience,
} from "../lib/experienceApi";
import {
  DEFAULT_TIMEZONE,
  EFFECT_PRESETS,
  EFFECT_REGISTRY,
  EXPERIENCE_CATEGORIES,
  GREETING_POSITIONS,
  OVERLAY_ANIMATIONS,
  OVERLAY_POSITIONS,
  PUBLIC_SITE_PAGES,
  THEME_REGISTRY,
  TIMEZONE_OPTIONS,
  applyPresetToEffect,
  createDefaultExperience,
  createEffectInstance,
  dateAndTimeToIso,
  isoToDateAndTime,
} from "../lib/experienceConfig";
import { useAuth } from "../context/AuthContext";
import LivePreviewModal from "../components/experience/LivePreviewModal";
import AssetManagerModal from "../components/experience/AssetManagerModal";

const STEPS = [
  { id: 1, title: "Basic Info", icon: Sparkles },
  { id: 2, title: "Visual Effects", icon: Layers },
  { id: 3, title: "Greeting", icon: Type },
  { id: 4, title: "Display & Schedule", icon: CalendarClock },
];

export default function ExperienceEditor() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const templateKey = searchParams.get("template");
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { adminProfile } = useAuth();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => {
    const initialTheme = templateKey && THEME_REGISTRY[templateKey] ? templateKey : "new-year";
    const base = createDefaultExperience(initialTheme);
    if (initialTheme === "christmas") {
      return {
        ...base,
        name: "Christmas 2026 — Achaia Doodle",
        description:
          "Google-Doodle-inspired holiday takeover with geometric Achaia \"A\" Christmas tree, fairy lights garland, gliding Santa sleigh, snowfall, and corner gift art.",
        thumbnail_url: "/experience-assets/achaia-xmas-doodle-tree.svg",
        priority: 100,
      };
    }
    return base;
  });
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [assetModalTarget, setAssetModalTarget] = useState(null); // effect.id or 'thumbnail'

  // Date/time inputs synced with form.starts_at / form.ends_at in selected timezone
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("00:00");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("23:59");

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    getExperience(id)
      .then((data) => {
        if (!active) return;
        const tz = data.timezone || DEFAULT_TIMEZONE;
        const base = createDefaultExperience(data.theme || "custom");
        setForm({
          ...base,
          ...data,
          configuration: {
            ...base.configuration,
            ...(data.configuration || {}),
            greeting: {
              ...base.configuration.greeting,
              ...(data.configuration?.greeting || {}),
            },
            effects: Array.isArray(data.configuration?.effects)
              ? data.configuration.effects
              : base.configuration.effects,
          },
          targeting: {
            ...base.targeting,
            ...(data.targeting || {}),
            devices: {
              ...base.targeting.devices,
              ...(data.targeting?.devices || {}),
            },
          },
        });
        const s = isoToDateAndTime(data.starts_at, tz);
        const e = isoToDateAndTime(data.ends_at, tz);
        setStartDate(s.date);
        setStartTime(s.time || "00:00");
        setEndDate(e.date);
        setEndTime(e.time || "23:59");
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load experience.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const applyThemeDefaults = (themeKey) => {
    const theme = THEME_REGISTRY[themeKey];
    if (!theme) return;
    setForm((prev) => ({
      ...prev,
      theme: themeKey,
      category: theme.category,
      configuration: {
        ...prev.configuration,
        accentColor: theme.accentColor,
        effects: theme.defaultEffects.map((eff) => createEffectInstance(eff.type, eff)),
        greeting: { ...theme.defaultGreeting },
      },
    }));
  };

  const updateConfig = (patch) =>
    setForm((prev) => ({
      ...prev,
      configuration: { ...prev.configuration, ...patch },
    }));

  const updateGreeting = (patch) =>
    setForm((prev) => ({
      ...prev,
      configuration: {
        ...prev.configuration,
        greeting: { ...(prev.configuration?.greeting || {}), ...patch },
      },
    }));

  const updateTargeting = (patch) =>
    setForm((prev) => ({
      ...prev,
      targeting: { ...(prev.targeting || {}), ...patch },
    }));

  const updateEffect = (effectId, patch) =>
    setForm((prev) => ({
      ...prev,
      configuration: {
        ...prev.configuration,
        effects: (prev.configuration?.effects || []).map((eff) =>
          eff.id === effectId ? { ...eff, ...patch } : eff
        ),
      },
    }));

  const addEffect = (type) => {
    const inst = createEffectInstance(type);
    updateConfig({
      effects: [...(form.configuration?.effects || []), inst],
    });
  };

  const removeEffect = (effectId) => {
    updateConfig({
      effects: (form.configuration?.effects || []).filter((e) => e.id !== effectId),
    });
  };

  const applyPreset = (presetKey) => {
    const effects = (form.configuration?.effects || []).map((e) =>
      applyPresetToEffect(e, presetKey)
    );
    updateConfig({ preset: presetKey, effects });
  };

  const toggleSelectedPage = (path) => {
    const current = Array.isArray(form.targeting?.selectedPages)
      ? form.targeting.selectedPages
      : [];
    const next = current.includes(path)
      ? current.filter((p) => p !== path)
      : [...current, path];
    updateTargeting({ selectedPages: next });
  };

  const buildPayloadWithStatus = (targetStatus) => {
    const tz = form.timezone || DEFAULT_TIMEZONE;
    const startsIso = startDate ? dateAndTimeToIso(startDate, startTime, tz) : null;
    const endsIso = endDate ? dateAndTimeToIso(endDate, endTime, tz) : null;
    return {
      ...form,
      status: targetStatus,
      starts_at: startsIso,
      ends_at: endsIso,
    };
  };

  const handleSave = async (targetStatus) => {
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const payload = buildPayloadWithStatus(targetStatus);
      const saved = await saveExperience(payload, adminProfile?.email);
      setForm((prev) => ({ ...prev, ...saved }));
      setSuccess(
        targetStatus === "published"
          ? "Experience published!"
          : targetStatus === "scheduled"
          ? "Experience scheduled!"
          : targetStatus === "archived"
          ? "Experience archived."
          : "Draft saved."
      );
      if (!isEditing && saved?.id) {
        navigate(`/experiences/${saved.id}`, { replace: true });
      }
    } catch (err) {
      setError(err?.message || "Failed to save experience.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#71717A]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading experience...</span>
      </div>
    );
  }

  const effects = form.configuration?.effects || [];
  const greeting = form.configuration?.greeting || {};
  const devices = form.targeting?.devices || { desktop: true, tablet: true, mobile: true };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/experiences"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] hover:text-[#141416] mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Experience Studio</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-[#141416]">
            {isEditing ? form.name || "Edit Experience" : "Create Experience"}
          </h1>
          <p className="text-sm text-[#71717A] mt-0.5">
            Configure effects, optional greeting, targeting, and schedule without editing code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6E6E9] bg-white hover:bg-[#F4F4F5] text-sm font-medium text-[#141416] transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Live Preview</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave("draft")}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141416] hover:bg-[#27272A] text-sm font-medium text-white transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Draft</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Stepper */}
      <nav aria-label="Experience editor steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all ${
                active
                  ? "bg-[#141416] text-white border-[#141416]"
                  : completed
                  ? "bg-emerald-50/60 text-emerald-900 border-emerald-200 hover:bg-emerald-50"
                  : "bg-white text-[#52525B] border-[#E6E6E9] hover:border-[#C4C4CC]"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 ${
                  active
                    ? "bg-white/15 text-white"
                    : completed
                    ? "bg-emerald-500 text-white"
                    : "bg-[#F4F4F5] text-[#52525B]"
                }`}
              >
                {completed ? <Check className="w-3.5 h-3.5" /> : s.id}
              </span>
              <span className="text-xs font-medium flex items-center gap-1.5 truncate">
                <Icon className="w-3.5 h-3.5 shrink-0 hidden md:block" />
                {s.title}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Step Content */}
      <div className="rounded-2xl border border-[#E6E6E9] bg-white p-6 space-y-6">
        {/* STEP 1: Basic Information */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Experience Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. New Year 2027"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#141416]/10"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] bg-white text-sm text-[#141416]"
                >
                  {EXPERIENCE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                Internal Description
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Notes for your team about this campaign..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#141416]/10"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141416] mb-2">
                Theme Starter
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(THEME_REGISTRY).map(([key, theme]) => {
                  const selected = form.theme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyThemeDefaults(key)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        selected
                          ? "border-[#141416] ring-2 ring-[#141416]/10 bg-[#FAFAFB]"
                          : "border-[#E6E6E9] hover:border-[#C4C4CC]"
                      }`}
                    >
                      <div
                        className={`h-10 rounded-lg bg-gradient-to-br ${theme.gradient} mb-2`}
                      />
                      <p className="text-xs font-semibold text-[#141416]">{theme.label}</p>
                      <p className="text-[11px] text-[#71717A] line-clamp-1">{theme.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional Preview Thumbnail URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.thumbnail_url || ""}
                    onChange={(e) => setForm((p) => ({ ...p, thumbnail_url: e.target.value }))}
                    placeholder="https://... or select from assets"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                  />
                  <button
                    type="button"
                    onClick={() => setAssetModalTarget("thumbnail")}
                    className="px-3 py-2 rounded-xl border border-[#E6E6E9] hover:bg-[#F4F4F5] text-xs font-medium text-[#141416] shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Accent Colour
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.configuration?.accentColor || "#f5c451"}
                    onChange={(e) => updateConfig({ accentColor: e.target.value })}
                    className="w-11 h-10 rounded-xl border border-[#E6E6E9] p-1 cursor-pointer bg-white"
                  />
                  <input
                    type="text"
                    value={form.configuration?.accentColor || "#f5c451"}
                    onChange={(e) => updateConfig({ accentColor: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm font-mono text-[#141416]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Visual Effects */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Presets */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFEFF2]">
              <div>
                <h2 className="text-sm font-semibold text-[#141416]">Intensity Preset</h2>
                <p className="text-xs text-[#71717A]">
                  Apply a baseline preset, then fine-tune individual effects below.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {Object.entries(EFFECT_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      form.configuration?.preset === key
                        ? "bg-[#141416] text-white border-[#141416]"
                        : "bg-white text-[#52525B] border-[#E6E6E9] hover:border-[#C4C4CC]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Effect Cards */}
            <div className="space-y-4">
              {effects.map((effect) => {
                const def = EFFECT_REGISTRY.find((r) => r.type === effect.type);
                if (!def) return null;
                const has = (field) => def.fields.includes(field);
                return (
                  <div
                    key={effect.id}
                    className={`rounded-2xl border p-4 space-y-4 transition-colors ${
                      effect.enabled
                        ? "border-[#E6E6E9] bg-[#FAFAFB]"
                        : "border-[#EFEFF2] bg-white opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={Boolean(effect.enabled)}
                          onChange={(e) => updateEffect(effect.id, { enabled: e.target.checked })}
                          className="w-4 h-4 rounded accent-[#141416]"
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#141416]">{def.label}</h3>
                          <p className="text-xs text-[#71717A]">{def.description}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeEffect(effect.id)}
                        aria-label={`Remove ${def.label}`}
                        className="p-1.5 rounded-lg text-[#71717A] hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {effect.enabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-[#EFEFF2]">
                        {has("density") && (
                          <RangeField
                            label="Particle Density"
                            value={effect.density ?? def.defaults.density}
                            min={4}
                            max={effect.type === "sparkles" ? 48 : effect.type === "floating-decorations" ? 24 : 160}
                            step={1}
                            onChange={(v) => updateEffect(effect.id, { density: v })}
                          />
                        )}
                        {has("speed") && (
                          <RangeField
                            label="Animation Speed"
                            value={effect.speed ?? def.defaults.speed}
                            min={0.3}
                            max={3}
                            step={0.1}
                            suffix="×"
                            onChange={(v) => updateEffect(effect.id, { speed: v })}
                          />
                        )}
                        {has("size") && (
                          <RangeField
                            label="Size"
                            value={effect.size ?? def.defaults.size}
                            min={effect.type === "floating-decorations" ? 18 : 2}
                            max={effect.type === "floating-decorations" ? 72 : effect.type === "sparkles" ? 28 : 14}
                            step={0.5}
                            suffix="px"
                            onChange={(v) => updateEffect(effect.id, { size: v })}
                          />
                        )}
                        {has("opacity") && (
                          <RangeField
                            label="Opacity"
                            value={effect.opacity ?? def.defaults.opacity}
                            min={0.1}
                            max={1}
                            step={0.05}
                            onChange={(v) => updateEffect(effect.id, { opacity: v })}
                          />
                        )}
                        {has("intensity") && (
                          <RangeField
                            label="Intensity"
                            value={effect.intensity ?? def.defaults.intensity}
                            min={0.25}
                            max={1.5}
                            step={0.05}
                            onChange={(v) => updateEffect(effect.id, { intensity: v })}
                          />
                        )}
                        {has("direction") && (
                          <div>
                            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                              Direction
                            </label>
                            <select
                              value={effect.direction || def.defaults.direction}
                              onChange={(e) => updateEffect(effect.id, { direction: e.target.value })}
                              className="w-full px-3 py-1.5 rounded-lg border border-[#E6E6E9] bg-white text-xs text-[#141416]"
                            >
                              {(def.directions || ["down", "up", "drift"]).map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        {has("color") && (
                          <div>
                            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                              Colour
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={effect.color || "#f5c451"}
                                onChange={(e) => updateEffect(effect.id, { color: e.target.value })}
                                className="w-8 h-8 rounded-lg border border-[#E6E6E9] p-0.5 bg-white cursor-pointer"
                              />
                              <input
                                type="text"
                                value={effect.color || ""}
                                placeholder="Palette default"
                                onChange={(e) => updateEffect(effect.id, { color: e.target.value })}
                                className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E6E6E9] bg-white text-xs font-mono"
                              />
                            </div>
                          </div>
                        )}
                        {has("assetUrl") && (
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                              Decorative Asset (SVG / PNG / WebP / Lottie JSON)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={effect.assetUrl || ""}
                                onChange={(e) => updateEffect(effect.id, { assetUrl: e.target.value })}
                                placeholder="Choose from asset library or paste https:// URL"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#E6E6E9] bg-white text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => setAssetModalTarget(effect.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#141416] text-white text-xs font-medium shrink-0"
                              >
                                Choose Asset
                              </button>
                            </div>
                          </div>
                        )}
                        {has("width") && (
                          <RangeField
                            label="Width"
                            value={effect.width ?? 180}
                            min={32}
                            max={600}
                            step={4}
                            suffix="px"
                            onChange={(v) => updateEffect(effect.id, { width: v })}
                          />
                        )}
                        {has("height") && (
                          <RangeField
                            label="Height"
                            value={effect.height ?? 180}
                            min={32}
                            max={600}
                            step={4}
                            suffix="px"
                            onChange={(v) => updateEffect(effect.id, { height: v })}
                          />
                        )}
                        {has("rotation") && (
                          <RangeField
                            label="Rotation"
                            value={effect.rotation ?? 0}
                            min={-180}
                            max={180}
                            step={5}
                            suffix="°"
                            onChange={(v) => updateEffect(effect.id, { rotation: v })}
                          />
                        )}
                        {has("position") && (
                          <div>
                            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                              Position
                            </label>
                            <select
                              value={effect.position || "top-right"}
                              onChange={(e) => updateEffect(effect.id, { position: e.target.value })}
                              className="w-full px-3 py-1.5 rounded-lg border border-[#E6E6E9] bg-white text-xs"
                            >
                              {OVERLAY_POSITIONS.map((p) => (
                                <option key={p.value} value={p.value}>
                                  {p.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        {has("animationType") && (
                          <div>
                            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                              Animation Type
                            </label>
                            <select
                              value={effect.animationType || "float"}
                              onChange={(e) => updateEffect(effect.id, { animationType: e.target.value })}
                              className="w-full px-3 py-1.5 rounded-lg border border-[#E6E6E9] bg-white text-xs"
                            >
                              {OVERLAY_ANIMATIONS.map((a) => (
                                <option key={a.value} value={a.value}>
                                  {a.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        {has("animationDuration") && (
                          <RangeField
                            label="Duration"
                            value={effect.animationDuration ?? 6}
                            min={1}
                            max={20}
                            step={0.5}
                            suffix="s"
                            onChange={(v) => updateEffect(effect.id, { animationDuration: v })}
                          />
                        )}
                        {has("animationDelay") && (
                          <RangeField
                            label="Delay"
                            value={effect.animationDelay ?? 0}
                            min={0}
                            max={10}
                            step={0.5}
                            suffix="s"
                            onChange={(v) => updateEffect(effect.id, { animationDelay: v })}
                          />
                        )}
                        {has("layerOrder") && (
                          <div>
                            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                              Layer Order
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={20}
                              value={effect.layerOrder ?? 1}
                              onChange={(e) =>
                                updateEffect(effect.id, { layerOrder: Number(e.target.value) })
                              }
                              className="w-full px-3 py-1.5 rounded-lg border border-[#E6E6E9] bg-white text-xs"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add Effect Buttons */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-[#141416] mb-2">Add Visual Effect</p>
              <div className="flex flex-wrap gap-2">
                {EFFECT_REGISTRY.map((eff) => (
                  <button
                    key={eff.type}
                    type="button"
                    onClick={() => addEffect(eff.type)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E6E6E9] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#141416] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{eff.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Greeting & Content */}
        {step === 3 && (
          <div className="space-y-5">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={greeting.enabled !== false}
                onChange={(e) => updateGreeting({ enabled: e.target.checked })}
                className="w-4 h-4 rounded accent-[#141416]"
              />
              <span className="text-sm font-semibold text-[#141416]">
                Show optional greeting overlay
              </span>
            </label>
            <p className="text-xs text-[#71717A] -mt-3">
              Leave disabled to run visual effects only. The existing homepage hero is never replaced.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Greeting Headline
                </label>
                <input
                  type="text"
                  value={greeting.headline || ""}
                  onChange={(e) => updateGreeting({ headline: e.target.value })}
                  placeholder="Building what's next. Hello, 2027!"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional Eyebrow Badge
                </label>
                <input
                  type="text"
                  value={greeting.badge || ""}
                  onChange={(e) => updateGreeting({ badge: e.target.value })}
                  placeholder="e.g. Achaia Labs Holiday Doodle · 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional Doodle Emblem URL (SVG/PNG/WebP)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={greeting.doodleUrl || ""}
                    onChange={(e) => updateGreeting({ doodleUrl: e.target.value })}
                    placeholder="/experience-assets/achaia-xmas-doodle-tree.svg"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                  />
                  <button
                    type="button"
                    onClick={() => setAssetModalTarget("greeting-doodle")}
                    className="px-3 py-2 rounded-xl border border-[#E6E6E9] hover:bg-[#F4F4F5] text-xs font-medium text-[#141416] shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional Full-Card Pop-up Image URL (replaces text card in Centered Pop-up mode)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={greeting.cardImageUrl || ""}
                    onChange={(e) => updateGreeting({ cardImageUrl: e.target.value })}
                    placeholder="/experience-assets/achaia-xmas-greeting-card.jpg"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                  />
                  <button
                    type="button"
                    onClick={() => setAssetModalTarget("greeting-card-image")}
                    className="px-3 py-2 rounded-xl border border-[#E6E6E9] hover:bg-[#F4F4F5] text-xs font-medium text-[#141416] shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional Pop-up Header Banner Image URL (16:9 SVG/PNG/WebP)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={greeting.bannerUrl || ""}
                    onChange={(e) => updateGreeting({ bannerUrl: e.target.value })}
                    placeholder="/experience-assets/achaia-xmas-card-banner.svg"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                  />
                  <button
                    type="button"
                    onClick={() => setAssetModalTarget("greeting-banner")}
                    className="px-3 py-2 rounded-xl border border-[#E6E6E9] hover:bg-[#F4F4F5] text-xs font-medium text-[#141416] shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Supporting Message
                </label>
                <textarea
                  rows={2}
                  value={greeting.message || ""}
                  onChange={(e) => updateGreeting({ message: e.target.value })}
                  placeholder="Season's greetings from Achaia Labs."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional CTA Label
                </label>
                <input
                  type="text"
                  value={greeting.ctaLabel || ""}
                  onChange={(e) => updateGreeting({ ctaLabel: e.target.value })}
                  placeholder="e.g. Start a Project"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Optional CTA Destination URL
                </label>
                <input
                  type="text"
                  value={greeting.ctaUrl || ""}
                  onChange={(e) => updateGreeting({ ctaUrl: e.target.value })}
                  placeholder="/contact or https://www.achaialabs.tech"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] text-sm text-[#141416]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Display Position
                </label>
                <select
                  value={greeting.position || "top-banner"}
                  onChange={(e) => updateGreeting({ position: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E6E9] bg-white text-sm text-[#141416]"
                >
                  {GREETING_POSITIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Display Settings & Scheduling */}
        {step === 4 && (
          <div className="space-y-6">
            {/* Page Targeting */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[#141416]">Page Targeting</h2>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "all", label: "Entire website" },
                  { key: "home", label: "Homepage only" },
                  { key: "selected", label: "Selected pages" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => updateTargeting({ pagesMode: opt.key })}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      (form.targeting?.pagesMode || "all") === opt.key
                        ? "bg-[#141416] text-white border-[#141416]"
                        : "bg-white text-[#52525B] border-[#E6E6E9] hover:border-[#C4C4CC]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {form.targeting?.pagesMode === "selected" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {PUBLIC_SITE_PAGES.map((page) => {
                    const checked = (form.targeting?.selectedPages || []).includes(page.path);
                    return (
                      <label
                        key={page.path}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EFEFF2] bg-[#FAFAFB] text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectedPage(page.path)}
                          className="accent-[#141416]"
                        />
                        <span>{page.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Devices & Layer */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#EFEFF2]">
              <div>
                <h3 className="text-xs font-semibold text-[#141416] mb-2">Devices</h3>
                <div className="space-y-1.5">
                  {["desktop", "tablet", "mobile"].map((d) => (
                    <label key={d} className="flex items-center gap-2 text-xs text-[#52525B] capitalize cursor-pointer">
                      <input
                        type="checkbox"
                        checked={devices[d] !== false}
                        onChange={(e) =>
                          updateTargeting({
                            devices: { ...devices, [d]: e.target.checked },
                          })
                        }
                        className="accent-[#141416]"
                      />
                      <span>{d}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <RangeField
                  label="Global Layer Opacity"
                  value={form.targeting?.layerOpacity ?? 1}
                  min={0.1}
                  max={1}
                  step={0.05}
                  onChange={(v) => updateTargeting({ layerOpacity: v })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1.5">
                  Layer Position (Safe Z-Index)
                </label>
                <select
                  value={form.targeting?.layerPosition || "below-ui"}
                  onChange={(e) => updateTargeting({ layerPosition: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] bg-white text-xs"
                >
                  <option value="background">Behind all content (z-1)</option>
                  <option value="below-ui">Behind hero text &amp; UI (z-5)</option>
                  <option value="above-content">Decorative midground (z-15)</option>
                </select>
                <p className="text-[11px] text-[#71717A] mt-1">
                  Always below Navbar (z-50), Cookie Consent (z-40), and AI Chat Widget (z-50), with pointer-events: none.
                </p>
              </div>
            </div>

            {/* Scheduling */}
            <div className="pt-4 border-t border-[#EFEFF2] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#141416]">
                  Scheduling &amp; Priority
                </h2>
                <span className="text-[11px] text-[#71717A]">
                  Backend automatically activates &amp; expires using server time.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">Timezone</label>
                  <select
                    value={form.timezone || DEFAULT_TIMEZONE}
                    onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] bg-white text-xs"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">
                    Priority (Higher wins when overlapping)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={form.priority ?? 10}
                    onChange={(e) => setForm((p) => ({ ...p, priority: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E6E9] text-xs"
                  />
                </div>
              </div>

              {/* Publish Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => handleSave("draft")}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl border border-[#E6E6E9] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#141416]"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSave("scheduled")}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-medium text-white"
                >
                  Schedule for Later
                </button>
                <button
                  type="button"
                  onClick={() => handleSave("published")}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-medium text-white"
                >
                  Publish Immediately
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => handleSave("archived")}
                    disabled={saving}
                    className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium ml-auto"
                  >
                    Archive
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="pt-4 border-t border-[#EFEFF2] flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6E6E9] text-xs font-medium text-[#141416] disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141416] text-white text-xs font-medium"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141416] text-white text-xs font-medium"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Experience</span>
            </button>
          )}
        </div>
      </div>

      <LivePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        experience={buildPayloadWithStatus(form.status || "draft")}
      />

      <AssetManagerModal
        open={Boolean(assetModalTarget)}
        onClose={() => setAssetModalTarget(null)}
        selectedUrl={
          assetModalTarget === "thumbnail"
            ? form.thumbnail_url
            : assetModalTarget === "greeting-doodle"
            ? greeting.doodleUrl || ""
            : assetModalTarget === "greeting-banner"
            ? greeting.bannerUrl || ""
            : assetModalTarget === "greeting-card-image"
            ? greeting.cardImageUrl || ""
            : effects.find((e) => e.id === assetModalTarget)?.assetUrl || ""
        }
        onSelect={(asset) => {
          if (assetModalTarget === "thumbnail") {
            setForm((prev) => ({ ...prev, thumbnail_url: asset.public_url }));
          } else if (assetModalTarget === "greeting-doodle") {
            updateGreeting({ doodleUrl: asset.public_url });
          } else if (assetModalTarget === "greeting-banner") {
            updateGreeting({ bannerUrl: asset.public_url });
          } else if (assetModalTarget === "greeting-card-image") {
            updateGreeting({ cardImageUrl: asset.public_url });
          } else if (assetModalTarget) {
            updateEffect(assetModalTarget, {
              assetUrl: asset.public_url,
              mimeType: asset.mime_type,
            });
          }
        }}
      />
    </div>
  );
}

function RangeField({ label, value, min, max, step, suffix = "", onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] font-medium text-[#52525B] mb-1">
        <span>{label}</span>
        <span className="tabular-nums text-[#141416]">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#141416]"
      />
    </div>
  );
}

