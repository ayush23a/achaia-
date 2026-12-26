-- Achaia Labs — Christmas 2026 Google-Doodle Experience Seed
-- Run this in the Supabase SQL Editor AFTER running experience_studio_schema.sql.
-- Safe to re-run (uses ON CONFLICT (slug) DO UPDATE).

insert into public.experiences (
  name,
  slug,
  description,
  category,
  theme,
  thumbnail_url,
  status,
  priority,
  timezone,
  starts_at,
  ends_at,
  published_at,
  configuration,
  targeting
)
values (
  'Christmas 2026 — Achaia Doodle',
  'christmas-2026-doodle',
  'Google-Doodle-inspired holiday takeover featuring the geometric Achaia "A" Christmas tree emblem, architectural fairy-light garland, gliding Santa sleigh, soft layered snowfall, and a bottom-left pine & gift corner illustration. Zero audio.',
  'christmas',
  'christmas',
  '/experience-assets/achaia-xmas-doodle-tree.svg',
  'published',
  100,
  'Asia/Kolkata',
  '2026-12-24T18:30:00Z', -- 25 Dec 2026, 00:00 IST
  '2026-12-27T18:29:00Z', -- 27 Dec 2026, 23:59 IST
  now(),
  jsonb_build_object(
    'accentColor', '#f5c451',
    'preset', 'balanced',
    'effects', jsonb_build_array(
      jsonb_build_object(
        'id', 'xmas-snow',
        'type', 'snowfall',
        'enabled', true,
        'density', 62,
        'speed', 0.85,
        'size', 3.6,
        'opacity', 0.78,
        'direction', 'down-right',
        'color', '#f5f5f3',
        'layerOrder', 1
      ),
      jsonb_build_object(
        'id', 'xmas-sparkles',
        'type', 'sparkles',
        'enabled', true,
        'density', 16,
        'speed', 0.75,
        'size', 11,
        'opacity', 0.65,
        'color', '#fde68a',
        'layerOrder', 2
      ),
      jsonb_build_object(
        'id', 'xmas-sleigh',
        'type', 'santa-sleigh',
        'enabled', true,
        'speed', 0.9,
        'width', 210,
        'opacity', 0.9,
        'intensity', 0.75,
        'assetUrl', '/experience-assets/achaia-xmas-sleigh.svg',
        'layerOrder', 4
      ),
      jsonb_build_object(
        'id', 'xmas-corner',
        'type', 'custom-overlay',
        'enabled', true,
        'assetUrl', '/experience-assets/achaia-xmas-gift-corner.svg',
        'width', 136,
        'height', 136,
        'position', 'bottom-left',
        'opacity', 0.88,
        'rotation', 0,
        'animationType', 'none',
        'animationDuration', 6,
        'animationDelay', 0,
        'layerOrder', 5
      ),
      jsonb_build_object(
        'id', 'xmas-lights',
        'type', 'fairy-lights',
        'enabled', true,
        'density', 18,
        'speed', 0.85,
        'size', 6,
        'opacity', 0.86,
        'color', '',
        'layerOrder', 6
      )
    ),
    'greeting', jsonb_build_object(
      'enabled', true,
      'badge', 'Achaia Labs Holiday Doodle · 2026',
      'doodleUrl', '/experience-assets/achaia-xmas-doodle-tree.svg',
      'bannerUrl', '/experience-assets/achaia-xmas-card-banner.svg',
      'cardImageUrl', '/experience-assets/achaia-xmas-greeting-card.jpg',
      'headline', 'Merry Christmas from Achaia Labs.',
      'message', 'Wishing you warmth, joy, and remarkable software in the year ahead.',
      'ctaLabel', 'Build With Us',
      'ctaUrl', '/contact',
      'position', 'center-modal'
    )
  ),
  jsonb_build_object(
    'pagesMode', 'all',
    'selectedPages', jsonb_build_array('/'),
    'devices', jsonb_build_object('desktop', true, 'tablet', true, 'mobile', true),
    'layerOpacity', 1,
    'layerPosition', 'below-ui'
  )
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  thumbnail_url = excluded.thumbnail_url,
  status = excluded.status,
  priority = excluded.priority,
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  configuration = excluded.configuration,
  targeting = excluded.targeting,
  updated_at = now();

