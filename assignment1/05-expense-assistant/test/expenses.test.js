import test from "node:test";
import assert from "node:assert/strict";
import { createExpenseLedger } from "../src/expenses.js";
import { createExpenseTools, requestAuthStorage } from "../src/tools.js";
import { createApp, validateExpenseInput } from "../src/app.js";

async function withServer(app, fn) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("expense ledger matches all reference values deterministically", () => {
  const ledger = createExpenseLedger();
  assert.equal(ledger.getTotalExpenses().totalSpent, 13500);
  assert.equal(ledger.getCategoryExpenses("Food").totalSpent, 2200);
  assert.equal(ledger.getCategoryExpenses("travel").totalSpent, 1800);
  assert.equal(ledger.getCategoryExpenses("shopping").totalSpent, 5500);
  assert.equal(ledger.getCategoryExpenses("entertainment").totalSpent, 2200);
  assert.equal(ledger.getCategoryExpenses("utilities").totalSpent, 1800);
  assert.equal(ledger.getCategoryExpenses("rent").found, false);

  const breakdown = ledger.getExpenseBreakdown();
  assert.equal(breakdown.highestCategory.category, "shopping");
  assert.equal(breakdown.highestCategory.amount, 5500);

  const budget = ledger.getBudgetStatus();
  assert.equal(budget.monthlyBudget, 20000);
  assert.equal(budget.remainingBudget, 6500);

  const overBudget = ledger.getBudgetStatus(8000);
  assert.equal(overBudget.canAffordProposed, false);
  assert.equal(overBudget.exceedsBy, 1500);
});

test("expense tools validate Zod schemas and enforce write authorization", async () => {
  const ledger = createExpenseLedger();
  const tools = createExpenseTools(ledger);
  const byName = Object.fromEntries(tools.map((t) => [t.name, t]));

  const total = JSON.parse(await byName.get_total_expenses.invoke({}));
  assert.equal(total.totalSpent, 13500);

  const food = JSON.parse(await byName.get_category_expenses.invoke({ category: "food" }));
  assert.equal(food.totalSpent, 2200);

  const budgetCheck = JSON.parse(await byName.get_budget_status.invoke({ proposedAmount: 8000 }));
  assert.equal(budgetCheck.exceedsBy, 1500);

  // Unauthorized write attempt must fail in application logic
  const denied = JSON.parse(
    await byName.add_expense.invoke({ category: "food", amount: 500 })
  );
  assert.equal(denied.added, false);
  assert.equal(denied.authorized, false);
  assert.equal(ledger.getTotalExpenses().totalSpent, 13500);

  // Authorized write succeeds and updates totals
  const allowed = await requestAuthStorage.run({ authorizeExpenseWrite: true }, async () =>
    JSON.parse(await byName.add_expense.invoke({ category: "food", amount: 500 }))
  );
  assert.equal(allowed.added, true);
  assert.equal(allowed.updatedBudgetStatus.totalSpent, 14000);

  // Invalid negative amount fails Zod validation
  await assert.rejects(() => byName.add_expense.invoke({ category: "food", amount: -100 }));
});

test("POST /expenses/chat validates input and returns final response", async () => {
  assert.equal(validateExpenseInput({ prompt: " " }).valid, false);
  assert.equal(
    validateExpenseInput({ prompt: "Total?", authorizeExpenseWrite: "yes" }).valid,
    false
  );

  const app = createApp({
    runAgent: async () => ({
      messages: [
        { role: "tool", content: "{\"totalSpent\":13500}" },
        { role: "assistant", content: "You have spent INR 13,500." },
      ],
    }),
  });

  await withServer(app, async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "" }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/expenses/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "How much have I spent?" }),
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.equal(data.response, "You have spent INR 13,500.");
  });
});
