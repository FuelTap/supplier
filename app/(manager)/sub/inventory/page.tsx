import type { Metadata } from "next";
import { Suspense } from "react";
import InventoryContent from "@/components/substation/inventory/InventoryContent";
import InventorySkeleton from "@/components/substation/inventory/InventorySkeleton";

export const metadata: Metadata = { title: "Inventory | FuelTap" };

export default function InventoryPage() {
  return (
    <Suspense fallback={<InventorySkeleton />}>
      <InventoryContent />
    </Suspense>
  );
}
