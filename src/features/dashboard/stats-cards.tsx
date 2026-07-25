"use client";

import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/utils/format";
import type { DashboardStats } from "@/types";
import { cn } from "@/lib/utils";

interface StatsCardsProps {
  stats: DashboardStats;
  currency?: string;
}

const cards = [
  {
    key: "currentBalance" as const,
    label: "Current Balance",
    icon: Wallet,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    key: "totalIncome" as const,
    label: "Total Income",
    icon: TrendingUp,
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    key: "totalExpenses" as const,
    label: "Total Expenses",
    icon: TrendingDown,
    color: "text-destructive",
    bg: "bg-destructive/10",
  },
  {
    key: "monthlySavings" as const,
    label: "Monthly Savings",
    icon: PiggyBank,
    color: "text-chart-2",
    bg: "bg-chart-2/10",
  },
  {
    key: "savingsRate" as const,
    label: "Savings Rate",
    icon: Percent,
    color: "text-chart-4",
    bg: "bg-chart-4/10",
    isPercent: true,
  },
];

export function StatsCards({ stats, currency = "USD" }: StatsCardsProps) {
  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
      {cards.map((card, index) => (
        <motion.div
          key={card.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="glass hover:shadow-md transition-shadow duration-300 overflow-hidden">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={cn("p-2 rounded-lg", card.bg)}>
                  <card.icon className={cn("h-4 w-4", card.color)} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground font-medium">
                {card.label}
              </p>
              <p className="text-lg sm:text-xl font-bold mt-1 tracking-tight">
                {card.isPercent
                  ? formatPercent(stats[card.key])
                  : formatCurrency(stats[card.key], currency)}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
