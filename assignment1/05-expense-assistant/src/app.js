import express from "express";
import { requestAuthStorage } from "./tools.js";

export function validateExpenseInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const { prompt, authorizeExpenseWrite } = body;
  if (typeof prompt !== "string" || !prompt.trim()) {
    return { valid: false, error: "A non-empty prompt string is required." };
  }

  if (authorizeExpenseWrite !== undefined && typeof authorizeExpenseWrite !== "boolean") {
    return {
      valid: false,
      error: "authorizeExpenseWrite, when provided, must be a boolean.",
    };
  }

  return {
    valid: true,
    data: {
      prompt: prompt.trim(),
      authorizeExpenseWrite: authorizeExpenseWrite === true,
    },
  };
}

export function extractFinalAgentText(result) {
  const messages = result?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return "";
  }

  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    const role = typeof msg?._getType === "function" ? msg._getType() : msg?.role ?? msg?.type;
    if (role === "tool" || role === "human" || role === "user" || role === "system") {
      continue;
    }

    if (typeof msg?.text === "string" && msg.text.trim()) {
      return msg.text.trim();
    }
    if (typeof msg?.content === "string" && msg.content.trim()) {
      return msg.content.trim();
    }
    if (Array.isArray(msg?.content)) {
      const joined = msg.content
        .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
        .join("")
        .trim();
      if (joined) return joined;
    }
  }

  return "";
}

export function createApp({ runAgent }) {
  const app = express();
  app.use(express.json());

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
    return next(err);
  });

  app.post("/expenses/chat", async (req, res) => {
    const validation = validateExpenseInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { prompt, authorizeExpenseWrite } = validation.data;

    try {
      const result = await requestAuthStorage.run(
        { authorizeExpenseWrite },
        () => runAgent(prompt)
      );

      const responseText = extractFinalAgentText(result);
      if (!responseText) {
        return res.status(502).json({ error: "AI agent returned an empty response." });
      }

      return res.status(200).json({ response: responseText });
    } catch (error) {
      console.error("Expense agent failed:", error.message);
      return res.status(502).json({ error: "Upstream AI service failed." });
    }
  });

  return app;
}
