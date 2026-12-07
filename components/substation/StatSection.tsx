import StatCard from "@/components/admin/ui/StatCard";
import { formatCount } from "@/components/admin/ui/format";
import type { StationPerformance } from "@/lib/server/manager/performance";

const cards = [
  { field: "totalOrders", label: "Total Orders" },
  { field: "newOrders", label: "New Orders" },
  { field: "outForDelivery", label: "Out for Delivery" },
  { field: "upcomingOrders", label: "Upcoming Orders" },
  { field: "completedOrders", label: "Completed Orders" },
] as const;

export default function StatSection({ summary }: { summary: StationPerformance["summary"] }) {
  return (
    <section aria-label="Order summary" className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
      {cards.map(({ field, label }) => (
        <StatCard key={field} label={label} value={formatCount(summary[field])} />
      ))}
    </section>
  );
}
