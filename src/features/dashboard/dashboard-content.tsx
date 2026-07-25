"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Minus, BarChart3, ArrowRight, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/header";
import { FloatingActionButton } from "@/components/layout/floating-action-button";
import { StatsCards } from "@/features/dashboard/stats-cards";
import { DashboardCharts } from "@/features/dashboard/dashboard-charts";
import { TransactionForm } from "@/features/transactions/transaction-form";
import { TransactionTable } from "@/features/transactions/transaction-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtime } from "@/components/providers/realtime-provider";
import {
  calculateDashboardStats,
  getMonthlyComparison,
  getCategorySpending,
  getExpenseTrend,
  getIncomeTrend,
} from "@/utils/calculations";
import type { Transaction } from "@/types";

export function DashboardContent() {
  const { transactions, isLoading, refreshTransactions } = useRealtime();
  const searchParams = useSearchParams();
  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState<"income" | "expense">("expense");
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Handle email verification success
  useEffect(() => {
    if (searchParams.get("verified") === "true") {
      toast.success("Email verified successfully! Welcome to FinanceTracker.", {
        icon: <CheckCircle className="h-4 w-4" />,
        duration: 5000,
      });
    }
  }, [searchParams]);

  const stats = useMemo(
    () => calculateDashboardStats(transactions),
    [transactions]
  );

  const monthlyData = useMemo(
    () => getMonthlyComparison(transactions),
    [transactions]
  );

  const categorySpending = useMemo(
    () => getCategorySpending(transactions),
    [transactions]
  );

  const expenseTrend = useMemo(
    () => getExpenseTrend(transactions),
    [transactions]
  );

  const incomeTrend = useMemo(
    () => getIncomeTrend(transactions),
    [transactions]
  );

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions]
  );

  function openForm(type: "income" | "expense") {
    setEditingTransaction(null);
    setFormType(type);
    setFormOpen(true);
  }

  if (isLoading) {
    return (
      <div>
        <Header title="Dashboard" description="Your financial overview" />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-[300px] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Dashboard" description="Your financial overview" />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <StatsCards stats={stats} />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap gap-3"
        >
          <Button onClick={() => openForm("income")} className="bg-success hover:bg-success/90">
            <Plus className="mr-2 h-4 w-4" /> Add Income
          </Button>
          <Button onClick={() => openForm("expense")} variant="destructive">
            <Minus className="mr-2 h-4 w-4" /> Add Expense
          </Button>
          <Link href="/reports">
            <Button variant="outline">
              <BarChart3 className="mr-2 h-4 w-4" /> View Reports
            </Button>
          </Link>
        </motion.div>

        <DashboardCharts
          monthlyData={monthlyData}
          categorySpending={categorySpending}
          expenseTrend={expenseTrend}
          incomeTrend={incomeTrend}
        />

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Transactions</CardTitle>
            <Link href="/transactions">
              <Button variant="ghost" size="sm">
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <TransactionTable
              transactions={recentTransactions}
              onEdit={(t) => {
                setEditingTransaction(t);
                setFormOpen(true);
              }}
              onRefresh={refreshTransactions}
            />
          </CardContent>
        </Card>
      </div>

      <FloatingActionButton
        onAddIncome={() => openForm("income")}
        onAddExpense={() => openForm("expense")}
      />

      <TransactionForm
        open={formOpen}
        onOpenChange={setFormOpen}
        transaction={editingTransaction}
        defaultType={formType}
        onSuccess={refreshTransactions}
      />
    </div>
  );
}
