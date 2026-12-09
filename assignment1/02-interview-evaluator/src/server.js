import { llm, model } from "./config/llm.js";
import { createApp } from "./app.js";

const app = createApp({
  evaluateWithLlm: (messages) => llm.invoke(messages),
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Interview Evaluator running on port ${PORT} (model: ${model})`);
});
