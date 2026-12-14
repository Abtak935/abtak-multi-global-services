import React, { useEffect, useState } from 'react';
import {
  Activity,
  Copy,
  Edit3,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ActivityLogEntry,
  MediaAsset,
  PromotionCampaign,
  TestimonialItem,
} from '../../../shared/types';
import { useAdminAuth } from '../AdminAuthContext';
import {
  ConfirmDialog,
  ImagePickerField,
  readApiJsonSafe,
  uploadImageAsset,
} from '../components/AdminUiPrimitives';

// ================= PROMOTIONS SECTION =================

export function PromotionsManagementSection({ onNotice }: { onNotice: (msg: string) => void }) {
  const { adminFetch } = useAdminAuth();
  const [promos, setPromos] = useState<PromotionCampaign[]>([]);
  const [editing, setEditing] = useState<Partial<PromotionCampaign> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    const res = await adminFetch('/api/admin/promotions');
    if (res.ok) {
      const d = await res.json();
      setPromos(d.promotions || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const res = await adminFetch('/api/admin/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice('Promotional campaign saved & synced.');
        setEditing(null);
        await load();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not save promotional campaign.');
      }
    } catch {
      onNotice('Network error while saving promotional campaign.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await adminFetch(`/api/admin/promotions/${encodeURIComponent(deleteId)}`, {
        method: 'DELETE',
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice('Promotion deleted.');
        await load();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not delete promotion.');
      }
    } catch {
      onNotice('Network error while deleting promotion.');
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#041B58]">
            Promotions, Flash Sales &amp; Scheduled Offers
          </h2>
          <p className="text-xs text-[#51607F]">
            Expired campaigns automatically stop displaying on the public storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: 'Weekend Tech Flash Deal',
              subtitle: 'Up to 15% off smartwatches, earbuds & power banks.',
              type: 'flash_sale',
              badgeText: 'Limited Offer',
              discountPercent: 15,
              bannerImage: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
              ctaLabel: 'Shop Offers',
              ctaPath: '/shop',
              startDate: new Date().toISOString().slice(0, 16),
              endDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 16),
              showCountdown: true,
              active: true,
            })
          }
          className="h-10 px-4 rounded-lg bg-[#F6C300] text-[#041B58] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Campaign</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-[#E3E9F4] p-5 space-y-4"
        >
          <h3 className="font-bold text-base text-[#041B58]">Campaign Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              type="text"
              value={editing.title || ''}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="Campaign Headline"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <select
              value={editing.type || 'flash_sale'}
              onChange={(e) =>
                setEditing({ ...editing, type: e.target.value as PromotionCampaign['type'] })
              }
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
            >
              <option value="flash_sale">Flash Sale</option>
              <option value="banner">Homepage Banner</option>
              <option value="discount">Discount Campaign</option>
              <option value="featured">Featured Spotlight</option>
              <option value="new_arrival">New Arrivals Campaign</option>
            </select>
            <input
              type="text"
              value={editing.subtitle || ''}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              placeholder="Promotional Message"
              className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Start Date &amp; Time</label>
              <input
                type="datetime-local"
                value={
                  editing.startDate && !Number.isNaN(new Date(editing.startDate).getTime())
                    ? editing.startDate.slice(0, 16)
                    : ''
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setEditing({ ...editing, startDate: '' });
                    return;
                  }
                  const parsed = new Date(val);
                  if (!Number.isNaN(parsed.getTime())) {
                    setEditing({ ...editing, startDate: parsed.toISOString() });
                  }
                }}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">End Date &amp; Time</label>
              <input
                type="datetime-local"
                value={
                  editing.endDate && !Number.isNaN(new Date(editing.endDate).getTime())
                    ? editing.endDate.slice(0, 16)
                    : ''
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    setEditing({ ...editing, endDate: '' });
                    return;
                  }
                  const parsed = new Date(val);
                  if (!Number.isNaN(parsed.getTime())) {
                    setEditing({ ...editing, endDate: parsed.toISOString() });
                  }
                }}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <input
              type="text"
              value={editing.ctaLabel || ''}
              onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
              placeholder="CTA Button Text"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={editing.ctaPath || ''}
              onChange={(e) => setEditing({ ...editing, ctaPath: e.target.value })}
              placeholder="CTA Route (/shop)"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <ImagePickerField
            label="Campaign Banner Photo"
            folder="banners"
            value={editing.bannerImage || ''}
            onChange={(url) => setEditing({ ...editing, bannerImage: url })}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-4 text-xs sm:text-sm font-bold text-[#041B58]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.active !== false}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                <span>Campaign Active</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.showCountdown)}
                  onChange={(e) => setEditing({ ...editing, showCountdown: e.target.checked })}
                />
                <span>Show Countdown Timer</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 px-4 rounded-lg border border-[#D4DEEF] text-sm font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-lg bg-[#062575] text-white text-sm font-bold"
              >
                Save Campaign
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {promos.map((p) => {
          const expired = p.endDate && new Date(p.endDate).getTime() < Date.now();
          return (
            <div key={p.id} className="bg-white rounded-xl border border-[#E3E9F4] p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#062575]">
                    {p.type.replace('_', ' ')} ·{' '}
                    {expired ? 'Expired (Hidden)' : p.active ? 'Live Active' : 'Paused'}
                  </span>
                  <h3 className="font-display text-base font-extrabold text-[#041B58] mt-0.5">
                    {p.title}
                  </h3>
                  <p className="text-xs text-[#51607F] mt-1">{p.subtitle}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="w-8 h-8 rounded-lg border border-[#D4DEEF] flex items-center justify-center text-[#062575]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(p.id)}
                    className="w-8 h-8 rounded-lg border border-red-200 flex items-center justify-center text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-[#51607F] tabular-nums">
                Window:{' '}
                {p.startDate && !Number.isNaN(new Date(p.startDate).getTime())
                  ? new Date(p.startDate).toLocaleDateString()
                  : 'Open'}{' '}
                &rarr;{' '}
                {p.endDate && !Number.isNaN(new Date(p.endDate).getTime())
                  ? new Date(p.endDate).toLocaleDateString()
                  : 'Ongoing'}
              </p>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Promotion"
        message="Remove this promotional campaign permanently?"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// ================= TESTIMONIALS SECTION =================

export function TestimonialsManagementSection({ onNotice }: { onNotice: (msg: string) => void }) {
  const { adminFetch } = useAdminAuth();
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [editing, setEditing] = useState<Partial<TestimonialItem> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    const res = await adminFetch('/api/admin/testimonials');
    if (res.ok) {
      const d = await res.json();
      setItems(d.testimonials || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const res = await adminFetch('/api/admin/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice('Testimonial saved & synced with storefront.');
        setEditing(null);
        await load();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not save testimonial.');
      }
    } catch {
      onNotice('Network error while saving testimonial.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await adminFetch(`/api/admin/testimonials/${encodeURIComponent(deleteId)}`, {
        method: 'DELETE',
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice('Testimonial deleted.');
        await load();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not delete testimonial.');
      }
    } catch {
      onNotice('Network error while deleting testimonial.');
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#041B58]">
            Customer Testimonials
          </h2>
          <p className="text-xs text-[#51607F]">
            Add verified customer reviews and choose which appear on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              role: 'Verified Customer',
              product: '',
              quote: '',
              rating: 5,
              photoUrl: '',
              published: true,
              showOnHomepage: true,
              isSample: false,
            })
          }
          className="h-10 px-4 rounded-lg bg-[#F6C300] text-[#041B58] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#E3E9F4] p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              type="text"
              value={editing.name || ''}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Customer Name"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={editing.role || ''}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
              placeholder="Location / Role"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={editing.product || ''}
              onChange={(e) => setEditing({ ...editing, product: e.target.value })}
              placeholder="Purchased Gadget"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <textarea
              required
              rows={3}
              value={editing.quote || ''}
              onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              placeholder="Customer Review Quote"
              className="md:col-span-3 p-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#233256]">Rating:</span>
              <select
                value={editing.rating ?? 5}
                onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                className="h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#041B58]">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              <span>Published</span>
            </label>
            <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#041B58]">
              <input
                type="checkbox"
                checked={editing.showOnHomepage !== false}
                onChange={(e) => setEditing({ ...editing, showOnHomepage: e.target.checked })}
              />
              <span>Show on Homepage</span>
            </label>
          </div>

          <ImagePickerField
            label="Customer Photo (With Permission, Optional)"
            folder="testimonials"
            value={editing.photoUrl || ''}
            onChange={(url) => setEditing({ ...editing, photoUrl: url })}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-10 px-4 rounded-lg border border-[#D4DEEF] text-sm font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#062575] text-white text-sm font-bold"
            >
              Save Testimonial
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-[#E3E9F4] p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {t.photoUrl && (
                  <img
                    src={t.photoUrl}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#D4DEEF]"
                  />
                )}
                <div>
                  <p className="font-bold text-sm text-[#041B58]">{t.name}</p>
                  <p className="text-xs text-[#51607F]">
                    {t.role} &middot; {t.product}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing(t)}
                  className="w-8 h-8 rounded-lg border border-[#D4DEEF] flex items-center justify-center text-[#062575]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(t.id)}
                  className="w-8 h-8 rounded-lg border border-red-200 flex items-center justify-center text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[#F6C300]">
              {Array.from({ length: t.rating }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
              <span className="ml-2 text-[11px] font-bold text-[#51607F]">
                {t.published ? 'Published' : 'Hidden'} ·{' '}
                {t.showOnHomepage ? 'Homepage Active' : 'Archived'}
              </span>
            </div>
            <p className="text-sm text-[#233256]">&ldquo;{t.quote}&rdquo;</p>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Testimonial"
        message="Remove this customer review?"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// ================= MEDIA LIBRARY SECTION =================

export function MediaLibrarySection({ onNotice }: { onNotice: (msg: string) => void }) {
  const { adminFetch } = useAdminAuth();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState<MediaAsset['folder']>('products');
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    const res = await adminFetch(`/api/admin/media?folder=${encodeURIComponent(folder)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const d = await res.json();
      setAssets(d.media || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folder]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      let uploadedCount = 0;
      let lastError = '';
      for (const file of Array.from(files)) {
        const result = await uploadImageAsset(adminFetch, file, uploadFolder);
        if (result.error || !result.asset) {
          lastError = result.error || `Failed to upload "${file.name}".`;
        } else {
          uploadedCount += 1;
        }
      }
      if (uploadedCount > 0) {
        onNotice(`Uploaded ${uploadedCount} image${uploadedCount === 1 ? '' : 's'} to ${uploadFolder}.`);
      } else if (lastError) {
        onNotice(lastError);
      }
      await load();
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await adminFetch(`/api/admin/media/${encodeURIComponent(deleteId)}`, {
        method: 'DELETE',
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice('Media asset deleted.');
        await load();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not delete asset.');
      }
    } catch {
      onNotice('Network error while deleting media asset.');
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'banners', 'flyers', 'products', 'categories', 'services', 'testimonials', 'branding', 'general'].map(
            (f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${
                  folder === f
                    ? 'bg-[#062575] text-white'
                    : 'bg-[#F7F9FC] text-[#233256] hover:bg-[#EEF3FF]'
                }`}
              >
                {f}
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value as MediaAsset['folder'])}
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs font-bold capitalize"
          >
            <option value="products">Folder: Products</option>
            <option value="banners">Folder: Banners</option>
            <option value="flyers">Folder: Flyers</option>
            <option value="categories">Folder: Categories</option>
            <option value="services">Folder: Services</option>
            <option value="branding">Folder: Branding</option>
            <option value="testimonials">Folder: Testimonials</option>
            <option value="general">Folder: General</option>
          </select>
          <label className="h-10 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Image(s)'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleUpload(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {assets.map((asset) => (
          <div key={asset.id} className="bg-white rounded-xl border border-[#E3E9F4] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F7F9FC] overflow-hidden">
              <img src={asset.url} alt={asset.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <p className="font-bold text-sm text-[#041B58] truncate">{asset.title}</p>
                <p className="text-[11px] text-[#51607F] capitalize">{asset.folder}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF2FA]">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(asset.url);
                    onNotice(`Copied path: ${asset.url}`);
                  }}
                  className="text-xs font-bold text-[#062575] inline-flex items-center gap-1 hover:underline"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Path</span>
                </button>
                {!asset.readonly && (
                  <button
                    type="button"
                    onClick={() => setDeleteId(asset.id)}
                    className="text-xs font-bold text-red-600 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Uploaded Image"
        message="Delete this uploaded image file from persistent storage?"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// ================= ACTIVITY LOG SECTION =================

export function ActivityLogSection() {
  const { adminFetch } = useAdminAuth();
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/activities')
      .then((r) => (r.ok ? r.json() : { activities: [] }))
      .then((d) => setLogs(d.activities || []))
      .finally(() => setLoading(false));
  }, [adminFetch]);

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E3E9F4] flex items-center gap-2">
        <Activity className="w-5 h-5 text-[#062575]" />
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Administrator Activity Log
        </h2>
      </div>
      {loading ? (
        <div className="p-8 text-center text-sm text-[#51607F]">Loading activity history...</div>
      ) : logs.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#51607F]">No activity logged yet.</div>
      ) : (
        <div className="divide-y divide-[#EEF2FA]">
          {logs.map((entry) => (
            <div key={entry.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
              <div>
                <span className="font-bold text-[#041B58]">{entry.action}</span>
                <span className="text-[#51607F]"> — {entry.detail}</span>
              </div>
              <span className="text-xs text-[#6B7A99] tabular-nums shrink-0">
                {new Date(entry.at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
