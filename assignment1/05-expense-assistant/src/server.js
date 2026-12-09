import { expenseAgent, model } from "./config/agent.js";
import { createApp } from "./app.js";

const app = createApp({
  runAgent: (prompt) =>
    expenseAgent.invoke({
      messages: [{ role: "user", content: prompt }],
    }),
});

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => {
  console.log(`Smart Expense Assistant running on port ${PORT} (model: ${model})`);
});
