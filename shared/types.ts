export type CategorySlug = string;

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  banner?: string;
  brands: string[];
  subcategories?: string[];
  seoTitle?: string;
  seoDescription?: string;
  displayOrder?: number;
  featured?: boolean;
  visible?: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  categoryName: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockQuantity?: number;
  published?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isSpecialOffer?: boolean;
  colors: string[];
  images: string[];
  visualStyle:
    | 'photo'
    | 'case'
    | 'protector'
    | 'stand'
    | 'hub'
    | 'router'
    | 'sw_galaxy7'
    | 'sw_oraimo'
    | 'dw_worldtime'
    | 'dw_skmei_olive'
    | 'ww_poedagar_steel'
    | 'ww_fossil_roman'
    | 'au_hyperstrike'
    | 'lp_spectre'
    | 'lp_zenbook'
    | 'tb_xiaomi'
    | 'tb_lenovo'
    | 'cable_lightning'
    | 'charger_samsung45'
    | 'pb_prime'
    | 'pb_samsung'
    | 'acc_carmount'
    | 'other_chromecast'
    | 'other_dock';
  specs: ProductSpec[];
  keywords: string[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  color: string;
  quantity: number;
  image: string;
  visualStyle: Product['visualStyle'];
}

export interface OrderItemInput {
  productId: string;
  color: string;
  quantity: number;
}

export interface OrderInput {
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  state: string;
  city: string;
  notes?: string;
  paymentMethod: 'whatsapp_order' | 'bank_transfer_inquiry' | 'online_placeholder';
  items: OrderItemInput[];
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Confirmed via Storefront'
  | 'Pending WhatsApp Confirmation';

export interface OrderHistoryEntry {
  status: string;
  note?: string;
  at: string;
}

export interface OrderRecord {
  orderNumber: string;
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  state: string;
  city: string;
  notes: string;
  paymentMethod: OrderInput['paymentMethod'];
  items: Array<{
    productId: string;
    name: string;
    brand: string;
    color: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryEstimate: number;
  total: number;
  status: OrderStatus;
  statusHistory?: OrderHistoryEntry[];
  whatsappUrl: string;
  mailtoUrl?: string;
  createdAt: string;
}

export interface ContactMessageInput {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactRecord extends ContactMessageInput {
  id: string;
  status?: 'New' | 'Replied' | 'Archived';
  mailtoUrl?: string;
  createdAt: string;
}

// ================= CMS & ADMIN TYPES =================

export interface HeroSlideConfig {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaPath: string;
  image: string;
}

export interface HomeSectionOrderItem {
  id: 'hero' | 'categories' | 'featured' | 'flyer' | 'promo_banners' | 'testimonials' | 'custom_blocks';
  label: string;
  visible: boolean;
}

export interface HomePromoBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaPath: string;
  image: string;
  bgColor: string;
  textColor: string;
  visible: boolean;
}

export interface VisualContentBlock {
  id: string;
  title: string;
  heading: string;
  bodyHtml: string;
  buttonLabel: string;
  buttonPath: string;
  imageUrl: string;
  bgColor: string;
  textColor: string;
  visible: boolean;
}

export interface HomePageCms {
  welcomeBadge: string;
  heroKicker: string;
  heroHeadline: string;
  heroDescription: string;
  heroBgColor: string;
  primaryCtaLabel: string;
  primaryCtaPath: string;
  secondaryCtaLabel: string;
  secondaryCtaPath: string;
  animatedBannerText: string;
  animatedMarqueeSubtext: string;
  heroSlides: HeroSlideConfig[];
  trustItems: Array<{ title: string; subtitle: string }>;
  categoriesKicker: string;
  categoriesHeadline: string;
  featuredKicker: string;
  featuredHeadline: string;
  flashDealTitle: string;
  flashDealSubtitle: string;
  flyerKicker: string;
  flyerTitle: string;
  flyerDescription: string;
  flyerImage: string;
  flyerCtaLabel: string;
  promoBanners: HomePromoBanner[];
  customBlocks: VisualContentBlock[];
  sections: HomeSectionOrderItem[];
}

export interface AboutPageCms {
  eyebrow: string;
  headline: string;
  intro: string;
  heroImage: string;
  heroBgColor: string;
  whoWeAreHeading: string;
  whoWeAreText: string;
  historyHeading: string;
  historyText: string;
  whatWeOfferHeading: string;
  whatWeOfferText: string;
  missionHeading: string;
  missionText: string;
  visionHeading: string;
  visionText: string;
  valuesHeading: string;
  valuesText: string;
  whyChooseKicker: string;
  whyChooseHeading: string;
  whyChooseItems: Array<{ title: string; text: string }>;
  ctaPrimaryLabel: string;
  ctaPrimaryPath: string;
  ctaSecondaryLabel: string;
  ctaSecondaryPath: string;
  extraHtml: string;
}

export interface ServiceItemCms {
  id: string;
  title: string;
  category: string;
  priceLabel: string;
  description: string;
  image: string;
  features: string[];
  ctaLabel: string;
  ctaPath: string;
  displayOrder: number;
  visible: boolean;
}

export interface ServicesPageCms {
  eyebrow: string;
  headline: string;
  intro: string;
  heroCtaLabel: string;
  items: ServiceItemCms[];
}

export interface ShopPageCms {
  headline: string;
  intro: string;
  promoBannerVisible: boolean;
  promoBannerTitle: string;
  promoBannerText: string;
  promoBannerBgColor: string;
  featuredCategorySlugs: string[];
  defaultSort: 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'discount';
  productsPerPage: number;
  showOutOfStock: boolean;
  seoTitle: string;
  seoDescription: string;
}

export interface ContactPageCms {
  eyebrow: string;
  headline: string;
  description: string;
  businessName: string;
  phone: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappWelcomeMessage: string;
  email: string;
  address: string;
  operatingHours: string;
  mapEmbedUrl: string;
  formHeading: string;
  formSubheading: string;
  socialLinks: {
    xUrl: string;
    xHandle: string;
    facebookUrl: string;
    instagramUrl: string;
    tiktokUrl: string;
  };
}

export interface CmsPage {
  slug: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  bodyHtml: string;
  items: Array<{ heading: string; body: string }>;
  bgColor?: string;
  published: boolean;
  isSystem: boolean;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
}

export interface HeaderCms {
  logoUrl: string;
  brandName: string;
  brandSubtext: string;
  showAnnouncementBar: boolean;
  announcementText: string;
  headerBgColor: string;
  headerTextColor: string;
  showAdminIcon: boolean;
  navLinks: NavLinkItem[];
}

export interface FooterCms {
  logoUrl: string;
  description: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  copyrightText: string;
  taglineText: string;
  quickLinks: NavLinkItem[];
  showCategories: boolean;
  supportLinks: NavLinkItem[];
}

export interface SiteSettingsCms {
  businessName: string;
  websiteTitle: string;
  websiteDescription: string;
  seoTitle: string;
  seoDescription: string;
  socialShareImage: string;
  faviconUrl: string;
  currencySymbol: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappWelcomeMessage: string;
  floatingWhatsAppEnabled: boolean;
  businessEmail: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface SiteCmsState {
  home: HomePageCms;
  about: AboutPageCms;
  services: ServicesPageCms;
  shop: ShopPageCms;
  contact: ContactPageCms;
  pages: CmsPage[];
  header: HeaderCms;
  footer: FooterCms;
  settings: SiteSettingsCms;
  updatedAt: string;
}

export interface PromotionCampaign {
  id: string;
  title: string;
  subtitle: string;
  type: 'banner' | 'flash_sale' | 'discount' | 'featured' | 'new_arrival';
  badgeText: string;
  discountPercent?: number;
  bannerImage?: string;
  ctaLabel: string;
  ctaPath: string;
  startDate: string;
  endDate: string;
  showCountdown: boolean;
  active: boolean;
  createdAt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  product: string;
  quote: string;
  rating: number;
  photoUrl?: string;
  published: boolean;
  showOnHomepage: boolean;
  isSample?: boolean;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  folder: 'banners' | 'flyers' | 'products' | 'categories' | 'services' | 'testimonials' | 'branding' | 'general';
  title: string;
  description: string;
  mimeType: string;
  size: number;
  readonly?: boolean;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  category: 'auth' | 'product' | 'order' | 'cms' | 'category' | 'media' | 'promotion' | 'testimonial' | 'settings';
  detail: string;
  at: string;
}

export interface CustomerSummary {
  key: string;
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  state: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
  orders: Array<{
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    itemCount: number;
  }>;
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  outOfStockProducts: number;
  totalCategories: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  activePromotions: number;
  totalMessages: number;
  monthlyRevenue: Array<{ label: string; revenue: number; orders: number }>;
  weeklySales: Array<{ label: string; revenue: number; orders: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
  bestSellingProducts: Array<{
    productId: string;
    name: string;
    brand: string;
    unitsSold: number;
    revenue: number;
  }>;
  recentOrders: OrderRecord[];
  recentActivities: ActivityLogEntry[];
}
