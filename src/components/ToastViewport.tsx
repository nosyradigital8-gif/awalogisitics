"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

type ToastItem = { id: number; message: string; kind: "success" | "error" };
export function ToastViewport() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; kind: "success" | "error" }>).detail;
      const id = Date.now() + Math.random();
      setItems((current) => [...current, { id, ...detail }]);
      window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 4200);
    };
    window.addEventListener("awa:toast", onToast);
    return () => window.removeEventListener("awa:toast", onToast);
  }, []);
  return <div className="toast-viewport" aria-live="polite">{items.map((item) => <div key={item.id} className={`toast${item.kind === "error" ? " error" : ""}`}>
    {item.kind === "error" ? <XCircle size={16} color="#c74d54" /> : <CheckCircle2 size={16} color="#15966c" />}
    <div><strong>{item.kind === "error" ? "Could not complete" : "Done"}</strong><p>{item.message}</p></div>
    <button onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} aria-label="Dismiss notification"><X size={13} /></button>
  </div>)}</div>;
}
