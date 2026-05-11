import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { calculateBudgetStatus, parseBudgetInput } from "@/lib/finance";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import Budget from "@/models/Budget";
import Expense from "@/models/Expense";
import type { BudgetDTO, ExpenseDTO } from "@/types/expense";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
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
    const budget = await Budget.findOneAndUpdate(
      { userId: session.user.id, category: parsed.data.category },
      { ...parsed.data, userId: session.user.id },
      { new: true, upsert: true, runValidators: true },
    ).lean();

    return NextResponse.json({ budget: serializeBudget(budget) });
  } catch (error) {
    console.error("PUT /api/budget failed", error);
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
