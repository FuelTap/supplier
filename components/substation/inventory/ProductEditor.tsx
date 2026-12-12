"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState, useTransition } from "react";
import WorkspaceDialog from "@/components/admin/ui/WorkspaceDialog";
import {
  PillInput,
  outlinePillClass,
  primaryPillClass,
} from "@/components/admin/ui/PillInput";
import {
  fuelNames,
  fuels,
  type FuelType,
} from "@/components/substation/inventory/fuelOptions";
import type {
  ProductMutationResult,
  StationProduct,
} from "@/lib/server/manager/products";
import { cn } from "@/lib/utils";

export default function ProductEditor({
  open,
  product,
  usedFuels,
  onClose,
  onSave,
}: {
  open: boolean;
  product: StationProduct | null;
  usedFuels: ReadonlySet<FuelType>;
  onClose: () => void;
  onSave: (fuel: FuelType, price: number) => Promise<ProductMutationResult>;
}) {
  const [fuel, setFuel] = useState<FuelType | "">(product?.name ?? "");
  const [price, setPrice] = useState(product?.price.toString() ?? "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const amount = Number(price);
  const valid =
    fuel !== "" &&
    price.trim() !== "" &&
    Number.isFinite(amount) &&
    amount >= 0 &&
    (product ? amount !== product.price : !usedFuels.has(fuel));
  return (
    <WorkspaceDialog
      open={open}
      onClose={onClose}
      busy={isPending}
      title={product ? "Update Price" : "What are you selling?"}
      description={
        product
          ? "Modify the price as needed"
          : "Add a fuel type and set the price customers will see when they order."
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid || !fuel || isPending) return;
          setError("");
          startTransition(async () => {
            const result = await onSave(fuel, amount);
            if (!result.success) setError(result.message);
          });
        }}
      >
        {!product && (
          <fieldset className="mt-6" disabled={isPending}>
            <legend className="mb-2 text-sm">Fuel Type</legend>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              {fuelNames.map((type) => (
                <label
                  key={type}
                  className={cn(
                    "flex min-h-12 min-w-0 cursor-pointer items-center justify-center rounded-full border px-1.5 text-center text-sm has-[:focus-visible]:ring-2 sm:px-2 sm:text-base",
                    fuel === type
                      ? "border-primary-500 from-primary-100 text-primary-500 to-green-50 bg-linear-to-br font-medium ring-1 ring-inset ring-primary-500"
                      : "border-gray-200 text-grey-800",
                    usedFuels.has(type) && "cursor-not-allowed opacity-50",
                  )}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="fuel"
                    value={type}
                    checked={fuel === type}
                    disabled={usedFuels.has(type)}
                    onChange={() => setFuel(type)}
                  />
                  {fuels[type].label}
                </label>
              ))}
            </div>
            {usedFuels.size === fuelNames.length && (
              <p className="text-grey-800 mt-2 text-xs">
                All fuel types have been added. Update an existing product
                instead.
              </p>
            )}
          </fieldset>
        )}
        <label
          htmlFor="inventory-price"
          className="mt-4 mb-2 block text-sm"
        >
          Price
        </label>
        <PillInput
          id="inventory-price"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          required
          disabled={isPending}
          placeholder="Enter price"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          aria-describedby="price-unit service-fee"
        />
        <p id="price-unit" className="text-grey-800 mt-1 text-xs">
          Price in naira per{" "}
          {product?.unit ??
            (fuel ? fuels[fuel].unit : "litre (gas per kg)")}
          .
        </p>
        <p
          id="service-fee"
          className="border-primary-100 text-primary-500 mt-3 rounded-lg border bg-primary-50 px-4 py-3 text-sm leading-snug"
        >
          Service fee: FuelTap charges a <strong className="font-semibold">10%</strong>{" "}
          service fee on each customer purchase.
        </p>
        {error && (
          <p role="alert" className="text-error mt-3 text-sm">
            {error}
          </p>
        )}
        <div className="mt-12 flex gap-3">
          <Dialog.Close className={outlinePillClass} disabled={isPending}>
            Cancel
          </Dialog.Close>
          <button
            type="submit"
            disabled={!valid || isPending}
            className={primaryPillClass}
          >
            {isPending
              ? "Saving…"
              : product
                ? "Save Changes"
                : "Add Product"}
          </button>
        </div>
      </form>
    </WorkspaceDialog>
  );
}
