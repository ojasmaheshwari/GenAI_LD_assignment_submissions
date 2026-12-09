import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCareerPrompt,
  extractFinalAgentText,
  validateCareerInput,
} from "../src/career.js";
import { createApp } from "../src/app.js";

async function withServer(app, fn) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("validateCareerInput accepts empty currentSkills array and optional weeksAvailable", () => {
  const beginner = validateCareerInput({
    targetRole: "AI Engineer",
    currentSkills: [],
    experienceLevel: "Fresher",
    location: "India",
  });
  assert.equal(beginner.valid, true);
  assert.equal(beginner.data.weeksAvailable, 4);

  const customWeeks = validateCareerInput({
    targetRole: "Backend Developer",
    currentSkills: ["JavaScript", "Node.js"],
    experienceLevel: "Fresher",
    location: "India",
    weeksAvailable: 6,
  });
  assert.equal(customWeeks.valid, true);
  assert.equal(customWeeks.data.weeksAvailable, 6);

  const badSkills = validateCareerInput({
    targetRole: "Backend Developer",
    currentSkills: ["Node.js", ""],
    experienceLevel: "Fresher",
    location: "India",
  });
  assert.equal(badSkills.valid, false);

  const missingRole = validateCareerInput({
    targetRole: "   ",
    currentSkills: ["React"],
    experienceLevel: "Fresher",
    location: "Remote",
  });
  assert.equal(missingRole.valid, false);
});

test("buildCareerPrompt includes profile details and adapted weeks", () => {
  const prompt = buildCareerPrompt({
    targetRole: "Frontend Developer",
    currentSkills: ["React", "CSS"],
    experienceLevel: "Fresher",
    location: "Bengaluru",
    weeksAvailable: 6,
  });
  assert.match(prompt, /6-week learning roadmap/);
  assert.match(prompt, /Target Location: Bengaluru/);
  assert.match(prompt, /Current Skills: React, CSS/);
});

test("extractFinalAgentText skips tool messages and returns final AI message", () => {
  const text = extractFinalAgentText({
    messages: [
      { role: "user", content: "Analyze role" },
      { role: "assistant", content: "", tool_calls: [{ name: "tavily_search", args: { query: "test" } }] },
      { role: "tool", content: "{\"results\":[]}" },
      { role: "assistant", content: "1. Current Market Requirements..." },
    ],
  });
  assert.equal(text, "1. Current Market Requirements...");
});

test("POST /career/analyze enforces 400, 200, and 502", async () => {
  let called = false;
  const app400 = createApp({
    runAgent: async () => {
      called = true;
      return { messages: [] };
    },
  });

  await withServer(app400, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "",
        currentSkills: ["Node.js"],
        experienceLevel: "Fresher",
        location: "India",
      }),
    });
    assert.equal(res.status, 400);
    assert.equal(called, false);
  });

  const app200 = createApp({
    runAgent: async () => ({
      messages: [
        { role: "assistant", content: "", tool_calls: [{ name: "tavily_search", args: { query: "Backend Developer India" } }] },
        { role: "tool", content: "mock search results" },
        { role: "assistant", content: "Roadmap based on retrieved evidence..." },
      ],
    }),
  });

  await withServer(app200, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
        experienceLevel: "Fresher",
        location: "India",
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.response, "Roadmap based on retrieved evidence...");
  });

  const app502 = createApp({
    runAgent: async () => {
      throw new Error("Search failure");
    },
  });

  await withServer(app502, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        currentSkills: [],
        experienceLevel: "Fresher",
        location: "India",
      }),
    });
    assert.equal(res.status, 502);
  });
});
