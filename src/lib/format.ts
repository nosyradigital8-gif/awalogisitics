export const formatGHS = (amount: number) => new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS", maximumFractionDigits: 0 }).format(amount);
export const shortDate = (value?: string) => value ? new Intl.DateTimeFormat("en-GH", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value)) : "—";
export const dateTime = (value?: string) => value ? new Intl.DateTimeFormat("en-GH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
export const makeId = (prefix = "rec") => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 11)}`;
export const today = () => new Date().toISOString().slice(0, 10);
export const titleCase = (value: string) => value.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
