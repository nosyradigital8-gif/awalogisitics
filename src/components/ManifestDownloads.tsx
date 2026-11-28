"use client";

import { Download } from "lucide-react";
import ExcelJS from "exceljs";
import type { AppData, Container } from "@/types";
import { notify } from "@/lib/toast";

function rowsFor(container: Container, data: AppData) {
  const shipments = data.shipments.filter((shipment) => container.shipmentIds.includes(shipment.id));
  const goods = data.goods.filter((good) => shipments.some((shipment) => shipment.goodIds.includes(good.id)));
  return goods.map((good) => ({
    Reference: good.reference,
    Customer: data.customers.find((customer) => customer.id === good.customerId)?.name ?? "Unknown customer",
    Business: data.customers.find((customer) => customer.id === good.customerId)?.business ?? "",
    Description: good.description,
    Quantity: good.quantity,
    Condition: good.condition,
    Status: good.status,
  }));
}
export function ManifestDownloads({ container, data }: { container: Container; data: AppData }) {
  const downloadExcel = async () => {
    try {
      const rows = rowsFor(container, data);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Manifest");
      worksheet.columns = [
        { header: "Reference", key: "Reference", width: 18 }, { header: "Customer", key: "Customer", width: 22 },
        { header: "Business", key: "Business", width: 26 }, { header: "Description", key: "Description", width: 36 },
        { header: "Quantity", key: "Quantity", width: 12 }, { header: "Condition", key: "Condition", width: 16 },
        { header: "Status", key: "Status", width: 16 },
      ];
      if (rows.length) worksheet.addRows(rows);
      else worksheet.addRow({ Reference: "No goods are assigned to this container yet." });
      worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      worksheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3A5F" } };
      const buffer = await workbook.xlsx.writeBuffer();
      const url = URL.createObjectURL(new Blob([buffer as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = `${container.containerNo}-manifest.xlsx`; anchor.click();
      URL.revokeObjectURL(url);
      notify("Excel manifest downloaded.");
    } catch { notify("Could not create the Excel manifest.", "error"); }
  };
  const downloadPdf = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const rows = rowsFor(container, data);
      const pdf = new jsPDF({ orientation: "landscape" });
      pdf.setFontSize(15); pdf.text("Awa Logistics · Container Manifest", 14, 16);
      pdf.setFontSize(9); pdf.text(`${container.containerNo}  ·  ${container.origin} to ${container.port}  ·  ETA ${container.eta}`, 14, 23);
      autoTable(pdf, {
        startY: 30, head: [["Reference", "Customer", "Business", "Description", "Qty", "Condition", "Status"]],
        body: rows.map((row) => [row.Reference, row.Customer, row.Business, row.Description, String(row.Quantity), row.Condition, row.Status]),
        styles: { fontSize: 8, cellPadding: 3 }, headStyles: { fillColor: [31, 58, 95] },
      });
      pdf.save(`${container.containerNo}-manifest.pdf`);
      notify("PDF manifest downloaded.");
    } catch { notify("Could not create the PDF manifest.", "error"); }
  };
  return <div className="heading-actions"><button className="btn btn-secondary btn-small" onClick={downloadPdf}><Download size={13} /> PDF manifest</button><button className="btn btn-secondary btn-small" onClick={downloadExcel}><Download size={13} /> Excel manifest</button></div>;
}
