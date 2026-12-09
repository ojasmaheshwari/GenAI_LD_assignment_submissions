# Assignment 03 — AI Career Research Assistant

Express backend using LangChain `createAgent()` with `ChatGoogle` and `TavilySearch` (`@langchain/tavily`) to research current job market requirements and build a tailored learning roadmap.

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

Server defaults to `http://localhost:3003`.

## Test

```bash
npm test
```

## Endpoint

### `POST /career/analyze`

Request body:

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Optional bonus field: `"weeksAvailable": 6` (integer 1–52, defaults to `4`).

Response (`200 OK`):

```json
{
  "response": "..."
}
```

## Tested Requests & Screenshots

| # | Test Case | Status | Screenshot |
| --- | --- | :---: | --- |
| 1 | Test 1: Backend Developer (India, Fresher) | `HTTP 200` | [View screenshot](./screenshots/01-test-1-backend-developer-india-fresher.png) |
| 2 | Test 2: Frontend Developer (Bengaluru, React) | `HTTP 200` | [View screenshot](./screenshots/02-test-2-frontend-developer-bengaluru-react.png) |
| 3 | Test 3: AI Engineer (No Prior AI Skills) | `HTTP 200` | [View screenshot](./screenshots/03-test-3-ai-engineer-no-prior-ai-skills.png) |
| 4 | Test 4: Data Analyst (London, 6-Week Bonus) | `HTTP 200` | [View screenshot](./screenshots/04-test-4-data-analyst-london-6-week-bonus.png) |
| 5 | Test 5: Missing Target Role Validation (HTTP 400) | `HTTP 400` | [View screenshot](./screenshots/05-test-5-missing-target-role-validation-http-400.png) |

### Terminal Tool Execution Logs

![03-career-research terminal tool execution logs](./screenshots/terminal-tool-logs.png)

#### Test 1: Backend Developer (India, Fresher) (`HTTP 200`)

![Test 1: Backend Developer (India, Fresher)](./screenshots/01-test-1-backend-developer-india-fresher.png)

#### Test 2: Frontend Developer (Bengaluru, React) (`HTTP 200`)

![Test 2: Frontend Developer (Bengaluru, React)](./screenshots/02-test-2-frontend-developer-bengaluru-react.png)

#### Test 3: AI Engineer (No Prior AI Skills) (`HTTP 200`)

![Test 3: AI Engineer (No Prior AI Skills)](./screenshots/03-test-3-ai-engineer-no-prior-ai-skills.png)

#### Test 4: Data Analyst (London, 6-Week Bonus) (`HTTP 200`)

![Test 4: Data Analyst (London, 6-Week Bonus)](./screenshots/04-test-4-data-analyst-london-6-week-bonus.png)

#### Test 5: Missing Target Role Validation (HTTP 400) (`HTTP 400`)

![Test 5: Missing Target Role Validation (HTTP 400)](./screenshots/05-test-5-missing-target-role-validation-http-400.png)
