import type {
  BudgetDTO,
  BudgetStatus,
  Category,
  ExpenseDTO,
  ExpenseInput,
  ExpenseSummary,
  MonthlyTrendPoint,
  RecurringExpense,
} from "@/types/expense";

export const CATEGORIES: Category[] = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Health",
  "Education",
  "Entertainment",
  "Other",
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Food: [
    "food", "meal", "restaurant", "cafe", "coffee", "pizza", "burger", "grocery", "groceries", "snack",
    "snacks", "sweets", "sweet", "bakery", "pastry", "bread", "bake", "ice cream", "icecream",
    "chips", "chip", "dosa", "momos", "momo", "swiggy", "zomato", "uber eats", "ubereats",
    "juice", "smoothie", "tea", "chai", "coffee shop", "cafe", "restaurant", "diner", "pizza hut",
    "dominos", "mcdonalds", "kfc", "subway", "dinning", "dinner", "lunch", "breakfast", "brunch",
    "buns", "cookies", "cake", "pastries", "donut", "beverages", "beverage", "drink", "kitchen",
  ],
  Travel: [
    "travel", "uber", "ola", "taxi", "bus", "train", "flight", "fuel", "petrol", "metro", "cab",
    "auto", "parking", "toll", "diesel", "gas station", "flight ticket", "metro card", "train ticket",
    "bus pass", "transportation", "commute", "transit", "airplane", "airport", "ticket", "luggage",
    "car rental", "rental", "ride", "transport", "highway", "drive", "voyage", "journey", "trip",
  ],
  Shopping: [
    "shopping", "amazon", "flipkart", "clothes", "shoes", "mall", "electronics", "purchase",
    "myntra", "cloth", "shirt", "pants", "dress", "shoe", "shopping mall", "gadgets", "gadget",
    "mobile", "phone", "laptop", "accessories", "accessory", "furniture", "furniture store",
    "skincare", "makeup", "cosmetics", "beauty", "store", "retail", "shop", "boutique", "market",
    "apparel", "outfit", "hoodie", "jacket", "sweater", "bag", "purse", "watch", "jewelry",
  ],
  Bills: [
    "bill", "rent", "electricity", "water", "wifi", "internet", "phone", "recharge", "subscription",
    "broadband", "mobile bill", "mobile recharge", "electric bill", "water bill", "gas bill",
    "utility", "utilities", "rent payment", "insurance", "telephone", "telco", "isp", "cable",
    "electric", "emi", "installment", "loan payment", "monthly fee", "service charge",
  ],
  Health: [
    "health", "doctor", "medicine", "pharmacy", "hospital", "clinic", "gym", "fitness",
    "medical", "dental", "dentist", "checkup", "test", "lab", "protein", "protein powder",
    "supplement", "vitamins", "wellness", "therapy", "physical therapy", "doctor visit",
    "prescription", "medicine", "drug store", "medic", "healthcare", "nursing", "care",
  ],
  Education: [
    "book", "course", "tuition", "school", "college", "exam", "education", "class",
    "college fees", "exam fee", "udemy", "training", "coaching", "notebook", "notebook",
    "pen", "pencil", "stationery", "books", "textbook", "learning", "certification",
    "degree", "certificate", "course fee", "admission", "school fee",
  ],
  Entertainment: [
    "movie", "netflix", "spotify", "game", "concert", "party", "entertainment",
    "streaming", "youtube premium", "youtube+", "gaming", "steam", "playstation", "ps",
    "xbox", "gaming console", "movie theater", "cinema", "theatre", "show", "ticket",
    "cricket", "sports", "amusement park", "theme park", "park", "recreation",
  ],
  Other: [],
};

export function sanitizeText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function parseExpenseInput(value: unknown): { data?: ExpenseInput; error?: string } {
  if (!value || typeof value !== "object") {
    return { error: "Invalid request body." };
  }

  const body = value as Record<string, unknown>;
  const amount = Number(body.amount);
  const description = sanitizeText(body.description, 140);
  const merchant = sanitizeText(body.merchant, 80);
  const note = sanitizeText(body.note, 240);
  const category = sanitizeCategoryName(body.category);
  const spentAtValue = typeof body.spentAt === "string" ? body.spentAt : "";
  const spentAt = spentAtValue ? new Date(spentAtValue) : new Date();

  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Amount must be greater than zero." };
  }

  if (amount > 10_000_000) {
    return { error: "Amount is too large." };
  }

  if (description.length < 2) {
    return { error: "Description must be at least 2 characters." };
  }

  if (Number.isNaN(spentAt.getTime())) {
    return { error: "Date is invalid." };
  }

  return {
    data: {
      amount: Math.round(amount * 100) / 100,
      description,
      ...(category && category.toLowerCase() !== "other" ? { category } : {}),
      merchant,
      note,
      spentAt: spentAt.toISOString(),
    },
  };
}

export function parseBudgetInput(value: unknown): { data?: Omit<BudgetDTO, "_id" | "createdAt" | "updatedAt">; error?: string } {
  if (!value || typeof value !== "object") {
    return { error: "Invalid request body." };
  }

  const body = value as Record<string, unknown>;
  const category = sanitizeCategoryName(body.category);
  const limit = Number(body.limit);

  if (!category || category.toLowerCase() === "other") {
    return { error: "Choose a budget category." };
  }

  if (!Number.isFinite(limit) || limit < 0) {
    return { error: "Budget limit must be zero or greater." };
  }

  if (limit > 10_000_000) {
    return { error: "Budget limit is too large." };
  }

  return {
    data: {
      category,
      limit: Math.round(limit * 100) / 100,
      period: "monthly",
    },
  };
}

export function normalizeCategory(value: unknown): Category {
  if (typeof value !== "string") return "Other";
  const normalized = value.trim().toLowerCase();
  return CATEGORIES.find((category) => category.toLowerCase() === normalized) ?? "Other";
}

export function sanitizeCategoryName(value: unknown) {
  return sanitizeText(value, 60);
}

export function inferCategory(description: string, merchant = ""): Category {
  const text = `${description} ${merchant}`.toLowerCase();

  // Score each category based on keyword matches
  const scores = new Map<Category, number>();
  
  for (const category of CATEGORIES) {
    if (category === "Other") continue;
    
    let score = 0;
    for (const keyword of CATEGORY_KEYWORDS[category]) {
      // Exact phrase match gets higher score
      if (text.includes(keyword)) {
        score += keyword.split(" ").length > 1 ? 5 : 2;
      }
      // Word boundary match (whole word)
      if (new RegExp(`\\b${keyword}\\b`).test(text)) {
        score += 3;
      }
    }
    
    if (score > 0) {
      scores.set(category, score);
    }
  }

  // Return category with highest score, fallback to Other
  if (scores.size === 0) return "Other";
  return Array.from(scores.entries()).sort(([, a], [, b]) => b - a)[0][0];
}

export function summarizeExpenses(expenses: ExpenseDTO[]): ExpenseSummary {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categoryNames = Array.from(new Set([...CATEGORIES, ...expenses.map((expense) => expense.category)]));
  const byCategory = categoryNames.reduce(
    (acc, category) => {
      acc[category] = 0;
      return acc;
    },
    {} as Record<string, number>,
  );

  for (const expense of expenses) {
    byCategory[expense.category] = (byCategory[expense.category] ?? 0) + expense.amount;
  }

  const topCategory = categoryNames.reduce<Category>(
    (winner, category) => (byCategory[category] > byCategory[winner] ? category : winner),
    "Other",
  );

  const average = expenses.length ? total / expenses.length : 0;
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = lastMonthDate.toISOString().slice(0, 7);
  const monthTotal = expenses
    .filter((expense) => expense.spentAt.slice(0, 7) === currentMonth)
    .reduce((sum, expense) => sum + expense.amount, 0);
  const lastMonthTotal = expenses
    .filter((expense) => expense.spentAt.slice(0, 7) === lastMonth)
    .reduce((sum, expense) => sum + expense.amount, 0);
  const monthChangePercent = lastMonthTotal ? ((monthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0;

  return {
    total: roundMoney(total),
    average: roundMoney(average),
    count: expenses.length,
    byCategory: Object.fromEntries(
      Object.entries(byCategory).map(([category, amount]) => [category, roundMoney(amount)]),
    ) as Record<string, number>,
    topCategory,
    monthTotal: roundMoney(monthTotal),
    lastMonthTotal: roundMoney(lastMonthTotal),
    monthChangePercent: Math.round(monthChangePercent),
  };
}

export function getMonthlyTrend(expenses: ExpenseDTO[], months = 6): MonthlyTrendPoint[] {
  const now = new Date();
  const buckets = new Map<string, number>();

  for (let index = months - 1; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    buckets.set(date.toISOString().slice(0, 7), 0);
  }

  for (const expense of expenses) {
    const month = expense.spentAt.slice(0, 7);
    if (buckets.has(month)) {
      buckets.set(month, (buckets.get(month) ?? 0) + expense.amount);
    }
  }

  return Array.from(buckets.entries()).map(([month, total]) => ({
    month,
    total: roundMoney(total),
  }));
}

export function detectRecurringExpenses(expenses: ExpenseDTO[]): RecurringExpense[] {
  const groups = new Map<string, ExpenseDTO[]>();

  for (const expense of expenses) {
    const merchant = expense.merchant || expense.description;
    const key = `${merchant.toLowerCase()}-${expense.category}`;
    const group = groups.get(key) ?? [];
    group.push(expense);
    groups.set(key, group);
  }

  return Array.from(groups.values())
    .filter((group) => group.length >= 2)
    .map((group) => {
      const sorted = [...group].sort((a, b) => new Date(b.spentAt).getTime() - new Date(a.spentAt).getTime());
      const total = group.reduce((sum, expense) => sum + expense.amount, 0);
      return {
        merchant: sorted[0].merchant || sorted[0].description,
        category: sorted[0].category,
        count: group.length,
        averageAmount: roundMoney(total / group.length),
        lastSeen: sorted[0].spentAt,
      };
    })
    .sort((a, b) => b.count - a.count || b.averageAmount - a.averageAmount)
    .slice(0, 5);
}

export function calculateBudgetStatus(expenses: ExpenseDTO[], budgets: BudgetDTO[]): BudgetStatus[] {
  const currentMonth = new Date().toISOString().slice(0, 7);

  return budgets.map((budget) => {
    const spent = expenses
      .filter((expense) => expense.category === budget.category && expense.spentAt.slice(0, 7) === currentMonth)
      .reduce((sum, expense) => sum + expense.amount, 0);
    const percentUsed = budget.limit ? Math.round((spent / budget.limit) * 100) : 0;

    return {
      ...budget,
      spent: roundMoney(spent),
      remaining: roundMoney(Math.max(budget.limit - spent, 0)),
      percentUsed,
      status: percentUsed >= 100 ? "exceeded" : percentUsed >= 80 ? "watch" : "healthy",
    };
  });
}

export function buildFallbackInsights(expenses: ExpenseDTO[]) {
  if (!expenses.length) {
    return [
      "Add a few expenses to unlock spending trends.",
      "Track every small payment for a week to get a realistic baseline.",
      "Set a simple monthly limit for your highest-priority category first.",
    ];
  }

  const summary = summarizeExpenses(expenses);
  const topAmount = summary.byCategory[summary.topCategory];
  const topShare = summary.total ? Math.round((topAmount / summary.total) * 100) : 0;

  return [
    `${summary.topCategory} is your highest category at ${topShare}% of tracked spending.`,
    `Your average transaction is ${formatCurrency(summary.average)}, useful as a baseline for daily budgeting.`,
    summary.count >= 5
      ? "Review recurring expenses weekly and move avoidable purchases into a planned budget."
      : "Add more transactions to make the AI recommendations more precise.",
  ];
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}
