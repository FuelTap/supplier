"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import PageHeading from "@/components/admin/ui/PageHeading";
import { primaryPillClass } from "@/components/admin/ui/PillInput";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import InventoryEmptyState from "@/components/substation/inventory/InventoryEmptyState";
import ProductEditor from "@/components/substation/inventory/ProductEditor";
import StationProductCard from "@/components/substation/inventory/StationProductCard";
import type { FuelType } from "@/components/substation/inventory/fuelOptions";
import type {
  ProductMutationResult,
  StationProduct,
  UpdateProductInput,
} from "@/lib/server/manager/products";
import { cn } from "@/lib/utils";

export default function StationInventory({
  products,
  createProductAction,
  updateProductAction,
}: {
  products: StationProduct[];
  createProductAction: (input: {
    name: FuelType;
    base_price: number;
  }) => Promise<ProductMutationResult>;
  updateProductAction: (
    input: UpdateProductInput,
  ) => Promise<ProductMutationResult>;
}) {
  const [editing, setEditing] = useState<StationProduct | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const adding = searchParams.get("add") === "true";

  function closeEditor() {
    setEditing(null);
    if (adding) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("add");
      router.replace(`/sub/inventory${params.size ? `?${params}` : ""}`, {
        scroll: false,
      });
    }
  }

  async function save(name: FuelType, base_price: number) {
    const result = editing
      ? await updateProductAction({
          id: editing.id,
          name: editing.name,
          unit: editing.unit,
          base_price,
        })
      : await createProductAction({ name, base_price });
    if (!result.success) return result;

    adminToast.add({
      description: editing ? "Price updated." : "Product added.",
      type: "success",
    });
    closeEditor();
    return result;
  }

  return (
    <>
      <PageHeading
        title="Inventory"
        subtitle="Manage your inventory and update your price."
      >
        <Link
          href="/sub/inventory?add=true"
          className={cn(primaryPillClass, "w-auto! gap-2 px-6")}
        >
          <Plus size={18} aria-hidden="true" /> Add Product
        </Link>
      </PageHeading>
      {products.length === 0 ? (
        <InventoryEmptyState />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <StationProductCard
              key={product.id}
              product={product}
              onEdit={() => setEditing(product)}
              updateProductAction={updateProductAction}
            />
          ))}
        </div>
      )}
      <ProductEditor
        key={editing?.id ?? (adding ? "add" : "closed")}
        open={adding || !!editing}
        product={editing}
        usedFuels={new Set(products.map((product) => product.name))}
        onClose={closeEditor}
        onSave={save}
      />
    </>
  );
}
