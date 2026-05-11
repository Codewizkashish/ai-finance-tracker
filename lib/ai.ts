import { buildFallbackInsights, CATEGORIES, inferCategory, normalizeCategory } from "@/lib/finance";
import type { Category, ExpenseDTO, ExpenseInput } from "@/types/expense";

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

async function askGemini(prompt: string, timeoutMs = 4500) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return "";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 220,
      },
    }),
    cache: "no-store",
    signal: controller.signal,
  });

  clearTimeout(timeout);

  if (!response.ok) {
    throw new Error("Gemini request failed.");
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
}

export async function classifyExpense(input: ExpenseInput): Promise<Category> {
  const fallback = inferCategory(input.description, input.merchant);

  try {
    const prompt = [
      "You are an expert personal finance categorizer.",
      "Classify this expense into EXACTLY ONE category from the provided list.",
      "",
      "Categories available:",
      "- Food: Restaurants, groceries, snacks, coffee, delivery apps (Swiggy, Zomato, Uber Eats), cafes",
      "- Travel: Uber, Ola, taxis, flights, trains, buses, metro, fuel, parking, toll, auto-rickshaw",
      "- Shopping: Amazon, Flipkart, Myntra, clothes, shoes, electronics, gadgets, furniture, accessories, cosmetics",
      "- Bills: Rent, electricity, water, WiFi, mobile recharge, insurance, subscriptions, utilities",
      "- Health: Medicine, hospital, doctor visits, pharmacy, gym, wellness, medical tests, dentist",
      "- Education: Courses, tuition, books, college fees, exam fees, certifications, Udemy, coaching",
      "- Entertainment: Netflix, Spotify, movies, gaming, concerts, YouTube Premium, PlayStation",
      "- Other: ONLY if expense genuinely does not fit any category above",
      "",
      "Expense Details:",
      `Description: \"${input.description}\"`,
      `Merchant/Store: \"${input.merchant || "Not specified"}\"`,
      "",
      "Guidelines for classification:",
      "1. Understand the semantic meaning, not just keywords",
      "2. Infer user intent and context from natural language",
      "3. Choose the MOST RELEVANT category, never default to 'Other' hastily",
      "4. For ambiguous cases, pick the category that makes most practical sense",
      "5. For food delivery apps or services, consider the service type (food delivery → Food, ride → Travel)",
      "",
      "Return ONLY the category name from the list above. No explanation needed.",
    ].join("\n");

    const answer = await askGemini(prompt, 3500);
    const category = normalizeCategory(answer);
    
    // If Gemini returns Other, trust the fallback logic which is now smarter
    return category === "Other" ? fallback : category;
  } catch {
    return fallback;
  }
}

export async function generateInsights(expenses: ExpenseDTO[]) {
  const fallback = buildFallbackInsights(expenses);
  if (!expenses.length) return fallback;

  try {
    const compactExpenses = expenses.slice(0, 40).map((expense) => ({
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      spentAt: expense.spentAt,
    }));

    const prompt = [
      "You are a personal finance assistant.",
      "Analyze these expenses and return exactly 3 concise, practical budgeting insights.",
      "Do not include markdown headings. Keep each insight under 22 words.",
      JSON.stringify(compactExpenses),
    ].join("\n");

    const answer = await askGemini(prompt, 4500);
    const insights = answer
      .split(/\n+/)
      .map((line: string) => line.replace(/^[-*\d.)\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 3);

    return insights.length ? insights : fallback;
  } catch {
    return fallback;
  }
}
