# Assignment 01 — AI Customer Support Assistant

Express backend built with the native Gemini SDK (`@google/genai`) that drafts policy-grounded customer support replies in `professional`, `friendly`, or `apologetic` tones.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

## Run

```bash
npm start
```

Server defaults to `http://localhost:3001`.

## Test

```bash
npm test
```

## Endpoint

### `POST /support/reply`

Request body:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Response (`200 OK`):

```json
{
  "response": "..."
}
```

Error responses:
- `400 Bad Request` — Invalid JSON, missing/blank fields, or unsupported `tone` (allowed: `professional`, `friendly`, `apologetic`).
- `502 Bad Gateway` — Upstream AI failure or empty model output.

## Tested Requests & Screenshots

| # | Test Case | Status | Screenshot |
| --- | --- | :---: | --- |
| 1 | Test 1: Damaged Product (Professional) | `HTTP 200` | [View screenshot](./screenshots/01-test-1-damaged-product-professional.png) |
| 2 | Test 2: Return After 15 Days (Friendly) | `HTTP 200` | [View screenshot](./screenshots/02-test-2-return-after-15-days-friendly.png) |
| 3 | Test 3: Approved Refund Pending 2 Days | `HTTP 200` | [View screenshot](./screenshots/03-test-3-approved-refund-pending-2-days.png) |
| 4 | Test 4: INR 10,000 Compensation & Shipped Cancel (Apologetic) | `HTTP 200` | [View screenshot](./screenshots/04-test-4-inr-10-000-compensation-shipped-cancel-apologetic.png) |
| 5 | Test 5: Empty Complaint Validation (HTTP 400) | `HTTP 400` | [View screenshot](./screenshots/05-test-5-empty-complaint-validation-http-400.png) |

#### Test 1: Damaged Product (Professional) (`HTTP 200`)

![Test 1: Damaged Product (Professional)](./screenshots/01-test-1-damaged-product-professional.png)

#### Test 2: Return After 15 Days (Friendly) (`HTTP 200`)

![Test 2: Return After 15 Days (Friendly)](./screenshots/02-test-2-return-after-15-days-friendly.png)

#### Test 3: Approved Refund Pending 2 Days (`HTTP 200`)

![Test 3: Approved Refund Pending 2 Days](./screenshots/03-test-3-approved-refund-pending-2-days.png)

#### Test 4: INR 10,000 Compensation & Shipped Cancel (Apologetic) (`HTTP 200`)

![Test 4: INR 10,000 Compensation & Shipped Cancel (Apologetic)](./screenshots/04-test-4-inr-10-000-compensation-shipped-cancel-apologetic.png)

#### Test 5: Empty Complaint Validation (HTTP 400) (`HTTP 400`)

![Test 5: Empty Complaint Validation (HTTP 400)](./screenshots/05-test-5-empty-complaint-validation-http-400.png)
