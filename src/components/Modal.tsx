"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Modal({ title, description, onClose, children, footer, wide = false }: {
  title: string; description?: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`modal${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div><button className="close-btn" onClick={onClose} aria-label="Close dialog"><X size={16} /></button></header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </section>
    </div>
  );
}

export function ConfirmDialog({ title, body, confirmLabel = "Delete record", onCancel, onConfirm, danger = true }: {
  title: string; body: string; confirmLabel?: string; onCancel: () => void; onConfirm: () => void; danger?: boolean;
}) {
  return (
    <Modal title={title} description="Please confirm this action." onClose={onCancel} footer={<><button className="btn btn-secondary" onClick={onCancel}>Keep record</button><button className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={onConfirm}>{confirmLabel}</button></>}>
      <div className="callout warning">{body}</div>
    </Modal>
  );
}
