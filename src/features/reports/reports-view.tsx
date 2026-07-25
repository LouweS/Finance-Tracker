"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatPercent, getMonthKey, getMonthLabel } from "@/utils/format";
import {
  calculateDashboardStats,
  getCategorySpending,
  getHighestTransaction,
  getAverageDailySpending,
  getMonthlyComparison,
} from "@/utils/calculations";
import { exportToCSV, exportToPDF } from "@/utils/export";
import { useRealtime } from "@/components/providers/realtime-provider";
import { format, subMonths } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function ReportsView() {
  const { transactions } = useRealtime();
  const [reportType, setReportType] = useState<"monthly" | "yearly">("monthly");
  const currentMonth = getMonthKey();

  const monthlyStats = useMemo(
    () => calculateDashboardStats(transactions, currentMonth),
    [transactions, currentMonth]
  );

  const yearlyStats = useMemo(() => {
    const year = format(new Date(), "yyyy");
    const yearTransactions = transactions.filter((t) => t.date.startsWith(year));
    return calculateDashboardStats(yearTransactions);
  }, [transactions]);

  const categorySpending = useMemo(
    () => getCategorySpending(transactions, currentMonth),
    [transactions, currentMonth]
  );

  const highestExpense = useMemo(
    () => getHighestTransaction(transactions, "expense", currentMonth),
    [transactions, currentMonth]
  );

  const highestIncome = useMemo(
    () => getHighestTransaction(transactions, "income", currentMonth),
    [transactions, currentMonth]
  );

  const avgDailySpending = useMemo(
    () => getAverageDailySpending(transactions, currentMonth),
    [transactions, currentMonth]
  );

  const yearlyComparison = useMemo(() => {
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthKey = format(date, "yyyy-MM");
      const monthTransactions = transactions.filter((t) => t.date.startsWith(monthKey));
      months.push({
        month: format(date, "MMM yyyy"),
        income: monthTransactions.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0),
        expenses: monthTransactions.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0),
      });
    }
    return months;
  }, [transactions]);

  const stats = reportType === "monthly" ? monthlyStats : yearlyStats;
  const filteredTransactions = useMemo(() => {
    if (reportType === "monthly") {
      return transactions.filter((t) => t.date.startsWith(currentMonth));
    }
    const year = format(new Date(), "yyyy");
    return transactions.filter((t) => t.date.startsWith(year));
  }, [transactions, reportType, currentMonth]);

  function handleExportCSV() {
    exportToCSV(filteredTransactions, `report-${reportType}-${currentMonth}.csv`);
  }

  async function handleExportPDF() {
    await exportToPDF(
      `${reportType === "monthly" ? getMonthLabel(currentMonth) : "Yearly"} Report`,
      filteredTransactions,
      {
        "Total Income": formatCurrency(stats.totalIncome),
        "Total Expenses": formatCurrency(stats.totalExpenses),
        Savings: formatCurrency(stats.monthlySavings),
        "Savings Rate": formatPercent(stats.savingsRate),
        "Avg Daily Spending": formatCurrency(avgDailySpending),
      },
      `report-${reportType}.pdf`
    );
  }

  const statCards = [
    { label: "Total Income", value: formatCurrency(stats.totalIncome) },
    { label: "Total Expenses", value: formatCurrency(stats.totalExpenses) },
    { label: "Savings", value: formatCurrency(stats.monthlySavings) },
    { label: "Savings Rate", value: formatPercent(stats.savingsRate) },
    { label: "Avg Daily Spending", value: formatCurrency(avgDailySpending) },
    {
      label: "Highest Expense",
      value: highestExpense
        ? `${formatCurrency(Number(highestExpense.amount))} (${highestExpense.category})`
        : "N/A",
    },
    {
      label: "Highest Income",
      value: highestIncome
        ? `${formatCurrency(Number(highestIncome.amount))} (${highestIncome.category})`
        : "N/A",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Tabs value={reportType} onValueChange={(v) => setReportType(v as "monthly" | "yearly")}>
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <FileText className="mr-2 h-4 w-4" /> PDF
          </Button>
          <Button size="sm" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" /> Download
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="glass">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
                <p className="text-lg font-bold mt-1">{card.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Category Spending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categorySpending.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No data</p>
              ) : (
                categorySpending.map((cat) => (
                  <div key={cat.category} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.fill }} />
                      <span className="text-sm">{cat.category}</span>
                    </div>
                    <span className="text-sm font-medium">{formatCurrency(cat.amount)}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Year Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyComparison}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <YAxis tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip />
                  <Bar dataKey="income" fill="var(--success)" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="expenses" fill="var(--destructive)" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
