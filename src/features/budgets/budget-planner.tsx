"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/utils/format";
import { getBudgetsWithSpending } from "@/utils/calculations";
import { useRealtime } from "@/components/providers/realtime-provider";
import { toast } from "sonner";
import type { BudgetWithSpending } from "@/types";
import { getMonthKey, getMonthLabel } from "@/utils/format";
import { Pencil, Trash2, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import { createBudget, updateBudget, deleteBudget } from "@/app/actions/budgets";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { budgetSchema, type BudgetInput } from "@/lib/validations/schemas";

export function BudgetPlanner() {
  const { transactions, budgets, refreshBudgets } = useRealtime();
  const [budgetData, setBudgetData] = useState<BudgetWithSpending[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const currentMonth = getMonthKey();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BudgetInput>({
    resolver: zodResolver(budgetSchema),
    defaultValues: { month: currentMonth, category: "Food", monthly_limit: 0 },
  });

  useEffect(() => {
    const monthBudgets = budgets.filter((b) => b.month === currentMonth);
    const withSpending = getBudgetsWithSpending(monthBudgets, transactions);
    setBudgetData(withSpending);

    withSpending.forEach((b) => {
      if (b.exceeded) {
        toast.warning(`Budget exceeded for ${b.category}!`, { id: `budget-${b.id}` });
      }
    });
  }, [budgets, transactions, currentMonth]);

  async function onSubmit(data: BudgetInput) {
    const result = editingId
      ? await updateBudget(editingId, data)
      : await createBudget(data);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(editingId ? "Budget updated" : "Budget created");
    setFormOpen(false);
    setEditingId(null);
    reset();
    refreshBudgets();
  }

  async function handleDelete(id: string) {
    const result = await deleteBudget(id);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Budget deleted");
    refreshBudgets();
  }

  function openEdit(budget: BudgetWithSpending) {
    setEditingId(budget.id);
    reset({
      category: budget.category as BudgetInput["category"],
      monthly_limit: budget.monthly_limit,
      month: budget.month,
    });
    setFormOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{getMonthLabel(currentMonth)}</h2>
          <p className="text-sm text-muted-foreground">Monthly budget limits</p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            reset({ month: currentMonth, category: "Food", monthly_limit: 0 });
            setFormOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Budget
        </Button>
      </div>

      {budgetData.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No budgets set for this month</p>
          <Button variant="link" onClick={() => setFormOpen(true)}>
            Create your first budget
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgetData.map((budget, i) => (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={budget.exceeded ? "border-destructive/50" : "glass"}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{budget.category}</CardTitle>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(budget)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(budget.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  {budget.exceeded && (
                    <Badge variant="destructive" className="w-fit">
                      <AlertTriangle className="mr-1 h-3 w-3" /> Exceeded
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Spent</span>
                    <span className="font-medium">
                      {formatCurrency(budget.currentSpending)} / {formatCurrency(budget.monthly_limit)}
                    </span>
                  </div>
                  <Progress
                    value={budget.percentage}
                    indicatorClassName={budget.exceeded ? "bg-destructive" : undefined}
                  />
                  <p className="text-xs text-muted-foreground">
                    {budget.exceeded
                      ? `Over by ${formatCurrency(Math.abs(budget.remaining))}`
                      : `${formatCurrency(budget.remaining)} remaining`}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Budget" : "Add Budget"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={watch("category")}
                onValueChange={(v) => setValue("category", v as BudgetInput["category"])}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Monthly Limit</Label>
              <Input type="number" step="0.01" {...register("monthly_limit")} />
              {errors.monthly_limit && (
                <p className="text-xs text-destructive">{errors.monthly_limit.message}</p>
              )}
            </div>
            <input type="hidden" {...register("month")} />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : editingId ? "Update" : "Create"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
