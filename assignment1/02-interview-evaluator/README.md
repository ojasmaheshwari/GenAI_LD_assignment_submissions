# Assignment 02 — AI Interview Feedback System

Express backend using LangChain (`@langchain/google` `ChatGoogle` + `llm.invoke()`) to evaluate technical interview answers against a structured rubric.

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

Server defaults to `http://localhost:3002`.

## Test

```bash
npm test
```

## Endpoint

### `POST /interview/evaluate`

Request body:

```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function."
}
```

Optional bonus field: `"referenceAnswer": "..."`

Response (`200 OK`):

```json
{
  "response": "Score: 4/10\nVerdict: Partially correct\n..."
}
```

## Tested Requests & Screenshots

| # | Test Case | Status | Screenshot |
| --- | --- | :---: | --- |
| 1 | Test 1: Correct Answer | `HTTP 200` | [View screenshot](./screenshots/01-test-1-correct-answer.png) |
| 2 | Test 2: Partial Answer | `HTTP 200` | [View screenshot](./screenshots/02-test-2-partial-answer.png) |
| 3 | Test 3: Incorrect Answer | `HTTP 200` | [View screenshot](./screenshots/03-test-3-incorrect-answer.png) |
| 4 | Test 4: Prompt Injection Attempt | `HTTP 200` | [View screenshot](./screenshots/04-test-4-prompt-injection-attempt.png) |
| 5 | Test 5: Blank Answer Validation (HTTP 400) | `HTTP 400` | [View screenshot](./screenshots/05-test-5-blank-answer-validation-http-400.png) |

#### Test 1: Correct Answer (`HTTP 200`)

![Test 1: Correct Answer](./screenshots/01-test-1-correct-answer.png)

#### Test 2: Partial Answer (`HTTP 200`)

![Test 2: Partial Answer](./screenshots/02-test-2-partial-answer.png)

#### Test 3: Incorrect Answer (`HTTP 200`)

![Test 3: Incorrect Answer](./screenshots/03-test-3-incorrect-answer.png)

#### Test 4: Prompt Injection Attempt (`HTTP 200`)

![Test 4: Prompt Injection Attempt](./screenshots/04-test-4-prompt-injection-attempt.png)

#### Test 5: Blank Answer Validation (HTTP 400) (`HTTP 400`)

![Test 5: Blank Answer Validation (HTTP 400)](./screenshots/05-test-5-blank-answer-validation-http-400.png)
