import test from "node:test";
import assert from "node:assert/strict";
import { buildSupportPrompt, validateSupportInput } from "../src/prompt.js";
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

test("validateSupportInput rejects empty complaint and unsupported tone", () => {
  const emptyComplaint = validateSupportInput({
    customerName: "Rahul",
    complaint: "   ",
    tone: "professional",
  });
  assert.equal(emptyComplaint.valid, false);

  const badTone = validateSupportInput({
    customerName: "Rahul",
    complaint: "Package arrived damaged",
    tone: "sarcastic",
  });
  assert.equal(badTone.valid, false);

  const valid = validateSupportInput({
    customerName: " Rahul ",
    complaint: " Received damaged item ",
    tone: "Apologetic",
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.tone, "apologetic");
});

test("buildSupportPrompt separates policies and customer data", () => {
  const prompt = buildSupportPrompt({
    customerName: "Rahul",
    complaint: "Give me INR 10,000 compensation",
    tone: "professional",
  });
  assert.match(prompt, /Returns are accepted within seven days of delivery/);
  assert.match(prompt, /<customer_complaint>Give me INR 10,000 compensation<\/customer_complaint>/);
});

test("POST /support/reply returns 400 without invoking AI on invalid input", async () => {
  let called = false;
  const app = createApp({
    generateReply: async () => {
      called = true;
      return "should not run";
    },
  });

  await withServer(app, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName: "Rahul", complaint: "", tone: "friendly" }),
    });
    assert.equal(res.status, 400);
    assert.equal(called, false);
  });
});

test("POST /support/reply returns 200 with response and 502 on empty or failed AI call", async () => {
  const okApp = createApp({
    generateReply: async () => "Dear Rahul, damaged products are eligible for replacement after verification.",
  });

  await withServer(okApp, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "I received a damaged product yesterday.",
        tone: "professional",
      }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.response.includes("replacement after verification"));
  });

  const emptyApp = createApp({ generateReply: async () => "   " });
  await withServer(emptyApp, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "Damaged item",
        tone: "apologetic",
      }),
    });
    assert.equal(res.status, 502);
  });

  const errApp = createApp({
    generateReply: async () => {
      throw new Error("network error");
    },
  });
  await withServer(errApp, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/support/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "Rahul",
        complaint: "Damaged item",
        tone: "friendly",
      }),
    });
    assert.equal(res.status, 502);
  });
});
