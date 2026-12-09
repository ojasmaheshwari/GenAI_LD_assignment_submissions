import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  calculateBundleCost,
  checkStock,
  filterProducts,
  searchProduct,
} from "./catalog.js";

export const searchProductTool = tool(
  async (input) => {
    console.log("[Tool Execution] search_product:", JSON.stringify(input));
    return JSON.stringify(searchProduct(input.productName));
  },
  {
    name: "search_product",
    description:
      "Look up a specific product in the internal store catalog by name to get its store price (INR), specifications, and stock.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Exact or partial name of the product in our store (e.g. 'MacBook Air', 'ASUS Vivobook')"),
    }),
  }
);

export const filterProductsTool = tool(
  async (input) => {
    console.log("[Tool Execution] filter_products:", JSON.stringify(input));
    return JSON.stringify(filterProducts(input));
  },
  {
    name: "filter_products",
    description:
      "Filter internal store products by category ('laptop' or 'accessories'), optional inclusive maxPrice in INR, and optional minRamGB. Returns matching items including stock counts.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .describe("Product category: 'laptop' or 'accessories'"),
      maxPrice: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Inclusive maximum price in INR"),
      minRamGB: z
        .number()
        .int()
        .positive()
        .optional()
        .describe("Minimum RAM in GB (e.g., 8 or 16)"),
    }),
  }
);

export const checkStockTool = tool(
  async (input) => {
    console.log("[Tool Execution] check_stock:", JSON.stringify(input));
    return JSON.stringify(checkStock(input.productName));
  },
  {
    name: "check_stock",
    description:
      "Check current internal store stock availability for a specific product by name.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Product name to check availability for"),
    }),
  }
);

export const calculateBundleCostTool = tool(
  async (input) => {
    console.log("[Tool Execution] calculate_bundle_cost:", JSON.stringify(input));
    return JSON.stringify(calculateBundleCost(input));
  },
  {
    name: "calculate_bundle_cost",
    description:
      "Calculate the combined store price in INR for a bundle of selected products and quantities, verify stock sufficiency, and optionally compare against a maximum budget.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().trim().min(1).describe("Store product name"),
            quantity: z.number().int().positive().describe("Positive integer quantity"),
          })
        )
        .min(1)
        .describe("List of products and quantities in the bundle"),
      maxBudget: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional maximum budget in INR"),
    }),
  }
);
