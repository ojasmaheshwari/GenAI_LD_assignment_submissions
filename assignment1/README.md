# Week 1 Assignments (`assignment1`)

Six independent Express + Node.js (ESM) AI backend applications implementing the Week 1 curriculum:

| # | Directory | Endpoint | Core Stack | Default Port |
| --- | --- | --- | --- | ---: |
| 01 | [01-customer-support](./01-customer-support) | `POST /support/reply` | `@google/genai` (Native Gemini SDK) | `3001` |
| 02 | [02-interview-evaluator](./02-interview-evaluator) | `POST /interview/evaluate` | `langchain`, `@langchain/google` (`ChatGoogle` + `llm.invoke()`) | `3002` |
| 03 | [03-career-research](./03-career-research) | `POST /career/analyze` | `langchain` (`createAgent`), `@langchain/google`, `@langchain/tavily` | `3003` |
| 04 | [04-university-helpdesk](./04-university-helpdesk) | `POST /helpdesk/chat` | `langchain` (`createAgent`), custom tool `get_university_information`, `zod` | `3004` |
| 05 | [05-expense-assistant](./05-expense-assistant) | `POST /expenses/chat` | `langchain` (`createAgent`), 4+ custom deterministic tools, `zod` | `3005` |
| 06 | [06-shopping-advisor](./06-shopping-advisor) | `POST /shopping/chat` | `langchain` (`createAgent`), 4 custom catalog/bundle tools + `TavilySearch` | `3006` |

## Common Setup

Each project is self-contained with its own `package.json`, `.env.example`, `.gitignore`, `src/`, `test/`, and `README.md`:

```bash
cd <assignment-folder>
npm install
cp .env.example .env
# Populate GEMINI_API_KEY (and TAVILY_API_KEY for 03 and 06)
npm test
npm start
```

## Verification & Screenshots

- Each assignment includes `test/*.test.js` (`npm test`) covering input validation, deterministic business logic, Zod tool schemas, and HTTP error handling.
- Each assignment includes a `screenshots/` folder containing **5 tested HTTP request/response screenshots** (4 live `HTTP 200` acceptance tests + 1 `HTTP 400` validation test) and, for agent assignments (`03`–`06`), a `terminal-tool-logs.png` demonstrating actual tool execution.
- All API keys are loaded from `.env` via `dotenv` and excluded from Git via `.gitignore`.
- Every endpoint validates inputs before invoking any LLM/agent and returns `HTTP 400` on invalid/malformed requests and `HTTP 502` on upstream failures or empty outputs.
- Agent endpoints extract and return only the final AI response string (`{ "response": "..." }`), keeping tool call traces and credentials server-side.
- User inputs and retrieved web snippets are delimited as untrusted data to resist prompt injection.
