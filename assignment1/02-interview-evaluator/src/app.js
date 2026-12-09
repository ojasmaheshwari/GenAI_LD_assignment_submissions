import express from "express";
import {
  buildEvaluationMessages,
  extractAiMessageText,
  validateInterviewInput,
} from "./evaluator.js";

/**
 * Create Express app for AI Interview Feedback System.
 */
export function createApp({ evaluateWithLlm }) {
  const app = express();
  app.use(express.json());

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
    return next(err);
  });

  app.post("/interview/evaluate", async (req, res) => {
    const validation = validateInterviewInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const messages = buildEvaluationMessages(validation.data);

    try {
      const aiMessage = await evaluateWithLlm(messages);
      const responseText = extractAiMessageText(aiMessage);

      if (!responseText) {
        return res.status(502).json({ error: "AI service returned an empty evaluation." });
      }

      return res.status(200).json({ response: responseText });
    } catch (error) {
      console.error("LangChain invoke failed:", error.message);
      return res.status(502).json({ error: "Upstream AI service failed." });
    }
  });

  return app;
}
