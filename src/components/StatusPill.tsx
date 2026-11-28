export function StatusPill({ value }: { value?: string }) {
  const normalized = (value ?? "Unknown").toLowerCase();
  const color = normalized.includes("deliver") || normalized === "cleared" || normalized === "available" || normalized === "good" || normalized === "active" || normalized === "sent" ? "green"
    : normalized.includes("transit") || normalized === "arrived" || normalized === "loaded" || normalized === "ready" || normalized === "stored" ? "blue"
    : normalized.includes("inspection") || normalized === "dispatched" || normalized === "on delivery" || normalized === "draft" ? "cyan"
    : normalized.includes("held") || normalized.includes("cancel") || normalized.includes("inactive") || normalized.includes("review") || normalized.includes("maintenance") ? "red"
    : normalized.includes("pending") || normalized.includes("scheduled") || normalized.includes("receiv") || normalized.includes("sea") ? "amber" : "gray";
  return <span className={`status-pill ${color}`}>{value ?? "Unknown"}</span>;
}
