import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, SlidersHorizontal, Star } from 'lucide-react';
import type { CategorySlug, Product } from '../../shared/types';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatNaira } from '../utils/format';

interface CategoryAndShopPageProps {
  mode: 'shop' | 'category' | 'search';
  categorySlug?: CategorySlug;
  initialQuery?: string;
}

export function CategoryAndShopPage({
  mode,
  categorySlug,
  initialQuery = '',
}: CategoryAndShopPageProps) {
  const { categories, navigate, siteCms } = useStore();
  const shopCms = siteCms.shop;
  const settings = siteCms.settings;

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible !== false),
    [categories]
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [fallbackProducts, setFallbackProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [brandFilter, setBrandFilter] = useState('all');
  const [sortBy, setSortBy] = useState<string>(shopCms.defaultSort || 'featured');
  const [priceRange, setPriceRange] = useState<'all' | 'under50k' | '50k_300k' | '300k_1m' | 'above1m'>(
    'all'
  );
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug),
    [categories, categorySlug]
  );

  useEffect(() => {
    setLocalQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    setBrandFilter('all');
    setPage(1);
  }, [categorySlug, mode]);

  useEffect(() => {
    setSortBy(shopCms.defaultSort || 'featured');
  }, [shopCms.defaultSort]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (mode === 'category' && categorySlug) {
      params.set('category', categorySlug);
    }
    if (brandFilter !== 'all') {
      params.set('brand', brandFilter);
    }
    if (sortBy !== 'featured') {
      params.set('sort', sortBy);
    }
    if (localQuery.trim()) {
      params.set('q', localQuery.trim());
    }
    if (priceRange === 'under50k') {
      params.set('maxPrice', '50000');
    } else if (priceRange === '50k_300k') {
      params.set('minPrice', '50000');
      params.set('maxPrice', '300000');
    } else if (priceRange === '300k_1m') {
      params.set('minPrice', '300000');
      params.set('maxPrice', '1000000');
    } else if (priceRange === 'above1m') {
      params.set('minPrice', '1000000');
    }

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        let list = (data.products || []) as Product[];
        if (shopCms.showOutOfStock === false) {
          list = list.filter((p) => p.inStock);
        }
        setProducts(list);
        setPage(1);
        setLoading(false);
        if (list.length === 0) {
          fetch('/api/products?featured=true')
            .then((r) => r.json())
            .then((fb) => setFallbackProducts((fb.products || []).slice(0, 4)))
            .catch(() => {});
        }
      })
      .catch(() => setLoading(false));
  }, [mode, categorySlug, brandFilter, sortBy, priceRange, initialQuery, localQuery, shopCms.showOutOfStock]);

  const availableBrands = useMemo(() => {
    if (activeCategory) return activeCategory.brands || [];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const b of [
      'Apple',
      'Samsung',
      'Google Pixel',
      'Tecno',
      'Infinix',
      'Redmi',
      'HP',
      'Dell',
      'Lenovo',
      'Anker',
      'JBL',
      ...visibleCategories.flatMap((c) => c.brands || []),
    ]) {
      const key = b.trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        list.push(b.trim());
      }
    }
    return list;
  }, [activeCategory, visibleCategories]);

  const perPage = Math.max(8, shopCms.productsPerPage || 24);
  const totalPages = Math.max(1, Math.ceil(products.length / perPage));
  const displayedProducts = products.slice((page - 1) * perPage, page * perPage);

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'search') {
      navigate(`/search?q=${encodeURIComponent(localQuery.trim())}`);
    }
  };

  const bannerTitle =
    mode === 'category' && activeCategory
      ? activeCategory.name
      : mode === 'search'
      ? localQuery.trim()
        ? `Search Results for "${localQuery.trim()}"`
        : 'Search All Gadgets'
      : shopCms.headline || 'Shop All Gadgets & Accessories';

  const bannerSubtitle =
    mode === 'category' && activeCategory
      ? activeCategory.description
      : mode === 'search'
      ? 'Search across smartphones, laptops, smartwatches, earbuds, chargers, power banks, and accessories.'
      : shopCms.intro;

  return (
    <div className="bg-[#F7F9FC] min-h-[70vh]">
      {/* Category / Shop Banner */}
      <section className="bg-gradient-to-r from-[#03174E] via-[#062575] to-[#0B38A4] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-[#F6C300] font-bold">
              <button type="button" onClick={() => navigate('/')} className="hover:underline">
                Home
              </button>
              <span>/</span>
              <span>{mode === 'category' && activeCategory ? activeCategory.name : 'Shop'}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
              {bannerTitle}
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">{bannerSubtitle}</p>
            {activeCategory?.subcategories && activeCategory.subcategories.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {activeCategory.subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setLocalQuery(sub)}
                    className="px-2.5 py-1 rounded-md bg-white/15 hover:bg-[#F6C300] hover:text-[#041B58] text-xs font-semibold transition-colors"
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeCategory && (
            <div className="w-full lg:w-72 h-40 rounded-xl overflow-hidden border border-white/20 shadow-lg shrink-0">
              <img
                src={activeCategory.banner || activeCategory.image}
                alt={activeCategory.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Shop Promo Banner if active */}
      {mode === 'shop' && shopCms.promoBannerVisible && (
        <div
          className="text-white border-b border-[#F6C300]/30"
          style={{ backgroundColor: shopCms.promoBannerBgColor || '#041B58' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-extrabold text-[#F6C300]">{shopCms.promoBannerTitle}</span>
            <span className="text-white/90">{shopCms.promoBannerText}</span>
          </div>
        </div>
      )}

      {/* Category Switcher Strip */}
      <div className="bg-white border-b border-[#E3E9F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              mode === 'shop'
                ? 'bg-[#062575] text-white'
                : 'bg-[#F7F9FC] text-[#233256] hover:bg-[#EEF3FF]'
            }`}
          >
            All Gadgets
          </button>
          {visibleCategories.map((cat) => {
            const isFeatured =
              mode === 'shop' && (shopCms.featuredCategorySlugs || []).includes(cat.slug);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => navigate(`/category/${cat.slug}`)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1 ${
                  categorySlug === cat.slug
                    ? 'bg-[#062575] text-white'
                    : isFeatured
                    ? 'bg-[#FFF8DB] border border-[#F6C300] text-[#041B58] hover:bg-[#F6C300]/25'
                    : 'bg-[#F7F9FC] text-[#233256] hover:bg-[#EEF3FF]'
                }`}
              >
                {isFeatured && <Star className="w-3 h-3 fill-[#F6C300] text-[#D9A400]" />}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Product Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-xl border border-[#E3E9F4] p-4 sm:p-5 mb-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <form onSubmit={handleSearchForm} className="relative flex-1 max-w-md">
              <input
                type="search"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Filter within results by model, brand, or keyword..."
                className="w-full h-10 pl-10 pr-4 text-sm bg-[#F7F9FC] border border-[#D4DEEF] rounded-lg focus:outline-none focus:bg-white focus:border-[#062575]"
              />
              <Search className="w-4 h-4 text-[#51607F] absolute left-3.5 top-3" />
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs text-[#51607F]">
                <SlidersHorizontal className="w-4 h-4 text-[#062575]" />
                <span className="font-semibold">Price:</span>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
                  aria-label="Filter by price range"
                  className="h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-[#F7F9FC] text-xs font-semibold text-[#0B1736]"
                >
                  <option value="all">All Prices</option>
                  <option value="under50k">Under {formatNaira(50000)}</option>
                  <option value="50k_300k">{formatNaira(50000)} – {formatNaira(300000)}</option>
                  <option value="300k_1m">{formatNaira(300000)} – {formatNaira(1000000)}</option>
                  <option value="above1m">Above {formatNaira(1000000)}</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#51607F]">
                <span className="font-semibold">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-[#F7F9FC] text-xs font-semibold text-[#0B1736]"
                >
                  <option value="featured">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                  <option value="discount">Biggest Discount</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F0F4FA]">
            <span className="text-xs font-bold text-[#51607F] mr-1">Brands:</span>
            <button
              type="button"
              onClick={() => setBrandFilter('all')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                brandFilter === 'all'
                  ? 'bg-[#F6C300] text-[#041B58] font-bold'
                  : 'bg-[#F7F9FC] text-[#233256] hover:bg-[#EEF3FF]'
              }`}
            >
              All Brands
            </button>
            {availableBrands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrandFilter(b)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  brandFilter.toLowerCase() === b.toLowerCase()
                    ? 'bg-[#F6C300] text-[#041B58] font-bold'
                    : 'bg-[#F7F9FC] text-[#233256] hover:bg-[#EEF3FF]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 text-xs text-[#51607F]">
          <p className="tabular-nums">
            Showing <strong className="text-[#041B58]">{displayedProducts.length}</strong> of{' '}
            <strong className="text-[#041B58]">{products.length}</strong>{' '}
            {products.length === 1 ? 'gadget' : 'gadgets'}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 rounded-xl bg-white border border-[#E3E9F4] animate-pulse"
              />
            ))}
          </div>
        ) : displayedProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3 text-xs">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-9 px-4 rounded-lg border border-[#D4DEEF] bg-white font-bold disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-bold text-[#041B58] tabular-nums">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-9 px-4 rounded-lg border border-[#D4DEEF] bg-white font-bold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-10">
            <div className="bg-white rounded-2xl border border-[#E3E9F4] p-8 sm:p-12 text-center max-w-2xl mx-auto">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#041B58]">
                No exact gadgets matched your filter
              </h2>
              <p className="text-sm text-[#51607F] mt-2">
                We could not find an exact match for your current search or filter combination. Try
                clearing filters, or chat with us on WhatsApp to source specific models!
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBrandFilter('all');
                    setPriceRange('all');
                    setLocalQuery('');
                    if (mode === 'search') navigate('/shop');
                  }}
                  className="bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-bold text-sm px-5 py-2.5 rounded-lg"
                >
                  Reset Filters &amp; View All
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ABTAK MULTI GLOBAL SERVICES, I am looking for: ${localQuery || bannerTitle}`,
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#062575] text-[#062575] font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-[#EEF3FF]"
                >
                  <span>Request via WhatsApp</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {fallbackProducts.length > 0 && (
              <div>
                <h3 className="font-display text-xl font-extrabold text-[#041B58] mb-5">
                  Recommended Similar Gadgets
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {fallbackProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
