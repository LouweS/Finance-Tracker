import { Header } from "@/components/layout/header";
import { RecurringList } from "@/features/recurring/recurring-list";

export const dynamic = "force-dynamic";

export default function RecurringPage() {
  return (
    <div>
      <Header title="Recurring Transactions" description="Automate your regular income and expenses" />
      <div className="p-4 sm:p-6 lg:p-8">
        <RecurringList />
      </div>
    </div>
  );
}
