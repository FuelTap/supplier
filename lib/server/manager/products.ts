import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import type { ApiResponse } from "@/lib/helpers/fetch/typedFetchWrapper";
import { requireAccess } from "@/lib/server/access";
import {
  productNameSchema,
  productPriceSchema,
} from "@/lib/validators/productSchema";

const endpoint = "/api/v1/products";
const inventoryPath = "/sub/inventory";
const missingStation = {
  success: false,
  message: "Your account has no assigned station.",
} as const;
const units = { pms: "litre", diesel: "litre", "cooking gas": "kg" } as const;
const availabilitySchema = z.object({ isAvailable: z.boolean() });

const productSchema = z.object({
  _id: z.string().min(1),
  stationId: z.string(),
  name: productNameSchema,
  unit: z.enum(["litre", "kg"]),
  base_price: productPriceSchema,
  isAvailable: z.boolean().nullish(),
  updatedPriceAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  createdAt: z.string().nullish(),
});
const createProductSchema = z.object({
  name: productNameSchema,
  base_price: productPriceSchema,
});
const updateProductSchema = productSchema
  .pick({ name: true, unit: true, base_price: true })
  .extend({
    id: z.string().trim().min(1),
    isAvailable: z.boolean().optional(),
  });

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export type StationProduct = {
  id: string;
  name: z.infer<typeof productNameSchema>;
  unit: z.infer<typeof productSchema>["unit"];
  price: number;
  isAvailable: boolean;
  updated: string | null;
};

type ProductError = {
  success: false;
  message: string;
  forbidden?: true;
};

export type ProductMutationResult = { success: true } | ProductError;

function productError(result: ApiResponse): ProductError {
  if (result.statusCode === 403) {
    return {
      success: false,
      forbidden: true,
      message: "Your manager account doesn’t have access to station inventory.",
    };
  }
  return { success: false, message: result.message };
}

async function getAssignedStationId() {
  const { id } = await requireAccess("manager");
  return id.trim();
}

export async function getStationProducts(): Promise<
  { success: true; data: StationProduct[] } | ProductError
> {
  const stationId = await getAssignedStationId();
  if (!stationId) return missingStation;

  const result = await authenticatedApiRequest(endpoint);
  if (!result.success || result.status !== "success") {
    return productError(result);
  }
  if (!Array.isArray(result.data)) {
    return {
      success: false,
      message: "The server returned an invalid product list.",
    };
  }

  const products = result.data.filter(
    (product) => product && typeof product === "object",
  );
  const parsed = z.array(productSchema).safeParse(products);
  if (!parsed.success) {
    return {
      success: false,
      message: "The server returned invalid station product details.",
    };
  }

  return {
    success: true,
    data: parsed.data.map((product) => ({
      id: product._id,
      name: product.name,
      unit: product.unit,
      price: product.base_price,
      isAvailable: product.isAvailable ?? true,
      updated:
        [product.updatedPriceAt, product.updatedAt, product.createdAt].find(
          (date) => date && Number.isFinite(Date.parse(date)),
        ) ?? null,
    })),
  };
}

function finishMutation(result: ApiResponse): ProductMutationResult {
  if (!result.success || result.status !== "success") {
    return productError(result);
  }
  revalidatePath(inventoryPath);
  return { success: true };
}

export async function createStationProduct(
  input: unknown,
): Promise<ProductMutationResult> {
  "use server";

  const stationId = await getAssignedStationId();
  if (!stationId) return missingStation;
  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success)
    return {
      success: false,
      message: "Choose a fuel type and enter a valid price.",
    };

  const { name, base_price } = parsed.data;
  const result = await authenticatedApiRequest(endpoint, "POST", {
    name,
    unit: units[name],
    base_price,
    stationId,
  });
  return finishMutation(result);
}

export async function updateStationProduct(
  input: unknown,
): Promise<ProductMutationResult> {
  "use server";

  await requireAccess("manager");
  const parsed = updateProductSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Enter a valid price and check the product details.",
    };
  }

  const { id, ...product } = parsed.data;
  const path = `${endpoint}/${encodeURIComponent(id)}`;
  const response = await authenticatedApiRequest(path, "PUT", product);
  const result = finishMutation(response);

  return result;
}
