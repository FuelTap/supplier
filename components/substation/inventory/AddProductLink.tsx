"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { primaryPillClass } from "@/components/admin/ui/PillInput";

export default function AddProductLink() {
  return (
    <Link
      href="/sub/inventory?add=true"
      className={`${primaryPillClass} w-auto! gap-2 px-6`}
    >
      <Plus size={18} aria-hidden="true" />
      Add Product
    </Link>
  );
}
