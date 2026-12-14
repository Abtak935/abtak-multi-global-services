import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  CartItem,
  CategoryMeta,
  Product,
  PromotionCampaign,
  SiteCmsState,
  TestimonialItem,
} from '../../shared/types';
import {
  buildDefaultCategories,
  buildDefaultPromotions,
  buildDefaultSiteCms,
  buildDefaultTestimonials,
} from '../../server/cmsDefaults';
import { setActiveCurrencySymbol } from '../utils/format';

export interface CustomerProfile {
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  state: string;
  city: string;
}

interface StoreContextValue {
  currentPath: string;
  navigate: (to: string) => void;
  categories: CategoryMeta[];
  siteCms: SiteCmsState;
  promotions: PromotionCampaign[];
  testimonials: TestimonialItem[];
  isDraftPreview: boolean;
  refreshSiteContent: (previewDraft?: boolean) => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, color?: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, color: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  customerProfile: CustomerProfile;
  saveCustomerProfile: (profile: CustomerProfile) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = 'abtak_cart_v1';
const WISHLIST_KEY = 'abtak_wishlist_v1';
const PROFILE_KEY = 'abtak_profile_v1';

const DEFAULT_PROFILE: CustomerProfile = {
  fullName: '',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  state: 'Lagos',
  city: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname + window.location.search
  );
  const [categories, setCategories] = useState<CategoryMeta[]>(() => buildDefaultCategories());
  const [siteCms, setSiteCms] = useState<SiteCmsState>(() => buildDefaultSiteCms());
  const [promotions, setPromotions] = useState<PromotionCampaign[]>(() => buildDefaultPromotions());
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => buildDefaultTestimonials());
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage<string[]>(WISHLIST_KEY, []));
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(() =>
    readStorage<CustomerProfile>(PROFILE_KEY, DEFAULT_PROFILE)
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const refreshSiteContent = useCallback(async (previewDraft?: boolean) => {
    const usePreview =
      typeof previewDraft === 'boolean'
        ? previewDraft
        : window.location.search.includes('preview=draft');
    try {
      const url = usePreview ? '/api/site-content?preview=draft' : '/api/site-content';
      const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.cms) setSiteCms(data.cms as SiteCmsState);
      if (Array.isArray(data?.categories)) setCategories(data.categories as CategoryMeta[]);
      if (Array.isArray(data?.promotions)) setPromotions(data.promotions as PromotionCampaign[]);
      if (Array.isArray(data?.testimonials)) setTestimonials(data.testimonials as TestimonialItem[]);
      setIsDraftPreview(Boolean(data?.isPreview));
    } catch {
      // Fallback defaults already active
    }
  }, []);

  useEffect(() => {
    setActiveCurrencySymbol(siteCms.settings.currencySymbol);
  }, [siteCms.settings.currencySymbol]);

  useEffect(() => {
    refreshSiteContent();
  }, [refreshSiteContent]);

  useEffect(() => {
    const onPopState = () => {
      const next = window.location.pathname + window.location.search;
      setCurrentPath(next);
      if (!next.startsWith('/admin')) {
        refreshSiteContent(next.includes('preview=draft'));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [refreshSiteContent]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(customerProfile));
    } catch {
      // Ignore
    }
  }, [customerProfile]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate = useCallback(
    (to: string) => {
      if (to !== window.location.pathname + window.location.search) {
        window.history.pushState({}, '', to);
        setCurrentPath(to);
      }
      if (!to.startsWith('/admin')) {
        refreshSiteContent(to.includes('preview=draft'));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [refreshSiteContent]
  );

  const addToCart = useCallback(
    (product: Product, color?: string, quantity = 1, openDrawer = true) => {
      const chosenColor = color || product.colors[0] || 'Standard';
      const qty = Math.max(1, quantity);
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.color === chosenColor
        );
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + qty };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price: product.price,
            originalPrice: product.originalPrice,
            color: chosenColor,
            quantity: qty,
            image: product.images[0] || '',
            visualStyle: product.visualStyle,
          },
        ];
      });
      if (openDrawer) {
        setIsCartOpen(true);
      } else {
        showToast(`${product.name} added to cart`);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => !(i.productId === productId && i.color === color)));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.color === color ? { ...i, quantity } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string, color: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.color === color)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        if (prev.includes(productId)) {
          showToast('Removed from wishlist');
          return prev.filter((id) => id !== productId);
        }
        showToast('Saved to wishlist');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const saveCustomerProfile = useCallback(
    (profile: CustomerProfile) => {
      setCustomerProfile(profile);
      showToast('Account preferences saved');
    },
    [showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    currentPath,
    navigate,
    categories,
    siteCms,
    promotions,
    testimonials,
    isDraftPreview,
    refreshSiteContent,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    isWishlisted,
    customerProfile,
    saveCustomerProfile,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
