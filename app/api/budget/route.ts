import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { CATEGORIES, calculateBudgetStatus, parseBudgetInput } from "@/lib/finance";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import Budget from "@/models/Budget";
import Category from "@/models/Category";
import Expense from "@/models/Expense";
import type { BudgetDTO, ExpenseDTO } from "@/types/expense";

export const dynamic = "force-dynamic";

let budgetIndexPromise: Promise<void> | null = null;

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    await ensureBudgetIndexes();

    const [budgets, expenses] = await Promise.all([
      Budget.find({ userId: session.user.id }).sort({ category: 1 }).lean(),
      Expense.find({ userId: session.user.id }).sort({ spentAt: -1 }).lean(),
    ]);

    const serializedBudgets = budgets.map(serializeBudget);
    const serializedExpenses = expenses.map(serializeExpense);

    return NextResponse.json({
      budgets: serializedBudgets,
      status: calculateBudgetStatus(serializedExpenses, serializedBudgets),
    });
  } catch (error) {
    console.error("GET /api/budget failed", error);
    return NextResponse.json({ error: "Unable to load budgets." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(req, 30);
  if (limited.limited) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = parseBudgetInput(body);
  if (!parsed.data) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    await connectDB();
    await ensureBudgetIndexes();
    await saveCustomCategory(session.user.id, parsed.data.category);

    const budget = await Budget.findOneAndUpdate(
      { userId: session.user.id, category: parsed.data.category },
      {
        $set: {
          limit: parsed.data.limit,
          period: parsed.data.period,
        },
        $setOnInsert: {
          userId: session.user.id,
          category: parsed.data.category,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();

    if (!budget) {
      return NextResponse.json({ error: "Unable to save budget." }, { status: 500 });
    }

    return NextResponse.json({ budget: serializeBudget(budget) });
  } catch (error) {
    console.error("PUT /api/budget failed", error);
    if (isDuplicateKeyError(error)) {
      const existingBudget = await Budget.findOne({
        userId: session.user.id,
        category: parsed.data.category,
      }).lean();

      if (existingBudget) {
        return NextResponse.json({ budget: serializeBudget(existingBudget) });
      }

      return NextResponse.json({ error: "Unable to save budget. Please refresh and try again." }, { status: 409 });
    }

    return NextResponse.json({ error: "Unable to save budget." }, { status: 500 });
  }
}

function serializeBudget(budget: any): BudgetDTO {
  return {
    _id: String(budget._id),
    category: budget.category,
    limit: budget.limit,
    period: budget.period ?? "monthly",
    createdAt: budget.createdAt ? new Date(budget.createdAt).toISOString() : undefined,
    updatedAt: budget.updatedAt ? new Date(budget.updatedAt).toISOString() : undefined,
  };
}

function serializeExpense(expense: any): ExpenseDTO {
  return {
    _id: String(expense._id),
    amount: expense.amount,
    description: expense.description,
    merchant: expense.merchant ?? "",
    note: expense.note ?? "",
    category: expense.category,
    spentAt: new Date(expense.spentAt ?? expense.date ?? Date.now()).toISOString(),
    createdAt: expense.createdAt ? new Date(expense.createdAt).toISOString() : undefined,
    updatedAt: expense.updatedAt ? new Date(expense.updatedAt).toISOString() : undefined,
  };
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

async function ensureBudgetIndexes() {
  budgetIndexPromise ??= (async () => {
    const indexes = await Budget.collection.indexes();
    const staleCategoryIndex = indexes.find(
      (index: any) => index.name === "category_1" && index.unique && index.key?.category === 1,
    );

    if (staleCategoryIndex) {
      await Budget.collection.dropIndex("category_1");
    }

    const hasUserCategoryIndex = indexes.some(
      (index: any) => index.unique && index.key?.userId === 1 && index.key?.category === 1,
    );

    if (!hasUserCategoryIndex) {
      await Budget.collection.createIndex({ userId: 1, category: 1 }, { unique: true, name: "userId_1_category_1" });
    }
  })();

  return budgetIndexPromise;
}

async function saveCustomCategory(userId: string, category: string) {
  if (CATEGORIES.some((defaultCategory) => defaultCategory.toLowerCase() === category.toLowerCase())) {
    return;
  }

  const existing = await Category.findOne({
    userId,
    name: new RegExp(`^${escapeRegex(category)}$`, "i"),
  }).lean();

  if (existing) {
    return;
  }

  await Category.findOneAndUpdate(
    { userId, name: category },
    { $setOnInsert: { userId, name: category } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
