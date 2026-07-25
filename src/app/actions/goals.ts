"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { goalSchema, type GoalInput } from "@/lib/validations/schemas";

export async function createGoal(input: GoalInput) {
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const status =
    parsed.data.current_amount >= parsed.data.target_amount
      ? "completed"
      : "in_progress";

  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    ...parsed.data,
    status,
  });

  if (error) return { error: error.message };

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateGoal(id: string, input: GoalInput) {
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const status =
    parsed.data.current_amount >= parsed.data.target_amount
      ? "completed"
      : "in_progress";

  const { error } = await supabase
    .from("goals")
    .update({ ...parsed.data, status })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { success: true, completed: status === "completed" };
}

export async function addToGoal(id: string, amount: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data: goal } = await supabase
    .from("goals")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!goal) return { error: "Goal not found" };

  const newAmount = Number(goal.current_amount) + amount;
  const status = newAmount >= Number(goal.target_amount) ? "completed" : "in_progress";

  const { error } = await supabase
    .from("goals")
    .update({ current_amount: newAmount, status })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { success: true, completed: status === "completed" };
}

export async function deleteGoal(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("goals")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getGoals() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", user.id);

  return data ?? [];
}
