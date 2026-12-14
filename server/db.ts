import fs from 'fs';
import path from 'path';
import { MongoClient, type Db } from 'mongodb';
import type {
  ActivityLogEntry,
  CategoryMeta,
  CmsPage,
  ContactMessageInput,
  ContactRecord,
  CustomerSummary,
  DashboardStats,
  MediaAsset,
  OrderInput,
  OrderRecord,
  OrderStatus,
  Product,
  PromotionCampaign,
  SiteCmsState,
  TestimonialItem,
} from '../shared/types.js';
import { sanitizeRichHtml, sanitizeUrl } from '../shared/sanitize.js';
import {
  getDefaultAdminAuthState,
  isSessionActive,
  type AdminAuthState,
  type AdminSessionRecord,
} from './auth.js';
import { BUSINESS_EMAIL, PRODUCTS, WHATSAPP_NUMBER } from './catalog.js';
import {
  buildDefaultCategories,
  buildDefaultMediaAssets,
  buildDefaultPromotions,
  buildDefaultSiteCms,
  buildDefaultTestimonials,
} from './cmsDefaults.js';
import {
  isSupabaseServiceRole,
  probeSupabaseBackend,
  sbDelete,
  sbPatch,
  sbSelect,
  sbUpsert,
  type SupabaseProbeResult,
} from './supabase.js';

interface LocalStoreSchema {
  orders: OrderRecord[];
  contacts: ContactRecord[];
  products: Product[];
  categories: CategoryMeta[];
  cms: {
    published: SiteCmsState;
    draft: SiteCmsState;
  };
  promotions: PromotionCampaign[];
  testimonials: TestimonialItem[];
  media: MediaAsset[];
  activityLogs: ActivityLogEntry[];
  adminAuth: AdminAuthState;
}

const IS_VERCEL = Boolean(process.env.VERCEL);
const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
export const BUNDLED_UPLOADS_DIR = path.resolve(BUNDLED_DATA_DIR, 'uploads');
const DATA_DIR = IS_VERCEL ? path.resolve('/tmp', 'abtak-data') : BUNDLED_DATA_DIR;
const STORE_FILE = path.resolve(DATA_DIR, 'abtak-store.json');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

let mongoDb: Db | null = null;
let mongoClient: MongoClient | null = null;
let supabaseActive = false;
let supabaseFullAccess = false;

function ensureUploadDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  // On Vercel serverless, copy the bundled read-only store snapshot into writable /tmp on cold start
  if (IS_VERCEL && !fs.existsSync(STORE_FILE)) {
    const bundledStore = path.resolve(BUNDLED_DATA_DIR, 'abtak-store.json');
    if (fs.existsSync(bundledStore)) {
      fs.copyFileSync(bundledStore, STORE_FILE);
    }
  }
}

function buildInitialStore(): LocalStoreSchema {
  const defaultCms = buildDefaultSiteCms();
  return {
    orders: [],
    contacts: [],
    products: PRODUCTS.map((p) => ({
      ...p,
      published: p.published !== false,
      stockQuantity: p.stockQuantity ?? (p.inStock ? 25 : 0),
    })),
    categories: buildDefaultCategories(),
    cms: {
      published: structuredClone(defaultCms),
      draft: structuredClone(defaultCms),
    },
    promotions: buildDefaultPromotions(),
    testimonials: buildDefaultTestimonials(),
    media: buildDefaultMediaAssets(),
    activityLogs: [],
    adminAuth: getDefaultAdminAuthState(),
  };
}

function mergeWithDefaults(parsed: Partial<LocalStoreSchema>): LocalStoreSchema {
  const base = buildInitialStore();
  const defaultCms = buildDefaultSiteCms();

  const mergedPublished: SiteCmsState = {
    ...defaultCms,
    ...(parsed.cms?.published || {}),
    home: { ...defaultCms.home, ...(parsed.cms?.published?.home || {}) },
    about: { ...defaultCms.about, ...(parsed.cms?.published?.about || {}) },
    services: { ...defaultCms.services, ...(parsed.cms?.published?.services || {}) },
    shop: { ...defaultCms.shop, ...(parsed.cms?.published?.shop || {}) },
    contact: {
      ...defaultCms.contact,
      ...(parsed.cms?.published?.contact || {}),
      socialLinks: {
        ...defaultCms.contact.socialLinks,
        ...(parsed.cms?.published?.contact?.socialLinks || {}),
      },
    },
    header: { ...defaultCms.header, ...(parsed.cms?.published?.header || {}) },
    footer: { ...defaultCms.footer, ...(parsed.cms?.published?.footer || {}) },
    settings: { ...defaultCms.settings, ...(parsed.cms?.published?.settings || {}) },
    pages: Array.isArray(parsed.cms?.published?.pages) && parsed.cms!.published!.pages.length > 0
      ? parsed.cms!.published!.pages
      : defaultCms.pages,
  };

  const mergedDraft: SiteCmsState = {
    ...defaultCms,
    ...(parsed.cms?.draft || {}),
    home: { ...defaultCms.home, ...(parsed.cms?.draft?.home || {}) },
    about: { ...defaultCms.about, ...(parsed.cms?.draft?.about || {}) },
    services: { ...defaultCms.services, ...(parsed.cms?.draft?.services || {}) },
    shop: { ...defaultCms.shop, ...(parsed.cms?.draft?.shop || {}) },
    contact: {
      ...defaultCms.contact,
      ...(parsed.cms?.draft?.contact || {}),
      socialLinks: {
        ...defaultCms.contact.socialLinks,
        ...(parsed.cms?.draft?.contact?.socialLinks || {}),
      },
    },
    header: { ...defaultCms.header, ...(parsed.cms?.draft?.header || {}) },
    footer: { ...defaultCms.footer, ...(parsed.cms?.draft?.footer || {}) },
    settings: { ...defaultCms.settings, ...(parsed.cms?.draft?.settings || {}) },
    pages: Array.isArray(parsed.cms?.draft?.pages) && parsed.cms!.draft!.pages.length > 0
      ? parsed.cms!.draft!.pages
      : defaultCms.pages,
  };

  return {
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    products:
      Array.isArray(parsed.products) && parsed.products.length > 0
        ? parsed.products
        : base.products,
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : base.categories,
    cms: {
      published: mergedPublished,
      draft: mergedDraft,
    },
    promotions: Array.isArray(parsed.promotions) ? parsed.promotions : base.promotions,
    testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : base.testimonials,
    media: Array.isArray(parsed.media) && parsed.media.length > 0 ? parsed.media : base.media,
    activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    adminAuth:
      parsed.adminAuth && parsed.adminAuth.passwordHash
        ? {
            passwordHash: parsed.adminAuth.passwordHash,
            passwordUpdatedAt: parsed.adminAuth.passwordUpdatedAt || new Date().toISOString(),
            sessions: Array.isArray(parsed.adminAuth.sessions)
              ? parsed.adminAuth.sessions.filter((s) => isSessionActive(s))
              : [],
          }
        : base.adminAuth,
  };
}

let localStoreCache: LocalStoreSchema | null = null;
let localStoreMtimeMs = 0;
let localStoreSize = 0;
let writeSeq = 0;

function syncCacheStat(): void {
  try {
    const st = fs.statSync(STORE_FILE);
    localStoreMtimeMs = st.mtimeMs;
    localStoreSize = st.size;
  } catch {
    localStoreMtimeMs = 0;
    localStoreSize = 0;
  }
}

function readLocalStore(): LocalStoreSchema {
  ensureUploadDirs();
  if (!fs.existsSync(STORE_FILE)) {
    const initial = buildInitialStore();
    saveLocalStore(initial);
    return initial;
  }

  // Reuse in-memory cache unless the file changed externally on disk
  if (localStoreCache) {
    try {
      const st = fs.statSync(STORE_FILE);
      if (st.mtimeMs === localStoreMtimeMs && st.size === localStoreSize) {
        return localStoreCache;
      }
    } catch {
      return localStoreCache;
    }
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreSchema>;
    localStoreCache = mergeWithDefaults(parsed);
    syncCacheStat();
    return localStoreCache;
  } catch (err) {
    console.error('Failed to read local store, keeping existing cache or reinitializing:', err);
    if (localStoreCache) {
      return localStoreCache;
    }
    const backupPath = `${STORE_FILE}.corrupt-${Date.now()}.bak`;
    try {
      if (fs.existsSync(STORE_FILE)) fs.copyFileSync(STORE_FILE, backupPath);
    } catch {
      // ignore backup failure
    }
    const initial = buildInitialStore();
    saveLocalStore(initial);
    return initial;
  }
}

function saveLocalStore(store: LocalStoreSchema): void {
  ensureUploadDirs();
  writeSeq += 1;
  const tmpFile = `${STORE_FILE}.${process.pid}.${writeSeq}.tmp`;
  const payload = JSON.stringify(store, null, 2);
  fs.writeFileSync(tmpFile, payload, 'utf-8');
  fs.renameSync(tmpFile, STORE_FILE);
  localStoreCache = store;
  syncCacheStat();
}

export async function initDatabase(): Promise<{
  mode: 'supabase' | 'mongodb' | 'local';
  supabase?: SupabaseProbeResult;
}> {
  ensureUploadDirs();
  // Always ensure local store is initialized as a safe fallback and seed source
  const seedSource = readLocalStore();

  const sbProbe = await probeSupabaseBackend();
  if (sbProbe.configured) {
    if (sbProbe.ready) {
      supabaseActive = true;
      supabaseFullAccess = isSupabaseServiceRole();
      if (supabaseFullAccess) {
        try {
          const [existingCats, existingProds, existingCms, existingPromos, existingTests, existingMedia, existingAuth] =
            await Promise.all([
              sbSelect<{ slug: string }>('categories', { select: 'slug', limit: '1' }),
              sbSelect<{ id: string }>('products', { select: 'id', limit: '1' }),
              sbSelect<{ key: string }>('cms_state', { select: 'key', limit: '1' }),
              sbSelect<{ id: string }>('promotions', { select: 'id', limit: '1' }),
              sbSelect<{ id: string }>('testimonials', { select: 'id', limit: '1' }),
              sbSelect<{ id: string }>('media_assets', { select: 'id', limit: '1' }),
              sbSelect<{ key: string }>('admin_auth', { select: 'key', limit: '1' }),
            ]);

          if (existingCats.length === 0 && seedSource.categories.length > 0) {
            await sbUpsert(
              'categories',
              seedSource.categories.map((c) => ({
                slug: c.slug,
                name: c.name,
                display_order: c.displayOrder ?? 99,
                visible: c.visible !== false,
                data: c,
                updated_at: new Date().toISOString(),
              })),
              'slug'
            );
          }
          if (existingProds.length === 0 && seedSource.products.length > 0) {
            await sbUpsert(
              'products',
              seedSource.products.map((p) => ({
                id: p.id,
                slug: p.slug,
                category: p.category,
                published: p.published !== false,
                price: p.price,
                data: p,
                updated_at: new Date().toISOString(),
              })),
              'id'
            );
          }
          if (existingCms.length === 0) {
            await sbUpsert(
              'cms_state',
              {
                key: 'site',
                published: seedSource.cms.published,
                draft: seedSource.cms.draft,
                updated_at: new Date().toISOString(),
              },
              'key'
            );
          }
          if (existingPromos.length === 0 && seedSource.promotions.length > 0) {
            await sbUpsert(
              'promotions',
              seedSource.promotions.map((p) => ({
                id: p.id,
                active: p.active !== false,
                data: p,
                updated_at: new Date().toISOString(),
              })),
              'id'
            );
          }
          if (existingTests.length === 0 && seedSource.testimonials.length > 0) {
            await sbUpsert(
              'testimonials',
              seedSource.testimonials.map((t) => ({
                id: t.id,
                published: t.published !== false,
                data: t,
                updated_at: new Date().toISOString(),
              })),
              'id'
            );
          }
          if (existingMedia.length === 0 && seedSource.media.length > 0) {
            await sbUpsert(
              'media_assets',
              seedSource.media.map((m) => ({
                id: m.id,
                folder: m.folder,
                data: m,
                created_at: m.createdAt || new Date().toISOString(),
              })),
              'id'
            );
          }
          if (existingAuth.length === 0) {
            await sbUpsert(
              'admin_auth',
              {
                key: 'primary',
                password_hash: seedSource.adminAuth.passwordHash,
                password_updated_at: seedSource.adminAuth.passwordUpdatedAt,
                sessions: seedSource.adminAuth.sessions || [],
              },
              'key'
            );
          }
        } catch (err) {
          console.warn(
            'Supabase seed check skipped (falling back to local store):',
            (err as Error).message
          );
          supabaseActive = false;
          supabaseFullAccess = false;
          return {
            mode: 'local',
            supabase: { ...sbProbe, ready: false, reason: (err as Error).message },
          };
        }
      }
      return { mode: 'supabase', supabase: sbProbe };
    } else {
      console.warn('Supabase configured but not ready, using fallback storage:', sbProbe.reason);
    }
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return { mode: 'local', supabase: sbProbe.configured ? sbProbe : undefined };
  }

  try {
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await mongoClient.connect();
    mongoDb = mongoClient.db('abtak_multi_global');

    const base = buildInitialStore();
    const productsCol = mongoDb.collection<Product>('products');
    if ((await productsCol.countDocuments()) === 0) {
      await productsCol.insertMany(base.products);
    }
    const catsCol = mongoDb.collection<CategoryMeta>('categories');
    if ((await catsCol.countDocuments()) === 0) {
      await catsCol.insertMany(base.categories);
    }
    const cmsCol = mongoDb.collection<{ key: string; published: SiteCmsState; draft: SiteCmsState }>('cms_state');
    if ((await cmsCol.countDocuments({ key: 'site' })) === 0) {
      await cmsCol.insertOne({ key: 'site', ...base.cms });
    }
    const promoCol = mongoDb.collection<PromotionCampaign>('promotions');
    if ((await promoCol.countDocuments()) === 0 && base.promotions.length > 0) {
      await promoCol.insertMany(base.promotions);
    }
    const testCol = mongoDb.collection<TestimonialItem>('testimonials');
    if ((await testCol.countDocuments()) === 0 && base.testimonials.length > 0) {
      await testCol.insertMany(base.testimonials);
    }
    const mediaCol = mongoDb.collection<MediaAsset>('media_assets');
    if ((await mediaCol.countDocuments()) === 0 && base.media.length > 0) {
      await mediaCol.insertMany(base.media);
    }
    const authCol = mongoDb.collection<AdminAuthState & { key: string }>('admin_auth');
    if ((await authCol.countDocuments({ key: 'primary' })) === 0) {
      await authCol.insertOne({ key: 'primary', ...base.adminAuth });
    }

    return { mode: 'mongodb', supabase: sbProbe.configured ? sbProbe : undefined };
  } catch (err) {
    console.warn('MongoDB unavailable, falling back to local file store:', (err as Error).message);
    mongoDb = null;
    readLocalStore();
    return { mode: 'local', supabase: sbProbe.configured ? sbProbe : undefined };
  }
}

// ================= ACTIVITY LOGS =================

export async function logActivity(
  category: ActivityLogEntry['category'],
  action: string,
  detail: string
): Promise<void> {
  const entry: ActivityLogEntry = {
    id: `ACT-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    action,
    detail,
    at: new Date().toISOString(),
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'activity_logs',
      { id: entry.id, at: entry.at, data: entry },
      'id'
    );
    return;
  }
  if (mongoDb) {
    await mongoDb.collection<ActivityLogEntry>('activity_logs').insertOne({ ...entry });
    return;
  }
  const store = readLocalStore();
  store.activityLogs.unshift(entry);
  store.activityLogs = store.activityLogs.slice(0, 150);
  saveLocalStore(store);
}

export async function getActivityLogs(limit = 50): Promise<ActivityLogEntry[]> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: ActivityLogEntry }>('activity_logs', {
      select: 'data',
      order: 'at.desc',
      limit: String(Math.max(1, Math.min(200, Math.floor(limit)))),
    });
    return rows.map((r) => r.data);
  }
  if (mongoDb) {
    return mongoDb
      .collection<ActivityLogEntry>('activity_logs')
      .find({}, { projection: { _id: 0 } })
      .sort({ at: -1 })
      .limit(limit)
      .toArray();
  }
  return readLocalStore().activityLogs.slice(0, limit);
}

// ================= ADMIN AUTH PERSISTENCE =================

export async function getAdminAuthRecord(): Promise<AdminAuthState> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{
      password_hash: string;
      password_updated_at: string;
      sessions: AdminSessionRecord[];
    }>('admin_auth', { select: 'password_hash,password_updated_at,sessions', key: 'eq.primary', limit: '1' });
    if (rows[0]) {
      return {
        passwordHash: rows[0].password_hash,
        passwordUpdatedAt: rows[0].password_updated_at,
        sessions: Array.isArray(rows[0].sessions) ? rows[0].sessions : [],
      };
    }
  }
  if (mongoDb) {
    const doc = await mongoDb
      .collection<AdminAuthState & { key: string }>('admin_auth')
      .findOne({ key: 'primary' }, { projection: { _id: 0, key: 0 } });
    if (doc) return doc;
  }
  return readLocalStore().adminAuth;
}

export async function updateAdminPasswordHash(newHash: string): Promise<void> {
  const now = new Date().toISOString();
  if (supabaseFullAccess) {
    await sbUpsert(
      'admin_auth',
      { key: 'primary', password_hash: newHash, password_updated_at: now, sessions: [] },
      'key'
    );
    return;
  }
  if (mongoDb) {
    await mongoDb
      .collection<AdminAuthState & { key: string }>('admin_auth')
      .updateOne(
        { key: 'primary' },
        { $set: { passwordHash: newHash, passwordUpdatedAt: now, sessions: [] } },
        { upsert: true }
      );
    return;
  }
  const store = readLocalStore();
  store.adminAuth.passwordHash = newHash;
  store.adminAuth.passwordUpdatedAt = now;
  store.adminAuth.sessions = [];
  saveLocalStore(store);
}

export async function saveAdminSession(record: AdminSessionRecord): Promise<void> {
  const now = Date.now();
  if (supabaseFullAccess) {
    const auth = await getAdminAuthRecord();
    const cleaned = (auth.sessions || []).filter((s) => isSessionActive(s, now));
    cleaned.unshift(record);
    await sbUpsert(
      'admin_auth',
      {
        key: 'primary',
        password_hash: auth.passwordHash,
        password_updated_at: auth.passwordUpdatedAt,
        sessions: cleaned.slice(0, 20),
      },
      'key'
    );
    return;
  }
  if (mongoDb) {
    const auth = await getAdminAuthRecord();
    const cleaned = (auth.sessions || []).filter((s) => isSessionActive(s, now));
    cleaned.unshift(record);
    await mongoDb
      .collection<AdminAuthState & { key: string }>('admin_auth')
      .updateOne({ key: 'primary' }, { $set: { sessions: cleaned.slice(0, 20) } }, { upsert: true });
    return;
  }
  const store = readLocalStore();
  store.adminAuth.sessions = store.adminAuth.sessions.filter((s) => isSessionActive(s, now));
  store.adminAuth.sessions.unshift(record);
  store.adminAuth.sessions = store.adminAuth.sessions.slice(0, 20);
  saveLocalStore(store);
}

export async function getAdminSessionByHash(tokenHash: string): Promise<AdminSessionRecord | null> {
  const auth = await getAdminAuthRecord();
  return auth.sessions.find((s) => s.tokenHash === tokenHash) || null;
}

export async function touchAdminSession(tokenHash: string): Promise<void> {
  const now = Date.now();
  if (supabaseFullAccess) {
    const auth = await getAdminAuthRecord();
    const target = auth.sessions.find((s) => s.tokenHash === tokenHash);
    if (!target || now - target.lastActivityAt < 30_000) return;
    const updated = auth.sessions.map((s) =>
      s.tokenHash === tokenHash ? { ...s, lastActivityAt: now } : s
    );
    await sbPatch('admin_auth', 'key', 'primary', { sessions: updated });
    return;
  }
  if (mongoDb) {
    const auth = await getAdminAuthRecord();
    const target = auth.sessions.find((s) => s.tokenHash === tokenHash);
    if (!target || now - target.lastActivityAt < 30_000) return;
    const updated = auth.sessions.map((s) =>
      s.tokenHash === tokenHash ? { ...s, lastActivityAt: now } : s
    );
    await mongoDb
      .collection<AdminAuthState & { key: string }>('admin_auth')
      .updateOne({ key: 'primary' }, { $set: { sessions: updated } });
    return;
  }
  const store = readLocalStore();
  const target = store.adminAuth.sessions.find((s) => s.tokenHash === tokenHash);
  if (!target) return;
  const shouldPersist = now - target.lastActivityAt >= 30_000;
  target.lastActivityAt = now;
  if (shouldPersist) {
    saveLocalStore(store);
  }
}

export async function deleteAdminSessionByHash(tokenHash: string): Promise<void> {
  if (supabaseFullAccess) {
    const auth = await getAdminAuthRecord();
    const filtered = auth.sessions.filter((s) => s.tokenHash !== tokenHash);
    await sbPatch('admin_auth', 'key', 'primary', { sessions: filtered });
    return;
  }
  if (mongoDb) {
    const auth = await getAdminAuthRecord();
    const filtered = auth.sessions.filter((s) => s.tokenHash !== tokenHash);
    await mongoDb
      .collection<AdminAuthState & { key: string }>('admin_auth')
      .updateOne({ key: 'primary' }, { $set: { sessions: filtered } });
    return;
  }
  const store = readLocalStore();
  store.adminAuth.sessions = store.adminAuth.sessions.filter((s) => s.tokenHash !== tokenHash);
  saveLocalStore(store);
}

// ================= CATEGORIES =================

export async function getCategories(includeHidden = false): Promise<CategoryMeta[]> {
  let cats: CategoryMeta[] | null = null;
  if (supabaseFullAccess || (supabaseActive && !includeHidden)) {
    try {
      const rows = await sbSelect<{ data: CategoryMeta }>('categories', { select: 'data' });
      if (supabaseFullAccess || rows.length > 0) {
        cats = rows.map((r) => r.data);
      }
    } catch {
      cats = null;
    }
  }
  if (!cats) {
    if (mongoDb) {
      cats = await mongoDb.collection<CategoryMeta>('categories').find({}, { projection: { _id: 0 } }).toArray();
    } else {
      cats = [...readLocalStore().categories];
    }
  }
  cats.sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  return includeHidden ? cats : cats.filter((c) => c.visible !== false);
}

export async function upsertCategory(cat: CategoryMeta): Promise<CategoryMeta> {
  const clean: CategoryMeta = {
    ...cat,
    slug: cat.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, ''),
    name: cat.name.trim(),
    shortName: (cat.shortName || cat.name).trim(),
    tagline: cat.tagline.trim(),
    description: cat.description.trim(),
    image: sanitizeUrl(cat.image, '/src/assets/images/prod_other_gadgets_1796838417103.jpg'),
    banner: sanitizeUrl(cat.banner || cat.image, '/src/assets/images/prod_other_gadgets_1796838417103.jpg'),
    brands: Array.isArray(cat.brands) ? cat.brands.map((b) => b.trim()).filter(Boolean) : [],
    subcategories: Array.isArray(cat.subcategories)
      ? cat.subcategories.map((s) => s.trim()).filter(Boolean)
      : [],
    seoTitle: (cat.seoTitle || `${cat.name} | ABTAK MULTI GLOBAL SERVICES`).trim(),
    seoDescription: (cat.seoDescription || cat.description).trim(),
    displayOrder: Number(cat.displayOrder) || 99,
    featured: Boolean(cat.featured),
    visible: cat.visible !== false,
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'categories',
      {
        slug: clean.slug,
        name: clean.name,
        display_order: clean.displayOrder ?? 99,
        visible: clean.visible !== false,
        data: clean,
        updated_at: new Date().toISOString(),
      },
      'slug'
    );
    return clean;
  }

  if (mongoDb) {
    await mongoDb
      .collection<CategoryMeta>('categories')
      .updateOne({ slug: clean.slug }, { $set: clean }, { upsert: true });
    return clean;
  }

  const store = readLocalStore();
  const idx = store.categories.findIndex((c) => c.slug === clean.slug);
  if (idx > -1) {
    store.categories[idx] = clean;
  } else {
    store.categories.push(clean);
  }
  saveLocalStore(store);
  return clean;
}

export async function deleteCategory(slug: string): Promise<boolean> {
  if (supabaseFullAccess) {
    return sbDelete('categories', 'slug', slug);
  }
  if (mongoDb) {
    const res = await mongoDb.collection<CategoryMeta>('categories').deleteOne({ slug });
    return res.deletedCount > 0;
  }
  const store = readLocalStore();
  const prevLen = store.categories.length;
  store.categories = store.categories.filter((c) => c.slug !== slug);
  saveLocalStore(store);
  return store.categories.length < prevLen;
}

// ================= PRODUCTS =================

export interface ProductQueryParams {
  category?: string;
  brand?: string;
  q?: string;
  sort?: string;
  featured?: boolean;
  deals?: boolean;
  bestseller?: boolean;
  newarrival?: boolean;
  minPrice?: number;
  maxPrice?: number;
  includeUnpublished?: boolean;
}

export async function queryProducts(params: ProductQueryParams): Promise<Product[]> {
  let list: Product[] | null = null;
  if (supabaseFullAccess || (supabaseActive && !params.includeUnpublished)) {
    try {
      const rows = await sbSelect<{ data: Product }>('products', { select: 'data' });
      if (supabaseFullAccess || rows.length > 0) {
        list = rows.map((r) => r.data);
      }
    } catch {
      list = null;
    }
  }
  if (!list) {
    if (mongoDb) {
      list = await mongoDb.collection<Product>('products').find({}, { projection: { _id: 0 } }).toArray();
    } else {
      list = [...readLocalStore().products];
    }
  }

  if (!params.includeUnpublished) {
    list = list.filter((p) => p.published !== false);
  }

  if (params.category && params.category !== 'all') {
    list = list.filter((p) => p.category === params.category);
  }
  if (params.brand && params.brand !== 'all') {
    const brandTarget = params.brand.toLowerCase();
    list = list.filter((p) => p.brand.toLowerCase() === brandTarget);
  }
  if (params.featured) {
    list = list.filter((p) => p.isFeatured);
  }
  if (params.deals) {
    list = list.filter((p) => p.isSpecialOffer || (p.discountPercent ?? 0) >= 10);
  }
  if (params.bestseller) {
    list = list.filter((p) => p.isBestSeller);
  }
  if (params.newarrival) {
    list = list.filter((p) => p.isNewArrival);
  }
  if (typeof params.minPrice === 'number' && !Number.isNaN(params.minPrice)) {
    list = list.filter((p) => p.price >= params.minPrice!);
  }
  if (typeof params.maxPrice === 'number' && !Number.isNaN(params.maxPrice)) {
    list = list.filter((p) => p.price <= params.maxPrice!);
  }
  if (params.q && params.q.trim().length > 0) {
    const terms = params.q.trim().toLowerCase().split(/\s+/);
    list = list.filter((p) => {
      const haystack = [
        p.name,
        p.brand,
        p.categoryName,
        p.shortDescription,
        p.description,
        ...(p.keywords || []),
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }

  switch (params.sort) {
    case 'price_asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'discount':
      list.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
      break;
    default:
      list.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
      break;
  }

  return list;
}

export async function findProductBySlug(
  slug: string,
  includeUnpublished = false
): Promise<{ product: Product; related: Product[] } | null> {
  const all = await queryProducts({ includeUnpublished });
  const product = all.find((p) => p.slug === slug || p.id === slug);
  if (!product) return null;

  const related = all
    .filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);

  return { product, related };
}

export async function saveProduct(input: Partial<Product>, isNew: boolean): Promise<Product> {
  const cats = await getCategories(true);
  const cat = cats.find((c) => c.slug === input.category) || cats[0];
  const price = Math.max(0, Number(input.price) || 0);
  const originalPrice = input.originalPrice ? Math.max(0, Number(input.originalPrice)) : undefined;
  const discountPercent =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : input.discountPercent
      ? Math.max(0, Math.min(95, Number(input.discountPercent)))
      : undefined;

  const stockQty =
    typeof input.stockQuantity === 'number'
      ? Math.max(0, Math.floor(input.stockQuantity))
      : input.inStock === false
      ? 0
      : 20;

  const id =
    !isNew && input.id
      ? input.id
      : `prod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const slugBase = (input.slug || input.name || id)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');

  const product: Product = {
    id,
    slug: slugBase || id,
    name: (input.name || 'Untitled Product').trim(),
    brand: (input.brand || 'ABTAK').trim(),
    category: cat ? cat.slug : (input.category || 'other-gadgets'),
    categoryName: cat ? cat.name : (input.categoryName || 'Other Gadgets'),
    shortDescription: (input.shortDescription || '').trim(),
    description: (input.description || input.shortDescription || '').trim(),
    price,
    originalPrice,
    discountPercent,
    rating: Math.max(1, Math.min(5, Number(input.rating) || 4.8)),
    reviewCount: Math.max(0, Math.floor(Number(input.reviewCount) || 1)),
    inStock: stockQty > 0 && input.inStock !== false,
    stockQuantity: stockQty,
    published: input.published !== false,
    seoTitle: (input.seoTitle || '').trim() || undefined,
    seoDescription: (input.seoDescription || '').trim() || undefined,
    isFeatured: Boolean(input.isFeatured),
    isBestSeller: Boolean(input.isBestSeller),
    isNewArrival: Boolean(input.isNewArrival),
    isSpecialOffer: Boolean(input.isSpecialOffer),
    colors:
      Array.isArray(input.colors) && input.colors.length > 0
        ? input.colors.map((c) => c.trim()).filter(Boolean)
        : ['Black'],
    images:
      Array.isArray(input.images) && input.images.length > 0
        ? input.images.map((u) => sanitizeUrl(u, '')).filter(Boolean)
        : ['/src/assets/images/prod_other_gadgets_1796838417103.jpg'],
    visualStyle: input.visualStyle || 'photo',
    specs: Array.isArray(input.specs)
      ? input.specs
          .filter((s) => s && s.label && s.value)
          .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      : [],
    keywords: Array.isArray(input.keywords)
      ? input.keywords.map((k) => k.trim()).filter(Boolean)
      : [
          (input.name || '').toLowerCase(),
          (input.brand || '').toLowerCase(),
          (cat?.name || '').toLowerCase(),
        ].filter(Boolean),
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'products',
      {
        id: product.id,
        slug: product.slug,
        category: product.category,
        published: product.published !== false,
        price: product.price,
        data: product,
        updated_at: new Date().toISOString(),
      },
      'id'
    );
    return product;
  }

  if (mongoDb) {
    await mongoDb
      .collection<Product>('products')
      .updateOne({ id: product.id }, { $set: product }, { upsert: true });
    return product;
  }

  const store = readLocalStore();
  const idx = store.products.findIndex((p) => p.id === product.id);
  if (idx > -1) {
    store.products[idx] = product;
  } else {
    store.products.unshift(product);
  }
  saveLocalStore(store);
  return product;
}

export async function deleteProductById(id: string): Promise<boolean> {
  if (supabaseFullAccess) {
    return sbDelete('products', 'id', id);
  }
  if (mongoDb) {
    const res = await mongoDb.collection<Product>('products').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const store = readLocalStore();
  const prevLen = store.products.length;
  store.products = store.products.filter((p) => p.id !== id);
  saveLocalStore(store);
  return store.products.length < prevLen;
}

// ================= ORDERS & CUSTOMERS =================

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export async function createOrderRecord(input: OrderInput): Promise<OrderRecord> {
  const catalog = await queryProducts({});
  const catalogMap = new Map(catalog.map((p) => [p.id, p]));
  const cms = await getPublishedCms();
  const waNum = cms.settings.whatsappNumber || cms.contact.whatsappNumber || WHATSAPP_NUMBER;
  const bizEmail = cms.settings.businessEmail || cms.contact.email || BUSINESS_EMAIL;

  const verifiedItems: OrderRecord['items'] = [];
  for (const item of input.items) {
    const product = catalogMap.get(item.productId);
    if (!product) {
      throw new Error(`Product not found: ${item.productId}`);
    }
    const qty = Math.max(1, Math.min(25, Math.floor(item.quantity)));
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      color: item.color || product.colors[0] || 'Standard',
      quantity: qty,
      unitPrice: product.price,
      lineTotal: product.price * qty,
    });
  }

  if (verifiedItems.length === 0) {
    throw new Error('Order must contain at least one product.');
  }

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryEstimate = subtotal >= 300000 ? 0 : 4500;
  const total = subtotal + deliveryEstimate;
  const orderNumber = `ABT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;

  const itemLines = verifiedItems
    .map(
      (i, idx) =>
        `${idx + 1}. ${i.name} (${i.color}) x${i.quantity} — ${formatNaira(i.lineTotal)}`
    )
    .join('\n');

  const waMessage = [
    `Hello ${cms.settings.businessName || 'ABTAK MULTI GLOBAL SERVICES'}, I would like to place an order:`,
    ``,
    `*Order Reference:* ${orderNumber}`,
    `*Customer:* ${input.fullName}`,
    `*Phone:* ${input.phone}`,
    `*WhatsApp:* ${input.whatsapp}`,
    `*Email:* ${input.email}`,
    `*Delivery Address:* ${input.address}, ${input.city}, ${input.state}`,
    input.notes ? `*Notes:* ${input.notes}` : '',
    ``,
    `*Selected Gadgets:*`,
    itemLines,
    ``,
    `*Subtotal:* ${formatNaira(subtotal)}`,
    `*Delivery:* ${deliveryEstimate === 0 ? 'FREE Nationwide Priority' : formatNaira(deliveryEstimate)}`,
    `*Total:* ${formatNaira(total)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(waMessage)}`;

  const emailSubject = `New ABTAK Order ${orderNumber} — ${input.fullName}`;
  const emailBody = [
    `Hello ${cms.settings.businessName || 'ABTAK MULTI GLOBAL SERVICES'},`,
    ``,
    `A new order has been submitted through the storefront:`,
    ``,
    `Order Reference: ${orderNumber}`,
    `Customer Name: ${input.fullName}`,
    `Phone: ${input.phone}`,
    `WhatsApp: ${input.whatsapp}`,
    `Customer Email: ${input.email}`,
    `Delivery Address: ${input.address}, ${input.city}, ${input.state}`,
    `Payment Method: ${
      input.paymentMethod === 'bank_transfer_inquiry'
        ? 'Bank Transfer / Delivery Confirmation'
        : 'WhatsApp / Direct Order'
    }`,
    input.notes ? `Order Notes: ${input.notes}` : '',
    ``,
    `Selected Gadgets:`,
    itemLines,
    ``,
    `Subtotal: ${formatNaira(subtotal)}`,
    `Delivery: ${deliveryEstimate === 0 ? 'FREE Nationwide Priority' : formatNaira(deliveryEstimate)}`,
    `Total Payable: ${formatNaira(total)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoUrl = `mailto:${bizEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
  const initialStatus: OrderStatus =
    input.paymentMethod === 'whatsapp_order' ? 'Pending' : 'Confirmed';
  const now = new Date().toISOString();

  const record: OrderRecord = {
    orderNumber,
    fullName: input.fullName,
    phone: input.phone,
    whatsapp: input.whatsapp,
    email: input.email,
    address: input.address,
    state: input.state,
    city: input.city,
    notes: input.notes ?? '',
    paymentMethod: input.paymentMethod,
    items: verifiedItems,
    subtotal,
    deliveryEstimate,
    total,
    status: initialStatus,
    statusHistory: [{ status: initialStatus, note: 'Order received via storefront', at: now }],
    whatsappUrl,
    mailtoUrl,
    createdAt: now,
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'orders',
      {
        order_number: record.orderNumber,
        phone_last8: record.phone.replace(/\D/g, '').slice(-8),
        status: record.status,
        total: record.total,
        data: record,
        created_at: record.createdAt,
      },
      'order_number'
    );
  } else if (mongoDb) {
    await mongoDb.collection<OrderRecord>('orders').insertOne({ ...record });
  } else {
    const store = readLocalStore();
    store.orders.unshift(record);
    saveLocalStore(store);
  }

  return record;
}

export async function lookupOrder(orderNumber: string, phone: string): Promise<OrderRecord | null> {
  const cleanOrder = orderNumber.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, '').slice(-8);
  if (!cleanOrder || cleanPhone.length < 6) return null;

  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: OrderRecord }>('orders', {
      select: 'data',
      order_number: `eq.${cleanOrder}`,
      limit: '1',
    });
    const found = rows[0]?.data;
    if (!found) return null;
    return found.phone.replace(/\D/g, '').endsWith(cleanPhone) ? found : null;
  }

  if (mongoDb) {
    const found = await mongoDb
      .collection<OrderRecord>('orders')
      .findOne({ orderNumber: cleanOrder }, { projection: { _id: 0 } });
    if (!found) return null;
    return found.phone.replace(/\D/g, '').endsWith(cleanPhone) ? found : null;
  }

  const store = readLocalStore();
  const found = store.orders.find((o) => o.orderNumber.toUpperCase() === cleanOrder);
  if (!found) return null;
  return found.phone.replace(/\D/g, '').endsWith(cleanPhone) ? found : null;
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: OrderRecord }>('orders', {
      select: 'data',
      order: 'created_at.desc',
    });
    return rows.map((r) => r.data);
  }
  if (mongoDb) {
    return mongoDb
      .collection<OrderRecord>('orders')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return [...readLocalStore().orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus,
  note?: string
): Promise<OrderRecord | null> {
  const now = new Date().toISOString();
  const cleanNote = (note || '').trim();

  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: OrderRecord }>('orders', {
      select: 'data',
      order_number: `eq.${orderNumber}`,
      limit: '1',
    });
    const existing = rows[0]?.data;
    if (!existing) return null;
    const history = [
      ...(existing.statusHistory || [{ status: existing.status, at: existing.createdAt }]),
      { status, note: cleanNote || undefined, at: now },
    ];
    const updated: OrderRecord = { ...existing, status, statusHistory: history };
    await sbPatch('orders', 'order_number', orderNumber, { status, data: updated });
    return updated;
  }

  if (mongoDb) {
    const existing = await mongoDb
      .collection<OrderRecord>('orders')
      .findOne({ orderNumber }, { projection: { _id: 0 } });
    if (!existing) return null;
    const history = [
      ...(existing.statusHistory || [{ status: existing.status, at: existing.createdAt }]),
      { status, note: cleanNote || undefined, at: now },
    ];
    await mongoDb
      .collection<OrderRecord>('orders')
      .updateOne({ orderNumber }, { $set: { status, statusHistory: history } });
    return { ...existing, status, statusHistory: history };
  }

  const store = readLocalStore();
  const idx = store.orders.findIndex((o) => o.orderNumber === orderNumber);
  if (idx === -1) return null;
  const existing = store.orders[idx];
  const history = [
    ...(existing.statusHistory || [{ status: existing.status, at: existing.createdAt }]),
    { status, note: cleanNote || undefined, at: now },
  ];
  const updated: OrderRecord = { ...existing, status, statusHistory: history };
  store.orders[idx] = updated;
  saveLocalStore(store);
  return updated;
}

export async function getCustomersList(): Promise<CustomerSummary[]> {
  const orders = await getAllOrders();
  const map = new Map<string, CustomerSummary>();

  for (const order of orders) {
    const key = (order.email || order.phone || order.fullName).toLowerCase().trim();
    const existing = map.get(key);
    const orderEntry = {
      orderNumber: order.orderNumber,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      itemCount: order.items.reduce((s, i) => s + i.quantity, 0),
    };
    if (!existing) {
      map.set(key, {
        key,
        fullName: order.fullName,
        phone: order.phone,
        whatsapp: order.whatsapp,
        email: order.email,
        address: order.address,
        city: order.city,
        state: order.state,
        orderCount: 1,
        totalSpent: order.status === 'Cancelled' ? 0 : order.total,
        lastOrderDate: order.createdAt,
        orders: [orderEntry],
      });
    } else {
      existing.orderCount += 1;
      if (order.status !== 'Cancelled') {
        existing.totalSpent += order.total;
      }
      if (new Date(order.createdAt).getTime() > new Date(existing.lastOrderDate).getTime()) {
        existing.lastOrderDate = order.createdAt;
        existing.address = order.address;
        existing.city = order.city;
        existing.state = order.state;
      }
      existing.orders.push(orderEntry);
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.lastOrderDate).getTime() - new Date(a.lastOrderDate).getTime()
  );
}

// ================= CONTACTS =================

export async function createContactRecord(input: ContactMessageInput): Promise<ContactRecord> {
  const id = `MSG-${Date.now().toString(36).toUpperCase()}`;
  const cms = await getPublishedCms();
  const bizEmail = cms.settings.businessEmail || cms.contact.email || BUSINESS_EMAIL;

  const emailSubject = `[ABTAK Contact] ${input.subject} — ${input.name}`;
  const emailBody = [
    `Hello ${cms.settings.businessName || 'ABTAK MULTI GLOBAL SERVICES'},`,
    ``,
    `New contact form inquiry (${id}):`,
    ``,
    `Name: ${input.name}`,
    `Phone / WhatsApp: ${input.phone}`,
    `Email Address: ${input.email}`,
    `Inquiry Topic: ${input.subject}`,
    ``,
    `Message:`,
    input.message,
  ].join('\n');

  const mailtoUrl = `mailto:${bizEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  const record: ContactRecord = {
    id,
    ...input,
    status: 'New',
    mailtoUrl,
    createdAt: new Date().toISOString(),
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'contacts',
      { id: record.id, status: record.status, data: record, created_at: record.createdAt },
      'id'
    );
  } else if (mongoDb) {
    await mongoDb.collection<ContactRecord>('contacts').insertOne({ ...record });
  } else {
    const store = readLocalStore();
    store.contacts.unshift(record);
    saveLocalStore(store);
  }

  return record;
}

export async function getAllContacts(): Promise<ContactRecord[]> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: ContactRecord }>('contacts', {
      select: 'data',
      order: 'created_at.desc',
    });
    return rows.map((r) => r.data);
  }
  if (mongoDb) {
    return mongoDb
      .collection<ContactRecord>('contacts')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return [...readLocalStore().contacts];
}

export async function updateContactStatus(
  id: string,
  status: 'New' | 'Replied' | 'Archived'
): Promise<boolean> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: ContactRecord }>('contacts', {
      select: 'data',
      id: `eq.${id}`,
      limit: '1',
    });
    const existing = rows[0]?.data;
    if (!existing) return false;
    return sbPatch('contacts', 'id', id, { status, data: { ...existing, status } });
  }
  if (mongoDb) {
    const res = await mongoDb.collection<ContactRecord>('contacts').updateOne({ id }, { $set: { status } });
    return res.matchedCount > 0;
  }
  const store = readLocalStore();
  const idx = store.contacts.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  store.contacts[idx] = { ...store.contacts[idx], status };
  saveLocalStore(store);
  return true;
}

// ================= CMS (DRAFT & PUBLISHED) =================

function sanitizeCmsState(state: SiteCmsState): SiteCmsState {
  const copy = structuredClone(state);
  copy.updatedAt = new Date().toISOString();
  if (copy.about?.extraHtml) {
    copy.about.extraHtml = sanitizeRichHtml(copy.about.extraHtml);
  }
  if (Array.isArray(copy.home?.customBlocks)) {
    copy.home.customBlocks = copy.home.customBlocks.map((b) => ({
      ...b,
      bodyHtml: sanitizeRichHtml(b.bodyHtml || ''),
      imageUrl: sanitizeUrl(b.imageUrl || ''),
      buttonPath: sanitizeUrl(b.buttonPath || '/shop', '/shop'),
    }));
  }
  if (Array.isArray(copy.pages)) {
    copy.pages = copy.pages.map((p: CmsPage) => ({
      ...p,
      slug: p.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'custom-page',
      bodyHtml: sanitizeRichHtml(p.bodyHtml || ''),
      updatedAt: new Date().toISOString(),
    }));
  }
  return copy;
}

export async function getCmsBundle(): Promise<{ published: SiteCmsState; draft: SiteCmsState }> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{ published: SiteCmsState; draft: SiteCmsState }>('cms_state', {
      select: 'published,draft',
      key: 'eq.site',
      limit: '1',
    });
    if (rows[0]?.published && rows[0]?.draft) {
      return { published: rows[0].published, draft: rows[0].draft };
    }
  }
  if (mongoDb) {
    const doc = await mongoDb
      .collection<{ key: string; published: SiteCmsState; draft: SiteCmsState }>('cms_state')
      .findOne({ key: 'site' }, { projection: { _id: 0, key: 0 } });
    if (doc) return { published: doc.published, draft: doc.draft };
  }
  return readLocalStore().cms;
}

export async function getPublishedCms(): Promise<SiteCmsState> {
  if (supabaseActive && !supabaseFullAccess) {
    try {
      const rows = await sbSelect<{ published: SiteCmsState }>('cms_state', {
        select: 'published',
        key: 'eq.site',
        limit: '1',
      });
      if (rows[0]?.published) return rows[0].published;
    } catch {
      // fall through to local/mongo store
    }
  }
  const bundle = await getCmsBundle();
  return bundle.published;
}

export async function saveCmsDraft(nextDraft: SiteCmsState): Promise<SiteCmsState> {
  const sanitized = sanitizeCmsState(nextDraft);
  if (supabaseFullAccess) {
    const current = await getCmsBundle();
    await sbUpsert(
      'cms_state',
      {
        key: 'site',
        published: current.published,
        draft: sanitized,
        updated_at: new Date().toISOString(),
      },
      'key'
    );
    return sanitized;
  }
  if (mongoDb) {
    await mongoDb
      .collection<{ key: string; published: SiteCmsState; draft: SiteCmsState }>('cms_state')
      .updateOne({ key: 'site' }, { $set: { draft: sanitized } }, { upsert: true });
    return sanitized;
  }
  const store = readLocalStore();
  store.cms.draft = sanitized;
  saveLocalStore(store);
  return sanitized;
}

export async function publishCmsDraft(overrideDraft?: SiteCmsState): Promise<{
  published: SiteCmsState;
  draft: SiteCmsState;
}> {
  const current = await getCmsBundle();
  const toPublish = sanitizeCmsState(overrideDraft || current.draft);
  const nextBundle = {
    published: structuredClone(toPublish),
    draft: structuredClone(toPublish),
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'cms_state',
      {
        key: 'site',
        published: nextBundle.published,
        draft: nextBundle.draft,
        updated_at: new Date().toISOString(),
      },
      'key'
    );
    return nextBundle;
  }

  if (mongoDb) {
    await mongoDb
      .collection<{ key: string; published: SiteCmsState; draft: SiteCmsState }>('cms_state')
      .updateOne({ key: 'site' }, { $set: nextBundle }, { upsert: true });
    return nextBundle;
  }

  const store = readLocalStore();
  store.cms = nextBundle;
  saveLocalStore(store);
  return nextBundle;
}

export async function discardCmsDraft(): Promise<SiteCmsState> {
  const current = await getCmsBundle();
  const reverted = structuredClone(current.published);
  if (supabaseFullAccess) {
    await sbPatch('cms_state', 'key', 'site', {
      draft: reverted,
      updated_at: new Date().toISOString(),
    });
    return reverted;
  }
  if (mongoDb) {
    await mongoDb
      .collection<{ key: string; published: SiteCmsState; draft: SiteCmsState }>('cms_state')
      .updateOne({ key: 'site' }, { $set: { draft: reverted } });
    return reverted;
  }
  const store = readLocalStore();
  store.cms.draft = reverted;
  saveLocalStore(store);
  return reverted;
}

// ================= PROMOTIONS =================

export async function getPromotions(activeOnly = false): Promise<PromotionCampaign[]> {
  let list: PromotionCampaign[] | null = null;
  if (supabaseFullAccess || (supabaseActive && activeOnly)) {
    try {
      const rows = await sbSelect<{ data: PromotionCampaign }>('promotions', { select: 'data' });
      if (supabaseFullAccess || rows.length > 0) list = rows.map((r) => r.data);
    } catch {
      list = null;
    }
  }
  if (!list) {
    if (mongoDb) {
      list = await mongoDb.collection<PromotionCampaign>('promotions').find({}, { projection: { _id: 0 } }).toArray();
    } else {
      list = [...readLocalStore().promotions];
    }
  }

  if (!activeOnly) return list;
  const now = Date.now();
  return list.filter((p) => {
    if (!p.active) return false;
    const start = p.startDate ? new Date(p.startDate).getTime() : 0;
    const end = p.endDate ? new Date(p.endDate).getTime() : Number.MAX_SAFE_INTEGER;
    return now >= start && now <= end;
  });
}

export async function savePromotion(promo: Partial<PromotionCampaign>): Promise<PromotionCampaign> {
  const id = promo.id || `promo-${Date.now().toString(36)}`;
  const item: PromotionCampaign = {
    id,
    title: (promo.title || 'Promotional Campaign').trim(),
    subtitle: (promo.subtitle || '').trim(),
    type: promo.type || 'banner',
    badgeText: (promo.badgeText || 'Special Offer').trim(),
    discountPercent: promo.discountPercent ? Number(promo.discountPercent) : undefined,
    bannerImage: sanitizeUrl(promo.bannerImage || ''),
    ctaLabel: (promo.ctaLabel || 'Shop Deals').trim(),
    ctaPath: sanitizeUrl(promo.ctaPath || '/shop', '/shop'),
    startDate: promo.startDate || new Date().toISOString(),
    endDate: promo.endDate || new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
    showCountdown: Boolean(promo.showCountdown),
    active: promo.active !== false,
    createdAt: promo.createdAt || new Date().toISOString(),
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'promotions',
      { id, active: item.active !== false, data: item, updated_at: new Date().toISOString() },
      'id'
    );
    return item;
  }
  if (mongoDb) {
    await mongoDb.collection<PromotionCampaign>('promotions').updateOne({ id }, { $set: item }, { upsert: true });
    return item;
  }
  const store = readLocalStore();
  const idx = store.promotions.findIndex((p) => p.id === id);
  if (idx > -1) store.promotions[idx] = item;
  else store.promotions.unshift(item);
  saveLocalStore(store);
  return item;
}

export async function deletePromotion(id: string): Promise<boolean> {
  if (supabaseFullAccess) {
    return sbDelete('promotions', 'id', id);
  }
  if (mongoDb) {
    const res = await mongoDb.collection<PromotionCampaign>('promotions').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const store = readLocalStore();
  const len = store.promotions.length;
  store.promotions = store.promotions.filter((p) => p.id !== id);
  saveLocalStore(store);
  return store.promotions.length < len;
}

// ================= TESTIMONIALS =================

export async function getTestimonials(publicOnly = false): Promise<TestimonialItem[]> {
  let list: TestimonialItem[] | null = null;
  if (supabaseFullAccess || (supabaseActive && publicOnly)) {
    try {
      const rows = await sbSelect<{ data: TestimonialItem }>('testimonials', { select: 'data' });
      if (supabaseFullAccess || rows.length > 0) list = rows.map((r) => r.data);
    } catch {
      list = null;
    }
  }
  if (!list) {
    if (mongoDb) {
      list = await mongoDb.collection<TestimonialItem>('testimonials').find({}, { projection: { _id: 0 } }).toArray();
    } else {
      list = [...readLocalStore().testimonials];
    }
  }
  return publicOnly ? list.filter((t) => t.published && t.showOnHomepage) : list;
}

export async function saveTestimonial(input: Partial<TestimonialItem>): Promise<TestimonialItem> {
  const id = input.id || `test-${Date.now().toString(36)}`;
  const item: TestimonialItem = {
    id,
    name: (input.name || 'Customer').trim(),
    role: (input.role || 'Verified Customer').trim(),
    product: (input.product || 'ABTAK Gadget').trim(),
    quote: (input.quote || '').trim(),
    rating: Math.max(1, Math.min(5, Math.round(Number(input.rating) || 5))),
    photoUrl: sanitizeUrl(input.photoUrl || ''),
    published: input.published !== false,
    showOnHomepage: input.showOnHomepage !== false,
    isSample: Boolean(input.isSample),
    createdAt: input.createdAt || new Date().toISOString(),
  };

  if (supabaseFullAccess) {
    await sbUpsert(
      'testimonials',
      { id, published: item.published !== false, data: item, updated_at: new Date().toISOString() },
      'id'
    );
    return item;
  }
  if (mongoDb) {
    await mongoDb.collection<TestimonialItem>('testimonials').updateOne({ id }, { $set: item }, { upsert: true });
    return item;
  }
  const store = readLocalStore();
  const idx = store.testimonials.findIndex((t) => t.id === id);
  if (idx > -1) store.testimonials[idx] = item;
  else store.testimonials.unshift(item);
  saveLocalStore(store);
  return item;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  if (supabaseFullAccess) {
    return sbDelete('testimonials', 'id', id);
  }
  if (mongoDb) {
    const res = await mongoDb.collection<TestimonialItem>('testimonials').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const store = readLocalStore();
  const len = store.testimonials.length;
  store.testimonials = store.testimonials.filter((t) => t.id !== id);
  saveLocalStore(store);
  return store.testimonials.length < len;
}

// ================= MEDIA LIBRARY =================

export async function getMediaAssets(folder?: string): Promise<MediaAsset[]> {
  let list: MediaAsset[] | null = null;
  if (supabaseFullAccess || supabaseActive) {
    try {
      const rows = await sbSelect<{ data: MediaAsset }>('media_assets', {
        select: 'data',
        order: 'created_at.desc',
      });
      if (supabaseFullAccess || rows.length > 0) list = rows.map((r) => r.data);
    } catch {
      list = null;
    }
  }
  if (!list) {
    if (mongoDb) {
      list = await mongoDb
        .collection<MediaAsset>('media_assets')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
    } else {
      list = [...readLocalStore().media].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
  }
  if (folder && folder !== 'all') {
    list = list.filter((m) => m.folder === folder);
  }
  return list;
}

export async function addMediaAsset(asset: MediaAsset): Promise<MediaAsset> {
  if (supabaseFullAccess) {
    await sbUpsert(
      'media_assets',
      { id: asset.id, folder: asset.folder, data: asset, created_at: asset.createdAt || new Date().toISOString() },
      'id'
    );
    return asset;
  }
  if (mongoDb) {
    await mongoDb.collection<MediaAsset>('media_assets').insertOne({ ...asset });
    return asset;
  }
  const store = readLocalStore();
  store.media.unshift(asset);
  saveLocalStore(store);
  return asset;
}

export async function updateMediaAssetMeta(
  id: string,
  updates: { title?: string; description?: string; folder?: MediaAsset['folder'] }
): Promise<MediaAsset | null> {
  if (supabaseFullAccess) {
    const rows = await sbSelect<{ data: MediaAsset }>('media_assets', {
      select: 'data',
      id: `eq.${id}`,
      limit: '1',
    });
    const existing = rows[0]?.data;
    if (!existing) return null;
    const next: MediaAsset = {
      ...existing,
      title: updates.title?.trim() || existing.title,
      description: updates.description !== undefined ? updates.description.trim() : existing.description,
      folder: updates.folder || existing.folder,
    };
    await sbPatch('media_assets', 'id', id, { folder: next.folder, data: next });
    return next;
  }
  if (mongoDb) {
    const existing = await mongoDb.collection<MediaAsset>('media_assets').findOne({ id }, { projection: { _id: 0 } });
    if (!existing) return null;
    const next: MediaAsset = {
      ...existing,
      title: updates.title?.trim() || existing.title,
      description: updates.description !== undefined ? updates.description.trim() : existing.description,
      folder: updates.folder || existing.folder,
    };
    await mongoDb.collection<MediaAsset>('media_assets').updateOne({ id }, { $set: next });
    return next;
  }
  const store = readLocalStore();
  const idx = store.media.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  const existing = store.media[idx];
  const next: MediaAsset = {
    ...existing,
    title: updates.title?.trim() || existing.title,
    description: updates.description !== undefined ? updates.description.trim() : existing.description,
    folder: updates.folder || existing.folder,
  };
  store.media[idx] = next;
  saveLocalStore(store);
  return next;
}

export async function deleteMediaAsset(id: string): Promise<boolean> {
  const assets = await getMediaAssets();
  const target = assets.find((a) => a.id === id);
  if (!target || target.readonly) return false;

  if (target.url.startsWith('/uploads/')) {
    const rel = target.url.replace(/^\/uploads\//, '');
    const resolved = path.resolve(UPLOADS_DIR, rel);
    if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  }

  if (supabaseFullAccess) {
    return sbDelete('media_assets', 'id', id);
  }
  if (mongoDb) {
    const res = await mongoDb.collection<MediaAsset>('media_assets').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const store = readLocalStore();
  store.media = store.media.filter((m) => m.id !== id);
  saveLocalStore(store);
  return true;
}

// ================= DASHBOARD ANALYTICS (100% DB-DERIVED) =================

export async function computeDashboardStats(): Promise<DashboardStats> {
  const [products, categories, orders, customers, promotions, contacts, activities] = await Promise.all([
    queryProducts({ includeUnpublished: true }),
    getCategories(true),
    getAllOrders(),
    getCustomersList(),
    getPromotions(true),
    getAllContacts(),
    getActivityLogs(15),
  ]);

  const totalProducts = products.length;
  const publishedProducts = products.filter((p) => p.published !== false).length;
  const outOfStockProducts = products.filter(
    (p) => !p.inStock || (typeof p.stockQuantity === 'number' && p.stockQuantity <= 0)
  ).length;

  const pendingStatuses = new Set(['Pending', 'Pending WhatsApp Confirmation', 'Processing']);
  const completedStatuses = new Set(['Delivered', 'Confirmed', 'Confirmed via Storefront']);

  let pendingOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let totalRevenue = 0;

  const statusCounts = new Map<string, number>();
  const productSalesMap = new Map<
    string,
    { productId: string; name: string; brand: string; unitsSold: number; revenue: number }
  >();

  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) || 0) + 1);
    if (order.status === 'Cancelled') {
      cancelledOrders += 1;
    } else {
      totalRevenue += order.total;
      if (pendingStatuses.has(order.status)) pendingOrders += 1;
      if (completedStatuses.has(order.status)) completedOrders += 1;
      for (const item of order.items) {
        const prev = productSalesMap.get(item.productId) || {
          productId: item.productId,
          name: item.name,
          brand: item.brand,
          unitsSold: 0,
          revenue: 0,
        };
        prev.unitsSold += item.quantity;
        prev.revenue += item.lineTotal;
        productSalesMap.set(item.productId, prev);
      }
    }
  }

  // Monthly revenue (last 6 calendar months derived directly from orders)
  const now = new Date();
  const monthlyRevenue: Array<{ label: string; revenue: number; orders: number }> = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const monthOrders = orders.filter((o) => {
      if (o.status === 'Cancelled') return false;
      const od = new Date(o.createdAt);
      return od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth();
    });
    monthlyRevenue.push({
      label,
      revenue: monthOrders.reduce((sum, o) => sum + o.total, 0),
      orders: monthOrders.length,
    });
  }

  // Weekly sales performance (last 7 days derived directly from orders)
  const weeklySales: Array<{ label: string; revenue: number; orders: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayOrders = orders.filter((o) => o.status !== 'Cancelled' && o.createdAt.slice(0, 10) === key);
    weeklySales.push({
      label,
      revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      orders: dayOrders.length,
    });
  }

  const bestSellingProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
    .slice(0, 6);

  return {
    totalProducts,
    publishedProducts,
    outOfStockProducts,
    totalCategories: categories.length,
    totalOrders: orders.length,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers: customers.length,
    totalRevenue,
    activePromotions: promotions.length,
    totalMessages: contacts.length,
    monthlyRevenue,
    weeklySales,
    statusBreakdown: Array.from(statusCounts.entries()).map(([status, count]) => ({ status, count })),
    bestSellingProducts,
    recentOrders: orders.slice(0, 8),
    recentActivities: activities,
  };
}
