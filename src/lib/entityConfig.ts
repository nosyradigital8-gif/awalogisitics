import type { EntityKey } from "@/types";

export type FieldType = "text" | "email" | "tel" | "number" | "date" | "textarea" | "select" | "multiselect" | "checkbox" | "file";
export interface FieldConfig { name: string; label: string; type?: FieldType; required?: boolean; helper?: string; options?: string[]; accept?: string; full?: boolean; }
const status = ["Received", "Stored", "Loaded", "In transit", "Delivered"];
export const entityFields: Partial<Record<EntityKey, FieldConfig[]>> = {
  customers: [
    { name: "name", label: "Customer name", required: true }, { name: "business", label: "Business name", required: true },
    { name: "phone", label: "Phone", type: "tel", required: true }, { name: "email", label: "Email", type: "email", required: true },
    { name: "address", label: "Address", type: "textarea", required: true, full: true }, { name: "notes", label: "Notes", type: "textarea", full: true },
  ],
  goods: [
    { name: "customerId", label: "Customer", type: "select", required: true }, { name: "description", label: "Description", required: true },
    { name: "quantity", label: "Quantity", type: "number", required: true }, { name: "condition", label: "Condition", type: "select", required: true, options: ["Good", "Fragile", "Needs review"] },
    { name: "receivedAt", label: "Receiving date", type: "date", required: true }, { name: "status", label: "Goods status", type: "select", required: true, options: status },
    { name: "locationId", label: "Warehouse location", type: "select", helper: "Goods can be moved between locations; each move is recorded in the history." },
    { name: "valueGHS", label: "Declared value (GH¢)", type: "number" }, { name: "photoUrl", label: "Goods photo", type: "file", accept: "image/*", helper: "Optional image, up to 1 MB; stored in this browser." },
    { name: "notes", label: "Notes", type: "textarea", full: true },
  ],
  locations: [
    { name: "zone", label: "Zone", required: true }, { name: "shelf", label: "Shelf", required: true },
    { name: "name", label: "Location name", required: true }, { name: "capacity", label: "Capacity", type: "number", required: true },
    { name: "notes", label: "Notes", type: "textarea", full: true },
  ],
  shipments: [
    { name: "goodIds", label: "Goods items", type: "multiselect", required: true, helper: "Add or remove goods from several customers; linked customers are derived automatically." },
    { name: "status", label: "Status", type: "select", required: true, options: ["Draft", "Ready", "In transit", "Arrived", "Delivered"] },
    { name: "origin", label: "Origin", type: "select", required: true, options: ["Guangzhou", "Dubai", "Hamburg"] },
    { name: "destination", label: "Destination", required: true }, { name: "containerId", label: "Container", type: "select" },
    { name: "createdAt", label: "Created date", type: "date", required: true }, { name: "notes", label: "Notes", type: "textarea", full: true },
  ],
  containers: [
    { name: "containerNo", label: "Container number", required: true }, { name: "vessel", label: "Vessel", required: true },
    { name: "voyage", label: "Voyage", required: true }, { name: "origin", label: "Origin", type: "select", required: true, options: ["Guangzhou", "Dubai", "Hamburg"] },
    { name: "port", label: "Port", type: "select", required: true, options: ["Tema", "Takoradi"] }, { name: "status", label: "Status", type: "select", required: true, options: ["Loaded", "At sea", "Arrived", "Cleared"] },
    { name: "departure", label: "Departure", type: "date", required: true }, { name: "eta", label: "ETA", type: "date", required: true },
    { name: "shipmentIds", label: "Shipments", type: "multiselect", helper: "Select one or more shipments." }, { name: "notes", label: "Notes", type: "textarea", full: true },
  ],
  clearance: [
    { name: "containerId", label: "Container", type: "select", required: true },
    { name: "status", label: "Clearance status", type: "select", required: true, options: ["Pending", "Under inspection", "Cleared", "Held"] },
    { name: "notes", label: "Notes", type: "textarea", full: true },
  ],
  deliveries: [
    { name: "shipmentId", label: "Shipment", type: "select", required: true }, { name: "customerId", label: "Customer", type: "select", required: true },
    { name: "driverId", label: "Driver", type: "select", required: true }, { name: "vehicleId", label: "Vehicle", type: "select", required: true },
    { name: "dispatchDate", label: "Dispatch date", type: "date", required: true }, { name: "status", label: "Status", type: "select", required: true, options: ["Scheduled", "Dispatched", "Delivered", "Cancelled"] },
    { name: "recipient", label: "Recipient name" }, { name: "costGHS", label: "Delivery charge (GH¢)", type: "number" },
    { name: "signatureUrl", label: "Signature or delivery photo", type: "file", accept: "image/*", helper: "Optional proof of delivery image, up to 1 MB; stored in this browser." },
    { name: "notes", label: "Delivery notes", type: "textarea", full: true },
  ],
  drivers: [
    { name: "name", label: "Driver name", required: true }, { name: "phone", label: "Phone", type: "tel", required: true },
    { name: "license", label: "License number", required: true }, { name: "status", label: "Status", type: "select", required: true, options: ["Available", "On delivery", "Inactive"] },
  ],
  vehicles: [
    { name: "plate", label: "Registration", required: true }, { name: "type", label: "Vehicle type", required: true },
    { name: "capacity", label: "Capacity", required: true }, { name: "status", label: "Status", type: "select", required: true, options: ["Available", "On route", "Maintenance"] },
  ],
  staff: [
    { name: "name", label: "Staff name", required: true }, { name: "email", label: "Work email", type: "email", required: true },
    { name: "phone", label: "Phone", type: "tel", required: true }, { name: "role", label: "Role", type: "select", required: true, options: ["Admin", "Warehouse", "Shipping", "Clearance", "Delivery"] },
    { name: "active", label: "Account enabled", type: "checkbox" },
  ],
  templates: [
    { name: "name", label: "Template name", required: true }, { name: "subject", label: "Email subject", required: true },
    { name: "body", label: "Message body", type: "textarea", required: true, full: true, helper: "You can use {{name}} and {{reference}} as placeholders." },
  ],
  messages: [
    { name: "customerId", label: "Customer", type: "select", required: true }, { name: "templateId", label: "Message template", type: "select" },
    { name: "channel", label: "Channel", type: "select", required: true, options: ["Email", "WhatsApp"] }, { name: "status", label: "Status", type: "select", required: true, options: ["Draft", "Sent"] },
    { name: "subject", label: "Subject", required: true }, { name: "body", label: "Message text", type: "textarea", required: true, full: true },
  ],
};

export const entityPrimaryField: Record<EntityKey, string> = {
  customers: "name", goods: "reference", locations: "name", shipments: "reference", containers: "containerNo",
  clearance: "containerId", deliveries: "reference", drivers: "name", vehicles: "plate", staff: "name",
  templates: "name", messages: "subject", audit: "summary",
};
export const entityDateField: Partial<Record<EntityKey, string>> = {
  customers: "createdAt", goods: "receivedAt", shipments: "createdAt", containers: "departure", deliveries: "dispatchDate", messages: "createdAt", audit: "createdAt",
};
