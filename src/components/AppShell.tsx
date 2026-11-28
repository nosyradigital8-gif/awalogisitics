"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, Bell, Box, BriefcaseBusiness, ChevronDown, CircleHelp, ClipboardCheck, FileText, LayoutDashboard, LogOut, Menu, MessageSquareText, PackageCheck, Play, Search, Settings, Ship, Truck, UserRound, Users, Warehouse, X } from "lucide-react";
import { Brand } from "@/components/Brand";
import { DashboardHome } from "@/components/DashboardHome";
import { EntityManager } from "@/components/EntityManager";
import { SettingsView } from "@/components/SettingsView";
import { CustomerPortal } from "@/components/CustomerPortal";
import { useAppStore } from "@/store/useAppStore";
import { canViewEntity, roleLabel } from "@/lib/permissions";
import { ENTITY_LABELS, type EntityKey, type Role } from "@/types";
import { shortDate } from "@/lib/format";

const iconMap = {
  overview: LayoutDashboard, portal: LayoutDashboard, customers: Users, goods: Box, locations: Warehouse,
  shipments: Ship, containers: BriefcaseBusiness, clearance: ClipboardCheck, deliveries: Truck, drivers: UserRound,
  vehicles: PackageCheck, staff: Users, templates: FileText, messages: MessageSquareText, audit: Activity, settings: Settings,
} as const;
type Page = EntityKey | "overview" | "portal" | "settings";
const operations: { key: Page; label: string }[] = [
  { key: "overview", label: "Overview" }, { key: "customers", label: "Customers" }, { key: "goods", label: "Goods" },
  { key: "locations", label: "Warehouse locations" }, { key: "shipments", label: "Shipments" }, { key: "containers", label: "Containers" },
  { key: "clearance", label: "Clearance" }, { key: "deliveries", label: "Deliveries" }, { key: "drivers", label: "Drivers" },
  { key: "vehicles", label: "Vehicles" }, { key: "staff", label: "Staff and roles" }, { key: "messages", label: "Messages" },
  { key: "templates", label: "Message templates" }, { key: "audit", label: "Audit log" }, { key: "settings", label: "Settings" },
];
const mobileTabs: Record<Role, { key: string; label: string; icon: typeof LayoutDashboard }[]> = {
  Admin: [{ key: "overview", label: "Home", icon: LayoutDashboard }, { key: "goods", label: "Goods", icon: Box }, { key: "shipments", label: "Shipments", icon: Ship }, { key: "deliveries", label: "Deliveries", icon: Truck }, { key: "more", label: "More", icon: Menu }],
  Warehouse: [{ key: "overview", label: "Home", icon: LayoutDashboard }, { key: "goods", label: "Goods", icon: Box }, { key: "locations", label: "Locations", icon: Warehouse }, { key: "customers", label: "Customers", icon: Users }, { key: "more", label: "More", icon: Menu }],
  Shipping: [{ key: "overview", label: "Home", icon: LayoutDashboard }, { key: "shipments", label: "Shipments", icon: Ship }, { key: "containers", label: "Containers", icon: BriefcaseBusiness }, { key: "customers", label: "Customers", icon: Users }, { key: "more", label: "More", icon: Menu }],
  Clearance: [{ key: "overview", label: "Home", icon: LayoutDashboard }, { key: "containers", label: "Containers", icon: BriefcaseBusiness }, { key: "clearance", label: "Clearance", icon: ClipboardCheck }, { key: "shipments", label: "Shipments", icon: Ship }, { key: "more", label: "More", icon: Menu }],
  Delivery: [{ key: "overview", label: "Home", icon: LayoutDashboard }, { key: "deliveries", label: "Deliveries", icon: Truck }, { key: "drivers", label: "Drivers", icon: UserRound }, { key: "vehicles", label: "Vehicles", icon: PackageCheck }, { key: "more", label: "More", icon: Menu }],
  Customer: [{ key: "portal", label: "Home", icon: LayoutDashboard }, { key: "goods", label: "Goods", icon: Box }, { key: "shipments", label: "Shipments", icon: Ship }, { key: "track", label: "Track", icon: Search }, { key: "more", label: "More", icon: Menu }],
};
const tourSteps = [
  { title: "Your operations overview", text: "These live cards summarise warehouse goods, containers, clearance and deliveries. They update whenever you change a record.", page: "overview" as Page, target: "metrics" },
  { title: "Follow every item", text: "Goods have their own reference, condition, warehouse location and movement history, so the team can see what happened and when.", page: "goods" as Page, target: "records" },
  { title: "Group goods into shipments", text: "Add goods from more than one customer to a shipment, then connect that shipment to a container.", page: "shipments" as Page, target: "list-tools" },
  { title: "Know where the container is", text: "Move the status through Loaded, At sea, Arrived and Cleared, attach clearance documents, and download a manifest.", page: "containers" as Page, target: "records" },
  { title: "Close the loop with delivery", text: "Assign a driver and vehicle, then record the recipient and delivery notes when the goods arrive.", page: "deliveries" as Page, target: "new-record" },
  { title: "Try different workspaces", text: "Settings lets you switch demo roles, update the company card and reset everything to the original sample story.", page: "settings" as Page, target: "main-settings" },
];

function Icon({ page, size = 17 }: { page: string; size?: number }) {
  const Component = iconMap[page as keyof typeof iconMap] ?? CircleHelp;
  return <Component size={size} />;
}
export function AppShell() {
  const router = useRouter();
  const data = useAppStore((state) => state.data);
  const role = useAppStore((state) => state.role);
  const signedIn = useAppStore((state) => state.signedIn);
  const hydrated = useAppStore((state) => state.hydrated);
  const logout = useAppStore((state) => state.logout);
  const currentCustomerId = useAppStore((state) => state.currentCustomerId);
  const [page, setPage] = useState<Page>("overview");
  const [tabletOpen, setTabletOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [searchTarget, setSearchTarget] = useState<{ entity: EntityKey; query: string } | null>(null);
  const canOpen = (target: Page) => target === "portal" ? role === "Customer" : role === "Customer" ? target !== "overview" && target !== "settings" && canViewEntity(role, target as EntityKey) : target === "overview" || target === "settings" || canViewEntity(role, target as EntityKey);
  const visibleNav = useMemo<{ key: Page; label: string }[]>(() => role === "Customer"
    ? [{ key: "portal", label: "Customer portal" }, ...operations.filter((item) => item.key !== "overview" && item.key !== "settings" && canViewEntity(role, item.key as EntityKey))]
    : operations.filter((item) => item.key === "overview" || item.key === "settings" || canViewEntity(role, item.key as EntityKey)), [role]);
  const navGroups = useMemo(() => [
    { name: "Workspace", items: visibleNav.filter((item) => ["overview", "portal", "customers", "goods", "locations"].includes(item.key)) },
    { name: "Transport", items: visibleNav.filter((item) => ["shipments", "containers", "clearance", "deliveries", "drivers", "vehicles"].includes(item.key)) },
    { name: "Administration", items: visibleNav.filter((item) => ["staff", "messages", "templates", "audit", "settings"].includes(item.key)) },
  ].filter((group) => group.items.length), [visibleNav]);
  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase(); if (term.length < 2) return [];
    const results: { entity: EntityKey; id: string; title: string; subtitle: string }[] = [];
    const candidates: { entity: EntityKey; records: Record<string, unknown>[]; fields: string[] }[] = [
      { entity: "goods", records: data.goods as unknown as Record<string, unknown>[], fields: ["reference", "description"] },
      { entity: "customers", records: data.customers as unknown as Record<string, unknown>[], fields: ["name", "business", "phone"] },
      { entity: "shipments", records: data.shipments as unknown as Record<string, unknown>[], fields: ["reference", "origin"] },
      { entity: "containers", records: data.containers as unknown as Record<string, unknown>[], fields: ["containerNo", "vessel"] },
    ];
    for (const group of candidates) {
      if (!canViewEntity(role, group.entity)) continue;
      for (const record of group.records) {
        const haystack = group.fields.map((field) => String(record[field] ?? "")).join(" ").toLowerCase();
        if (role === "Customer" && group.entity === "goods" && record.customerId !== currentCustomerId) continue;
        if (role === "Customer" && group.entity === "shipments" && (!Array.isArray(record.customerIds) || !record.customerIds.includes(currentCustomerId))) continue;
        if (haystack.includes(term)) results.push({ entity: group.entity, id: String(record.id), title: String(record[group.fields[0]] ?? "Record"), subtitle: group.entity === "goods" ? String(record.description ?? "Goods") : ENTITY_LABELS[group.entity] });
        if (results.length >= 8) break;
      }
    }
    return results.slice(0, 8);
  }, [query, data, role, currentCustomerId]);
  const displayPage: Page = canOpen(page) ? page : role === "Customer" ? "portal" : "overview";
  useEffect(() => { if (hydrated && !signedIn) router.replace("/login"); }, [hydrated, signedIn, router]);
  useEffect(() => {
    if (tourStep === null) return;
    const target = document.querySelector(`[data-tour="${tourSteps[tourStep].target}"]`);
    target?.classList.add("tour-focus");
    return () => target?.classList.remove("tour-focus");
  }, [tourStep, displayPage]);

  const navigate = (next: string) => {
    if (next === "track") { router.push("/track"); setMoreOpen(false); return; }
    const target = next as Page;
    if (!canOpen(target)) return;
    setPage(target); setMoreOpen(false); setSearchOpen(false); setUserOpen(false); setNotificationsOpen(false);
  };
  const selectSearch = (entity: EntityKey, searchTerm: string) => { setSearchTarget({ entity, query: searchTerm }); setPage(entity); setQuery(""); setSearchOpen(false); };
  const signOut = () => { logout(); router.replace("/login"); };
  const openTour = () => { if (role !== "Admin") return; setPage(tourSteps[0].page); setTourStep(0); setMoreOpen(false); };
  const advanceTour = () => {
    if (tourStep === null) return;
    const next = tourStep + 1;
    if (next >= tourSteps.length) { setTourStep(null); return; }
    setPage(tourSteps[next].page);
    setTourStep(next);
  };
  if (!hydrated || !signedIn) return <main className="page-wrap"><div className="card card-pad"><div className="skeleton" style={{ width: 220 }} /><div className="skeleton" style={{ marginTop: 16, width: "100%" }} /></div></main>;
  const tabs = mobileTabs[role];
  const moreLinks = operations.filter((item) => item.key !== "overview" && item.key !== "settings" && canOpen(item.key) && !tabs.some((tab) => tab.key === item.key));
  const currentUser = role === "Customer" ? data.customers.find((item) => item.id === useAppStore.getState().currentCustomerId)?.name ?? "Customer" : data.staff.find((item) => item.role === role && item.active)?.name ?? "Awa team";
  const mainClass = "main-area";
  return <div className="app-shell">
    <aside className={`sidebar expanded${tabletOpen ? " tablet-expanded" : ""}`}>
      <div className="sidebar-brand"><Brand light compact={false} /></div>
      <nav className="sidebar-nav" aria-label="Main navigation">{navGroups.map((group) => <div key={group.name}><div className="nav-label">{group.name}</div>{group.items.map((item) => <button className={`nav-item${displayPage === item.key ? " active" : ""}`} key={item.key} title={item.label} onClick={() => navigate(item.key)}><Icon page={item.key} /><span className="nav-text">{item.label}</span></button>)}</div>)}</nav>
      <div className="sidebar-footer">Sample-data demo · Local browser storage<br />Prepared by Nosyra Digital</div>
    </aside>
    <main className={mainClass}>
      <header className="topbar">
        <button className="icon-button tablet-expand" style={{ display: "none" }} onClick={() => setTabletOpen((value) => !value)} aria-label={tabletOpen ? "Collapse navigation" : "Expand navigation"}><Menu size={16} /></button>
        <div className="top-search" style={{ position: "relative" }}><Search size={15} /><input value={query} onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === "Escape") setSearchOpen(false); }} placeholder="Search goods, customers, shipments…" aria-label="Search records" />{query && <button className="row-action" onClick={() => { setQuery(""); setSearchOpen(false); }} aria-label="Clear search"><X size={13} /></button>}
          {searchOpen && query.trim().length >= 2 && <div className="search-results">{searchResults.length ? searchResults.map((item) => <button className="search-result" key={`${item.entity}-${item.id}`} onClick={() => selectSearch(item.entity, item.title)}><Icon page={item.entity} size={14} /><span>{item.title}<small>{item.subtitle}</small></span></button>) : <div className="popover-title">No matching records you can access</div>}</div>}
        </div>
        <div className="topbar-spacer" />
        {role === "Admin" && <button className="btn btn-secondary btn-small btn-tour" onClick={openTour}><Play size={12} /> Start demo</button>}
        {role === "Admin" && <div style={{ position: "relative" }}><button className="icon-button" onClick={() => { setNotificationsOpen((value) => !value); setUserOpen(false); }} aria-label="Notifications"><Bell size={16} />{data.audit.length > 0 && <span style={{ position: "absolute", width: 6, height: 6, borderRadius: 50, background: "#ed8b39", right: 7, top: 7 }} />}</button>
          {notificationsOpen && <div className="popover" style={{ right: -12, width: 290 }}><div className="popover-title">Recent updates</div>{data.audit.slice(0, 4).map((item) => <button className="popover-item" key={item.id} onClick={() => { navigate("audit"); }}><Activity size={13} /><span>{item.summary}<small style={{ display: "block", color: "#8293a2", marginTop: 3 }}>{shortDate(item.createdAt)}</small></span></button>)}{data.audit.length === 0 && <div className="popover-title">No notifications yet</div>}</div>}
        </div>}
        <div style={{ position: "relative" }}><button className="topbar-user" onClick={() => { setUserOpen((value) => !value); setNotificationsOpen(false); }}><span className="avatar">{currentUser.split(" ").map((name) => name[0]).slice(0, 2).join("")}</span><span className="user-names"><span className="top-user-name">{currentUser}</span><span className="top-user-role">{roleLabel(role)}</span></span><ChevronDown size={13} color="#8091a0" /></button>
          {userOpen && <div className="popover" style={{ right: 0, width: 210 }}><div className="popover-title">Signed in as {role}</div>{role !== "Customer" && <button className="popover-item" onClick={() => navigate("settings")}><Settings size={14} /> Settings & role switch</button>}<button className="popover-item" onClick={() => navigate("track")}><Search size={14} /> Public shipment tracking</button><button className="popover-item danger" onClick={signOut}><LogOut size={14} /> Log out</button></div>}
        </div>
      </header>
      <div className="page-wrap" onClick={() => { if (searchOpen && query.length < 2) setSearchOpen(false); }}>
        {displayPage === "overview" ? <DashboardHome onNavigate={navigate} /> : displayPage === "portal" ? <CustomerPortal /> : displayPage === "settings" ? <div data-tour="main-settings"><SettingsView /></div> : <EntityManager key={`${displayPage}-${searchTarget?.entity === displayPage ? searchTarget.query : ""}`} entity={displayPage as EntityKey} initialQuery={searchTarget?.entity === displayPage ? searchTarget.query : ""} />}
      </div>
    </main>
    <nav className="bottom-tabs" aria-label="Mobile navigation">{tabs.map((tab) => { const IconComponent = tab.icon; return <button key={tab.key} className={`bottom-tab${displayPage === tab.key ? " active" : ""}`} onClick={() => tab.key === "more" ? setMoreOpen(true) : navigate(tab.key)}><IconComponent />{tab.label}</button>; })}</nav>
    {moreOpen && <div className="more-sheet" onClick={(event) => { if (event.target === event.currentTarget) setMoreOpen(false); }}><div className="more-panel"><div className="sheet-handle" /><h3>More workspace tools</h3><div className="more-grid">{moreLinks.map((item) => <button key={item.key} onClick={() => navigate(item.key)}><Icon page={item.key} size={18} />{item.label}</button>)}
      {role !== "Customer" && <button onClick={() => navigate("settings")}><Settings size={18} />Settings</button>}<button onClick={() => navigate("track")}><Search size={18} />Public tracking</button>{role === "Admin" && <button onClick={openTour}><Play size={18} />Start demo</button>}<button onClick={signOut}><LogOut size={18} />Log out</button></div>
    </div></div>}
    {tourStep !== null && <TourOverlay step={tourStep} onNext={advanceTour} onClose={() => setTourStep(null)} />}
  </div>;
}

function TourOverlay({ step, onNext, onClose }: { step: number; onNext: () => void; onClose: () => void }) {
  const item = tourSteps[step];
  return <aside className="tour-card" role="dialog" aria-label={`Demo tour step ${step + 1}`}><div className="eyebrow">Guided tour · Step {step + 1} of {tourSteps.length}</div><h3>{item.title}</h3><p>{item.text}</p><div className="tour-footer"><div className="tour-progress">{tourSteps.map((tourItem, index) => <i key={tourItem.title} className={index === step ? "active" : ""} />)}</div><div className="heading-actions"><button className="btn btn-quiet btn-small" onClick={onClose}>Exit</button><button className="btn btn-primary btn-small" onClick={onNext}>{step === tourSteps.length - 1 ? "Finish" : "Next"}</button></div></div></aside>;
}
