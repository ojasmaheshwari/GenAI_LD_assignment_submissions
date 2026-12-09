import test from "node:test";
import assert from "node:assert/strict";
import { lookupUniversityInformation } from "../src/universityData.js";
import { getUniversityInformationTool } from "../src/tools.js";
import { createApp, extractFinalAgentText, validateHelpdeskInput } from "../src/app.js";

async function withServer(app, fn) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("lookupUniversityInformation handles canonical topics, aliases, and unknown topics", () => {
  const library = lookupUniversityInformation("  LIBRARY ");
  assert.equal(library.found, true);
  assert.match(library.information, /8 AM to 10 PM/);

  const examAlias = lookupUniversityInformation("exams");
  assert.equal(examAlias.found, true);
  assert.equal(examAlias.topic, "examination");

  const unknown = lookupUniversityInformation("hostel wifi password");
  assert.equal(unknown.found, false);
  assert.ok(Array.isArray(unknown.availableTopics));
});

test("getUniversityInformationTool validates Zod schema and executes lookup", async () => {
  const validRaw = await getUniversityInformationTool.invoke({ topic: "fees" });
  const parsed = JSON.parse(validRaw);
  assert.equal(parsed.found, true);
  assert.match(parsed.information, /December 5/);

  const missingRaw = await getUniversityInformationTool.invoke({ topic: "wifi" });
  const missingParsed = JSON.parse(missingRaw);
  assert.equal(missingParsed.found, false);

  await assert.rejects(() => getUniversityInformationTool.invoke({ topic: 123 }));
  await assert.rejects(() => getUniversityInformationTool.invoke({ topic: "   " }));
});

test("POST /helpdesk/chat validates input and returns final agent text", async () => {
  assert.equal(validateHelpdeskInput({ prompt: "" }).valid, false);
  assert.equal(
    extractFinalAgentText({
      messages: [
        { role: "user", content: "hi" },
        { role: "tool", content: "{\"found\":true}" },
        { role: "assistant", content: "The library is open from 8 AM to 10 PM." },
      ],
    }),
    "The library is open from 8 AM to 10 PM."
  );

  const app = createApp({
    runAgent: async () => ({
      messages: [
        { role: "tool", content: "{\"found\":true}" },
        { role: "assistant", content: "Minimum attendance is 75%." },
      ],
    }),
  });

  await withServer(app, async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "   " }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/helpdesk/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Is 70% attendance enough?" }),
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.equal(data.response, "Minimum attendance is 75%.");
  });
});
