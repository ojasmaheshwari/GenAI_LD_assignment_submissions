import { helpdeskAgent, model } from "./config/agent.js";
import { createApp } from "./app.js";

const app = createApp({
  runAgent: (prompt) =>
    helpdeskAgent.invoke({
      messages: [{ role: "user", content: prompt }],
    }),
});

const PORT = process.env.PORT || 3004;

app.listen(PORT, () => {
  console.log(`University Helpdesk Agent running on port ${PORT} (model: ${model})`);
});
