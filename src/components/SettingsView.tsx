"use client";

import { useState } from "react";
import { RotateCcw, Save, ShieldCheck, UserRoundCog } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { ROLES, type Role } from "@/types";
import { notify } from "@/lib/toast";
import { ConfirmDialog } from "@/components/Modal";

export function SettingsView() {
  const data = useAppStore((state) => state.data);
  const role = useAppStore((state) => state.role);
  const customerId = useAppStore((state) => state.currentCustomerId);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const resetDemoData = useAppStore((state) => state.resetDemoData);
  const login = useAppStore((state) => state.login);
  const [company, setCompany] = useState(data.settings);
  const [selectedRole, setSelectedRole] = useState<Role>(role);
  const [selectedCustomer, setSelectedCustomer] = useState(customerId);
  const [showReset, setShowReset] = useState(false);
  const saveCompany = (event: React.FormEvent) => { event.preventDefault(); updateSettings(company); notify("Company details saved."); };
  const changeRole = () => { login(selectedRole, selectedCustomer); notify(`Switched to the ${selectedRole} demo role.`); };
  return <>
    <div className="page-heading"><div><div className="eyebrow">Workspace / Settings</div><h1>Settings</h1><p>Manage company details, switch demo roles or restore the original sample story.</p></div></div>
    <div className="overview-grid"><section className="card card-pad"><div className="section-title"><div><h2>Company details</h2><p>Shown in the demo workspace</p></div><ShieldCheck size={17} color="#258ba6" /></div>
      <form className="form-grid" onSubmit={saveCompany}>
        <label className="form-field"><span className="form-label">Company name</span><input className="form-control" value={company.companyName} onChange={(event) => setCompany({ ...company, companyName: event.target.value })} disabled={role !== "Admin"} /></label>
        <label className="form-field"><span className="form-label">Support email</span><input type="email" className="form-control" value={company.email} onChange={(event) => setCompany({ ...company, email: event.target.value })} disabled={role !== "Admin"} /></label>
        <label className="form-field"><span className="form-label">Phone</span><input className="form-control" value={company.phone} onChange={(event) => setCompany({ ...company, phone: event.target.value })} disabled={role !== "Admin"} /></label>
        <label className="form-field"><span className="form-label">Support hours</span><input className="form-control" value={company.supportHours} onChange={(event) => setCompany({ ...company, supportHours: event.target.value })} disabled={role !== "Admin"} /></label>
        <label className="form-field full"><span className="form-label">Address</span><textarea className="form-control" value={company.address} onChange={(event) => setCompany({ ...company, address: event.target.value })} disabled={role !== "Admin"} /></label>
        <div className="form-field full">{role === "Admin" ? <button className="btn btn-primary" type="submit"><Save size={14} /> Save company details</button> : <div className="callout">Company details can only be edited in the Admin role.</div>}</div>
      </form>
    </section>
    <section className="card card-pad"><div className="section-title"><div><h2>Switch demo role</h2><p>Explore menus and permissions as another user</p></div><UserRoundCog size={17} color="#258ba6" /></div>
      <label className="form-field"><span className="form-label">Demo role</span><select className="form-control" value={selectedRole} onChange={(event) => setSelectedRole(event.target.value as Role)}>{ROLES.map((item) => <option key={item}>{item}</option>)}</select></label>
      {selectedRole === "Customer" && <label className="form-field" style={{ marginTop: 13 }}><span className="form-label">Customer profile</span><select className="form-control" value={selectedCustomer} onChange={(event) => setSelectedCustomer(event.target.value)}>{data.customers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.business}</option>)}</select></label>}
      <button className="btn btn-secondary" style={{ marginTop: 15 }} onClick={changeRole}>Switch to {selectedRole}</button>
      <div className="callout" style={{ marginTop: 18 }}>Role changes only affect the current demo session. Each role sees a different set of sections and actions.</div>
    </section></div>
    <section className="card card-pad" style={{ marginTop: 15 }}><div className="section-title"><div><h2>Reset demo data</h2><p>Restore the original sample records and the Ama Mensah delivery story.</p></div><RotateCcw size={17} color="#b27a21" /></div>
      <div className="callout warning">Reset replaces browser-stored edits with the original sample data. This cannot be undone.</div><button className="btn btn-danger" style={{ marginTop: 14 }} onClick={() => setShowReset(true)}><RotateCcw size={14} /> Reset demo data</button>
    </section>
    {showReset && <ConfirmDialog title="Reset all demo data?" body="This will replace all locally saved customer, goods, shipment, delivery, staff, message and settings changes with the original seed data." confirmLabel="Reset demo data" onCancel={() => setShowReset(false)} onConfirm={() => { resetDemoData(); setCompany(useAppStore.getState().data.settings); setShowReset(false); notify("Demo data restored to the original sample story."); }} />}
  </>;
}
