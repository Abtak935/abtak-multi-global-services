import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LayoutTemplate,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Package,
  PhoneCall,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import type {
  CategoryMeta,
  ContactRecord,
  DashboardStats,
  OrderRecord,
  SiteCmsState,
} from '../../shared/types';
import { AbtakLogo } from '../components/Icons';
import { useStore } from '../context/StoreContext';
import { formatNaira } from '../utils/format';
import { useAdminAuth } from './AdminAuthContext';
import { ConfirmDialog, LivePreviewModal, readApiJsonSafe } from './components/AdminUiPrimitives';
import {
  CategoriesManagementSection,
  ProductsManagementSection,
} from './sections/CategoriesAndProductsSection';
import { DashboardOverviewSection } from './sections/DashboardOverviewSection';
import { AboutCmsEditor, HomeCmsEditor } from './sections/HomeAndAboutCmsSection';
import {
  CustomersAndMessagesSection,
  OrdersManagementSection,
} from './sections/OrdersAndCustomersSection';
import {
  HeaderFooterCmsEditor,
  SettingsAndSecuritySection,
  SupportAndCustomPagesCmsEditor,
} from './sections/PagesHeaderFooterSettingsCmsSection';
import {
  ActivityLogSection,
  MediaLibrarySection,
  PromotionsManagementSection,
  TestimonialsManagementSection,
} from './sections/PromotionsTestimonialsMediaSection';
import {
  ContactCmsEditor,
  ServicesCmsEditor,
  ShopCmsEditor,
} from './sections/ServicesShopContactCmsSection';

type AdminTab =
  | 'overview'
  | 'cms-home'
  | 'cms-about'
  | 'cms-services'
  | 'cms-shop'
  | 'categories'
  | 'cms-contact'
  | 'cms-pages'
  | 'cms-header-footer'
  | 'products'
  | 'orders'
  | 'customers'
  | 'promotions'
  | 'testimonials'
  | 'media'
  | 'settings'
  | 'activity';

interface NavGroup {
  group: string;
  items: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    previewPath?: string;
    isCms?: boolean;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    group: 'Executive Overview',
    items: [
      { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
      { id: 'activity', label: 'Activity Log', icon: Activity },
    ],
  },
  {
    group: 'Website Page Management',
    items: [
      { id: 'cms-home', label: 'Home Page', icon: Home, previewPath: '/', isCms: true },
      { id: 'cms-about', label: 'About Us Page', icon: Info, previewPath: '/about', isCms: true },
      {
        id: 'cms-services',
        label: 'Services Page',
        icon: Briefcase,
        previewPath: '/services',
        isCms: true,
      },
      { id: 'cms-shop', label: 'Shop Page', icon: ShoppingBag, previewPath: '/shop', isCms: true },
      { id: 'categories', label: 'Product Categories', icon: FolderKanban },
      {
        id: 'cms-contact',
        label: 'Contact Page',
        icon: PhoneCall,
        previewPath: '/contact',
        isCms: true,
      },
      {
        id: 'cms-pages',
        label: 'Support & Custom Pages',
        icon: FileText,
        previewPath: '/faq',
        isCms: true,
      },
      {
        id: 'cms-header-footer',
        label: 'Header & Footer',
        icon: LayoutTemplate,
        previewPath: '/',
        isCms: true,
      },
    ],
  },
  {
    group: 'Commerce & Marketing',
    items: [
      { id: 'products', label: 'Products Catalog', icon: Package },
      { id: 'orders', label: 'Orders Management', icon: ShoppingCart },
      { id: 'customers', label: 'Customers & Inquiries', icon: Users },
      { id: 'promotions', label: 'Promotions & Offers', icon: Megaphone },
      { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { id: 'media', label: 'Media Library', icon: ImageIcon },
    ],
  },
  {
    group: 'System',
    items: [{ id: 'settings', label: 'Settings & Security', icon: Settings, previewPath: '/', isCms: true }],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AdminDashboardShell() {
  const { adminFetch, logout } = useAdminAuth();
  const { navigate, refreshSiteContent, siteCms } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [draftCms, setDraftCms] = useState<SiteCmsState>(() => siteCms);
  const [publishedCms, setPublishedCms] = useState<SiteCmsState>(() => siteCms);
  const [hasLocalUnsaved, setHasLocalUnsaved] = useState(false);
  const hasLocalUnsavedRef = useRef(false);
  const [cmsLoaded, setCmsLoaded] = useState(false);
  const [cmsBusy, setCmsBusy] = useState<'draft' | 'publish' | 'discard' | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);

  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [pendingOrders, setPendingOrders] = useState<OrderRecord[]>([]);
  const [newMessages, setNewMessages] = useState<ContactRecord[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    hasLocalUnsavedRef.current = hasLocalUnsaved;
  }, [hasLocalUnsaved]);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const loadDashboardAndMeta = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [dashRes, cmsRes, catRes, ordRes, msgRes] = await Promise.all([
        adminFetch('/api/admin/dashboard'),
        adminFetch('/api/admin/cms'),
        adminFetch('/api/admin/categories'),
        adminFetch('/api/admin/orders'),
        adminFetch('/api/admin/contacts'),
      ]);

      if (dashRes.ok) {
        const d = await dashRes.json();
        setStats(d.stats || null);
      }
      if (cmsRes.ok) {
        const c = await cmsRes.json();
        if (c.published) setPublishedCms(c.published as SiteCmsState);
        if (c.draft && !hasLocalUnsavedRef.current) {
          setDraftCms(c.draft as SiteCmsState);
          setHasLocalUnsaved(false);
        }
        setCmsLoaded(true);
      }
      if (catRes.ok) {
        const ct = await catRes.json();
        setCategories(ct.categories || []);
      }
      if (ordRes.ok) {
        const o = await ordRes.json();
        const allOrd = (o.orders || []) as OrderRecord[];
        setPendingOrders(
          allOrd.filter(
            (x) =>
              x.status === 'Pending' ||
              x.status === 'Pending WhatsApp Confirmation' ||
              x.status === 'Processing'
          )
        );
      }
      if (msgRes.ok) {
        const m = await msgRes.json();
        const allMsg = (m.contacts || []) as ContactRecord[];
        setNewMessages(allMsg.filter((x) => (x.status || 'New') === 'New'));
      }
    } finally {
      setStatsLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    loadDashboardAndMeta();
  }, [loadDashboardAndMeta]);

  const handleDraftChange = (next: SiteCmsState) => {
    setDraftCms(next);
    setHasLocalUnsaved(true);
  };

  const activeNavMeta = useMemo(
    () => ALL_NAV_ITEMS.find((i) => i.id === activeTab) || ALL_NAV_ITEMS[0],
    [activeTab]
  );

  const hasUnpublishedDraftDiff = useMemo(() => {
    if (!cmsLoaded) return false;
    return JSON.stringify(draftCms) !== JSON.stringify(publishedCms);
  }, [cmsLoaded, draftCms, publishedCms]);

  const handleSaveDraft = async (silent = false): Promise<boolean> => {
    setCmsBusy('draft');
    try {
      const res = await adminFetch('/api/admin/cms/draft', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draft: draftCms,
          sectionLabel: activeNavMeta.label,
        }),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (!ok) {
        showNotice((typeof data.error === 'string' && data.error) || 'Unable to save draft.');
        return false;
      }
      if (data.draft) setDraftCms(data.draft as SiteCmsState);
      setHasLocalUnsaved(false);
      if (!silent) showNotice(`Draft saved for ${activeNavMeta.label}. Preview or publish when ready.`);
      return true;
    } catch {
      showNotice('Network error while saving draft.');
      return false;
    } finally {
      setCmsBusy(null);
    }
  };

  const handleOpenPreview = async () => {
    if (hasLocalUnsaved) {
      const ok = await handleSaveDraft(true);
      if (!ok) return;
    }
    setPreviewOpen(true);
  };

  const handlePublishChanges = async () => {
    setCmsBusy('publish');
    try {
      const res = await adminFetch('/api/admin/cms/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draft: draftCms,
          sectionLabel: activeNavMeta.label,
        }),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (!ok) {
        showNotice((typeof data.error === 'string' && data.error) || 'Could not publish website updates.');
        return;
      }
      if (data.draft) setDraftCms(data.draft as SiteCmsState);
      if (data.published) setPublishedCms(data.published as SiteCmsState);
      setHasLocalUnsaved(false);
      setPreviewOpen(false);
      await refreshSiteContent(false);
      showNotice(`Live website updated! "${activeNavMeta.label}" changes are now published.`);
    } catch {
      showNotice('Network error while publishing changes.');
    } finally {
      setCmsBusy(null);
    }
  };

  const handleDiscardDraft = async () => {
    setCmsBusy('discard');
    try {
      const res = await adminFetch('/api/admin/cms/discard', { method: 'POST' });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok && data.draft) {
        setDraftCms(data.draft as SiteCmsState);
        setHasLocalUnsaved(false);
        showNotice('Unpublished draft changes discarded. Reverted to live published content.');
      } else if (!ok) {
        showNotice((typeof data.error === 'string' && data.error) || 'Could not discard draft changes.');
      }
    } catch {
      showNotice('Network error while discarding draft.');
    } finally {
      setCmsBusy(null);
      setDiscardConfirmOpen(false);
    }
  };

  const searchMatches = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    return ALL_NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(q)).slice(0, 6);
  }, [quickSearch]);

  const notificationCount = pendingOrders.length + newMessages.length;

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    if (tab === 'overview') {
      loadDashboardAndMeta();
    }
  };

  const SidebarNav = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full bg-[#03174E] text-white select-none">
      <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        {(!sidebarCollapsed || isMobile) && (
          <div className="min-w-0">
            <AbtakLogo
              inverted
              logoUrl={publishedCms.header.logoUrl}
              brandName={publishedCms.header.brandName}
              brandSubtext={publishedCms.header.brandSubtext}
            />
          </div>
        )}
        {!isMobile ? (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#F6C300] shrink-0"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation drawer"
            className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.group} className="space-y-1">
            {(!sidebarCollapsed || isMobile) && (
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6C300]/80">
                {grp.group}
              </p>
            )}
            {grp.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={sidebarCollapsed && !isMobile ? item.label : undefined}
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#F6C300] text-[#041B58] font-extrabold shadow-sm'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
                  } ${sidebarCollapsed && !isMobile ? 'justify-center px-2' : ''}`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#041B58]' : 'text-[#F6C300]'}`} />
                  {(!sidebarCollapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-white/10 space-y-1.5 shrink-0">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/85 hover:bg-white/10 ${
            sidebarCollapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <ExternalLink className="w-4 h-4 text-[#F6C300] shrink-0" />
          {(!sidebarCollapsed || isMobile) && <span>Open Storefront</span>}
        </a>
        <button
          type="button"
          onClick={logout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-red-200 hover:bg-red-500/20 ${
            sidebarCollapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!sidebarCollapsed || isMobile) && <span>Secure Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0B1736] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 border-r border-[#041B58] ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
      >
        <SidebarNav />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#03174E]/65 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            <SidebarNav isMobile />
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E3E9F4] px-4 sm:px-6 flex items-center justify-between gap-3 shadow-[0_2px_10px_-4px_rgba(4,27,88,0.06)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 -ml-2 rounded-lg text-[#041B58] hover:bg-[#EEF3FF] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#062575]">
                ABTAK Admin Portal
              </p>
              <h1 className="font-display text-base sm:text-lg font-extrabold text-[#041B58] truncate">
                {activeNavMeta.label}
              </h1>
            </div>
          </div>

          {/* Search Sections */}
          <div className="hidden md:block relative w-72 lg:w-80">
            <Search className="w-4 h-4 text-[#51607F] absolute left-3 top-3" />
            <input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Jump to page or section..."
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#F7F9FC] border border-[#D4DEEF] text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-[#062575]"
            />
            {searchMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-11 bg-white border border-[#D4DEEF] rounded-xl shadow-xl overflow-hidden z-40">
                {searchMatches.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        selectTab(item.id);
                        setQuickSearch('');
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#041B58] hover:bg-[#EEF3FF] flex items-center gap-2.5"
                    >
                      <Icon className="w-4 h-4 text-[#062575]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Admin Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#D4DEEF] bg-[#F7F9FC] hover:bg-[#EEF3FF] text-xs font-bold text-[#041B58]"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#062575]" />
              <span>View Storefront</span>
            </a>

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-lg border border-[#E3E9F4] bg-[#F7F9FC] hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
              >
                <Bell className="w-4 h-4" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F6C300] text-[#041B58] text-[10px] font-extrabold flex items-center justify-center tabular-nums border border-white">
                    {notificationCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 max-w-[90vw] bg-white rounded-xl border border-[#D4DEEF] shadow-2xl overflow-hidden z-40">
                  <div className="px-4 py-3 bg-[#041B58] text-white flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#F6C300]">
                      Storefront Alerts ({notificationCount})
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF2FA] text-xs">
                    {pendingOrders.slice(0, 4).map((o) => (
                      <button
                        key={o.orderNumber}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          selectTab('orders');
                        }}
                        className="w-full p-3 text-left hover:bg-[#F7F9FC]"
                      >
                        <p className="font-bold text-[#041B58]">
                          Pending Order {o.orderNumber}
                        </p>
                        <p className="text-[#51607F]">
                          {o.fullName} · {formatNaira(o.total)}
                        </p>
                      </button>
                    ))}
                    {newMessages.slice(0, 3).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          selectTab('customers');
                        }}
                        className="w-full p-3 text-left hover:bg-[#F7F9FC]"
                      >
                        <p className="font-bold text-[#062575]">New Inquiry: {m.subject}</p>
                        <p className="text-[#51607F] truncate">
                          {m.name} ({m.email})
                        </p>
                      </button>
                    ))}
                    {notificationCount === 0 && (
                      <p className="p-4 text-center text-[#51607F]">
                        No pending orders or unread customer messages.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 h-10 pl-2 pr-3 rounded-lg border border-[#E3E9F4] bg-[#F7F9FC] hover:bg-[#EEF3FF]"
              >
                <span className="w-7 h-7 rounded-md bg-[#062575] text-[#F6C300] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <span className="hidden sm:inline text-xs font-bold text-[#041B58]">
                  Administrator
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-56 bg-white rounded-xl border border-[#D4DEEF] shadow-xl overflow-hidden z-40 py-1 text-xs">
                  <div className="px-3.5 py-2.5 border-b border-[#EEF2FA]">
                    <p className="font-extrabold text-[#041B58]">ABTAK Owner Admin</p>
                    <p className="text-[#51607F]">Full Store &amp; CMS Control</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      selectTab('settings');
                    }}
                    className="w-full px-3.5 py-2.5 text-left font-semibold text-[#0B1736] hover:bg-[#EEF3FF] flex items-center gap-2"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#062575]" />
                    <span>Security &amp; Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full px-3.5 py-2.5 text-left font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Sticky CMS Draft / Preview / Publish Toolbar */}
        {activeNavMeta.isCms && (
          <div className="sticky top-16 z-20 bg-[#041B58] text-white px-4 sm:px-6 py-3 border-b-2 border-[#F6C300] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`px-2.5 py-1 rounded-md font-extrabold uppercase tracking-wider ${
                  hasLocalUnsaved || hasUnpublishedDraftDiff
                    ? 'bg-[#F6C300] text-[#041B58]'
                    : 'bg-white/15 text-white'
                }`}
              >
                {hasLocalUnsaved
                  ? 'Unsaved Edits'
                  : hasUnpublishedDraftDiff
                  ? 'Draft Ready to Publish'
                  : 'Live & Synced'}
              </span>
              <span className="text-white/80 hidden sm:inline">
                Edit below, preview safely, then click Publish Changes to update the live storefront.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={Boolean(cmsBusy)}
                onClick={() => handleSaveDraft(false)}
                className="h-9 px-3.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                {cmsBusy === 'draft' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>Save Draft</span>
              </button>

              <button
                type="button"
                disabled={Boolean(cmsBusy)}
                onClick={handleOpenPreview}
                className="h-9 px-3.5 rounded-lg bg-white text-[#041B58] hover:bg-[#EEF3FF] text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Changes</span>
              </button>

              {(hasUnpublishedDraftDiff || hasLocalUnsaved) && (
                <button
                  type="button"
                  disabled={Boolean(cmsBusy)}
                  onClick={() => setDiscardConfirmOpen(true)}
                  className="h-9 px-3 rounded-lg border border-white/25 hover:bg-white/10 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Discard</span>
                </button>
              )}

              <button
                type="button"
                disabled={Boolean(cmsBusy)}
                onClick={handlePublishChanges}
                className="h-9 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] text-xs font-extrabold inline-flex items-center gap-1.5 shadow disabled:opacity-50"
              >
                {cmsBusy === 'publish' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>Publish Changes</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <DashboardOverviewSection
              stats={stats}
              loading={statsLoading}
              onNavigateTab={(t) => selectTab(t as AdminTab)}
            />
          )}
          {activeTab === 'cms-home' && (
            <HomeCmsEditor draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'cms-about' && (
            <AboutCmsEditor draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'cms-services' && (
            <ServicesCmsEditor draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'cms-shop' && (
            <ShopCmsEditor
              draft={draftCms}
              categories={categories}
              onChange={handleDraftChange}
            />
          )}
          {activeTab === 'categories' && (
            <CategoriesManagementSection
              onNotice={showNotice}
              onCategoriesChanged={() => {
                refreshSiteContent(false);
                loadDashboardAndMeta();
              }}
            />
          )}
          {activeTab === 'cms-contact' && (
            <ContactCmsEditor draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'cms-pages' && (
            <SupportAndCustomPagesCmsEditor draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'cms-header-footer' && (
            <HeaderFooterCmsEditor draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'products' && (
            <ProductsManagementSection
              onNotice={(m) => {
                showNotice(m);
                refreshSiteContent(false);
                loadDashboardAndMeta();
              }}
            />
          )}
          {activeTab === 'orders' && (
            <OrdersManagementSection onNotice={showNotice} onChanged={loadDashboardAndMeta} />
          )}
          {activeTab === 'customers' && (
            <CustomersAndMessagesSection onNotice={showNotice} onChanged={loadDashboardAndMeta} />
          )}
          {activeTab === 'promotions' && (
            <PromotionsManagementSection
              onNotice={(m) => {
                showNotice(m);
                refreshSiteContent(false);
              }}
            />
          )}
          {activeTab === 'testimonials' && (
            <TestimonialsManagementSection
              onNotice={(m) => {
                showNotice(m);
                refreshSiteContent(false);
              }}
            />
          )}
          {activeTab === 'media' && <MediaLibrarySection onNotice={showNotice} />}
          {activeTab === 'settings' && (
            <SettingsAndSecuritySection draft={draftCms} onChange={handleDraftChange} />
          )}
          {activeTab === 'activity' && <ActivityLogSection />}
        </main>
      </div>

      {/* Live Draft Preview Modal */}
      <LivePreviewModal
        open={previewOpen}
        previewPath={activeNavMeta.previewPath || '/'}
        onClose={() => setPreviewOpen(false)}
        onPublish={handlePublishChanges}
        publishing={cmsBusy === 'publish'}
      />

      {/* Discard Draft Confirm */}
      <ConfirmDialog
        open={discardConfirmOpen}
        title="Discard Unpublished Changes"
        message="Revert all unpublished draft changes back to what is currently live on your website?"
        confirmLabel="Discard Draft"
        onCancel={() => setDiscardConfirmOpen(false)}
        onConfirm={handleDiscardDraft}
      />

      {/* Feedback Toast */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[80] bg-[#041B58] text-white border border-[#F6C300] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-bold max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F6C300] shrink-0" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
