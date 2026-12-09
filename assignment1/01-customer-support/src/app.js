import express from "express";
import { buildSupportPrompt, validateSupportInput } from "./prompt.js";

/**
 * Create the Express app for the AI Customer Support Assistant.
 * Accepts an optional reply generator for dependency injection in tests.
 */
export function createApp({ generateReply }) {
  const app = express();
  app.use(express.json());

  // Handle malformed JSON request bodies with HTTP 400.
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
    return next(err);
  });

  app.post("/support/reply", async (req, res) => {
    const validation = validateSupportInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const prompt = buildSupportPrompt(validation.data);

    try {
      const replyText = await generateReply(prompt);
      if (typeof replyText !== "string" || !replyText.trim()) {
        return res.status(502).json({ error: "AI service returned an empty response." });
      }

      return res.status(200).json({ response: replyText.trim() });
    } catch (error) {
      console.error("Gemini SDK call failed:", error.message);
      return res.status(502).json({ error: "Upstream AI service failed." });
    }
  });

  return app;
}
