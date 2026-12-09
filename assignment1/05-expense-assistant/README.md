# Assignment 05 — AI Smart Expense Assistant

Express backend using LangChain `createAgent()` with four deterministic custom tools (`get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, `get_budget_status`) plus an authorization-gated bonus `add_expense` tool.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and add GEMINI_API_KEY
```

## Run

```bash
npm start
```

Server defaults to `http://localhost:3005`.

## Test

```bash
npm test
```

## Endpoint

### `POST /expenses/chat`

Request body:

```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

Optional bonus field for adding expenses in memory (resets on restart):

```json
{
  "prompt": "Add an expense of INR 500 for food",
  "authorizeExpenseWrite": true
}
```

Response (`200 OK`):

```json
{
  "response": "..."
}
```

## Tested Requests & Screenshots

| # | Test Case | Status | Screenshot |
| --- | --- | :---: | --- |
| 1 | Test 1: Total Spending & Remaining Budget | `HTTP 200` | [View screenshot](./screenshots/01-test-1-total-spending-remaining-budget.png) |
| 2 | Test 2: Category Query (Food) | `HTTP 200` | [View screenshot](./screenshots/02-test-2-category-query-food.png) |
| 3 | Test 3: Highest Category & Grounded Advice | `HTTP 200` | [View screenshot](./screenshots/03-test-3-highest-category-grounded-advice.png) |
| 4 | Test 4: Proposed INR 8,000 Spend & Unknown Category (Rent) | `HTTP 200` | [View screenshot](./screenshots/04-test-4-proposed-inr-8-000-spend-unknown-category-rent.png) |
| 5 | Test 5: Blank Prompt Validation (HTTP 400) | `HTTP 400` | [View screenshot](./screenshots/05-test-5-blank-prompt-validation-http-400.png) |

### Terminal Tool Execution Logs

![05-expense-assistant terminal tool execution logs](./screenshots/terminal-tool-logs.png)

#### Test 1: Total Spending & Remaining Budget (`HTTP 200`)

![Test 1: Total Spending & Remaining Budget](./screenshots/01-test-1-total-spending-remaining-budget.png)

#### Test 2: Category Query (Food) (`HTTP 200`)

![Test 2: Category Query (Food)](./screenshots/02-test-2-category-query-food.png)

#### Test 3: Highest Category & Grounded Advice (`HTTP 200`)

![Test 3: Highest Category & Grounded Advice](./screenshots/03-test-3-highest-category-grounded-advice.png)

#### Test 4: Proposed INR 8,000 Spend & Unknown Category (Rent) (`HTTP 200`)

![Test 4: Proposed INR 8,000 Spend & Unknown Category (Rent)](./screenshots/04-test-4-proposed-inr-8-000-spend-unknown-category-rent.png)

#### Test 5: Blank Prompt Validation (HTTP 400) (`HTTP 400`)

![Test 5: Blank Prompt Validation (HTTP 400)](./screenshots/05-test-5-blank-prompt-validation-http-400.png)
