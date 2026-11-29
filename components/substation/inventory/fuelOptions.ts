import type { StationProduct } from "@/lib/server/manager/products";

export const fuels = {
  pms: {
    label: "Petrol",
    code: "PMS",
    unit: "litre",
    image: "/images/petrol.png",
  },
  diesel: {
    label: "Diesel",
    code: "AGO",
    unit: "litre",
    image: "/images/Diesel.png",
  },
  "cooking gas": {
    label: "Cooking Gas",
    code: "LPG",
    unit: "kg",
    image: "/images/manager-products/gas-cylinder.svg",
  },
} as const;
export type FuelType = StationProduct["name"];
export const fuelNames = Object.keys(fuels) as FuelType[];
