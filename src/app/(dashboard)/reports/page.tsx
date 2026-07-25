import { Header } from "@/components/layout/header";
import { ReportsView } from "@/features/reports/reports-view";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  return (
    <div>
      <Header title="Reports & Analytics" description="Detailed financial insights and exports" />
      <div className="p-4 sm:p-6 lg:p-8">
        <ReportsView />
      </div>
    </div>
  );
}
