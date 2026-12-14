import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import type { SiteCmsState } from '../../../shared/types';
import {
  ConfirmDialog,
  ImagePickerField,
  RichTextEditor,
} from '../components/AdminUiPrimitives';

export function HomeCmsEditor({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'slide' | 'banner' | 'block';
    id: string;
    label: string;
  } | null>(null);

  const home = draft.home;
  const setHome = (patch: Partial<SiteCmsState['home']>) =>
    onChange({ ...draft, home: { ...home, ...patch } });

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= home.sections.length) return;
    const next = [...home.sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setHome({ sections: next });
  };

  const moveSlide = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= home.heroSlides.length) return;
    const next = [...home.heroSlides];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setHome({ heroSlides: next });
  };

  return (
    <div className="space-y-6">
      {/* 1. Hero & Welcome Headlines */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Welcome Banner, Hero Text &amp; Animations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Top Animated Banner Headline
            </label>
            <input
              type="text"
              value={home.animatedBannerText}
              onChange={(e) => setHome({ animatedBannerText: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Hero Trust Tagline
            </label>
            <input
              type="text"
              value={home.welcomeBadge}
              onChange={(e) => setHome({ welcomeBadge: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Animated Top Strip Motivational Text
            </label>
            <input
              type="text"
              value={home.animatedMarqueeSubtext}
              onChange={(e) => setHome({ animatedMarqueeSubtext: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Hero Lead-In Text
            </label>
            <input
              type="text"
              value={home.heroKicker}
              onChange={(e) => setHome({ heroKicker: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Main Welcome Headline
            </label>
            <input
              type="text"
              value={home.heroHeadline}
              onChange={(e) => setHome({ heroHeadline: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Introductory Business Description
            </label>
            <textarea
              rows={3}
              value={home.heroDescription}
              onChange={(e) => setHome({ heroDescription: e.target.value })}
              className="w-full p-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Primary CTA Button Text
            </label>
            <input
              type="text"
              value={home.primaryCtaLabel}
              onChange={(e) => setHome({ primaryCtaLabel: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Primary CTA Destination
            </label>
            <input
              type="text"
              value={home.primaryCtaPath}
              onChange={(e) => setHome({ primaryCtaPath: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Secondary CTA Button Text
            </label>
            <input
              type="text"
              value={home.secondaryCtaLabel}
              onChange={(e) => setHome({ secondaryCtaLabel: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Secondary CTA Destination
            </label>
            <input
              type="text"
              value={home.secondaryCtaPath}
              onChange={(e) => setHome({ secondaryCtaPath: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#233256] mb-1.5">
              Hero Background Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={home.heroBgColor || '#041B58'}
                onChange={(e) => setHome({ heroBgColor: e.target.value })}
                className="w-12 h-10 rounded border border-[#D4DEEF]"
              />
              <input
                type="text"
                value={home.heroBgColor || '#041B58'}
                onChange={(e) => setHome({ heroBgColor: e.target.value })}
                className="flex-1 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E3E9F4] space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#062575]">
            Hero Trust Highlights (3 Items)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(home.trustItems || []).map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-2">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...(home.trustItems || [])];
                    next[idx] = { ...item, title: e.target.value };
                    setHome({ trustItems: next });
                  }}
                  placeholder={`Highlight ${idx + 1} Title`}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm font-bold"
                />
                <input
                  type="text"
                  value={item.subtitle}
                  onChange={(e) => {
                    const next = [...(home.trustItems || [])];
                    next[idx] = { ...item, subtitle: e.target.value };
                    setHome({ trustItems: next });
                  }}
                  placeholder={`Highlight ${idx + 1} Subtitle`}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Hero Promotional Sliders */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#041B58]">
              Hero Banner Sliders ({home.heroSlides.length})
            </h2>
            <p className="text-xs text-[#51607F]">
              Replace hero slider photography, headlines, and destination buttons.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setHome({
                heroSlides: [
                  ...home.heroSlides,
                  {
                    id: `slide-${Date.now().toString(36)}`,
                    kicker: 'Featured Promotion',
                    title: 'New Gadget Showcase',
                    subtitle: 'Authentic devices backed by reliable delivery.',
                    ctaLabel: 'Shop Now',
                    ctaPath: '/shop',
                    image: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#062575] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="space-y-4">
          {home.heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className="rounded-xl border border-[#E3E9F4] bg-[#F7F9FC] p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#041B58] uppercase">
                  Slide {idx + 1}: {slide.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSlide(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move slide up"
                    className="w-8 h-8 rounded-lg bg-white border border-[#D4DEEF] flex items-center justify-center disabled:opacity-40"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSlide(idx, 1)}
                    disabled={idx === home.heroSlides.length - 1}
                    aria-label="Move slide down"
                    className="w-8 h-8 rounded-lg bg-white border border-[#D4DEEF] flex items-center justify-center disabled:opacity-40"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {home.heroSlides.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ kind: 'slide', id: slide.id, label: slide.title })
                      }
                      aria-label="Delete slide"
                      className="w-8 h-8 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={slide.kicker}
                  onChange={(e) => {
                    const next = [...home.heroSlides];
                    next[idx] = { ...slide, kicker: e.target.value };
                    setHome({ heroSlides: next });
                  }}
                  placeholder="Kicker"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) => {
                    const next = [...home.heroSlides];
                    next[idx] = { ...slide, title: e.target.value };
                    setHome({ heroSlides: next });
                  }}
                  placeholder="Slide Title"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={slide.subtitle}
                  onChange={(e) => {
                    const next = [...home.heroSlides];
                    next[idx] = { ...slide, subtitle: e.target.value };
                    setHome({ heroSlides: next });
                  }}
                  placeholder="Subtitle"
                  className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={slide.ctaLabel}
                  onChange={(e) => {
                    const next = [...home.heroSlides];
                    next[idx] = { ...slide, ctaLabel: e.target.value };
                    setHome({ heroSlides: next });
                  }}
                  placeholder="CTA Button Text"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
                <input
                  type="text"
                  value={slide.ctaPath}
                  onChange={(e) => {
                    const next = [...home.heroSlides];
                    next[idx] = { ...slide, ctaPath: e.target.value };
                    setHome({ heroSlides: next });
                  }}
                  placeholder="CTA Route (e.g. /shop)"
                  className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                />
              </div>

              <ImagePickerField
                label="Slide Banner Image"
                folder="banners"
                value={slide.image}
                onChange={(url) => {
                  const next = [...home.heroSlides];
                  next[idx] = { ...slide, image: url };
                  setHome({ heroSlides: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Business Flyer Showcase */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Homepage Business Flyer &amp; Section Headings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={home.categoriesKicker}
            onChange={(e) => setHome({ categoriesKicker: e.target.value })}
            placeholder="Categories Section Kicker"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.categoriesHeadline}
            onChange={(e) => setHome({ categoriesHeadline: e.target.value })}
            placeholder="Categories Section Headline"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.featuredKicker}
            onChange={(e) => setHome({ featuredKicker: e.target.value })}
            placeholder="Featured Section Kicker"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.featuredHeadline}
            onChange={(e) => setHome({ featuredHeadline: e.target.value })}
            placeholder="Featured Section Headline"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.flashDealTitle}
            onChange={(e) => setHome({ flashDealTitle: e.target.value })}
            placeholder="Flash Deals Banner Title"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.flashDealSubtitle}
            onChange={(e) => setHome({ flashDealSubtitle: e.target.value })}
            placeholder="Flash Deals Banner Subtitle"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.flyerKicker}
            onChange={(e) => setHome({ flyerKicker: e.target.value })}
            placeholder="Flyer Kicker"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.flyerCtaLabel}
            onChange={(e) => setHome({ flyerCtaLabel: e.target.value })}
            placeholder="Flyer CTA Label"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={home.flyerTitle}
            onChange={(e) => setHome({ flyerTitle: e.target.value })}
            placeholder="Flyer Headline"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <textarea
            rows={3}
            value={home.flyerDescription}
            onChange={(e) => setHome({ flyerDescription: e.target.value })}
            placeholder="Flyer Description"
            className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>
        <ImagePickerField
          label="Homepage Promotional Flyer Image"
          folder="flyers"
          value={home.flyerImage}
          onChange={(url) => setHome({ flyerImage: url })}
        />
      </div>

      {/* 3b. Homepage Promotional Banners */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#041B58]">
              Homepage Promotional Banners ({(home.promoBanners || []).length})
            </h2>
            <p className="text-xs text-[#51607F]">
              Add high-impact promotional callout banners with custom colors and photos.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setHome({
                promoBanners: [
                  ...(home.promoBanners || []),
                  {
                    id: `ban-${Date.now().toString(36)}`,
                    kicker: 'Special Offer',
                    title: 'Nationwide Priority Delivery on Gadgets',
                    subtitle: 'Free shipping on orders from ₦300,000 plus verified hardware warranty.',
                    ctaLabel: 'Shop Offers',
                    ctaPath: '/shop',
                    image: '/src/assets/images/hero_smartphones_flagship_1796636593583.jpg',
                    bgColor: '#041B58',
                    textColor: '#FFFFFF',
                    visible: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#062575] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Promo Banner</span>
          </button>
        </div>

        {(home.promoBanners || []).length === 0 ? (
          <p className="text-xs text-[#51607F] py-2">
            No custom promotional banners added yet. Click &ldquo;Add Promo Banner&rdquo; to display one on the homepage.
          </p>
        ) : (
          <div className="space-y-4">
            {(home.promoBanners || []).map((ban, idx) => (
              <div key={ban.id} className="rounded-xl border border-[#E3E9F4] bg-[#F7F9FC] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#041B58]">{ban.title}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(home.promoBanners || [])];
                        next[idx] = { ...ban, visible: !ban.visible };
                        setHome({ promoBanners: next });
                      }}
                      className="h-8 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs font-bold flex items-center gap-1"
                    >
                      {ban.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{ban.visible ? 'Visible' : 'Hidden'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ kind: 'banner', id: ban.id, label: ban.title })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={ban.kicker}
                    onChange={(e) => {
                      const next = [...(home.promoBanners || [])];
                      next[idx] = { ...ban, kicker: e.target.value };
                      setHome({ promoBanners: next });
                    }}
                    placeholder="Kicker"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={ban.title}
                    onChange={(e) => {
                      const next = [...(home.promoBanners || [])];
                      next[idx] = { ...ban, title: e.target.value };
                      setHome({ promoBanners: next });
                    }}
                    placeholder="Banner Headline"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={ban.subtitle}
                    onChange={(e) => {
                      const next = [...(home.promoBanners || [])];
                      next[idx] = { ...ban, subtitle: e.target.value };
                      setHome({ promoBanners: next });
                    }}
                    placeholder="Banner Description"
                    className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={ban.ctaLabel}
                    onChange={(e) => {
                      const next = [...(home.promoBanners || [])];
                      next[idx] = { ...ban, ctaLabel: e.target.value };
                      setHome({ promoBanners: next });
                    }}
                    placeholder="Button Text"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={ban.ctaPath}
                    onChange={(e) => {
                      const next = [...(home.promoBanners || [])];
                      next[idx] = { ...ban, ctaPath: e.target.value };
                      setHome({ promoBanners: next });
                    }}
                    placeholder="Button Link (/shop)"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-[#233256]">Background:</span>
                    <input
                      type="color"
                      value={ban.bgColor}
                      onChange={(e) => {
                        const next = [...(home.promoBanners || [])];
                        next[idx] = { ...ban, bgColor: e.target.value };
                        setHome({ promoBanners: next });
                      }}
                      className="w-10 h-9 rounded border border-[#D4DEEF]"
                    />
                    <span className="text-xs font-bold text-[#233256]">Text:</span>
                    <input
                      type="color"
                      value={ban.textColor}
                      onChange={(e) => {
                        const next = [...(home.promoBanners || [])];
                        next[idx] = { ...ban, textColor: e.target.value };
                        setHome({ promoBanners: next });
                      }}
                      className="w-10 h-9 rounded border border-[#D4DEEF]"
                    />
                  </div>
                </div>
                <ImagePickerField
                  label="Banner Image"
                  folder="banners"
                  value={ban.image}
                  onChange={(url) => {
                    const next = [...(home.promoBanners || [])];
                    next[idx] = { ...ban, image: url };
                    setHome({ promoBanners: next });
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Visual Rich-Text Custom Blocks & Promo Banners */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#041B58]">
              Visual Content Sections &amp; Custom Banners
            </h2>
            <p className="text-xs text-[#51607F]">
              Add custom rich-text blocks with background colors, buttons, and photography anywhere on the homepage.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setHome({
                customBlocks: [
                  ...home.customBlocks,
                  {
                    id: `blk-${Date.now().toString(36)}`,
                    title: 'New Storefront Highlight',
                    heading: 'Bulk Corporate Gadget Supply',
                    bodyHtml:
                      '<p>Equip your team with verified laptops, phones, and charging accessories at wholesale pricing.</p>',
                    buttonLabel: 'Request Quote',
                    buttonPath: '/contact',
                    imageUrl: '',
                    bgColor: '#EEF3FF',
                    textColor: '#041B58',
                    visible: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#F6C300] text-[#041B58] text-xs font-extrabold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Visual Section</span>
          </button>
        </div>

        {home.customBlocks.length === 0 ? (
          <p className="text-xs text-[#51607F] py-3">
            No extra visual blocks added yet. Click &ldquo;Add Visual Section&rdquo; to create one.
          </p>
        ) : (
          <div className="space-y-4">
            {home.customBlocks.map((blk, idx) => (
              <div key={blk.id} className="rounded-xl border border-[#E3E9F4] bg-[#F7F9FC] p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#041B58]">{blk.heading}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...home.customBlocks];
                        next[idx] = { ...blk, visible: !blk.visible };
                        setHome({ customBlocks: next });
                      }}
                      className="h-8 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs font-bold flex items-center gap-1"
                    >
                      {blk.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{blk.visible ? 'Visible' : 'Hidden'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ kind: 'block', id: blk.id, label: blk.heading })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={blk.title}
                    onChange={(e) => {
                      const next = [...home.customBlocks];
                      next[idx] = { ...blk, title: e.target.value };
                      setHome({ customBlocks: next });
                    }}
                    placeholder="Kicker"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={blk.heading}
                    onChange={(e) => {
                      const next = [...home.customBlocks];
                      next[idx] = { ...blk, heading: e.target.value };
                      setHome({ customBlocks: next });
                    }}
                    placeholder="Section Heading"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={blk.buttonLabel}
                    onChange={(e) => {
                      const next = [...home.customBlocks];
                      next[idx] = { ...blk, buttonLabel: e.target.value };
                      setHome({ customBlocks: next });
                    }}
                    placeholder="Button Text"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={blk.buttonPath}
                    onChange={(e) => {
                      const next = [...home.customBlocks];
                      next[idx] = { ...blk, buttonPath: e.target.value };
                      setHome({ customBlocks: next });
                    }}
                    placeholder="Button Link"
                    className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#233256]">Background:</span>
                    <input
                      type="color"
                      value={blk.bgColor}
                      onChange={(e) => {
                        const next = [...home.customBlocks];
                        next[idx] = { ...blk, bgColor: e.target.value };
                        setHome({ customBlocks: next });
                      }}
                      className="w-10 h-9 rounded border border-[#D4DEEF]"
                    />
                    <span className="text-xs font-bold text-[#233256] ml-2">Text:</span>
                    <input
                      type="color"
                      value={blk.textColor}
                      onChange={(e) => {
                        const next = [...home.customBlocks];
                        next[idx] = { ...blk, textColor: e.target.value };
                        setHome({ customBlocks: next });
                      }}
                      className="w-10 h-9 rounded border border-[#D4DEEF]"
                    />
                  </div>
                </div>

                <RichTextEditor
                  label="Formatted Section Body"
                  value={blk.bodyHtml}
                  onChange={(html) => {
                    const next = [...home.customBlocks];
                    next[idx] = { ...blk, bodyHtml: html };
                    setHome({ customBlocks: next });
                  }}
                />

                <ImagePickerField
                  label="Optional Side Image"
                  folder="banners"
                  value={blk.imageUrl}
                  onChange={(url) => {
                    const next = [...home.customBlocks];
                    next[idx] = { ...blk, imageUrl: url };
                    setHome({ customBlocks: next });
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Section Arrangement & Visibility */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Homepage Section Order &amp; Visibility
        </h2>
        <div className="divide-y divide-[#EEF2FA] border border-[#E3E9F4] rounded-xl overflow-hidden">
          {home.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3"
            >
              <span className="text-sm font-bold text-[#041B58]">
                {idx + 1}. {sec.label}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = [...home.sections];
                    next[idx] = { ...sec, visible: !sec.visible };
                    setHome({ sections: next });
                  }}
                  className={`h-8 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                    sec.visible
                      ? 'bg-[#EEF3FF] text-[#062575]'
                      : 'bg-[#F7F9FC] text-[#6B7A99]'
                  }`}
                >
                  {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.visible ? 'Visible' : 'Hidden'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move section up"
                  className="w-8 h-8 rounded-lg border border-[#D4DEEF] flex items-center justify-center disabled:opacity-35"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === home.sections.length - 1}
                  aria-label="Move section down"
                  className="w-8 h-8 rounded-lg border border-[#D4DEEF] flex items-center justify-center disabled:opacity-35"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Remove Item"
        message={`Remove "${confirmDelete?.label}" from homepage draft?`}
        confirmLabel="Remove"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (!confirmDelete) return;
          if (confirmDelete.kind === 'slide') {
            setHome({
              heroSlides: home.heroSlides.filter((s) => s.id !== confirmDelete.id),
            });
          } else if (confirmDelete.kind === 'banner') {
            setHome({
              promoBanners: (home.promoBanners || []).filter((b) => b.id !== confirmDelete.id),
            });
          } else if (confirmDelete.kind === 'block') {
            setHome({
              customBlocks: home.customBlocks.filter((b) => b.id !== confirmDelete.id),
            });
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
}

export function AboutCmsEditor({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const about = draft.about;
  const setAbout = (patch: Partial<SiteCmsState['about']>) =>
    onChange({ ...draft, about: { ...about, ...patch } });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          About Us Header &amp; Introduction
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={about.eyebrow}
            onChange={(e) => setAbout({ eyebrow: e.target.value })}
            placeholder="Eyebrow"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#233256]">Hero Background:</span>
            <input
              type="color"
              value={about.heroBgColor || '#062575'}
              onChange={(e) => setAbout({ heroBgColor: e.target.value })}
              className="w-10 h-10 rounded border border-[#D4DEEF]"
            />
          </div>
          <input
            type="text"
            value={about.headline}
            onChange={(e) => setAbout({ headline: e.target.value })}
            placeholder="About Us Headline"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <textarea
            rows={3}
            value={about.intro}
            onChange={(e) => setAbout({ intro: e.target.value })}
            placeholder="Company Introduction"
            className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>

        <ImagePickerField
          label="About Us Showcase Image"
          folder="banners"
          value={about.heroImage}
          onChange={(url) => setAbout({ heroImage: url })}
        />
      </div>

      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Who We Are, History, Mission, Vision &amp; Values
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { hk: 'whoWeAreHeading', tk: 'whoWeAreText', label: 'Who We Are' },
            { hk: 'historyHeading', tk: 'historyText', label: 'Business History' },
            { hk: 'whatWeOfferHeading', tk: 'whatWeOfferText', label: 'What We Offer' },
            { hk: 'missionHeading', tk: 'missionText', label: 'Our Mission' },
            { hk: 'visionHeading', tk: 'visionText', label: 'Our Vision' },
            { hk: 'valuesHeading', tk: 'valuesText', label: 'Our Core Values' },
          ].map((blk) => (
            <div key={blk.hk} className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-2">
              <label className="block text-xs font-bold text-[#062575]">{blk.label}</label>
              <input
                type="text"
                value={about[blk.hk as keyof typeof about] as string}
                onChange={(e) => setAbout({ [blk.hk]: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm font-bold"
              />
              <textarea
                rows={3}
                value={about[blk.tk as keyof typeof about] as string}
                onChange={(e) => setAbout({ [blk.tk]: e.target.value })}
                className="w-full p-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Why Choose ABTAK, Supporting Content &amp; CTAs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={about.whyChooseKicker}
            onChange={(e) => setAbout({ whyChooseKicker: e.target.value })}
            placeholder="Why Choose Kicker"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={about.whyChooseHeading}
            onChange={(e) => setAbout({ whyChooseHeading: e.target.value })}
            placeholder="Why Choose Section Heading"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {about.whyChooseItems.map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) => {
                  const next = [...about.whyChooseItems];
                  next[idx] = { ...item, title: e.target.value };
                  setAbout({ whyChooseItems: next });
                }}
                className="w-full h-9 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm font-bold"
              />
              <textarea
                rows={2}
                value={item.text}
                onChange={(e) => {
                  const next = [...about.whyChooseItems];
                  next[idx] = { ...item, text: e.target.value };
                  setAbout({ whyChooseItems: next });
                }}
                className="w-full p-2 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
              />
            </div>
          ))}
        </div>

        <RichTextEditor
          label="Additional Supporting Rich Text (Optional)"
          value={about.extraHtml}
          onChange={(html) => setAbout({ extraHtml: html })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          <input
            type="text"
            value={about.ctaPrimaryLabel}
            onChange={(e) => setAbout({ ctaPrimaryLabel: e.target.value })}
            placeholder="Primary CTA Label"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={about.ctaPrimaryPath}
            onChange={(e) => setAbout({ ctaPrimaryPath: e.target.value })}
            placeholder="Primary CTA Link"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={about.ctaSecondaryLabel}
            onChange={(e) => setAbout({ ctaSecondaryLabel: e.target.value })}
            placeholder="Secondary CTA Label"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={about.ctaSecondaryPath}
            onChange={(e) => setAbout({ ctaSecondaryPath: e.target.value })}
            placeholder="Secondary CTA Link"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>
      </div>
    </div>
  );
}
