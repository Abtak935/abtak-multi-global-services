import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import type { CategoryMeta, Product } from '../../shared/types';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatNaira } from '../utils/format';
import { AbtakLogo, WhatsAppIcon } from './Icons';

interface SuggestionResult {
  products: Product[];
  categories: CategoryMeta[];
  brands: string[];
}

export function Header() {
  const {
    currentPath,
    navigate,
    categories,
    siteCms,
    cartCount,
    setIsCartOpen,
    wishlist,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestionResult | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const pathname = currentPath.split('?')[0];
  const headerCms = siteCms.header;
  const settings = siteCms.settings;
  const homeCms = siteCms.home;

  const visibleCategories = categories.filter((c) => c.visible !== false);
  const navLinks = headerCms.navLinks.filter((l) => l.visible !== false);

  useEffect(() => {
    setMobileOpen(false);
    setShowDropdown(false);
  }, [currentPath]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/suggestions?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as SuggestionResult;
          setSuggestions(data);
          setShowDropdown(true);
        }
      } catch {
        // Ignore transient network errors during typing
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setShowDropdown(false);
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    settings.whatsappWelcomeMessage ||
      'Hello ABTAK MULTI GLOBAL SERVICES, I am interested in your gadgets and accessories.',
    settings.whatsappNumber
  );

  const rawHeaderText = (headerCms.headerTextColor || '').trim();
  const customHeaderTextColor =
    rawHeaderText &&
    !['#0b1736', '#041b58'].includes(rawHeaderText.toLowerCase())
      ? rawHeaderText
      : undefined;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_2px_12px_-4px_rgba(4,27,88,0.08)]">
      {/* Welcome Announcement Bar */}
      {headerCms.showAnnouncementBar !== false && (
        <div className="bg-gradient-to-r from-[#03174E] via-[#062575] to-[#03174E] text-white border-b border-[#F6C300]/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 text-xs sm:text-[13px]">
            <div className="flex-1 min-w-0 abtak-marquee-viewport">
              <div className="abtak-marquee-track items-center">
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup === 1}
                    className="flex items-center gap-6 pr-10 whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-block w-2 h-2 rounded-full bg-[#FFD21F] shadow-[0_0_8px_#FFD21F]" />
                      <span className="font-extrabold tracking-wider uppercase abtak-gold-shine">
                        {headerCms.announcementText || 'WELCOME TO ABTAK MULTI GLOBAL SERVICES'}
                      </span>
                    </span>
                    <span className="text-white/95 font-medium">
                      {homeCms.animatedBannerText ||
                        'Step Into Quality — Authentic Smartphones, Laptops, Smartwatches & Accessories Built to Elevate Your Everyday Life!'}
                    </span>
                    <span className="font-bold text-[#FFD21F]">
                      {homeCms.animatedMarqueeSubtext ||
                        'Trusted Quality · Great Value · Fast Nationwide Delivery'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F6C300] hover:text-[#FFD21F] font-semibold whitespace-nowrap tabular-nums"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>{settings.whatsappDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Storefront Bar */}
      <div
        className="border-b border-[#E3E9F4] bg-white"
        style={{
          backgroundColor: headerCms.headerBgColor || undefined,
          color: headerCms.headerTextColor || undefined,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3 lg:gap-5">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 -ml-2 flex items-center justify-center rounded-lg text-[#041B58] hover:bg-[#EEF3FF] transition-colors"
              style={customHeaderTextColor ? { color: customHeaderTextColor } : undefined}
            >
              <Menu className="w-6 h-6" />
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              aria-label="ABTAK MULTI GLOBAL SERVICES Home"
            >
              <AbtakLogo
                logoUrl={headerCms.logoUrl}
                brandName={headerCms.brandName}
                brandSubtext={headerCms.brandSubtext}
                textColor={customHeaderTextColor}
              />
            </a>
          </div>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#0B1736]"
            style={customHeaderTextColor ? { color: customHeaderTextColor } : undefined}
          >
            {navLinks.map((link) => {
              const active =
                link.path === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.path);
              return (
                <a
                  key={link.id}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.path);
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'text-[#062575] border-[#F6C300]'
                      : 'border-transparent hover:text-[#062575] hover:border-[#062575]/30'
                  }`}
                  style={
                    active && customHeaderTextColor
                      ? { color: customHeaderTextColor }
                      : undefined
                  }
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Search Bar (Desktop & Tablet) */}
          <div ref={searchRef} className="hidden md:block relative flex-1 max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="search"
                value={query}
                onFocus={() => suggestions && setShowDropdown(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search phones, laptops, AirPods, brands..."
                aria-label="Search gadgets and accessories"
                className="w-full h-10 pl-4 pr-12 text-sm bg-[#F7F9FC] border border-[#D4DEEF] rounded-lg text-[#0B1736] placeholder:text-[#6B7A99] focus:outline-none focus:bg-white focus:border-[#062575]"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-1 top-1 bottom-1 px-3 rounded-md bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {showDropdown && suggestions && (
              <div className="absolute left-0 right-0 top-12 bg-white border border-[#D4DEEF] rounded-xl shadow-xl overflow-hidden z-50">
                {suggestions.categories.length > 0 && (
                  <div className="p-2 border-b border-[#F0F4FA]">
                    <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#51607F]">
                      Categories
                    </p>
                    {suggestions.categories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => navigate(`/category/${cat.slug}`)}
                        className="w-full px-2.5 py-1.5 text-left text-sm text-[#041B58] hover:bg-[#EEF3FF] rounded-lg flex items-center justify-between"
                      >
                        <span className="font-semibold">{cat.name}</span>
                        <ChevronRight className="w-4 h-4 text-[#51607F]" />
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.products.length > 0 ? (
                  <div className="p-2 max-h-72 overflow-y-auto">
                    <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#51607F]">
                      Matching Products
                    </p>
                    {suggestions.products.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => navigate(`/product/${prod.slug}`)}
                        className="w-full px-2.5 py-2 text-left hover:bg-[#EEF3FF] rounded-lg flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1736] truncate">{prod.name}</p>
                          <p className="text-xs text-[#51607F]">{prod.brand} · {prod.categoryName}</p>
                        </div>
                        <span className="text-sm font-bold text-[#062575] tabular-nums shrink-0">
                          {formatNaira(prod.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-[#51607F]">
                    Press Enter to search all gadgets for &ldquo;{query}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/search')}
              aria-label="Search"
              className="md:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-[#041B58] hover:bg-[#EEF3FF] transition-colors"
              style={customHeaderTextColor ? { color: customHeaderTextColor } : undefined}
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/account')}
              aria-label="Customer Account"
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-[#041B58] hover:bg-[#EEF3FF] transition-colors"
              style={customHeaderTextColor ? { color: customHeaderTextColor } : undefined}
            >
              <User className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/wishlist')}
              aria-label="Wishlist"
              className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-[#041B58] hover:bg-[#EEF3FF] transition-colors"
              style={customHeaderTextColor ? { color: customHeaderTextColor } : undefined}
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#062575] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Cart"
              className="relative inline-flex items-center gap-2 h-9 sm:h-10 px-2.5 sm:px-3 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white font-semibold text-sm transition-colors"
            >
              <ShoppingCart className="w-4 h-4 text-[#F6C300]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-[#F6C300] text-[#041B58] text-xs font-extrabold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>

            {/* Discreet Admin Portal Login Icon */}
            {headerCms.showAdminIcon !== false && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/admin');
                }}
                title="Administrator Login"
                aria-label="Administrator Login"
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-[#51607F] hover:text-[#041B58] hover:bg-[#EEF3FF] border border-transparent hover:border-[#D4DEEF] transition-colors"
              >
                <ShieldCheck className="w-[18px] h-[18px]" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Category Bar (Konga & Pointek Style Quick Browse) */}
      <div className="hidden lg:block bg-[#F7F9FC] border-b border-[#E3E9F4]">
        <div className="max-w-7xl mx-auto px-6 min-h-10 py-2 flex items-center justify-between text-xs font-semibold text-[#233256]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 w-full xl:justify-between">
            {visibleCategories.map((cat) => (
              <a
                key={cat.slug}
                href={`/category/${cat.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/category/${cat.slug}`);
                }}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  pathname === `/category/${cat.slug}`
                    ? 'text-[#062575] font-bold underline decoration-[#F6C300] decoration-2 underline-offset-4'
                    : 'hover:text-[#062575]'
                }`}
              >
                {cat.shortName || cat.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#03174E]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-4 bg-[#041B58] text-white flex items-center justify-between">
              <AbtakLogo
                inverted
                logoUrl={headerCms.logoUrl}
                brandName={headerCms.brandName}
                brandSubtext={headerCms.brandSubtext}
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 flex items-center justify-center rounded-lg text-white hover:bg-white/10"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="p-4 border-b border-[#E3E9F4]">
              <div className="relative flex items-center">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search gadgets, brands..."
                  className="w-full h-11 pl-3.5 pr-12 text-sm bg-[#F7F9FC] border border-[#D4DEEF] rounded-lg"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-md bg-[#F6C300] text-[#041B58]"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            <nav className="p-4 space-y-1 border-b border-[#E3E9F4]">
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#51607F]">
                Navigation
              </p>
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.path)}
                  className="w-full px-3 py-2.5 text-left text-sm font-semibold text-[#0B1736] hover:bg-[#EEF3FF] hover:text-[#062575] rounded-lg flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#6B7A99]" />
                </button>
              ))}
            </nav>

            <div className="p-4 space-y-1 flex-1">
              <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#51607F]">
                Gadget Categories
              </p>
              {visibleCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate(`/category/${cat.slug}`)}
                  className="w-full px-3 py-2 text-left text-sm font-medium text-[#233256] hover:bg-[#EEF3FF] hover:text-[#062575] rounded-lg flex items-center justify-between"
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="w-4 h-4 text-[#6B7A99]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
