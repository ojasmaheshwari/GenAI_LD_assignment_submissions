import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBundleCost,
  checkStock,
  filterProducts,
  parseRamGB,
  searchProduct,
} from "../src/catalog.js";
import {
  calculateBundleCostTool,
  checkStockTool,
  filterProductsTool,
  searchProductTool,
} from "../src/tools.js";
import { createApp, validateShoppingInput } from "../src/app.js";

async function withServer(app, fn) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("catalog business functions handle lookup, inclusive filtering, RAM, stock, and bundles", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB(undefined), null);

  const macbook = searchProduct("macbook air");
  assert.equal(macbook.found, true);
  assert.equal(macbook.products[0].price, 90000);

  const dellStock = checkStock("Dell Inspiron");
  assert.equal(dellStock.found, true);
  assert.equal(dellStock.inStock, false);
  assert.equal(dellStock.stock, 0);

  // Inclusive maxPrice=60000 returns Lenovo (45k), ASUS (55k), Dell (60k, out of stock)
  const under60k = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.equal(under60k.count, 3);
  assert.deepEqual(
    under60k.products.map((p) => p.name),
    ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]
  );

  // With minRamGB=16 and maxPrice=60000: ASUS Vivobook (in stock) and Dell Inspiron (out of stock)
  const ram16 = filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 });
  assert.equal(ram16.count, 2);
  assert.equal(ram16.products[0].inStock, true);
  assert.equal(ram16.products[1].inStock, false);

  // Accessories have no RAM field, so minRamGB=8 excludes them safely
  const accWithRam = filterProducts({ category: "accessories", minRamGB: 8 });
  assert.equal(accWithRam.count, 0);

  // Bundle calculation: ASUS Vivobook (55,000) + Mechanical Keyboard (3,500) = 58,500 <= 60,000
  const bundle = calculateBundleCost({
    items: [
      { productName: "ASUS Vivobook", quantity: 1 },
      { productName: "Mechanical Keyboard", quantity: 1 },
    ],
    maxBudget: 60000,
  });
  assert.equal(bundle.valid, true);
  assert.equal(bundle.totalCost, 58500);
  assert.equal(bundle.withinBudget, true);
  assert.equal(bundle.remainingBudget, 1500);
  assert.equal(bundle.allInStockForRequestedQuantity, true);
});

test("custom shopping tools enforce Zod validation", async () => {
  const searchRes = JSON.parse(await searchProductTool.invoke({ productName: "ASUS Vivobook" }));
  assert.equal(searchRes.found, true);

  const filterRes = JSON.parse(
    await filterProductsTool.invoke({ category: "laptop", maxPrice: 60000, minRamGB: 16 })
  );
  assert.equal(filterRes.count, 2);

  const stockRes = JSON.parse(await checkStockTool.invoke({ productName: "Dell Inspiron" }));
  assert.equal(stockRes.inStock, false);

  const bundleRes = JSON.parse(
    await calculateBundleCostTool.invoke({
      items: [{ productName: "Logitech Mouse", quantity: 2 }],
      maxBudget: 5000,
    })
  );
  assert.equal(bundleRes.totalCost, 3000);

  await assert.rejects(() =>
    filterProductsTool.invoke({ category: "laptop", maxPrice: -500 })
  );
  await assert.rejects(() =>
    calculateBundleCostTool.invoke({ items: [{ productName: "Logitech Mouse", quantity: 0 }] })
  );
});

test("POST /shopping/chat validates input and extracts final response", async () => {
  assert.equal(validateShoppingInput({ prompt: "" }).valid, false);

  const app = createApp({
    runAgent: async () => ({
      messages: [
        { role: "tool", content: "{\"count\":2}" },
        { role: "assistant", content: "The ASUS Vivobook costs INR 55,000 and is in stock." },
      ],
    }),
  });

  await withServer(app, async (baseUrl) => {
    const badRes = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "  " }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/shopping/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Recommend a 16GB laptop within 60000." }),
    });
    assert.equal(okRes.status, 200);
    const data = await okRes.json();
    assert.match(data.response, /ASUS Vivobook/);
  });
});
