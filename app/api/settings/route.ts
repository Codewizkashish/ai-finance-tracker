import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import Settings, { type Currency, type ISettings } from "@/models/Settings";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectMongoDB();

    let settings = await Settings.findOne({ userId: session.user.id });

    // Auto-create default settings for new users
    if (!settings) {
      settings = await Settings.create({
        userId: session.user.id,
        currency: "INR",
        darkMode: false,
        emailNotifications: true,
        budgetAlerts: true,
        aiInsights: true,
      });
    }

    return NextResponse.json(
      {
        currency: settings.currency,
        darkMode: settings.darkMode,
        emailNotifications: settings.emailNotifications,
        budgetAlerts: settings.budgetAlerts,
        aiInsights: settings.aiInsights,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { currency, darkMode, emailNotifications, budgetAlerts, aiInsights } = body;

    // Validate currency
    if (currency && !["INR", "USD", "EUR", "GBP"].includes(currency)) {
      return NextResponse.json(
        { error: "Invalid currency" },
        { status: 400 }
      );
    }

    // Validate booleans
    const validateBool = (val: unknown) => typeof val === "boolean";
    if (darkMode !== undefined && !validateBool(darkMode)) {
      return NextResponse.json(
        { error: "darkMode must be a boolean" },
        { status: 400 }
      );
    }
    if (emailNotifications !== undefined && !validateBool(emailNotifications)) {
      return NextResponse.json(
        { error: "emailNotifications must be a boolean" },
        { status: 400 }
      );
    }
    if (budgetAlerts !== undefined && !validateBool(budgetAlerts)) {
      return NextResponse.json(
        { error: "budgetAlerts must be a boolean" },
        { status: 400 }
      );
    }
    if (aiInsights !== undefined && !validateBool(aiInsights)) {
      return NextResponse.json(
        { error: "aiInsights must be a boolean" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const updateData: Partial<ISettings> = {};
    if (currency) updateData.currency = currency as Currency;
    if (darkMode !== undefined) updateData.darkMode = darkMode;
    if (emailNotifications !== undefined) updateData.emailNotifications = emailNotifications;
    if (budgetAlerts !== undefined) updateData.budgetAlerts = budgetAlerts;
    if (aiInsights !== undefined) updateData.aiInsights = aiInsights;

    const settings = await Settings.findOneAndUpdate(
      { userId: session.user.id },
      updateData,
      { new: true, upsert: true }
    );

    return NextResponse.json(
      {
        message: "Settings updated successfully",
        currency: settings.currency,
        darkMode: settings.darkMode,
        emailNotifications: settings.emailNotifications,
        budgetAlerts: settings.budgetAlerts,
        aiInsights: settings.aiInsights,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
