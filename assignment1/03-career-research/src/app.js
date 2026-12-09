import express from "express";
import {
  buildCareerPrompt,
  extractFinalAgentText,
  logAgentToolExecutions,
  validateCareerInput,
} from "./career.js";

/**
 * Create the Express app for the AI Career Research Assistant.
 */
export function createApp({ runAgent }) {
  const app = express();
  app.use(express.json());

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
    return next(err);
  });

  app.post("/career/analyze", async (req, res) => {
    const validation = validateCareerInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const prompt = buildCareerPrompt(validation.data);

    try {
      const result = await runAgent(prompt);
      logAgentToolExecutions(result?.messages);

      const responseText = extractFinalAgentText(result);
      if (!responseText) {
        return res.status(502).json({ error: "AI agent returned an empty response." });
      }

      return res.status(200).json({ response: responseText });
    } catch (error) {
      console.error("Career agent failed:", error.message);
      return res.status(502).json({ error: "Upstream AI service failed." });
    }
  });

  return app;
}
