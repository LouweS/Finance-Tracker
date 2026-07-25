"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Repeat, Plus, Pencil, Trash2, Play, Pause } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/utils/format";
import { RECURRING_FREQUENCIES } from "@/lib/constants/categories";
import {
  createRecurring,
  updateRecurring,
  deleteRecurring,
  toggleRecurring,
  processRecurringTransactions,
  getRecurringTransactions,
} from "@/app/actions/recurring";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  recurringSchema,
  getCategoriesForType,
  type RecurringInput,
} from "@/lib/validations/schemas";
import { toast } from "sonner";
import type { RecurringTransaction } from "@/types";
import { format } from "date-fns";

export function RecurringList() {
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringTransaction | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RecurringInput>({
    resolver: zodResolver(recurringSchema),
    defaultValues: {
      type: "expense",
      frequency: "monthly",
      next_run_date: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const type = watch("type");
  const categories = getCategoriesForType(type);

  async function loadItems() {
    const data = await getRecurringTransactions();
    setItems(data as RecurringTransaction[]);
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
    processRecurringTransactions().then((result) => {
      if (result.processed && result.processed > 0) {
        toast.info(`Processed ${result.processed} recurring transaction(s)`);
        loadItems();
      }
    });
  }, []);

  async function onSubmit(data: RecurringInput) {
    const result = editing
      ? await updateRecurring(editing.id, data)
      : await createRecurring(data);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(editing ? "Recurring updated" : "Recurring created");
    setFormOpen(false);
    setEditing(null);
    reset();
    loadItems();
  }

  async function handleToggle(id: string, isActive: boolean) {
    await toggleRecurring(id, isActive);
    toast.success(isActive ? "Recurring activated" : "Recurring paused");
    loadItems();
  }

  async function handleDelete(id: string) {
    await deleteRecurring(id);
    toast.success("Recurring deleted");
    loadItems();
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Recurring Transactions</h2>
          <p className="text-sm text-muted-foreground">Automate your regular income and expenses</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            reset({
              type: "expense",
              frequency: "monthly",
              next_run_date: format(new Date(), "yyyy-MM-dd"),
            });
            setFormOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Recurring
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <Repeat className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">No recurring transactions yet</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="glass">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      {item.description || item.category}
                    </CardTitle>
                    <Badge variant={item.is_active ? "success" : "secondary"}>
                      {item.is_active ? "Active" : "Paused"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className={item.type === "income" ? "text-success font-semibold" : "text-destructive font-semibold"}>
                      {item.type === "income" ? "+" : "-"}
                      {formatCurrency(Number(item.amount))}
                    </span>
                    <Badge variant="outline">{item.frequency}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Category: {item.category} · Next: {formatDate(item.next_run_date)}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggle(item.id, !item.is_active)}
                    >
                      {item.is_active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditing(item);
                        reset({
                          amount: Number(item.amount),
                          type: item.type,
                          category: item.category,
                          description: item.description ?? "",
                          frequency: item.frequency,
                          next_run_date: item.next_run_date,
                        });
                        setFormOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Recurring" : "Add Recurring"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={(v) => { setValue("type", v as "income" | "expense"); setValue("category", ""); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input type="number" step="0.01" {...register("amount")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={watch("category")} onValueChange={(v) => setValue("category", v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input {...register("description")} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select value={watch("frequency")} onValueChange={(v) => setValue("frequency", v as RecurringInput["frequency"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {RECURRING_FREQUENCIES.map((f) => (
                      <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" {...register("next_run_date")} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
