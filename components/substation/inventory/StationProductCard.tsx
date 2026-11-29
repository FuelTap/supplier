"use client";

import Image from "next/image";
import { useId, useTransition } from "react";
import { adminToast } from "@/components/admin/ui/AdminToaster";
import ProductActionsPopover from "@/components/substation/inventory/ProductActionsPopover";
import { fuels } from "@/components/substation/inventory/fuelOptions";
import { Switch } from "@/components/ui/switch";
import type {
  ProductMutationResult,
  StationProduct,
  UpdateProductInput,
} from "@/lib/server/manager/products";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Africa/Lagos",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Africa/Lagos",
});

export default function StationProductCard({
  product,
  onEdit,
  updateProductAction,
}: {
  product: StationProduct;
  onEdit: () => void;
  updateProductAction: (
    input: UpdateProductInput,
  ) => Promise<ProductMutationResult>;
}) {
  const fuel = fuels[product.name];
  const [pending, startTransition] = useTransition();
  const switchId = useId();
  const { id, name, unit, price, updated, isAvailable } = product;
  const updatedDate = updated ? new Date(updated) : null;

  function changeAvailability(next: boolean) {
    startTransition(async () => {
      console.log(next);
      const result = await updateProductAction({
        id,
        name,
        unit,
        base_price: price,
        isAvailable: !next,
      });
      if (result.success) {
        adminToast.add({
          type: "success",
          description: next ? "Product enabled." : "Product disabled.",
        });
      } else {
        adminToast.add({ type: "error", description: result.message });
      }
    });
  }

  return (
    <article
      className="rounded-[20px] border border-grey-200 bg-white"
      aria-busy={pending}
    >
      <div className="flex flex-col gap-4 px-6 pt-6 pb-4">
        <div className="flex items-center justify-between gap-3 min-[360px]:gap-6">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Image
              src={fuel.image}
              alt=""
              width={60}
              height={60}
              className="shrink-0"
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 className="text-xl leading-tight font-semibold wrap-break-word text-black">
                {fuel.label}
              </h2>
              <p className="text-sm leading-tight font-medium text-yellow-600">
                {fuel.code}
              </p>
            </div>
          </div>
          <div className="w-25 shrink-0 text-right font-medium">
            <p className="text-2xl leading-tight wrap-break-word text-green-400 tabular-nums">
              ₦{price.toLocaleString("en-NG", { maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm leading-tight text-grey-800">per {unit}</p>
          </div>
        </div>
        <div className="flex justify-between gap-3 leading-none">
          <span className="text-grey-800">Last updated</span>
          {updatedDate ? (
            <time
              dateTime={updated ?? undefined}
              className="text-right font-medium text-black"
            >
              {dateFormat.format(updatedDate).replace("Sept", "Sep")} at{" "}
              {timeFormat.format(updatedDate).replace(/\s/g, "")}
            </time>
          ) : (
            "—"
          )}
        </div>
      </div>
      <div className="h-px bg-[url('/images/manager-products/card-divider.svg')] bg-repeat-x" />
      <div className="flex items-center justify-between gap-4 px-6 pt-4 pb-6">
        <div className="flex items-center gap-3">
          <Switch
            id={switchId}
            size="md"
            aria-label={`Availability for ${fuel.label}`}
            checked={isAvailable}
            disabled={pending}
            onCheckedChange={changeAvailability}
            className="cursor-pointer data-checked:bg-primary-500! data-unchecked:bg-[#f0f1f1]!"
          />
          <label
            htmlFor={switchId}
            className="cursor-pointer text-sm leading-tight font-medium text-black"
          >
            {isAvailable ? "Disable Product" : "Enable Product"}
          </label>
        </div>
        <ProductActionsPopover
          productName={fuel.label}
          disabled={pending}
          onEdit={onEdit}
        />
      </div>
    </article>
  );
}
