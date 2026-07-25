import {
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
  parseISO,
  eachDayOfInterval,
  isWithinInterval,
} from "date-fns";
import type {
  Transaction,
  DashboardStats,
  MonthlyData,
  CategorySpending,
  BudgetWithSpending,
  Budget,
} from "@/types";

const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#64748b",
];

export function calculateDashboardStats(
  transactions: Transaction[],
  monthKey?: string
): DashboardStats {
  const currentMonth = monthKey ?? format(new Date(), "yyyy-MM");

  const monthTransactions = transactions.filter((t) =>
    t.date.startsWith(currentMonth)
  );

  const totalIncome = monthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const allIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const allExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const monthlySavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (monthlySavings / totalIncome) * 100 : 0;

  return {
    currentBalance: allIncome - allExpenses,
    totalIncome,
    totalExpenses,
    monthlySavings,
    savingsRate,
  };
}

export function getMonthlyComparison(
  transactions: Transaction[],
  months = 6
): MonthlyData[] {
  const result: MonthlyData[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthKey = format(date, "yyyy-MM");
    const monthLabel = format(date, "MMM");

    const monthTransactions = transactions.filter((t) =>
      t.date.startsWith(monthKey)
    );

    result.push({
      month: monthLabel,
      income: monthTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0),
      expenses: monthTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0),
    });
  }

  return result;
}

export function getCategorySpending(
  transactions: Transaction[],
  monthKey?: string
): CategorySpending[] {
  const currentMonth = monthKey ?? format(new Date(), "yyyy-MM");

  const expenses = transactions.filter(
    (t) => t.type === "expense" && t.date.startsWith(currentMonth)
  );

  const categoryMap = new Map<string, number>();

  expenses.forEach((t) => {
    const current = categoryMap.get(t.category) ?? 0;
    categoryMap.set(t.category, current + Number(t.amount));
  });

  return Array.from(categoryMap.entries())
    .map(([category, amount], index) => ({
      category,
      amount,
      fill: CHART_COLORS[index % CHART_COLORS.length],
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getExpenseTrend(
  transactions: Transaction[],
  months = 6
): { month: string; amount: number }[] {
  const result: { month: string; amount: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthKey = format(date, "yyyy-MM");

    const amount = transactions
      .filter((t) => t.type === "expense" && t.date.startsWith(monthKey))
      .reduce((sum, t) => sum + Number(t.amount), 0);

    result.push({ month: format(date, "MMM"), amount });
  }

  return result;
}

export function getIncomeTrend(
  transactions: Transaction[],
  months = 6
): { month: string; amount: number }[] {
  const result: { month: string; amount: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthKey = format(date, "yyyy-MM");

    const amount = transactions
      .filter((t) => t.type === "income" && t.date.startsWith(monthKey))
      .reduce((sum, t) => sum + Number(t.amount), 0);

    result.push({ month: format(date, "MMM"), amount });
  }

  return result;
}

export function getBudgetsWithSpending(
  budgets: Budget[],
  transactions: Transaction[]
): BudgetWithSpending[] {
  return budgets.map((budget) => {
    const spending = transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.category === budget.category &&
          t.date.startsWith(budget.month)
      )
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const remaining = budget.monthly_limit - spending;
    const percentage = Math.min(
      (spending / budget.monthly_limit) * 100,
      100
    );

    return {
      ...budget,
      currentSpending: spending,
      remaining,
      percentage,
      exceeded: spending > budget.monthly_limit,
    };
  });
}

export function getAverageDailySpending(
  transactions: Transaction[],
  monthKey?: string
): number {
  const currentMonth = monthKey ?? format(new Date(), "yyyy-MM");
  const [year, month] = currentMonth.split("-").map(Number);
  const monthStart = startOfMonth(new Date(year, month - 1));
  const monthEnd = endOfMonth(monthStart);
  const today = new Date();

  const endDate = today < monthEnd ? today : monthEnd;

  const expenses = transactions.filter(
    (t) =>
      t.type === "expense" &&
      isWithinInterval(parseISO(t.date), { start: monthStart, end: endDate })
  );

  const total = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
  const days = eachDayOfInterval({ start: monthStart, end: endDate }).length;

  return days > 0 ? total / days : 0;
}

export function getHighestTransaction(
  transactions: Transaction[],
  type: "income" | "expense",
  monthKey?: string
): Transaction | null {
  let filtered = transactions.filter((t) => t.type === type);

  if (monthKey) {
    filtered = filtered.filter((t) => t.date.startsWith(monthKey));
  }

  if (filtered.length === 0) return null;

  return filtered.reduce((max, t) =>
    Number(t.amount) > Number(max.amount) ? t : max
  );
}

export function filterTransactions(
  transactions: Transaction[],
  filters: {
    search?: string;
    type?: "income" | "expense" | "all";
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    amountMin?: number;
    amountMax?: number;
    sort?: string;
  }
): Transaction[] {
  let result = [...transactions];

  if (filters.search) {
    const search = filters.search.toLowerCase();
    result = result.filter(
      (t) =>
        t.description?.toLowerCase().includes(search) ||
        t.category.toLowerCase().includes(search) ||
        t.amount.toString().includes(search) ||
        t.date.includes(search)
    );
  }

  if (filters.type && filters.type !== "all") {
    result = result.filter((t) => t.type === filters.type);
  }

  if (filters.category && filters.category !== "all") {
    result = result.filter((t) => t.category === filters.category);
  }

  if (filters.dateFrom) {
    result = result.filter((t) => t.date >= filters.dateFrom!);
  }

  if (filters.dateTo) {
    result = result.filter((t) => t.date <= filters.dateTo!);
  }

  if (filters.amountMin !== undefined) {
    result = result.filter((t) => Number(t.amount) >= filters.amountMin!);
  }

  if (filters.amountMax !== undefined) {
    result = result.filter((t) => t.amount <= filters.amountMax!);
  }

  switch (filters.sort) {
    case "oldest":
      result.sort((a, b) => a.date.localeCompare(b.date));
      break;
    case "highest":
      result.sort((a, b) => Number(b.amount) - Number(a.amount));
      break;
    case "lowest":
      result.sort((a, b) => Number(a.amount) - Number(b.amount));
      break;
    default:
      result.sort((a, b) => b.date.localeCompare(a.date));
  }

  return result;
}
