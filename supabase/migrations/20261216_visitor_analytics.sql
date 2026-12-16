-- ============================================================================
-- YETHINDRA.EDITOR — Supabase Production Schema & RLS Migration
-- Tables: site_content, analytics_visitors, analytics_sessions, analytics_page_views
-- Run in Supabase SQL Editor (Dashboard -> SQL Editor) or via Supabase CLI.
-- ============================================================================

-- 1. Portfolio CMS Content Storage (Admin-editable videos, services, site copy)
CREATE TABLE IF NOT EXISTS public.site_content (
  content_key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Privacy-Conscious Anonymous Unique Visitors
-- Stores only random browser identifier and timestamps (no PII or passwords).
CREATE TABLE IF NOT EXISTS public.analytics_visitors (
  visitor_id TEXT PRIMARY KEY,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  visit_count INTEGER NOT NULL DEFAULT 1,
  last_page TEXT NOT NULL DEFAULT '/'
);

CREATE INDEX IF NOT EXISTS idx_analytics_visitors_first_seen
  ON public.analytics_visitors (first_seen_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_visitors_last_seen
  ON public.analytics_visitors (last_seen_at DESC);

-- 3. Visit Sessions (prevents page refreshes from inflating unique/total visitor counts)
CREATE TABLE IF NOT EXISTS public.analytics_sessions (
  session_id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL REFERENCES public.analytics_visitors(visitor_id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  landing_page TEXT NOT NULL DEFAULT '/',
  page_views INTEGER NOT NULL DEFAULT 1,
  is_returning BOOLEAN NOT NULL DEFAULT FALSE,
  referrer_host TEXT NOT NULL DEFAULT '',
  device_type TEXT NOT NULL DEFAULT 'desktop'
);

CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started_at
  ON public.analytics_sessions (started_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_sessions_visitor_id
  ON public.analytics_sessions (visitor_id);

-- 4. Page Views Ledger
CREATE TABLE IF NOT EXISTS public.analytics_page_views (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES public.analytics_sessions(session_id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL REFERENCES public.analytics_visitors(visitor_id) ON DELETE CASCADE,
  page_path TEXT NOT NULL DEFAULT '/',
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_returning BOOLEAN NOT NULL DEFAULT FALSE,
  device_type TEXT NOT NULL DEFAULT 'desktop',
  referrer_host TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_analytics_page_views_viewed_at
  ON public.analytics_page_views (viewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_page_views_page_path
  ON public.analytics_page_views (page_path);

CREATE INDEX IF NOT EXISTS idx_analytics_page_views_session_page
  ON public.analytics_page_views (session_id, page_path, viewed_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Locks down all tables against direct browser access via Supabase anon/authenticated keys.
-- Only the Next.js server using SUPABASE_SERVICE_ROLE_KEY bypasses RLS.
-- ============================================================================
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_page_views ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.site_content FROM anon, authenticated;
REVOKE ALL ON public.analytics_visitors FROM anon, authenticated;
REVOKE ALL ON public.analytics_sessions FROM anon, authenticated;
REVOKE ALL ON public.analytics_page_views FROM anon, authenticated;
