import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppData, EntityDraft, EntityKey, EntityRecord, Role } from "@/types";
import { seedData } from "@/data/seed";
import { canManageEntity } from "@/lib/permissions";
import { makeId } from "@/lib/format";
import { notify } from "@/lib/toast";
import { services } from "@/services";

interface ActionResult { ok: boolean; id?: string; error?: string; }
interface AppState {
  data: AppData; role: Role; currentCustomerId: string; signedIn: boolean; hydrated: boolean;
  login: (role: Role, customerId?: string) => void; logout: () => void; setHydrated: (value: boolean) => void;
  createRecord: <K extends EntityKey>(entity: K, draft: EntityDraft<K>) => ActionResult;
  updateRecord: <K extends EntityKey>(entity: K, id: string, changes: Partial<EntityRecord<K>>) => ActionResult;
  deleteRecord: (entity: EntityKey, id: string) => ActionResult;
  updateSettings: (settings: AppData["settings"]) => void; resetDemoData: () => void;
}

const dependencyMessage = (data: AppData, entity: EntityKey, id: string) => {
  if (entity === "customers") {
    const goods = data.goods.filter((item) => item.customerId === id);
    const shipments = data.shipments.filter((item) => item.customerIds.includes(id));
    const deliveries = data.deliveries.filter((item) => item.customerId === id);
    const messages = data.messages.filter((item) => item.customerId === id);
    if (goods.length || shipments.length || deliveries.length || messages.length) return "This customer is linked to goods, shipments, deliveries or message history. Remove or reassign those records first.";
  }
  if (entity === "goods" && data.shipments.some((item) => item.goodIds.includes(id))) return "This item is part of a shipment. Remove it from the shipment before deleting it.";
  if (entity === "locations" && data.goods.some((item) => item.locationId === id)) return "Goods are stored at this location. Move them before deleting the location.";
  if (entity === "shipments" && (Boolean(data.shipments.find((item) => item.id === id)?.containerId) || data.containers.some((item) => item.shipmentIds.includes(id)) || data.deliveries.some((item) => item.shipmentId === id))) return "This shipment is linked to a container or delivery. Remove those links first.";
  if (entity === "containers" && (data.clearance.some((item) => item.containerId === id) || data.shipments.some((item) => item.containerId === id) || Boolean(data.containers.find((item) => item.id === id)?.shipmentIds.length))) return "This container has clearance or linked shipment records. Remove those links first.";
  if (entity === "drivers" && data.deliveries.some((item) => item.driverId === id)) return "This driver is assigned to a delivery. Reassign the delivery first.";
  if (entity === "vehicles" && data.deliveries.some((item) => item.vehicleId === id)) return "This vehicle is assigned to a delivery. Reassign the delivery first.";
  if (entity === "templates" && data.messages.some((item) => item.templateId === id)) return "This template is used in the message log. Reassign or remove those messages first.";
  return "";
};

function synchronizeShipmentLinks(data: AppData, shipment: AppData["shipments"][number]): AppData {
  const existingGoods = new Set(data.goods.map((good) => good.id));
  const goodIds = [...new Set(shipment.goodIds.filter((id) => existingGoods.has(id)))];
  const derivedCustomers = [...new Set(data.goods.filter((good) => goodIds.includes(good.id)).map((good) => good.customerId))];
  const customerIds = derivedCustomers.length ? derivedCustomers : [...new Set(shipment.customerIds.filter((id) => data.customers.some((customer) => customer.id === id)))];
  const containerId = data.containers.some((container) => container.id === shipment.containerId) ? shipment.containerId : undefined;
  const normalized = { ...shipment, goodIds, customerIds, containerId };
  const shipments = data.shipments.map((record) => record.id === shipment.id ? normalized : record);
  const containers = data.containers.map((container) => {
    const withoutShipment = container.shipmentIds.filter((id) => id !== shipment.id);
    const shipmentIds = container.id === containerId ? [...withoutShipment, shipment.id] : withoutShipment;
    return shipmentIds.length === container.shipmentIds.length && shipmentIds.every((id, index) => id === container.shipmentIds[index]) ? container : { ...container, shipmentIds };
  });
  return { ...data, shipments, containers };
}

function synchronizeContainerLinks(data: AppData, container: AppData["containers"][number]): AppData {
  const shipmentIds = [...new Set(container.shipmentIds.filter((id) => data.shipments.some((shipment) => shipment.id === id)))];
  const shipments = data.shipments.map((shipment) => {
    if (shipmentIds.includes(shipment.id) && shipment.containerId !== container.id) return { ...shipment, containerId: container.id };
    if (!shipmentIds.includes(shipment.id) && shipment.containerId === container.id) return { ...shipment, containerId: undefined };
    return shipment;
  });
  const containers = data.containers.map((record) => {
    if (record.id === container.id) return { ...record, shipmentIds };
    const remainingIds = record.shipmentIds.filter((id) => !shipmentIds.includes(id));
    return remainingIds.length === record.shipmentIds.length ? record : { ...record, shipmentIds: remainingIds };
  });
  return { ...data, shipments, containers };
}

function synchronizeEntityLinks(data: AppData, entity: EntityKey, id: string): AppData {
  if (entity === "shipments") {
    const shipment = data.shipments.find((record) => record.id === id);
    return shipment ? synchronizeShipmentLinks(data, shipment) : data;
  }
  if (entity === "containers") {
    const container = data.containers.find((record) => record.id === id);
    return container ? synchronizeContainerLinks(data, container) : data;
  }
  return data;
}

const recordAudit = (data: AppData, actor: string, action: "Created" | "Updated" | "Deleted", entity: string, entityId: string, summary: string): AppData["audit"] => [
  { id: makeId("audit"), actor, action, entity, entityId, summary, createdAt: new Date().toISOString() },
  ...data.audit,
];
const actorFor = (state: Pick<AppState, "data" | "role" | "currentCustomerId">) => {
  const person = state.role === "Customer"
    ? state.data.customers.find((item) => item.id === state.currentCustomerId)?.name
    : state.data.staff.find((item) => item.role === state.role && item.active)?.name;
  return person ? `${person} (${state.role})` : state.role;
};

export const useAppStore = create<AppState>()(persist((set, get) => ({
  data: structuredClone(seedData), role: "Admin", currentCustomerId: "cust-001", signedIn: false, hydrated: false,
  login: (role, customerId) => set({ role, signedIn: true, currentCustomerId: customerId ?? "cust-001" }),
  logout: () => set({ signedIn: false }),
  setHydrated: (hydrated) => set({ hydrated }),
  createRecord: (entity, draft) => {
    const state = get();
    if (!canManageEntity(state.role, entity) || entity === "audit") return { ok: false, error: `Your ${state.role} role cannot create ${entity}.` };
    const id = (draft as { id?: string }).id ?? makeId(entity.slice(0, 3));
    const created = { ...draft, id } as EntityRecord<typeof entity>;
    const nextData = synchronizeEntityLinks(services[entity].create(state.data, created as never), entity, id);
    const label = (created as { reference?: string; name?: string; containerNo?: string }).reference ?? (created as { name?: string }).name ?? (created as { containerNo?: string }).containerNo ?? id;
    set({ data: { ...nextData, audit: recordAudit(nextData, actorFor(state), "Created", entity, id, `Created ${label}`) } });
    return { ok: true, id };
  },
  updateRecord: (entity, id, changes) => {
    const state = get();
    if (!canManageEntity(state.role, entity) || entity === "audit") return { ok: false, error: `Your ${state.role} role cannot edit ${entity}.` };
    let patch = changes;
    if (entity === "goods" && "locationId" in changes) {
      const current = state.data.goods.find((item) => item.id === id);
      const nextLocation = state.data.locations.find((item) => item.id === (changes as { locationId?: string }).locationId);
      const previousLocation = state.data.locations.find((item) => item.id === current?.locationId);
      if (current && current.locationId !== (changes as { locationId?: string }).locationId) {
        patch = { ...changes, history: [...current.history, { id: makeId("hist"), date: new Date().toISOString(), event: "Moved between locations", location: nextLocation?.name ?? "Unassigned", note: `Moved from ${previousLocation?.name ?? "unassigned"}.` }] } as typeof changes;
      }
    }
    const nextData = synchronizeEntityLinks(services[entity].update(state.data, id, patch as never), entity, id);
    const label = (changes as { reference?: string; name?: string; containerNo?: string }).reference ?? (changes as { name?: string }).name ?? (changes as { containerNo?: string }).containerNo ?? id;
    set({ data: { ...nextData, audit: recordAudit(nextData, actorFor(state), "Updated", entity, id, `Updated ${label}`) } });
    return { ok: true, id };
  },
  deleteRecord: (entity, id) => {
    const state = get();
    if (!canManageEntity(state.role, entity) || entity === "audit") return { ok: false, error: `Your ${state.role} role cannot delete ${entity}.` };
    const dependency = dependencyMessage(state.data, entity, id);
    if (dependency) return { ok: false, error: dependency };
    const nextData = services[entity].delete(state.data, id);
    set({ data: { ...nextData, audit: recordAudit(nextData, actorFor(state), "Deleted", entity, id, `Deleted ${entity} record ${id}`) } });
    return { ok: true, id };
  },
  updateSettings: (settings) => {
    const state = get();
    if (state.role !== "Admin") return;
    set({ data: { ...state.data, settings, audit: recordAudit(state.data, actorFor(state), "Updated", "Settings", "company", "Updated company settings") } });
  },
  resetDemoData: () => set({ data: structuredClone(seedData), role: "Admin", currentCustomerId: "cust-001", signedIn: true }),
}), {
  name: "awa-logistics-demo-v1",
  storage: createJSONStorage(() => ({
    getItem: (name) => { try { return localStorage.getItem(name); } catch { return null; } },
    setItem: (name, value) => { try { localStorage.setItem(name, value); } catch { notify("Browser storage is full. This change is visible until reload; remove large files or reset demo data to free space.", "error"); } },
    removeItem: (name) => { try { localStorage.removeItem(name); } catch { notify("Browser storage could not be cleared.", "error"); } },
  })),
  partialize: (state) => ({ data: state.data, role: state.role, currentCustomerId: state.currentCustomerId, signedIn: state.signedIn }) as AppState,
  merge: (persisted, current) => {
    const saved = persisted as Partial<AppState>;
    const storedData = saved.data;
    const data = storedData ? { ...structuredClone(seedData), ...storedData } : structuredClone(seedData);
    return { ...current, ...saved, data, hydrated: true };
  },
  onRehydrateStorage: () => (state) => state?.setHydrated(true),
}));
