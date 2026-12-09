import { AsyncLocalStorage } from "node:async_hooks";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { createExpenseLedger } from "./expenses.js";

export const requestAuthStorage = new AsyncLocalStorage();

export function createExpenseTools(ledger = createExpenseLedger()) {
  const getTotalExpensesTool = tool(
    async () => {
      console.log("[Tool Execution] get_total_expenses: {}");
      return JSON.stringify(ledger.getTotalExpenses());
    },
    {
      name: "get_total_expenses",
      description: "Get the total amount spent in INR across all recorded expenses for the month.",
      schema: z.object({}),
    }
  );

  const getCategoryExpensesTool = tool(
    async (input) => {
      console.log("[Tool Execution] get_category_expenses:", JSON.stringify(input));
      return JSON.stringify(ledger.getCategoryExpenses(input.category));
    },
    {
      name: "get_category_expenses",
      description:
        "Get total expenditure and matching transactions for a specific expense category (e.g., food, travel, shopping, entertainment, utilities).",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1)
          .describe("The expense category to check, e.g. 'food' or 'rent'"),
      }),
    }
  );

  const getExpenseBreakdownTool = tool(
    async () => {
      console.log("[Tool Execution] get_expense_breakdown: {}");
      return JSON.stringify(ledger.getExpenseBreakdown());
    },
    {
      name: "get_expense_breakdown",
      description:
        "Get spending grouped and summed by category in INR, sorted from highest to lowest, including the highest spending category.",
      schema: z.object({}),
    }
  );

  const getBudgetStatusTool = tool(
    async (input) => {
      console.log("[Tool Execution] get_budget_status:", JSON.stringify(input ?? {}));
      return JSON.stringify(ledger.getBudgetStatus(input?.proposedAmount));
    },
    {
      name: "get_budget_status",
      description:
        "Get the monthly budget, total spent, and remaining balance in INR. Optionally provide proposedAmount to deterministically check whether an additional purchase fits in the remaining budget.",
      schema: z.object({
        proposedAmount: z
          .number()
          .finite()
          .positive()
          .optional()
          .describe("Optional additional spending amount in INR to evaluate against remaining budget"),
      }),
    }
  );

  const addExpenseTool = tool(
    async (input) => {
      console.log("[Tool Execution] add_expense:", JSON.stringify(input));
      const store = requestAuthStorage.getStore();
      const authorized = store?.authorizeExpenseWrite === true;
      return JSON.stringify(
        ledger.addExpense({
          category: input.category,
          amount: input.amount,
          authorized,
        })
      );
    },
    {
      name: "add_expense",
      description:
        "Add a new expense to the in-memory monthly ledger. Only succeeds if the application request includes explicit user authorization.",
      schema: z.object({
        category: z.string().trim().min(1).describe("Expense category (e.g., food, travel)"),
        amount: z.number().finite().positive().describe("Positive expense amount in INR"),
      }),
    }
  );

  return [
    getTotalExpensesTool,
    getCategoryExpensesTool,
    getExpenseBreakdownTool,
    getBudgetStatusTool,
    addExpenseTool,
  ];
}
