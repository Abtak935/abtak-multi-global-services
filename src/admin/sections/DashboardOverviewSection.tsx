import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Flame,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import type { DashboardStats } from '../../../shared/types';
import { formatNaira } from '../../utils/format';

export function DashboardOverviewSection({
  stats,
  loading,
  onNavigateTab,
}: {
  stats: DashboardStats | null;
  loading: boolean;
  onNavigateTab: (tab: string) => void;
}) {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-white border border-[#E3E9F4] animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-xl bg-white border border-[#E3E9F4] animate-pulse" />
          <div className="h-72 rounded-xl bg-white border border-[#E3E9F4] animate-pulse" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Products',
      value: stats.totalProducts.toLocaleString(),
      sub: `${stats.publishedProducts} published live`,
      icon: Package,
      tab: 'products',
      tone: 'text-[#062575] bg-[#EEF3FF]',
    },
    {
      label: 'Total Revenue',
      value: formatNaira(stats.totalRevenue),
      sub: 'Verified non-cancelled orders',
      icon: DollarSign,
      tab: 'orders',
      tone: 'text-[#041B58] bg-[#F6C300]/25',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      sub: `${stats.totalMessages} contact inquiries`,
      icon: ShoppingBag,
      tab: 'orders',
      tone: 'text-[#062575] bg-[#EEF3FF]',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders.toLocaleString(),
      sub: 'Awaiting fulfillment or WhatsApp',
      icon: Clock,
      tab: 'orders',
      tone: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Completed Orders',
      value: stats.completedOrders.toLocaleString(),
      sub: 'Confirmed & delivered orders',
      icon: CheckCircle2,
      tab: 'orders',
      tone: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers.toLocaleString(),
      sub: 'Unique order customers',
      icon: Users,
      tab: 'customers',
      tone: 'text-[#062575] bg-[#EEF3FF]',
    },
    {
      label: 'Out of Stock',
      value: stats.outOfStockProducts.toLocaleString(),
      sub: stats.outOfStockProducts > 0 ? 'Requires restock attention' : 'All items stocked',
      icon: AlertTriangle,
      tab: 'products',
      tone: stats.outOfStockProducts > 0 ? 'text-red-700 bg-red-50' : 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Active Promotions',
      value: stats.activePromotions.toLocaleString(),
      sub: 'Currently running live campaigns',
      icon: Flame,
      tab: 'promotions',
      tone: 'text-[#041B58] bg-[#F6C300]/25',
    },
  ];

  const maxMonthly = Math.max(1, ...stats.monthlyRevenue.map((m) => m.revenue));
  const maxWeekly = Math.max(1, ...stats.weeklySales.map((w) => Math.max(w.revenue, w.orders)));

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="text-left bg-white rounded-xl border border-[#E3E9F4] hover:border-[#062575]/40 p-5 transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#51607F]">{card.label}</p>
                <p className="font-display text-2xl font-extrabold text-[#041B58] mt-1 tabular-nums truncate">
                  {card.value}
                </p>
                <p className="text-[11px] text-[#51607F] mt-1">{card.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Revenue & Sales Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue Interactive Chart */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#041B58]">
                Monthly Revenue Overview
              </h2>
              <p className="text-xs text-[#51607F]">
                Calculated directly from stored storefront orders (6-month window)
              </p>
            </div>
            {hoveredMonth !== null && stats.monthlyRevenue[hoveredMonth] && (
              <div className="text-right tabular-nums">
                <p className="text-xs font-bold text-[#062575]">
                  {stats.monthlyRevenue[hoveredMonth].label}
                </p>
                <p className="text-sm font-extrabold text-[#041B58]">
                  {formatNaira(stats.monthlyRevenue[hoveredMonth].revenue)} ·{' '}
                  {stats.monthlyRevenue[hoveredMonth].orders} order(s)
                </p>
              </div>
            )}
          </div>

          <div className="h-52 flex items-end gap-2 sm:gap-4 pt-4 border-b border-[#E3E9F4] pb-2">
            {stats.monthlyRevenue.map((m, idx) => {
              const pct = Math.max(4, Math.round((m.revenue / maxMonthly) * 100));
              const isHovered = hoveredMonth === idx;
              return (
                <button
                  key={m.label}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(idx)}
                  onFocus={() => setHoveredMonth(idx)}
                  onClick={() => setHoveredMonth(idx)}
                  className="flex-1 flex flex-col items-center justify-end h-full group focus:outline-none"
                >
                  <span className="text-[10px] font-bold text-[#51607F] mb-1 tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                    {m.orders}
                  </span>
                  <div
                    className={`w-full max-w-[44px] rounded-t-lg transition-all duration-200 ${
                      isHovered
                        ? 'bg-[#F6C300]'
                        : m.revenue > 0
                        ? 'bg-[#062575]'
                        : 'bg-[#E3E9F4]'
                    }`}
                    style={{ height: `${m.revenue > 0 ? pct : 6}%` }}
                  />
                  <span className="text-xs font-semibold text-[#51607F] mt-2">{m.label}</span>
                </button>
              );
            })}
          </div>
          {stats.totalOrders === 0 && (
            <p className="text-xs text-[#51607F] mt-3">
              No customer orders recorded yet — bars populate automatically as customers check out.
            </p>
          )}
        </div>

        {/* Weekly Sales Performance */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E3E9F4] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#041B58]">
                Weekly Sales Performance
              </h2>
              <p className="text-xs text-[#51607F]">Last 7 days live order activity</p>
            </div>
            {hoveredDay !== null && stats.weeklySales[hoveredDay] && (
              <span className="text-xs font-bold text-[#062575] tabular-nums">
                {stats.weeklySales[hoveredDay].label}:{' '}
                {formatNaira(stats.weeklySales[hoveredDay].revenue)}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {stats.weeklySales.map((day, idx) => {
              const barPct =
                day.revenue > 0 ? Math.max(6, Math.round((day.revenue / maxWeekly) * 100)) : 0;
              return (
                <div
                  key={day.label + idx}
                  onMouseEnter={() => setHoveredDay(idx)}
                  className="grid grid-cols-12 items-center gap-2 text-xs"
                >
                  <span className="col-span-2 font-semibold text-[#233256]">{day.label}</span>
                  <div className="col-span-6 h-3 rounded-full bg-[#F7F9FC] border border-[#E3E9F4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#062575] to-[#F6C300]"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="col-span-4 text-right font-bold text-[#041B58] tabular-nums">
                    {formatNaira(day.revenue)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tables Row: Recent Orders + Best Sellers + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E3E9F4] flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-[#041B58]">Recent Orders</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-bold text-[#062575] hover:underline"
            >
              Manage All Orders
            </button>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#51607F]">
              No customer orders have been placed yet. New storefront orders will appear here immediately.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F7F9FC] text-[11px] font-bold uppercase text-[#51607F] border-b border-[#E3E9F4]">
                  <tr>
                    <th className="px-4 py-3">Order Ref</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2FA]">
                  {stats.recentOrders.map((ord) => (
                    <tr key={ord.orderNumber} className="hover:bg-[#F7F9FC]">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#062575] whitespace-nowrap">
                        {ord.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0B1736]">{ord.fullName}</p>
                        <p className="text-xs text-[#51607F]">{ord.city}, {ord.state}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#233256]">
                        {ord.status}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#041B58] tabular-nums whitespace-nowrap">
                        {formatNaira(ord.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Best Selling Products & Activity Feed */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E3E9F4] flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-[#041B58]">
                Best-Selling Products
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('products')}
                className="text-xs font-bold text-[#062575] hover:underline"
              >
                View Products
              </button>
            </div>
            {stats.bestSellingProducts.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#51607F]">
                Product sales rankings appear here once orders are submitted.
              </div>
            ) : (
              <div className="divide-y divide-[#EEF2FA]">
                {stats.bestSellingProducts.map((p) => (
                  <div key={p.productId} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B1736] truncate">{p.name}</p>
                      <p className="text-xs text-[#51607F]">
                        {p.brand} &middot; {p.unitsSold} unit(s) sold
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#041B58] tabular-nums shrink-0">
                      {formatNaira(p.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#E3E9F4] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E3E9F4] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#062575]" />
                <h2 className="font-display text-base font-extrabold text-[#041B58]">
                  Recent Activity
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('activity')}
                className="text-xs font-bold text-[#062575] hover:underline"
              >
                Full Log
              </button>
            </div>
            {stats.recentActivities.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#51607F]">
                Admin updates and storefront activities will appear here.
              </div>
            ) : (
              <div className="divide-y divide-[#EEF2FA] max-h-60 overflow-y-auto">
                {stats.recentActivities.slice(0, 6).map((act) => (
                  <div key={act.id} className="px-5 py-3 text-xs">
                    <p className="font-bold text-[#041B58]">{act.action}</p>
                    <p className="text-[#51607F] mt-0.5">{act.detail}</p>
                    <p className="text-[11px] text-[#6B7A99] mt-0.5 tabular-nums">
                      {new Date(act.at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
