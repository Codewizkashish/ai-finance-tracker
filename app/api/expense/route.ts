import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { classifyExpense } from "@/lib/ai";
import { CATEGORIES, detectRecurringExpenses, getMonthlyTrend, parseExpenseInput, summarizeExpenses } from "@/lib/finance";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import Category from "@/models/Category";
import Expense from "@/models/Expense";
import type { ExpenseDTO } from "@/types/expense";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const expenses = await Expense.find({ userId: session.user.id }).sort({ spentAt: -1 }).lean();
    const serialized = expenses.map(serializeExpense);

    return NextResponse.json({
      expenses: serialized,
      summary: summarizeExpenses(serialized),
      monthlyTrend: getMonthlyTrend(serialized),
      recurring: detectRecurringExpenses(serialized),
    });
  } catch (error) {
    console.error("GET /api/expense failed", error);
    return NextResponse.json({ error: "Unable to load expenses." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(req, 20);
  if (limited.limited) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (body && typeof body === "object" && Array.isArray((body as Record<string, unknown>).expenses)) {
    return createManyExpenses((body as { expenses: unknown[] }).expenses, session.user.id);
  }

  const parsed = parseExpenseInput(body);
  if (!parsed.data) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    await connectDB();
    const category = parsed.data.category ?? (await classifyExpense(parsed.data));
    await saveCustomCategory(session.user.id, category);

    const expense = await Expense.create({
      ...parsed.data,
      userId: session.user.id,
      category,
      spentAt: new Date(parsed.data.spentAt),
    });

    return NextResponse.json({ expense: serializeExpense(expense.toObject()) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/expense failed", error);
    return NextResponse.json({ error: "Unable to save expense." }, { status: 500 });
  }
}

async function createManyExpenses(items: unknown[], userId: string) {
  if (items.length < 1) {
    return NextResponse.json({ error: "CSV import is empty." }, { status: 400 });
  }

  if (items.length > 100) {
    return NextResponse.json({ error: "Import up to 100 expenses at a time." }, { status: 400 });
  }

  const parsed = items.map((item) => parseExpenseInput(item));
  const firstError = parsed.find((item) => !item.data);
  if (firstError) {
    return NextResponse.json({ error: firstError.error }, { status: 400 });
  }

  try {
    await connectDB();
    const expensesToCreate = [];

    for (const item of parsed) {
      if (!item.data) continue;
      const category = item.data.category ?? (await classifyExpense(item.data));
      await saveCustomCategory(userId, category);

      expensesToCreate.push({
        ...item.data,
        userId,
        category,
        spentAt: new Date(item.data.spentAt),
      });
    }

    const expenses = await Expense.insertMany(expensesToCreate, { ordered: true });
    return NextResponse.json(
      { imported: expenses.length, expenses: expenses.map((expense) => serializeExpense(expense.toObject())) },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/expense bulk import failed", error);
    return NextResponse.json({ error: "Unable to import expenses." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(req, 40);
  if (limited.limited) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id || !/^[a-f\d]{24}$/i.test(id)) {
    return NextResponse.json({ error: "Expense id is invalid." }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Expense.findOneAndDelete({ _id: id, userId: session.user.id }).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/expense failed", error);
    return NextResponse.json({ error: "Unable to delete expense." }, { status: 500 });
  }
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
