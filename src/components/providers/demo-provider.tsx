"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Transaction, Budget, Goal } from "@/types";
import { getDemoSession } from "@/lib/auth/demo-auth";

// Generate demo data
function generateDemoData() {
  const transactions: Transaction[] = [];
  const budgets: Budget[] = [];
  const goals: Goal[] = [];
  
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Generate 12 months of transactions
  for (let m = 0; m < 12; m++) {
    const month = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const year = month.getFullYear();
    const mon = month.getMonth();
    const monthKey = `${year}-${String(mon + 1).padStart(2, "0")}`;

    // Salary
    transactions.push({
      id: `salary-${m}`,
      user_id: "demo-user-123",
      amount: 5500,
      type: "income",
      category: "Salary",
      description: "Monthly salary",
      date: `${monthKey}-01`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    // Random expenses
    const expenseCategories = ["Food", "Bills", "Rent", "Transportation", "Shopping", "Entertainment", "Healthcare"];
    expenseCategories.forEach((cat) => {
      const amounts: Record<string, number> = {
        Food: Math.random() * 400 + 200,
        Bills: Math.random() * 200 + 100,
        Rent: 1500,
        Transportation: Math.random() * 200 + 50,
        Shopping: Math.random() * 300 + 50,
        Entertainment: Math.random() * 150 + 30,
        Healthcare: Math.random() * 100 + 20,
      };
      transactions.push({
        id: `${cat.toLowerCase()}-${m}`,
        user_id: "demo-user-123",
        amount: Math.round(amounts[cat] * 100) / 100,
        type: "expense",
        category: cat,
        description: `${cat} expense`,
        date: `${monthKey}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, "0")}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    });
  }

  // Current month budgets
  const budgetCategories = [
    { category: "Food", limit: 600 },
    { category: "Bills", limit: 300 },
    { category: "Rent", limit: 1500 },
    { category: "Transportation", limit: 250 },
    { category: "Shopping", limit: 300 },
    { category: "Entertainment", limit: 200 },
  ];

  budgetCategories.forEach((b, i) => {
    budgets.push({
      id: `budget-${i}`,
      user_id: "demo-user-123",
      category: b.category,
      monthly_limit: b.limit,
      month: currentMonth,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  });

  // Goals
  goals.push({
    id: "goal-1",
    user_id: "demo-user-123",
    name: "Emergency Fund",
    target_amount: 10000,
    current_amount: 3500,
    deadline: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    status: "in_progress",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  goals.push({
    id: "goal-2",
    user_id: "demo-user-123",
    name: "Vacation to Japan",
    target_amount: 5000,
    current_amount: 1200,
    deadline: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    status: "in_progress",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  goals.push({
    id: "goal-3",
    user_id: "demo-user-123",
    name: "New Laptop",
    target_amount: 2000,
    current_amount: 2000,
    deadline: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    status: "completed",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  return { transactions: transactions.reverse(), budgets, goals };
}

interface DemoContextType {
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  refreshTransactions: () => void;
  refreshBudgets: () => void;
  refreshGoals: () => void;
  isLoading: boolean;
  isDemo: boolean;
}

const DemoContext = createContext<DemoContextType | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const refreshTransactions = useCallback(() => {
    const data = generateDemoData();
    setTransactions(data.transactions);
  }, []);

  const refreshBudgets = useCallback(() => {
    const data = generateDemoData();
    setBudgets(data.budgets);
  }, []);

  const refreshGoals = useCallback(() => {
    const data = generateDemoData();
    setGoals(data.goals);
  }, []);

  useEffect(() => {
    const demoSession = getDemoSession();
    setIsDemo(!!demoSession);

    if (demoSession) {
      const data = generateDemoData();
      setTransactions(data.transactions);
      setBudgets(data.budgets);
      setGoals(data.goals);
    }
    setIsLoading(false);
  }, []);

  return (
    <DemoContext.Provider
      value={{
        transactions,
        budgets,
        goals,
        refreshTransactions,
        refreshBudgets,
        refreshGoals,
        isLoading,
        isDemo,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used within DemoProvider");
  }
  return context;
}
