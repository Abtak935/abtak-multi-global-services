import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Headphones,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { sanitizeRichHtml } from '../../shared/sanitize';
import type { Product } from '../../shared/types';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { FLYER_LOCAL_PATH } from '../utils/format';

export function HomePage() {
  const { navigate, categories, siteCms, promotions, testimonials } = useStore();
  const home = siteCms.home;
  const settings = siteCms.settings;

  const slides = home.heroSlides && home.heroSlides.length > 0 ? home.heroSlides : [];
  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible !== false),
    [categories]
  );
  const activePromos = useMemo(() => {
    const now = Date.now();
    return promotions.filter(
      (p) =>
        p.active &&
        (!p.startDate || new Date(p.startDate).getTime() <= now) &&
        (!p.endDate || new Date(p.endDate).getTime() >= now)
    );
  }, [promotions]);

  const homeTestimonials = useMemo(() => {
    const filtered = testimonials.filter((t) => t.published && t.showOnHomepage);
    return filtered.length > 0 ? filtered : testimonials.filter((t) => t.published);
  }, [testimonials]);

  const [slideIndex, setSlideIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'featured' | 'deals' | 'bestseller' | 'newarrival'>(
    'featured'
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [flyerModalOpen, setFlyerModalOpen] = useState(false);
  const [flyerSrc, setFlyerSrc] = useState(home.flyerImage);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(41 * 3600 + 28 * 60 + 45);

  useEffect(() => {
    setFlyerSrc(home.flyerImage);
  }, [home.flyerImage]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (homeTestimonials.length <= 1) return;
    const timer = window.setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % homeTestimonials.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [homeTestimonials.length]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 48 * 3600));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoadingProducts(true);
    const param =
      activeTab === 'featured'
        ? 'featured=true'
        : activeTab === 'deals'
        ? 'deals=true'
        : activeTab === 'bestseller'
        ? 'bestseller=true'
        : 'newarrival=true';

    fetch(`/api/products?${param}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts((data.products || []).slice(0, 8));
        setLoadingProducts(false);
      })
      .catch(() => setLoadingProducts(false));
  }, [activeTab]);

  const activeSlideIndex = slides.length > 0 ? slideIndex % slides.length : 0;
  const activeTestimonial =
    homeTestimonials.length > 0
      ? homeTestimonials[testimonialIdx % homeTestimonials.length]
      : null;

  const flashPromo = activePromos.find((p) => p.type === 'flash_sale' || p.showCountdown);
  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const trustIcons = [ShieldCheck, Truck, Headphones];

  const renderSection = (sectionId: string) => {
    if (sectionId === 'hero') {
      return (
        <section
          key="hero"
          className="relative overflow-hidden bg-gradient-to-br from-[#03174E] via-[#062575] to-[#0B38A4] text-white"
          style={
            home.heroBgColor && home.heroBgColor !== '#03174E'
              ? { background: home.heroBgColor }
              : undefined
          }
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <p className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#F6C300] mb-2">
                    {home.heroKicker || 'Quality · Trusted · Reliable'}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl xl:text-[44px] font-extrabold leading-[1.12] tracking-tight text-balance">
                    {home.welcomeBadge || 'WELCOME TO'}{' '}
                    <motion.span
                      initial={{ opacity: 0.8 }}
                      animate={{ opacity: [0.9, 1, 0.9] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="text-[#F6C300]"
                    >
                      {home.heroHeadline || 'ABTAK MULTI GLOBAL SERVICES'}
                    </motion.span>
                  </h1>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl"
                >
                  {home.heroDescription}
                </motion.p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(home.primaryCtaPath || '/shop')}
                    className="inline-flex items-center justify-center gap-2 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-6 py-3.5 rounded-lg shadow-lg transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <span>{home.primaryCtaLabel || 'SHOP NOW'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(home.secondaryCtaPath || '/category/smartphones')}
                    className="inline-flex items-center justify-center bg-white hover:bg-[#EEF3FF] text-[#041B58] font-bold text-sm px-5 py-3.5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {home.secondaryCtaLabel || 'EXPLORE OUR PRODUCTS'}
                  </button>
                </div>
              </div>

              {slides.length > 0 && (
                <div className="lg:col-span-6">
                  <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[400px] rounded-2xl overflow-hidden border border-white/15 bg-[#041B58] shadow-2xl">
                    {slides.map((slide, idx) => {
                      const isActive = idx === activeSlideIndex;
                      return (
                        <div
                          key={slide.id}
                          aria-hidden={!isActive}
                          className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-out ${
                            isActive
                              ? 'opacity-100 z-10 pointer-events-auto'
                              : 'opacity-0 z-0 pointer-events-none'
                          }`}
                        >
                          <img
                            src={slide.image}
                            alt={slide.title}
                            loading="eager"
                            decoding="sync"
                            referrerPolicy="no-referrer"
                            className="block w-full h-full object-cover"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-[#03174E]/95 via-[#03174E]/35 to-transparent flex flex-col justify-end p-5 sm:p-7 pb-14 sm:pb-14">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#F6C300]">
                              {slide.kicker}
                            </span>
                            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-1 leading-snug">
                              {slide.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-md">
                              {slide.subtitle}
                            </p>
                            <div className="mt-4">
                              <button
                                type="button"
                                onClick={() => navigate(slide.ctaPath || '/shop')}
                                className="inline-flex items-center gap-1.5 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-bold text-xs sm:text-sm px-4 py-2 rounded-lg transition-colors"
                              >
                                <span>{slide.ctaLabel}</span>
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <div className="absolute right-5 sm:right-7 bottom-5 sm:bottom-6 z-20 flex items-center gap-1.5">
                      {slides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`Show slide ${idx + 1}`}
                          onClick={() => setSlideIndex(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === activeSlideIndex ? 'w-6 bg-[#F6C300]' : 'w-2 bg-white/45 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>

                    {slides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                          }
                          aria-label="Previous slide"
                          className="flex absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#03174E]/75 hover:bg-[#03174E] text-white items-center justify-center transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                          aria-label="Next slide"
                          className="flex absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#03174E]/75 hover:bg-[#03174E] text-white items-center justify-center transition-colors"
                        >
                          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3-Item Trust Strip */}
            <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              {(home.trustItems || []).map((item, idx) => {
                const Icon = trustIcons[idx % trustIcons.length];
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#F6C300]/15 text-[#F6C300] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-white">{item.title}</p>
                      <p className="text-xs text-white/75">
                        {idx === 2 && !item.subtitle.includes('+')
                          ? `${item.subtitle} ${settings.whatsappDisplay}`
                          : item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'categories') {
      return (
        <section key="categories" className="py-12 lg:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#062575]">
                  {home.categoriesKicker || 'Browse By Category'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58] mt-1">
                  {home.categoriesHeadline || 'Everything You Need in Tech & Accessories'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#062575] hover:text-[#0B38A4] whitespace-nowrap"
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {visibleCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate(`/category/${cat.slug}`)}
                  className="group text-left bg-[#F7F9FC] hover:bg-white border border-[#E3E9F4] hover:border-[#062575]/40 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF3FF]">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#041B58] group-hover:text-[#062575]">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#51607F] mt-0.5 line-clamp-2">{cat.tagline}</p>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#062575]">
                      Shop <ArrowRight className="w-3.5 h-3.5 text-[#D9A400]" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'featured') {
      return (
        <section key="featured" className="py-12 lg:py-16 bg-[#F7F9FC] border-y border-[#E3E9F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#062575]">
                  {home.featuredKicker || 'Curated Storefront'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58] mt-1">
                  {home.featuredHeadline || 'Featured Gadgets & Special Promotions'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#E3E9F4]">
                {(
                  [
                    { key: 'featured', label: 'Featured Gadgets' },
                    { key: 'deals', label: 'Special Offers' },
                    { key: 'bestseller', label: 'Best Sellers' },
                    { key: 'newarrival', label: 'New Arrivals' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
                      activeTab === tab.key
                        ? 'bg-[#062575] text-white'
                        : 'text-[#233256] hover:bg-[#EEF3FF]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {(activeTab === 'deals' || flashPromo) && (
              <div className="mb-6 bg-[#041B58] text-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F6C300]">
                    {flashPromo?.title || home.flashDealTitle}
                  </span>
                  <p className="text-sm text-white/90 mt-0.5">
                    {flashPromo?.subtitle || home.flashDealSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 font-display font-extrabold text-lg tabular-nums shrink-0">
                  <span className="bg-[#F6C300] text-[#041B58] px-3 py-1.5 rounded-lg">{hrs}h</span>
                  <span>:</span>
                  <span className="bg-[#F6C300] text-[#041B58] px-3 py-1.5 rounded-lg">{mins}m</span>
                  <span>:</span>
                  <span className="bg-[#F6C300] text-[#041B58] px-3 py-1.5 rounded-lg">{secs}s</span>
                </div>
              </div>
            )}

            {loadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-80 rounded-xl bg-white border border-[#E3E9F4] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    if (sectionId === 'flyer') {
      return (
        <section key="flyer" className="py-12 lg:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="rounded-2xl bg-gradient-to-br from-[#041B58] to-[#082E8A] text-white p-6 sm:p-10 lg:p-12 shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F6C300]">
                    {home.flyerKicker || 'Official Brand Showcase'}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-balance">
                    {home.flyerTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                    {home.flyerDescription}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-sm">
                    <div className="bg-white/10 rounded-xl p-3.5 border border-white/10">
                      <p className="font-bold text-[#F6C300]">Fast Direct Ordering</p>
                      <p className="text-xs text-white/80 mt-1">
                        Shop online or submit your cart directly to our WhatsApp desk.
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5 border border-white/10">
                      <p className="font-bold text-[#F6C300]">Verified Genuine Quality</p>
                      <p className="text-xs text-white/80 mt-1">
                        Every device and accessory is checked and backed by dependable support.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setFlyerModalOpen(true)}
                      className="inline-flex items-center gap-2 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-5 py-3 rounded-lg transition-colors"
                    >
                      <Expand className="w-4 h-4" />
                      <span>{home.flyerCtaLabel || 'View Full Flyer'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-5 py-3 rounded-lg transition-colors"
                    >
                      <span>Browse Catalog</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setFlyerModalOpen(true)}
                    aria-label="Open larger view of ABTAK MULTI GLOBAL SERVICES flyer"
                    className="group relative max-w-md w-full rounded-2xl overflow-hidden border-2 border-[#F6C300] shadow-2xl bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F6C300]"
                  >
                    <img
                      src={flyerSrc}
                      alt="ABTAK MULTI GLOBAL SERVICES Official Promotional Flyer"
                      referrerPolicy="no-referrer"
                      onError={() => {
                        if (flyerSrc !== FLYER_LOCAL_PATH) {
                          setFlyerSrc(FLYER_LOCAL_PATH);
                        }
                      }}
                      className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-[#041B58]/90 text-[#F6C300] text-xs font-bold px-3 py-1.5 rounded-lg shadow">
                      <Expand className="w-3.5 h-3.5" />
                      Click to Enlarge
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (sectionId === 'promo_banners') {
      const visibleBanners = (home.promoBanners || []).filter((b) => b.visible);
      const campaignBanners = activePromos
        .filter((p) => p.type !== 'flash_sale' && !p.showCountdown)
        .map((p) => ({
          id: `promo-${p.id}`,
          kicker:
            p.discountPercent && p.discountPercent > 0
              ? `${p.discountPercent}% OFF · ${p.badgeText || 'PROMOTION'}`
              : p.badgeText || 'PROMOTION',
          title: p.title,
          subtitle: p.subtitle,
          ctaLabel: p.ctaLabel || 'Shop Offer',
          ctaPath: p.ctaPath || '/shop',
          image: p.bannerImage || '',
          bgColor: '#041B58',
          textColor: '#FFFFFF',
          visible: true,
        }));
      const combinedBanners = [...campaignBanners, ...visibleBanners];
      if (combinedBanners.length === 0) return null;
      return (
        <section key="promo_banners" className="py-10 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            {combinedBanners.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-[#E3E9F4] shadow-md"
                style={{
                  backgroundColor: b.bgColor || '#041B58',
                  color: b.textColor || '#FFFFFF',
                }}
              >
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F6C300]">
                    {b.kicker}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold">{b.title}</h2>
                  <p className="text-sm opacity-90">{b.subtitle}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  {b.image && (
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-28 h-20 rounded-xl object-cover border border-white/20 hidden sm:block"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(b.ctaPath || '/shop')}
                    className="bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-5 py-3 rounded-lg whitespace-nowrap"
                  >
                    {b.ctaLabel || 'Explore Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (sectionId === 'custom_blocks') {
      const visibleBlocks = (home.customBlocks || []).filter((blk) => blk.visible);
      if (visibleBlocks.length === 0) return null;
      return (
        <section key="custom_blocks" className="py-10 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            {visibleBlocks.map((blk) => (
              <div
                key={blk.id}
                className="rounded-2xl p-6 sm:p-8 border border-[#E3E9F4] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                style={{
                  backgroundColor: blk.bgColor || '#F7F9FC',
                  color: blk.textColor || '#0B1736',
                }}
              >
                <div className={blk.imageUrl ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
                  <h2 className="font-display text-2xl font-extrabold">{blk.heading}</h2>
                  <div
                    className="text-sm leading-relaxed space-y-2 [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(blk.bodyHtml) }}
                  />
                  {blk.buttonLabel && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => navigate(blk.buttonPath || '/shop')}
                        className="bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-5 py-2.5 rounded-lg"
                      >
                        {blk.buttonLabel}
                      </button>
                    </div>
                  )}
                </div>
                {blk.imageUrl && (
                  <div className="lg:col-span-5">
                    <img
                      src={blk.imageUrl}
                      alt={blk.heading}
                      className="w-full h-56 object-cover rounded-xl border border-[#E3E9F4]"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (sectionId === 'testimonials' && activeTestimonial) {
      return (
        <section key="testimonials" className="py-12 lg:py-16 bg-[#F7F9FC] border-t border-[#E3E9F4]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="bg-[#041B58] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F6C300]">
                    Customer Feedback
                  </p>
                  {activeTestimonial.isSample && (
                    <span className="text-[11px] text-white/75">Sample Content Preview</span>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTestimonial.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-1 text-[#F6C300]">
                      {Array.from({ length: activeTestimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-base sm:text-lg text-white/95 leading-relaxed font-medium">
                      &ldquo;{activeTestimonial.quote}&rdquo;
                    </p>
                    <div className="pt-2 flex items-center gap-3">
                      {activeTestimonial.photoUrl && (
                        <img
                          src={activeTestimonial.photoUrl}
                          alt={activeTestimonial.name}
                          className="w-10 h-10 rounded-full object-cover border border-[#F6C300]"
                        />
                      )}
                      <div>
                        <p className="font-display font-bold text-[#F6C300]">
                          {activeTestimonial.name}
                        </p>
                        <p className="text-xs text-white/75">
                          {activeTestimonial.role}
                          {activeTestimonial.product ? ` · ${activeTestimonial.product}` : ''}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {homeTestimonials.length > 1 && (
                <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-white/70">
                    {activeTestimonial.isSample
                      ? 'Sample testimonials shown until verified reviews are published.'
                      : 'Verified customer reviews from ABTAK shoppers.'}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous testimonial"
                      onClick={() =>
                        setTestimonialIdx(
                          (prev) => (prev - 1 + homeTestimonials.length) % homeTestimonials.length
                        )
                      }
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {homeTestimonials.map((t, i) => (
                        <button
                          key={t.id}
                          type="button"
                          aria-label={`View testimonial ${i + 1}`}
                          onClick={() => setTestimonialIdx(i)}
                          className={`h-2 rounded-full transition-all ${
                            i === testimonialIdx % homeTestimonials.length
                              ? 'w-5 bg-[#F6C300]'
                              : 'w-2 bg-white/35'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-label="Next testimonial"
                      onClick={() =>
                        setTestimonialIdx((prev) => (prev + 1) % homeTestimonials.length)
                      }
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div>
      {(home.sections || [])
        .filter((s) => s.visible)
        .map((s) => renderSection(s.id))}

      {/* Lightbox Modal for Flyer */}
      {flyerModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#03174E]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFlyerModalOpen(false)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border-2 border-[#F6C300]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#041B58] text-white flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[#F6C300]">
                ABTAK MULTI GLOBAL SERVICES — Official Flyer
              </span>
              <button
                type="button"
                onClick={() => setFlyerModalOpen(false)}
                aria-label="Close flyer preview"
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[82vh] overflow-y-auto bg-[#03174E] flex justify-center p-2">
              <img
                src={flyerSrc}
                alt="ABTAK MULTI GLOBAL SERVICES Full Flyer"
                referrerPolicy="no-referrer"
                className="max-w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
