import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Trash2,
} from 'lucide-react';
import type { CmsPage, SiteCmsState } from '../../../shared/types';
import { useAdminAuth } from '../AdminAuthContext';
import {
  ConfirmDialog,
  ImagePickerField,
  readApiJsonSafe,
  RichTextEditor,
} from '../components/AdminUiPrimitives';

export function SupportAndCustomPagesCmsEditor({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(draft.pages[0]?.slug || 'faq');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);

  const activePage = draft.pages.find((p) => p.slug === selectedSlug) || draft.pages[0];

  const updateActivePage = (patch: Partial<CmsPage>) => {
    if (!activePage) return;
    onChange({
      ...draft,
      pages: draft.pages.map((p) =>
        p.slug === activePage.slug ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    });
  };

  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = (newSlug || newTitle)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!newTitle.trim() || !slug) return;
    if (draft.pages.some((p) => p.slug === slug)) return;

    const created: CmsPage = {
      slug,
      title: newTitle.trim(),
      eyebrow: 'ABTAK Information',
      subtitle: 'Custom storefront information page.',
      bodyHtml: '<p>Write or format your page content here.</p>',
      items: [],
      bgColor: '#F7F9FC',
      published: true,
      isSystem: false,
      seoTitle: `${newTitle.trim()} | ABTAK MULTI GLOBAL SERVICES`,
      seoDescription: newTitle.trim(),
      updatedAt: new Date().toISOString(),
    };
    onChange({ ...draft, pages: [...draft.pages, created] });
    setSelectedSlug(slug);
    setCreating(false);
    setNewTitle('');
    setNewSlug('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-white rounded-xl border border-[#E3E9F4] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-extrabold text-[#041B58]">
            Website Pages ({draft.pages.length})
          </h2>
          <button
            type="button"
            onClick={() => setCreating((c) => !c)}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[#F6C300] text-[#041B58] text-xs font-extrabold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Page</span>
          </button>
        </div>

        {creating && (
          <form
            onSubmit={handleCreatePage}
            className="p-3 rounded-xl bg-[#F7F9FC] border border-[#D4DEEF] space-y-2.5"
          >
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Page Title (e.g. Warranty)"
              className="w-full h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
            />
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="URL slug (e.g. warranty)"
              className="w-full h-9 px-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="h-8 px-3 rounded-lg text-xs font-semibold text-[#51607F]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-3 rounded-lg bg-[#062575] text-white text-xs font-bold"
              >
                Create Page
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          {draft.pages.map((p) => {
            const active = activePage?.slug === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSelectedSlug(p.slug)}
                className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-[#062575] text-white'
                    : 'bg-[#F7F9FC] text-[#0B1736] hover:bg-[#EEF3FF]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold truncate">{p.title}</p>
                  <p
                    className={`text-[11px] font-mono truncate ${
                      active ? 'text-[#F6C300]' : 'text-[#51607F]'
                    }`}
                  >
                    {p.isSystem ? `/${p.slug}` : `/page/${p.slug}`}
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase shrink-0">
                  {p.published ? 'Live' : 'Draft'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activePage && (
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E9F4]">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#041B58]">
                Editing: {activePage.title}
              </h3>
              <p className="text-xs text-[#51607F] font-mono">
                Public route: {activePage.isSystem ? `/${activePage.slug}` : `/page/${activePage.slug}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateActivePage({ published: !activePage.published })}
                className={`h-9 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  activePage.published
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {activePage.published ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                <span>{activePage.published ? 'Published' : 'Unpublished'}</span>
              </button>
              {!activePage.isSystem && (
                <button
                  type="button"
                  onClick={() => setDeleteSlug(activePage.slug)}
                  className="h-9 px-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Page</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={activePage.eyebrow}
              onChange={(e) => updateActivePage({ eyebrow: e.target.value })}
              placeholder="Page Eyebrow"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={activePage.title}
              onChange={(e) => updateActivePage({ title: e.target.value })}
              placeholder="Page Title"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={activePage.subtitle}
              onChange={(e) => updateActivePage({ subtitle: e.target.value })}
              placeholder="Page Subtitle"
              className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <div className="md:col-span-2 flex items-center gap-3">
              <span className="text-xs font-bold text-[#233256]">Page Background Color:</span>
              <input
                type="color"
                value={activePage.bgColor || '#F7F9FC'}
                onChange={(e) => updateActivePage({ bgColor: e.target.value })}
                className="w-10 h-9 rounded border border-[#D4DEEF]"
              />
              <span className="text-xs font-mono text-[#51607F]">
                {activePage.bgColor || '#F7F9FC'}
              </span>
            </div>
          </div>

          <RichTextEditor
            label="Rich Page Body Content"
            value={activePage.bodyHtml}
            onChange={(html) => updateActivePage({ bodyHtml: html })}
            minHeight={150}
          />

          <div className="space-y-3 pt-2 border-t border-[#E3E9F4]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#041B58] uppercase">
                Structured Sections / Q&amp;A Cards ({activePage.items.length})
              </p>
              <button
                type="button"
                onClick={() =>
                  updateActivePage({
                    items: [
                      ...activePage.items,
                      { heading: 'New Section Heading', body: 'Detailed policy or answer...' },
                    ],
                  })
                }
                className="h-8 px-3 rounded-lg bg-[#EEF3FF] text-[#062575] text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section Card</span>
              </button>
            </div>
            {activePage.items.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.heading}
                    onChange={(e) => {
                      const next = [...activePage.items];
                      next[idx] = { ...item, heading: e.target.value };
                      updateActivePage({ items: next });
                    }}
                    className="flex-1 h-9 px-3 rounded-lg border border-[#D4DEEF] bg-white text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateActivePage({
                        items: activePage.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="w-9 h-9 rounded-lg bg-white border border-red-200 text-red-600 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={item.body}
                  onChange={(e) => {
                    const next = [...activePage.items];
                    next[idx] = { ...item, body: e.target.value };
                    updateActivePage({ items: next });
                  }}
                  className="w-full p-2.5 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#E3E9F4]">
            <input
              type="text"
              value={activePage.seoTitle}
              onChange={(e) => updateActivePage({ seoTitle: e.target.value })}
              placeholder="Page SEO Title"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              type="text"
              value={activePage.seoDescription}
              onChange={(e) => updateActivePage({ seoDescription: e.target.value })}
              placeholder="Page SEO Description"
              className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteSlug)}
        title="Delete Custom Page"
        message={`Permanently remove "${deleteSlug}" from website pages?`}
        onCancel={() => setDeleteSlug(null)}
        onConfirm={() => {
          const remaining = draft.pages.filter((p) => p.slug !== deleteSlug);
          onChange({ ...draft, pages: remaining });
          setSelectedSlug(remaining[0]?.slug || 'faq');
          setDeleteSlug(null);
        }}
      />
    </div>
  );
}

export function HeaderFooterCmsEditor({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const header = draft.header;
  const footer = draft.footer;

  const setHeader = (patch: Partial<SiteCmsState['header']>) =>
    onChange({ ...draft, header: { ...header, ...patch } });
  const setFooter = (patch: Partial<SiteCmsState['footer']>) =>
    onChange({ ...draft, footer: { ...footer, ...patch } });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Website Header Management
        </h2>
        <ImagePickerField
          label="Header Business Logo"
          folder="branding"
          value={header.logoUrl}
          onChange={(url) => setHeader({ logoUrl: url })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={header.brandName}
            onChange={(e) => setHeader({ brandName: e.target.value })}
            placeholder="Brand Title"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={header.brandSubtext}
            onChange={(e) => setHeader({ brandSubtext: e.target.value })}
            placeholder="Brand Subtitle"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={header.announcementText}
            onChange={(e) => setHeader({ announcementText: e.target.value })}
            placeholder="Top Announcement Bar Headline"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <div className="flex flex-wrap items-center gap-4 md:col-span-2">
            <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#041B58]">
              <input
                type="checkbox"
                checked={header.showAnnouncementBar}
                onChange={(e) => setHeader({ showAnnouncementBar: e.target.checked })}
              />
              <span>Show Top Announcement Strip</span>
            </label>
            <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#041B58]">
              <input
                type="checkbox"
                checked={header.showAdminIcon}
                onChange={(e) => setHeader({ showAdminIcon: e.target.checked })}
              />
              <span>Show Discreet Admin Portal Icon in Header</span>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#233256]">Header Background:</span>
            <input
              type="color"
              value={header.headerBgColor}
              onChange={(e) => setHeader({ headerBgColor: e.target.value })}
              className="w-10 h-9 rounded border border-[#D4DEEF]"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#233256]">Header Text:</span>
            <input
              type="color"
              value={header.headerTextColor}
              onChange={(e) => setHeader({ headerTextColor: e.target.value })}
              className="w-10 h-9 rounded border border-[#D4DEEF]"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[#E3E9F4]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#041B58] uppercase">Navigation Links</span>
            <button
              type="button"
              onClick={() =>
                setHeader({
                  navLinks: [
                    ...header.navLinks,
                    { id: `nav-${Date.now()}`, label: 'New Link', path: '/shop', visible: true },
                  ],
                })
              }
              className="h-8 px-3 rounded-lg bg-[#EEF3FF] text-[#062575] text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Nav Link</span>
            </button>
          </div>
          {header.navLinks.map((link, idx) => (
            <div key={link.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...header.navLinks];
                  next[idx] = { ...link, label: e.target.value };
                  setHeader({ navLinks: next });
                }}
                className="col-span-4 h-9 px-2.5 rounded-lg border border-[#D4DEEF] text-xs sm:text-sm"
              />
              <input
                type="text"
                value={link.path}
                onChange={(e) => {
                  const next = [...header.navLinks];
                  next[idx] = { ...link, path: e.target.value };
                  setHeader({ navLinks: next });
                }}
                className="col-span-5 h-9 px-2.5 rounded-lg border border-[#D4DEEF] text-xs sm:text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  const next = [...header.navLinks];
                  next[idx] = { ...link, visible: !link.visible };
                  setHeader({ navLinks: next });
                }}
                className="col-span-2 h-9 rounded-lg border border-[#D4DEEF] text-xs font-bold"
              >
                {link.visible ? 'Shown' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setHeader({ navLinks: header.navLinks.filter((l) => l.id !== link.id) })
                }
                className="col-span-1 h-9 rounded-lg border border-red-200 text-red-600 flex items-center justify-center"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Management */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          Website Footer Management
        </h2>
        <ImagePickerField
          label="Footer Brand Logo"
          folder="branding"
          value={footer.logoUrl}
          onChange={(url) => setFooter({ logoUrl: url })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={3}
            value={footer.description}
            onChange={(e) => setFooter({ description: e.target.value })}
            placeholder="Footer Business Description"
            className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={footer.copyrightText}
            onChange={(e) => setFooter({ copyrightText: e.target.value })}
            placeholder="Copyright Line"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={footer.taglineText}
            onChange={(e) => setFooter({ taglineText: e.target.value })}
            placeholder="Footer Tagline"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <div className="flex flex-wrap items-center gap-4 md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#233256]">Background:</span>
              <input
                type="color"
                value={footer.bgColor}
                onChange={(e) => setFooter({ bgColor: e.target.value })}
                className="w-10 h-9 rounded border border-[#D4DEEF]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#233256]">Text:</span>
              <input
                type="color"
                value={footer.textColor}
                onChange={(e) => setFooter({ textColor: e.target.value })}
                className="w-10 h-9 rounded border border-[#D4DEEF]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#233256]">Accent:</span>
              <input
                type="color"
                value={footer.accentColor}
                onChange={(e) => setFooter({ accentColor: e.target.value })}
                className="w-10 h-9 rounded border border-[#D4DEEF]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#041B58] ml-auto">
              <input
                type="checkbox"
                checked={footer.showCategories !== false}
                onChange={(e) => setFooter({ showCategories: e.target.checked })}
              />
              <span>Show Product Categories Column</span>
            </label>
          </div>
        </div>

        {/* Footer Quick Links & Support Links */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-[#E3E9F4]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#041B58] uppercase">Footer Quick Links</span>
              <button
                type="button"
                onClick={() =>
                  setFooter({
                    quickLinks: [
                      ...(footer.quickLinks || []),
                      { id: `fq-${Date.now()}`, label: 'New Link', path: '/shop', visible: true },
                    ],
                  })
                }
                className="h-8 px-2.5 rounded-lg bg-[#EEF3FF] text-[#062575] text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </div>
            {(footer.quickLinks || []).map((link, idx) => (
              <div key={link.id} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...(footer.quickLinks || [])];
                    next[idx] = { ...link, label: e.target.value };
                    setFooter({ quickLinks: next });
                  }}
                  className="col-span-4 h-9 px-2 rounded-lg border border-[#D4DEEF] text-xs"
                />
                <input
                  type="text"
                  value={link.path}
                  onChange={(e) => {
                    const next = [...(footer.quickLinks || [])];
                    next[idx] = { ...link, path: e.target.value };
                    setFooter({ quickLinks: next });
                  }}
                  className="col-span-5 h-9 px-2 rounded-lg border border-[#D4DEEF] text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(footer.quickLinks || [])];
                    next[idx] = { ...link, visible: !link.visible };
                    setFooter({ quickLinks: next });
                  }}
                  className="col-span-2 h-9 rounded-lg border border-[#D4DEEF] text-[11px] font-bold"
                >
                  {link.visible ? 'Shown' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFooter({
                      quickLinks: (footer.quickLinks || []).filter((l) => l.id !== link.id),
                    })
                  }
                  className="col-span-1 h-9 rounded-lg border border-red-200 text-red-600 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#041B58] uppercase">Footer Support Links</span>
              <button
                type="button"
                onClick={() =>
                  setFooter({
                    supportLinks: [
                      ...(footer.supportLinks || []),
                      { id: `fs-${Date.now()}`, label: 'Support Page', path: '/faq', visible: true },
                    ],
                  })
                }
                className="h-8 px-2.5 rounded-lg bg-[#EEF3FF] text-[#062575] text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </div>
            {(footer.supportLinks || []).map((link, idx) => (
              <div key={link.id} className="grid grid-cols-12 gap-1.5 items-center">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...(footer.supportLinks || [])];
                    next[idx] = { ...link, label: e.target.value };
                    setFooter({ supportLinks: next });
                  }}
                  className="col-span-4 h-9 px-2 rounded-lg border border-[#D4DEEF] text-xs"
                />
                <input
                  type="text"
                  value={link.path}
                  onChange={(e) => {
                    const next = [...(footer.supportLinks || [])];
                    next[idx] = { ...link, path: e.target.value };
                    setFooter({ supportLinks: next });
                  }}
                  className="col-span-5 h-9 px-2 rounded-lg border border-[#D4DEEF] text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = [...(footer.supportLinks || [])];
                    next[idx] = { ...link, visible: !link.visible };
                    setFooter({ supportLinks: next });
                  }}
                  className="col-span-2 h-9 rounded-lg border border-[#D4DEEF] text-[11px] font-bold"
                >
                  {link.visible ? 'Shown' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFooter({
                      supportLinks: (footer.supportLinks || []).filter((l) => l.id !== link.id),
                    })
                  }
                  className="col-span-1 h-9 rounded-lg border border-red-200 text-red-600 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsAndSecuritySection({
  draft,
  onChange,
}: {
  draft: SiteCmsState;
  onChange: (next: SiteCmsState) => void;
}) {
  const { adminFetch, envOverrideActive, passwordUpdatedAt, setTokenDirectly } = useAdminAuth();
  const settings = draft.settings;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const setSettings = (patch: Partial<SiteCmsState['settings']>) => {
    const nextSettings = { ...settings, ...patch };
    const nextContact = { ...draft.contact };
    if (patch.whatsappNumber !== undefined) nextContact.whatsappNumber = patch.whatsappNumber;
    if (patch.whatsappDisplay !== undefined) nextContact.whatsappDisplay = patch.whatsappDisplay;
    if (patch.whatsappWelcomeMessage !== undefined)
      nextContact.whatsappWelcomeMessage = patch.whatsappWelcomeMessage;
    if (patch.businessEmail !== undefined) nextContact.email = patch.businessEmail;
    onChange({ ...draft, settings: nextSettings, contact: nextContact });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 6) {
      setPwMsg({ type: 'err', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'err', text: 'New password and confirmation do not match.' });
      return;
    }
    setSavingPw(true);
    try {
      const res = await adminFetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (!ok) {
        setPwMsg({
          type: 'err',
          text: (typeof data.error === 'string' && data.error) || 'Could not change password.',
        });
      } else {
        if (typeof data.token === 'string' && data.token) {
          setTokenDirectly(
            data.token,
            typeof data.passwordUpdatedAt === 'string' ? data.passwordUpdatedAt : undefined
          );
        }
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPwMsg({ type: 'ok', text: 'Administrator password updated securely.' });
      }
    } catch {
      setPwMsg({ type: 'err', text: 'Unable to update password right now.' });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-extrabold text-[#041B58]">
          General Storefront, SEO &amp; Maintenance Settings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={settings.businessName}
            onChange={(e) => setSettings({ businessName: e.target.value })}
            placeholder="Business Name"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={settings.currencySymbol}
            onChange={(e) => setSettings({ currencySymbol: e.target.value })}
            placeholder="Currency Symbol (₦)"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={settings.seoTitle}
            onChange={(e) => setSettings({ seoTitle: e.target.value, websiteTitle: e.target.value })}
            placeholder="Global SEO Title"
            className="md:col-span-2 h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <textarea
            rows={2}
            value={settings.seoDescription}
            onChange={(e) =>
              setSettings({ seoDescription: e.target.value, websiteDescription: e.target.value })
            }
            placeholder="Global SEO Meta Description"
            className="md:col-span-2 p-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="email"
            value={settings.businessEmail}
            onChange={(e) => setSettings({ businessEmail: e.target.value })}
            placeholder="Official Admin / Order Email"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <input
            type="text"
            value={settings.whatsappDisplay}
            onChange={(e) =>
              setSettings({
                whatsappDisplay: e.target.value,
                whatsappNumber: e.target.value.replace(/\D/g, ''),
              })
            }
            placeholder="WhatsApp Number (+234...)"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-[#041B58]">
            <input
              type="checkbox"
              checked={settings.floatingWhatsAppEnabled}
              onChange={(e) => setSettings({ floatingWhatsAppEnabled: e.target.checked })}
            />
            <span>Enable Floating WhatsApp Chat Button</span>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ maintenanceMode: e.target.checked })}
            />
            <span>Enable Public Maintenance Mode Notice</span>
          </label>
          {settings.maintenanceMode && (
            <textarea
              rows={2}
              value={settings.maintenanceMessage}
              onChange={(e) => setSettings({ maintenanceMessage: e.target.value })}
              placeholder="Maintenance notice displayed to storefront visitors"
              className="md:col-span-2 p-3 rounded-lg border border-red-200 bg-red-50/40 text-sm"
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImagePickerField
            label="Social Sharing Image (OG Image)"
            folder="branding"
            value={settings.socialShareImage}
            onChange={(url) => setSettings({ socialShareImage: url })}
          />
          <ImagePickerField
            label="Website Favicon / App Icon"
            folder="branding"
            value={settings.faviconUrl}
            onChange={(url) => setSettings({ faviconUrl: url })}
          />
        </div>
      </div>

      {/* Secure Password Update Card */}
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#062575]" />
            <h2 className="font-display text-lg font-extrabold text-[#041B58]">
              Administrator Security &amp; Password
            </h2>
          </div>
          {passwordUpdatedAt && (
            <span className="text-xs text-[#51607F] tabular-nums">
              Last updated: {new Date(passwordUpdatedAt).toLocaleDateString()}
            </span>
          )}
        </div>

        {envOverrideActive ? (
          <div className="p-4 rounded-xl bg-[#EEF3FF] border border-[#062575]/20 text-xs sm:text-sm text-[#041B58]">
            Administrator passcode is managed via the server environment variable{' '}
            <code className="font-mono font-bold">ADMIN_PASSWORD</code>.
          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
            {pwMsg && (
              <div
                className={`p-3 rounded-lg text-xs sm:text-sm flex items-center gap-2 ${
                  pwMsg.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border border-red-200 text-red-800'
                }`}
              >
                {pwMsg.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{pwMsg.text}</span>
              </div>
            )}
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Administrator Password"
              className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingPw}
              className="h-10 px-5 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white text-xs sm:text-sm font-bold"
            >
              {savingPw ? 'Updating...' : 'Update Administrator Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
