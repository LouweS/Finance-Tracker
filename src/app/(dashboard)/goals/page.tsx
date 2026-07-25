import { Header } from "@/components/layout/header";
import { GoalsList } from "@/features/goals/goals-list";

export const dynamic = "force-dynamic";

export default function GoalsPage() {
  return (
    <div>
      <Header title="Financial Goals" description="Track your savings targets" />
      <div className="p-4 sm:p-6 lg:p-8">
        <GoalsList />
      </div>
    </div>
  );
}
