import { z } from "zod";

export const productNameSchema = z.enum(["pms", "diesel", "cooking gas"]);
export const productPriceSchema = z.number().nonnegative();
