import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Mail,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { OrderInput, OrderRecord } from '../../shared/types';
import { WhatsAppIcon } from '../components/Icons';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  BUSINESS_EMAIL,
  formatNaira,
  NIGERIAN_STATES,
  openEmailApp,
} from '../utils/format';

export function CartPage() {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart, navigate } = useStore();
  const deliveryEstimate = cartSubtotal === 0 ? 0 : cartSubtotal >= 300000 ? 0 : 4500;

  return (
    <div className="bg-[#F7F9FC] min-h-[70vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58]">
              Shopping Cart
            </h1>
            <p className="text-sm text-[#51607F] mt-1">
              Review your selected gadgets before proceeding to checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#062575] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-10 sm:p-14 text-center max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF3FF] text-[#062575] flex items-center justify-center">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#041B58]">
              Your cart is currently empty
            </h2>
            <p className="text-sm text-[#51607F]">
              Add smartphones, laptops, smartwatches, or accessories to begin your order.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-6 py-3 rounded-lg"
            >
              Browse Gadgets
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E3E9F4] divide-y divide-[#EEF2FA]">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.color}`}
                  className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${item.slug}`)}
                    className="w-24 h-20 rounded-xl overflow-hidden bg-[#F7F9FC] border border-[#E3E9F4] shrink-0"
                  >
                    <ProductVisual
                      src={item.image}
                      alt={item.name}
                      visualStyle={item.visualStyle}
                      brand={item.brand}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${item.slug}`)}
                      className="text-left font-display text-base font-bold text-[#041B58] hover:text-[#062575]"
                    >
                      {item.name}
                    </button>
                    <p className="text-xs text-[#51607F] mt-0.5">
                      {item.brand} &middot; Finish: {item.color}
                    </p>
                    <p className="text-sm font-bold text-[#062575] mt-1 tabular-nums">
                      Unit Price: {formatNaira(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center border border-[#D4DEEF] rounded-lg bg-[#F7F9FC]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.color, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#041B58]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3 text-sm font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.color, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#041B58]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-right min-w-[100px]">
                      <p className="font-display text-base font-extrabold text-[#041B58] tabular-nums">
                        {formatNaira(item.price * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.color)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#6B7A99] hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E3E9F4] p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#041B58]">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-sm border-b border-[#EEF2FA] pb-4">
                <div className="flex justify-between text-[#51607F]">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#0B1736] tabular-nums">
                    {formatNaira(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#51607F]">
                  <span>Estimated Delivery</span>
                  <span className="font-bold text-[#062575] tabular-nums">
                    {deliveryEstimate === 0 ? 'FREE' : formatNaira(deliveryEstimate)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-[#041B58]">Total</span>
                <span className="font-display text-2xl font-extrabold text-[#041B58] tabular-nums">
                  {formatNaira(cartSubtotal + deliveryEstimate)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm transition-colors"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="w-full py-3 rounded-lg border border-[#062575] text-[#062575] hover:bg-[#EEF3FF] font-bold text-sm transition-colors"
              >
                Continue Shopping
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, customerProfile, saveCustomerProfile, navigate, siteCms } =
    useStore();
  const activeEmail = siteCms.settings.businessEmail || BUSINESS_EMAIL;
  const activeWhatsappDisplay = siteCms.settings.whatsappDisplay || '+2348108709280';

  const [fullName, setFullName] = useState(customerProfile.fullName);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [whatsapp, setWhatsapp] = useState(customerProfile.whatsapp);
  const [email, setEmail] = useState(customerProfile.email);
  const [address, setAddress] = useState(customerProfile.address);
  const [state, setState] = useState(customerProfile.state || 'Lagos');
  const [city, setCity] = useState(customerProfile.city);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<OrderInput['paymentMethod']>('whatsapp_order');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  const deliveryEstimate = cartSubtotal === 0 ? 0 : cartSubtotal >= 300000 ? 0 : 4500;

  if (submittedOrder) {
    return (
      <div className="bg-[#F7F9FC] min-h-[75vh] py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-6 sm:p-10 space-y-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#EEF3FF] text-[#062575] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#062575]">
                  {submittedOrder.status}
                </p>
                <h1 className="font-display text-2xl font-extrabold text-[#041B58] mt-0.5">
                  Order Reference: {submittedOrder.orderNumber}
                </h1>
                <p className="text-sm text-[#51607F] mt-1">
                  Your order details have been recorded. Complete or confirm dispatch directly via
                  WhatsApp with our fulfillment desk.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F7F9FC] border border-[#E3E9F4] p-4 space-y-2 text-sm">
              <p className="font-bold text-[#041B58]">Delivery Details</p>
              <p className="text-[#233256]">
                {submittedOrder.fullName} &middot; {submittedOrder.phone}
              </p>
              <p className="text-[#51607F]">
                {submittedOrder.address}, {submittedOrder.city}, {submittedOrder.state}
              </p>
            </div>

            <div className="divide-y divide-[#EEF2FA] border-y border-[#EEF2FA]">
              {submittedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.color}`}
                  className="py-3 flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0B1736]">
                      {item.name} &times; {item.quantity}
                    </p>
                    <p className="text-xs text-[#51607F]">{item.color}</p>
                  </div>
                  <span className="font-bold text-[#041B58] tabular-nums">
                    {formatNaira(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-baseline">
              <span className="font-bold text-[#041B58]">Total Payable</span>
              <span className="font-display text-2xl font-extrabold text-[#041B58] tabular-nums">
                {formatNaira(submittedOrder.total)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <a
                href={
                  submittedOrder.mailtoUrl ||
                  buildMailtoUrl(
                    `New ABTAK Order ${submittedOrder.orderNumber} — ${submittedOrder.fullName}`,
                    `Order Reference: ${submittedOrder.orderNumber}\nCustomer: ${submittedOrder.fullName}\nPhone: ${submittedOrder.phone}\nWhatsApp: ${submittedOrder.whatsapp}\nEmail: ${submittedOrder.email}\nAddress: ${submittedOrder.address}, ${submittedOrder.city}, ${submittedOrder.state}\nTotal: ${formatNaira(submittedOrder.total)}`,
                    activeEmail
                  )
                }
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#062575] hover:bg-[#0B38A4] text-white font-extrabold text-sm py-3.5 px-5 rounded-lg transition-colors"
              >
                <Mail className="w-5 h-5" />
                <span>Open Email App ({activeEmail})</span>
              </a>
              <a
                href={buildGmailComposeUrl(
                  `New ABTAK Order ${submittedOrder.orderNumber} — ${submittedOrder.fullName}`,
                  [
                    `Order Reference: ${submittedOrder.orderNumber}`,
                    `Customer: ${submittedOrder.fullName}`,
                    `Phone: ${submittedOrder.phone}`,
                    `WhatsApp: ${submittedOrder.whatsapp}`,
                    `Customer Email: ${submittedOrder.email}`,
                    `Delivery Address: ${submittedOrder.address}, ${submittedOrder.city}, ${submittedOrder.state}`,
                    submittedOrder.notes ? `Notes: ${submittedOrder.notes}` : '',
                    '',
                    'Selected Gadgets:',
                    ...submittedOrder.items.map(
                      (item, idx) =>
                        `${idx + 1}. ${item.name} (${item.color}) x${item.quantity} — ${formatNaira(item.lineTotal)}`
                    ),
                    '',
                    `Subtotal: ${formatNaira(submittedOrder.subtotal)}`,
                    `Delivery: ${
                      submittedOrder.deliveryEstimate === 0
                        ? 'FREE Nationwide Priority'
                        : formatNaira(submittedOrder.deliveryEstimate)
                    }`,
                    `Total Payable: ${formatNaira(submittedOrder.total)}`,
                  ]
                    .filter(Boolean)
                    .join('\n'),
                  activeEmail
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm py-3.5 px-5 rounded-lg transition-colors"
              >
                <Mail className="w-5 h-5" />
                <span>Send via Gmail Web</span>
              </a>
              <a
                href={submittedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#128C7E] hover:bg-[#075E54] text-white font-extrabold text-sm py-3.5 px-5 rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>WhatsApp ({activeWhatsappDisplay})</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="py-3.5 px-5 rounded-lg border border-[#062575] text-[#062575] font-bold text-sm hover:bg-[#EEF3FF]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-[#041B58]">
          Your Cart is Empty
        </h1>
        <p className="text-sm text-[#51607F]">
          Please select at least one gadget or accessory before checking out.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="bg-[#F6C300] text-[#041B58] font-bold text-sm px-6 py-3 rounded-lg"
        >
          Shop Gadgets
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanWhatsapp = (whatsapp || phone).trim();
    const cleanEmail = email.trim();
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanNotes = notes.trim();

    if (
      cleanName.length < 2 ||
      cleanPhone.replace(/\D/g, '').length < 8 ||
      !cleanEmail.includes('@') ||
      cleanAddress.length < 5 ||
      !state ||
      !cleanCity
    ) {
      setError('Please complete all required delivery and contact fields.');
      return;
    }

    const emailSubject = `New ABTAK Order — ${cleanName}`;
    const emailBody = [
      'Hello ABTAK MULTI GLOBAL SERVICES,',
      '',
      'New storefront order submission:',
      '',
      `Customer Name: ${cleanName}`,
      `Phone Number: ${cleanPhone}`,
      `WhatsApp Number: ${cleanWhatsapp}`,
      `Customer Email: ${cleanEmail}`,
      `Delivery Address: ${cleanAddress}, ${cleanCity}, ${state}`,
      `Payment Method: ${
        paymentMethod === 'bank_transfer_inquiry'
          ? 'Bank Transfer / Delivery Confirmation'
          : 'WhatsApp / Direct Order'
      }`,
      cleanNotes ? `Order Notes: ${cleanNotes}` : '',
      '',
      'Selected Gadgets:',
      ...cart.map(
        (c, idx) =>
          `${idx + 1}. ${c.name} (${c.color}) x${c.quantity} — ${formatNaira(c.price * c.quantity)}`
      ),
      '',
      `Subtotal: ${formatNaira(cartSubtotal)}`,
      `Delivery: ${deliveryEstimate === 0 ? 'FREE Nationwide Priority' : formatNaira(deliveryEstimate)}`,
      `Total Payable: ${formatNaira(cartSubtotal + deliveryEstimate)}`,
    ]
      .filter(Boolean)
      .join('\n');

    // Open email client immediately within the form submit user gesture
    openEmailApp(buildMailtoUrl(emailSubject, emailBody, activeEmail));

    setSubmitting(true);

    try {
      const payload: OrderInput = {
        fullName: cleanName,
        phone: cleanPhone,
        whatsapp: cleanWhatsapp,
        email: cleanEmail,
        address: cleanAddress,
        state,
        city: cleanCity,
        notes: cleanNotes,
        paymentMethod,
        items: cart.map((c) => ({
          productId: c.productId,
          color: c.color,
          quantity: c.quantity,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your order. Please verify your details.');
        setSubmitting(false);
        return;
      }

      saveCustomerProfile({
        fullName: cleanName,
        phone: cleanPhone,
        whatsapp: cleanWhatsapp,
        email: cleanEmail,
        address: cleanAddress,
        state,
        city: cleanCity,
      });
      clearCart();
      setSubmittedOrder(data.order as OrderRecord);
    } catch {
      setError('Network error while submitting order. Please try again or order via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F9FC] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58] mb-2">
          Checkout &amp; WhatsApp Order Submission
        </h1>
        <p className="text-sm text-[#51607F] mb-8">
          Complete your delivery information below to generate your verified order reference and
          submit directly to ABTAK MULTI GLOBAL SERVICES.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E3E9F4] p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#041B58]">
                Customer &amp; Delivery Details
              </h2>

              {error && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tunde Adeyemi"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    WhatsApp Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+234 810 000 0000"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="customer@example.com"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Delivery Street Address *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House number, street name, landmark"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#D4DEEF] text-sm bg-white focus:outline-none focus:border-[#062575]"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    City / LGA *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Ikeja, Wuse II, Port Harcourt"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#233256] mb-1.5">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred delivery time, color note, or installation request..."
                    className="w-full p-3.5 rounded-lg border border-[#D4DEEF] text-sm focus:outline-none focus:border-[#062575]"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method & Transparent Integration Placeholder */}
            <div className="bg-white rounded-2xl border border-[#E3E9F4] p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#041B58]">
                Order Confirmation &amp; Payment Method
              </h2>

              <div className="space-y-3">
                <label className="flex items-start gap-3 p-4 rounded-xl border-2 border-[#062575] bg-[#EEF3FF]/50 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'whatsapp_order'}
                    onChange={() => setPaymentMethod('whatsapp_order')}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-bold text-sm text-[#041B58]">
                      Submit Order &amp; Complete via WhatsApp ({activeWhatsappDisplay})
                    </p>
                    <p className="text-xs text-[#51607F] mt-0.5">
                      Recommended: Generates your order reference and opens WhatsApp with your
                      pre-formatted cart and delivery details.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-xl border border-[#D4DEEF] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bank_transfer_inquiry'}
                    onChange={() => setPaymentMethod('bank_transfer_inquiry')}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-bold text-sm text-[#041B58]">
                      Bank Transfer / Delivery Confirmation
                    </p>
                    <p className="text-xs text-[#51607F] mt-0.5">
                      Place your order request now and receive official ABTAK account confirmation
                      from our team before payment.
                    </p>
                  </div>
                </label>

                <div className="flex items-start gap-3 p-4 rounded-xl border border-dashed border-[#B6C5E2] bg-[#F7F9FC]">
                  <CreditCard className="w-5 h-5 text-[#51607F] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-[#233256]">
                      Online Card Payment Gateway (Integration Placeholder)
                    </p>
                    <p className="text-xs text-[#51607F] mt-0.5">
                      Instant online card checkout is not yet activated on this storefront. Please
                      use WhatsApp Order Submission above to complete your purchase securely.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#E3E9F4] p-6 space-y-5 lg:sticky lg:top-28">
            <h2 className="font-display text-lg font-extrabold text-[#041B58]">
              Order Summary ({cart.length} {cart.length === 1 ? 'Item' : 'Items'})
            </h2>

            <div className="divide-y divide-[#EEF2FA] max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={`${item.productId}-${item.color}`} className="py-3 flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B1736] line-clamp-1">{item.name}</p>
                    <p className="text-xs text-[#51607F]">
                      {item.color} &middot; Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#041B58] tabular-nums shrink-0">
                    {formatNaira(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-[#E3E9F4]">
              <div className="flex justify-between text-[#51607F]">
                <span>Subtotal</span>
                <span className="font-bold text-[#0B1736] tabular-nums">
                  {formatNaira(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#51607F]">
                <span>Delivery Estimate</span>
                <span className="font-bold text-[#062575] tabular-nums">
                  {deliveryEstimate === 0 ? 'FREE' : formatNaira(deliveryEstimate)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#EEF2FA]">
                <span className="font-bold text-[#041B58]">Total</span>
                <span className="font-display text-2xl font-extrabold text-[#041B58] tabular-nums">
                  {formatNaira(cartSubtotal + deliveryEstimate)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] disabled:opacity-60 text-[#041B58] font-extrabold text-sm transition-colors"
            >
              {submitting ? 'Submitting Order...' : 'Confirm Order & Generate WhatsApp Summary'}
            </button>

            <div className="flex items-center gap-2 text-xs text-[#51607F]">
              <ShieldCheck className="w-4 h-4 text-[#062575] shrink-0" />
              <span>Your delivery information is validated and stored securely.</span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
