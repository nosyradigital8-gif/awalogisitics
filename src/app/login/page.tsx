"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Box, ClipboardCheck, Headset, ShieldCheck, Ship, Truck, Warehouse } from "lucide-react";
import { Brand } from "@/components/Brand";
import { useAppStore } from "@/store/useAppStore";
import type { Role } from "@/types";

const roleCards: { role: Role; title: string; description: string; icon: typeof ShieldCheck }[] = [
  { role: "Admin", title: "Administrator", description: "Full access to every workspace", icon: ShieldCheck },
  { role: "Warehouse", title: "Warehouse team", description: "Receiving, goods and locations", icon: Warehouse },
  { role: "Shipping", title: "Shipping team", description: "Shipments, containers and customers", icon: Ship },
  { role: "Clearance", title: "Clearance team", description: "Customs status and documents", icon: ClipboardCheck },
  { role: "Delivery", title: "Delivery team", description: "Dispatches, drivers and vehicles", icon: Truck },
  { role: "Customer", title: "Customer portal", description: "View your own goods and progress", icon: Box },
];
export default function LoginPage() {
  const login = useAppStore((state) => state.login);
  const router = useRouter();
  const enter = (role: Role) => { login(role, "cust-001"); router.replace("/dashboard"); };
  return <main className="login-page">
    <section className="login-brand-panel"><div><Brand light /></div>
      <div className="login-copy"><div className="eyebrow">Ghana · Logistics operations</div><h1>Every shipment,<br />in clear view.</h1><p>A calm, connected workspace for goods receiving, warehouse movements, clearance and delivery—built around the way Awa Logistics works.</p>
        <div className="login-feature"><ShieldCheck size={16} /> Demo data only. Your changes stay in this browser.</div>
        <div className="login-feature"><Headset size={16} /> Prepared for Awa Logistics by Nosyra Digital.</div>
      </div><div className="login-footer">© 2026 Awa Logistics · Operations demo</div>
    </section>
    <section className="login-main"><div className="login-content"><div className="eyebrow">Select a demo role</div><h2>Choose your workspace</h2><p>One click to enter. No password or account setup required.</p>
      <div className="role-grid">{roleCards.map(({ role, title, description, icon: Icon }) => <button key={role} className="role-card" onClick={() => enter(role)}>
        <span className="role-card-icon"><Icon size={17} /></span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={14} color="#91a1ad" />
      </button>)}</div>
      <div className="login-note">This is a sample workspace. Records you create, edit or delete are stored in local browser storage and will remain after a refresh. Use Settings to reset the demo.</div>
      <div className="login-links"><a href="/track">Track a shipment without signing in</a><span>Prepared by Nosyra Digital</span></div>
    </div></section>
  </main>;
}
