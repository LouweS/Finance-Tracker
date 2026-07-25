"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getDemoSession } from "@/lib/auth/demo-auth";
import type { Transaction, Budget, Goal } from "@/types";

// Demo data generator
function generateDemoData() {
  const transactions: Transaction[] = [];
  const budgets: Budget[] = [];
  const goals: Goal[] = [];
  
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  for (let m = 0; m < 12; m++) {
    const month = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const year = month.getFullYear();
    const mon = month.getMonth();
    const monthKey = `${year}-${String(mon + 1).padStart(2, "0")}`;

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
        id: `${cat.toLowerCase()}-${m}-${Math.random()}`,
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

interface RealtimeContextType {
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  refreshTransactions: () => Promise<void>;
  refreshBudgets: () => Promise<void>;
  refreshGoals: () => Promise<void>;
  isLoading: boolean;
  isDemo: boolean;
}

const RealtimeContext = createContext<RealtimeContextType | null>(null);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const supabase = createClient();

  const refreshTransactions = useCallback(async () => {
    if (isDemo) {
      const data = generateDemoData();
      setTransactions(data.transactions);
      return;
    }
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .order("date", { ascending: false });
    if (data) setTransactions(data);
  }, [supabase, isDemo]);

  const refreshBudgets = useCallback(async () => {
    if (isDemo) {
      const data = generateDemoData();
      setBudgets(data.budgets);
      return;
    }
    const { data } = await supabase.from("budgets").select("*");
    if (data) setBudgets(data);
  }, [supabase, isDemo]);

  const refreshGoals = useCallback(async () => {
    if (isDemo) {
      const data = generateDemoData();
      setGoals(data.goals);
      return;
    }
    const { data } = await supabase.from("goals").select("*");
    if (data) setGoals(data);
  }, [supabase, isDemo]);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      
      // Check for demo mode
      const demoSession = getDemoSession();
      if (demoSession) {
        setIsDemo(true);
        const data = generateDemoData();
        setTransactions(data.transactions);
        setBudgets(data.budgets);
        setGoals(data.goals);
        setIsLoading(false);
        return;
      }

      await Promise.all([
        refreshTransactions(),
        refreshBudgets(),
        refreshGoals(),
      ]);
      setIsLoading(false);
    }
    loadData();

    // Skip realtime subscriptions in demo mode
    if (isDemo) return;

    const transactionChannel = supabase
      .channel("transactions-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        () => refreshTransactions()
      )
      .subscribe();

    const budgetChannel = supabase
      .channel("budgets-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "budgets" },
        () => refreshBudgets()
      )
      .subscribe();

    const goalChannel = supabase
      .channel("goals-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "goals" },
        () => refreshGoals()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(transactionChannel);
      supabase.removeChannel(budgetChannel);
      supabase.removeChannel(goalChannel);
    };
  }, [supabase, refreshTransactions, refreshBudgets, refreshGoals, isDemo]);

  return (
    <RealtimeContext.Provider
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
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error("useRealtime must be used within RealtimeProvider");
  }
  return context;
}
