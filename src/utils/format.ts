import { format, parseISO } from "date-fns";
import { CURRENCIES } from "@/lib/constants/categories";

export function formatCurrency(
  amount: number,
  currency = "USD",
  compact = false
): string {
  const currencyInfo = CURRENCIES.find((c) => c.value === currency);
  const symbol = currencyInfo?.symbol ?? "$";

  if (compact && Math.abs(amount) >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}k`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date, pattern = "MMM d, yyyy"): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, pattern);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getMonthKey(date: Date = new Date()): string {
  return format(date, "yyyy-MM");
}

export function getMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return format(date, "MMMM yyyy");
}

export function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
