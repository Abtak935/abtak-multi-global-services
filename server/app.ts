import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response } from 'express';
import {
  checkBruteForceLock,
  clearAdminSessionCookie,
  clearFailedLogins,
  createRequireAdminMiddleware,
  createSessionRecord,
  extractSessionToken,
  getClientIp,
  hashPassword,
  hashToken,
  isEnvPasswordActive,
  isSessionActive,
  recordFailedLogin,
  setAdminSessionCookie,
  verifyAdminCredential,
} from './auth.js';
import {
  addMediaAsset,
  BUNDLED_UPLOADS_DIR,
  computeDashboardStats,
  createContactRecord,
  createOrderRecord,
  deleteAdminSessionByHash,
  deleteCategory,
  deleteMediaAsset,
  deleteProductById,
  deletePromotion,
  deleteTestimonial,
  discardCmsDraft,
  findProductBySlug,
  getActivityLogs,
  getAdminAuthRecord,
  getAdminSessionByHash,
  getAllContacts,
  getAllOrders,
  getCategories,
  getCmsBundle,
  getCustomersList,
  getMediaAssets,
  getPromotions,
  getTestimonials,
  initDatabase,
  logActivity,
  lookupOrder,
  publishCmsDraft,
  queryProducts,
  saveAdminSession,
  saveCmsDraft,
  saveProduct,
  savePromotion,
  saveTestimonial,
  touchAdminSession,
  updateAdminPasswordHash,
  updateContactStatus,
  updateMediaAssetMeta,
  updateOrderStatus,
  upsertCategory,
  UPLOADS_DIR,
} from './db.js';
import type {
  CategoryMeta,
  ContactMessageInput,
  MediaAsset,
  OrderInput,
  OrderStatus,
  Product,
  PromotionCampaign,
  SiteCmsState,
  TestimonialItem,
} from '../shared/types.js';

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function hasOperatorInjection(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) return obj.some(hasOperatorInjection);
  for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
    if (key.startsWith('$') || key.includes('.')) return true;
    if (hasOperatorInjection(val)) return true;
  }
  return false;
}

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/x-png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function detectImageExtFromMagicBytes(buf: Buffer): { ext: string; mimeType: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', mimeType: 'image/png' };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mimeType: 'image/jpeg' };
  }
  if (buf.subarray(0, 3).toString('ascii') === 'GIF') {
    return { ext: 'gif', mimeType: 'image/gif' };
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }
  return null;
}

const ALLOWED_FOLDERS = new Set<MediaAsset['folder']>([
  'banners',
  'flyers',
  'products',
  'categories',
  'services',
  'testimonials',
  'branding',
  'general',
]);

function verifyImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === 'png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === 'jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === 'gif') {
    return buf.subarray(0, 3).toString('ascii') === 'GIF';
  }
  if (ext === 'webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export async function createApp() {
  const dbStatus = await initDatabase();
  const isVercel = Boolean(process.env.VERCEL);
  const app = express();

  app.set('trust proxy', 1);

  // Serve persistent uploaded images safely (writable dir first, bundled seed dir second)
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '1d',
      etag: true,
      fallthrough: true,
    })
  );
  if (BUNDLED_UPLOADS_DIR !== UPLOADS_DIR && fs.existsSync(BUNDLED_UPLOADS_DIR)) {
    app.use(
      '/uploads',
      express.static(BUNDLED_UPLOADS_DIR, {
        maxAge: '1d',
        etag: true,
        fallthrough: true,
      })
    );
  }
  app.use('/uploads', (_req: Request, res: Response) => {
    res.status(404).end();
  });

  // Prevent stale caching of dynamic storefront & admin API responses
  app.use('/api', (_req: Request, res: Response, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  // Dedicated larger parser only for base64 image uploads
  app.use('/api/admin/media/upload', express.json({ limit: isVercel ? '4.5mb' : '20mb' }));
  app.use('/api/admin', express.json({ limit: '2mb' }));
  app.use(express.json({ limit: '120kb' }));

  const requireAdmin = createRequireAdminMiddleware({
    getSessionByHash: getAdminSessionByHash,
    touchSession: touchAdminSession,
    deleteSessionByHash: deleteAdminSessionByHash,
  });

  // ================= PUBLIC ENDPOINTS =================

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      storage: dbStatus.mode,
      runtime: isVercel ? 'vercel-serverless' : 'node',
      supabase: dbStatus.supabase
        ? {
            configured: dbStatus.supabase.configured,
            ready: dbStatus.supabase.ready,
            keyRole: dbStatus.supabase.keyRole,
            missingTables: dbStatus.supabase.missingTables,
          }
        : undefined,
    });
  });

  app.get('/api/categories', async (_req: Request, res: Response) => {
    try {
      const categories = await getCategories(false);
      res.json({ categories });
    } catch {
      res.status(500).json({ error: 'Unable to load categories.' });
    }
  });

  app.get('/api/site-content', async (req: Request, res: Response) => {
    try {
      let useDraft = false;
      if (req.query.preview === 'draft') {
        const { token } = extractSessionToken(req);
        if (token) {
          const sess = await getAdminSessionByHash(hashToken(token));
          if (sess && isSessionActive(sess)) {
            useDraft = true;
          }
        }
      }

      const [bundle, categories, promotions, testimonials] = await Promise.all([
        getCmsBundle(),
        getCategories(useDraft),
        getPromotions(!useDraft),
        getTestimonials(!useDraft),
      ]);

      res.json({
        cms: useDraft ? bundle.draft : bundle.published,
        isPreview: useDraft,
        categories,
        promotions,
        testimonials,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load storefront configuration.' });
    }
  });

  app.get('/api/products', async (req: Request, res: Response) => {
    try {
      const products = await queryProducts({
        category: cleanText(req.query.category, 60) || undefined,
        brand: cleanText(req.query.brand, 60) || undefined,
        q: cleanText(req.query.q, 120) || undefined,
        sort: cleanText(req.query.sort, 30) || undefined,
        featured: req.query.featured === 'true',
        deals: req.query.deals === 'true',
        bestseller: req.query.bestseller === 'true',
        newarrival: req.query.newarrival === 'true',
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        includeUnpublished: false,
      });
      res.json({ products });
    } catch {
      res.status(500).json({ error: 'Unable to load products.' });
    }
  });

  app.get('/api/products/suggestions', async (req: Request, res: Response) => {
    try {
      const q = cleanText(req.query.q, 80).toLowerCase();
      if (!q) {
        res.json({ products: [], categories: [], brands: [] });
        return;
      }
      const [matchedProducts, categories] = await Promise.all([
        queryProducts({ q, includeUnpublished: false }),
        getCategories(false),
      ]);
      const matchedCategories = categories
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.tagline.toLowerCase().includes(q) ||
            c.brands.some((b) => b.toLowerCase().includes(q))
        )
        .slice(0, 4);

      const brandSet = new Set<string>();
      for (const p of matchedProducts) {
        if (p.brand.toLowerCase().includes(q)) brandSet.add(p.brand);
      }

      res.json({
        products: matchedProducts.slice(0, 6),
        categories: matchedCategories,
        brands: Array.from(brandSet).slice(0, 4),
      });
    } catch {
      res.status(500).json({ error: 'Unable to fetch suggestions.' });
    }
  });

  app.get('/api/products/:slug', async (req: Request, res: Response) => {
    try {
      const slug = cleanText(req.params.slug, 120);
      const data = await findProductBySlug(slug, false);
      if (!data) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json(data);
    } catch {
      res.status(500).json({ error: 'Unable to load product details.' });
    }
  });

  app.post('/api/orders', async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input format.' });
        return;
      }

      const body = req.body as Partial<OrderInput>;
      const fullName = cleanText(body.fullName, 120);
      const phone = cleanText(body.phone, 30);
      const whatsapp = cleanText(body.whatsapp, 30) || phone;
      const email = cleanText(body.email, 120);
      const address = cleanText(body.address, 250);
      const state = cleanText(body.state, 60);
      const city = cleanText(body.city, 80);
      const notes = cleanText(body.notes, 400);
      const paymentMethod =
        body.paymentMethod === 'bank_transfer_inquiry' || body.paymentMethod === 'online_placeholder'
          ? body.paymentMethod
          : 'whatsapp_order';

      if (
        fullName.length < 2 ||
        phone.replace(/\D/g, '').length < 8 ||
        !email.includes('@') ||
        address.length < 5 ||
        !state ||
        !city ||
        !Array.isArray(body.items) ||
        body.items.length === 0
      ) {
        res.status(400).json({ error: 'Please complete all required delivery and item fields.' });
        return;
      }

      const items = body.items.slice(0, 30).map((item) => ({
        productId: cleanText(item?.productId, 80),
        color: cleanText(item?.color, 60),
        quantity: typeof item?.quantity === 'number' ? item.quantity : 1,
      }));

      const order = await createOrderRecord({
        fullName,
        phone,
        whatsapp,
        email,
        address,
        state,
        city,
        notes,
        paymentMethod,
        items,
      });

      await logActivity('order', 'New Customer Order', `Order ${order.orderNumber} placed (${order.items.length} items)`);
      res.status(201).json({ order });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to submit order.',
      });
    }
  });

  app.get('/api/orders/lookup', async (req: Request, res: Response) => {
    try {
      const orderNumber = cleanText(req.query.orderNumber, 40);
      const phone = cleanText(req.query.phone, 30);
      const order = await lookupOrder(orderNumber, phone);
      if (!order) {
        res.status(404).json({ error: 'No matching order found for that reference and phone number.' });
        return;
      }
      res.json({ order });
    } catch {
      res.status(500).json({ error: 'Unable to look up order.' });
    }
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input format.' });
        return;
      }

      const body = req.body as Partial<ContactMessageInput>;
      const name = cleanText(body.name, 100);
      const phone = cleanText(body.phone, 30);
      const email = cleanText(body.email, 120);
      const subject = cleanText(body.subject, 140);
      const message = cleanText(body.message, 1500);

      if (name.length < 2 || !email.includes('@') || message.length < 10) {
        res.status(400).json({ error: 'Please enter your name, a valid email, and a detailed message.' });
        return;
      }

      const record = await createContactRecord({ name, phone, email, subject, message });
      await logActivity('order', 'New Contact Inquiry', `Inquiry ${record.id} received (${subject})`);
      res.status(201).json({ contact: record });
    } catch {
      res.status(500).json({ error: 'Unable to save contact message.' });
    }
  });

  // ================= ADMIN AUTH ENDPOINTS =================

  app.get('/api/admin/auth/session', async (req: Request, res: Response) => {
    try {
      const { token } = extractSessionToken(req);
      if (!token) {
        res.json({ authenticated: false, envOverrideActive: isEnvPasswordActive() });
        return;
      }
      const tokenHash = hashToken(token);
      const session = await getAdminSessionByHash(tokenHash);
      if (!session || !isSessionActive(session)) {
        if (session) await deleteAdminSessionByHash(tokenHash);
        clearAdminSessionCookie(req, res);
        res.json({ authenticated: false, envOverrideActive: isEnvPasswordActive() });
        return;
      }
      await touchAdminSession(tokenHash);
      const authRec = await getAdminAuthRecord();
      res.json({
        authenticated: true,
        rememberMe: session.rememberMe,
        passwordUpdatedAt: authRec.passwordUpdatedAt,
        envOverrideActive: isEnvPasswordActive(),
      });
    } catch {
      res.status(500).json({ error: 'Unable to check session status.' });
    }
  });

  app.post('/api/admin/auth/login', async (req: Request, res: Response) => {
    try {
      const ip = getClientIp(req);
      const lockStatus = checkBruteForceLock(ip);
      if (lockStatus.locked) {
        res.status(429).json({
          error: `Too many failed login attempts. Please try again in ${Math.ceil(
            lockStatus.retryAfterSeconds / 60
          )} minute(s).`,
          retryAfterSeconds: lockStatus.retryAfterSeconds,
        });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const rememberMe = Boolean(req.body?.rememberMe);
      if (!password || password.length > 128) {
        res.status(400).json({ error: 'Please enter the administrator password.' });
        return;
      }

      const authRec = await getAdminAuthRecord();
      const valid = verifyAdminCredential(password, authRec.passwordHash);
      if (!valid) {
        const failed = recordFailedLogin(ip);
        if (failed.locked) {
          res.status(429).json({
            error: 'Too many failed attempts. Login temporarily locked for 15 minutes.',
            retryAfterSeconds: failed.retryAfterSeconds,
          });
          return;
        }
        res.status(401).json({
          error: `Incorrect administrator password. ${failed.attemptsRemaining} attempt(s) remaining before temporary lock.`,
          attemptsRemaining: failed.attemptsRemaining,
        });
        return;
      }

      clearFailedLogins(ip);
      const { rawToken, record } = createSessionRecord(
        rememberMe,
        String(req.headers['user-agent'] || '')
      );
      await saveAdminSession(record);
      setAdminSessionCookie(req, res, rawToken, rememberMe);
      await logActivity('auth', 'Administrator Login', 'Signed in to ABTAK Admin Dashboard');

      res.json({
        authenticated: true,
        token: rawToken,
        rememberMe,
        passwordUpdatedAt: authRec.passwordUpdatedAt,
        envOverrideActive: isEnvPasswordActive(),
      });
    } catch {
      res.status(500).json({ error: 'Authentication service error.' });
    }
  });

  app.post('/api/admin/auth/logout', async (req: Request, res: Response) => {
    try {
      const { token } = extractSessionToken(req);
      if (token) {
        await deleteAdminSessionByHash(hashToken(token));
      }
      clearAdminSessionCookie(req, res);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to complete logout.' });
    }
  });

  app.post('/api/admin/auth/change-password', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (isEnvPasswordActive()) {
        res.status(400).json({
          error:
            'Administrator password is currently managed via environment variable ADMIN_PASSWORD. Remove or update ADMIN_PASSWORD in your environment settings to change it here.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
      if (!currentPassword || newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({
          error: 'Current password is required and the new password must be at least 6 characters.',
        });
        return;
      }

      const authRec = await getAdminAuthRecord();
      if (!verifyAdminCredential(currentPassword, authRec.passwordHash)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const newHash = hashPassword(newPassword);
      await updateAdminPasswordHash(newHash);

      const { rawToken, record } = createSessionRecord(
        false,
        String(req.headers['user-agent'] || '')
      );
      await saveAdminSession(record);
      setAdminSessionCookie(req, res, rawToken, false);
      await logActivity('auth', 'Password Changed', 'Administrator password was securely updated');

      res.json({
        ok: true,
        token: rawToken,
        passwordUpdatedAt: new Date().toISOString(),
      });
    } catch {
      res.status(500).json({ error: 'Unable to update administrator password.' });
    }
  });

  // ================= PROTECTED ADMIN API ROUTES =================

  app.get('/api/admin/dashboard', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const stats = await computeDashboardStats();
      res.json({ stats });
    } catch {
      res.status(500).json({ error: 'Unable to load dashboard analytics.' });
    }
  });

  // --- CMS Draft & Publish ---
  app.get('/api/admin/cms', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const bundle = await getCmsBundle();
      res.json(bundle);
    } catch {
      res.status(500).json({ error: 'Unable to load website CMS data.' });
    }
  });

  app.put('/api/admin/cms/draft', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const nextDraft = req.body?.draft as SiteCmsState | undefined;
      if (!nextDraft || !nextDraft.home || !nextDraft.settings) {
        res.status(400).json({ error: 'Complete CMS draft payload is required.' });
        return;
      }
      const saved = await saveCmsDraft(nextDraft);
      const sectionNote = cleanText(req.body?.sectionLabel, 60) || 'Website Content';
      await logActivity('cms', 'Draft Saved', `Saved draft updates for ${sectionNote}`);
      res.json({ draft: saved });
    } catch {
      res.status(500).json({ error: 'Unable to save draft.' });
    }
  });

  app.post('/api/admin/cms/publish', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const overrideDraft = req.body?.draft as SiteCmsState | undefined;
      const result = await publishCmsDraft(overrideDraft);
      const sectionNote = cleanText(req.body?.sectionLabel, 60) || 'Live Website';
      await logActivity('cms', 'Changes Published', `Published live changes to ${sectionNote}`);
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Unable to publish changes.' });
    }
  });

  app.post('/api/admin/cms/discard', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const draft = await discardCmsDraft();
      await logActivity('cms', 'Draft Discarded', 'Reverted unpublished draft changes');
      res.json({ draft });
    } catch {
      res.status(500).json({ error: 'Unable to discard draft.' });
    }
  });

  // --- Admin Products ---
  app.get('/api/admin/products', requireAdmin, async (req: Request, res: Response) => {
    try {
      const products = await queryProducts({
        category: cleanText(req.query.category, 60) || undefined,
        q: cleanText(req.query.q, 120) || undefined,
        sort: cleanText(req.query.sort, 30) || undefined,
        includeUnpublished: true,
      });
      res.json({ products });
    } catch {
      res.status(500).json({ error: 'Unable to fetch products.' });
    }
  });

  app.post('/api/admin/products', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const body = req.body as Partial<Product>;
      if (!body.name || Number(body.price) < 0) {
        res.status(400).json({ error: 'Product name and valid price are required.' });
        return;
      }
      const product = await saveProduct(body, true);
      await logActivity('product', 'Product Added', `Created "${product.name}" (₦${product.price.toLocaleString()})`);
      res.status(201).json({ product });
    } catch {
      res.status(500).json({ error: 'Unable to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const id = cleanText(req.params.id, 100);
      const body = req.body as Partial<Product>;
      const product = await saveProduct({ ...body, id }, false);
      await logActivity('product', 'Product Updated', `Updated "${product.name}"`);
      res.json({ product });
    } catch {
      res.status(500).json({ error: 'Unable to update product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 100);
      const deleted = await deleteProductById(id);
      if (!deleted) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      await logActivity('product', 'Product Deleted', `Removed product (${id})`);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to delete product.' });
    }
  });

  // --- Admin Categories ---
  app.get('/api/admin/categories', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const categories = await getCategories(true);
      res.json({ categories });
    } catch {
      res.status(500).json({ error: 'Unable to load categories.' });
    }
  });

  app.post('/api/admin/categories', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const body = req.body as Partial<CategoryMeta>;
      if (!body.name || !(body.slug || body.name)) {
        res.status(400).json({ error: 'Category name is required.' });
        return;
      }
      const category = await upsertCategory({
        slug: body.slug || body.name,
        name: body.name,
        shortName: body.shortName || body.name,
        tagline: body.tagline || '',
        description: body.description || '',
        image: body.image || '/src/assets/images/prod_other_gadgets_1796838417103.jpg',
        banner: body.banner || body.image,
        brands: Array.isArray(body.brands) ? body.brands : [],
        subcategories: Array.isArray(body.subcategories) ? body.subcategories : [],
        seoTitle: body.seoTitle,
        seoDescription: body.seoDescription,
        displayOrder: body.displayOrder,
        featured: body.featured,
        visible: body.visible,
      });
      await logActivity('category', 'Category Saved', `Updated category "${category.name}"`);
      res.json({ category });
    } catch {
      res.status(500).json({ error: 'Unable to save category.' });
    }
  });

  app.delete('/api/admin/categories/:slug', requireAdmin, async (req: Request, res: Response) => {
    try {
      const slug = cleanText(req.params.slug, 80);
      const assigned = await queryProducts({ category: slug, includeUnpublished: true });
      if (assigned.length > 0) {
        res.status(400).json({
          error: `Cannot delete category while ${assigned.length} product(s) belong to it. Reassign or delete those products first.`,
        });
        return;
      }
      const ok = await deleteCategory(slug);
      if (!ok) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      await logActivity('category', 'Category Deleted', `Deleted category "${slug}"`);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to delete category.' });
    }
  });

  // --- Admin Orders, Customers, Contacts ---
  app.get('/api/admin/orders', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const orders = await getAllOrders();
      res.json({ orders });
    } catch {
      res.status(500).json({ error: 'Unable to load orders.' });
    }
  });

  app.patch('/api/admin/orders/:orderNumber/status', requireAdmin, async (req: Request, res: Response) => {
    try {
      const orderNumber = cleanText(req.params.orderNumber, 40);
      const status = cleanText(req.body?.status, 40) as OrderStatus;
      const note = cleanText(req.body?.note, 250);
      const validStatuses = new Set([
        'Pending',
        'Confirmed',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled',
        'Confirmed via Storefront',
        'Pending WhatsApp Confirmation',
      ]);
      if (!validStatuses.has(status)) {
        res.status(400).json({ error: 'Invalid order status.' });
        return;
      }
      const updated = await updateOrderStatus(orderNumber, status, note);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      await logActivity('order', 'Order Status Changed', `${orderNumber} marked as ${status}`);
      res.json({ order: updated });
    } catch {
      res.status(500).json({ error: 'Unable to update order status.' });
    }
  });

  app.get('/api/admin/customers', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const customers = await getCustomersList();
      res.json({ customers });
    } catch {
      res.status(500).json({ error: 'Unable to load customers.' });
    }
  });

  app.get('/api/admin/contacts', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const contacts = await getAllContacts();
      res.json({ contacts });
    } catch {
      res.status(500).json({ error: 'Unable to load contact inquiries.' });
    }
  });

  app.patch('/api/admin/contacts/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 60);
      const status = req.body?.status;
      if (!['New', 'Replied', 'Archived'].includes(status)) {
        res.status(400).json({ error: 'Invalid status.' });
        return;
      }
      const ok = await updateContactStatus(id, status);
      if (!ok) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to update message.' });
    }
  });

  // --- Admin Promotions ---
  app.get('/api/admin/promotions', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const promotions = await getPromotions(false);
      res.json({ promotions });
    } catch {
      res.status(500).json({ error: 'Unable to load promotions.' });
    }
  });

  app.post('/api/admin/promotions', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const promotion = await savePromotion(req.body as Partial<PromotionCampaign>);
      await logActivity('promotion', 'Promotion Saved', `Saved campaign "${promotion.title}"`);
      res.json({ promotion });
    } catch {
      res.status(500).json({ error: 'Unable to save promotion.' });
    }
  });

  app.delete('/api/admin/promotions/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 80);
      const ok = await deletePromotion(id);
      if (!ok) {
        res.status(404).json({ error: 'Promotion not found.' });
        return;
      }
      await logActivity('promotion', 'Promotion Deleted', `Removed promotion (${id})`);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to delete promotion.' });
    }
  });

  // --- Admin Testimonials ---
  app.get('/api/admin/testimonials', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const testimonials = await getTestimonials(false);
      res.json({ testimonials });
    } catch {
      res.status(500).json({ error: 'Unable to load testimonials.' });
    }
  });

  app.post('/api/admin/testimonials', requireAdmin, async (req: Request, res: Response) => {
    try {
      if (hasOperatorInjection(req.body)) {
        res.status(400).json({ error: 'Invalid input.' });
        return;
      }
      const body = req.body as Partial<TestimonialItem>;
      if (!body.name || !body.quote) {
        res.status(400).json({ error: 'Customer name and review quote are required.' });
        return;
      }
      const testimonial = await saveTestimonial(body);
      await logActivity('testimonial', 'Testimonial Saved', `Saved review by "${testimonial.name}"`);
      res.json({ testimonial });
    } catch {
      res.status(500).json({ error: 'Unable to save testimonial.' });
    }
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 80);
      const ok = await deleteTestimonial(id);
      if (!ok) {
        res.status(404).json({ error: 'Testimonial not found.' });
        return;
      }
      await logActivity('testimonial', 'Testimonial Deleted', `Removed testimonial (${id})`);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to delete testimonial.' });
    }
  });

  // --- Admin Persistent Media Library ---
  app.get('/api/admin/media', requireAdmin, async (req: Request, res: Response) => {
    try {
      const folder = cleanText(req.query.folder, 40) || 'all';
      const media = await getMediaAssets(folder);
      res.json({ media });
    } catch {
      res.status(500).json({ error: 'Unable to load media library.' });
    }
  });

  app.post('/api/admin/media/upload', requireAdmin, async (req: Request, res: Response) => {
    let targetPath: string | null = null;
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      const rawFolder = cleanText(req.body?.folder, 30) as MediaAsset['folder'];
      const folder: MediaAsset['folder'] = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'general';
      const title = cleanText(req.body?.title, 120) || 'Uploaded Image';
      const description = cleanText(req.body?.description, 250);
      const origName = cleanText(req.body?.filename, 80) || 'image';

      const commaIdx = dataUrl.indexOf(',');
      if (!dataUrl.startsWith('data:') || commaIdx === -1) {
        res.status(400).json({ error: 'Invalid image upload payload. Please select a PNG, JPG, WEBP, or GIF image.' });
        return;
      }

      const header = dataUrl.slice(5, commaIdx).toLowerCase();
      const rawMime = header.split(';')[0]?.trim() || '';
      const isBase64 = header.includes(';base64');
      if (!isBase64) {
        res.status(400).json({ error: 'Image must be base64 encoded.' });
        return;
      }

      const base64Body = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
      if (!base64Body) {
        res.status(400).json({ error: 'Uploaded image data is empty.' });
        return;
      }

      const buf = Buffer.from(base64Body, 'base64');
      if (buf.length === 0) {
        res.status(400).json({ error: 'Uploaded image could not be decoded.' });
        return;
      }
      const maxUploadBytes = isVercel ? 3 * 1024 * 1024 : 10 * 1024 * 1024;
      if (buf.length > maxUploadBytes) {
        res.status(400).json({
          error: isVercel
            ? 'Image must be smaller than 3MB on serverless deployments.'
            : 'Image must be smaller than 10MB.',
        });
        return;
      }

      const detected = detectImageExtFromMagicBytes(buf);
      if (!detected) {
        res.status(400).json({ error: 'Only valid PNG, JPG, WEBP, and GIF image files are supported.' });
        return;
      }

      const declaredExt = ALLOWED_IMAGE_MIME[rawMime];
      if (declaredExt && declaredExt !== detected.ext && !['image/jpg', 'image/pjpeg', 'image/x-png'].includes(rawMime)) {
        // Trust verified image bytes if MIME label differs slightly
      }
      const ext = detected.ext;
      const mimeType = detected.mimeType;

      if (!verifyImageMagicBytes(buf, ext)) {
        res.status(400).json({ error: 'Invalid image file signature.' });
        return;
      }

      const safeStem = origName
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 32) || 'upload';
      const uniqueName = `${safeStem}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}.${ext}`;

      let assetUrl: string;
      if (isVercel) {
        // Serverless filesystems are ephemeral: persist validated raster image directly in the DB record
        assetUrl = `data:${mimeType};base64,${buf.toString('base64')}`;
      } else {
        const folderDir = path.resolve(UPLOADS_DIR, folder);
        if (!folderDir.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid folder path.' });
          return;
        }
        if (!fs.existsSync(folderDir)) {
          fs.mkdirSync(folderDir, { recursive: true });
        }
        targetPath = path.resolve(folderDir, uniqueName);
        if (!targetPath.startsWith(folderDir + path.sep)) {
          targetPath = null;
          res.status(400).json({ error: 'Invalid destination path.' });
          return;
        }
        fs.writeFileSync(targetPath, buf);
        assetUrl = `/uploads/${folder}/${uniqueName}`;
      }

      const asset: MediaAsset = {
        id: `med-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
        filename: uniqueName,
        url: assetUrl,
        folder,
        title,
        description,
        mimeType,
        size: buf.length,
        readonly: false,
        createdAt: new Date().toISOString(),
      };

      await addMediaAsset(asset);
      await logActivity('media', 'Image Uploaded', `Uploaded "${asset.title}" to ${folder}`);
      res.status(201).json({ asset });
    } catch (err) {
      if (targetPath && fs.existsSync(targetPath)) {
        try {
          fs.unlinkSync(targetPath);
        } catch {
          // ignore cleanup failure
        }
      }
      console.error('Media upload failed:', err);
      res.status(500).json({ error: 'Unable to save uploaded image on the server. Please try again.' });
    }
  });

  app.patch('/api/admin/media/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 80);
      const rawFolder = cleanText(req.body?.folder, 30) as MediaAsset['folder'];
      const updated = await updateMediaAssetMeta(id, {
        title: typeof req.body?.title === 'string' ? cleanText(req.body.title, 120) : undefined,
        description:
          typeof req.body?.description === 'string' ? cleanText(req.body.description, 250) : undefined,
        folder: ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : undefined,
      });
      if (!updated) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }
      res.json({ asset: updated });
    } catch {
      res.status(500).json({ error: 'Unable to update media metadata.' });
    }
  });

  app.delete('/api/admin/media/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 80);
      const ok = await deleteMediaAsset(id);
      if (!ok) {
        res.status(400).json({ error: 'Cannot delete built-in or missing asset.' });
        return;
      }
      await logActivity('media', 'Media Deleted', `Deleted media asset (${id})`);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Unable to delete media.' });
    }
  });

  // --- Admin Activity Logs ---
  app.get('/api/admin/activities', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const activities = await getActivityLogs(100);
      res.json({ activities });
    } catch {
      res.status(500).json({ error: 'Unable to load activity log.' });
    }
  });

  // Ensure JSON error responses for body-parser errors (e.g. 413 Payload Too Large)
  app.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: express.NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({
        error: isVercel
          ? 'Image is too large to upload. Please select an image smaller than 3MB.'
          : 'Image is too large to upload. Please select an image smaller than 10MB.',
      });
      return;
    }
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }
    next(err);
  });

  return { app, dbStatus };
}
