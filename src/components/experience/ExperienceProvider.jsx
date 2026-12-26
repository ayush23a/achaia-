import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient.js";
import {
  getDeviceCategory,
  matchesDeviceTargeting,
  matchesPageTargeting,
} from "./experienceSchema.js";
import ExperienceRenderer from "./ExperienceRenderer.jsx";

const ACTIVE_CHECK_INTERVAL_MS = 60 * 1000; // Re-verify expiry every 60s

const DEV_CHRISTMAS_DEMO = {
  id: "dev-demo-christmas-2026",
  name: "Christmas 2026 — Achaia Doodle",
  category: "christmas",
  theme: "christmas",
  configuration: {
    accentColor: "#f5c451",
    effects: [
      { id: "xmas-snow", type: "snowfall", enabled: true, density: 62, speed: 0.85, size: 3.6, opacity: 0.78, direction: "down-right", color: "#f5f5f3", layerOrder: 1 },
      { id: "xmas-sparkles", type: "sparkles", enabled: true, density: 16, speed: 0.75, size: 11, opacity: 0.65, color: "#fde68a", layerOrder: 2 },
      { id: "xmas-sleigh", type: "santa-sleigh", enabled: true, speed: 0.9, width: 210, opacity: 0.9, intensity: 0.75, assetUrl: "/experience-assets/achaia-xmas-sleigh.svg", layerOrder: 4 },
      { id: "xmas-corner", type: "custom-overlay", enabled: true, assetUrl: "/experience-assets/achaia-xmas-gift-corner.svg", width: 136, height: 136, position: "bottom-left", opacity: 0.88, rotation: 0, animationType: "none", animationDuration: 6, animationDelay: 0, layerOrder: 5 },
      { id: "xmas-lights", type: "fairy-lights", enabled: true, density: 18, speed: 0.85, size: 6, opacity: 0.86, color: "", layerOrder: 6 },
    ],
    greeting: {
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
  targeting: {
    pagesMode: "all",
    devices: { desktop: true, tablet: true, mobile: true },
    layerOpacity: 1,
    layerPosition: "below-ui",
  },
};

function isWithinSchedule(exp, nowMs = Date.now()) {
  if (!exp) return false;
  if (exp.starts_at) {
    const startMs = Date.parse(exp.starts_at);
    if (Number.isFinite(startMs) && nowMs < startMs) return false;
  }
  if (exp.ends_at) {
    const endMs = Date.parse(exp.ends_at);
    if (Number.isFinite(endMs) && nowMs >= endMs) return false;
  }
  return true;
}

export default function ExperienceProvider() {
  const location = useLocation();
  const [activeExperience, setActiveExperience] = useState(null);
  const [previewOptions, setPreviewOptions] = useState({
    isPreview: false,
    showEffects: true,
    showGreeting: true,
  });
  const [device, setDevice] = useState(() =>
    typeof window !== "undefined" ? getDeviceCategory(window.innerWidth) : "desktop"
  );

  // Track viewport device category
  useEffect(() => {
    const handleResize = () => setDevice(getDeviceCategory(window.innerWidth));
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Live preview & active experience resolver
  useEffect(() => {
    let mounted = true;
    const params = new URLSearchParams(location.search);
    const previewToken = params.get("experience_preview");
    const isLiveStudio = params.get("experience_studio_preview") === "1";
    const devDemo = import.meta.env.DEV ? params.get("demo") : null;

    // Mode 0 (Local Dev Only): handled synchronously during render below
    if (devDemo === "christmas") {
      return undefined;
    }

    // Mode 1: In-editor Live Preview Studio iframe (receives unsaved draft via postMessage)
    if (isLiveStudio) {
      const handleMessage = (event) => {
        const data = event?.data;
        if (!data || data.type !== "ACHAIA_EXPERIENCE_PREVIEW_UPDATE") return;
        if (!mounted) return;
        setActiveExperience(data.experience || null);
        setPreviewOptions({
          isPreview: true,
          showEffects: data.showEffects !== false,
          showGreeting: data.showGreeting !== false,
        });
      };

      window.addEventListener("message", handleMessage);
      // Announce readiness to parent admin frame
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "ACHAIA_EXPERIENCE_PREVIEW_READY" }, "*");
      }
      return () => {
        mounted = false;
        window.removeEventListener("message", handleMessage);
      };
    }

    // Mode 2: Secure expiring preview link (?experience_preview=<token>)
    if (previewToken && supabase) {
      supabase
        .rpc("get_preview_experience", { p_token: previewToken })
        .then(({ data, error }) => {
          if (!mounted) return;
          if (!error && data) {
            setActiveExperience(data);
            setPreviewOptions({
              isPreview: true,
              showEffects: true,
              showGreeting: true,
            });
          } else {
            setActiveExperience(null);
          }
        })
        .catch(() => {
          if (mounted) setActiveExperience(null);
        });
      return () => {
        mounted = false;
      };
    }

    // Mode 3: Normal public website visitor — fetch ONLY active published experience via RPC
    if (!supabase) return undefined;

    const fetchActive = async () => {
      try {
        const { data, error } = await supabase.rpc("get_active_experience");
        if (!mounted) return;
        if (error || !data) {
          setActiveExperience(null);
          return;
        }
        setActiveExperience(isWithinSchedule(data) ? data : null);
        setPreviewOptions({ isPreview: false, showEffects: true, showGreeting: true });
      } catch {
        if (mounted) setActiveExperience(null);
      }
    };

    fetchActive();
    const timer = window.setInterval(fetchActive, ACTIVE_CHECK_INTERVAL_MS);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [location.search]);

  const isDevChristmasDemo =
    import.meta.env.DEV &&
    new URLSearchParams(location.search).get("demo") === "christmas";

  const resolvedExperience = isDevChristmasDemo ? DEV_CHRISTMAS_DEMO : activeExperience;
  const resolvedPreview = isDevChristmasDemo ? true : previewOptions.isPreview;

  if (!resolvedExperience) return null;

  // In live preview mode, show even if page/device rules would hide it unless explicitly toggled off
  const skipTargetCheck =
    isDevChristmasDemo ||
    (previewOptions.isPreview && location.search.includes("experience_studio_preview=1"));
  if (!skipTargetCheck) {
    if (!isWithinSchedule(resolvedExperience)) return null;
    if (!matchesPageTargeting(resolvedExperience.targeting, location.pathname)) return null;
    if (!matchesDeviceTargeting(resolvedExperience.targeting, device)) return null;
  }

  return (
    <ExperienceRenderer
      experience={resolvedExperience}
      showEffects={isDevChristmasDemo ? true : previewOptions.showEffects}
      showGreeting={isDevChristmasDemo ? true : previewOptions.showGreeting}
      isPreview={resolvedPreview}
    />
  );
}

