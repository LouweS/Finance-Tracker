"use client";

import { Suspense, useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TransactionTable } from "@/features/transactions/transaction-table";
import { TransactionForm } from "@/features/transactions/transaction-form";
import {
  TransactionFiltersBar,
  defaultFilters,
  type TransactionFilters,
} from "@/features/transactions/transaction-filters";
import { FloatingActionButton } from "@/components/layout/floating-action-button";
import { useRealtime } from "@/components/providers/realtime-provider";
import { filterTransactions } from "@/utils/calculations";
import { useDebounce } from "@/hooks/use-debounce";
import type { Transaction } from "@/types";

export const dynamic = "force-dynamic";

function TransactionsContent() {
  const { transactions, refreshTransactions } = useRealtime();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<TransactionFilters>(defaultFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState<"income" | "expense">("expense");
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const debouncedSearch = useDebounce(filters.search, 300);

  useEffect(() => {
    const search = searchParams.get("search");
    if (search) {
      setFilters((prev) => ({ ...prev, search }));
    }
  }, [searchParams]);

  const filtered = useMemo(
    () =>
      filterTransactions(transactions, {
        search: debouncedSearch,
        type: filters.type,
        category: filters.category,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
        amountMin: filters.amountMin ? parseFloat(filters.amountMin) : undefined,
        amountMax: filters.amountMax ? parseFloat(filters.amountMax) : undefined,
        sort: filters.sort,
      }),
    [transactions, debouncedSearch, filters]
  );

  return (
    <div>
      <Header title="Transactions" description="Manage your income and expenses" />

      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="flex-1">
            <TransactionFiltersBar
              filters={filters}
              onChange={setFilters}
              onClear={() => setFilters(defaultFilters)}
            />
          </div>
          <Button
            className="hidden sm:flex shrink-0"
            onClick={() => {
              setEditingTransaction(null);
              setFormOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" /> Add Transaction
          </Button>
        </div>

        <Card className="glass">
          <CardContent className="p-4 sm:p-6">
            <TransactionTable
              transactions={filtered}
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
        onAddIncome={() => {
          setEditingTransaction(null);
          setFormType("income");
          setFormOpen(true);
        }}
        onAddExpense={() => {
          setEditingTransaction(null);
          setFormType("expense");
          setFormOpen(true);
        }}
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

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading...</div>}>
      <TransactionsContent />
    </Suspense>
  );
}
