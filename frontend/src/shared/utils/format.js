export function formatPrice(amount) {
  const numeric = Number(amount ?? 0);
  if (Number.isNaN(numeric)) return "$0.00";
  if (numeric === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: numeric % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatEventDate(isoDate) {
  if (!isoDate) return "Date TBA";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatEventTime(isoDate) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatShortTimestamp(isoDate) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function toLocalDateInputValue(isoDate) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toLocalTimeInputValue(isoDate) {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function hasEventStarted(isoDate, nowMs = Date.now()) {
  if (!isoDate) return false;
  const eventTime = new Date(isoDate).getTime();
  if (Number.isNaN(eventTime)) return false;
  return eventTime <= nowMs;
}

export function isEventSoldOut(event) {
  return Number(event?.seatsAvailable ?? 0) <= 0;
}

export function canBookEvent(event, nowMs = Date.now()) {
  if (!event) return false;
  return !hasEventStarted(event.date, nowMs) && !isEventSoldOut(event);
}

export function canCancelBooking(booking, nowMs = Date.now()) {
  if (!booking || booking.status !== "confirmed") return false;
  if (!booking.event?.date) return false;
  return !hasEventStarted(booking.event.date, nowMs);
}
