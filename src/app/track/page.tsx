"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Check, ClipboardCheck, Home, MapPin, PackageCheck, Search, Ship, Truck } from "lucide-react";
import { Brand } from "@/components/Brand";
import { useAppStore } from "@/store/useAppStore";
import { shortDate } from "@/lib/format";
import { StatusPill } from "@/components/StatusPill";

const normalizeReference = (reference: string) => reference.trim().toUpperCase().replace(/-(\d+)$/, (_, digits: string) => `-${digits.replace(/^0+(?=\d)/, "")}`);

export default function TrackPage() {
  const data = useAppStore((state) => state.data);
  const hydrated = useAppStore((state) => state.hydrated);
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const goods = searched ? data.goods.find((item) => normalizeReference(item.reference) === normalizeReference(searched)) : undefined;
  const customer = goods ? data.customers.find((item) => item.id === goods.customerId) : undefined;
  const shipment = goods ? data.shipments.find((item) => item.goodIds.includes(goods.id)) : undefined;
  const container = shipment ? data.containers.find((item) => item.shipmentIds.includes(shipment.id)) : undefined;
  const clearance = container ? data.clearance.find((item) => item.containerId === container.id) : undefined;
  const delivery = shipment ? data.deliveries.find((item) => item.shipmentId === shipment.id) : undefined;
  const delivered = goods?.status === "Delivered" || delivery?.status === "Delivered";
  const atSea = goods?.status === "In transit" || container?.status === "At sea" || ["Arrived", "Cleared"].includes(container?.status ?? "");
  const cleared = container?.status === "Cleared" || clearance?.status === "Cleared";
  const stored = goods?.status !== "Received";
  const loaded = ["Loaded", "In transit", "Delivered"].includes(goods?.status ?? "");
  const steps = [
    { title: "Received at warehouse", text: goods ? `Received ${shortDate(goods.receivedAt)} · ${customer?.business ?? "Customer goods"}` : "Item received by the Awa Logistics team.", icon: Box, done: Boolean(goods), date: goods?.receivedAt },
    { title: "Stored and prepared", text: goods?.locationId ? `Warehouse location: ${data.locations.find((item) => item.id === goods.locationId)?.name ?? "Warehouse"}` : "Goods checked, labelled and prepared.", icon: PackageCheck, done: Boolean(goods && stored), date: goods?.history.find((item) => item.event.toLowerCase().includes("stored"))?.date },
    { title: "Loaded for shipment", text: shipment ? `${shipment.reference} · ${container?.containerNo ?? "Consolidated freight"}` : "Shipment assignment pending.", icon: Ship, done: Boolean(goods && loaded), date: goods?.history.find((item) => item.event.toLowerCase().includes("load"))?.date },
    { title: "In transit to Ghana", text: container ? `${container.vessel} · ${container.origin} to ${container.port}` : "Vessel journey will appear after loading.", icon: Ship, done: Boolean(goods && atSea), date: container?.departure },
    { title: "Customs clearance", text: clearance ? `Status: ${clearance.status}` : "Clearance documents are being prepared.", icon: ClipboardCheck, done: Boolean(goods && cleared), date: clearance?.status === "Cleared" ? container?.eta : undefined },
    { title: "Delivery complete", text: delivered ? `Received by ${delivery?.recipient ?? customer?.name ?? "the customer"}.` : "Delivery confirmation will appear when complete.", icon: Truck, done: Boolean(delivered), date: delivered ? delivery?.dispatchDate : undefined },
  ];
  const submit = (event: React.FormEvent) => { event.preventDefault(); setSearched(query.trim()); };
  return <main className="track-page"><nav className="track-nav"><Brand /><Link href="/login" className="btn btn-secondary btn-small"><Home size={13} /> Demo login</Link></nav>
    <header className="track-hero"><div className="eyebrow">Awa Logistics · Shipment tracking</div><h1>Know where your goods are.</h1><p>Enter your Awa reference number to see the latest journey update. No sign-in needed.</p>
      <form className="track-search" onSubmit={submit}><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Enter a reference, e.g. AWA-2026-0147" aria-label="Tracking reference" /><button className="btn btn-primary"><Search size={14} /> Track goods</button></form>
    </header>
    <section className="track-content">{!hydrated ? <div className="card card-pad"><div className="skeleton" style={{ width: "40%" }} /><div className="skeleton" style={{ width: "100%", marginTop: 15 }} /></div> : goods ? <article className="card track-card">
      <div className="track-card-head"><div><div className="eyebrow">Goods reference</div><h2>{goods.reference}</h2><p>{goods.description} · {goods.quantity} piece{goods.quantity === 1 ? "" : "s"}</p></div><StatusPill value={goods.status} /></div>
      <div className="track-route"><div><span className="eyebrow">Origin</span><strong>{shipment?.origin ?? "Warehouse"}</strong><small>{customer?.business ?? "Awa Logistics"}</small></div><div className="track-route-arrow"><ArrowRight size={17} /></div><div><span className="eyebrow">Destination</span><strong>{container?.port ?? shipment?.destination ?? "Ghana"}</strong><small>{customer?.address ?? "Ghana"}</small></div></div>
      <div className="callout"><MapPin size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 5 }} />{container ? `Container ${container.containerNo} · ETA ${shortDate(container.eta)}` : "Your goods are being prepared for shipment."}</div>
      <div className="tracking-timeline">{steps.map(({ title, text, icon: Icon, done, date }) => <div className={`tracking-step${done ? " complete" : ""}`} key={title}><span className="tracking-icon">{done ? <Check size={13} /> : <Icon size={12} />}</span><div><strong>{title}</strong><p>{text}{date ? ` · ${shortDate(date)}` : ""}</p></div></div>)}</div>
    </article> : searched ? <div className="card empty-state"><div className="empty-icon"><Search size={19} /></div><h3>{data.goods.length ? "Reference not found" : "No tracking records yet"}</h3><p>Check the reference and try again. Demo reference: <strong>AWA-2026-0147</strong>.</p></div> : <div className="card card-pad"><div className="section-title"><div><h2>Track a real-time demo story</h2><p>Try reference AWA-2026-0147 to see the complete sample journey.</p></div><PackageCheck size={18} color="#228eaa" /></div><div className="callout">This public lookup reads only the demo records saved in this browser. It does not require a login.</div></div>}</section>
    <footer className="track-footer">Awa Logistics · Tema & Takoradi, Ghana<br />Prepared by Nosyra Digital</footer>
  </main>;
}
