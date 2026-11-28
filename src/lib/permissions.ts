import type { EntityKey, Role } from "@/types";

const entityAccess: Record<Role, EntityKey[]> = {
  Admin: ["customers", "goods", "locations", "shipments", "containers", "clearance", "deliveries", "drivers", "vehicles", "staff", "templates", "messages", "audit"],
  Warehouse: ["customers", "goods", "locations"],
  Shipping: ["customers", "shipments", "containers"],
  Clearance: ["containers", "clearance"],
  Delivery: ["deliveries", "drivers", "vehicles"],
  Customer: ["goods", "shipments"],
};
export const canViewEntity = (role: Role, entity: EntityKey) => entityAccess[role].includes(entity);
export const canManageEntity = (role: Role, entity: EntityKey) => role === "Admin" || (role !== "Customer" && canViewEntity(role, entity));
export const roleHome = (role: Role) => role === "Customer" ? "portal" : "overview";
export const roleLabel = (role: Role) => role === "Customer" ? "Customer portal" : role;
