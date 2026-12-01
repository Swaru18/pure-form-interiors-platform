const IST = "Asia/Kolkata";
export const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
export const day = (d: string | null) => d ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: IST }).format(new Date(d)) : "Not set";
export const when = (d: string | null) => d ? new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: IST }).format(new Date(d)) : "Not set";
export const words = (s: string) => { const t = s.replaceAll("_", " "); return t.charAt(0).toUpperCase() + t.slice(1); };
/** yyyy-mm-dd in India, offset by whole days. */
export const isoDay = (offset = 0) => new Intl.DateTimeFormat("en-CA", { timeZone: IST }).format(new Date(Date.now() + offset * 864e5));
/** yyyy-mm-ddThh:mm in India, for datetime-local inputs. */
export const istLocal = (d: string | null) => d ? new Date(new Date(d).getTime() + 5.5 * 36e5).toISOString().slice(0, 16) : "";
