import type { AppData, Container, Customer, Delivery, Driver, Goods, Location, Message, MessageTemplate, Shipment, Staff, Vehicle } from "@/types";

const iso = (day: string) => `${day}T09:00:00.000Z`;

const customers: Customer[] = [
  { id: "cust-001", name: "Ama Mensah", business: "Ama Home & Living", phone: "+233 24 555 0101", email: "ama@amahome.gh", address: "East Legon, Accra", notes: "Prefers WhatsApp updates; main demo story customer.", createdAt: iso("2026-03-12") },
  { id: "cust-002", name: "Kwame Boateng", business: "K. Boateng Auto Parts", phone: "+233 20 555 0102", email: "kwame@kboateng.gh", address: "Adum, Kumasi", notes: "Call before dispatch.", createdAt: iso("2026-03-19") },
  { id: "cust-003", name: "Akosua Owusu", business: "Akosua Beauty Studio", phone: "+233 24 555 0103", email: "akosua@beauty.gh", address: "Osu, Accra", notes: "Salon equipment shipments.", createdAt: iso("2026-04-02") },
  { id: "cust-004", name: "Yaw Asante", business: "Asante Electronics", phone: "+233 55 555 0104", email: "yaw@asanteelectronics.gh", address: "Spintex Road, Accra", notes: "Fragile-item handling required.", createdAt: iso("2026-04-11") },
  { id: "cust-005", name: "Esi Addo", business: "Esi Textiles", phone: "+233 27 555 0105", email: "esi@esitextiles.gh", address: "Cape Coast Central", notes: "Business hours 08:00–17:00.", createdAt: iso("2026-04-22") },
  { id: "cust-006", name: "Kojo Frimpong", business: "Frimpong Trading", phone: "+233 24 555 0106", email: "kojo@frimpongtrading.gh", address: "Tech Junction, Kumasi", notes: "Consolidate smaller packages.", createdAt: iso("2026-05-05") },
  { id: "cust-007", name: "Abena Sarpong", business: "Abena Kitchen & More", phone: "+233 50 555 0107", email: "abena@kitchenmore.gh", address: "Madina, Accra", notes: "Delivery contact is the shop manager.", createdAt: iso("2026-05-16") },
  { id: "cust-008", name: "Nana Yeboah", business: "Yeboah Office Supplies", phone: "+233 26 555 0108", email: "nana@yeboahoffice.gh", address: "Airport Residential, Accra", notes: "Send invoice before dispatch.", createdAt: iso("2026-05-28") },
  { id: "cust-009", name: "Adwoa Kusi", business: "Kusi Fashion House", phone: "+233 24 555 0109", email: "adwoa@kusifashion.gh", address: "Dansoman, Accra", notes: "Keep cartons dry.", createdAt: iso("2026-06-06") },
  { id: "cust-010", name: "Kofi Baah", business: "Baah Construction Mart", phone: "+233 54 555 0110", email: "kofi@baahbuild.gh", address: "Koforidua, Eastern Region", notes: "Heavy pieces; use tail lift.", createdAt: iso("2026-06-19") },
  { id: "cust-011", name: "Efua Lamptey", business: "Efua Wellness", phone: "+233 20 555 0111", email: "efua@wellness.gh", address: "Tema Community 11", notes: "Weekday delivery only.", createdAt: iso("2026-07-02") },
  { id: "cust-012", name: "Mubarak Salifu", business: "Salifu Mobile Hub", phone: "+233 27 555 0112", email: "mubarak@mobilehub.gh", address: "Tamale Central", notes: "Regional delivery coordination.", createdAt: iso("2026-07-14") },
];

const locations: Location[] = [
  { id: "loc-001", zone: "A", shelf: "A-01", name: "Receiving bay", capacity: 90, notes: "New arrivals and inspection." },
  { id: "loc-002", zone: "A", shelf: "A-02", name: "Small parcels", capacity: 140, notes: "Labelled bins, shelves 1–7." },
  { id: "loc-003", zone: "B", shelf: "B-01", name: "Fragile goods", capacity: 70, notes: "Keep above floor level." },
  { id: "loc-004", zone: "B", shelf: "B-02", name: "Bulk storage", capacity: 55, notes: "Pallet racking." },
  { id: "loc-005", zone: "C", shelf: "C-01", name: "Ready to ship", capacity: 45, notes: "Grouped by shipment reference." },
  { id: "loc-006", zone: "C", shelf: "C-02", name: "Clearance hold", capacity: 25, notes: "Customs documentation pending." },
  { id: "loc-007", zone: "D", shelf: "D-01", name: "Oversize items", capacity: 32, notes: "Team lift for items over 25 kg." },
  { id: "loc-008", zone: "D", shelf: "D-02", name: "Customer collection", capacity: 20, notes: "Confirm customer ID at collection." },
];

const drivers: Driver[] = [
  { id: "drv-001", name: "Joseph Nartey", phone: "+233 24 800 3001", license: "GHA-DL-14022", status: "Available" },
  { id: "drv-002", name: "Linda Ofori", phone: "+233 20 800 3002", license: "GHA-DL-22841", status: "On delivery" },
  { id: "drv-003", name: "Samuel Kwarteng", phone: "+233 55 800 3003", license: "GHA-DL-31905", status: "Available" },
  { id: "drv-004", name: "Felicia Tetteh", phone: "+233 27 800 3004", license: "GHA-DL-40218", status: "Available" },
  { id: "drv-005", name: "Patrick Agyeman", phone: "+233 50 800 3005", license: "GHA-DL-51637", status: "Inactive" },
];

const vehicles: Vehicle[] = [
  { id: "veh-001", plate: "GW 4821-24", type: "Panel van", capacity: "1.5 tonnes", status: "Available" },
  { id: "veh-002", plate: "GS 9137-23", type: "Box truck", capacity: "5 tonnes", status: "On route" },
  { id: "veh-003", plate: "GE 6604-25", type: "Pickup", capacity: "1 tonne", status: "Available" },
  { id: "veh-004", plate: "GT 2048-22", type: "Flatbed truck", capacity: "8 tonnes", status: "Maintenance" },
  { id: "veh-005", plate: "GR 5780-24", type: "Panel van", capacity: "1.5 tonnes", status: "Available" },
];

const origins = ["Guangzhou", "Dubai", "Hamburg"];
const descriptions = ["Household appliances", "Mixed homeware cartons", "Salon styling equipment", "Mobile phone accessories", "Fashion stock and textiles", "Kitchen equipment", "Office chairs and desks", "Auto spare parts", "Fitness equipment", "Lighting fixtures"];
const goods: Goods[] = Array.from({ length: 40 }, (_, index) => {
  const number = 147 + index;
  const isStoryGood = index < 2;
  const status = isStoryGood ? "Delivered" : index < 5 ? "Loaded" : index < 9 ? "In transit" : index % 5 === 0 ? "Received" : "Stored";
  const receivedAt = iso(`2026-${String(8 + Math.floor(index / 15)).padStart(2, "0")}-${String((index % 23) + 1).padStart(2, "0")}`);
  const customerId = isStoryGood ? "cust-001" : customers[index % customers.length].id;
  const history = isStoryGood
    ? [
        { id: `hist-${number}-1`, date: receivedAt, event: "Goods received", location: "Receiving bay", note: "Condition checked on arrival." },
        { id: `hist-${number}-2`, date: iso("2026-09-19"), event: "Stored", location: "Bulk storage", note: "Moved to shelf B-02." },
        { id: `hist-${number}-3`, date: iso("2026-10-06"), event: "Loaded to container", location: "Tema Port", note: "Container AWAU-410782-6." },
        { id: `hist-${number}-4`, date: iso("2026-11-12"), event: "Delivered", location: "East Legon, Accra", note: "Received by Ama Mensah." },
      ]
    : [{ id: `hist-${number}-1`, date: receivedAt, event: "Goods received", location: "Receiving bay", note: "Demo receiving record." }];
  return {
    id: `good-${number}`, reference: `AWA-2026-${String(number).padStart(4, "0")}`, customerId,
    description: descriptions[index % descriptions.length], quantity: 1 + (index % 12),
    condition: index % 7 === 0 ? "Needs review" : index % 4 === 0 ? "Fragile" : "Good",
    receivedAt, notes: `Sample goods record from ${origins[index % origins.length]}.`,
    locationId: status === "Stored" || status === "Received" ? locations[index % locations.length].id : undefined,
    status, valueGHS: 350 + index * 185, history,
  };
});

const shipmentGroups = [
  ["good-147", "good-148"], ["good-149", "good-150", "good-151"], ["good-152", "good-153"],
  ["good-154", "good-155", "good-156"], ["good-157", "good-158"], ["good-159", "good-160", "good-161"],
  ["good-162", "good-163"], ["good-164", "good-165", "good-166"],
];
const shipments: Shipment[] = shipmentGroups.map((goodIds, index) => {
  const status: Shipment["status"] = (["Delivered", "In transit", "Ready", "In transit", "Arrived", "Draft", "Ready", "Delivered"] as Shipment["status"][])[index];
  const containerId = index < 6 ? `cnt-${String(index + 1).padStart(3, "0")}` : undefined;
  return {
    id: `shp-${String(index + 1).padStart(3, "0")}`, reference: `SHP-2026-${String(41 + index).padStart(3, "0")}`,
    customerIds: Array.from(new Set(goodIds.map((goodId) => goods.find((good) => good.id === goodId)?.customerId ?? "cust-001"))),
    goodIds, status, origin: origins[index % origins.length], destination: index % 2 ? "Tema, Ghana" : "Accra, Ghana",
    createdAt: iso(`2026-${String(9 + Math.floor(index / 3)).padStart(2, "0")}-${String(4 + index * 2).padStart(2, "0")}`),
    containerId, notes: index === 0 ? "Complete demo journey for Ama Home & Living." : "Consolidated customer shipment.",
  };
});

const containers: Container[] = [
  { id: "cnt-001", containerNo: "AWAU-410782-6", vessel: "MV Ocean Crest", voyage: "OC-1126", origin: "Guangzhou", port: "Tema", departure: "2026-10-06", eta: "2026-11-08", status: "Cleared", shipmentIds: ["shp-001"], notes: "Demo story container; cleared and delivered." },
  { id: "cnt-002", containerNo: "MSCU-229841-0", vessel: "MV Blue Horizon", voyage: "BH-204", origin: "Dubai", port: "Tema", departure: "2026-11-05", eta: "2026-12-02", status: "At sea", shipmentIds: ["shp-002"], notes: "ETA subject to port schedule." },
  { id: "cnt-003", containerNo: "TGHU-783500-2", vessel: "MV Atlantic Dawn", voyage: "AD-88", origin: "Hamburg", port: "Takoradi", departure: "2026-10-18", eta: "2026-11-26", status: "Arrived", shipmentIds: ["shp-003"], notes: "Awaiting inspection slot." },
  { id: "cnt-004", containerNo: "CMAU-114605-8", vessel: "MV Pearl of Asia", voyage: "PA-771", origin: "Guangzhou", port: "Tema", departure: "2026-11-17", eta: "2026-12-20", status: "At sea", shipmentIds: ["shp-004"], notes: "Standard consolidated freight." },
  { id: "cnt-005", containerNo: "FSCU-981155-3", vessel: "MV Gulf Runner", voyage: "GR-16", origin: "Dubai", port: "Tema", departure: "2026-09-14", eta: "2026-10-22", status: "Cleared", shipmentIds: ["shp-005"], notes: "Customs released." },
  { id: "cnt-006", containerNo: "HLCU-450238-1", vessel: "MV North Star", voyage: "NS-92", origin: "Hamburg", port: "Takoradi", departure: "2026-11-20", eta: "2026-12-28", status: "Loaded", shipmentIds: ["shp-006"], notes: "Vessel departure confirmed." },
];

const clearance = containers.map((container, index) => ({
  id: `clr-${String(index + 1).padStart(3, "0")}`, containerId: container.id,
  status: (["Cleared", "Pending", "Under inspection", "Held", "Cleared", "Pending"] as const)[index],
  notes: index === 2 ? "Inspection booked; importer documents received." : index === 3 ? "Awaiting revised invoice from shipper." : "Documentation is being tracked by the clearance team.",
  documents: index === 0 ? [{ id: "doc-001", name: "Commercial invoice.pdf", type: "Invoice", addedAt: iso("2026-10-03"), sharedCustomerIds: ["cust-001"] }, { id: "doc-002", name: "Packing list.pdf", type: "Packing list", addedAt: iso("2026-10-04"), sharedCustomerIds: ["cust-001"] }] : [],
}));

const deliveries: Delivery[] = Array.from({ length: 10 }, (_, index) => {
  const shipment = shipments[index % shipments.length];
  const customerId = shipment.customerIds[0] ?? "cust-001";
  return {
    id: `del-${String(index + 1).padStart(3, "0")}`, reference: `DEL-2026-${String(201 + index).padStart(3, "0")}`,
    shipmentId: shipment.id, customerId, driverId: drivers[index % drivers.length].id, vehicleId: vehicles[index % vehicles.length].id,
    dispatchDate: iso(`2026-${String(10 + Math.floor(index / 4)).padStart(2, "0")}-${String(3 + index * 2).padStart(2, "0")}`),
    status: (["Delivered", "Dispatched", "Scheduled", "Delivered", "Scheduled", "Cancelled", "Dispatched", "Scheduled", "Delivered", "Scheduled"] as const)[index],
    recipient: index === 0 ? "Ama Mensah" : index % 3 === 0 ? customers[index % customers.length].name : undefined,
    notes: index === 0 ? "All cartons received in good order." : "Sample dispatch record.",
    signatureUrl: undefined, costGHS: 120 + index * 35,
  };
});

const staff: Staff[] = [
  { id: "staff-001", name: "Nana Agyapong", email: "nana@awalogistics.gh", phone: "+233 24 900 1001", role: "Admin", active: true },
  { id: "staff-002", name: "Kofi Mensah", email: "kofi.ops@awalogistics.gh", phone: "+233 20 900 1002", role: "Warehouse", active: true },
  { id: "staff-003", name: "Esi Osei", email: "esi.ship@awalogistics.gh", phone: "+233 55 900 1003", role: "Shipping", active: true },
  { id: "staff-004", name: "Kwesi Tutu", email: "kwesi.clearance@awalogistics.gh", phone: "+233 24 900 1004", role: "Clearance", active: true },
  { id: "staff-005", name: "Adjoa Nyarko", email: "adjoa.delivery@awalogistics.gh", phone: "+233 27 900 1005", role: "Delivery", active: true },
  { id: "staff-006", name: "Yaw Koomson", email: "yaw.support@awalogistics.gh", phone: "+233 50 900 1006", role: "Warehouse", active: false },
];

const templates: MessageTemplate[] = [
  { id: "tpl-001", name: "Goods received", subject: "Your goods have arrived at our warehouse", body: "Hello {{name}}, your goods {{reference}} have been received and are being checked in. We will share the next update soon." },
  { id: "tpl-002", name: "Shipment departed", subject: "Your shipment is on its way", body: "Hello {{name}}, shipment {{reference}} has departed and is on its way to Ghana. Track it any time using your reference." },
  { id: "tpl-003", name: "Ready for delivery", subject: "Your goods are ready for delivery", body: "Hello {{name}}, your shipment is cleared and ready. Please confirm a convenient delivery time." },
];
const messages: Message[] = [
  { id: "msg-001", customerId: "cust-001", templateId: "tpl-003", channel: "WhatsApp", subject: "Your goods are ready for delivery", body: "Hello Ama, your shipment is cleared and ready for delivery. Reference AWA-2026-0147.", status: "Sent", createdAt: iso("2026-11-11") },
  { id: "msg-002", customerId: "cust-003", templateId: "tpl-002", channel: "Email", subject: "Shipment update", body: "Your salon equipment shipment has departed for Tema.", status: "Sent", createdAt: iso("2026-11-17") },
  { id: "msg-003", customerId: "cust-008", templateId: "tpl-001", channel: "Email", subject: "Goods received at warehouse", body: "Your office supplies are in the receiving bay.", status: "Draft", createdAt: iso("2026-11-22") },
];

export const seedData: AppData = {
  customers, goods, locations, shipments, containers, clearance, deliveries, drivers, vehicles, staff, templates, messages,
  audit: [
    { id: "audit-001", actor: "Nana Agyapong", action: "Created", entity: "Goods", entityId: "good-147", summary: "Received AWA-2026-0147 for Ama Home & Living", createdAt: iso("2026-09-15") },
    { id: "audit-002", actor: "Kofi Mensah", action: "Updated", entity: "Goods", entityId: "good-147", summary: "Moved AWA-2026-0147 to Bulk storage", createdAt: iso("2026-09-19") },
    { id: "audit-003", actor: "Esi Osei", action: "Updated", entity: "Container", entityId: "cnt-001", summary: "Marked AWAU-410782-6 as Cleared", createdAt: iso("2026-11-08") },
    { id: "audit-004", actor: "Adjoa Nyarko", action: "Updated", entity: "Delivery", entityId: "del-001", summary: "Confirmed delivery to Ama Mensah", createdAt: iso("2026-11-12") },
  ],
  settings: { companyName: "Awa Logistics", email: "hello@awalogistics.gh", phone: "+233 30 290 8400", address: "Tema Harbour Road, Tema, Ghana", supportHours: "Mon–Fri, 08:00–17:00 GMT" },
};

export const demoCustomer: Customer = customers[0];
export const demoCompanyCurrency = "GHS";
