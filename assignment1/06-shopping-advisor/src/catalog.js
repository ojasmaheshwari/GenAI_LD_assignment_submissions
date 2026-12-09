export const CURRENCY = "INR";

export const PRODUCTS = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

export function parseRamGB(ramValue) {
  if (typeof ramValue !== "string") return null;
  const match = ramValue.trim().match(/^(\d+)\s*gb$/i);
  return match ? Number(match[1]) : null;
}

function formatProduct(product) {
  return {
    ...product,
    currency: CURRENCY,
    inStock: product.stock > 0,
    availability: product.stock > 0 ? "In stock" : "Out of stock",
  };
}

function normalizeName(value) {
  return typeof value === "string" ? value.trim().toLowerCase().replace(/\s+/g, " ") : "";
}

function normalizeCategory(value) {
  const normalized = normalizeName(value);
  if (normalized === "laptops") return "laptop";
  if (normalized === "accessory") return "accessories";
  return normalized;
}

/**
 * Retrieve product(s) from the internal store catalog by name.
 */
export function searchProduct(productName) {
  const query = normalizeName(productName);
  if (!query) {
    return { found: false, products: [], message: "A non-empty productName is required." };
  }

  const exact = PRODUCTS.filter((p) => normalizeName(p.name) === query);
  const matches =
    exact.length > 0
      ? exact
      : PRODUCTS.filter((p) => normalizeName(p.name).includes(query));

  if (matches.length === 0) {
    return {
      found: false,
      query,
      products: [],
      message: `No product matching "${productName.trim()}" was found in our store catalog.`,
    };
  }

  return {
    found: true,
    count: matches.length,
    products: matches.map(formatProduct),
  };
}

/**
 * Filter products by category, inclusive maxPrice, and optional minRamGB.
 * Includes out-of-stock products with clear stock/inStock metadata.
 */
export function filterProducts({ category, maxPrice, minRamGB }) {
  const targetCategory = normalizeCategory(category);
  if (!targetCategory) {
    return {
      count: 0,
      products: [],
      message: "A non-empty category is required.",
    };
  }

  const matches = PRODUCTS.filter((p) => {
    if (normalizeCategory(p.category) !== targetCategory) {
      return false;
    }

    if (maxPrice !== undefined && p.price > maxPrice) {
      return false;
    }

    if (minRamGB !== undefined) {
      const ramGB = parseRamGB(p.ram);
      if (ramGB === null || ramGB < minRamGB) {
        return false;
      }
    }

    return true;
  });

  return {
    currency: CURRENCY,
    criteria: {
      category: targetCategory,
      maxPrice: maxPrice ?? null,
      minRamGB: minRamGB ?? null,
    },
    count: matches.length,
    products: matches.map(formatProduct),
  };
}

/**
 * Check stock availability for a specific product.
 */
export function checkStock(productName) {
  const result = searchProduct(productName);
  if (!result.found) {
    return {
      found: false,
      inStock: false,
      message: result.message,
    };
  }

  const product = result.products[0];
  return {
    found: true,
    name: product.name,
    price: product.price,
    currency: CURRENCY,
    stock: product.stock,
    inStock: product.inStock,
    availability: product.availability,
  };
}

/**
 * Bonus: deterministically compute combined bundle cost and check stock & budget.
 */
export function calculateBundleCost({ items, maxBudget }) {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, message: "At least one product item is required." };
  }

  const lineItems = [];
  let totalCost = 0;
  let allInStockForRequestedQuantity = true;

  for (const item of items) {
    const lookup = searchProduct(item.productName);
    if (!lookup.found) {
      return {
        valid: false,
        message: `Product "${item.productName}" not found in store catalog.`,
      };
    }

    const product = lookup.products[0];
    const subtotal = product.price * item.quantity;
    const stockSufficient = product.stock >= item.quantity;
    if (!stockSufficient) {
      allInStockForRequestedQuantity = false;
    }

    totalCost += subtotal;
    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity: item.quantity,
      subtotal,
      availableStock: product.stock,
      stockSufficient,
    });
  }

  const result = {
    valid: true,
    currency: CURRENCY,
    items: lineItems,
    totalCost,
    allInStockForRequestedQuantity,
  };

  if (maxBudget !== undefined) {
    const difference = maxBudget - totalCost;
    result.maxBudget = maxBudget;
    result.withinBudget = difference >= 0;
    result.remainingBudget = difference >= 0 ? difference : 0;
    result.exceedsBy = difference < 0 ? Math.abs(difference) : 0;
  }

  return result;
}
