// Theme & effect registry for Achaia Labs Experience Studio.
// Adding a new theme or effect here automatically surfaces it across the editor.
// Zero audio functionality.

export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export const TIMEZONE_OPTIONS = [
  { value: "Asia/Kolkata", label: "IST (Asia/Kolkata)" },
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "ET (America/New_York)" },
  { value: "America/Los_Angeles", label: "PT (America/Los_Angeles)" },
  { value: "Europe/London", label: "GMT/BST (Europe/London)" },
  { value: "Asia/Dubai", label: "GST (Asia/Dubai)" },
  { value: "Asia/Singapore", label: "SGT (Asia/Singapore)" },
];

export const EXPERIENCE_CATEGORIES = [
  { value: "christmas", label: "Christmas" },
  { value: "new-year", label: "New Year" },
  { value: "festival", label: "Festival" },
  { value: "celebration", label: "Celebration" },
  { value: "product-launch", label: "Product Launch" },
  { value: "custom", label: "Custom" },
];

export const THEME_REGISTRY = {
  christmas: {
    label: "Christmas",
    category: "christmas",
    accentColor: "#f5c451",
    gradient: "from-rose-950 via-slate-900 to-emerald-950",
    tagline: "Google-Doodle tree, garland, sleigh & snowfall",
    defaultEffects: [
      { type: "snowfall", enabled: true, density: 62, speed: 0.85, size: 3.6, opacity: 0.78, direction: "down-right", color: "#f5f5f3", layerOrder: 1 },
      { type: "sparkles", enabled: true, density: 16, speed: 0.75, size: 11, opacity: 0.65, color: "#fde68a", layerOrder: 2 },
      { type: "santa-sleigh", enabled: true, speed: 0.9, width: 210, opacity: 0.9, intensity: 0.75, assetUrl: "/experience-assets/achaia-xmas-sleigh.svg", layerOrder: 4 },
      { type: "fairy-lights", enabled: true, density: 18, speed: 0.85, size: 6, opacity: 0.86, color: "", layerOrder: 6 },
      { type: "custom-overlay", enabled: true, assetUrl: "/experience-assets/achaia-xmas-gift-corner.svg", width: 136, height: 136, position: "bottom-left", opacity: 0.88, rotation: 0, animationType: "none", animationDuration: 6, animationDelay: 0, layerOrder: 5 },
    ],
    defaultGreeting: {
      enabled: true,
      badge: "Achaia Labs Holiday Doodle · 2026",
      doodleUrl: "/experience-assets/achaia-xmas-doodle-tree.svg",
      bannerUrl: "/experience-assets/achaia-xmas-card-banner.svg",
      cardImageUrl: "/experience-assets/achaia-xmas-greeting-card.jpg",
      headline: "Merry Christmas from Achaia Labs.",
      message: "Wishing you warmth, joy, and remarkable software in the year ahead.",
      ctaLabel: "Build With Us",
      ctaUrl: "/contact",
      position: "center-modal",
    },
  },
  "new-year": {
    label: "New Year",
    category: "new-year",
    accentColor: "#f5c451",
    gradient: "from-amber-950 via-zinc-950 to-indigo-950",
    tagline: "Golden particles & midnight fireworks",
    defaultEffects: [
      { type: "golden-particles", enabled: true, density: 58, speed: 0.85, size: 4.5, opacity: 0.82, direction: "up", intensity: 1, color: "#f5c451", layerOrder: 1 },
      { type: "fireworks", enabled: true, intensity: 0.8, speed: 1, size: 2.5, opacity: 0.85, color: "", layerOrder: 2 },
    ],
    defaultGreeting: {
      enabled: true,
      headline: "Building what's next. Hello, 2027!",
      message: "Here is to a new year of shipping remarkable products together.",
      ctaLabel: "Start a Project",
      ctaUrl: "/contact",
      position: "top-banner",
    },
  },
  diwali: {
    label: "Diwali",
    category: "festival",
    accentColor: "#fb923c",
    gradient: "from-orange-950 via-amber-950 to-stone-950",
    tagline: "Warm floating glow & festive sparkles",
    defaultEffects: [
      { type: "golden-particles", enabled: true, density: 50, speed: 0.65, size: 5, opacity: 0.85, direction: "up", intensity: 1.15, color: "#fb923c", layerOrder: 1 },
      { type: "sparkles", enabled: true, density: 24, speed: 0.85, size: 14, opacity: 0.8, color: "#fde047", layerOrder: 2 },
    ],
    defaultGreeting: {
      enabled: true,
      headline: "Happy Diwali from Achaia Labs!",
      message: "Wishing you light, prosperity, and joy this festive season.",
      ctaLabel: "",
      ctaUrl: "",
      position: "top-banner",
    },
  },
  holi: {
    label: "Holi",
    category: "festival",
    accentColor: "#ec4899",
    gradient: "from-fuchsia-950 via-indigo-950 to-teal-950",
    tagline: "Vibrant floating colour particles",
    defaultEffects: [
      { type: "floating-particles", enabled: true, density: 60, speed: 0.9, size: 5.5, opacity: 0.8, direction: "drift", intensity: 0.95, color: "#ec4899", layerOrder: 1 },
      { type: "confetti", enabled: true, density: 40, speed: 0.85, size: 7, opacity: 0.75, color: "", layerOrder: 2 },
    ],
    defaultGreeting: {
      enabled: true,
      headline: "Happy Holi!",
      message: "Celebrating colours, creativity, and fresh energy at Achaia Labs.",
      ctaLabel: "",
      ctaUrl: "",
      position: "top-banner",
    },
  },
  celebration: {
    label: "Celebration",
    category: "celebration",
    accentColor: "#38bdf8",
    gradient: "from-sky-950 via-slate-900 to-violet-950",
    tagline: "Confetti & celebratory shimmer",
    defaultEffects: [
      { type: "confetti", enabled: true, density: 65, speed: 1, size: 8, opacity: 0.9, color: "", layerOrder: 1 },
      { type: "sparkles", enabled: true, density: 18, speed: 1.1, size: 13, opacity: 0.75, color: "#fde68a", layerOrder: 2 },
    ],
    defaultGreeting: {
      enabled: true,
      headline: "We are celebrating a milestone!",
      message: "Thank you for building with Achaia Labs.",
      ctaLabel: "Explore Our Work",
      ctaUrl: "/work",
      position: "top-banner",
    },
  },
  "product-launch": {
    label: "Product Launch",
    category: "product-launch",
    accentColor: "#315efb",
    gradient: "from-blue-950 via-slate-950 to-zinc-950",
    tagline: "Subtle accent particles & launch banner",
    defaultEffects: [
      { type: "floating-particles", enabled: true, density: 30, speed: 0.6, size: 3.5, opacity: 0.55, direction: "up", intensity: 0.65, color: "#60a5fa", layerOrder: 1 },
    ],
    defaultGreeting: {
      enabled: true,
      headline: "Something new just launched.",
      message: "Discover our latest release from Achaia Labs.",
      ctaLabel: "Learn More",
      ctaUrl: "/products",
      position: "top-banner",
    },
  },
  custom: {
    label: "Custom",
    category: "custom",
    accentColor: "#f5c451",
    gradient: "from-zinc-900 via-neutral-900 to-stone-900",
    tagline: "Configure your own mix of effects",
    defaultEffects: [
      { type: "snowfall", enabled: false, density: 60, speed: 1, size: 4, opacity: 0.8, direction: "down-right", color: "#ffffff", layerOrder: 1 },
    ],
    defaultGreeting: {
      enabled: false,
      headline: "",
      message: "",
      ctaLabel: "",
      ctaUrl: "",
      position: "top-banner",
    },
  },
};

// Declares exactly which settings are relevant for each effect type.
// Editor renders ONLY the fields listed in `fields`.
export const EFFECT_REGISTRY = [
  {
    type: "snowfall",
    label: "Snowfall",
    description: "Gentle drifting snowflakes rendered on a lightweight canvas.",
    fields: ["density", "speed", "size", "opacity", "direction", "color", "layerOrder"],
    directions: ["down", "down-right", "down-left"],
    defaults: { density: 70, speed: 1, size: 4, opacity: 0.85, direction: "down-right", color: "#ffffff", layerOrder: 1 },
  },
  {
    type: "floating-particles",
    label: "Floating Particles",
    description: "Ambient colourful orbs drifting smoothly across the viewport.",
    fields: ["density", "speed", "size", "opacity", "direction", "intensity", "color", "layerOrder"],
    directions: ["up", "down", "drift"],
    defaults: { density: 42, speed: 0.8, size: 4, opacity: 0.8, direction: "up", intensity: 0.7, color: "#60a5fa", layerOrder: 2 },
  },
  {
    type: "golden-particles",
    label: "Golden Particles",
    description: "Warm glowing gold embers ideal for New Year or Diwali.",
    fields: ["density", "speed", "size", "opacity", "direction", "intensity", "color", "layerOrder"],
    directions: ["up", "down", "drift"],
    defaults: { density: 55, speed: 0.8, size: 4.5, opacity: 0.85, direction: "up", intensity: 1, color: "#f5c451", layerOrder: 2 },
  },
  {
    type: "confetti",
    label: "Confetti",
    description: "Tumbling celebratory confetti strips for launches and milestones.",
    fields: ["density", "speed", "size", "opacity", "color", "layerOrder"],
    defaults: { density: 65, speed: 1, size: 8, opacity: 0.9, color: "", layerOrder: 3 },
  },
  {
    type: "fireworks",
    label: "Fireworks",
    description: "Canvas bursts with capped spark counts for smooth performance.",
    fields: ["intensity", "speed", "size", "opacity", "color", "layerOrder"],
    defaults: { intensity: 0.85, speed: 1, size: 2.4, opacity: 0.85, color: "", layerOrder: 4 },
  },
  {
    type: "sparkles",
    label: "Stars & Sparkles",
    description: "Twinkling CSS starfield overlay with minimal CPU cost.",
    fields: ["density", "speed", "size", "opacity", "color", "layerOrder"],
    defaults: { density: 22, speed: 1, size: 14, opacity: 0.85, color: "#fde68a", layerOrder: 2 },
  },
  {
    type: "floating-decorations",
    label: "Floating Decorations",
    description: "Floating geometric glyphs or a reused uploaded image/SVG.",
    fields: ["density", "speed", "size", "opacity", "color", "assetUrl", "layerOrder"],
    defaults: { density: 8, speed: 0.8, size: 32, opacity: 0.85, color: "#f5c451", assetUrl: "", layerOrder: 3 },
  },
  {
    type: "custom-overlay",
    label: "Custom Image / SVG Overlay",
    description: "Anchor an uploaded SVG, PNG, WebP, or Lottie JSON decoration.",
    fields: ["assetUrl", "width", "height", "position", "opacity", "rotation", "animationType", "animationDuration", "animationDelay", "layerOrder"],
    defaults: {
      assetUrl: "",
      width: 180,
      height: 180,
      position: "top-right",
      opacity: 0.9,
      rotation: 0,
      animationType: "float",
      animationDuration: 6,
      animationDelay: 0,
      layerOrder: 5,
    },
  },
  {
    type: "fairy-lights",
    label: "Fairy Lights Garland",
    description: "Minimalist twinkling holiday bulbs draped beneath the navbar.",
    fields: ["density", "speed", "size", "opacity", "color", "layerOrder"],
    defaults: { density: 18, speed: 1, size: 6.5, opacity: 0.92, color: "", layerOrder: 6 },
  },
  {
    type: "santa-sleigh",
    label: "Santa Sleigh Glide",
    description: "Sleek SVG Santa & reindeer gliding gently across the upper sky.",
    fields: ["assetUrl", "width", "speed", "opacity", "intensity", "layerOrder"],
    defaults: {
      assetUrl: "/experience-assets/achaia-xmas-sleigh.svg",
      width: 220,
      speed: 0.95,
      opacity: 0.9,
      intensity: 0.8,
      layerOrder: 4,
    },
  },
];

export const EFFECT_PRESETS = {
  subtle: {
    label: "Subtle",
    description: "Low density, softer opacity, calm motion.",
    multiplier: { density: 0.55, speed: 0.7, opacity: 0.55, intensity: 0.6 },
  },
  balanced: {
    label: "Balanced",
    description: "Recommended default for most campaigns.",
    multiplier: { density: 1, speed: 1, opacity: 0.85, intensity: 0.9 },
  },
  festive: {
    label: "Festive",
    description: "Richer visuals with brighter glow and energy.",
    multiplier: { density: 1.45, speed: 1.2, opacity: 0.98, intensity: 1.25 },
  },
};

export const PUBLIC_SITE_PAGES = [
  { path: "/", label: "Homepage (/)" },
  { path: "/services", label: "Services Overview (/services)" },
  { path: "/services/shopify", label: "Shopify Services (/services/shopify)" },
  { path: "/services/erp", label: "ERP Services (/services/erp)" },
  { path: "/services/apps", label: "Apps Services (/services/apps)" },
  { path: "/services/ai-automation", label: "AI Automation (/services/ai-automation)" },
  { path: "/about", label: "About Us (/about)" },
  { path: "/work", label: "Work / Portfolio (/work)" },
  { path: "/products", label: "Products (/products)" },
  { path: "/blog", label: "Blog Listing (/blog)" },
  { path: "/contact", label: "Contact (/contact)" },
  { path: "/cyp", label: "Cost Your Project (/cyp)" },
  { path: "/join-our-team", label: "Join Our Team (/join-our-team)" },
];

export const OVERLAY_POSITIONS = [
  { value: "top-left", label: "Top Left" },
  { value: "top-center", label: "Top Center" },
  { value: "top-right", label: "Top Right" },
  { value: "center", label: "Center" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "bottom-center", label: "Bottom Center" },
  { value: "bottom-right", label: "Bottom Right" },
];

export const GREETING_POSITIONS = [
  { value: "center-modal", label: "Centered Pop-up (Once per visit)" },
  { value: "top-banner", label: "Compact Top Banner" },
  { value: "top-left", label: "Top Left Card" },
  { value: "top-right", label: "Top Right Card" },
  { value: "bottom-left", label: "Bottom Left Card" },
  { value: "bottom-center", label: "Bottom Center Banner" },
];

export const OVERLAY_ANIMATIONS = [
  { value: "none", label: "Static (None)" },
  { value: "float", label: "Gentle Float" },
  { value: "pulse", label: "Soft Pulse" },
  { value: "sway", label: "Pendulum Sway" },
  { value: "spin", label: "Slow Spin" },
];

export function applyPresetToEffect(effect, presetKey) {
  const preset = EFFECT_PRESETS[presetKey];
  const def = EFFECT_REGISTRY.find((r) => r.type === effect.type);
  if (!preset || !def) return effect;
  const m = preset.multiplier;
  const next = { ...effect };
  if (def.fields.includes("density")) {
    next.density = Math.max(4, Math.min(160, Math.round((def.defaults.density || 40) * m.density)));
  }
  if (def.fields.includes("speed")) {
    next.speed = Number(Math.max(0.25, Math.min(3, (def.defaults.speed || 1) * m.speed)).toFixed(2));
  }
  if (def.fields.includes("opacity")) {
    next.opacity = Number(Math.max(0.15, Math.min(1, (def.defaults.opacity || 0.85) * m.opacity)).toFixed(2));
  }
  if (def.fields.includes("intensity")) {
    next.intensity = Number(Math.max(0.25, Math.min(1.5, (def.defaults.intensity || 0.85) * m.intensity)).toFixed(2));
  }
  return next;
}

export function createEffectInstance(type, overrides = {}) {
  const def = EFFECT_REGISTRY.find((r) => r.type === type);
  const base = def ? { ...def.defaults } : {};
  return {
    id: `${type}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    enabled: true,
    ...base,
    ...overrides,
  };
}

export function createDefaultExperience(themeKey = "new-year") {
  const theme = THEME_REGISTRY[themeKey] || THEME_REGISTRY.custom;
  return {
    name: "",
    slug: "",
    description: "",
    category: theme.category,
    theme: themeKey,
    thumbnail_url: "",
    status: "draft",
    priority: 10,
    timezone: DEFAULT_TIMEZONE,
    starts_at: "",
    ends_at: "",
    configuration: {
      accentColor: theme.accentColor,
      preset: "balanced",
      effects: theme.defaultEffects.map((eff) => createEffectInstance(eff.type, eff)),
      greeting: { ...theme.defaultGreeting },
    },
    targeting: {
      pagesMode: "all",
      selectedPages: ["/"],
      devices: {
        desktop: true,
        tablet: true,
        mobile: true,
      },
      layerOpacity: 1,
      layerPosition: "below-ui",
    },
  };
}

/**
 * Computes the effective runtime status for display in the Experience Studio UI.
 */
export function getEffectiveStatus(exp, nowMs = Date.now()) {
  if (!exp) return "draft";
  if (exp.status === "archived") return "archived";
  if (exp.status === "draft") return "draft";

  const startMs = exp.starts_at ? Date.parse(exp.starts_at) : null;
  const endMs = exp.ends_at ? Date.parse(exp.ends_at) : null;

  if (endMs && Number.isFinite(endMs) && nowMs >= endMs) return "expired";
  if (startMs && Number.isFinite(startMs) && nowMs < startMs) return "scheduled";
  return "active";
}

export function formatInTimezone(isoString, timezone = DEFAULT_TIMEZONE) {
  if (!isoString) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: timezone || DEFAULT_TIMEZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return new Date(isoString).toLocaleString();
  }
}

/**
 * Convert a UTC ISO timestamp to `YYYY-MM-DD` and `HH:mm` in a given IANA timezone.
 */
export function isoToDateAndTime(isoString, timezone = DEFAULT_TIMEZONE) {
  if (!isoString) return { date: "", time: "" };
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return { date: "", time: "" };
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone || DEFAULT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = Object.fromEntries(fmt.formatToParts(d).map((p) => [p.type, p.value]));
    const hour = parts.hour === "24" ? "00" : parts.hour;
    return {
      date: `${parts.year}-${parts.month}-${parts.day}`,
      time: `${hour}:${parts.minute}`,
    };
  } catch {
    return { date: "", time: "" };
  }
}

/**
 * Convert a local date (`YYYY-MM-DD`) and time (`HH:mm`) interpreted in `timezone`
 * into a canonical UTC ISO string.
 */
export function dateAndTimeToIso(dateStr, timeStr, timezone = DEFAULT_TIMEZONE) {
  if (!dateStr) return null;
  const safeTime = timeStr || "00:00";
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = safeTime.split(":").map(Number);
  if (![y, m, d, hh, mm].every(Number.isFinite)) return null;

  // Approximate in UTC then adjust by the timezone's offset at that instant.
  const utcGuess = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
  try {
    const tzName = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone || DEFAULT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(utcGuess);
    const p = Object.fromEntries(tzName.map((part) => [part.type, part.value]));
    const hour = p.hour === "24" ? "00" : p.hour;
    const asTzUtc = Date.UTC(
      Number(p.year),
      Number(p.month) - 1,
      Number(p.day),
      Number(hour),
      Number(p.minute),
      Number(p.second)
    );
    const offsetMs = asTzUtc - utcGuess.getTime();
    return new Date(utcGuess.getTime() - offsetMs).toISOString();
  } catch {
    return utcGuess.toISOString();
  }
}

