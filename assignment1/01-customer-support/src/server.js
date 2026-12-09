import { ai, model } from "./config/gemini.js";
import { createApp } from "./app.js";

async function generateReply(prompt) {
  const result = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.3,
    },
  });

  return result?.text ?? "";
}

const app = createApp({ generateReply });
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Customer Support Assistant running on port ${PORT} (model: ${model})`);
});
