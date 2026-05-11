"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";

import type {
  Category,
  ExpenseDTO,
  ExpenseSummary,
  ExpensesResponse,
  MonthlyTrendPoint,
  RecurringExpense,
  BudgetDTO,
} from "@/types/expense";

import { CATEGORIES } from "@/lib/finance";
import { formatCurrency } from "@/lib/currency";
import { useSettings } from "@/lib/settings-context";
import { useBudgetAlerts } from "@/hooks/use-budget-alerts";

const emptySummary: ExpenseSummary = {
  total: 0,
  average: 0,
  count: 0,
  byCategory: {
    Food: 0,
    Travel: 0,
    Shopping: 0,
    Bills: 0,
    Health: 0,
    Education: 0,
    Entertainment: 0,
    Other: 0,
  },
  topCategory: "Other",
  monthTotal: 0,
  lastMonthTotal: 0,
  monthChangePercent: 0,
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/sign-in");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-stone-600 dark:text-[#B6BDC9]">Loading dashboard...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <DashboardContent
      userName={session.user?.name || session.user?.email || "User"}
    />
  );
}

function DashboardContent({
  userName,
}: {
  userName: string;
}) {
  const { settings } = useSettings();
  const [expenses, setExpenses] = useState<ExpenseDTO[]>([]);
  const [budgets, setBudgets] = useState<BudgetDTO[]>([]);
  const [summary, setSummary] =
    useState<ExpenseSummary>(emptySummary);

  const [monthlyTrend, setMonthlyTrend] = useState<
    MonthlyTrendPoint[]
  >([]);

  const [recurring, setRecurring] = useState<
    RecurringExpense[]
  >([]);

  const [insights, setInsights] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);

  const budgetAlerts = useBudgetAlerts(budgets, expenses, settings?.budgetAlerts ?? true);

  async function loadData() {
    try {
      const response = await fetch("/api/expense");

      const data =
        (await response.json()) as ExpensesResponse;

      setExpenses(data.expenses);
      setSummary(data.summary);
      setMonthlyTrend(data.monthlyTrend);
      setRecurring(data.recurring);

      setLoading(false);

      // Load AI insights if enabled
      if (settings?.aiInsights) {
        loadInsights();
      }
    } catch {
      setLoading(false);
    }
  }

  async function loadBudgets() {
    try {
      const response = await fetch("/api/budget");
      if (response.ok) {
        const data = await response.json();
        setBudgets(data.budgets || []);
      }
    } catch {
      // Silent fail
    }
  }

  async function loadInsights() {
    try {
      const response = await fetch("/api/insight");

      const data = await response.json();

      setInsights(data.insights || []);
    } catch {
      setInsights([
        "AI insights are temporarily unavailable.",
      ]);
    }
  }

  useEffect(() => {
    loadData();
    loadBudgets();
  }, []);

  // Reload insights when aiInsights setting changes
  useEffect(() => {
    if (settings?.aiInsights && expenses.length > 0) {
      loadInsights();
    } else {
      setInsights([]);
    }
  }, [settings?.aiInsights]);

  const categoryEntries = useMemo(() => {
    return CATEGORIES.map((item) => ({
      category: item,
      amount: summary.byCategory[item],
      percent: summary.total
        ? Math.round(
            (summary.byCategory[item] / summary.total) * 100
          )
        : 0,
    })).filter((item) => item.amount > 0);
  }, [summary]);

  return (
    <div className="space-y-5 max-[479px]:space-y-4 md:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl max-[479px]:text-xl md:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Welcome back, {userName}
        </h1>

        <p className="mt-1 md:mt-2 text-sm max-[479px]:text-xs md:text-base lg:text-lg text-stone-600 dark:text-[#B6BDC9]">
          Track your expenses, monitor budgets, and view AI-powered insights.
        </p>
      </div>

      {/* Budget Alerts */}
      {budgetAlerts.some((a) => a.status !== "ok") && (
        <div className="space-y-3">
          {budgetAlerts
            .filter((a) => a.status !== "ok")
            .map((alert) => (
              <div
                key={alert.category}
                className={`rounded-2xl p-4 flex items-start gap-3 ${
                  alert.status === "exceeded"
                    ? "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300"
                    : alert.status === "alert"
                    ? "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                    : "bg-yellow-50 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300"
                }`}
              >
                <AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm md:text-base">
                    {alert.status === "exceeded"
                      ? `${alert.category} budget exceeded`
                      : `${alert.category} budget at ${alert.percentage}%`}
                  </p>
                  <p className="text-xs md:text-sm mt-1">
                    {formatCurrency(alert.spent, settings?.currency)} of {formatCurrency(alert.limit, settings?.currency)} spent
                  </p>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-3 max-[539px]:grid-cols-1 min-[540px]:grid-cols-2 md:gap-6 lg:grid-cols-4">
        <Metric
          label="Total Tracked"
          value={formatCurrency(summary.total, settings?.currency)}
          tone="teal"
        />

        <Metric
          label="This Month"
          value={formatCurrency(summary.monthTotal, settings?.currency)}
          tone="amber"
        />

        <Metric
          label="Transactions"
          value={String(summary.count)}
          tone="rose"
        />

        <Metric
          label="Average Spend"
          value={formatCurrency(summary.average, settings?.currency)}
          tone="indigo"
        />
      </div>

      {/* Overview */}
      <Overview
        categoryEntries={categoryEntries}
        insights={insights}
        loading={loading}
        monthlyTrend={monthlyTrend}
        recurring={recurring}
        summary={summary}
        currency={settings?.currency}
        showInsights={settings?.aiInsights ?? true}
      />
    </div>
  );
}

function Overview({
  categoryEntries,
  insights,
  loading,
  monthlyTrend,
  recurring,
  summary,
  currency,
  showInsights,
}: {
  categoryEntries: Array<{
    category: Category;
    amount: number;
    percent: number;
  }>;
  insights: string[];
  loading: boolean;
  monthlyTrend: MonthlyTrendPoint[];
  recurring: RecurringExpense[];
  summary: ExpenseSummary;
  currency?: string;
  showInsights?: boolean;
}) {
  return (
    <section className="grid gap-5 max-[479px]:gap-4 md:gap-8 grid-cols-1 lg:grid-cols-[0.8fr_1.2fr]">
      {/* Left */}
      <div className="space-y-6">
        {showInsights && (
          <Panel title="AI Insights">
            <div className="space-y-3">
              {insights.length > 0 ? (
                insights.map((insight) => (
                  <p
                    key={insight}
                    className="rounded-xl border border-teal-100 dark:border-teal-500/30 bg-teal-50 dark:bg-[rgba(20,184,166,0.12)] px-4 py-3 text-sm text-teal-950 dark:text-[#D5FFFA]"
                  >
                    {insight}
                  </p>
                ))
              ) : (
                <p className="text-sm text-stone-500 dark:text-[#8B95A7]">
                  Add expenses to see AI insights.
                </p>
              )}
            </div>
          </Panel>
        )}

        <Panel title="Category Split">
          <div className="space-y-4">
            {categoryEntries.map((item) => (
              <div key={item.category}>
                <div className="flex items-center justify-between text-xs md:text-sm">
                  <span className="font-medium text-stone-900 dark:text-[#F3F4F6]">
                    {item.category}
                  </span>
                  <span className="text-stone-500 dark:text-[#8B95A7]">
                    {formatCurrency(item.amount, currency as any)}
                  </span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-stone-200 dark:bg-[#2B3548]">
                  <div
                    className="h-2 rounded-full bg-teal-700 dark:bg-[#14B8A6]"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Right */}
      <div className="space-y-6">
        <Panel title="6-Month Spending Trend">
          {loading ? (
            <p className="text-sm text-stone-500 dark:text-[#8B95A7]">Loading trend...</p>
          ) : (
            <div className="grid h-44 max-[479px]:h-40 md:h-64 grid-cols-6 items-end gap-1 sm:gap-2 md:gap-3">
              {monthlyTrend.map((point) => {
                const max = Math.max(...monthlyTrend.map((item) => item.total), 1);
                const height = Math.max(8, Math.round((point.total / max) * 180));

                return (
                  <div key={point.month} className="flex min-w-0 flex-col items-center gap-1 sm:gap-2">
                    <div className="flex h-36 max-[479px]:h-32 md:h-52 w-full items-end rounded-md bg-stone-200 dark:bg-[#2B3548]">
                      <div
                        className="w-full rounded-md bg-teal-700 dark:bg-[#14B8A6]"
                        style={{ height }}
                      />
                    </div>
                    <span className="text-xs font-medium text-stone-500 dark:text-[#B6BDC9] whitespace-nowrap">
                      {point.month.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        <div className="grid gap-4 max-[479px]:gap-3 grid-cols-1 min-[540px]:grid-cols-2">
          <Panel title="Recurring Payments">
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {recurring.length ? (
                recurring.map((item) => (
                  <div
                    key={`${item.merchant}-${item.category}`}
                    className="rounded-xl border border-stone-200 dark:border-[#2B3548] p-4 bg-stone-50 dark:bg-[#151922]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-stone-900 dark:text-[#F3F4F6] text-sm md:text-base truncate">
                        {item.merchant}
                      </p>
                      <span className="rounded-full bg-amber-100 dark:bg-[rgba(245,158,11,0.16)] px-2 py-1 text-xs font-semibold text-amber-900 dark:text-amber-200 shrink-0">
                        {item.count}x
                      </span>
                    </div>
                    <p className="mt-1 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                      {item.category} avg {formatCurrency(item.averageAmount, currency as any)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-stone-500 dark:text-[#8B95A7]">
                  No recurring payments detected yet.
                </p>
              )}
            </div>
          </Panel>

          <Panel title="Monthly Movement">
            <p className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-[#F3F4F6]">
              {summary.monthChangePercent}%
            </p>
            <p className="mt-3 text-xs md:text-sm leading-6 text-stone-500 dark:text-[#8B95A7]">
              Current month {formatCurrency(summary.monthTotal, currency as any)} vs last month {formatCurrency(summary.lastMonthTotal, currency as any)}.
            </p>
          </Panel>
        </div>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "teal" | "amber" | "rose" | "indigo";
}) {
  const toneClass = {
    teal: "border-teal-200 dark:border-teal-500/30 bg-teal-50 dark:bg-[rgba(20,184,166,0.12)] text-teal-950 dark:text-teal-100",
    amber: "border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-[rgba(245,158,11,0.12)] text-amber-950 dark:text-amber-100",
    rose: "border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-[rgba(239,68,68,0.12)] text-rose-950 dark:text-rose-100",
    indigo:
      "border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-[rgba(99,102,241,0.12)] text-indigo-950 dark:text-indigo-100",
  }[tone];

  return (
    <div
      className={`rounded-2xl border p-4 md:p-5 ${toneClass}`}
    >
      <p className="text-xs md:text-sm font-medium opacity-75">
        {label}
      </p>

      <p className="mt-2 md:mt-3 text-2xl md:text-3xl font-bold truncate">
        {value}
      </p>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-5 md:p-6 shadow-sm dark:hover:bg-[#212938]">
      <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
        {title}
      </h2>

      <div className="mt-4 md:mt-5">{children}</div>
    </section>
  );
}