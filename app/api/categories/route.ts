import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { CATEGORIES, sanitizeCategoryName } from "@/lib/finance";
import { connectDB } from "@/lib/mongodb";
import Budget from "@/models/Budget";
import Category from "@/models/Category";
import Expense from "@/models/Expense";

export const dynamic = "force-dynamic";

const defaultCategories = CATEGORIES.filter((category) => category !== "Other");

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const [customCategories, budgetCategories, expenseCategories] = await Promise.all([
      Category.find({ userId: session.user.id }).sort({ name: 1 }).lean(),
      Budget.distinct("category", { userId: session.user.id }),
      Expense.distinct("category", { userId: session.user.id }),
    ]);

    return NextResponse.json({
      categories: mergeCategories(
        defaultCategories,
        [
          ...customCategories.map((category: any) => category.name),
          ...budgetCategories,
          ...expenseCategories.filter((category) => category !== "Other"),
        ],
      ),
    });
  } catch (error) {
    console.error("GET /api/categories failed", error);
    return NextResponse.json({ error: "Unable to load categories." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const name = sanitizeCategoryName((body as Record<string, unknown>)?.name);
    if (!name || name.toLowerCase() === "other") {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const defaultMatch = defaultCategories.find((category) => category.toLowerCase() === name.toLowerCase());
    if (defaultMatch) {
      return NextResponse.json({ category: defaultMatch });
    }

    await connectDB();
    const existing = await Category.findOne({
      userId: session.user.id,
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
    }).lean();

    const category = existing ?? (await Category.create({ userId: session.user.id, name }));
    const customCategories = await Category.find({ userId: session.user.id }).sort({ name: 1 }).lean();

    return NextResponse.json(
      {
        category: category.name,
        categories: mergeCategories(defaultCategories, customCategories.map((item: any) => item.name)),
      },
      { status: existing ? 200 : 201 },
    );
  } catch (error) {
    console.error("POST /api/categories failed", error);
    if (isDuplicateKeyError(error)) {
      return NextResponse.json({ error: "Category already exists." }, { status: 409 });
    }

    return NextResponse.json({ error: "Unable to save category." }, { status: 500 });
  }
}

function mergeCategories(defaults: string[], custom: string[]) {
  const seen = new Set<string>();
  const categories: string[] = [];

  for (const category of [...defaults, ...custom]) {
    const key = category.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      categories.push(category);
    }
  }

  return categories;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}
