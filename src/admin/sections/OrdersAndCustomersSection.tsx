import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Mail, MapPin, MessageCircle, Phone, Search, X } from 'lucide-react';
import type { ContactRecord, CustomerSummary, OrderRecord, OrderStatus } from '../../../shared/types';
import { formatNaira } from '../../utils/format';
import { useAdminAuth } from '../AdminAuthContext';
import { readApiJsonSafe } from '../components/AdminUiPrimitives';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function OrdersManagementSection({
  onNotice,
  onChanged,
}: {
  onNotice: (msg: string) => void;
  onChanged?: () => void;
}) {
  const { adminFetch } = useAdminAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/orders');
      if (res.ok) {
        const d = await res.json();
        setOrders(d.orders || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (dateFrom && o.createdAt.slice(0, 10) < dateFrom) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${o.orderNumber} ${o.fullName} ${o.phone} ${o.email} ${o.city} ${o.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, dateFrom, search]);

  const handleStatusChange = async (orderNumber: string, status: OrderStatus) => {
    setUpdating(true);
    try {
      const res = await adminFetch(
        `/api/admin/orders/${encodeURIComponent(orderNumber)}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, note: statusNote }),
        }
      );
      const { ok, data } = await readApiJsonSafe(res);
      const updatedOrder = data.order as OrderRecord | undefined;
      if (ok && updatedOrder) {
        onNotice(`Order ${orderNumber} updated to ${status}.`);
        setStatusNote('');
        setSelectedOrder(updatedOrder);
        await loadOrders();
        onChanged?.();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not update order status.');
      }
    } catch {
      onNotice('Network error while updating order status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-[#E3E9F4] p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#51607F] absolute left-3 top-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ref, customer name, phone, or city..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#D4DEEF] text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm font-semibold"
          >
            <option value="all">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
            className="h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#51607F]">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#51607F]">
            No orders match your filter yet. New storefront orders will appear automatically.
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] text-[11px] font-bold uppercase text-[#51607F] border-b border-[#E3E9F4]">
                  <tr>
                    <th className="px-4 py-3">Order Ref</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2FA]">
                  {filtered.map((ord) => (
                    <tr key={ord.orderNumber} className="hover:bg-[#F7F9FC]">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#062575]">
                        {ord.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#041B58]">{ord.fullName}</p>
                        <p className="text-xs text-[#51607F] tabular-nums">{ord.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#233256]">
                        {ord.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </td>
                      <td className="px-4 py-3 text-xs text-[#51607F] tabular-nums whitespace-nowrap">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-[#041B58]">{ord.status}</td>
                      <td className="px-4 py-3 text-right font-extrabold text-[#041B58] tabular-nums whitespace-nowrap">
                        {formatNaira(ord.total)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="h-8 px-3 rounded-lg bg-[#EEF3FF] hover:bg-[#062575] text-[#062575] hover:text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[#EEF2FA]">
              {filtered.map((ord) => (
                <div key={ord.orderNumber} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#062575]">
                        {ord.orderNumber}
                      </p>
                      <p className="font-bold text-sm text-[#041B58]">{ord.fullName}</p>
                    </div>
                    <p className="font-extrabold text-sm text-[#041B58] tabular-nums">
                      {formatNaira(ord.total)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#51607F]">
                    <span>{ord.status}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(ord)}
                      className="h-8 px-3 rounded-lg bg-[#062575] text-white font-bold"
                    >
                      Manage Order
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[65] bg-[#03174E]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl border border-[#E3E9F4] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#041B58] text-white flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#F6C300] font-mono">
                  {selectedOrder.orderNumber}
                </p>
                <h3 className="font-display text-lg font-extrabold">{selectedOrder.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 flex-1 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F7F9FC] p-4 rounded-xl border border-[#E3E9F4]">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#51607F] uppercase">Contact</p>
                  <p className="flex items-center gap-1.5 text-xs text-[#0B1736]">
                    <Phone className="w-3.5 h-3.5 text-[#062575]" /> {selectedOrder.phone}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-[#0B1736] break-all">
                    <Mail className="w-3.5 h-3.5 text-[#062575]" /> {selectedOrder.email}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#51607F] uppercase">Delivery Address</p>
                  <p className="flex items-start gap-1.5 text-xs text-[#0B1736]">
                    <MapPin className="w-3.5 h-3.5 text-[#062575] shrink-0 mt-0.5" />
                    <span>
                      {selectedOrder.address}, {selectedOrder.city}, {selectedOrder.state}
                    </span>
                  </p>
                  {(selectedOrder.whatsappUrl || selectedOrder.mailtoUrl) && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {selectedOrder.whatsappUrl && (
                        <a
                          href={selectedOrder.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#128C7E] text-white text-[11px] font-bold hover:bg-[#075E54]"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Open WhatsApp Summary</span>
                        </a>
                      )}
                      {selectedOrder.mailtoUrl && (
                        <a
                          href={selectedOrder.mailtoUrl}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#062575] text-white text-[11px] font-bold hover:bg-[#0B38A4]"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email Summary</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-[#041B58]">
                  <span className="font-bold uppercase text-amber-800 mr-1.5">Customer Note:</span>
                  <span>{selectedOrder.notes}</span>
                </div>
              )}

              <div>
                <p className="text-xs font-bold text-[#51607F] uppercase mb-2">Ordered Products</p>
                <div className="border border-[#E3E9F4] rounded-xl divide-y divide-[#EEF2FA]">
                  {selectedOrder.items.map((it, idx) => (
                    <div key={idx} className="px-4 py-3 flex justify-between gap-3 text-xs sm:text-sm">
                      <div>
                        <p className="font-bold text-[#041B58]">{it.name}</p>
                        <p className="text-xs text-[#51607F]">
                          {it.color} · Qty: {it.quantity} × {formatNaira(it.unitPrice)}
                        </p>
                      </div>
                      <span className="font-extrabold text-[#041B58] tabular-nums">
                        {formatNaira(it.lineTotal)}
                      </span>
                    </div>
                  ))}
                  <div className="px-4 py-3 bg-[#F7F9FC] flex justify-between font-extrabold text-[#041B58]">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatNaira(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#EEF3FF] border border-[#062575]/20 space-y-3">
                <p className="text-xs font-extrabold text-[#041B58] uppercase">
                  Update Order Status
                </p>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional dispatch or status note..."
                  className="w-full h-9 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusChange(selectedOrder.orderNumber, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        selectedOrder.status === st
                          ? 'bg-[#062575] text-white'
                          : 'bg-white border border-[#D4DEEF] text-[#041B58] hover:bg-[#F6C300]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-[#51607F] uppercase mb-2">Order Timeline</p>
                  <div className="space-y-2">
                    {selectedOrder.statusHistory.map((h, i) => (
                      <div key={i} className="text-xs flex items-center justify-between gap-2 bg-[#F7F9FC] px-3 py-2 rounded-lg">
                        <div>
                          <span className="font-bold text-[#041B58]">{h.status}</span>
                          {h.note && <span className="text-[#51607F]"> — {h.note}</span>}
                        </div>
                        <span className="text-[11px] text-[#6B7A99] tabular-nums">
                          {new Date(h.at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ================= CUSTOMERS & MESSAGES SECTION =================

export function CustomersAndMessagesSection({
  onNotice,
  onChanged,
}: {
  onNotice: (msg: string) => void;
  onChanged?: () => void;
}) {
  const { adminFetch } = useAdminAuth();
  const [tab, setTab] = useState<'customers' | 'messages'>('customers');
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [custRes, msgRes] = await Promise.all([
        adminFetch('/api/admin/customers'),
        adminFetch('/api/admin/contacts'),
      ]);
      if (custRes.ok) {
        const d = await custRes.json();
        setCustomers(d.customers || []);
      }
      if (msgRes.ok) {
        const m = await msgRes.json();
        setContacts(m.contacts || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredCustomers = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const filteredContacts = useMemo(() => {
    if (!search.trim()) return contacts;
    const q = search.trim().toLowerCase();
    return contacts.filter(
      (m) =>
        m.id.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
    );
  }, [contacts, search]);

  const updateMsgStatus = async (id: string, status: 'New' | 'Replied' | 'Archived') => {
    try {
      const res = await adminFetch(`/api/admin/contacts/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const { ok, data } = await readApiJsonSafe(res);
      if (ok) {
        onNotice(`Inquiry ${id} marked as ${status}.`);
        await loadData();
        onChanged?.();
      } else {
        onNotice((typeof data.error === 'string' && data.error) || 'Could not update inquiry status.');
      }
    } catch {
      onNotice('Network error while updating inquiry status.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white p-1 rounded-xl border border-[#E3E9F4]">
          <button
            type="button"
            onClick={() => setTab('customers')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              tab === 'customers' ? 'bg-[#062575] text-white' : 'text-[#233256]'
            }`}
          >
            Customers ({customers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('messages')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold ${
              tab === 'messages' ? 'bg-[#062575] text-white' : 'text-[#233256]'
            }`}
          >
            Contact Inquiries ({contacts.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#51607F] absolute left-3 top-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, or email..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#D4DEEF] bg-white text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-[#E3E9F4] p-8 text-center text-sm text-[#51607F]">
          Loading records...
        </div>
      ) : tab === 'customers' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
            {filteredCustomers.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#51607F]">
                No customer order records yet.
              </div>
            ) : (
              <div className="divide-y divide-[#EEF2FA]">
                {filteredCustomers.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setSelectedCustomer(c)}
                    className={`w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-[#F7F9FC] transition-colors ${
                      selectedCustomer?.key === c.key ? 'bg-[#EEF3FF]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#041B58] truncate">{c.fullName}</p>
                      <p className="text-xs text-[#51607F] truncate">
                        {c.phone} &middot; {c.email}
                      </p>
                      <p className="text-xs text-[#51607F]">
                        {c.city}, {c.state}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-sm font-extrabold text-[#041B58]">
                        {formatNaira(c.totalSpent)}
                      </p>
                      <p className="text-xs text-[#062575] font-semibold">
                        {c.orderCount} order(s)
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E3E9F4] p-5">
            {selectedCustomer ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#041B58]">
                    {selectedCustomer.fullName}
                  </h3>
                  <p className="text-xs text-[#51607F] mt-0.5">{selectedCustomer.email}</p>
                  <p className="text-xs text-[#51607F] tabular-nums">
                    Phone: {selectedCustomer.phone} · WhatsApp: {selectedCustomer.whatsapp}
                  </p>
                  <p className="text-xs text-[#233256] mt-1">
                    {selectedCustomer.address}, {selectedCustomer.city}, {selectedCustomer.state}
                  </p>
                </div>
                <div className="border-t border-[#E3E9F4] pt-3 space-y-2">
                  <p className="text-xs font-bold uppercase text-[#51607F]">Order History</p>
                  {selectedCustomer.orders.map((ord) => (
                    <div
                      key={ord.orderNumber}
                      className="p-3 rounded-lg bg-[#F7F9FC] border border-[#E3E9F4] flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-mono font-bold text-[#062575]">{ord.orderNumber}</p>
                        <p className="text-[#51607F]">
                          {ord.status} · {ord.itemCount} item(s)
                        </p>
                      </div>
                      <span className="font-extrabold text-[#041B58] tabular-nums">
                        {formatNaira(ord.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#51607F]">
                Select a customer to inspect contact information and order history.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E3E9F4] divide-y divide-[#EEF2FA]">
          {filteredContacts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#51607F]">
              {contacts.length === 0
                ? 'No contact form messages yet.'
                : 'No contact inquiries match your search.'}
            </div>
          ) : (
            filteredContacts.map((msg) => (
              <div key={msg.id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#062575]">{msg.id}</span>
                    <h3 className="font-bold text-sm text-[#041B58]">
                      {msg.name} — {msg.subject}
                    </h3>
                    <p className="text-xs text-[#51607F]">
                      {msg.email} &middot; {msg.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {(['New', 'Replied', 'Archived'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateMsgStatus(msg.id, st)}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          (msg.status || 'New') === st
                            ? 'bg-[#062575] text-white'
                            : 'bg-[#F7F9FC] text-[#51607F]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#233256] bg-[#F7F9FC] p-3 rounded-lg">{msg.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
