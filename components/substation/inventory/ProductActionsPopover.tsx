"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

const assets = "/images/manager-products";

export default function ProductActionsPopover({
  productName,
  disabled,
  onEdit,
}: {
  productName: string;
  disabled: boolean;
  onEdit: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Popover open={menuOpen} onOpenChange={setMenuOpen}>
      <PopoverTrigger
        aria-label={`More actions for ${productName}`}
        disabled={disabled}
        className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f3f4f4] hover:bg-grey-200 focus-visible:outline-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Image src={`${assets}/more.svg`} alt="" width={16} height={16} />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[171px] gap-0 overflow-hidden rounded-2xl border border-[#f3f4f6] bg-white p-0 shadow-[0_8px_24px_0_#0000001f] ring-0"
      >
        <PopoverTitle className="px-4 pt-5 pb-3 text-xs leading-none text-grey-800">
          More
        </PopoverTitle>
        <div className="h-px bg-[url('/images/manager-products/menu-divider.svg')] bg-repeat-x" />
        <button
          type="button"
          className="flex h-14 cursor-pointer items-center gap-2 px-4 text-left text-sm font-medium text-black hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none"
          onClick={() => {
            setMenuOpen(false);
            onEdit();
          }}
        >
          <Image
            src={`${assets}/update-price.svg`}
            alt=""
            width={16}
            height={16}
          />
          Update Price
        </button>
        <button
          type="button"
          disabled
          title="Product removal is unavailable"
          className="flex h-14 cursor-not-allowed items-center gap-2 px-4 text-left text-sm font-medium text-error"
        >
          <Image
            src={`${assets}/remove-product.svg`}
            alt=""
            width={16}
            height={16}
          />
          Remove Product
        </button>
        <div className="h-px bg-[url('/images/manager-products/menu-divider.svg')] bg-repeat-x" />
      </PopoverContent>
    </Popover>
  );
}
