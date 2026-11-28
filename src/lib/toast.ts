export type ToastKind = "success" | "error";
export const notify = (message: string, kind: ToastKind = "success") => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("awa:toast", { detail: { message, kind } }));
};
