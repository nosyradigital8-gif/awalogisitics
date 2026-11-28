"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Mail, MessageCircle } from "lucide-react";
import type { AppData, Message } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { makeId } from "@/lib/format";
import { notify } from "@/lib/toast";
import { Modal } from "@/components/Modal";

export function MessageComposer({ data, onClose }: { data: AppData; onClose: () => void }) {
  const createRecord = useAppStore((state) => state.createRecord);
  const [customerId, setCustomerId] = useState(data.customers[0]?.id ?? "");
  const [templateId, setTemplateId] = useState(data.templates[0]?.id ?? "");
  const [channel, setChannel] = useState<"Email" | "WhatsApp">("Email");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const customer = data.customers.find((item) => item.id === customerId);
  const template = data.templates.find((item) => item.id === templateId);
  const preview = useMemo(() => {
    const base = body || template?.body || "";
    const reference = data.goods.find((good) => good.customerId === customerId)?.reference ?? "your goods";
    return base.replaceAll("{{name}}", customer?.name ?? "there").replaceAll("{{reference}}", reference);
  }, [body, customer?.name, customerId, data.goods, template?.body]);
  const prepare = () => {
    if (!customer || !template) { notify("Choose a customer and a message template.", "error"); return false; }
    setSubject(subject || template.subject);
    setBody(preview);
    setShowPreview(true);
    return true;
  };
  const saveMessage = (messageChannel: "Email" | "WhatsApp") => {
    if (!customer) return;
    const draft: Omit<Message, "id"> = {
      customerId, templateId: template?.id, channel: messageChannel,
      subject: subject || template?.subject || "Customer update", body: preview, status: "Draft", createdAt: new Date().toISOString(),
    };
    const result = createRecord("messages", { ...draft, id: makeId("msg") });
    if (!result.ok) { notify(result.error ?? "Could not save the message.", "error"); return; }
    notify(messageChannel === "Email" ? "Email preview saved to the message log. No email was sent." : "WhatsApp draft saved. Review and tap Send in WhatsApp.");
    onClose();
  };
  const openWhatsApp = () => {
    if (!prepare()) return;
    if (!customer) return;
    const phone = customer.phone.replace(/\D/g, "");
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(preview)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    saveMessage("WhatsApp");
  };
  return <Modal title="Compose customer update" description="Preview an email or prepare a WhatsApp message. No email service is connected." onClose={onClose} footer={<><button className="btn btn-secondary" onClick={onClose}>Cancel</button>{channel === "Email" ? <button className="btn btn-primary" onClick={() => { if (prepare()) saveMessage("Email"); }}><Mail size={14} /> Save email preview</button> : <button className="btn btn-primary" onClick={openWhatsApp}><MessageCircle size={14} /> Open WhatsApp</button>}</>}>
    <div className="form-grid">
      <label className="form-field"><span className="form-label">Customer</span><select className="form-control" value={customerId} onChange={(event) => setCustomerId(event.target.value)}>{data.customers.map((item) => <option value={item.id} key={item.id}>{item.name} · {item.business}</option>)}</select></label>
      <label className="form-field"><span className="form-label">Template</span><select className="form-control" value={templateId} onChange={(event) => { setTemplateId(event.target.value); setBody(""); setSubject(""); }}>{data.templates.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
      <label className="form-field"><span className="form-label">Channel</span><select className="form-control" value={channel} onChange={(event) => setChannel(event.target.value as "Email" | "WhatsApp")}><option>Email</option><option>WhatsApp</option></select></label>
      {channel === "Email" && <label className="form-field"><span className="form-label">Subject</span><input className="form-control" value={subject || template?.subject || ""} onChange={(event) => setSubject(event.target.value)} /></label>}
      <label className="form-field full"><span className="form-label">Message</span><textarea className="form-control" rows={4} value={body || template?.body || ""} onChange={(event) => setBody(event.target.value)} /></label>
      <div className="form-field full"><button type="button" className="btn btn-secondary" onClick={prepare}><ExternalLink size={13} /> Preview message</button></div>
    </div>
    {showPreview && <div className="detail-section"><h3>{channel === "Email" ? "Email preview" : "WhatsApp message preview"}</h3><div className="card card-pad" style={{ background: "#fbfdfe" }}>
      {channel === "Email" && <><div className="form-help">To: {customer?.email}</div><div style={{ fontSize: 12, fontWeight: 800, margin: "8px 0" }}>{subject || template?.subject}</div></>}
      <p style={{ fontSize: 11, lineHeight: 1.7, whiteSpace: "pre-wrap", margin: 0 }}>{preview}</p>
      {channel === "WhatsApp" && <p className="form-help" style={{ marginTop: 10 }}>WhatsApp opens with this text prefilled. Review it and tap Send in WhatsApp.</p>}
    </div></div>}
  </Modal>;
}
