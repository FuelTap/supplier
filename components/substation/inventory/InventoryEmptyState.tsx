import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { primaryPillClass } from "@/components/admin/ui/PillInput";
import { cn } from "@/lib/utils";

export default function InventoryEmptyState() {
  return (
    <div className="flex min-h-110 flex-col items-center justify-center py-16 text-center">
      <Image
        src="/empty.png"
        alt=""
        width={160}
        height={160}
        className="mb-5 h-auto object-contain"
      />
      <h2 className="text-lg font-medium text-black">
        No inventory added yet
      </h2>
      <p className="text-grey-800 mt-2 max-w-120 text-sm">
        You haven’t added any products to this station. Add a fuel product
        and set its price to get started.
      </p>
      <Link
        href="/sub/inventory?add=true"
        className={cn(primaryPillClass, "mt-5 w-auto! gap-2 px-6")}
      >
        <Plus size={16} aria-hidden="true" /> Add Your First Product
      </Link>
    </div>
  );
}
