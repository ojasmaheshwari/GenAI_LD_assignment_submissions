import { model, shoppingAgent } from "./config/agent.js";
import { createApp } from "./app.js";

const app = createApp({
  runAgent: (prompt) =>
    shoppingAgent.invoke({
      messages: [{ role: "user", content: prompt }],
    }),
});

const PORT = process.env.PORT || 3006;

app.listen(PORT, () => {
  console.log(`Shopping Advisor Agent running on port ${PORT} (model: ${model})`);
});
