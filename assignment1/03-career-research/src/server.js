import { careerAgent, model } from "./config/agent.js";
import { createApp } from "./app.js";

const app = createApp({
  runAgent: (prompt) =>
    careerAgent.invoke({
      messages: [{ role: "user", content: prompt }],
    }),
});

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
  console.log(`Career Research Assistant running on port ${PORT} (model: ${model})`);
});
