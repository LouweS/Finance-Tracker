"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { subMonths, format, addDays } from "date-fns";

const EXPENSE_DATA = [
  { category: "Food", min: 300, max: 800 },
  { category: "Bills", min: 150, max: 350 },
  { category: "Rent", min: 1200, max: 1800 },
  { category: "Transportation", min: 100, max: 300 },
  { category: "Shopping", min: 50, max: 400 },
  { category: "Entertainment", min: 30, max: 200 },
  { category: "Healthcare", min: 50, max: 250 },
  { category: "Education", min: 0, max: 150 },
  { category: "Travel", min: 0, max: 500 },
];

const INCOME_DATA = [
  { category: "Salary", amount: 5500 },
  { category: "Freelance", min: 0, max: 1500 },
  { category: "Business", min: 0, max: 800 },
  { category: "Bonus", min: 0, max: 2000 },
  { category: "Investments", min: 50, max: 500 },
  { category: "Gifts", min: 0, max: 200 },
];

function randomBetween(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDayInMonth(year: number, month: number): string {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const day = Math.floor(Math.random() * daysInMonth) + 1;
  return format(new Date(year, month, day), "yyyy-MM-dd");
}

export async function seedDemoData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { count } = await supabase
    .from("transactions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (count && count > 0) {
    return { error: "Data already exists. Clear transactions first." };
  }

  const transactions: {
    user_id: string;
    amount: number;
    type: string;
    category: string;
    description: string;
    date: string;
  }[] = [];

  const now = new Date();

  for (let m = 11; m >= 0; m--) {
    const monthDate = subMonths(now, m);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();

    transactions.push({
      user_id: user.id,
      amount: 5500,
      type: "income",
      category: "Salary",
      description: "Monthly salary",
      date: format(new Date(year, month, 1), "yyyy-MM-dd"),
    });

    for (const income of INCOME_DATA.slice(1)) {
      const amount = randomBetween(income.min!, income.max!);
      if (amount > 50) {
        transactions.push({
          user_id: user.id,
          amount,
          type: "income",
          category: income.category,
          description: `${income.category} income`,
          date: randomDayInMonth(year, month),
        });
      }
    }

    for (const expense of EXPENSE_DATA) {
      const numTransactions = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < numTransactions; i++) {
        transactions.push({
          user_id: user.id,
          amount: randomBetween(expense.min, expense.max / numTransactions),
          type: "expense",
          category: expense.category,
          description: `${expense.category} expense`,
          date: randomDayInMonth(year, month),
        });
      }
    }
  }

  const { error } = await supabase.from("transactions").insert(transactions);

  if (error) return { error: error.message };

  const currentMonth = format(now, "yyyy-MM");
  const budgets = [
    { category: "Food", monthly_limit: 600 },
    { category: "Bills", monthly_limit: 300 },
    { category: "Rent", monthly_limit: 1500 },
    { category: "Transportation", monthly_limit: 250 },
    { category: "Shopping", monthly_limit: 300 },
    { category: "Entertainment", monthly_limit: 200 },
  ].map((b) => ({
    user_id: user.id,
    ...b,
    month: currentMonth,
  }));

  await supabase.from("budgets").insert(budgets);

  const goals = [
    {
      user_id: user.id,
      name: "Emergency Fund",
      target_amount: 10000,
      current_amount: 3500,
      deadline: format(addDays(now, 180), "yyyy-MM-dd"),
      status: "in_progress",
    },
    {
      user_id: user.id,
      name: "Vacation to Japan",
      target_amount: 5000,
      current_amount: 1200,
      deadline: format(addDays(now, 365), "yyyy-MM-dd"),
      status: "in_progress",
    },
    {
      user_id: user.id,
      name: "New Laptop",
      target_amount: 2000,
      current_amount: 2000,
      deadline: format(addDays(now, 90), "yyyy-MM-dd"),
      status: "completed",
    },
  ];

  await supabase.from("goals").insert(goals);

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/goals");
  revalidatePath("/reports");

  return { success: true, count: transactions.length };
}
