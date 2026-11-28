import type { Metadata } from "next";
import "./globals.css";
import { ToastViewport } from "@/components/ToastViewport";

export const metadata: Metadata = {
  title: "Awa Logistics | Warehouse & Shipments",
  description: "Awa Logistics Ghana operations demo prepared by Nosyra Digital.",
  applicationName: "Awa Logistics",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<ToastViewport /></body></html>;
}
