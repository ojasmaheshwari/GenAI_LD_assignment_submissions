# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Express backend combining internal store catalog tools (`search_product`, `filter_products`, `check_stock`, and bonus `calculate_bundle_cost`) with external `TavilySearch` market research via LangChain `createAgent()`.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and add GEMINI_API_KEY and TAVILY_API_KEY
```

## Run

```bash
npm start
```

Server defaults to `http://localhost:3006`.

## Test

```bash
npm test
```

## Endpoint

### `POST /shopping/chat`

Request body:

```json
{
  "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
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
| 1 | Test 1: Internal Product Price (MacBook Air) | `HTTP 200` | [View screenshot](./screenshots/01-test-1-internal-product-price-macbook-air.png) |
| 2 | Test 2: Inclusive Filter (Laptops <= INR 60,000) | `HTTP 200` | [View screenshot](./screenshots/02-test-2-inclusive-filter-laptops-inr-60-000.png) |
| 3 | Test 3: Budget + 16GB RAM + Stock Recommendation | `HTTP 200` | [View screenshot](./screenshots/03-test-3-budget-16gb-ram-stock-recommendation.png) |
| 4 | Test 4: Internal Lookup + Tavily External Price Comparison | `HTTP 200` | [View screenshot](./screenshots/04-test-4-internal-lookup-tavily-external-price-comparison.png) |
| 5 | Test 5: Blank Prompt Validation (HTTP 400) | `HTTP 400` | [View screenshot](./screenshots/05-test-5-blank-prompt-validation-http-400.png) |

### Terminal Tool Execution Logs

![06-shopping-advisor terminal tool execution logs](./screenshots/terminal-tool-logs.png)

#### Test 1: Internal Product Price (MacBook Air) (`HTTP 200`)

![Test 1: Internal Product Price (MacBook Air)](./screenshots/01-test-1-internal-product-price-macbook-air.png)

#### Test 2: Inclusive Filter (Laptops <= INR 60,000) (`HTTP 200`)

![Test 2: Inclusive Filter (Laptops <= INR 60,000)](./screenshots/02-test-2-inclusive-filter-laptops-inr-60-000.png)

#### Test 3: Budget + 16GB RAM + Stock Recommendation (`HTTP 200`)

![Test 3: Budget + 16GB RAM + Stock Recommendation](./screenshots/03-test-3-budget-16gb-ram-stock-recommendation.png)

#### Test 4: Internal Lookup + Tavily External Price Comparison (`HTTP 200`)

![Test 4: Internal Lookup + Tavily External Price Comparison](./screenshots/04-test-4-internal-lookup-tavily-external-price-comparison.png)

#### Test 5: Blank Prompt Validation (HTTP 400) (`HTTP 400`)

![Test 5: Blank Prompt Validation (HTTP 400)](./screenshots/05-test-5-blank-prompt-validation-http-400.png)
