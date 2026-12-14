import React, { useEffect } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import type { CategorySlug } from '../shared/types';
import { AdminAuthProvider, useAdminAuth } from './admin/AdminAuthContext';
import { AdminDashboardShell } from './admin/AdminDashboardShell';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AbtakLogo } from './components/Icons';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage, ServicesPage } from './pages/AboutAndServicesPages';
import { CartPage, CheckoutPage } from './pages/CartAndCheckoutPages';
import { CategoryAndShopPage } from './pages/CategoryAndShopPage';
import {
  AccountPage,
  ContactPage,
  SupportPage,
  WishlistPage,
} from './pages/ContactWishlistAccountSupportPages';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function AdminPortalGate() {
  const { checking, authenticated } = useAdminAuth();

  if (checking) {
    return (
      <div className="min-h-screen bg-[#03174E] flex flex-col items-center justify-center text-white gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#F6C300]" />
        <p className="text-sm font-semibold text-white/85">Verifying Administrator Session...</p>
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginPage />;
  }

  return <AdminDashboardShell />;
}

function AppRoutes() {
  const { currentPath, categories, siteCms, isDraftPreview, toast, navigate } = useStore();
  const [pathname, searchString] = currentPath.split('?');
  const searchParams = new URLSearchParams(searchString || '');
  const settings = siteCms.settings;

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  // Dynamic per-page SEO title, meta description, OpenGraph, and favicon
  useEffect(() => {
    let title =
      settings.seoTitle ||
      settings.websiteTitle ||
      'ABTAK MULTI GLOBAL SERVICES – Gadgets, Smartphones & Electronics';
    let desc =
      settings.seoDescription ||
      settings.websiteDescription ||
      'Shop genuine smartphones, laptops, smartwatches, earbuds, chargers, and electronic accessories at ABTAK MULTI GLOBAL SERVICES.';

    if (isAdminRoute) {
      title = 'Admin Portal | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/shop') {
      title = siteCms.shop.seoTitle || 'Shop Gadgets & Accessories | ABTAK MULTI GLOBAL SERVICES';
      desc =
        siteCms.shop.seoDescription ||
        'Browse smartphones, laptops, smartwatches, earbuds, power banks, speakers, and accessories with fast delivery.';
    } else if (pathname.startsWith('/category/')) {
      const slug = pathname.replace('/category/', '');
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        title = cat.seoTitle || `${cat.name} | ABTAK MULTI GLOBAL SERVICES`;
        desc = cat.seoDescription || cat.description;
      }
    } else if (pathname.startsWith('/product/')) {
      title = 'Product Details | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/about') {
      title = 'About Us | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/services') {
      title = 'Our Services | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/contact') {
      title = 'Contact Us | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/cart') {
      title = 'Shopping Cart | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/checkout') {
      title = 'Checkout | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/wishlist') {
      title = 'Wishlist | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname === '/account') {
      title = 'Customer Account & Order Tracker | ABTAK MULTI GLOBAL SERVICES';
    } else if (pathname.startsWith('/page/')) {
      const slug = pathname.replace('/page/', '');
      const pg = (siteCms.pages || []).find((p) => p.slug === slug);
      if (pg) {
        title = pg.seoTitle || `${pg.title} | ABTAK MULTI GLOBAL SERVICES`;
        desc = pg.seoDescription || pg.subtitle || desc;
      }
    } else {
      const sysSlug = pathname.replace('/', '');
      const pg = (siteCms.pages || []).find((p) => p.slug === sysSlug);
      if (pg) {
        title = pg.seoTitle || `${pg.title} | ABTAK MULTI GLOBAL SERVICES`;
        desc = pg.seoDescription || pg.subtitle || desc;
      }
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);

    if (settings.socialShareImage) {
      let ogImage = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
      if (!ogImage) {
        ogImage = document.createElement('meta');
        ogImage.setAttribute('property', 'og:image');
        document.head.appendChild(ogImage);
      }
      ogImage.setAttribute('content', settings.socialShareImage);

      let twitterImage = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
      if (!twitterImage) {
        twitterImage = document.createElement('meta');
        twitterImage.setAttribute('name', 'twitter:image');
        document.head.appendChild(twitterImage);
      }
      twitterImage.setAttribute('content', settings.socialShareImage);
    }

    if (settings.faviconUrl) {
      let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.appendChild(icon);
      }
      icon.href = settings.faviconUrl;
    }
  }, [pathname, categories, siteCms, settings, isAdminRoute]);

  if (isAdminRoute) {
    return <AdminPortalGate />;
  }

  if (settings.maintenanceMode && !isDraftPreview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#03174E] via-[#062575] to-[#0B38A4] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white text-[#041B58] rounded-2xl border-2 border-[#F6C300] p-8 space-y-5 shadow-2xl">
          <div className="flex justify-center">
            <AbtakLogo
              logoUrl={siteCms.header.logoUrl}
              brandName={siteCms.header.brandName}
              brandSubtext={siteCms.header.brandSubtext}
            />
          </div>
          <div className="w-12 h-12 mx-auto rounded-full bg-[#EEF3FF] text-[#062575] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">Scheduled Storefront Update</h1>
          <p className="text-sm text-[#51607F] leading-relaxed">
            {settings.maintenanceMessage ||
              'We are upgrading our catalog and will be back online shortly.'}
          </p>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              navigate('/admin');
            }}
            className="inline-block text-xs font-bold text-[#062575] hover:underline"
          >
            Administrator Login
          </a>
        </div>
      </div>
    );
  }

  let content: React.ReactNode;

  if (pathname === '/' || pathname === '') {
    content = <HomePage />;
  } else if (pathname === '/shop') {
    content = <CategoryAndShopPage mode="shop" />;
  } else if (pathname.startsWith('/category/')) {
    const slug = pathname.replace('/category/', '') as CategorySlug;
    content = <CategoryAndShopPage mode="category" categorySlug={slug} />;
  } else if (pathname === '/search') {
    content = (
      <CategoryAndShopPage mode="search" initialQuery={searchParams.get('q') || ''} />
    );
  } else if (pathname.startsWith('/product/')) {
    const slug = pathname.replace('/product/', '');
    content = <ProductDetailPage slug={slug} />;
  } else if (pathname === '/cart') {
    content = <CartPage />;
  } else if (pathname === '/checkout') {
    content = <CheckoutPage />;
  } else if (pathname === '/about') {
    content = <AboutPage />;
  } else if (pathname === '/services') {
    content = <ServicesPage />;
  } else if (pathname === '/contact') {
    content = <ContactPage />;
  } else if (pathname === '/wishlist') {
    content = <WishlistPage />;
  } else if (pathname === '/account') {
    content = <AccountPage />;
  } else if (pathname === '/faq') {
    content = <SupportPage section="faq" />;
  } else if (pathname === '/shipping') {
    content = <SupportPage section="shipping" />;
  } else if (pathname === '/returns') {
    content = <SupportPage section="returns" />;
  } else if (pathname === '/privacy') {
    content = <SupportPage section="privacy" />;
  } else if (pathname === '/terms') {
    content = <SupportPage section="terms" />;
  } else if (pathname.startsWith('/page/')) {
    const slug = pathname.replace('/page/', '');
    content = <SupportPage section={slug} />;
  } else {
    content = <HomePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1736]">
      {isDraftPreview && (
        <div className="bg-[#F6C300] text-[#041B58] text-xs font-extrabold text-center py-1.5 px-4">
          DRAFT PREVIEW MODE — Showing unpublished website edits visible only to Administrator
        </div>
      )}
      <Header />
      <main className="flex-1">{content}</main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 right-4 sm:right-6 z-50 bg-[#041B58] text-white border border-[#F6C300] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AdminAuthProvider>
        <AppRoutes />
      </AdminAuthProvider>
    </StoreProvider>
  );
}
