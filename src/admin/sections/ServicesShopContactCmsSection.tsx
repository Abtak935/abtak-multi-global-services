import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import type { CategoryMeta, SiteCmsState } from '../../../shared/types';
import { ConfirmDialog, ImagePickerField } from '../components/AdminUiPrimitives';

export function ServicesCmsEditor({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const services = draft.services;
  const setServices = (patch: Partial<SiteCmsState['services']>) =>
    onChange({ ...draft, services: { ...services, ...patch } });

  const moveService = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= services.items.length) return;
    const next = [...services.items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setServices({
      items: next.map((s, i) => ({ ...s, displayOrder: i + 1 })),
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Services Page Header
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={services.eyebrow}
            onChange={(e) => setServices({ eyebrow: e.target.value })}
            placeholder="Eyebrow"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={services.heroCtaLabel}
            onChange={(e) => setServices({ heroCtaLabel: e.target.value })}
            placeholder="Hero CTA Button Label"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={services.headline}
            onChange={(e) => setServices({ headline: e.target.value })}
            placeholder="Services Headline"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <textarea
            rows={2}
            value={services.intro}
            onChange={(e) => setServices({ intro: e.target.value })}
            placeholder="Services Intro"
            className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold text-[#041B58]">
            Services Catalog ({services.items.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setServices({
                items: [
                  ...services.items,
                  {
                    id: `srv-${Date.now().toString(36)}`,
                    title: 'New ABTAK Service',
                    category: 'Hardware & Support',
                    priceLabel: 'Contact for Quote',
                    description: 'Describe what this service delivers for customers.',
                    image: '/src/assets/images/prod_other_gadgets_1796838417103.jpg',
                    features: ['Verified Support', 'Fast Turnaround'],
                    ctaLabel: 'Explore Products',
                    ctaPath: '/shop',
                    displayOrder: services.items.length + 1,
                    visible: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#F6C300] text-[#041B58] text-xs font-extrabold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>
        </div>

        <div className="space-y-4">
          {services.items.map((srv, idx) => (
            <div key={srv.id} className="rounded-xl border border-[#E3E9F4] bg-[#F7F9FC] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#041B58]">
                  #{idx + 1} · {srv.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...services.items];
                      next[idx] = { ...srv, visible: !srv.visible };
                      setServices({ items: next });
                    }}
                    className="h-8 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs font-bold flex items-center gap-1"
                  >
                    {srv.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{srv.visible ? 'Visible' : 'Hidden'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveService(idx, -1)}
                    disabled={idx === 0}
                    className="w-8 h-8 rounded-lg bg-white border border-[#D4DEEF] flex items-center justify-center disabled:opacity-40"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveService(idx, 1)}
                    disabled={idx === services.items.length - 1}
                    className="w-8 h-8 rounded-lg bg-white border border-[#D4DEEF] flex items-center justify-center disabled:opacity-40"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(srv.id)}
                    className="w-8 h-8 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={srv.title}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = { ...srv, title: e.target.value };
                    setServices({ items: next });
                  }}
                  placeholder="Service Name"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={srv.category}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = { ...srv, category: e.target.value };
                    setServices({ items: next });
                  }}
                  placeholder="Service Category"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={srv.priceLabel}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = { ...srv, priceLabel: e.target.value };
                    setServices({ items: next });
                  }}
                  placeholder="Price Label"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <textarea
                  rows={2}
                  value={srv.description}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = { ...srv, description: e.target.value };
                    setServices({ items: next });
                  }}
                  placeholder="Description"
                  className="md:col-span-3 p-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={srv.features.join(', ')}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = {
                      ...srv,
                      features: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    };
                    setServices({ items: next });
                  }}
                  placeholder="Features (comma separated)"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={srv.ctaLabel}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = { ...srv, ctaLabel: e.target.value };
                    setServices({ items: next });
                  }}
                  placeholder="CTA Label"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={srv.ctaPath}
                  onChange={(e) => {
                    const next = [...services.items];
                    next[idx] = { ...srv, ctaPath: e.target.value };
                    setServices({ items: next });
                  }}
                  placeholder="CTA Path (e.g. /shop)"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
              </div>

              <ImagePickerField
                label="Service Card Image"
                folder="services"
                value={srv.image}
                onChange={(url) => {
                  const next = [...services.items];
                  next[idx] = { ...srv, image: url };
                  setServices({ items: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Service"
        message="Remove this service from the Services page draft?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          setServices({ items: services.items.filter((s) => s.id !== deleteId) });
          setDeleteId(null);
        }}
      />
    </div>
  );
}

export function ShopCmsEditor({
  draft,
  categories,
  onChange,
}: {
  draft: SiteCmsState;
  categories: CategoryMeta[];
  onChange: (next: SiteCmsState) => void;
}) {
  const shop = draft.shop;
  const setShop = (patch: Partial<SiteCmsState['shop']>) =>
    onChange({ ...draft, shop: { ...shop, ...patch } });

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5">
      <h2 className="font-display text-lg font-extrabold text-[#041B58]">
        Shop Page Display &amp; Promotional Settings
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          value={shop.headline}
          onChange={(e) => setShop({ headline: e.target.value })}
          placeholder="Shop Page Headline"
          className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
        />
        <textarea
          rows={2}
          value={shop.intro}
          onChange={(e) => setShop({ intro: e.target.value })}
          placeholder="Shop Page Description"
          className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
        />
        <div>
          <label className="block text-xs font-bold text-[#233256] mb-1.5">Default Sort Order</label>
          <select
            value={shop.defaultSort}
            onChange={(e) => setShop({ defaultSort: e.target.value as typeof shop.defaultSort })}
            className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#233256] mb-1.5">
            Products Shown Per Page
          </label>
          <input
            type="number"
            min={8}
            max={100}
            value={shop.productsPerPage}
            onChange={(e) => setShop({ productsPerPage: Number(e.target.value) || 24 })}
            className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm tabular-nums"
          />
        </div>
        <label className="md:col-span-2 flex items-center gap-2 text-sm font-semibold text-[#041B58] cursor-pointer">
          <input
            type="checkbox"
            checked={shop.showOutOfStock !== false}
            onChange={(e) => setShop({ showOutOfStock: e.target.checked })}
          />
          <span>Show Out-of-Stock Products in Shop Listings</span>
        </label>
      </div>

      <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-3">
        <label className="flex items-center gap-2 text-sm font-bold text-[#041B58] cursor-pointer">
          <input
            type="checkbox"
            checked={shop.promoBannerVisible}
            onChange={(e) => setShop({ promoBannerVisible: e.target.checked })}
          />
          <span>Show Shop Promotional Banner Above Products</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            value={shop.promoBannerTitle}
            onChange={(e) => setShop({ promoBannerTitle: e.target.value })}
            placeholder="Banner Headline"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
          />
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#233256]">Banner Color:</span>
            <input
              type="color"
              value={shop.promoBannerBgColor}
              onChange={(e) => setShop({ promoBannerBgColor: e.target.value })}
              className="w-10 h-10 rounded border border-[#D4DEEF]"
            />
          </div>
          <input
            type="text"
            value={shop.promoBannerText}
            onChange={(e) => setShop({ promoBannerText: e.target.value })}
            placeholder="Banner Supporting Text"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-bold text-[#233256] mb-2">Highlighted Categories on Shop Page</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = shop.featuredCategorySlugs.includes(cat.slug);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() =>
                  setShop({
                    featuredCategorySlugs: active
                      ? shop.featuredCategorySlugs.filter((s) => s !== cat.slug)
                      : [...shop.featuredCategorySlugs, cat.slug],
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#062575] text-white border-[#062575]'
                    : 'bg-[#F7F9FC] text-[#233256] border-[#D4DEEF]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E3E9F4]">
        <input
          type="text"
          value={shop.seoTitle}
          onChange={(e) => setShop({ seoTitle: e.target.value })}
          placeholder="Shop SEO Title"
          className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
        />
        <input
          type="text"
          value={shop.seoDescription}
          onChange={(e) => setShop({ seoDescription: e.target.value })}
          placeholder="Shop SEO Description"
          className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
        />
      </div>
    </div>
  );
}

export function ContactCmsEditor({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const contact = draft.contact;
  const setContact = (patch: Partial<SiteCmsState['contact']>) => {
    const nextContact = { ...contact, ...patch };
    const nextSettings = { ...draft.settings };
    if (patch.whatsappNumber !== undefined) nextSettings.whatsappNumber = patch.whatsappNumber;
    if (patch.whatsappDisplay !== undefined) nextSettings.whatsappDisplay = patch.whatsappDisplay;
    if (patch.whatsappWelcomeMessage !== undefined)
      nextSettings.whatsappWelcomeMessage = patch.whatsappWelcomeMessage;
    if (patch.email !== undefined) nextSettings.businessEmail = patch.email;
    onChange({ ...draft, contact: nextContact, settings: nextSettings });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Contact Page Details, WhatsApp &amp; Hours
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={contact.eyebrow}
            onChange={(e) => setContact({ eyebrow: e.target.value })}
            placeholder="Contact Page Eyebrow (e.g. Get In Touch)"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={contact.businessName}
            onChange={(e) => setContact({ businessName: e.target.value })}
            placeholder="Business Display Name"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={contact.headline}
            onChange={(e) => setContact({ headline: e.target.value })}
            placeholder="Contact Page Headline"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <textarea
            rows={2}
            value={contact.description}
            onChange={(e) => setContact({ description: e.target.value })}
            placeholder="Contact Description"
            className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={contact.formHeading}
            onChange={(e) => setContact({ formHeading: e.target.value })}
            placeholder="Contact Form Heading (e.g. Send Us a Message)"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={contact.formSubheading}
            onChange={(e) => setContact({ formSubheading: e.target.value })}
            placeholder="Contact Form Subheading"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1">Business Phone Display</label>
            <input
              type="text"
              value={contact.phone}
              onChange={(e) => setContact({ phone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1">
              WhatsApp Number (Digits with Country Code)
            </label>
            <input
              type="text"
              value={contact.whatsappNumber}
              onChange={(e) =>
                setContact({
                  whatsappNumber: e.target.value.replace(/\D/g, ''),
                  whatsappDisplay: e.target.value.startsWith('+') ? e.target.value : `+${e.target.value}`,
                })
              }
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1">Official Business Email</label>
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ email: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1">Operating Hours</label>
            <input
              type="text"
              value={contact.operatingHours}
              onChange={(e) => setContact({ operatingHours: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#233256] mb-1">Business Address</label>
            <input
              type="text"
              value={contact.address}
              onChange={(e) => setContact({ address: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#233256] mb-1">
              Default WhatsApp Pre-filled Welcome Message
            </label>
            <input
              type="text"
              value={contact.whatsappWelcomeMessage}
              onChange={(e) => setContact({ whatsappWelcomeMessage: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#233256] mb-1">
              Google Maps Embed / Location Link (Optional)
            </label>
            <input
              type="url"
              value={contact.mapEmbedUrl}
              onChange={(e) => setContact({ mapEmbedUrl: e.target.value })}
              placeholder="https://maps.google.com/..."
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">Social Media Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={contact.socialLinks.xHandle}
            onChange={(e) =>
              setContact({ socialLinks: { ...contact.socialLinks, xHandle: e.target.value } })
            }
            placeholder="X / Twitter Handle"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="url"
            value={contact.socialLinks.xUrl}
            onChange={(e) =>
              setContact({ socialLinks: { ...contact.socialLinks, xUrl: e.target.value } })
            }
            placeholder="X / Twitter URL"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="url"
            value={contact.socialLinks.facebookUrl}
            onChange={(e) =>
              setContact({ socialLinks: { ...contact.socialLinks, facebookUrl: e.target.value } })
            }
            placeholder="Facebook Page URL"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="url"
            value={contact.socialLinks.instagramUrl}
            onChange={(e) =>
              setContact({ socialLinks: { ...contact.socialLinks, instagramUrl: e.target.value } })
            }
            placeholder="Instagram URL"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="url"
            value={contact.socialLinks.tiktokUrl}
            onChange={(e) =>
              setContact({ socialLinks: { ...contact.socialLinks, tiktokUrl: e.target.value } })
            }
            placeholder="TikTok URL (Optional)"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>
      </div>
    </div>
  );
}
