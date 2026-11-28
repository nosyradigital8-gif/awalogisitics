import type { AppData, EntityDraft, EntityKey, EntityRecord } from "@/types";
import { makeId } from "@/lib/format";

export interface EntityService<K extends EntityKey> {
  list(data: AppData): AppData[K];
  get(data: AppData, id: string): EntityRecord<K> | undefined;
  create(data: AppData, draft: EntityDraft<K>): AppData;
  update(data: AppData, id: string, changes: Partial<EntityRecord<K>>): AppData;
  delete(data: AppData, id: string): AppData;
}

export function createEntityService<K extends EntityKey>(key: K): EntityService<K> {
  return {
    list: (data) => data[key],
    get: (data, id) => (data[key] as EntityRecord<K>[]).find((record) => record.id === id),
    create: (data, draft) => {
      const record = { ...draft, id: draft.id ?? makeId(key.slice(0, 3)) } as EntityRecord<K>;
      return { ...data, [key]: [...data[key], record] };
    },
    update: (data, id, changes) => ({
      ...data,
      [key]: (data[key] as EntityRecord<K>[]).map((record) => record.id === id ? { ...record, ...changes } : record),
    }),
    delete: (data, id) => ({ ...data, [key]: (data[key] as EntityRecord<K>[]).filter((record) => record.id !== id) }),
  };
}

export const services = {
  customers: createEntityService("customers"), goods: createEntityService("goods"),
  locations: createEntityService("locations"), shipments: createEntityService("shipments"),
  containers: createEntityService("containers"), clearance: createEntityService("clearance"),
  deliveries: createEntityService("deliveries"), drivers: createEntityService("drivers"),
  vehicles: createEntityService("vehicles"), staff: createEntityService("staff"),
  templates: createEntityService("templates"), messages: createEntityService("messages"),
  audit: createEntityService("audit"),
};

export const listCustomers = services.customers.list;
export const getCustomer = services.customers.get;
export const createCustomer = services.customers.create;
export const updateCustomer = services.customers.update;
export const deleteCustomer = services.customers.delete;
export const listGoods = services.goods.list;
export const getGoods = services.goods.get;
export const createGoods = services.goods.create;
export const updateGoods = services.goods.update;
export const deleteGoods = services.goods.delete;
export const listLocations = services.locations.list;
export const getLocation = services.locations.get;
export const createLocation = services.locations.create;
export const updateLocation = services.locations.update;
export const deleteLocation = services.locations.delete;
export const listShipments = services.shipments.list;
export const getShipment = services.shipments.get;
export const createShipment = services.shipments.create;
export const updateShipment = services.shipments.update;
export const deleteShipment = services.shipments.delete;
export const listContainers = services.containers.list;
export const getContainer = services.containers.get;
export const createContainer = services.containers.create;
export const updateContainer = services.containers.update;
export const deleteContainer = services.containers.delete;
export const listClearance = services.clearance.list;
export const getClearance = services.clearance.get;
export const createClearance = services.clearance.create;
export const updateClearance = services.clearance.update;
export const deleteClearance = services.clearance.delete;
export const listDeliveries = services.deliveries.list;
export const getDelivery = services.deliveries.get;
export const createDelivery = services.deliveries.create;
export const updateDelivery = services.deliveries.update;
export const deleteDelivery = services.deliveries.delete;
export const listDrivers = services.drivers.list;
export const getDriver = services.drivers.get;
export const createDriver = services.drivers.create;
export const updateDriver = services.drivers.update;
export const deleteDriver = services.drivers.delete;
export const listVehicles = services.vehicles.list;
export const getVehicle = services.vehicles.get;
export const createVehicle = services.vehicles.create;
export const updateVehicle = services.vehicles.update;
export const deleteVehicle = services.vehicles.delete;
export const listStaff = services.staff.list;
export const getStaff = services.staff.get;
export const createStaff = services.staff.create;
export const updateStaff = services.staff.update;
export const deleteStaff = services.staff.delete;
export const listTemplates = services.templates.list;
export const getTemplate = services.templates.get;
export const createTemplate = services.templates.create;
export const updateTemplate = services.templates.update;
export const deleteTemplate = services.templates.delete;
export const listMessages = services.messages.list;
export const getMessage = services.messages.get;
export const createMessage = services.messages.create;
export const updateMessage = services.messages.update;
export const deleteMessage = services.messages.delete;
export const listAudit = services.audit.list;
export const getAudit = services.audit.get;
