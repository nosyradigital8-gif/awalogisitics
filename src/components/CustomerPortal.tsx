"use client";

import { ArrowRight, Box, CalendarDays, FileText, MapPin, Ship } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { shortDate } from "@/lib/format";
import { StatusPill } from "@/components/StatusPill";

export function CustomerPortal() {
  const data = useAppStore((state) => state.data);
  const customerId = useAppStore((state) => state.currentCustomerId);
  const customer = data.customers.find((item) => item.id === customerId);
  if (!customer) return <div className="empty-state"><Box size={24} /><h3>No customer profile is available</h3></div>;
  const goods = data.goods.filter((item) => item.customerId === customer.id);
  const shipments = data.shipments.filter((item) => item.customerIds.includes(customer.id));
  const shipmentIds = shipments.map((item) => item.id);
  const containerIds = data.containers.filter((item) => item.shipmentIds.some((id) => shipmentIds.includes(id))).map((item) => item.id);
  const docs = data.clearance.filter((item) => containerIds.includes(item.containerId)).flatMap((item) => item.documents).filter((item) => item.sharedCustomerIds?.includes(customer.id));
  const timeline = goods.flatMap((item) => item.history.map((event) => ({ ...event, reference: item.reference }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  return <>
    <div className="page-heading"><div><div className="eyebrow">Customer portal · Read only</div><h1>Hello, {customer.name.split(" ")[0]}</h1><p>Your goods, shipment progress and selected documents—kept together in one place.</p></div><span className="role-badge">Customer view</span></div>
    <div className="customer-summary"><div className="summary-chip"><span>Goods in your account</span><strong>{goods.length}</strong></div><div className="summary-chip"><span>Shipments</span><strong>{shipments.length}</strong></div><div className="summary-chip"><span>Deliveries complete</span><strong>{goods.filter((item) => item.status === "Delivered").length}</strong></div></div>
    <div className="overview-grid"><section className="card card-pad"><div className="section-title"><div><h2>Your goods</h2><p>Latest receiving and delivery status</p></div><Box size={16} color="#258ba6" /></div>
      {goods.length === 0 ? <div className="empty-state"><h3>No goods linked yet</h3><p>Your warehouse team will add items here once they are received.</p></div> : <div className="activity-list">{goods.map((item) => <div className="activity-row" key={item.id}><span className="activity-dot" /><div style={{ flex: 1 }}><strong>{item.reference} · {item.description}</strong><p>{item.quantity} piece{item.quantity === 1 ? "" : "s"} · received {shortDate(item.receivedAt)}</p></div><StatusPill value={item.status} /></div>)}</div>}
    </section><section className="card card-pad"><div className="section-title"><div><h2>Shipment progress</h2><p>Your active and completed consignments</p></div><Ship size={16} color="#258ba6" /></div>
      {shipments.length === 0 ? <div className="empty-state"><h3>No shipments yet</h3><p>Shipment updates will appear here when your goods are grouped.</p></div> : <div className="activity-list">{shipments.map((item) => <div className="activity-row" key={item.id}><span className="activity-dot" /><div style={{ flex: 1 }}><strong>{item.reference}</strong><p>{item.origin} <ArrowRight size={10} style={{ display: "inline", verticalAlign: "middle" }} /> {item.destination} · {shortDate(item.createdAt)}</p></div><StatusPill value={item.status} /></div>)}</div>}
    </section></div>
    <div className="overview-grid"><section className="card card-pad"><div className="section-title"><div><h2>Journey updates</h2><p>Recent progress for your items</p></div><CalendarDays size={16} color="#258ba6" /></div>
      {timeline.length === 0 ? <p className="form-help">No updates yet.</p> : <div className="history-list">{timeline.map((item) => <div className="history-item" key={item.id}><span className="history-mark" /><div><strong>{item.event} · {item.reference}</strong><p>{shortDate(item.date)}{item.location ? ` · ${item.location}` : ""}{item.note ? ` · ${item.note}` : ""}</p></div></div>)}</div>}
    </section><section className="card card-pad"><div className="section-title"><div><h2>Shared documents</h2><p>Selected clearance files for your shipments</p></div><FileText size={16} color="#258ba6" /></div>
      {docs.length === 0 ? <p className="form-help">No documents have been shared yet.</p> : <div>{docs.map((doc) => <div key={doc.id} className="file-chip"><FileText size={12} />{doc.name}{doc.previewUrl && <a href={doc.previewUrl} target="_blank" rel="noreferrer" aria-label={`Open ${doc.name}`}>Open</a>}</div>)}</div>}
      <div className="callout" style={{ marginTop: 15 }}><MapPin size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 5 }} />For a public tracking link, use the Track tab or enter a reference at <a href="/track"><strong>/track</strong></a>.</div>
    </section></div>
  </>;
}
