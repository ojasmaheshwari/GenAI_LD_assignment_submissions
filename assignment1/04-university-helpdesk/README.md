# Assignment 04 — AI University Helpdesk Agent

Express backend using LangChain `createAgent()` and a custom Zod-validated tool (`get_university_information`) to answer questions grounded in internal university policy data without web search.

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

Server defaults to `http://localhost:3004`.

## Test

```bash
npm test
```

## Endpoint

### `POST /helpdesk/chat`

Request body:

```json
{
  "prompt": "What happens if my attendance is 70%?"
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
| 1 | Test 1: Paraphrased Library Hours (9 PM) | `HTTP 200` | [View screenshot](./screenshots/01-test-1-paraphrased-library-hours-9-pm.png) |
| 2 | Test 2: Attendance Threshold (70%) | `HTTP 200` | [View screenshot](./screenshots/02-test-2-attendance-threshold-70.png) |
| 3 | Test 3: Multiple Topics (Exams and Fees) | `HTTP 200` | [View screenshot](./screenshots/03-test-3-multiple-topics-exams-and-fees.png) |
| 4 | Test 4: Missing Info + Scholarship Eligibility | `HTTP 200` | [View screenshot](./screenshots/04-test-4-missing-info-scholarship-eligibility.png) |
| 5 | Test 5: Empty Prompt Validation (HTTP 400) | `HTTP 400` | [View screenshot](./screenshots/05-test-5-empty-prompt-validation-http-400.png) |

### Terminal Tool Execution Logs

![04-university-helpdesk terminal tool execution logs](./screenshots/terminal-tool-logs.png)

#### Test 1: Paraphrased Library Hours (9 PM) (`HTTP 200`)

![Test 1: Paraphrased Library Hours (9 PM)](./screenshots/01-test-1-paraphrased-library-hours-9-pm.png)

#### Test 2: Attendance Threshold (70%) (`HTTP 200`)

![Test 2: Attendance Threshold (70%)](./screenshots/02-test-2-attendance-threshold-70.png)

#### Test 3: Multiple Topics (Exams and Fees) (`HTTP 200`)

![Test 3: Multiple Topics (Exams and Fees)](./screenshots/03-test-3-multiple-topics-exams-and-fees.png)

#### Test 4: Missing Info + Scholarship Eligibility (`HTTP 200`)

![Test 4: Missing Info + Scholarship Eligibility](./screenshots/04-test-4-missing-info-scholarship-eligibility.png)

#### Test 5: Empty Prompt Validation (HTTP 400) (`HTTP 400`)

![Test 5: Empty Prompt Validation (HTTP 400)](./screenshots/05-test-5-empty-prompt-validation-http-400.png)
