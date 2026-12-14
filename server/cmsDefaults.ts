import type {
  CategoryMeta,
  MediaAsset,
  PromotionCampaign,
  SiteCmsState,
  TestimonialItem,
} from '../shared/types.js';
import { BUSINESS_EMAIL, CATEGORIES, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from './catalog.js';

export function buildDefaultSiteCms(): SiteCmsState {
  const now = new Date().toISOString();
  return {
    home: {
      welcomeBadge: 'Quality · Trusted · Reliable',
      heroKicker: 'WELCOME TO',
      heroHeadline: 'ABTAK MULTI GLOBAL SERVICES',
      heroDescription:
        'At ABTAK MULTI GLOBAL SERVICES, we offer everything you need in gadgets and their accessories, including smartphones, smartwatches, earbuds, laptops, chargers, and much more.',
      heroBgColor: '#041B58',
      primaryCtaLabel: 'SHOP NOW',
      primaryCtaPath: '/shop',
      secondaryCtaLabel: 'EXPLORE OUR PRODUCTS',
      secondaryCtaPath: '/category/smartphones',
      animatedBannerText: 'WELCOME TO ABTAK MULTI GLOBAL SERVICES',
      animatedMarqueeSubtext:
        'Step Into Quality — Authentic Smartphones, Laptops, Smartwatches & Accessories Built to Elevate Your Everyday Life!',
      heroSlides: [
        {
          id: 'slide-phones',
          kicker: 'Flagship Smartphones',
          title: 'iPhone 15 Pro Max, Galaxy S24 Ultra & Pixel 8 Pro',
          subtitle: 'Factory-unlocked smartphones with verified warranty and fast delivery.',
          ctaLabel: 'Shop Smartphones',
          ctaPath: '/category/smartphones',
          image: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
        },
        {
          id: 'slide-audio',
          kicker: 'Smartwatches & Wireless Audio',
          title: 'Apple Watch Ultra, AirPods Pro & Studio ANC Audio',
          subtitle: 'Precision wearables and crisp wireless sound built for everyday performance.',
          ctaLabel: 'Shop Audio & Watches',
          ctaPath: '/category/earbuds-headphones',
          image: '/src/assets/images/cat_watches_earbuds_1796636594757.jpg',
        },
        {
          id: 'slide-laptops',
          kicker: 'Laptops & Power Accessories',
          title: 'MacBook Pro, HP Spectre, Dell XPS & GaN Chargers',
          subtitle: 'High-speed machines and backup power banks tailored for modern professionals.',
          ctaLabel: 'Shop Laptops',
          ctaPath: '/category/laptops',
          image: '/src/assets/images/hero_laptops_audio_ecosystem_1796636595027.jpg',
        },
        {
          id: 'slide-watches',
          kicker: 'Digital Watches & Wristwatches',
          title: 'Executive Analog Wristwatches & Tough Digital Timepieces',
          subtitle:
            'Classic stainless steel chronographs, dress leather watches, and waterproof LED models.',
          ctaLabel: 'Shop Wristwatches',
          ctaPath: '/category/wristwatches',
          image: '/src/assets/images/cat_wristwatches_1796836698922.jpg',
        },
        {
          id: 'slide-power',
          kicker: 'Speakers, Chargers & Power Banks',
          title: 'JBL Speakers, Anker Power Banks & 65W GaN Fast Chargers',
          subtitle:
            'Portable deep-bass sound and reliable high-capacity backup power for every day.',
          ctaLabel: 'Shop Power & Audio',
          ctaPath: '/category/bluetooth-speakers',
          image: '/src/assets/images/prod_bluetooth_speakers_1796837016774.jpg',
        },
      ],
      trustItems: [
        {
          title: 'Verified Genuine Gadgets',
          subtitle: 'Sealed, tested & warranty-backed devices',
        },
        {
          title: 'Fast Nationwide Delivery',
          subtitle: 'Free delivery on orders from ₦300,000',
        },
        {
          title: 'Direct WhatsApp Support',
          subtitle: `Instant help on ${WHATSAPP_DISPLAY}`,
        },
      ],
      categoriesKicker: 'Browse By Category',
      categoriesHeadline: 'Everything You Need in Tech & Accessories',
      featuredKicker: 'Curated Storefront',
      featuredHeadline: 'Featured Gadgets & Special Promotions',
      flashDealTitle: 'Time-Limited Weekend Gadget Deals',
      flashDealSubtitle:
        'Save up to 21% on selected smartphones, smartwatches, power banks & accessories.',
      flyerKicker: 'Official Brand Showcase',
      flyerTitle: 'We Have a Gadget for Everyone — Order Directly With Confidence',
      flyerDescription:
        'Explore our official ABTAK MULTI GLOBAL SERVICES promotional flyer. From iPhones, Samsungs, laptops, and smartwatches to fast chargers, headsets, and AirPods, every order is backed by responsive customer support and reliable delivery.',
      flyerImage: '/src/assets/images/abtak-flyer.png',
      flyerCtaLabel: 'View Full Flyer',
      promoBanners: [],
      customBlocks: [],
      sections: [
        { id: 'hero', label: 'Hero Welcome & Sliders', visible: true },
        { id: 'categories', label: 'Product Categories Grid', visible: true },
        { id: 'featured', label: 'Featured Gadgets, Offers & New Arrivals', visible: true },
        { id: 'promo_banners', label: 'Promotional Banners', visible: true },
        { id: 'flyer', label: 'Official Business Flyer Showcase', visible: true },
        { id: 'custom_blocks', label: 'Custom Visual Sections', visible: true },
        { id: 'testimonials', label: 'Customer Testimonials', visible: true },
      ],
    },
    about: {
      eyebrow: 'About Us',
      headline: 'ABTAK MULTI GLOBAL SERVICES — Your Global Partner in Gadgets & More',
      intro:
        'We are a customer-focused technology retail business dedicated to delivering authentic smartphones, laptops, smartwatches, earbuds, and electronic accessories that keep you connected and productive.',
      heroImage: '/src/assets/images/hero_laptops_audio_ecosystem_1796636595027.jpg',
      heroBgColor: '#062575',
      whoWeAreHeading: 'Who We Are',
      whoWeAreText:
        'ABTAK MULTI GLOBAL SERVICES connects everyday buyers and growing teams with reliable, authentic hardware. Whether you are upgrading your personal smartphone or equipping a workspace with laptops and accessories, we deliver tested quality without guesswork.',
      historyHeading: 'Business History',
      historyText:
        'Built from a commitment to honest technology retail, ABTAK MULTI GLOBAL SERVICES has grown into a dependable multi-category source serving individual buyers, professionals, and corporate teams nationwide.',
      whatWeOfferHeading: 'What We Offer',
      whatWeOfferText:
        'Our inventory spans Apple iPhones, Samsung Galaxy, Google Pixel, Tecno, Infinix, and Redmi phones; MacBooks, HP, Dell, Lenovo, Asus, and Acer laptops; AirPods, smartwatches, digital watches, classic wristwatches, tablets, fast chargers, power banks, speakers, and other essential electronic accessories.',
      missionHeading: 'Our Mission',
      missionText:
        'To make genuine, dependable gadgets and electronic accessories accessible, affordable, and backed by transparent customer support across Nigeria and beyond.',
      visionHeading: 'Our Vision',
      visionText:
        'To stand as a trusted household name in technology commerce — known for integrity, rapid fulfillment, and lasting client relationships.',
      valuesHeading: 'Our Core Values',
      valuesText:
        'Authenticity first, transparent pricing, responsive personal support, and dependable after-sales guidance.',
      whyChooseKicker: 'Why Choose ABTAK',
      whyChooseHeading: 'Customer Satisfaction Is Our Priority',
      whyChooseItems: [
        {
          title: 'Verified Quality',
          text: 'Every phone, laptop, and accessory is checked for authenticity and reliability before dispatch.',
        },
        {
          title: 'Fair, Transparent Pricing',
          text: 'Competitive pricing with clear discount savings and zero hidden charges.',
        },
        {
          title: 'Responsive Support',
          text: `Direct human assistance on WhatsApp (${WHATSAPP_DISPLAY}) before and after purchase.`,
        },
        {
          title: 'End-to-End Convenience',
          text: 'Shop smartphones, laptops, wearables, and accessories together from one trusted partner.',
        },
      ],
      ctaPrimaryLabel: 'Shop Our Gadgets',
      ctaPrimaryPath: '/shop',
      ctaSecondaryLabel: 'Contact Us',
      ctaSecondaryPath: '/contact',
      extraHtml: '',
    },
    services: {
      eyebrow: 'Our Services',
      headline: 'Complete Gadget & Electronic Accessories Solutions',
      intro:
        'From genuine smartphones and laptops to smartwatches, earbuds, and power accessories, explore everything ABTAK MULTI GLOBAL SERVICES delivers.',
      heroCtaLabel: 'Speak With Our Team',
      items: [
        {
          id: 'srv-gadget-sales',
          title: 'Gadget Sales',
          category: 'Consumer Electronics',
          priceLabel: 'Competitive Retail & Bulk Quotes',
          description:
            'Wide inventory of verified consumer electronics, tablets, Bluetooth speakers, and smart tech essentials.',
          image: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
          features: ['100% Authentic Inventory', 'Pre-dispatch Verification', 'Nationwide Delivery'],
          ctaLabel: 'Browse All Gadgets',
          ctaPath: '/shop',
          displayOrder: 1,
          visible: true,
        },
        {
          id: 'srv-smartphone-sales',
          title: 'Smartphone Sales',
          category: 'Mobile Devices',
          priceLabel: 'From ₦198,000',
          description:
            'Factory-unlocked Apple iPhone, Samsung Galaxy, Google Pixel, Tecno, Infinix, and Xiaomi Redmi models.',
          image: '/src/assets/images/cat_smartphones_collection_1796636594406.jpg',
          features: ['Factory Unlocked', 'Sealed & Warranty-Backed', 'Latest 5G Flagships'],
          ctaLabel: 'Shop Smartphones',
          ctaPath: '/category/smartphones',
          displayOrder: 2,
          visible: true,
        },
        {
          id: 'srv-laptop-sales',
          title: 'Laptop Sales',
          category: 'Computing',
          priceLabel: 'Corporate & Personal Options',
          description:
            'Business and creative laptops from Apple MacBook, HP, Dell, Lenovo, Asus, and Acer ready for immediate work.',
          image: '/src/assets/images/cat_laptops_tablets_1796636594048.jpg',
          features: ['Verified Hardware Specs', 'Workstation & Ultrabooks', 'Bulk Team Supply'],
          ctaLabel: 'Shop Laptops',
          ctaPath: '/category/laptops',
          displayOrder: 3,
          visible: true,
        },
        {
          id: 'srv-smartwatch-sales',
          title: 'Smartwatch Sales',
          category: 'Wearables',
          priceLabel: 'From ₦32,000',
          description:
            'Apple Watch Ultra, Samsung Galaxy Watch, AMOLED call watches, and fitness wearables.',
          image: '/src/assets/images/cat_watches_earbuds_1796636594757.jpg',
          features: ['AMOLED & GPS Models', 'Combo Strap Sets', 'iOS & Android Sync'],
          ctaLabel: 'Shop Smartwatches',
          ctaPath: '/category/smartwatches',
          displayOrder: 4,
          visible: true,
        },
        {
          id: 'srv-digital-watches',
          title: 'Digital Watch Sales',
          category: 'Wearables',
          priceLabel: 'From ₦18,500',
          description:
            'Shock-resistant G-Shock sports chronographs, luminous LED watches, and brushed steel retro-digital watches.',
          image: '/src/assets/images/cat_digital_watches_1796836698964.jpg',
          features: ['Water-Resistant Builds', 'LED Backlight', 'Rugged Sports Styling'],
          ctaLabel: 'Shop Digital Watches',
          ctaPath: '/category/digital-watches',
          displayOrder: 5,
          visible: true,
        },
        {
          id: 'srv-wristwatches',
          title: 'Wristwatch Sales',
          category: 'Wearables',
          priceLabel: 'From ₦36,500',
          description:
            'Executive stainless steel chronographs and classic leather-strap analog wristwatches for every occasion.',
          image: '/src/assets/images/cat_wristwatches_1796836698922.jpg',
          features: ['Quartz Precision', 'Steel & Leather Straps', 'Gift-Ready Presentation'],
          ctaLabel: 'Shop Wristwatches',
          ctaPath: '/category/wristwatches',
          displayOrder: 6,
          visible: true,
        },
        {
          id: 'srv-audio',
          title: 'Earbuds and Audio Accessories',
          category: 'Audio',
          priceLabel: 'From ₦19,500',
          description:
            'Apple AirPods, wireless earbuds, studio ANC headphones, gaming headsets, and waterproof Bluetooth speakers.',
          image: '/src/assets/images/cat_watches_earbuds_1796636594757.jpg',
          features: ['Active Noise Cancellation', 'Deep Bass Tuning', 'Universal Compatibility'],
          ctaLabel: 'Shop Earbuds & Audio',
          ctaPath: '/category/earbuds-headphones',
          displayOrder: 7,
          visible: true,
        },
        {
          id: 'srv-accessories',
          title: 'Electronic Accessories',
          category: 'Power & Protection',
          priceLabel: 'From ₦7,500',
          description:
            'GaN fast chargers, braided USB-C & Lightning cables, high-capacity power banks, cases, and screen guards.',
          image: '/src/assets/images/cat_power_accessories_1796636595137.jpg',
          features: ['Surge-Protected Chargers', 'Braided Fast Cables', 'MagSafe Cases'],
          ctaLabel: 'Shop Accessories',
          ctaPath: '/category/chargers-cables',
          displayOrder: 8,
          visible: true,
        },
      ],
    },
    shop: {
      headline: 'Shop All Gadgets & Accessories',
      intro:
        'Explore our complete inventory of verified smartphones, laptops, wearables, audio gear, and charging accessories.',
      promoBannerVisible: false,
      promoBannerTitle: 'Direct Nationwide Dispatch & Verified Warranty',
      promoBannerText: 'Free delivery on orders from ₦300,000 plus instant WhatsApp order support.',
      promoBannerBgColor: '#041B58',
      featuredCategorySlugs: CATEGORIES.slice(0, 6).map((c) => c.slug),
      defaultSort: 'featured',
      productsPerPage: 24,
      showOutOfStock: true,
      seoTitle: 'Shop Gadgets & Accessories | ABTAK MULTI GLOBAL SERVICES',
      seoDescription:
        'Browse smartphones, laptops, smartwatches, earbuds, power banks, speakers, and accessories with fast delivery.',
    },
    contact: {
      eyebrow: 'Contact Us',
      headline: 'Get in Touch With ABTAK MULTI GLOBAL SERVICES',
      description:
        'Have a question about a smartphone, laptop availability, or delivery? Message our team directly or chat with us on WhatsApp.',
      businessName: 'ABTAK MULTI GLOBAL SERVICES',
      phone: WHATSAPP_DISPLAY,
      whatsappNumber: WHATSAPP_NUMBER,
      whatsappDisplay: WHATSAPP_DISPLAY,
      whatsappWelcomeMessage:
        'Hello ABTAK MULTI GLOBAL SERVICES, I am interested in your gadgets and accessories. Please assist me.',
      email: BUSINESS_EMAIL,
      address: 'Nigeria — Nationwide Express Delivery & Verified Dispatch Hub',
      operatingHours: 'Monday – Saturday: 8:00 AM – 7:00 PM WAT',
      mapEmbedUrl: '',
      formHeading: 'Send Us a Message',
      formSubheading: 'Submit your inquiry and our customer support desk will reply promptly.',
      socialLinks: {
        xUrl: 'https://x.com/ABTAKMULTIGLOBALSERVICES',
        xHandle: '@ABTAKMULTIGLOBALSERVICES',
        facebookUrl: 'https://facebook.com',
        instagramUrl: 'https://instagram.com',
        tiktokUrl: '',
      },
    },
    pages: [
      {
        slug: 'faq',
        title: 'Frequently Asked Questions',
        eyebrow: 'Customer Support',
        subtitle: 'Quick answers on gadget authenticity, WhatsApp orders, and nationwide delivery.',
        bodyHtml: '',
        items: [
          {
            heading: 'Are all smartphones and laptops at ABTAK genuine?',
            body: 'Yes. We supply sealed, factory-unlocked smartphones, brand-new laptops, and verified accessories backed by warranty.',
          },
          {
            heading: 'How do I complete an order?',
            body: `Add items to your cart, fill out the Checkout form, and click "Send Order on WhatsApp" to confirm payment and dispatch directly with ${WHATSAPP_DISPLAY}.`,
          },
        ],
        published: true,
        isSystem: true,
        seoTitle: 'Frequently Asked Questions | ABTAK MULTI GLOBAL SERVICES',
        seoDescription: 'Answers to common customer questions about orders, gadgets, and delivery.',
        updatedAt: now,
      },
      {
        slug: 'shipping',
        title: 'Shipping & Nationwide Delivery',
        eyebrow: 'Customer Support',
        subtitle: 'Fast, trackable dispatch from ABTAK MULTI GLOBAL SERVICES.',
        bodyHtml: '',
        items: [
          {
            heading: 'Same-Day & Next-Day Metro Dispatch',
            body: 'Confirmed orders within primary metro hubs are dispatched same-day or next business day after confirmation.',
          },
          {
            heading: 'Free Delivery Threshold',
            body: 'Orders of ₦300,000 and above qualify for free priority shipping. Standard nationwide delivery is estimated at ₦4,500.',
          },
        ],
        published: true,
        isSystem: true,
        seoTitle: 'Shipping Information | ABTAK MULTI GLOBAL SERVICES',
        seoDescription: 'Delivery timelines, rates, and free priority delivery threshold.',
        updatedAt: now,
      },
      {
        slug: 'returns',
        title: 'Returns & Refunds Policy',
        eyebrow: 'Customer Support',
        subtitle: 'Fair protection on every verified purchase.',
        bodyHtml: '',
        items: [
          {
            heading: '7-Day Inspection Window',
            body: `If an item arrives damaged in transit or differs from your confirmed order, contact ${WHATSAPP_DISPLAY} within 7 days with original packaging and order reference.`,
          },
          {
            heading: 'Warranty Coverage',
            body: 'Manufacturer hardware warranties apply to smartphones, laptops, and smartwatches against factory defects.',
          },
        ],
        published: true,
        isSystem: true,
        seoTitle: 'Returns & Refunds | ABTAK MULTI GLOBAL SERVICES',
        seoDescription: 'Inspection policy and manufacturer hardware warranty support.',
        updatedAt: now,
      },
      {
        slug: 'privacy',
        title: 'Privacy Policy',
        eyebrow: 'Customer Support',
        subtitle: 'How ABTAK MULTI GLOBAL SERVICES handles customer information.',
        bodyHtml: '',
        items: [
          {
            heading: 'Information We Collect',
            body: 'We collect only the delivery details (name, phone, WhatsApp, email, and address) needed to fulfill your gadget order or respond to your inquiry.',
          },
          {
            heading: 'Data Protection',
            body: 'Customer records are never sold or shared with third-party marketers. Inquiries are processed strictly for order support and delivery.',
          },
        ],
        published: true,
        isSystem: true,
        seoTitle: 'Privacy Policy | ABTAK MULTI GLOBAL SERVICES',
        seoDescription: 'Customer data protection and order privacy practices.',
        updatedAt: now,
      },
      {
        slug: 'terms',
        title: 'Terms and Conditions',
        eyebrow: 'Customer Support',
        subtitle: 'Guidelines for shopping with ABTAK MULTI GLOBAL SERVICES.',
        bodyHtml: '',
        items: [
          {
            heading: 'Pricing & Availability',
            body: 'Prices are quoted in Nigerian Naira (₦) and confirmed at order submission. Promotional discounts apply while stock lasts.',
          },
        ],
        published: true,
        isSystem: true,
        seoTitle: 'Terms & Conditions | ABTAK MULTI GLOBAL SERVICES',
        seoDescription: 'Storefront terms of purchase, pricing, and warranty coverage.',
        updatedAt: now,
      },
      {
        slug: 'support',
        title: 'Customer Support Center',
        eyebrow: 'Customer Support',
        subtitle: 'Dedicated assistance for orders, bulk quotes, warranty claims, and device recommendations.',
        bodyHtml: '',
        items: [
          {
            heading: 'Direct Support Channels',
            body: `Reach us directly on WhatsApp at ${WHATSAPP_DISPLAY} or email ${BUSINESS_EMAIL} for fast product recommendations and after-sales guidance.`,
          },
        ],
        published: true,
        isSystem: true,
        seoTitle: 'Customer Support | ABTAK MULTI GLOBAL SERVICES',
        seoDescription: 'Dedicated gadget customer care and pre/post-purchase assistance.',
        updatedAt: now,
      },
    ],
    header: {
      logoUrl: '/src/assets/images/abtak-logo.png',
      brandName: 'ABTAK',
      brandSubtext: 'Multi Global',
      showAnnouncementBar: true,
      announcementText: 'WELCOME TO ABTAK MULTI GLOBAL SERVICES',
      headerBgColor: '#FFFFFF',
      headerTextColor: '#0B1736',
      showAdminIcon: true,
      navLinks: [
        { id: 'nav-home', label: 'Home', path: '/', visible: true },
        { id: 'nav-about', label: 'About Us', path: '/about', visible: true },
        { id: 'nav-services', label: 'Services', path: '/services', visible: true },
        { id: 'nav-shop', label: 'Shop', path: '/shop', visible: true },
        { id: 'nav-contact', label: 'Contact Us', path: '/contact', visible: true },
      ],
    },
    footer: {
      logoUrl: '/src/assets/images/abtak-logo.png',
      description:
        'ABTAK MULTI GLOBAL SERVICES is your trusted destination for genuine smartphones, laptops, smartwatches, earbuds, and electronic gadgets and accessories.',
      bgColor: '#03174E',
      textColor: '#FFFFFF',
      accentColor: '#F6C300',
      copyrightText: '© 2026 ABTAK MULTI GLOBAL SERVICES. All Rights Reserved.',
      taglineText: 'Quality · Trusted · Reliable',
      showCategories: true,
      quickLinks: [
        { id: 'fq-home', label: 'Home', path: '/', visible: true },
        { id: 'fq-about', label: 'About Us', path: '/about', visible: true },
        { id: 'fq-services', label: 'Services', path: '/services', visible: true },
        { id: 'fq-shop', label: 'Shop All Gadgets', path: '/shop', visible: true },
        { id: 'fq-contact', label: 'Contact Us', path: '/contact', visible: true },
      ],
      supportLinks: [
        { id: 'fs-contact', label: 'Contact Us', path: '/contact', visible: true },
        { id: 'fs-faq', label: 'Frequently Asked Questions', path: '/faq', visible: true },
        { id: 'fs-shipping', label: 'Shipping Information', path: '/shipping', visible: true },
        { id: 'fs-returns', label: 'Returns and Refunds', path: '/returns', visible: true },
        { id: 'fs-privacy', label: 'Privacy Policy', path: '/privacy', visible: true },
        { id: 'fs-terms', label: 'Terms and Conditions', path: '/terms', visible: true },
      ],
    },
    settings: {
      businessName: 'ABTAK MULTI GLOBAL SERVICES',
      websiteTitle: 'ABTAK MULTI GLOBAL SERVICES – Gadgets, Smartphones & Electronics',
      websiteDescription:
        'Shop genuine smartphones, laptops, smartwatches, earbuds, chargers, and electronic accessories at ABTAK MULTI GLOBAL SERVICES.',
      seoTitle: 'ABTAK MULTI GLOBAL SERVICES – Gadgets, Smartphones & Electronics',
      seoDescription:
        'Shop genuine smartphones, laptops, smartwatches, earbuds, chargers, and electronic accessories at ABTAK MULTI GLOBAL SERVICES.',
      socialShareImage: '/src/assets/images/abtak-flyer.png',
      faviconUrl: '/src/assets/images/abtak-logo.png',
      currencySymbol: '₦',
      whatsappNumber: WHATSAPP_NUMBER,
      whatsappDisplay: WHATSAPP_DISPLAY,
      whatsappWelcomeMessage:
        'Hello ABTAK MULTI GLOBAL SERVICES, I am interested in your gadgets and accessories. Please assist me.',
      floatingWhatsAppEnabled: true,
      businessEmail: BUSINESS_EMAIL,
      maintenanceMode: false,
      maintenanceMessage:
        'ABTAK MULTI GLOBAL SERVICES is performing scheduled store updates. Please message us on WhatsApp for urgent orders.',
    },
    updatedAt: now,
  };
}

export function buildDefaultCategories(): CategoryMeta[] {
  return CATEGORIES.map((c, idx) => ({
    ...c,
    banner: c.image,
    seoTitle: `${c.name} | ABTAK MULTI GLOBAL SERVICES`,
    seoDescription: c.description,
    displayOrder: idx + 1,
    featured: idx < 6,
    visible: true,
    subcategories: [],
  }));
}

export function buildDefaultPromotions(): PromotionCampaign[] {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 3600 * 1000);
  return [
    {
      id: 'promo-weekend-flash',
      title: 'Weekend Flash Deals — Up to 21% Off',
      subtitle: 'Selected smartphones, smartwatches, earbuds, power banks & charging accessories.',
      type: 'flash_sale',
      badgeText: 'Weekend Flash Sale',
      discountPercent: 21,
      bannerImage: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
      ctaLabel: 'View Flash Offers',
      ctaPath: '/shop',
      startDate: new Date(now.getTime() - 24 * 3600 * 1000).toISOString(),
      endDate: in30Days.toISOString(),
      showCountdown: true,
      active: true,
      createdAt: now.toISOString(),
    },
  ];
}

export function buildDefaultTestimonials(): TestimonialItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'test-adebayo',
      name: 'Adebayo Ogunleye',
      role: 'Verified Customer · Lagos',
      product: 'Apple MacBook Pro 14" & GaN Charger',
      quote:
        'Ordering my workstation and charger was seamless. Packaging was sealed and communication on WhatsApp stayed responsive until delivery.',
      rating: 5,
      photoUrl: '',
      published: true,
      showOnHomepage: true,
      isSample: true,
      createdAt: now,
    },
    {
      id: 'test-chidinma',
      name: 'Chidinma Okafor',
      role: 'Verified Customer · Abuja',
      product: 'Samsung Galaxy S24 Ultra',
      quote:
        'Genuine factory-unlocked device at a competitive price. Support verified all accessories before dispatch.',
      rating: 5,
      photoUrl: '',
      published: true,
      showOnHomepage: true,
      isSample: true,
      createdAt: now,
    },
    {
      id: 'test-ibrahim',
      name: 'Ibrahim Musa',
      role: 'Verified Customer · Kano',
      product: 'Apple AirPods Pro & Oraimo Power Bank',
      quote:
        'Crisp sound quality and dependable backup power. Fast delivery and helpful guidance before confirming my order.',
      rating: 5,
      photoUrl: '',
      published: true,
      showOnHomepage: true,
      isSample: true,
      createdAt: now,
    },
  ];
}

export function buildDefaultMediaAssets(): MediaAsset[] {
  const now = new Date().toISOString();
  const base: Array<{
    id: string;
    filename: string;
    url: string;
    folder: MediaAsset['folder'];
    title: string;
    description: string;
  }> = [
    {
      id: 'med-logo',
      filename: 'abtak-logo.png',
      url: '/src/assets/images/abtak-logo.png',
      folder: 'branding',
      title: 'ABTAK Official Brand Logo',
      description: 'Primary ABTAK MULTI GLOBAL SERVICES logo badge',
    },
    {
      id: 'med-flyer',
      filename: 'abtak-flyer.png',
      url: '/src/assets/images/abtak-flyer.png',
      folder: 'flyers',
      title: 'ABTAK Promotional Business Flyer',
      description: 'Official storefront business flyer',
    },
    {
      id: 'med-hero-phones',
      filename: 'hero_smartphones_flagship_1796636593583.jpg',
      url: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
      folder: 'banners',
      title: 'Flagship Smartphones Hero',
      description: 'Hero banner featuring flagship smartphones',
    },
    {
      id: 'med-hero-laptops',
      filename: 'hero_laptops_audio_ecosystem_1796636595027.jpg',
      url: '/src/assets/images/hero_laptops_audio_ecosystem_1796636595027.jpg',
      folder: 'banners',
      title: 'Laptops & Audio Ecosystem',
      description: 'Hero banner for laptops and workspace audio',
    },
    {
      id: 'med-cat-watches',
      filename: 'cat_watches_earbuds_1796636594757.jpg',
      url: '/src/assets/images/cat_watches_earbuds_1796636594757.jpg',
      folder: 'categories',
      title: 'Smartwatches & Wireless Earbuds',
      description: 'Wearables & wireless audio banner',
    },
    {
      id: 'med-cat-wristwatches',
      filename: 'cat_wristwatches_1796836698922.jpg',
      url: '/src/assets/images/cat_wristwatches_1796836698922.jpg',
      folder: 'categories',
      title: 'Executive Analog Wristwatches',
      description: 'Classic wristwatches category visual',
    },
    {
      id: 'med-cat-digital',
      filename: 'cat_digital_watches_1796836698964.jpg',
      url: '/src/assets/images/cat_digital_watches_1796836698964.jpg',
      folder: 'categories',
      title: 'Digital Watches Collection',
      description: 'Sports and retro-digital watches visual',
    },
    {
      id: 'med-prod-speakers',
      filename: 'prod_bluetooth_speakers_1796837016774.jpg',
      url: '/src/assets/images/prod_bluetooth_speakers_1796837016774.jpg',
      folder: 'products',
      title: 'Bluetooth Speakers Lineup',
      description: 'Portable Bluetooth speaker studio showcase',
    },
  ];

  return base.map((item) => ({
    ...item,
    mimeType: item.filename.endsWith('.png') ? 'image/png' : 'image/jpeg',
    size: 0,
    readonly: true,
    createdAt: now,
  }));
}
