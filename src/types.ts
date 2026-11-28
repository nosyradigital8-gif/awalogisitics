export const ROLES = ["Admin", "Warehouse", "Shipping", "Clearance", "Delivery", "Customer"] as const;
export type Role = (typeof ROLES)[number];

export type GoodsStatus = "Received" | "Stored" | "Loaded" | "In transit" | "Delivered";
export type ShipmentStatus = "Draft" | "Ready" | "In transit" | "Arrived" | "Delivered";
export type ContainerStatus = "Loaded" | "At sea" | "Arrived" | "Cleared";
export type ClearanceStatus = "Pending" | "Under inspection" | "Cleared" | "Held";
export type DeliveryStatus = "Scheduled" | "Dispatched" | "Delivered" | "Cancelled";

export interface Customer {
  id: string; name: string; business: string; phone: string; email: string;
  address: string; notes: string; createdAt: string;
}
export interface GoodsHistoryEntry { id: string; date: string; event: string; location?: string; note?: string; }
export interface Goods {
  id: string; reference: string; customerId: string; description: string; quantity: number;
  condition: string; receivedAt: string; notes: string; photoUrl?: string; locationId?: string;
  status: GoodsStatus; valueGHS: number; history: GoodsHistoryEntry[];
}
export interface Location { id: string; zone: string; shelf: string; name: string; capacity: number; notes: string; }
export interface Shipment {
  id: string; reference: string; customerIds: string[]; goodIds: string[]; status: ShipmentStatus;
  origin: string; destination: string; createdAt: string; containerId?: string; notes: string;
}
export interface Container {
  id: string; containerNo: string; vessel: string; voyage: string; origin: string; port: "Tema" | "Takoradi";
  departure: string; eta: string; status: ContainerStatus; shipmentIds: string[]; notes: string;
}
export interface ClearanceDocument { id: string; name: string; type: string; previewUrl?: string; addedAt: string; sharedCustomerIds?: string[]; }
export interface Clearance {
  id: string; containerId: string; status: ClearanceStatus; notes: string; documents: ClearanceDocument[];
}
export interface Driver { id: string; name: string; phone: string; license: string; status: "Available" | "On delivery" | "Inactive"; }
export interface Vehicle { id: string; plate: string; type: string; capacity: string; status: "Available" | "On route" | "Maintenance"; }
export interface Delivery {
  id: string; reference: string; shipmentId: string; customerId: string; driverId: string; vehicleId: string;
  dispatchDate: string; status: DeliveryStatus; recipient?: string; notes: string; signatureUrl?: string; costGHS: number;
}
export interface Staff { id: string; name: string; email: string; phone: string; role: Exclude<Role, "Customer">; active: boolean; }
export interface MessageTemplate { id: string; name: string; subject: string; body: string; }
export interface Message {
  id: string; customerId: string; templateId?: string; channel: "Email" | "WhatsApp";
  subject: string; body: string; status: "Draft" | "Sent"; createdAt: string;
}
export interface AuditEntry {
  id: string; actor: string; action: "Created" | "Updated" | "Deleted"; entity: string;
  entityId: string; summary: string; createdAt: string;
}
export interface CompanySettings { companyName: string; email: string; phone: string; address: string; supportHours: string; }

export interface AppData {
  customers: Customer[]; goods: Goods[]; locations: Location[]; shipments: Shipment[];
  containers: Container[]; clearance: Clearance[]; deliveries: Delivery[]; drivers: Driver[];
  vehicles: Vehicle[]; staff: Staff[]; templates: MessageTemplate[]; messages: Message[];
  audit: AuditEntry[]; settings: CompanySettings;
}
export type EntityKey = Exclude<keyof AppData, "settings">;
export type EntityRecord<K extends EntityKey> = AppData[K][number];
export type EntityDraft<K extends EntityKey> = Omit<EntityRecord<K>, "id"> & { id?: string };

export const ENTITY_LABELS: Record<EntityKey, string> = {
  customers: "Customers", goods: "Goods", locations: "Warehouse locations", shipments: "Shipments",
  containers: "Containers", clearance: "Clearance", deliveries: "Deliveries", drivers: "Drivers",
  vehicles: "Vehicles", staff: "Staff and roles", templates: "Message templates", messages: "Messages", audit: "Audit log",
};
