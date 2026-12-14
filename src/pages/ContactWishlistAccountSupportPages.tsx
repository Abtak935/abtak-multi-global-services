import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Search,
  User,
} from 'lucide-react';
import { sanitizeRichHtml, sanitizeUrl } from '../../shared/sanitize';
import type { OrderRecord, Product } from '../../shared/types';
import { WhatsAppIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
  BUSINESS_EMAIL,
  formatNaira,
  NIGERIAN_STATES,
  openEmailApp,
} from '../utils/format';

export function ContactPage() {
  const { siteCms } = useStore();
  const contact = siteCms.contact;
  const settings = siteCms.settings;

  const activeEmail = contact.email || settings.businessEmail || BUSINESS_EMAIL;
  const activePhone = contact.phone || contact.whatsappDisplay || settings.whatsappDisplay;
  const activeWaUrl = buildWhatsAppUrl(
    contact.whatsappWelcomeMessage ||
      settings.whatsappWelcomeMessage ||
      'Hello ABTAK MULTI GLOBAL SERVICES, I would like to make an enquiry.',
    contact.whatsappNumber || settings.whatsappNumber
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Gadget Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const [sentLinks, setSentLinks] = useState<{ mailtoUrl: string; gmailUrl: string } | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || !cleanEmail.includes('@') || cleanMessage.length < 10) {
      setError('Please enter your name, a valid email, and a message (at least 10 characters).');
      return;
    }

    const emailSubject = `[ABTAK Contact] ${subject} — ${cleanName}`;
    const emailBody = [
      'Hello ABTAK MULTI GLOBAL SERVICES,',
      '',
      `Name: ${cleanName}`,
      `Phone / WhatsApp: ${cleanPhone}`,
      `Email Address: ${cleanEmail}`,
      `Inquiry Topic: ${subject}`,
      '',
      'Message:',
      cleanMessage,
    ].join('\n');

    const mailtoUrl = buildMailtoUrl(emailSubject, emailBody, activeEmail);
    const gmailUrl = buildGmailComposeUrl(emailSubject, emailBody, activeEmail);

    // Trigger the email client immediately inside the submit user gesture
    openEmailApp(mailtoUrl);

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          subject,
          message: cleanMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to send message.');
      } else {
        setSentId(data.contact?.id || 'SENT');
        setSentLinks({
          mailtoUrl: data.contact?.mailtoUrl || mailtoUrl,
          gmailUrl,
        });
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setSentLinks({ mailtoUrl, gmailUrl });
      setSentId('EMAIL-READY');
    } finally {
      setSubmitting(false);
    }
  };

  const safeMapUrl = sanitizeUrl(contact.mapEmbedUrl || '', '');

  return (
    <div className="bg-[#F7F9FC] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#062575]">
            {contact.eyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#041B58] mt-1">
            {contact.headline}
          </h1>
          <p className="text-sm sm:text-base text-[#51607F] mt-2">{contact.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#041B58] text-white rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#F6C300]">
                  Business Contact
                </p>
                <h2 className="font-display text-xl font-extrabold mt-1">
                  {contact.businessName}
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <a
                  href={`tel:${activePhone}`}
                  className="flex items-start gap-3 hover:text-[#F6C300] transition-colors"
                >
                  <Phone className="w-5 h-5 text-[#F6C300] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Phone &amp; WhatsApp</p>
                    <p className="text-white/85 tabular-nums">{activePhone}</p>
                  </div>
                </a>

                <a
                  href={`mailto:${activeEmail}`}
                  className="flex items-start gap-3 hover:text-[#F6C300] transition-colors"
                >
                  <Mail className="w-5 h-5 text-[#F6C300] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-bold">Official Email</p>
                    <p className="text-white/85 break-all">{activeEmail}</p>
                  </div>
                </a>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#F6C300] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Business Location</p>
                    <p className="text-white/80">{contact.address}</p>
                  </div>
                </div>

                {contact.operatingHours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#F6C300] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Operating Hours</p>
                      <p className="text-white/80">{contact.operatingHours}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <a
                  href={activeWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm py-3.5 px-5 rounded-lg transition-colors"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>

              <div className="pt-4 border-t border-white/15">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F6C300] mb-2.5">
                  Social Channels
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {contact.socialLinks.xUrl && (
                    <a
                      href={contact.socialLinks.xUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] font-semibold"
                    >
                      X: {contact.socialLinks.xHandle}
                    </a>
                  )}
                  {contact.socialLinks.facebookUrl && (
                    <a
                      href={contact.socialLinks.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] font-semibold"
                    >
                      Facebook
                    </a>
                  )}
                  {contact.socialLinks.instagramUrl && (
                    <a
                      href={contact.socialLinks.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] font-semibold"
                    >
                      Instagram
                    </a>
                  )}
                  {contact.socialLinks.tiktokUrl && (
                    <a
                      href={contact.socialLinks.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] font-semibold"
                    >
                      TikTok
                    </a>
                  )}
                </div>
              </div>
            </div>

            {safeMapUrl && (
              <div className="bg-white rounded-2xl border border-[#E3E9F4] p-4">
                <a
                  href={safeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#062575] hover:underline"
                >
                  <MapPin className="w-4 h-4 text-[#F6C300]" />
                  <span>Open Storefront Location on Map</span>
                </a>
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E3E9F4] p-6 sm:p-8">
            <h2 className="font-display text-xl font-extrabold text-[#041B58] mb-1">
              {contact.formHeading}
            </h2>
            <p className="text-sm text-[#51607F] mb-6">{contact.formSubheading}</p>

            {sentId && (
              <div className="mb-5 p-4 rounded-xl bg-[#EEF3FF] border border-[#062575]/20 text-[#041B58] text-sm space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#062575] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Message Directed to {activeEmail} ({sentId})</p>
                    <p className="text-xs text-[#51607F] mt-0.5">
                      Your email app was opened with all details pre-filled. If your device did not
                      switch automatically, click below to open your email app or Gmail directly.
                    </p>
                  </div>
                </div>
                {sentLinks && (
                  <div className="flex flex-wrap gap-2.5 pl-7">
                    <a
                      href={sentLinks.mailtoUrl}
                      className="inline-flex items-center gap-1.5 bg-[#062575] hover:bg-[#0B38A4] text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open Email App</span>
                    </a>
                    <a
                      href={sentLinks.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-bold text-xs px-4 py-2 rounded-lg transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open in Gmail Web</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234..."
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Inquiry Topic
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#D4DEEF] text-sm bg-white focus:outline-none focus:border-[#062575]"
                  >
                    <option>Gadget Enquiry</option>
                    <option>Bulk / Corporate Gadget Order</option>
                    <option>Order Delivery Status</option>
                    <option>General Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1.5">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us the gadget model or accessory you need help with..."
                  className="w-full p-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#062575] hover:bg-[#0B38A4] disabled:opacity-60 text-white font-bold text-sm px-6 py-3.5 rounded-lg transition-colors"
                >
                  {submitting ? 'Opening Email App...' : 'Send Message'}
                </button>
                <span className="text-xs text-[#51607F]">
                  Opens your email app directly to {activeEmail}
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WishlistPage() {
  const { wishlist, navigate } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        const all = (data.products || []) as Product[];
        setProducts(all.filter((p) => wishlist.includes(p.id)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [wishlist]);

  return (
    <div className="bg-[#F7F9FC] min-h-[65vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58] mb-2">
          Saved Wishlist ({products.length})
        </h1>
        <p className="text-sm text-[#51607F] mb-8">
          Keep track of your favorite smartphones, laptops, and accessories.
        </p>

        {loading ? (
          <div className="h-64 rounded-xl bg-white animate-pulse" />
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-10 text-center max-w-lg mx-auto space-y-4">
            <h2 className="font-display text-xl font-bold text-[#041B58]">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-[#51607F]">
              Tap the heart icon on any gadget to save it here for quick access.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="bg-[#F6C300] text-[#041B58] font-bold text-sm px-6 py-3 rounded-lg"
            >
              Explore Gadgets
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountPage() {
  const { customerProfile, saveCustomerProfile } = useStore();
  const [form, setForm] = useState(customerProfile);
  const [orderRef, setOrderRef] = useState('');
  const [lookupPhone, setLookupPhone] = useState(customerProfile.phone);
  const [foundOrder, setFoundOrder] = useState<OrderRecord | null>(null);
  const [lookupError, setLookupError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomerProfile(form);
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setFoundOrder(null);
    try {
      const res = await fetch(
        `/api/orders/lookup?orderNumber=${encodeURIComponent(orderRef)}&phone=${encodeURIComponent(
          lookupPhone
        )}`
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Order not found.');
      } else {
        setFoundOrder(data.order as OrderRecord);
      }
    } catch {
      setLookupError('Unable to look up order right now.');
    }
  };

  return (
    <div className="bg-[#F7F9FC] py-10 min-h-[70vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E3E9F4] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-lg bg-[#062575] text-[#F6C300] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#041B58]">
                Customer Delivery Profile
              </h1>
              <p className="text-xs text-[#51607F]">
                Save your delivery details on this device for faster checkout.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Full Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1">Phone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1">WhatsApp</label>
                <input
                  type="tel"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#233256] mb-1">Delivery Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1">State</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full h-10 px-2.5 rounded-lg border border-[#D4DEEF] text-sm bg-white"
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#233256] mb-1">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-5 py-2.5 rounded-lg"
            >
              Save Profile
            </button>
          </form>
        </div>

        {/* Order Tracker */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E3E9F4] p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#041B58]">
              Track an Existing Order
            </h2>
            <p className="text-xs text-[#51607F] mt-1">
              Enter your ABTAK order reference (e.g. ABT-123456-789) and phone number.
            </p>
          </div>

          <form onSubmit={handleLookup} className="space-y-3">
            <input
              required
              type="text"
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              placeholder="Order Reference (e.g. ABT-...)"
              className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <input
              required
              type="tel"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value)}
              placeholder="Phone number used at checkout"
              className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#062575] hover:bg-[#0B38A4] text-white font-bold text-sm px-5 py-3 rounded-lg"
            >
              <Search className="w-4 h-4" />
              <span>Check Order Status</span>
            </button>
          </form>

          {lookupError && <p className="text-sm text-red-700">{lookupError}</p>}

          {foundOrder && (
            <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-2.5 text-sm">
              <p className="font-bold text-[#041B58]">
                {foundOrder.orderNumber} &middot; {foundOrder.status}
              </p>
              <p className="text-xs text-[#51607F]">
                Delivering to: {foundOrder.city}, {foundOrder.state}
              </p>
              <ul className="space-y-1 text-xs text-[#233256] border-t border-[#E3E9F4] pt-2">
                {foundOrder.items.map((item) => (
                  <li key={`${item.productId}-${item.color}`} className="flex justify-between gap-2">
                    <span>
                      {item.name} ({item.color}) &times; {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">{formatNaira(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3E9F4]">
                <p className="font-bold text-[#062575] tabular-nums">
                  Total: {formatNaira(foundOrder.total)}
                </p>
                <a
                  href={foundOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#128C7E] hover:bg-[#075E54] text-white px-3 py-1.5 rounded-md"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>Open Order on WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SupportPage({ section }: { section: string }) {
  const { siteCms, navigate } = useStore();
  const page = (siteCms.pages || []).find((p) => p.slug === section && p.published !== false);

  if (!page) {
    return (
      <div className="bg-[#F7F9FC] py-20 min-h-[60vh]">
        <div className="max-w-xl mx-auto px-4 text-center space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-[#041B58]">
            Page Not Available
          </h1>
          <p className="text-sm text-[#51607F]">
            This information page is currently unavailable or unpublished.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="bg-[#F6C300] text-[#041B58] font-bold text-sm px-5 py-2.5 rounded-lg"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="py-12 min-h-[65vh]"
      style={{ backgroundColor: page.bgColor || '#F7F9FC' }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#062575]">
            {page.eyebrow || 'Customer Support'}
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#041B58] mt-1">
            {page.title}
          </h1>
          {page.subtitle && <p className="text-sm text-[#51607F] mt-1">{page.subtitle}</p>}
        </div>

        {page.bodyHtml && (
          <div
            className="bg-white rounded-2xl border border-[#E3E9F4] p-6 sm:p-8 text-sm text-[#233256] leading-relaxed space-y-3 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#041B58] [&_h3]:font-display [&_h3]:text-base [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#062575] [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page.bodyHtml) }}
          />
        )}

        {page.items && page.items.length > 0 && (
          <div className="space-y-4">
            {page.items.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E3E9F4] p-6 space-y-2"
              >
                <h2 className="font-display text-lg font-bold text-[#041B58]">{item.heading}</h2>
                <p className="text-sm text-[#51607F] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
