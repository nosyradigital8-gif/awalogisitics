"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDownUp, ArrowLeftRight, ArrowUpRight, Eye, FileText, Filter, ImagePlus, MailPlus, Plus, Search, Trash2, Pencil } from "lucide-react";
import type { AppData, EntityKey } from "@/types";
import { ENTITY_LABELS } from "@/types";
import { entityDateField, entityFields, entityPrimaryField, type FieldConfig } from "@/lib/entityConfig";
import { formatGHS, makeId, shortDate, today } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { canManageEntity } from "@/lib/permissions";
import { notify } from "@/lib/toast";
import { EntityForm, type FormValues } from "@/components/EntityForm";
import { Modal, ConfirmDialog } from "@/components/Modal";
import { StatusPill } from "@/components/StatusPill";
import { ManifestDownloads } from "@/components/ManifestDownloads";
import { MessageComposer } from "@/components/MessageComposer";

const cols: Record<EntityKey, string[]> = {
  customers: ["business", "phone", "email"], goods: ["customerId", "description", "quantity", "condition", "status"],
  locations: ["zone", "shelf", "capacity", "notes"], shipments: ["customerIds", "goodIds", "status", "origin", "destination"],
  containers: ["origin", "port", "eta", "shipmentIds", "status"], clearance: ["status", "notes"],
  deliveries: ["customerId", "driverId", "vehicleId", "dispatchDate", "status"], drivers: ["phone", "license", "status"],
  vehicles: ["type", "capacity", "status"], staff: ["email", "role", "active"], templates: ["subject", "body"],
  messages: ["customerId", "channel", "createdAt", "status"], audit: ["actor", "action", "entity", "createdAt"],
};
const filterFields: Record<EntityKey, string> = {
  customers: "business", goods: "status", locations: "zone", shipments: "status", containers: "status", clearance: "status",
  deliveries: "status", drivers: "status", vehicles: "status", staff: "role", templates: "name", messages: "status", audit: "entity",
};
const relKeys: Record<string, { collection: keyof AppData; label: string }> = {
  customerId: { collection: "customers", label: "name" }, customerIds: { collection: "customers", label: "name" },
  goodIds: { collection: "goods", label: "reference" }, locationId: { collection: "locations", label: "name" },
  containerId: { collection: "containers", label: "containerNo" }, shipmentId: { collection: "shipments", label: "reference" },
  shipmentIds: { collection: "shipments", label: "reference" }, driverId: { collection: "drivers", label: "name" },
  vehicleId: { collection: "vehicles", label: "plate" }, templateId: { collection: "templates", label: "name" },
};
const labelFor = (entity: EntityKey, record: Record<string, unknown>, data: AppData) => {
  const key = entityPrimaryField[entity];
  if (entity === "clearance") return data.containers.find((item) => item.id === record.containerId)?.containerNo ?? "Clearance record";
  return String(record[key] ?? record.id ?? "Record");
};
const subtitleFor = (entity: EntityKey, record: Record<string, unknown>, data: AppData) => {
  if (entity === "customers") return String(record.business ?? record.email ?? "Customer profile");
  if (entity === "goods") return `${data.customers.find((item) => item.id === record.customerId)?.name ?? "Customer"} · ${String(record.description ?? "")}`;
  if (entity === "shipments") return `${String(record.origin ?? "")} → ${String(record.destination ?? "")}`;
  if (entity === "containers") return `${String(record.vessel ?? "")} · ${String(record.origin ?? "")} to ${String(record.port ?? "")}`;
  if (entity === "deliveries") return data.customers.find((item) => item.id === record.customerId)?.name ?? "Customer delivery";
  if (entity === "locations") return `Zone ${String(record.zone ?? "")} · Shelf ${String(record.shelf ?? "")}`;
  if (entity === "audit") return String(record.summary ?? "Activity");
  return String(record.email ?? record.phone ?? record.notes ?? "");
};
function displayValue(key: string, value: unknown, data: AppData): string {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "valueGHS" || key === "costGHS") return formatGHS(Number(value));
  if (key.toLowerCase().includes("date") || key === "eta" || key === "departure" || key === "receivedAt" || key === "createdAt") return shortDate(String(value));
  if (key === "active") return value ? "Enabled" : "Disabled";
  const relation = relKeys[key];
  if (relation) {
    const collection = data[relation.collection] as unknown as Record<string, unknown>[];
    const one = (id: unknown) => collection.find((record) => record.id === id)?.[relation.label] ?? "Unknown";
    return Array.isArray(value) ? value.map(one).join(", ") : String(one(value));
  }
  return Array.isArray(value) ? value.join(", ") : String(value);
}
function nextReference(data: AppData, prefix: string) {
  const collection = prefix === "AWA" ? data.goods : prefix === "SHP" ? data.shipments : data.deliveries;
  const numbers = collection.map((item) => Number(String((item as { reference?: string }).reference ?? "").split("-").at(-1))).filter(Number.isFinite);
  const next = Math.max(prefix === "AWA" ? 146 : prefix === "SHP" ? 40 : 200, ...numbers) + 1;
  return `${prefix}-2026-${String(next).padStart(4, "0")}`;
}
function initialRecord(entity: EntityKey, data: AppData): FormValues {
  const values: FormValues = {};
  for (const field of entityFields[entity] ?? []) {
    if (field.type === "multiselect") values[field.name] = [];
    else if (field.type === "checkbox") values[field.name] = true;
    else if (field.type === "date") values[field.name] = today();
    else if (field.type === "number") values[field.name] = 1;
    else if (field.type === "select" && field.name === "customerId") values[field.name] = data.customers[0]?.id ?? "";
    else if (field.type === "select" && field.name === "status") values[field.name] = field.options?.[0] ?? "";
    else if (field.type === "select" && field.name === "condition") values[field.name] = "Good";
    else values[field.name] = "";
  }
  if (entity === "goods") Object.assign(values, { reference: nextReference(data, "AWA"), history: [], status: "Received", receivedAt: today(), valueGHS: 0 });
  if (entity === "shipments") Object.assign(values, { reference: nextReference(data, "SHP"), customerIds: [], goodIds: [], createdAt: today() });
  if (entity === "deliveries") Object.assign(values, { reference: nextReference(data, "DEL"), status: "Scheduled", dispatchDate: today(), costGHS: 0 });
  if (entity === "containers") Object.assign(values, { shipmentIds: [] });
  if (entity === "clearance") Object.assign(values, { documents: [] });
  if (entity === "messages") Object.assign(values, { status: "Draft", createdAt: new Date().toISOString(), channel: "Email" });
  if (entity === "customers") Object.assign(values, { createdAt: new Date().toISOString() });
  return values;
}

export function EntityManager({ entity, initialQuery = "" }: { entity: EntityKey; initialQuery?: string }) {
  const data = useAppStore((state) => state.data);
  const role = useAppStore((state) => state.role);
  const currentCustomerId = useAppStore((state) => state.currentCustomerId);
  const hydrated = useAppStore((state) => state.hydrated);
  const createRecord = useAppStore((state) => state.createRecord);
  const updateRecord = useAppStore((state) => state.updateRecord);
  const deleteRecord = useAppStore((state) => state.deleteRecord);
  const [query, setQuery] = useState(initialQuery);
  const [filterValue, setFilterValue] = useState("");
  const [sort, setSort] = useState("default");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState<Record<string, unknown> | null>(null);
  const [compose, setCompose] = useState(false);
  const [renamingDoc, setRenamingDoc] = useState<string | null>(null);
  const [docName, setDocName] = useState("");
  const [removingDoc, setRemovingDoc] = useState<{ id: string; name: string } | null>(null);
  const canManage = canManageEntity(role, entity) && entity !== "audit";
  const allRecords = (data[entity] as unknown as Record<string, unknown>[]) ?? [];
  const customerGoodIds = new Set(data.goods.filter((item) => item.customerId === currentCustomerId).map((item) => item.id));
  const records: Record<string, unknown>[] = role === "Customer" && entity === "goods" ? allRecords.filter((record) => record.customerId === currentCustomerId)
    : role === "Customer" && entity === "shipments" ? allRecords.filter((record) => Array.isArray(record.customerIds) && record.customerIds.includes(currentCustomerId)).map((record) => ({ ...record, customerIds: [currentCustomerId], goodIds: Array.isArray(record.goodIds) ? record.goodIds.filter((id) => customerGoodIds.has(String(id))) : [] })) : allRecords;
  const filterField = filterFields[entity];
  const filterLabel = filterField.replace(/([A-Z])/g, " $1");
  const filterOptions = useMemo(() => Array.from(new Set(records.map((record) => String(record[filterField] ?? "")).filter(Boolean))), [records, filterField]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = records.filter((record) => {
      const matchesQuery = !q || Object.values(record).flatMap((value) => Array.isArray(value) ? value : [value]).map(String).join(" ").toLowerCase().includes(q) || labelFor(entity, record, data).toLowerCase().includes(q) || subtitleFor(entity, record, data).toLowerCase().includes(q);
      const matchesFilter = !filterValue || String(record[filterField] ?? "") === filterValue;
      return matchesQuery && matchesFilter;
    });
    const dateField = entityDateField[entity];
    return [...result].sort((left, right) => {
      if (sort === "oldest" && dateField) return String(left[dateField] ?? "").localeCompare(String(right[dateField] ?? ""));
      if (sort === "newest" && dateField) return String(right[dateField] ?? "").localeCompare(String(left[dateField] ?? ""));
      const alphabetical = labelFor(entity, left, data).localeCompare(labelFor(entity, right, data));
      return sort === "descending" ? -alphabetical : alphabetical;
    });
  }, [records, query, filterValue, filterField, sort, entity, data]);
  const columns = cols[entity];
  const entityTitle = ENTITY_LABELS[entity];
  const openCreate = () => { setEditing(null); setCreating(true); };
  const submit = (values: FormValues) => {
    const payload = { ...values } as Record<string, unknown>;
    if (entity === "goods" && !editing) Object.assign(payload, { reference: nextReference(data, "AWA"), history: [{ id: makeId("hist"), date: new Date().toISOString(), event: "Goods received", location: "Receiving bay", note: "Record created in demo workspace." }] });
    if (entity === "shipments" && !editing) Object.assign(payload, { reference: nextReference(data, "SHP") });
    if (entity === "deliveries" && !editing) Object.assign(payload, { reference: nextReference(data, "DEL") });
    if (entity === "customers" && !editing) Object.assign(payload, { createdAt: new Date().toISOString() });
    if (entity === "messages" && !editing) Object.assign(payload, { createdAt: new Date().toISOString() });
    const result = editing ? updateRecord(entity, String(editing.id), payload as never) : createRecord(entity, payload as never);
    if (!result.ok) { notify(result.error ?? "Could not save this record.", "error"); return; }
    notify(`${entityTitle.slice(0, -1)} ${editing ? "updated" : "created"}.`);
    setCreating(false); setEditing(null); setSelected(null);
  };
  const doDelete = () => {
    if (!deleting) return;
    const result = deleteRecord(entity, String(deleting.id));
    if (!result.ok) notify(result.error ?? "This record cannot be deleted yet.", "error");
    else { notify(`${entityTitle.slice(0, -1)} deleted.`); setSelected(null); }
    setDeleting(null);
  };
  const goEdit = (record: Record<string, unknown>) => { setSelected(null); setEditing(record); };
  const title = entity === "goods" ? "Goods receiving" : entityTitle;
  const subtitle = entity === "audit" ? "A read-only history of changes made in this browser." : entity === "goods" ? "Receive, locate and follow customer goods through the warehouse." : `Manage ${entityTitle.toLowerCase()} and keep every operational update in one place.`;
  const linkedContainerId = entity === "clearance" && selected ? data.clearance.find((record) => record.id === selected.id)?.containerId : undefined;
  const linkedShipmentIds = data.containers.find((container) => container.id === linkedContainerId)?.shipmentIds ?? [];
  const linkedCustomerIds = new Set(data.shipments.filter((shipment) => linkedShipmentIds.includes(shipment.id)).flatMap((shipment) => shipment.customerIds));
  const documentShareCustomers = data.customers.filter((customer) => linkedCustomerIds.has(customer.id));
  const setDocumentShare = (documentId: string, customerId: string, checked: boolean) => {
    if (!selected) return;
    const documents = ((selected.documents as AppData["clearance"][number]["documents"]) ?? []).map((document) => {
      if (document.id !== documentId) return document;
      const current = document.sharedCustomerIds ?? [];
      const sharedCustomerIds = checked ? Array.from(new Set([...current, customerId])) : current.filter((id) => id !== customerId);
      return { ...document, sharedCustomerIds };
    });
    const result = updateRecord("clearance", String(selected.id), { documents } as never);
    if (!result.ok) { notify(result.error ?? "Could not update document sharing.", "error"); return; }
    setSelected({ ...selected, documents });
    notify(checked ? "Document shared with customer." : "Customer access removed from document.");
  };
  if (!hydrated) return <><div className="page-heading"><div><div className="eyebrow">Workspace</div><h1>{title}</h1></div></div><div className="card card-pad"><div className="skeleton" style={{ width: "33%" }} /><div className="skeleton" style={{ marginTop: 15, width: "100%" }} /></div></>;

  return <>
    <div className="page-heading"><div><div className="eyebrow">Operations / {entityTitle}</div><h1>{title}</h1><p>{subtitle}</p></div>
      <div className="heading-actions" data-tour="new-record">{entity === "messages" && canManage && <button className="btn btn-secondary" onClick={() => setCompose(true)}><MailPlus size={14} /> Compose update</button>}{canManage && <button className="btn btn-primary" onClick={openCreate}><Plus size={15} /> Add {entity === "goods" ? "goods" : entity === "staff" ? "staff member" : entity === "templates" ? "template" : entityTitle.slice(0, -1).toLowerCase()}</button>}</div>
    </div>
    <div className="toolbar" data-tour="list-tools"><div className="toolbar-left"><label className="input-shell"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${entityTitle.toLowerCase()}…`} aria-label={`Search ${entityTitle}`} /></label>
      <label className="select-shell"><Filter size={13} /><select aria-label={`Filter ${entityTitle.toLowerCase()} by ${filterLabel}`} value={filterValue} onChange={(event) => setFilterValue(event.target.value)}><option value="">All {filterLabel.toLowerCase()}</option>{filterOptions.map((value) => <option key={value}>{value}</option>)}</select></label></div>
      <div className="toolbar-right"><span className="form-help">{filtered.length} of {records.length} records</span><label className="select-shell"><ArrowDownUp size={13} /><select aria-label={`Sort ${entityTitle.toLowerCase()}`} value={sort} onChange={(event) => setSort(event.target.value)}><option value="default">{entityDateField[entity] ? "Primary order" : "A–Z"}</option>{entityDateField[entity] ? <><option value="oldest">Oldest first</option><option value="newest">Newest first</option></> : <option value="descending">Z–A</option>}</select></label></div>
    </div>
    <div className="card mobile-card-wrap" data-tour="records">
      {filtered.length === 0 ? <div className="empty-state"><div className="empty-icon"><Search size={20} /></div><h3>{records.length ? "No matching records" : `No ${entityTitle.toLowerCase()} yet`}</h3><p>{records.length ? "Try changing your search or filter." : "Add your first record to begin tracking activity here."}</p>{canManage && records.length === 0 && <button className="btn btn-primary" onClick={openCreate}><Plus size={14} /> Add first record</button>}</div> : <>
        <div className="table-wrap"><table className="data-table"><thead><tr><th>{entity === "audit" ? "Activity" : entityPrimaryField[entity].replace(/([A-Z])/g, " $1")}</th>{columns.map((key) => <th key={key}>{key === "status" ? "Status" : key.replace(/([A-Z])/g, " $1")}</th>)}<th /></tr></thead><tbody>{filtered.map((record) => <tr key={String(record.id)}>
          <td><button className="cell-title" style={{ background: "none", border: 0, padding: 0 }} onClick={() => setSelected(record)}>{labelFor(entity, record, data)}</button><div className="cell-subtitle">{subtitleFor(entity, record, data)}</div></td>
          {columns.map((key) => <td key={key}>{key === "status" ? <StatusPill value={String(record[key] ?? "")} /> : key === "active" ? <StatusPill value={record[key] ? "Enabled" : "Disabled"} /> : displayValue(key, record[key], data)}</td>)}
          <td><div className="table-actions"><button className="row-action" title="View details" onClick={() => setSelected(record)}><Eye size={14} /></button>{canManage && <><button className="row-action" title="Edit record" onClick={() => goEdit(record)}><Pencil size={13} /></button><button className="row-action danger" title="Delete record" onClick={() => setDeleting(record)}><Trash2 size={13} /></button></>}</div></td>
        </tr>)}</tbody></table></div>
        <div className="mobile-records">{filtered.map((record) => <article className="record-card" key={String(record.id)}><div className="record-card-head"><button style={{ border: 0, padding: 0, background: "none", textAlign: "left" }} onClick={() => setSelected(record)}><h3>{labelFor(entity, record, data)}</h3><p>{subtitleFor(entity, record, data)}</p></button>{Boolean(record.status) && <StatusPill value={String(record.status)} />}</div><div className="record-card-meta">{columns.slice(0, 3).filter((key) => key !== "status").map((key) => <span className="form-help" key={key}>{displayValue(key, record[key], data)}</span>)}</div><div className="record-card-actions"><button className="btn btn-secondary btn-small" onClick={() => setSelected(record)}><Eye size={12} /> Details</button>{canManage && <><button className="btn btn-secondary btn-small" onClick={() => goEdit(record)}><Pencil size={12} /> Edit</button><button className="btn btn-danger btn-small" onClick={() => setDeleting(record)}><Trash2 size={12} /> Delete</button></>}</div></article>)}</div>
      </>}
    </div>

    {(creating || editing) && <Modal title={`${editing ? "Edit" : "Add"} ${entity === "goods" ? "goods" : entityTitle.slice(0, -1).toLowerCase()}`} description="Fields marked with * are required. Changes are saved to this browser." onClose={() => { setCreating(false); setEditing(null); }} footer={<><button className="btn btn-secondary" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</button><button className="btn btn-primary" type="submit" form="entity-form">{editing ? "Save changes" : "Create record"}</button></>} wide>
      <EntityForm key={`${entity}-${String(editing?.id ?? "new")}`} entity={entity} data={data} initial={editing ? editing : initialRecord(entity, data)} onSubmit={submit} />
    </Modal>}
    {selected && <Modal title={labelFor(entity, selected, data)} description={subtitleFor(entity, selected, data)} onClose={() => { setSelected(null); setRenamingDoc(null); }} wide footer={<><button className="btn btn-secondary" onClick={() => setSelected(null)}>Close</button>{entity === "containers" && <ManifestDownloads container={selected as unknown as AppData["containers"][number]} data={data} />}{canManage && <><button className="btn btn-secondary" onClick={() => goEdit(selected)}><Pencil size={13} /> Edit</button><button className="btn btn-danger" onClick={() => { setDeleting(selected); setSelected(null); }}><Trash2 size={13} /> Delete</button></>}</>}>
      <div className="detail-grid">{(entityFields[entity] ?? []).filter((field) => field.type !== "file" && !(role === "Customer" && entity === "shipments" && field.name === "notes")).map((field: FieldConfig) => <div className="detail-item" key={field.name}><dt>{field.label}</dt><dd>{displayValue(field.name, selected[field.name], data)}</dd></div>)}
        {entity === "goods" && typeof selected.photoUrl === "string" && selected.photoUrl.startsWith("data:image/") && <div className="detail-item"><dt>Goods photo</dt><dd><Image className="preview-image" src={selected.photoUrl} alt="Goods preview" width={78} height={78} unoptimized /></dd></div>}
        {entity === "deliveries" && typeof selected.signatureUrl === "string" && selected.signatureUrl.startsWith("data:image/") && <div className="detail-item"><dt>Delivery proof</dt><dd><Image className="preview-image" src={selected.signatureUrl} alt="Delivery proof" width={78} height={78} unoptimized /></dd></div>}
        {entity === "audit" && <><div className="detail-item"><dt>Actor</dt><dd>{String(selected.actor ?? "—")}</dd></div><div className="detail-item"><dt>Action</dt><dd><StatusPill value={String(selected.action ?? "")} /></dd></div><div className="detail-item"><dt>Time</dt><dd>{shortDate(String(selected.createdAt ?? ""))}</dd></div><div className="detail-item"><dt>Entity</dt><dd>{String(selected.entity ?? "")}</dd></div></>}
      </div>
      {entity === "goods" && Array.isArray(selected.history) && <section className="detail-section"><h3>Item journey</h3><div className="history-list">{(selected.history as AppData["goods"][number]["history"]).map((item) => <div className="history-item" key={item.id}><span className="history-mark" /><div><strong>{item.event}</strong><p>{shortDate(item.date)}{item.location ? ` · ${item.location}` : ""}{item.note ? ` · ${item.note}` : ""}</p></div></div>)}</div></section>}
      {entity === "customers" && <section className="detail-section"><h3>Customer profile</h3><div className="customer-summary"><div className="summary-chip"><span>Goods</span><strong>{data.goods.filter((item) => item.customerId === selected.id).length}</strong></div><div className="summary-chip"><span>Shipments</span><strong>{data.shipments.filter((item) => item.customerIds.includes(String(selected.id))).length}</strong></div><div className="summary-chip"><span>Messages</span><strong>{data.messages.filter((item) => item.customerId === selected.id).length}</strong></div></div>
        <div className="form-help">Goods: {data.goods.filter((item) => item.customerId === selected.id).map((item) => item.reference).join(", ") || "No goods yet"}</div><div className="form-help" style={{ marginTop: 6 }}>Shipments: {data.shipments.filter((item) => item.customerIds.includes(String(selected.id))).map((item) => item.reference).join(", ") || "No shipments yet"}</div><div className="form-help" style={{ marginTop: 6 }}>Messages: {data.messages.filter((item) => item.customerId === selected.id).map((item) => item.subject).join(" · ") || "No messages yet"}</div>
      </section>}
      {entity === "locations" && <section className="detail-section"><h3>Stored goods</h3><div className="form-help">{data.goods.filter((item) => item.locationId === selected.id).map((item) => `${item.reference} · ${item.description}`).join("; ") || "No goods are currently assigned here."}</div></section>}
      {entity === "containers" && <section className="detail-section"><h3>Container journey</h3><StatusStepper current={String(selected.status ?? "Loaded")} onAdvance={canManage ? () => {
        const steps = ["Loaded", "At sea", "Arrived", "Cleared"];
        const index = steps.indexOf(String(selected.status));
        const next = steps[Math.min(index + 1, steps.length - 1)];
        if (next !== selected.status) { const result = updateRecord("containers", String(selected.id), { status: next } as never); if (result.ok) notify(`Container status updated to ${next}.`); }
      } : undefined} />
      <div className="form-help" style={{ marginTop: 14 }}>Shipments: {(selected.shipmentIds as string[] ?? []).map((id) => data.shipments.find((shipment) => shipment.id === id)?.reference).filter(Boolean).join(", ") || "No shipments assigned."}</div></section>}
      {entity === "clearance" && <section className="detail-section"><div className="section-title"><h3>Clearance documents</h3>{canManage && <label className="btn btn-secondary btn-small"><ImagePlus size={13} /> Add document<input hidden type="file" accept="image/*,.pdf,.doc,.docx" onChange={(event) => {
        const file = event.currentTarget.files?.[0]; if (!file) return;
        if (file.size > 1 * 1024 * 1024) { notify("Choose a document smaller than 1 MB.", "error"); return; }
        const reader = new FileReader(); reader.onload = () => {
          const current = selected.documents as AppData["clearance"][number]["documents"] ?? [];
          const docs = [...current, { id: makeId("doc"), name: file.name, type: file.type || "Document", previewUrl: String(reader.result), addedAt: new Date().toISOString(), sharedCustomerIds: [] }];
          updateRecord("clearance", String(selected.id), { documents: docs } as never); setSelected({ ...selected, documents: docs }); notify("Document added to clearance record.");
        }; reader.onerror = () => notify("The file could not be read.", "error"); reader.readAsDataURL(file);
      }} /></label>}</div>
        {((selected.documents as AppData["clearance"][number]["documents"]) ?? []).length === 0 ? <p className="form-help">No documents yet. Add an invoice, packing list or inspection document.</p> : <div>{((selected.documents as AppData["clearance"][number]["documents"]) ?? []).map((doc) => <div className="activity-row" key={doc.id}><FileText size={15} color="#2996b2" /><div style={{ flex: 1 }}>{renamingDoc === doc.id ? <div style={{ display: "flex", gap: 5 }}><input className="form-control" value={docName} onChange={(event) => setDocName(event.target.value)} /><button className="btn btn-primary btn-small" onClick={() => { const docs = ((selected.documents as AppData["clearance"][number]["documents"]) ?? []).map((item) => item.id === doc.id ? { ...item, name: docName } : item); updateRecord("clearance", String(selected.id), { documents: docs } as never); setSelected({ ...selected, documents: docs }); setRenamingDoc(null); notify("Document renamed."); }}>Save</button></div> : <><strong>{doc.name}</strong><p>{doc.type} · added {shortDate(doc.addedAt)}</p>{doc.previewUrl && <a className="file-chip" href={doc.previewUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={12} /> Preview file</a>}</>}</div>{canManage && <div className="table-actions"><button className="row-action" title="Rename document" onClick={() => { setRenamingDoc(doc.id); setDocName(doc.name); }}><Pencil size={13} /></button><button className="row-action danger" title="Remove document" onClick={() => setRemovingDoc({ id: doc.id, name: doc.name })}><Trash2 size={13} /></button></div>}</div>)}</div>}
      </section>}
      {entity === "clearance" && canManage && documentShareCustomers.length > 0 && <section className="detail-section"><h3>Customer document access</h3>{((selected.documents as AppData["clearance"][number]["documents"]) ?? []).length === 0 ? <p className="form-help">Add a document before sharing it.</p> : ((selected.documents as AppData["clearance"][number]["documents"]) ?? []).map((document) => <div className="activity-row" key={`share-${document.id}`}><FileText size={14} color="#2996b2" /><div><strong>{document.name}</strong><div className="form-help">Choose which linked customers can see this file.</div>{documentShareCustomers.map((customer) => <label key={customer.id} style={{ display: "inline-flex", alignItems: "center", gap: 5, margin: "5px 10px 0 0" }}><input type="checkbox" checked={document.sharedCustomerIds?.includes(customer.id) ?? false} onChange={(event) => setDocumentShare(document.id, customer.id, event.target.checked)} />{customer.name}</label>)}</div></div>)}</section>}
      {entity === "messages" && <section className="detail-section"><h3>Message detail</h3><div className="callout">This is a demo message log. Email is preview-only; WhatsApp opens a prefilled `wa.me` link and requires a manual send.</div><p style={{ whiteSpace: "pre-wrap", fontSize: 11, lineHeight: 1.7 }}>{String(selected.body ?? "")}</p></section>}
      {entity === "templates" && <section className="detail-section"><h3>Template preview</h3><div className="callout">Placeholders: <code>{"{{name}}"}</code> and <code>{"{{reference}}"}</code></div><p style={{ whiteSpace: "pre-wrap", fontSize: 11, lineHeight: 1.7 }}>{String(selected.body ?? "")}</p></section>}
    </Modal>}
    {deleting && <ConfirmDialog title={`Delete ${labelFor(entity, deleting, data)}?`} body="This record will be removed from the demo. Linked records are protected; if another record depends on it, deletion will be blocked with a clear explanation." onCancel={() => setDeleting(null)} onConfirm={doDelete} />}
    {removingDoc && <ConfirmDialog title={`Remove ${removingDoc.name}?`} body="This file will be removed from the clearance record and customer portal sharing." confirmLabel="Remove document" onCancel={() => setRemovingDoc(null)} onConfirm={() => {
      if (!selected) { setRemovingDoc(null); return; }
      const documents = ((selected.documents as AppData["clearance"][number]["documents"]) ?? []).filter((document) => document.id !== removingDoc.id);
      const result = updateRecord("clearance", String(selected.id), { documents } as never);
      if (result.ok) { setSelected({ ...selected, documents }); notify("Document removed."); }
      else notify(result.error ?? "Could not remove document.", "error");
      setRemovingDoc(null);
    }} />}
    {compose && <MessageComposer data={data} onClose={() => setCompose(false)} />}
  </>;
}

function StatusStepper({ current, onAdvance }: { current: string; onAdvance?: () => void }) {
  const steps = ["Loaded", "At sea", "Arrived", "Cleared"];
  const index = Math.max(0, steps.indexOf(current));
  return <><div className="stepper">{steps.map((step, i) => <div className={`step${i <= index ? " done" : ""}${i === index ? " active" : ""}`} key={step}><span className="step-dot">{i <= index ? "✓" : ""}</span>{step}</div>)}</div>{onAdvance && index < steps.length - 1 && <button className="btn btn-secondary btn-small" onClick={onAdvance}><ArrowLeftRight size={12} /> Advance to {steps[index + 1]}</button>}</>;
}
