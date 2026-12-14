/**
 * Server-side Supabase PostgREST client.
 * Reads credentials strictly from process.env — never hardcode URLs or keys in code.
 */

export type SupabaseTable =
  | 'products'
  | 'categories'
  | 'cms_state'
  | 'promotions'
  | 'testimonials'
  | 'media_assets'
  | 'orders'
  | 'contacts'
  | 'activity_logs'
  | 'admin_auth';

const ALLOWED_TABLES = new Set<SupabaseTable>([
  'products',
  'categories',
  'cms_state',
  'promotions',
  'testimonials',
  'media_assets',
  'orders',
  'contacts',
  'activity_logs',
  'admin_auth',
]);

export interface SupabaseConfig {
  restBaseUrl: string;
  apiKey: string;
  keyRole: 'service_role' | 'anon';
}

export interface SupabaseProbeResult {
  configured: boolean;
  ready: boolean;
  keyRole: 'service_role' | 'anon' | null;
  missingTables: string[];
  reason?: string;
}

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^\[?::1\]?$/,
  /^0\.0\.0\.0$/,
];

function isBlockedHostname(hostname: string): boolean {
  return PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
}

export function normalizeSupabaseRestUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || isBlockedHostname(parsed.hostname)) return null;

    // Strip any trailing slashes and ensure /rest/v1 suffix appears exactly once
    let cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (cleanPath.endsWith('/rest/v1')) {
      cleanPath = cleanPath.slice(0, -'/rest/v1'.length);
    }
    cleanPath = cleanPath.replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}/rest/v1`;
  } catch {
    return null;
  }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim() || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() || '';
  const apiKey = serviceKey || anonKey;

  if (!rawUrl || !apiKey) return null;

  const restBaseUrl = normalizeSupabaseRestUrl(rawUrl);
  if (!restBaseUrl) return null;

  return {
    restBaseUrl,
    apiKey,
    keyRole: serviceKey ? 'service_role' : 'anon',
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function isSupabaseServiceRole(): boolean {
  const cfg = getSupabaseConfig();
  return cfg?.keyRole === 'service_role';
}

function buildHeaders(cfg: SupabaseConfig, extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: cfg.apiKey,
    Authorization: `Bearer ${cfg.apiKey}`,
    Accept: 'application/json',
    ...extra,
  };
}

function assertAllowedTable(table: SupabaseTable): void {
  if (!ALLOWED_TABLES.has(table)) {
    throw new Error(`Disallowed Supabase table: ${String(table)}`);
  }
}

function buildSafeTableUrl(
  cfg: SupabaseConfig,
  table: SupabaseTable,
  params?: Record<string, string>
): string {
  assertAllowedTable(table);
  const url = new URL(`${cfg.restBaseUrl}/${table}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

export class SupabaseRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'SupabaseRequestError';
    this.status = status;
    this.code = code;
  }
}

async function parseErrorBody(res: Response): Promise<{ message: string; code?: string }> {
  try {
    const json = (await res.json()) as { message?: string; error?: string; code?: string };
    return {
      message: json.message || json.error || `Supabase HTTP ${res.status}`,
      code: json.code,
    };
  } catch {
    return { message: `Supabase HTTP ${res.status}` };
  }
}

export async function probeSupabaseBackend(): Promise<SupabaseProbeResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      configured: false,
      ready: false,
      keyRole: null,
      missingTables: [],
      reason: 'SUPABASE_URL or SUPABASE_ANON_KEY is not set in environment.',
    };
  }

  const coreTables: Array<{ table: SupabaseTable; selectCol: string }> = [
    { table: 'products', selectCol: 'id' },
    { table: 'categories', selectCol: 'slug' },
    { table: 'cms_state', selectCol: 'key' },
  ];
  const missingTables: string[] = [];

  for (const { table, selectCol } of coreTables) {
    try {
      const url = buildSafeTableUrl(cfg, table, { select: selectCol, limit: '1' });
      const res = await fetch(url, {
        method: 'GET',
        headers: buildHeaders(cfg),
        signal: AbortSignal.timeout(7000),
      });
      if (res.status === 404) {
        missingTables.push(table);
      } else if (!res.ok) {
        const err = await parseErrorBody(res);
        if (err.code === 'PGRST205') {
          missingTables.push(table);
        } else {
          return {
            configured: true,
            ready: false,
            keyRole: cfg.keyRole,
            missingTables,
            reason: `${table}: ${err.message}`,
          };
        }
      }
    } catch (err) {
      return {
        configured: true,
        ready: false,
        keyRole: cfg.keyRole,
        missingTables,
        reason: (err as Error).message || 'Unable to reach Supabase endpoint.',
      };
    }
  }

  if (missingTables.length > 0) {
    return {
      configured: true,
      ready: false,
      keyRole: cfg.keyRole,
      missingTables,
      reason: `Missing required Supabase tables: ${missingTables.join(', ')}. Run supabase/schema.sql in the Supabase SQL Editor.`,
    };
  }

  return {
    configured: true,
    ready: true,
    keyRole: cfg.keyRole,
    missingTables: [],
  };
}

export async function sbSelect<T>(
  table: SupabaseTable,
  params: Record<string, string> = { select: '*' }
): Promise<T[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new SupabaseRequestError('Supabase is not configured.', 500);
  const url = buildSafeTableUrl(cfg, table, params);
  const res = await fetch(url, {
    method: 'GET',
    headers: buildHeaders(cfg),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const err = await parseErrorBody(res);
    throw new SupabaseRequestError(err.message, res.status, err.code);
  }
  const data = (await res.json()) as unknown;
  return Array.isArray(data) ? (data as T[]) : [];
}

export async function sbUpsert<T extends Record<string, unknown>>(
  table: SupabaseTable,
  rows: T | T[],
  onConflict: string
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new SupabaseRequestError('Supabase is not configured.', 500);
  const payload = Array.isArray(rows) ? rows : [rows];
  if (payload.length === 0) return;

  const url = buildSafeTableUrl(cfg, table, { on_conflict: onConflict });
  const res = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(cfg, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const err = await parseErrorBody(res);
    throw new SupabaseRequestError(err.message, res.status, err.code);
  }
}

export async function sbPatch<T extends Record<string, unknown>>(
  table: SupabaseTable,
  filterColumn: string,
  filterValue: string,
  updates: T
): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new SupabaseRequestError('Supabase is not configured.', 500);
  if (!/^[a-z0-9_]+$/i.test(filterColumn)) {
    throw new Error('Invalid filter column name.');
  }
  const url = buildSafeTableUrl(cfg, table, {
    [filterColumn]: `eq.${filterValue}`,
  });
  const res = await fetch(url, {
    method: 'PATCH',
    headers: buildHeaders(cfg, {
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    }),
    body: JSON.stringify(updates),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const err = await parseErrorBody(res);
    throw new SupabaseRequestError(err.message, res.status, err.code);
  }
  const data = (await res.json()) as unknown;
  return Array.isArray(data) && data.length > 0;
}

export async function sbDelete(
  table: SupabaseTable,
  filterColumn: string,
  filterValue: string
): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new SupabaseRequestError('Supabase is not configured.', 500);
  if (!/^[a-z0-9_]+$/i.test(filterColumn)) {
    throw new Error('Invalid filter column name.');
  }
  const url = buildSafeTableUrl(cfg, table, {
    [filterColumn]: `eq.${filterValue}`,
  });
  const res = await fetch(url, {
    method: 'DELETE',
    headers: buildHeaders(cfg, {
      Prefer: 'return=representation',
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const err = await parseErrorBody(res);
    throw new SupabaseRequestError(err.message, res.status, err.code);
  }
  const data = (await res.json()) as unknown;
  return Array.isArray(data) && data.length > 0;
}
