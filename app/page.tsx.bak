"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import type {
  BudgetStatus,
  Category,
  ExpenseDTO,
  ExpenseSummary,
  ExpensesResponse,
  MonthlyTrendPoint,
  RecurringExpense,
} from "@/types/expense";
import { CATEGORIES, formatCurrency, summarizeExpenses } from "@/lib/finance";

type View = "overview" | "transactions" | "budgets" | "import";

const budgetCategories = CATEGORIES.filter((category) => category !== "Other");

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

const demoExpenses: ExpenseDTO[] = [
  {
    _id: "demo-1",
    amount: 1250,
    description: "Dinner with friends",
    merchant: "Social Cafe",
    note: "Weekend",
    category: "Food",
    spentAt: new Date().toISOString(),
  },
  {
    _id: "demo-2",
    amount: 2200,
    description: "Monthly internet bill",
    merchant: "Airtel",
    note: "",
    category: "Bills",
    spentAt: new Date().toISOString(),
  },
  {
    _id: "demo-3",
    amount: 740,
    description: "Cab to office",
    merchant: "Uber",
    note: "",
    category: "Travel",
    spentAt: new Date().toISOString(),
  },
  {
    _id: "demo-4",
    amount: 399,
    description: "Music subscription",
    merchant: "Spotify",
    note: "Recurring",
    category: "Entertainment",
    spentAt: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(),
  },
  {
    _id: "demo-5",
    amount: 399,
    description: "Music subscription",
    merchant: "Spotify",
    note: "Recurring",
    category: "Entertainment",
    spentAt: new Date().toISOString(),
  },
];

export default function Home() {
  const [expenses, setExpenses] = useState<ExpenseDTO[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary>(emptySummary);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrendPoint[]>([]);
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [budgets, setBudgets] = useState<BudgetStatus[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [view, setView] = useState<View>("overview");
  const [category, setCategory] = useState<Category | "All">("All");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [form, setForm] = useState({
    amount: "",
    description: "",
    merchant: "",
    spentAt: new Date().toISOString().slice(0, 10),
    note: "",
  });
  const [budgetForm, setBudgetForm] = useState({
    category: "Food" as Category,
    limit: "",
  });
  const [csvPreview, setCsvPreview] = useState<Array<Record<string, string>>>([]);

  async function loadData() {
    setLoading(true);
    setStatus("");

    try {
      const [expenseRes, budgetRes] = await Promise.all([
        fetch("/api/expense"),
        fetch("/api/budget"),
      ]);

      const expenseData = (await expenseRes.json()) as ExpensesResponse & { error?: string };
      const budgetData = (await budgetRes.json()) as { status?: BudgetStatus[]; error?: string };

      if (!expenseRes.ok) throw new Error(expenseData.error || "Unable to load expenses.");
      if (!budgetRes.ok) throw new Error(budgetData.error || "Unable to load budgets.");

      setDemoMode(false);
      setExpenses(expenseData.expenses);
      setSummary(expenseData.summary);
      setMonthlyTrend(expenseData.monthlyTrend);
      setRecurring(expenseData.recurring);
      setBudgets(budgetData.status ?? []);
      setInsights(["Generating AI insights in the background..."]);
      setLoading(false);
      loadInsights();
    } catch (error) {
      const demoSummary = summarizeExpenses(demoExpenses);
      setDemoMode(true);
      setExpenses(demoExpenses);
      setSummary(demoSummary);
      setMonthlyTrend(buildClientTrend(demoExpenses));
      setRecurring([
        {
          merchant: "Spotify",
          category: "Entertainment",
          count: 2,
          averageAmount: 399,
          lastSeen: new Date().toISOString(),
        },
      ]);
      setBudgets([
        buildDemoBudget("Food", 6000, demoSummary.byCategory.Food),
        buildDemoBudget("Bills", 8000, demoSummary.byCategory.Bills),
        buildDemoBudget("Travel", 4000, demoSummary.byCategory.Travel),
      ]);
      setInsights([
        "Demo mode is active because the database is not reachable from this machine.",
        "Food and Bills currently dominate tracked spending; set monthly limits for both.",
        "Spotify appears as recurring spend, which is useful for subscription cleanup.",
      ]);
      setStatus(error instanceof Error ? `${error.message} Showing demo data.` : "Showing demo data.");
    } finally {
      setLoading(false);
    }
  }

  async function loadInsights() {
    try {
      const insightRes = await fetch("/api/insight");
      const insightData = (await insightRes.json()) as { insights?: string[]; error?: string };
      if (!insightRes.ok) throw new Error(insightData.error || "Unable to load insights.");
      setInsights(insightData.insights ?? []);
    } catch {
      setInsights(["AI insights are temporarily unavailable; dashboard analytics are still live."]);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const visibleExpenses = useMemo(() => {
    const term = search.trim().toLowerCase();
    return expenses.filter((expense) => {
      const matchesCategory = category === "All" || expense.category === category;
      const matchesSearch =
        !term ||
        expense.description.toLowerCase().includes(term) ||
        expense.merchant.toLowerCase().includes(term) ||
        expense.note.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [category, expenses, search]);

  const categoryEntries = useMemo(() => {
    return CATEGORIES.map((item) => ({
      category: item,
      amount: summary.byCategory[item],
      percent: summary.total ? Math.round((summary.byCategory[item] / summary.total) * 100) : 0,
    })).filter((item) => item.amount > 0);
  }, [summary]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demoMode) {
      setStatus("Connect MongoDB Atlas to save live expenses. Demo mode is read-only.");
      return;
    }

    setSaving(true);
    setStatus("");

    try {
      const response = await fetch("/api/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
          spentAt: form.spentAt,
        }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Unable to add expense.");

      setForm({
        amount: "",
        description: "",
        merchant: "",
        spentAt: new Date().toISOString().slice(0, 10),
        note: "",
      });
      await loadData();
      setStatus(`Added as ${data.expense.category}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to add expense.");
    } finally {
      setSaving(false);
    }
  }

  async function saveBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demoMode) {
      setStatus("Connect MongoDB Atlas to persist budgets. Demo mode is read-only.");
      return;
    }

    setSaving(true);
    setStatus("");

    try {
      const response = await fetch("/api/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: budgetForm.category, limit: Number(budgetForm.limit) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save budget.");
      setBudgetForm({ category: "Food", limit: "" });
      await loadData();
      setStatus("Budget saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save budget.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteExpense(id: string) {
    if (demoMode) {
      setStatus("Connect MongoDB Atlas to delete live expenses. Demo mode is read-only.");
      return;
    }

    setStatus("");

    try {
      const response = await fetch(`/api/expense?id=${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete expense.");
      await loadData();
      setStatus("Expense deleted.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to delete expense.");
    }
  }

  async function importCsv() {
    if (demoMode) {
      setStatus("Connect MongoDB Atlas to import CSV data. Demo mode is read-only.");
      return;
    }

    if (!csvPreview.length) {
      setStatus("Choose a CSV file first.");
      return;
    }

    setSaving(true);
    setStatus("");

    try {
      const response = await fetch("/api/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expenses: csvPreview.map((row) => ({
            amount: Number(row.amount),
            description: row.description,
            merchant: row.merchant ?? "",
            note: row.note ?? "",
            spentAt: row.spentAt || row.date || new Date().toISOString(),
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to import CSV.");
      setCsvPreview([]);
      await loadData();
      setStatus(`Imported ${data.imported} expenses.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to import CSV.");
    } finally {
      setSaving(false);
    }
  }

  function handleCsvFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      setCsvPreview(parseCsv(text).slice(0, 100));
    };
    reader.readAsText(file);
  }

  function exportCsv() {
    const rows = [
      ["amount", "description", "merchant", "category", "spentAt", "note"],
      ...visibleExpenses.map((expense) => [
        String(expense.amount),
        expense.description,
        expense.merchant,
        expense.category,
        expense.spentAt.slice(0, 10),
        expense.note,
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expenses.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-[#f6f2e8] text-stone-950">
      <section className="border-b border-stone-200 bg-[#fbfaf6]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">AI Finance Tracker</p>
                {demoMode ? (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                    Demo data
                  </span>
                ) : null}
              </div>
              <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight text-stone-950 md:text-6xl">
                Personal finance dashboard with AI categorization and budget intelligence.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">
                Track expenses, classify transactions with Gemini, import CSV statements, monitor category budgets, and
                identify recurring payments from one production-shaped interface.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <Metric label="Total tracked" value={formatCurrency(summary.total)} tone="teal" />
              <Metric label="This month" value={formatCurrency(summary.monthTotal)} tone="amber" />
              <Metric label="Transactions" value={String(summary.count)} tone="rose" />
              <Metric label="Avg spend" value={formatCurrency(summary.average)} tone="indigo" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Add Expense</h2>
                <p className="mt-1 text-sm text-stone-500">Gemini classifies the category; fallback logic keeps it usable.</p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-stone-400"
              >
                {saving ? "Saving" : "Add"}
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Amount">
                <input
                  required
                  min="1"
                  step="0.01"
                  type="number"
                  value={form.amount}
                  onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
                  className="input"
                  placeholder="1250"
                />
              </Field>

              <Field label="Date">
                <input
                  required
                  type="date"
                  value={form.spentAt}
                  onChange={(event) => setForm((current) => ({ ...current, spentAt: event.target.value }))}
                  className="input"
                />
              </Field>

              <Field label="Description" wide>
                <input
                  required
                  maxLength={140}
                  value={form.description}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  className="input"
                  placeholder="Dinner with friends"
                />
              </Field>

              <Field label="Merchant">
                <input
                  maxLength={80}
                  value={form.merchant}
                  onChange={(event) => setForm((current) => ({ ...current, merchant: event.target.value }))}
                  className="input"
                  placeholder="Cafe, store, app"
                />
              </Field>

              <Field label="Note">
                <input
                  maxLength={240}
                  value={form.note}
                  onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
                  className="input"
                  placeholder="Optional"
                />
              </Field>
            </div>

            {status ? <p className="mt-4 rounded-md bg-stone-100 px-3 py-2 text-sm text-stone-700">{status}</p> : null}
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-5 lg:px-8">
        <div className="flex gap-2 overflow-x-auto border-b border-stone-200 pb-3">
          {(["overview", "transactions", "budgets", "import"] as View[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setView(item)}
              className={`rounded-md px-4 py-2 text-sm font-semibold capitalize transition ${
                view === item ? "bg-stone-950 text-white" : "bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {view === "overview" ? (
        <Overview
          categoryEntries={categoryEntries}
          insights={insights}
          loading={loading}
          monthlyTrend={monthlyTrend}
          recurring={recurring}
          summary={summary}
        />
      ) : null}

      {view === "transactions" ? (
        <Transactions
          category={category}
          expenses={visibleExpenses}
          loading={loading}
          search={search}
          setCategory={setCategory}
          setSearch={setSearch}
          deleteExpense={deleteExpense}
          exportCsv={exportCsv}
        />
      ) : null}

      {view === "budgets" ? (
        <Budgets
          budgets={budgets}
          budgetForm={budgetForm}
          saving={saving}
          setBudgetForm={setBudgetForm}
          saveBudget={saveBudget}
        />
      ) : null}

      {view === "import" ? (
        <ImportExport
          csvPreview={csvPreview}
          handleCsvFile={handleCsvFile}
          importCsv={importCsv}
          saving={saving}
          exportCsv={exportCsv}
        />
      ) : null}
    </main>
  );
}

function Overview({
  categoryEntries,
  insights,
  loading,
  monthlyTrend,
  recurring,
  summary,
}: {
  categoryEntries: Array<{ category: Category; amount: number; percent: number }>;
  insights: string[];
  loading: boolean;
  monthlyTrend: MonthlyTrendPoint[];
  recurring: RecurringExpense[];
  summary: ExpenseSummary;
}) {
  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-8 lg:grid-cols-[0.82fr_1.18fr] lg:px-8">
      <aside className="space-y-6">
        <Panel title="AI Insights">
          <div className="space-y-3">
            {(insights.length ? insights : ["Insights will appear after your expenses load."]).map((insight) => (
              <p key={insight} className="rounded-md border border-teal-100 bg-teal-50 px-3 py-3 text-sm leading-6 text-teal-950">
                {insight}
              </p>
            ))}
          </div>
        </Panel>

        <Panel title="Category Split">
          <div className="space-y-4">
            {categoryEntries.length ? (
              categoryEntries.map((item) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.category}</span>
                    <span className="text-stone-500">{formatCurrency(item.amount)}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-stone-100">
                    <div className="h-2 rounded-full bg-[#d95f3d]" style={{ width: `${item.percent}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-stone-500">No category data yet.</p>
            )}
          </div>
        </Panel>
      </aside>

      <div className="space-y-6">
        <Panel title="Six-Month Trend">
          {loading ? (
            <p className="text-sm text-stone-500">Loading trend...</p>
          ) : (
            <div className="flex h-64 items-end gap-3">
              {monthlyTrend.map((point) => {
                const max = Math.max(...monthlyTrend.map((item) => item.total), 1);
                const height = Math.max(8, Math.round((point.total / max) * 210));
                return (
                  <div key={point.month} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-52 w-full items-end rounded-md bg-stone-100">
                      <div className="w-full rounded-md bg-teal-700" style={{ height }} />
                    </div>
                    <span className="text-xs font-medium text-stone-500">{point.month.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        <div className="grid gap-6 md:grid-cols-2">
          <Panel title="Recurring Spend">
            <div className="space-y-3">
              {recurring.length ? (
                recurring.map((item) => (
                  <div key={`${item.merchant}-${item.category}`} className="rounded-md border border-stone-200 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{item.merchant}</p>
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
                        {item.count}x
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-stone-500">
                      {item.category} average {formatCurrency(item.averageAmount)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-stone-500">Recurring payments appear after repeated merchants are tracked.</p>
              )}
            </div>
          </Panel>

          <Panel title="Month Movement">
            <p className="text-4xl font-semibold">{summary.monthChangePercent}%</p>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Compared with last month. Current month spend is {formatCurrency(summary.monthTotal)} against{" "}
              {formatCurrency(summary.lastMonthTotal)} previously.
            </p>
          </Panel>
        </div>
      </div>
    </section>
  );
}

function Transactions({
  category,
  deleteExpense,
  expenses,
  exportCsv,
  loading,
  search,
  setCategory,
  setSearch,
}: {
  category: Category | "All";
  deleteExpense: (id: string) => void;
  expenses: ExpenseDTO[];
  exportCsv: () => void;
  loading: boolean;
  search: string;
  setCategory: (category: Category | "All") => void;
  setSearch: (search: string) => void;
}) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-8 lg:px-8">
      <div className="rounded-lg border border-stone-200 bg-white shadow-sm">
        <div className="grid gap-4 border-b border-stone-200 p-5 lg:grid-cols-[1fr_auto_auto] lg:items-center">
          <div>
            <h2 className="text-lg font-semibold">Transactions</h2>
            <p className="mt-1 text-sm text-stone-500">{expenses.length} visible transactions</p>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="input lg:w-64"
            placeholder="Search merchant, note, description"
          />
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as Category | "All")}
              className="input w-full sm:w-48"
            >
              <option value="All">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button type="button" onClick={exportCsv} className="rounded-md border border-stone-300 px-3 py-2 text-sm font-semibold">
              Export
            </button>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {loading ? (
            <p className="p-5 text-sm text-stone-500">Loading expenses...</p>
          ) : expenses.length ? (
            expenses.map((expense) => (
              <article key={expense._id} className="grid gap-3 p-5 md:grid-cols-[1fr_auto] md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-stone-950">{expense.description}</h3>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
                      {expense.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-500">
                    {expense.merchant || "No merchant"} - {new Date(expense.spentAt).toLocaleDateString("en-IN")}
                    {expense.note ? ` - ${expense.note}` : ""}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 md:justify-end">
                  <p className="text-lg font-semibold">{formatCurrency(expense.amount)}</p>
                  <button
                    type="button"
                    onClick={() => deleteExpense(expense._id)}
                    className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p className="p-5 text-sm text-stone-500">No expenses match this view.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function Budgets({
  budgets,
  budgetForm,
  saving,
  saveBudget,
  setBudgetForm,
}: {
  budgets: BudgetStatus[];
  budgetForm: { category: Category; limit: string };
  saving: boolean;
  saveBudget: (event: FormEvent<HTMLFormElement>) => void;
  setBudgetForm: (value: { category: Category; limit: string }) => void;
}) {
  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-8 lg:grid-cols-[0.72fr_1.28fr] lg:px-8">
      <form onSubmit={saveBudget} className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Monthly Budgets</h2>
        <p className="mt-1 text-sm text-stone-500">Set limits per category and compare against this month&apos;s spend.</p>
        <div className="mt-5 grid gap-4">
          <Field label="Category">
            <select
              value={budgetForm.category}
              onChange={(event) => setBudgetForm({ ...budgetForm, category: event.target.value as Category })}
              className="input"
            >
              {budgetCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Monthly limit">
            <input
              required
              min="0"
              step="0.01"
              type="number"
              value={budgetForm.limit}
              onChange={(event) => setBudgetForm({ ...budgetForm, limit: event.target.value })}
              className="input"
              placeholder="6000"
            />
          </Field>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:bg-stone-400"
          >
            {saving ? "Saving" : "Save budget"}
          </button>
        </div>
      </form>

      <Panel title="Budget Health">
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.length ? (
            budgets.map((budget) => (
              <div key={budget.category} className="rounded-md border border-stone-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{budget.category}</p>
                  <span className={budgetBadgeClass(budget.status)}>{budget.status}</span>
                </div>
                <p className="mt-2 text-sm text-stone-500">
                  {formatCurrency(budget.spent)} spent of {formatCurrency(budget.limit)}
                </p>
                <div className="mt-3 h-2 rounded-full bg-stone-100">
                  <div
                    className={`h-2 rounded-full ${budget.status === "exceeded" ? "bg-red-600" : "bg-teal-700"}`}
                    style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-medium text-stone-500">{budget.percentUsed}% used</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-stone-500">No budgets saved yet.</p>
          )}
        </div>
      </Panel>
    </section>
  );
}

function ImportExport({
  csvPreview,
  exportCsv,
  handleCsvFile,
  importCsv,
  saving,
}: {
  csvPreview: Array<Record<string, string>>;
  exportCsv: () => void;
  handleCsvFile: (event: ChangeEvent<HTMLInputElement>) => void;
  importCsv: () => void;
  saving: boolean;
}) {
  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-8 lg:grid-cols-[0.72fr_1.28fr] lg:px-8">
      <Panel title="CSV Workflow">
        <p className="text-sm leading-6 text-stone-500">
          Import bank-style data with columns: amount, description, merchant, spentAt, note. Export uses the same format.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} className="input" />
          <button
            type="button"
            onClick={importCsv}
            disabled={saving}
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:bg-stone-400"
          >
            {saving ? "Importing" : "Import CSV"}
          </button>
          <button type="button" onClick={exportCsv} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-semibold">
            Export current view
          </button>
        </div>
      </Panel>

      <Panel title="Import Preview">
        {csvPreview.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="text-stone-500">
                <tr>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Description</th>
                  <th className="pb-3">Merchant</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {csvPreview.slice(0, 8).map((row, index) => (
                  <tr key={`${row.description}-${index}`}>
                    <td className="py-3">{row.amount}</td>
                    <td className="py-3">{row.description}</td>
                    <td className="py-3">{row.merchant}</td>
                    <td className="py-3">{row.spentAt || row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-stone-500">Choose a CSV file to preview rows before import.</p>
        )}
      </Panel>
    </section>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone: "teal" | "amber" | "rose" | "indigo" }) {
  const toneClass = {
    teal: "border-teal-200 bg-teal-50 text-teal-950",
    amber: "border-amber-200 bg-amber-50 text-amber-950",
    rose: "border-rose-200 bg-rose-50 text-rose-950",
    indigo: "border-indigo-200 bg-indigo-50 text-indigo-950",
  }[tone];

  return (
    <div className={`rounded-lg border p-4 ${toneClass}`}>
      <p className="text-sm font-medium opacity-75">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Panel({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ children, label, wide }: { children: React.ReactNode; label: string; wide?: boolean }) {
  return (
    <label className={`text-sm font-medium text-stone-700 ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function budgetBadgeClass(status: BudgetStatus["status"]) {
  if (status === "exceeded") return "rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-800";
  if (status === "watch") return "rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900";
  return "rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-900";
}

function buildDemoBudget(category: Category, limit: number, spent: number): BudgetStatus {
  const percentUsed = limit ? Math.round((spent / limit) * 100) : 0;
  return {
    category,
    limit,
    period: "monthly",
    spent,
    remaining: Math.max(limit - spent, 0),
    percentUsed,
    status: percentUsed >= 100 ? "exceeded" : percentUsed >= 80 ? "watch" : "healthy",
  };
}

function buildClientTrend(expenses: ExpenseDTO[]): MonthlyTrendPoint[] {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const month = date.toISOString().slice(0, 7);
    const total = expenses
      .filter((expense) => expense.spentAt.slice(0, 7) === month)
      .reduce((sum, expense) => sum + expense.amount, 0);
    return { month, total };
  });
}

function parseCsv(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    return headers.reduce(
      (row, header, index) => {
        row[header] = values[index] ?? "";
        return row;
      },
      {} as Record<string, string>,
    );
  });
}

function splitCsvLine(line: string) {
  const values: string[] = [];
  let current = "";
  let quoted = false;

  for (const char of line) {
    if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

function escapeCsv(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
