import Image from "next/image";
import { cn } from "@/lib/utils";
import type { DeliveryStatus, StationOrderDetails } from "@/lib/data/mock-station-order";

export default function DeliveryProgress({
  status,
  progress,
}: {
  status: DeliveryStatus;
  progress: StationOrderDetails["progress"];
}) {
  const inTransit = status === "in-transit" || status === "delivered";
  const isScheduled = status === "confirmed" || inTransit;
  const steps = [
    { label: "Order placed", date: progress.placed, done: true },
    { label: "Picked up", date: isScheduled ? progress.pickedUp : null, done: inTransit },
    { label: "Out for Delivery", date: isScheduled ? progress.inTransit : null, done: inTransit },
    { label: "Delivered", date: status === "delivered" ? progress.delivered : null, done: status === "delivered" },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] items-center gap-2 rounded-xl bg-[#f9fafb] p-4 sm:gap-4 sm:p-6">
      <ol aria-label="Delivery timeline" className="min-w-0">
        {steps.map(({ label, date, done }, index) => (
          <li key={label} className="relative flex min-h-12 gap-3 pb-5 last:pb-1 sm:gap-4">
            {index < steps.length - 1 && (
              <span aria-hidden="true" className={cn(
                "absolute top-4 bottom-[-4px] left-2.5 w-1.5 sm:left-2 sm:w-2",
                steps[index + 1].done ? "bg-green-400" : "bg-neutra-500",
              )} />
            )}
            <span className={cn(
              "relative grid size-6 shrink-0 place-items-center rounded-full border-4 bg-white",
              done ? "border-green-400" : "border-neutra-500",
            )}>
              {done && (
                <Image src="/images/manager-orders/progress-check.svg" width={12} height={12} alt="Complete" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-black">{label}</p>
              <p className="text-grey-800 mt-1 text-xs">{date ?? "—"}</p>
            </div>
          </li>
        ))}
      </ol>
      <Image
        src="/images/manager-orders/delivery-progress.png"
        width={840}
        height={561}
        sizes="(min-width: 1024px) 280px, 38vw"
        loading="eager"
        alt=""
        className="h-auto w-full"
      />
    </div>
  );
}
