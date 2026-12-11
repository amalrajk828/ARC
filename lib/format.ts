export function formatInr(amount: number | null | undefined, quoteManually?: boolean): string {
  if (quoteManually || amount === null || amount === undefined) {
    return "Quote manually";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatRelativeDaysLeft(iso: string | null | undefined): string {
  if (!iso) return "No cache";
  const diffMs = new Date(iso).getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Refresh due";
  return `${days}d ToS window`;
}
