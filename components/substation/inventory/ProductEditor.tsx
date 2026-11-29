"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState, useTransition } from "react";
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
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !isPending) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[1500] bg-black/20 backdrop-blur-sm" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[1500] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-112 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-white p-6 shadow-lg outline-none">
          <Dialog.Title className="text-lg font-medium">
            {product ? "Update Price" : "What are you selling?"}
          </Dialog.Title>
          <Dialog.Description className="text-grey-800 mt-1 text-sm">
            {product
              ? "Modify the price as needed"
              : "Add a fuel type and set the price customers will see when they order."}
          </Dialog.Description>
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
              <fieldset className="mt-5" disabled={isPending}>
                <legend className="mb-2 text-sm">Fuel Type</legend>
                <div className="flex gap-2">
                  {fuelNames.map((type) => (
                    <label
                      key={type}
                      className={cn(
                        "flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-full border px-2 text-center text-xs has-[:focus-visible]:ring-2",
                        fuel === type
                          ? "border-primary-500 bg-primary-50 text-primary-500"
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
              className="text-primary-500 mt-3 rounded-lg bg-primary-50 p-3 text-xs"
            >
              Service fee: FuelTap charges a 10% service fee on each customer
              purchase.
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
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
