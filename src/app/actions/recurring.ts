"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  recurringSchema,
  type RecurringInput,
} from "@/lib/validations/schemas";
import { addDays, addWeeks, addMonths, addYears, format } from "date-fns";

function getNextRunDate(currentDate: string, frequency: string): string {
  const date = new Date(currentDate);
  switch (frequency) {
    case "daily":
      return format(addDays(date, 1), "yyyy-MM-dd");
    case "weekly":
      return format(addWeeks(date, 1), "yyyy-MM-dd");
    case "monthly":
      return format(addMonths(date, 1), "yyyy-MM-dd");
    case "yearly":
      return format(addYears(date, 1), "yyyy-MM-dd");
    default:
      return currentDate;
  }
}

export async function createRecurring(input: RecurringInput) {
  const parsed = recurringSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase.from("recurring_transactions").insert({
    user_id: user.id,
    ...parsed.data,
    is_active: true,
  });

  if (error) return { error: error.message };

  revalidatePath("/recurring");
  return { success: true };
}

export async function updateRecurring(id: string, input: RecurringInput) {
  const parsed = recurringSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("recurring_transactions")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/recurring");
  return { success: true };
}

export async function toggleRecurring(id: string, isActive: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("recurring_transactions")
    .update({ is_active: isActive })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/recurring");
  return { success: true };
}

export async function deleteRecurring(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("recurring_transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/recurring");
  return { success: true };
}

export async function processRecurringTransactions() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const today = format(new Date(), "yyyy-MM-dd");

  const { data: recurring } = await supabase
    .from("recurring_transactions")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .lte("next_run_date", today);

  if (!recurring || recurring.length === 0) return { processed: 0 };

  let processed = 0;

  for (const item of recurring) {
    await supabase.from("transactions").insert({
      user_id: user.id,
      amount: item.amount,
      type: item.type,
      category: item.category,
      description: item.description
        ? `${item.description} (Recurring)`
        : "Recurring transaction",
      date: item.next_run_date,
    });

    await supabase
      .from("recurring_transactions")
      .update({
        next_run_date: getNextRunDate(item.next_run_date, item.frequency),
      })
      .eq("id", item.id);

    processed++;
  }

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/recurring");
  return { processed };
}

export async function getRecurringTransactions() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("recurring_transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return data ?? [];
}
