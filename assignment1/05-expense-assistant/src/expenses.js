export const INITIAL_EXPENSES = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

export const MONTHLY_BUDGET = 20000;
export const CURRENCY = "INR";

/**
 * Create an isolated expense ledger initialized from starter data.
 */
export function createExpenseLedger(
  initialExpenses = INITIAL_EXPENSES,
  monthlyBudget = MONTHLY_BUDGET
) {
  const entries = initialExpenses.map((e) => ({ ...e }));

  function getTotalExpenses() {
    const totalSpent = entries.reduce((sum, item) => sum + item.amount, 0);
    return {
      currency: CURRENCY,
      totalSpent,
      transactionCount: entries.length,
    };
  }

  function getCategoryExpenses(rawCategory) {
    if (typeof rawCategory !== "string" || !rawCategory.trim()) {
      return {
        found: false,
        currency: CURRENCY,
        category: "",
        totalSpent: 0,
        message: "A non-empty category name is required.",
      };
    }

    const normalized = rawCategory.trim().toLowerCase();
    const matching = entries.filter(
      (item) => item.category.toLowerCase() === normalized
    );

    if (matching.length === 0) {
      const availableCategories = [...new Set(entries.map((e) => e.category))];
      return {
        found: false,
        currency: CURRENCY,
        category: normalized,
        totalSpent: 0,
        availableCategories,
        message: `No recorded expenses found for category "${normalized}".`,
      };
    }

    const totalSpent = matching.reduce((sum, item) => sum + item.amount, 0);
    return {
      found: true,
      currency: CURRENCY,
      category: normalized,
      totalSpent,
      transactionCount: matching.length,
      transactions: matching.map((m) => ({ ...m })),
    };
  }

  function getExpenseBreakdown() {
    const totalsByCategory = entries.reduce((acc, item) => {
      const key = item.category.toLowerCase();
      acc[key] = (acc[key] || 0) + item.amount;
      return acc;
    }, {});

    const totalSpent = entries.reduce((sum, item) => sum + item.amount, 0);
    const breakdown = Object.entries(totalsByCategory)
      .map(([category, amount]) => ({
        category,
        amount,
        sharePercent: totalSpent > 0 ? Number(((amount / totalSpent) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      currency: CURRENCY,
      totalSpent,
      highestCategory: breakdown[0] ?? null,
      breakdown,
    };
  }

  function getBudgetStatus(proposedAmount) {
    const totalSpent = entries.reduce((sum, item) => sum + item.amount, 0);
    const remainingBudget = monthlyBudget - totalSpent;

    const status = {
      currency: CURRENCY,
      monthlyBudget,
      totalSpent,
      remainingBudget,
      isOverBudget: remainingBudget < 0,
    };

    if (proposedAmount !== undefined) {
      if (typeof proposedAmount !== "number" || !Number.isFinite(proposedAmount) || proposedAmount <= 0) {
        return {
          ...status,
          proposedCheckError: "proposedAmount must be a positive finite number.",
        };
      }
      const projectedTotal = totalSpent + proposedAmount;
      const remainingAfterProposed = monthlyBudget - projectedTotal;
      return {
        ...status,
        proposedAmount,
        projectedTotal,
        remainingAfterProposed,
        canAffordProposed: remainingAfterProposed >= 0,
        exceedsBy: remainingAfterProposed < 0 ? Math.abs(remainingAfterProposed) : 0,
      };
    }

    return status;
  }

  function addExpense({ category, amount, authorized }) {
    if (authorized !== true) {
      return {
        added: false,
        authorized: false,
        message:
          "Expense modification rejected: explicit user authorization (authorizeExpenseWrite: true) is required by application policy.",
      };
    }

    if (typeof category !== "string" || !category.trim()) {
      return { added: false, message: "Category must be a non-empty string." };
    }

    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return { added: false, message: "Amount must be a positive finite number." };
    }

    const nextId = entries.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const newEntry = {
      id: nextId,
      category: category.trim().toLowerCase(),
      amount,
    };
    entries.push(newEntry);

    return {
      added: true,
      authorized: true,
      currency: CURRENCY,
      expense: newEntry,
      updatedBudgetStatus: getBudgetStatus(),
      note: "This expense was saved in memory only and will reset when the server restarts.",
    };
  }

  return {
    getTotalExpenses,
    getCategoryExpenses,
    getExpenseBreakdown,
    getBudgetStatus,
    addExpense,
  };
}
