"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, Box, ClipboardCheck, MapPin, PackageCheck, Ship, Truck, Users, Warehouse } from "lucide-react";
import type { Role } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { formatGHS, shortDate } from "@/lib/format";
import { StatusPill } from "@/components/StatusPill";

const shortcuts: { page: string; title: string; description: string; icon: typeof Box; roles: Role[] }[] = [
  { page: "goods", title: "Receive goods", description: "Add a new warehouse arrival", icon: Box, roles: ["Admin", "Warehouse"] },
  { page: "shipments", title: "Create shipment", description: "Consolidate goods for export", icon: Ship, roles: ["Admin", "Shipping"] },
  { page: "clearance", title: "Review clearance", description: "Update customs documents", icon: ClipboardCheck, roles: ["Admin", "Clearance"] },
  { page: "deliveries", title: "Dispatch delivery", description: "Assign a driver and vehicle", icon: Truck, roles: ["Admin", "Delivery"] },
  { page: "customers", title: "Add customer", description: "Maintain customer details", icon: Users, roles: ["Admin", "Warehouse", "Shipping"] },
  { page: "locations", title: "Warehouse map", description: "Check zones and shelf space", icon: Warehouse, roles: ["Admin", "Warehouse"] },
];
const monthLabel = (date: Date) => new Intl.DateTimeFormat("en", { month: "short" }).format(date);

export function DashboardHome({ onNavigate }: { onNavigate: (page: string) => void }) {
  const data = useAppStore((state) => state.data);
  const role = useAppStore((state) => state.role);
  const goodsInWarehouse = data.goods.filter((item) => item.status === "Received" || item.status === "Stored").length;
  const containersAtSea = data.containers.filter((item) => item.status === "At sea").length;
  const inClearance = data.clearance.filter((item) => item.status !== "Cleared").length;
  const today = new Date().toISOString().slice(0, 10);
  const deliveriesToday = data.deliveries.filter((item) => item.dispatchDate.slice(0, 10) === today && item.status !== "Cancelled").length;
  const chartData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(); date.setMonth(date.getMonth() - (5 - index));
    const month = date.getMonth(); const year = date.getFullYear();
    return { month: monthLabel(date), shipments: data.shipments.filter((item) => { const created = new Date(item.createdAt); return created.getMonth() === month && created.getFullYear() === year; }).length };
  });
  const adminCards = [
    { label: "Goods in warehouse", value: goodsInWarehouse, helper: `${data.goods.length} goods records total`, icon: Box },
    { label: "Containers at sea", value: containersAtSea, helper: `${data.containers.length} active container records`, icon: Ship },
    { label: "In clearance", value: inClearance, helper: "Awaiting customs release", icon: ClipboardCheck },
    { label: "Deliveries today", value: deliveriesToday, helper: `${data.deliveries.filter((item) => item.status === "Scheduled").length} scheduled overall`, icon: Truck },
  ];
  const roleCards = role === "Warehouse" ? [
    { label: "Goods in warehouse", value: goodsInWarehouse, helper: "Received and stored", icon: Box },
    { label: "Needs receiving", value: data.goods.filter((item) => item.status === "Received").length, helper: "Check condition and location", icon: PackageCheck },
    { label: "Warehouse locations", value: data.locations.length, helper: `${data.goods.filter((item) => item.locationId).length} items placed`, icon: Warehouse },
    { label: "Customers", value: data.customers.length, helper: "Customer accounts", icon: Users },
  ] : role === "Shipping" ? [
    { label: "Open shipments", value: data.shipments.filter((item) => !["Delivered", "Draft"].includes(item.status)).length, helper: `${data.shipments.length} shipment records`, icon: Ship },
    { label: "Containers at sea", value: containersAtSea, helper: "Current vessel movements", icon: Box },
    { label: "Ready to load", value: data.shipments.filter((item) => item.status === "Ready").length, helper: "Shipments awaiting load", icon: PackageCheck },
    { label: "Port calls", value: new Set(data.containers.map((item) => item.port)).size, helper: "Tema and Takoradi", icon: MapPin },
  ] : role === "Clearance" ? [
    { label: "In clearance", value: inClearance, helper: "Awaiting customs release", icon: ClipboardCheck },
    { label: "Under inspection", value: data.clearance.filter((item) => item.status === "Under inspection").length, helper: "Inspection in progress", icon: PackageCheck },
    { label: "Held", value: data.clearance.filter((item) => item.status === "Held").length, helper: "Needs follow-up", icon: Box },
    { label: "Cleared", value: data.clearance.filter((item) => item.status === "Cleared").length, helper: "Released by customs", icon: Ship },
  ] : role === "Delivery" ? [
    { label: "Deliveries today", value: deliveriesToday, helper: "Dispatches scheduled today", icon: Truck },
    { label: "Scheduled", value: data.deliveries.filter((item) => item.status === "Scheduled").length, helper: "Ready for assignment", icon: ClipboardCheck },
    { label: "Drivers available", value: data.drivers.filter((item) => item.status === "Available").length, helper: `${data.drivers.length} driver records`, icon: Users },
    { label: "Delivery value", value: formatGHS(data.deliveries.reduce((sum, item) => sum + item.costGHS, 0)), helper: "GH¢ across demo dispatches", icon: PackageCheck },
  ] : adminCards;
  const visibleShortcuts = shortcuts.filter((item) => item.roles.includes(role));
  const recent = role === "Admin" ? [...data.audit].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5) : [];
  return <>
    <div className="page-heading"><div><div className="eyebrow">Saturday, 28 November 2026 · Ghana operations</div><h1>Operations overview</h1><p>A clear view of goods, shipments and delivery activity across your workspace.</p></div><div className="heading-actions"><span className="role-badge">{role} workspace</span></div></div>
    <div className="stats-grid" data-tour="metrics">{roleCards.map(({ label, value, helper, icon: Icon }) => <div className="card stat-card" key={label}><span className="stat-icon"><Icon size={17} /></span><div className="stat-label">{label}</div><div className="stat-number">{value}</div><div className="stat-foot"><span className="online-dot" />{helper}</div></div>)}</div>
    {role === "Admin" || role === "Shipping" ? <div className={role === "Shipping" ? "overview-grid shipping-overview" : "overview-grid"}><section className="card card-pad chart-card" data-tour="shipment-chart"><div className="section-title"><div><h2>Shipments per month</h2><p>Live count based on shipment records</p></div><div className="chart-legend"><span><i className="legend-dot" style={{ background: "#22c5e8" }} /> Shipments</span></div></div>
      <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf2f5" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8494a1", fontSize: 10 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8494a1", fontSize: 9 }} /><Tooltip cursor={{ fill: "#eef9fc" }} contentStyle={{ borderRadius: 9, border: "1px solid #e2ebf0", fontSize: 11 }} /><Bar dataKey="shipments" fill="#22c5e8" radius={[5, 5, 0, 0]} maxBarSize={34} /></BarChart></ResponsiveContainer></div></section>
      {role === "Admin" && <section className="card card-pad"><div className="section-title"><div><h2>Recent activity</h2><p>Latest workspace updates</p></div><button className="btn btn-quiet btn-small" onClick={() => onNavigate("audit")}>View all <ArrowRight size={12} /></button></div><div className="activity-list">{recent.map((item) => <div className="activity-row" key={item.id}><span className="activity-dot" /><div style={{ flex: 1 }}><strong>{item.summary}</strong><p>{item.actor} · {item.entity}</p></div><time>{shortDate(item.createdAt)}</time></div>)}</div></section>}</div> : <section className="card card-pad" style={{ marginBottom: 15 }}><div className="section-title"><div><h2>Operational watchlist</h2><p>Current items that may need your attention</p></div></div><div className="activity-list">{(role === "Warehouse" ? data.goods.filter((item) => item.status === "Received").slice(0, 3).map((item) => ({ id: item.id, summary: `${item.reference} awaiting location`, actor: data.customers.find((customer) => customer.id === item.customerId)?.name ?? "Customer", entity: "Goods", createdAt: item.receivedAt })) : role === "Clearance" ? data.clearance.filter((item) => item.status !== "Cleared").slice(0, 3).map((item) => ({ id: item.id, summary: `${data.containers.find((container) => container.id === item.containerId)?.containerNo ?? "Container"} · ${item.status}`, actor: item.notes, entity: "Clearance", createdAt: new Date().toISOString() })) : data.deliveries.filter((item) => item.status === "Scheduled" || item.status === "Dispatched").slice(0, 3).map((item) => ({ id: item.id, summary: `${item.reference} · ${item.status}`, actor: data.customers.find((customer) => customer.id === item.customerId)?.name ?? "Customer", entity: "Delivery", createdAt: item.dispatchDate }))).map((item) => <div className="activity-row" key={item.id}><span className="activity-dot" /><div style={{ flex: 1 }}><strong>{item.summary}</strong><p>{item.actor}</p></div><StatusPill value={item.entity} /></div>)}</div></section>}
    <section><div className="section-title"><div><h2>Quick actions</h2><p>Jump to the work you do most often</p></div></div><div className="quick-grid">{visibleShortcuts.map(({ page, title, description, icon: Icon }) => <button className="quick-link" key={page} onClick={() => onNavigate(page)}><span className="quick-icon"><Icon size={17} /></span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={13} style={{ marginLeft: "auto", color: "#91a0aa" }} /></button>)}</div></section>
  </>;
}
