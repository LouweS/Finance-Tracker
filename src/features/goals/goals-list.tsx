"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Target, Plus, Pencil, Trash2, PartyPopper } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/utils/format";
import { useRealtime } from "@/components/providers/realtime-provider";
import { createGoal, updateGoal, deleteGoal, addToGoal } from "@/app/actions/goals";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { goalSchema, type GoalInput } from "@/lib/validations/schemas";
import { toast } from "sonner";
import type { Goal } from "@/types";

export function GoalsList() {
  const { goals, refreshGoals } = useRealtime();
  const [formOpen, setFormOpen] = useState(false);
  const [addFundsOpen, setAddFundsOpen] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState("");
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalInput>({
    resolver: zodResolver(goalSchema) as any,
    defaultValues: { current_amount: 0 },
  });

  async function onSubmit(data: GoalInput) {
    const result = editingGoal
      ? await updateGoal(editingGoal.id, data)
      : await createGoal(data);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    if ("completed" in result && result.completed) {
      toast.success("Congratulations! Goal completed!", {
        icon: <PartyPopper className="h-4 w-4" />,
      });
    } else {
      toast.success(editingGoal ? "Goal updated" : "Goal created");
    }

    setFormOpen(false);
    setEditingGoal(null);
    reset();
    refreshGoals();
  }

  async function handleAddFunds() {
    if (!addFundsOpen || !addAmount) return;
    const result = await addToGoal(addFundsOpen, parseFloat(addAmount));
    if (result.error) {
      toast.error(result.error);
      return;
    }
    if (result.completed) {
      toast.success("Congratulations! Goal completed!");
    } else {
      toast.success("Funds added to goal");
    }
    setAddFundsOpen(null);
    setAddAmount("");
    refreshGoals();
  }

  async function handleDelete(id: string) {
    const result = await deleteGoal(id);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Goal deleted");
    refreshGoals();
  }

  function openEdit(goal: Goal) {
    setEditingGoal(goal);
    reset({
      name: goal.name,
      target_amount: Number(goal.target_amount),
      current_amount: Number(goal.current_amount),
      deadline: goal.deadline ?? "",
    });
    setFormOpen(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Financial Goals</h2>
          <p className="text-sm text-muted-foreground">Track your savings targets</p>
        </div>
        <Button
          onClick={() => {
            setEditingGoal(null);
            reset({ current_amount: 0 });
            setFormOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">No goals yet. Set your first financial goal!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal, i) => {
            const progress = Math.min(
              (Number(goal.current_amount) / Number(goal.target_amount)) * 100,
              100
            );
            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="glass">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{goal.name}</CardTitle>
                      <Badge variant={goal.status === "completed" ? "success" : "secondary"}>
                        {goal.status === "completed" ? "Completed" : "In Progress"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>{formatCurrency(Number(goal.current_amount))}</span>
                        <span className="text-muted-foreground">
                          of {formatCurrency(Number(goal.target_amount))}
                        </span>
                      </div>
                      <Progress value={progress} />
                      <p className="text-xs text-muted-foreground mt-1">
                        {progress.toFixed(0)}% complete
                      </p>
                    </div>

                    {goal.deadline && (
                      <p className="text-xs text-muted-foreground">
                        Deadline: {formatDate(goal.deadline)}
                      </p>
                    )}

                    <div className="flex gap-2">
                      {goal.status !== "completed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => setAddFundsOpen(goal.id)}
                        >
                          Add Funds
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(goal)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(goal.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingGoal ? "Edit Goal" : "Create Goal"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Goal Name</Label>
              <Input {...register("name")} placeholder="Emergency Fund" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Target Amount</Label>
              <Input type="number" step="0.01" {...register("target_amount")} />
              {errors.target_amount && <p className="text-xs text-destructive">{errors.target_amount.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Current Amount</Label>
              <Input type="number" step="0.01" {...register("current_amount")} />
            </div>
            <div className="space-y-2">
              <Label>Deadline (optional)</Label>
              <Input type="date" {...register("deadline")} />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : editingGoal ? "Update" : "Create"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!addFundsOpen} onOpenChange={() => setAddFundsOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Funds</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                step="0.01"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <Button onClick={handleAddFunds} className="w-full">
              Add to Goal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
