# Awa Logistics Management Demo

A sample-data-only warehouse and logistics dashboard for Awa Logistics (Ghana), prepared by Nosyra Digital. Built with Next.js App Router, TypeScript, Tailwind CSS, Recharts, lucide-react, react-hook-form, Zod and Zustand.

## Run locally

Requirements: Node.js 20.9 or newer and npm 10.9.9 (pinned in `package.json`).

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The application has no database, server API or third-party service dependency. Changes are saved to this browser's localStorage. Use **Settings → Reset demo data** to restore the seed state.

Useful checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Demo login roles

Open `/login` and choose a role; no password is required.

- **Admin:** all sections, staff and role administration, audit log and settings.
- **Warehouse:** customers, receiving, goods and warehouse locations.
- **Shipping:** customers, shipments and containers.
- **Clearance:** containers, clearance statuses and documents.
- **Delivery:** deliveries, drivers and vehicles.
- **Customer:** read-only portal for Ama Mensah by default; a staff role can select a customer profile when switching to Customer from Settings. The customer sees only that profile's own goods and shipments.

The public `/track` page does not require login. Try **AWA-2026-0147**.

## Demo story

Ama Mensah of Ama Home & Living has two goods records received at the warehouse, moved into bulk storage, loaded into container **AWAU-410782-6**, cleared at Tema and delivered in East Legon. Follow the goods reference `AWA-2026-0147` in `/track`; inspect its shipment, container, clearance documents, delivery and audit activity from the Admin workspace. The seed also includes 12 Ghanaian customers, 40 goods records, 8 shipments, 6 containers, 10 deliveries, 6 staff, 5 drivers, Tema and Takoradi ports, and origins in Guangzhou, Dubai and Hamburg.

## Main capabilities

Create, search, filter, sort, view, edit and delete supported records across customers, goods, warehouse locations, shipments, containers, clearance, deliveries, drivers, vehicles, staff, templates and messages. Shipment/customer/goods/container links stay synchronized; relationship checks block unsafe deletion. Goods location moves are added to item history; create/update/delete operations generate audit entries. Container manifest downloads are created client-side as PDF and Excel (ExcelJS). Email is preview-only; WhatsApp opens a prefilled `wa.me` link and still requires a manual send. File/photo previews are stored locally with the sample data and uploads are capped at 1 MB to reduce browser-storage issues.

Responsive navigation uses a full desktop sidebar, collapsible tablet rail, and role-aware mobile bottom tabs with a More sheet. The six-step Start demo tour explains the key workflows.

## Deploy to Vercel

1. Push the project to a GitHub repository or create a fork pull request and merge it into the deployment repository.
2. In Vercel, choose **Add New → Project**, import the repository, and keep the detected Next.js defaults.
3. Use the standard build command (`npm run build`) and no environment variables are required.
4. Deploy. Each visitor's demo edits remain only in that visitor's browser; they are not shared between users and are not durable backend records.

## Future real API boundary

Typed sample data and the local service adapter are intentionally separated. Seed records and shared types live under `src/data` and `src/types.ts`; CRUD contracts are under `src/services/index.ts`; `src/store/useAppStore.ts` owns the UI state and localStorage persistence. To replace the demo adapter, implement the same list/get/create/update/delete functions in `src/services`, then connect those functions to an authenticated API and update the store's hydration/mutation flow. Screens can continue consuming the same typed operations instead of embedding persistence logic.

## Sample-only limitations

This is a functional client-side demo, not a production multi-user system. It does not send email, process payments, or synchronize data across browsers. Use synthetic data for testing. Do not upload confidential customer records.
