import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CategoryMeta, Product } from '../../../shared/types';
import { formatNaira } from '../../utils/format';
import { useAdminAuth } from '../AdminAuthContext';
import { ConfirmDialog, ImagePickerField, readApiJsonSafe } from '../components/AdminUiPrimitives';

export function CategoriesManagementSection({
  onNotice,
  onCategoriesChanged,
}: {
  onNotice: (msg: string) => void;
  onCategoriesChanged: () => void;
}) {
  const { adminFetch } = useAdminAuth();
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [form, setForm] = useState<CategoryMeta | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/categories');
      if (res.ok) {
        const data = await res.json();
        const list = (data.categories || []) as CategoryMeta[];
        setCategories(list);
        if (!selectedSlug && list.length > 0) {
          setSelectedSlug(list[0].slug);
          setForm(list[0]);
        } else if (selectedSlug) {
          const found = list.find((c) => c.slug === selectedSlug);
          if (found) setForm(found);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const { ok, data } = await readApiJsonSafe(res);
      const savedCat = data.category as CategoryMeta | undefined;
      if (!ok || !savedCat) {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not save category.');
      } else {
        onNotice(`Category "${savedCat.name}" saved and published.`);
        setCreatingNew(false);
        setSelectedSlug(savedCat.slug);
        await loadCategories();
        onCategoriesChanged();
      }
    } catch {
      onNotice('Network error while saving category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteSlug) return;
    try {
      const res = await adminFetch(`/api/admin/categories/${encodeURIComponent(deleteSlug)}`, {
        method: 'DELETE',
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (!ok) {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not delete category.');
      } else {
        onNotice('Category deleted.');
        setSelectedSlug('');
        setForm(null);
        await loadCategories();
        onCategoriesChanged();
      }
    } catch {
      onNotice('Network error while deleting category.');
    }
    setDeleteSlug(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-white rounded-xl border border-[#E3E9F4] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-extrabold text-[#041B58]">
            Categories ({categories.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setCreatingNew(true);
              setSelectedSlug('');
              setForm({
                slug: '',
                name: '',
                shortName: '',
                tagline: '',
                description: '',
                image: '/src/assets/images/prod_other_gadgets_1796838417103.jpg',
                banner: '/src/assets/images/prod_other_gadgets_1796838417103.jpg',
                brands: [],
                subcategories: [],
                seoTitle: '',
                seoDescription: '',
                displayOrder: categories.length + 1,
                featured: false,
                visible: true,
              });
            }}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#F6C300] text-[#041B58] text-xs font-extrabold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Category</span>
          </button>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-11 rounded-lg bg-[#F7F9FC] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[65vh] overflow-y-auto pr-1">
            {categories.map((cat) => {
              const active = !creatingNew && form?.slug === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setCreatingNew(false);
                    setSelectedSlug(cat.slug);
                    setForm(cat);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'bg-[#062575] text-white'
                      : 'bg-[#F7F9FC] text-[#0B1736] hover:bg-[#EEF3FF]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold truncate">{cat.name}</p>
                    <p
                      className={`text-[11px] truncate ${
                        active ? 'text-[#F6C300]' : 'text-[#51607F]'
                      }`}
                    >
                      Order #{cat.displayOrder ?? 1} · {cat.visible === false ? 'Hidden' : 'Visible'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {form && (
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E9F4] pb-3">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#041B58]">
                {creatingNew ? 'Create New Category' : `Manage Category: ${form.name}`}
              </h3>
              {!creatingNew && (
                <p className="text-xs text-[#51607F] font-mono">/category/{form.slug}</p>
              )}
            </div>
            {!creatingNew && (
              <button
                type="button"
                onClick={() => setDeleteSlug(form.slug)}
                className="h-9 px-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Category Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                    slug: creatingNew
                      ? e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '')
                      : form.slug,
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Short Nav Label</label>
              <input
                type="text"
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">URL Slug *</label>
              <input
                required
                disabled={!creatingNew}
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm font-mono disabled:bg-[#F7F9FC]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Display Order</label>
              <input
                type="number"
                min={1}
                value={form.displayOrder ?? 1}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) || 1 })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm tabular-nums"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#233256] mb-1">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#233256] mb-1">
                Category Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">
                Brands (comma separated)
              </label>
              <input
                type="text"
                value={form.brands.join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    brands: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">
                Subcategories (comma separated)
              </label>
              <input
                type="text"
                value={(form.subcategories || []).join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    subcategories: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                placeholder="e.g. Flagships, Budget, Refurbished"
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImagePickerField
              label="Category Card Image"
              folder="categories"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
            />
            <ImagePickerField
              label="Category Page Banner"
              folder="banners"
              value={form.banner || form.image}
              onChange={(url) => setForm({ ...form, banner: url })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E3E9F4]">
            <input
              type="text"
              value={form.seoTitle || ''}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              placeholder="Category SEO Title"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={form.seoDescription || ''}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              placeholder="Category SEO Description"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#041B58]">
                <input
                  type="checkbox"
                  checked={Boolean(form.featured)}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Featured Category</span>
              </label>
              <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#041B58]">
                <input
                  type="checkbox"
                  checked={form.visible !== false}
                  onChange={(e) => setForm({ ...form, visible: e.target.checked })}
                />
                <span>Visible on Website</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="h-11 px-6 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save &amp; Publish Category</span>
            </button>
          </div>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(deleteSlug)}
        title="Delete Category"
        message={`Delete category "${deleteSlug}"? Categories that still contain products cannot be deleted until reassigned.`}
        onCancel={() => setDeleteSlug(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// ================= PRODUCTS MANAGEMENT =================

export function ProductsManagementSection({
  onNotice,
}: {
  onNotice: (msg: string) => void;
}) {
  const { adminFetch } = useAdminAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [editing, setEditing] = useState<{ product: Partial<Product>; isNew: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [quickCatOpen, setQuickCatOpen] = useState<'none' | 'inline' | 'modal'>('none');
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatShortName, setQuickCatShortName] = useState('');
  const [quickCatSaving, setQuickCatSaving] = useState(false);
  const [quickCatError, setQuickCatError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        adminFetch('/api/admin/products'),
        adminFetch('/api/admin/categories'),
      ]);
      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products || []);
      }
      if (catRes.ok) {
        const c = await catRes.json();
        setCategories(c.categories || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (catFilter !== 'all') list = list.filter((p) => p.category === catFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'stock_asc')
      list.sort((a, b) => (a.stockQuantity ?? 0) - (b.stockQuantity ?? 0));
    return list;
  }, [products, catFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openNewProduct = () => {
    setEditing({
      isNew: true,
      product: {
        name: '',
        brand: '',
        category: categories[0]?.slug || 'smartphones',
        shortDescription: '',
        description: '',
        price: undefined,
        originalPrice: undefined,
        stockQuantity: 15,
        inStock: true,
        published: true,
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isSpecialOffer: false,
        colors: ['Black'],
        images: ['/src/assets/images/prod_other_gadgets_1796838417103.jpg'],
        specs: [{ label: 'Warranty', value: '12 Months Verified Warranty' }],
        visualStyle: 'photo',
      },
    });
    setQuickCatOpen('none');
    setQuickCatName('');
    setQuickCatShortName('');
    setQuickCatError('');
  };

  const handleQuickCreateCategory = async () => {
    const cleanName = quickCatName.trim();
    if (!cleanName) {
      setQuickCatError('Please enter a category name.');
      return;
    }
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug) {
      setQuickCatError('Please enter a valid category name.');
      return;
    }
    if (categories.some((c) => c.slug === slug)) {
      setQuickCatError('A category with this name already exists.');
      return;
    }

    setQuickCatSaving(true);
    setQuickCatError('');
    try {
      const res = await adminFetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          shortName: quickCatShortName.trim() || cleanName,
          slug,
          tagline: `Explore genuine ${cleanName} at ABTAK MULTI GLOBAL SERVICES.`,
          description: `Shop verified ${cleanName} with trusted quality and fast nationwide delivery.`,
          displayOrder: categories.length + 1,
          featured: false,
          visible: true,
        }),
      });
      const { ok, data } = await readApiJsonSafe(res);
      const created = data.category as CategoryMeta | undefined;
      if (!ok || !created) {
        setQuickCatError(
          (typeof data.error === 'string' && data.error) || 'Could not create category.'
        );
        return;
      }

      setCategories((prev) =>
        [...prev.filter((c) => c.slug !== created.slug), created].sort(
          (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
        )
      );
      if (editing) {
        setEditing({
          ...editing,
          product: { ...editing.product, category: created.slug },
        });
      }
      setQuickCatOpen('none');
      setQuickCatName('');
      setQuickCatShortName('');
      setQuickCatError('');
      onNotice(`Category "${created.name}" created and synced with storefront.`);
    } catch {
      setQuickCatError('Network error while creating category.');
    } finally {
      setQuickCatSaving(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const url = editing.isNew
        ? '/api/admin/products'
        : `/api/admin/products/${encodeURIComponent(editing.product.id!)}`;
      const res = await adminFetch(url, {
        method: editing.isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing.product),
      });
      const { ok, data } = await readApiJsonSafe(res);
      const savedProd = data.product as Product | undefined;
      if (!ok || !savedProd) {
        onNotice((typeof data.error === 'string' && data.error) || 'Unable to save product.');
      } else {
        onNotice(`Product "${savedProd.name}" saved & synced with Shop!`);
        setEditing(null);
        await loadAll();
      }
    } catch {
      onNotice('Network error while saving product.');
    } finally {
      setSaving(false);
    }
  };

  const toggleQuickPublish = async (p: Product) => {
    try {
      const res = await adminFetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...p, published: p.published === false }),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice(p.published === false ? `Published "${p.name}".` : `Unpublished "${p.name}".`);
        await loadAll();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not update product visibility.');
      }
    } catch {
      onNotice('Network error while updating product visibility.');
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteId) return;
    try {
      const res = await adminFetch(`/api/admin/products/${encodeURIComponent(deleteId)}`, {
        method: 'DELETE',
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice('Product deleted from catalog.');
        await loadAll();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not delete product.');
      }
    } catch {
      onNotice('Network error while deleting product.');
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#51607F] absolute left-3 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, brands, categories..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <select
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm font-semibold"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setQuickCatName('');
                setQuickCatShortName('');
                setQuickCatError('');
                setQuickCatOpen('modal');
              }}
              title="Add new category"
              className="h-10 px-3 rounded-lg border border-[#062575]/25 bg-[#EEF3FF] hover:bg-[#062575] text-[#062575] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm font-semibold"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="stock_asc">Lowest Stock</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="h-10 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Product List */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#51607F]">Loading catalog...</div>
        ) : paged.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#51607F]">
            No matching products found.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] text-[11px] font-bold uppercase text-[#51607F] border-b border-[#E3E9F4]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Price</th>
                    <th className="px-4 py-3 text-right">Stock</th>
                    <th className="px-4 py-3">Visibility</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2FA]">
                  {paged.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F7F9FC]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-12 h-9 rounded-lg object-cover border border-[#E3E9F4] bg-white shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#041B58] truncate max-w-xs">{p.name}</p>
                            <p className="text-xs text-[#51607F]">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#233256]">
                        {p.categoryName}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#041B58] tabular-nums whitespace-nowrap">
                        {formatNaira(p.price)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs font-bold">
                        {p.inStock ? (
                          <span className="text-emerald-700">{p.stockQuantity ?? 20} in stock</span>
                        ) : (
                          <span className="text-red-600">Out of stock</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleQuickPublish(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${
                            p.published !== false
                              ? 'bg-[#EEF3FF] text-[#062575]'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {p.published !== false ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                          <span>{p.published !== false ? 'Published' : 'Draft'}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing({ isNew: false, product: p })}
                            className="h-8 px-2.5 rounded-lg border border-[#D4DEEF] text-xs font-bold text-[#062575] hover:bg-[#EEF3FF] inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="w-8 h-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#EEF2FA]">
              {paged.map((p) => (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-16 h-12 rounded-lg object-cover border border-[#E3E9F4] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-[#041B58]">{p.name}</p>
                      <p className="text-xs text-[#51607F]">
                        {p.brand} · {p.categoryName}
                      </p>
                      <p className="text-sm font-extrabold text-[#062575] mt-1 tabular-nums">
                        {formatNaira(p.price)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleQuickPublish(p)}
                      className="h-9 px-3 rounded-lg bg-[#EEF3FF] text-[#062575] text-xs font-bold"
                    >
                      {p.published !== false ? 'Published' : 'Unpublished'}
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing({ isNew: false, product: p })}
                        className="h-9 px-3 rounded-lg bg-[#F6C300] text-[#041B58] text-xs font-extrabold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(p.id)}
                        className="h-9 px-3 rounded-lg border border-red-200 text-red-600 text-xs font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-[#E3E9F4] flex items-center justify-between text-xs text-[#51607F]">
                <span className="tabular-nums">
                  Page {page} of {totalPages} ({filtered.length} products)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="h-8 px-3 rounded-lg border border-[#D4DEEF] font-bold disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="h-8 px-3 rounded-lg border border-[#D4DEEF] font-bold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[65] bg-[#03174E]/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl border border-[#E3E9F4] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#041B58] text-white flex items-center justify-between">
              <h3 className="font-display text-base sm:text-lg font-extrabold text-[#F6C300]">
                {editing.isNew ? 'Add New Product' : `Edit Product: ${editing.product.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#233256] mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={editing.product.name || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        product: { ...editing.product, name: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1">Brand *</label>
                  <input
                    required
                    type="text"
                    value={editing.product.brand || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        product: { ...editing.product, brand: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-bold text-[#233256]">Category *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickCatName('');
                        setQuickCatShortName('');
                        setQuickCatError('');
                        setQuickCatOpen((prev) => (prev === 'inline' ? 'none' : 'inline'));
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#062575] hover:text-[#0B38A4] hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{quickCatOpen === 'inline' ? 'Cancel' : 'Add New Category'}</span>
                    </button>
                  </div>
                  <select
                    value={editing.product.category || 'smartphones'}
                    onChange={(e) => {
                      if (e.target.value === '__add_new__') {
                        setQuickCatName('');
                        setQuickCatShortName('');
                        setQuickCatError('');
                        setQuickCatOpen('inline');
                        return;
                      }
                      setEditing({
                        ...editing,
                        product: { ...editing.product, category: e.target.value },
                      });
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                    <option value="__add_new__">+ Add New Category...</option>
                  </select>

                  {quickCatOpen === 'inline' && (
                    <div className="mt-2 p-3 rounded-xl bg-[#EEF3FF] border border-[#062575]/20 space-y-2.5">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#041B58]">
                        Quick Add Category
                      </p>
                      <input
                        type="text"
                        value={quickCatName}
                        onChange={(e) => {
                          setQuickCatName(e.target.value);
                          setQuickCatError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleQuickCreateCategory();
                          }
                        }}
                        placeholder="Category name (e.g. Gaming Consoles)"
                        className="w-full h-9 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
                      />
                      <input
                        type="text"
                        value={quickCatShortName}
                        onChange={(e) => setQuickCatShortName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleQuickCreateCategory();
                          }
                        }}
                        placeholder="Short nav label (optional)"
                        className="w-full h-9 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
                      />
                      {quickCatError && (
                        <p className="text-xs font-semibold text-red-700">{quickCatError}</p>
                      )}
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickCatOpen('none');
                            setQuickCatError('');
                          }}
                          className="h-8 px-3 rounded-lg bg-white border border-[#D4DEEF] text-xs font-bold text-[#51607F]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={quickCatSaving}
                          onClick={handleQuickCreateCategory}
                          className="h-8 px-3 rounded-lg bg-[#062575] hover:bg-[#0B38A4] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          {quickCatSaving ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                          <span>{quickCatSaving ? 'Adding...' : 'Save Category'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1">
                    Selling Price (₦) *
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    placeholder="Enter selling price"
                    value={
                      editing.product.price === undefined || editing.product.price === null
                        ? ''
                        : String(editing.product.price)
                    }
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        setEditing({
                          ...editing,
                          product: { ...editing.product, price: undefined },
                        });
                        return;
                      }
                      const normalized = raw.replace(/^0+(?=\d)/, '');
                      const numeric = Number(normalized);
                      setEditing({
                        ...editing,
                        product: {
                          ...editing.product,
                          price: Number.isFinite(numeric) ? Math.max(0, numeric) : undefined,
                        },
                      });
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1">
                    Original / Compare Price (₦)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.product.originalPrice ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        product: {
                          ...editing.product,
                          originalPrice: e.target.value ? Number(e.target.value) : undefined,
                        },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.product.stockQuantity ?? 20}
                    onChange={(e) => {
                      const qty = Math.max(0, Number(e.target.value) || 0);
                      setEditing({
                        ...editing,
                        product: {
                          ...editing.product,
                          stockQuantity: qty,
                          inStock: qty > 0,
                        },
                      });
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1">
                    Colors / Variants (comma separated)
                  </label>
                  <input
                    type="text"
                    value={(editing.product.colors || []).join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        product: {
                          ...editing.product,
                          colors: e.target.value.split(',').map((c) => c.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={editing.product.shortDescription || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      product: { ...editing.product, shortDescription: e.target.value },
                    })
                  }
                  placeholder="Short Summary (displayed on cards)"
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
                <textarea
                  rows={3}
                  value={editing.product.description || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      product: { ...editing.product, description: e.target.value },
                    })
                  }
                  placeholder="Full Product Description"
                  className="w-full p-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={editing.product.seoTitle || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        product: { ...editing.product, seoTitle: e.target.value },
                      })
                    }
                    placeholder="Product SEO Title (optional)"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                  />
                  <input
                    type="text"
                    value={editing.product.seoDescription || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        product: { ...editing.product, seoDescription: e.target.value },
                      })
                    }
                    placeholder="Product SEO Meta Description (optional)"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                  />
                </div>
              </div>

              {/* Multiple Images */}
              <div className="space-y-3 p-4 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#041B58] uppercase">
                    Product Photos ({(editing.product.images || []).length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        product: {
                          ...editing.product,
                          images: [
                            ...(editing.product.images || []),
                            '/src/assets/images/prod_other_gadgets_1796838417103.jpg',
                          ],
                        },
                      })
                    }
                    className="h-8 px-3 rounded-lg bg-[#062575] text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Image Slot</span>
                  </button>
                </div>
                {(editing.product.images || []).map((imgUrl, idx) => (
                  <div key={idx} className="space-y-2 pt-2 border-t border-[#E3E9F4] first:border-t-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#51607F]">
                        {idx === 0 ? 'Primary Photo' : `Gallery Photo ${idx + 1}`}
                      </span>
                      {(editing.product.images || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              product: {
                                ...editing.product,
                                images: (editing.product.images || []).filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="text-xs font-bold text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <ImagePickerField
                      label=""
                      folder="products"
                      value={imgUrl}
                      onChange={(nextUrl) => {
                        const next = [...(editing.product.images || [])];
                        next[idx] = nextUrl;
                        setEditing({
                          ...editing,
                          product: {
                            ...editing.product,
                            images: next,
                            visualStyle: idx === 0 ? 'photo' : editing.product.visualStyle,
                          },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Specifications */}
              <div className="space-y-2.5 p-4 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#041B58] uppercase">
                    Product Specifications
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        product: {
                          ...editing.product,
                          specs: [...(editing.product.specs || []), { label: '', value: '' }],
                        },
                      })
                    }
                    className="h-8 px-2.5 rounded-lg bg-white border border-[#D4DEEF] text-xs font-bold text-[#062575]"
                  >
                    + Add Spec
                  </button>
                </div>
                {(editing.product.specs || []).map((sp, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={sp.label}
                      onChange={(e) => {
                        const next = [...(editing.product.specs || [])];
                        next[idx] = { ...sp, label: e.target.value };
                        setEditing({
                          ...editing,
                          product: { ...editing.product, specs: next },
                        });
                      }}
                      placeholder="Label (e.g. Display)"
                      className="col-span-5 h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      value={sp.value}
                      onChange={(e) => {
                        const next = [...(editing.product.specs || [])];
                        next[idx] = { ...sp, value: e.target.value };
                        setEditing({
                          ...editing,
                          product: { ...editing.product, specs: next },
                        });
                      }}
                      placeholder="Value"
                      className="col-span-6 h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          product: {
                            ...editing.product,
                            specs: (editing.product.specs || []).filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="col-span-1 h-9 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-bold text-[#041B58]">
                {(
                  [
                    ['published', 'Published on Storefront'],
                    ['inStock', 'In Stock'],
                    ['isFeatured', 'Featured'],
                    ['isBestSeller', 'Best Seller'],
                    ['isNewArrival', 'New Arrival'],
                    ['isSpecialOffer', 'Special Offer'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.product[key])}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          product: { ...editing.product, [key]: e.target.checked },
                        })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-[#E3E9F4] bg-[#F7F9FC] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 px-4 rounded-lg border border-[#D4DEEF] bg-white text-sm font-bold text-[#233256]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-6 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm inline-flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{editing.isNew ? 'Publish Product' : 'Save & Publish Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Add Category Modal (from Catalog Toolbar) */}
      {quickCatOpen === 'modal' && (
        <div
          className="fixed inset-0 z-[70] bg-[#03174E]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQuickCatOpen('none')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#E3E9F4] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#041B58] text-white flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#F6C300]">
                Add New Category
              </h3>
              <button
                type="button"
                onClick={() => setQuickCatOpen('none')}
                aria-label="Close"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  autoFocus
                  value={quickCatName}
                  onChange={(e) => {
                    setQuickCatName(e.target.value);
                    setQuickCatError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleQuickCreateCategory();
                    }
                  }}
                  placeholder="e.g. Gaming Consoles"
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1">
                  Short Nav Label (Optional)
                </label>
                <input
                  type="text"
                  value={quickCatShortName}
                  onChange={(e) => setQuickCatShortName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleQuickCreateCategory();
                    }
                  }}
                  placeholder="e.g. Gaming"
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
              </div>
              {quickCatError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {quickCatError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickCatOpen('none')}
                  className="h-9 px-4 rounded-lg border border-[#D4DEEF] text-xs font-bold text-[#233256]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={quickCatSaving}
                  onClick={handleQuickCreateCategory}
                  className="h-9 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] disabled:opacity-60 text-[#041B58] text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  {quickCatSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>{quickCatSaving ? 'Saving...' : 'Create Category'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Product"
        message="Delete this product permanently? It will immediately disappear from the Shop and category pages."
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
}
