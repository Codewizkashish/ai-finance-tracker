import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { generateInsights } from "@/lib/ai";
import { summarizeExpenses } from "@/lib/finance";
import { connectDB } from "@/lib/mongodb";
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
    const expenses = await Expense.find({ userId: session.user.id }).sort({ spentAt: -1 }).limit(80).lean();
    const serialized = expenses.map(serializeExpense);
    const insights = await generateInsights(serialized);

    return NextResponse.json({
      insights,
      summary: summarizeExpenses(serialized),
    });
  } catch (error) {
    console.error("GET /api/insight failed", error);
    return NextResponse.json({ error: "Unable to generate insights." }, { status: 500 });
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
