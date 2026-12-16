import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { UserRole } from "./auth";

export interface VisitorRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface VisitorSummary {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt: string;
}

export class DuplicateEmailError extends Error {
  constructor() {
    super("An account with this email already exists.");
    this.name = "DuplicateEmailError";
  }
}

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

export type DbDriver = "supabase" | "turso" | "sqlite";

export function resolveDriver(): DbDriver {
  if (
    process.env.SUPABASE_URL?.trim() &&
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  ) {
    return "supabase";
  }
  if (
    process.env.TURSO_DATABASE_URL?.trim() &&
    process.env.TURSO_AUTH_TOKEN?.trim()
  ) {
    return "turso";
  }
  if (process.env.VERCEL === "1") {
    throw new DatabaseConfigurationError(
      "Database is not configured for serverless deployment. Set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY (or TURSO_DATABASE_URL & TURSO_AUTH_TOKEN) in environment variables."
    );
  }
  return "sqlite";
}

// ============================================================================
// LOCAL SQLITE DRIVER (Built-in node:sqlite, persisted in data/visitors.db)
// ============================================================================
let sqliteInstance: DatabaseSync | null = null;

export function getSqliteDb(): DatabaseSync {
  if (sqliteInstance) return sqliteInstance;

  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "visitors.db");
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS visitors (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'visitor',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_content (
      content_key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_visitors (
      visitor_id TEXT PRIMARY KEY,
      first_seen_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      visit_count INTEGER NOT NULL DEFAULT 1,
      last_page TEXT NOT NULL DEFAULT '/'
    );

    CREATE TABLE IF NOT EXISTS analytics_sessions (
      session_id TEXT PRIMARY KEY,
      visitor_id TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_activity_at TEXT NOT NULL,
      landing_page TEXT NOT NULL DEFAULT '/',
      page_views INTEGER NOT NULL DEFAULT 1,
      is_returning INTEGER NOT NULL DEFAULT 0,
      referrer_host TEXT NOT NULL DEFAULT '',
      device_type TEXT NOT NULL DEFAULT 'desktop'
    );

    CREATE TABLE IF NOT EXISTS analytics_page_views (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      page_path TEXT NOT NULL DEFAULT '/',
      viewed_at TEXT NOT NULL,
      is_returning INTEGER NOT NULL DEFAULT 0,
      device_type TEXT NOT NULL DEFAULT 'desktop',
      referrer_host TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started_at
      ON analytics_sessions (started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_page_views_viewed_at
      ON analytics_page_views (viewed_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_page_views_session_page
      ON analytics_page_views (session_id, page_path, viewed_at DESC);
  `);

  // Safe migration for existing databases created prior to the role column
  const cols = db.prepare("PRAGMA table_info(visitors)").all();
  const hasRoleCol = cols.some((c) => String(c.name) === "role");
  if (!hasRoleCol) {
    db.exec(
      "ALTER TABLE visitors ADD COLUMN role TEXT NOT NULL DEFAULT 'visitor';"
    );
  }

  sqliteInstance = db;
  return db;
}

function mapRow(row: Record<string, unknown>): VisitorRecord {
  return {
    id: String(row.id ?? ""),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    role: row.role === "admin" ? "admin" : "visitor",
    passwordHash: String(row.password_hash ?? ""),
    createdAt: String(row.created_at ?? ""),
    lastLoginAt: String(row.last_login_at ?? ""),
  };
}

function mapSummary(row: Record<string, unknown>): VisitorSummary {
  return {
    id: String(row.id ?? ""),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    role: row.role === "admin" ? "admin" : "visitor",
    createdAt: String(row.created_at ?? ""),
    lastLoginAt: String(row.last_login_at ?? ""),
  };
}

// ============================================================================
// TURSO LIBSQL HTTP DRIVER
// ============================================================================
let tursoTableReady = false;

function getTursoHttpUrl(): string {
  const raw = process.env.TURSO_DATABASE_URL!.trim();
  return raw.replace(/^libsql:\/\//i, "https://").replace(/\/+$/, "");
}

export async function tursoExecute(
  sql: string,
  args: Array<string | number | null> = []
) {
  const endpoint = `${getTursoHttpUrl()}/v2/pipeline`;
  const token = process.env.TURSO_AUTH_TOKEN!.trim();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [
        {
          type: "execute",
          stmt: {
            sql,
            args: args.map((val) =>
              val === null
                ? { type: "null", value: null }
                : typeof val === "number"
                  ? { type: "integer", value: String(val) }
                  : { type: "text", value: val }
            ),
          },
        },
        { type: "close" },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Turso HTTP error ${res.status}`);
  }

  const data = (await res.json()) as {
    results?: Array<{
      type: string;
      error?: { message?: string };
      response?: {
        result?: {
          cols?: Array<{ name: string }>;
          rows?: Array<Array<{ value: string | null }>>;
        };
      };
    }>;
  };

  const first = data.results?.[0];
  if (first?.type === "error") {
    throw new Error(first.error?.message || "Turso query error");
  }

  const cols = first?.response?.result?.cols ?? [];
  const rows = first?.response?.result?.rows ?? [];

  return rows.map((row) => {
    const obj: Record<string, unknown> = {};
    cols.forEach((col, i) => {
      obj[col.name] = row[i]?.value ?? null;
    });
    return obj;
  });
}

export async function ensureTursoTables(): Promise<void> {
  if (tursoTableReady) return;
  await tursoExecute(`
    CREATE TABLE IF NOT EXISTS visitors (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'visitor',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL
    )
  `);
  await tursoExecute(`
    CREATE TABLE IF NOT EXISTS site_content (
      content_key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  await tursoExecute(`
    CREATE TABLE IF NOT EXISTS analytics_visitors (
      visitor_id TEXT PRIMARY KEY,
      first_seen_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      visit_count INTEGER NOT NULL DEFAULT 1,
      last_page TEXT NOT NULL DEFAULT '/'
    )
  `);
  await tursoExecute(`
    CREATE TABLE IF NOT EXISTS analytics_sessions (
      session_id TEXT PRIMARY KEY,
      visitor_id TEXT NOT NULL,
      started_at TEXT NOT NULL,
      last_activity_at TEXT NOT NULL,
      landing_page TEXT NOT NULL DEFAULT '/',
      page_views INTEGER NOT NULL DEFAULT 1,
      is_returning INTEGER NOT NULL DEFAULT 0,
      referrer_host TEXT NOT NULL DEFAULT '',
      device_type TEXT NOT NULL DEFAULT 'desktop'
    )
  `);
  await tursoExecute(`
    CREATE TABLE IF NOT EXISTS analytics_page_views (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      page_path TEXT NOT NULL DEFAULT '/',
      viewed_at TEXT NOT NULL,
      is_returning INTEGER NOT NULL DEFAULT 0,
      device_type TEXT NOT NULL DEFAULT 'desktop',
      referrer_host TEXT NOT NULL DEFAULT ''
    )
  `);
  tursoTableReady = true;
}

// ============================================================================
// SUPABASE REST DRIVER
// ============================================================================
export function getSupabaseConfig() {
  return {
    url: process.env.SUPABASE_URL!.trim().replace(/\/+$/, ""),
    key: process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
  };
}

// ============================================================================
// VISITOR REPOSITORY API
// ============================================================================
export async function findVisitorByEmail(
  email: string
): Promise<VisitorRecord | null> {
  const normalized = email.trim().toLowerCase();
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    const row = db
      .prepare(
        "SELECT id, full_name, email, role, password_hash, created_at, last_login_at FROM visitors WHERE email = ? LIMIT 1"
      )
      .get(normalized);
    return row ? mapRow(row) : null;
  }

  if (driver === "turso") {
    await ensureTursoTables();
    const rows = await tursoExecute(
      "SELECT id, full_name, email, role, password_hash, created_at, last_login_at FROM visitors WHERE email = ? LIMIT 1",
      [normalized]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  const { url, key } = getSupabaseConfig();
  const res = await fetch(
    `${url}/rest/v1/visitors?email=eq.${encodeURIComponent(normalized)}&select=id,full_name,email,role,password_hash,created_at,last_login_at&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    }
  );
  if (!res.ok) {
    throw new Error(`Supabase query failed with status ${res.status}`);
  }
  const rows = (await res.json()) as Array<Record<string, unknown>>;
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function createVisitor(input: {
  fullName: string;
  email: string;
  passwordHash: string;
}): Promise<VisitorRecord> {
  const now = new Date().toISOString();
  // Always enforce visitor role for registration (admin cannot be registered publicly)
  const record: VisitorRecord = {
    id: crypto.randomUUID(),
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    role: "visitor",
    passwordHash: input.passwordHash,
    createdAt: now,
    lastLoginAt: now,
  };

  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    try {
      db.prepare(
        "INSERT INTO visitors (id, full_name, email, role, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).run(
        record.id,
        record.fullName,
        record.email,
        record.role,
        record.passwordHash,
        record.createdAt,
        record.lastLoginAt
      );
      return record;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (/UNIQUE constraint failed/i.test(msg)) {
        throw new DuplicateEmailError();
      }
      throw err;
    }
  }

  if (driver === "turso") {
    await ensureTursoTables();
    try {
      await tursoExecute(
        "INSERT INTO visitors (id, full_name, email, role, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          record.id,
          record.fullName,
          record.email,
          record.role,
          record.passwordHash,
          record.createdAt,
          record.lastLoginAt,
        ]
      );
      return record;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (/UNIQUE constraint failed/i.test(msg)) {
        throw new DuplicateEmailError();
      }
      throw err;
    }
  }

  const { url, key } = getSupabaseConfig();
  const res = await fetch(`${url}/rest/v1/visitors`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      id: record.id,
      full_name: record.fullName,
      email: record.email,
      role: record.role,
      password_hash: record.passwordHash,
      created_at: record.createdAt,
      last_login_at: record.lastLoginAt,
    }),
  });

  if (res.status === 409) {
    throw new DuplicateEmailError();
  }
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    if (/23505|duplicate key/i.test(errBody)) {
      throw new DuplicateEmailError();
    }
    throw new Error(`Supabase insert failed with status ${res.status}`);
  }

  return record;
}

export async function updateLastLogin(id: string): Promise<void> {
  const now = new Date().toISOString();
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    db.prepare("UPDATE visitors SET last_login_at = ? WHERE id = ?").run(
      now,
      id
    );
    return;
  }

  if (driver === "turso") {
    await ensureTursoTables();
    await tursoExecute("UPDATE visitors SET last_login_at = ? WHERE id = ?", [
      now,
      id,
    ]);
    return;
  }

  const { url, key } = getSupabaseConfig();
  await fetch(
    `${url}/rest/v1/visitors?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ last_login_at: now }),
    }
  );
}

export async function listVisitors(): Promise<VisitorSummary[]> {
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    const rows = db
      .prepare(
        "SELECT id, full_name, email, role, created_at, last_login_at FROM visitors ORDER BY created_at DESC LIMIT 200"
      )
      .all();
    return rows.map(mapSummary);
  }

  if (driver === "turso") {
    await ensureTursoTables();
    const rows = await tursoExecute(
      "SELECT id, full_name, email, role, created_at, last_login_at FROM visitors ORDER BY created_at DESC LIMIT 200"
    );
    return rows.map(mapSummary);
  }

  const { url, key } = getSupabaseConfig();
  const res = await fetch(
    `${url}/rest/v1/visitors?select=id,full_name,email,role,created_at,last_login_at&order=created_at.desc&limit=200`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    }
  );
  if (!res.ok) {
    throw new Error(`Supabase query failed with status ${res.status}`);
  }
  const rows = (await res.json()) as Array<Record<string, unknown>>;
  return rows.map(mapSummary);
}

// ============================================================================
// SITE CONTENT CMS REPOSITORY API
// ============================================================================
export async function readStoredContentJson(
  contentKey: string
): Promise<string | null> {
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    const row = db
      .prepare("SELECT value_json FROM site_content WHERE content_key = ? LIMIT 1")
      .get(contentKey);
    return row?.value_json ? String(row.value_json) : null;
  }

  if (driver === "turso") {
    await ensureTursoTables();
    const rows = await tursoExecute(
      "SELECT value_json FROM site_content WHERE content_key = ? LIMIT 1",
      [contentKey]
    );
    return rows[0]?.value_json ? String(rows[0].value_json) : null;
  }

  const { url, key } = getSupabaseConfig();
  const res = await fetch(
    `${url}/rest/v1/site_content?content_key=eq.${encodeURIComponent(contentKey)}&select=value_json&limit=1`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<Record<string, unknown>>;
  return rows[0]?.value_json ? String(rows[0].value_json) : null;
}

export async function writeStoredContentJson(
  contentKey: string,
  valueJson: string
): Promise<void> {
  const now = new Date().toISOString();
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    db.prepare(
      `INSERT INTO site_content (content_key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(content_key) DO UPDATE SET
         value_json = excluded.value_json,
         updated_at = excluded.updated_at`
    ).run(contentKey, valueJson, now);
    return;
  }

  if (driver === "turso") {
    await ensureTursoTables();
    await tursoExecute(
      `INSERT INTO site_content (content_key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(content_key) DO UPDATE SET
         value_json = excluded.value_json,
         updated_at = excluded.updated_at`,
      [contentKey, valueJson, now]
    );
    return;
  }

  const { url, key } = getSupabaseConfig();
  const res = await fetch(`${url}/rest/v1/site_content`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      content_key: contentKey,
      value_json: valueJson,
      updated_at: now,
    }),
  });

  if (!res.ok) {
    throw new Error(`Supabase content upsert failed with status ${res.status}`);
  }
}

export async function deleteStoredContentJson(
  contentKey: string
): Promise<void> {
  const driver = resolveDriver();

  if (driver === "sqlite") {
    const db = getSqliteDb();
    db.prepare("DELETE FROM site_content WHERE content_key = ?").run(contentKey);
    return;
  }

  if (driver === "turso") {
    await ensureTursoTables();
    await tursoExecute("DELETE FROM site_content WHERE content_key = ?", [
      contentKey,
    ]);
    return;
  }

  const { url, key } = getSupabaseConfig();
  await fetch(
    `${url}/rest/v1/site_content?content_key=eq.${encodeURIComponent(contentKey)}`,
    {
      method: "DELETE",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    }
  );
}
