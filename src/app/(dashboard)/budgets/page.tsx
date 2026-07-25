import { Header } from "@/components/layout/header";
import { BudgetPlanner } from "@/features/budgets/budget-planner";

export const dynamic = "force-dynamic";

export default function BudgetsPage() {
  return (
    <div>
      <Header title="Budget Planner" description="Set and track monthly spending limits" />
      <div className="p-4 sm:p-6 lg:p-8">
        <BudgetPlanner />
      </div>
    </div>
  );
}
