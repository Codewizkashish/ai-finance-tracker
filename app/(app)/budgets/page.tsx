"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSettings } from "@/lib/settings-context";
import { formatCurrency } from "@/lib/currency";

import {
  PiggyBank,
  Wallet,
  TrendingUp,
} from "lucide-react";

import type { BudgetStatus } from "@/types/expense";

import { CATEGORIES } from "@/lib/finance";

const defaultBudgetCategories = CATEGORIES.filter(
  (category) => category !== "Other"
);

function budgetBadgeClass(status: BudgetStatus["status"]) {
  if (status === "exceeded") {
    return "rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-800 dark:bg-[rgba(239,68,68,0.16)] dark:text-red-200";
  }

  if (status === "watch") {
    return "rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900 dark:bg-[rgba(245,158,11,0.16)] dark:text-amber-200";
  }

  return "rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-900 dark:bg-[rgba(20,184,166,0.16)] dark:text-teal-100";
}

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="text-xs md:text-sm font-medium text-stone-700 dark:text-[#B6BDC9]">
      {label}

      <div className="mt-2">{children}</div>
    </label>
  );
}

function Panel({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className="rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-6 md:p-8 shadow-sm dark:hover:bg-[#212938]">
      <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
        {title}
      </h2>

      <div className="mt-5 md:mt-6">{children}</div>
    </section>
  );
}

export default function BudgetsPage() {
  const { settings } = useSettings();
  const [budgets, setBudgets] = useState<BudgetStatus[]>([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [status, setStatus] = useState("");

  const [categories, setCategories] = useState<string[]>(
    defaultBudgetCategories
  );

  const [selectedCategory, setSelectedCategory] = useState(
    defaultBudgetCategories[0] ?? ""
  );

  const [customCategory, setCustomCategory] = useState("");

  const [budgetForm, setBudgetForm] = useState({
    limit: "",
  });

  const totalBudget = budgets.reduce(
    (sum, budget) => sum + budget.limit,
    0
  );

  const totalSpent = budgets.reduce(
    (sum, budget) => sum + budget.spent,
    0
  );

  const remaining = totalBudget - totalSpent;

  async function loadBudgets() {
    try {
      setLoading(true);

      const response = await fetch("/api/budget");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load budgets.");
      }

      setBudgets(data.status ?? []);
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to load budgets."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load categories.");
      }

      const nextCategories = data.categories?.length
        ? data.categories
        : defaultBudgetCategories;

      setCategories(nextCategories);
      setSelectedCategory((current) => current || nextCategories[0] || "");
    } catch {
      setCategories(defaultBudgetCategories);
      setSelectedCategory((current) => current || defaultBudgetCategories[0] || "");
    }
  }

  useEffect(() => {
    loadBudgets();
    loadCategories();
  }, []);

  async function saveBudget(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);

    setStatus("");

    try {
      let category = customCategory.trim() || selectedCategory;
      if (!category) {
        throw new Error("Choose or add a budget category.");
      }

      if (customCategory.trim()) {
        const categoryResponse = await fetch("/api/categories", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: customCategory.trim() }),
        });

        const categoryData = await categoryResponse.json();

        if (!categoryResponse.ok) {
          throw new Error(categoryData.error || "Unable to save category.");
        }

        category = categoryData.category || category;

        if (categoryData.categories?.length) {
          setCategories(categoryData.categories);
        }
      }

      const response = await fetch("/api/budget", {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          category,
          limit: Number(budgetForm.limit),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save budget."
        );
      }

      setBudgetForm({
        limit: "",
      });
      setCustomCategory("");
      setSelectedCategory(category);

      await loadBudgets();
      await loadCategories();

      setStatus("Budget saved successfully.");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to save budget."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 max-[479px]:space-y-4 md:space-y-8">
      {/* Heading */}
      <div>
        <h1 className="text-2xl max-[479px]:text-xl md:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Budgets
        </h1>

        <p className="mt-1 md:mt-2 text-sm max-[479px]:text-xs md:text-base lg:text-lg text-stone-600 dark:text-[#B6BDC9]">
          Set monthly category limits and track spending health.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-3 max-[539px]:grid-cols-1 min-[540px]:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {/* Total Budget */}
        <div className="rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-5 max-[479px]:p-4 shadow-sm dark:hover:bg-[#212938]">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs md:text-sm font-medium text-stone-500 dark:text-[#8B95A7]">
                Total Budget
              </p>

              <h2 className="mt-2 md:mt-3 text-xl md:text-2xl lg:text-3xl font-bold text-stone-900 dark:text-[#F3F4F6] truncate">
                {formatCurrency(totalBudget, settings?.currency as any)}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 dark:bg-teal-950 shrink-0">
              <PiggyBank className="h-6 w-6 text-teal-700 dark:text-teal-400" />
            </div>
          </div>
        </div>

        {/* Total Spent */}
        <div className="rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-5 max-[479px]:p-4 shadow-sm dark:hover:bg-[#212938]">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs md:text-sm font-medium text-stone-500 dark:text-[#8B95A7]">
                Total Spent
              </p>

              <h2 className="mt-2 md:mt-3 text-xl md:text-2xl lg:text-3xl font-bold text-stone-900 dark:text-[#F3F4F6] truncate">
                {formatCurrency(totalSpent, settings?.currency as any)}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 dark:bg-orange-950 shrink-0">
              <Wallet className="h-6 w-6 text-orange-700 dark:text-orange-400" />
            </div>
          </div>
        </div>

        {/* Remaining */}
        <div className="rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-5 max-[479px]:p-4 shadow-sm sm:col-span-2 lg:col-span-1 dark:hover:bg-[#212938]">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs md:text-sm font-medium text-stone-500 dark:text-[#8B95A7]">
                Remaining
              </p>

              <h2 className="mt-2 md:mt-3 text-xl md:text-2xl lg:text-3xl font-bold text-stone-900 dark:text-[#F3F4F6] truncate">
                {formatCurrency(remaining, settings?.currency as any)}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950 shrink-0">
              <TrendingUp className="h-6 w-6 text-blue-700 dark:text-blue-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <section className="grid gap-5 max-[479px]:gap-4 md:gap-8 grid-cols-1 lg:grid-cols-[1fr_2fr]">
        {/* Left Form */}
        <form
          onSubmit={saveBudget}
          className="rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-5 max-[479px]:p-4 md:p-8 shadow-sm h-fit"
        >
          <div>
            <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
              Create Budget
            </h2>

            <p className="mt-1 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
              Define category spending limits.
            </p>
          </div>

            <div className="mt-6 md:mt-8 space-y-4 max-[479px]:space-y-3">
            {/* Category */}
            <Field label="Category">
              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="
                  w-full rounded-xl border border-stone-300 dark:border-[#374151]
                  bg-white dark:bg-[#111827] px-4 py-3 text-sm text-stone-900 dark:text-[#F3F4F6] outline-none
                  transition-colors duration-300 focus:border-teal-600 dark:focus:border-teal-500 dark:focus:ring-2 dark:focus:ring-teal-500/20
                "
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>

            {/* Custom Category */}
            <Field label="Or add custom category">
              <input
                maxLength={60}
                type="text"
                value={customCategory}
                onChange={(event) => setCustomCategory(event.target.value)}
                className="
                  w-full rounded-xl border border-stone-300 dark:border-[#374151]
                  bg-white dark:bg-[#111827] px-4 py-3 text-sm text-stone-900 dark:text-[#F3F4F6] outline-none
                  transition-colors duration-300 focus:border-teal-600 dark:focus:border-teal-500 dark:focus:ring-2 dark:focus:ring-teal-500/20
                "
                placeholder="Gym, Rent, Crypto..."
              />
            </Field>

            {/* Limit */}
            <Field label="Monthly Limit">
              <input
                required
                min="0"
                step="0.01"
                type="number"
                value={budgetForm.limit}
                onChange={(event) =>
                  setBudgetForm({
                    ...budgetForm,
                    limit: event.target.value,
                  })
                }
                className="
                  w-full rounded-xl border border-stone-300 dark:border-[#374151]
                  bg-white dark:bg-[#111827] px-4 py-3 text-sm text-stone-900 dark:text-[#F3F4F6] outline-none
                  transition-colors duration-300 focus:border-teal-600 dark:focus:border-teal-500 dark:focus:ring-2 dark:focus:ring-teal-500/20
                "
                placeholder="6000"
              />
            </Field>

            {/* Button */}
            <button
              type="submit"
              disabled={saving}
              className="
                w-full rounded-xl
                bg-teal-700 dark:bg-[#14B8A6] px-4 py-3
                text-sm font-semibold text-white
                transition-colors duration-300 hover:bg-teal-800 dark:hover:bg-[#0D9488]
                disabled:bg-stone-400 disabled:cursor-not-allowed
              "
            >
              {saving
                ? "Saving..."
                : "Save Budget"}
            </button>

            {/* Status */}
            {status ? (
              <div className="rounded-xl bg-stone-100 dark:bg-[#151922] px-4 py-3 text-xs md:text-sm text-stone-700 dark:text-[#B6BDC9]">
                {status}
              </div>
            ) : null}
          </div>
        </form>

        {/* Right Budget Cards */}
        <Panel title="Budget Health">
          {loading ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Loading budgets...
            </p>
          ) : budgets.length ? (
            <div className="grid gap-4 md:gap-5 grid-cols-1 min-[540px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {budgets.map((budget) => (
                <div
                  key={budget.category}
                  className="
                    rounded-2xl border border-stone-200 dark:border-[#2B3548]
                    bg-white dark:bg-[#151922] p-5 transition-colors duration-300 hover:border-stone-300 dark:hover:border-[#374151] dark:hover:bg-[#212938]
                  "
                >
                  {/* Top */}
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-base md:text-lg font-semibold text-stone-900 dark:text-[#F3F4F6] truncate">
                      {budget.category}
                    </p>

                    <span
                      className={`${budgetBadgeClass(
                        budget.status
                      )} shrink-0`}
                    >
                      {budget.status}
                    </span>
                  </div>

                  {/* Amount */}
                  <p className="mt-3 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                    {formatCurrency(
                      budget.spent,
                      settings?.currency as any
                    )}{" "}
                    of{" "}
                    {formatCurrency(
                      budget.limit,
                      settings?.currency as any
                    )}
                  </p>

                  {/* Progress */}
                  <div className="mt-4 h-2 md:h-3 overflow-hidden rounded-full bg-stone-200 dark:bg-[#2B3548]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        budget.status ===
                        "exceeded"
                          ? "bg-red-600 dark:bg-[#EF4444]"
                          : budget.status ===
                            "watch"
                          ? "bg-amber-500 dark:bg-[#F59E0B]"
                          : "bg-teal-700 dark:bg-[#14B8A6]"
                      }`}
                      style={{
                        width: `${Math.min(
                          budget.percentUsed,
                          100
                        )}%`,
                      }}
                    />
                  </div>

                  {/* Bottom */}
                  <div className="mt-3 flex items-center justify-between text-xs md:text-sm">
                    <span className="text-stone-500 dark:text-[#8B95A7]">
                      Usage
                    </span>

                    <span className="font-semibold text-stone-700 dark:text-[#B6BDC9]">
                      {budget.percentUsed}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-stone-300 dark:border-[#374151] bg-stone-50 dark:bg-[#151922] p-8 md:p-10 text-center">
              <p className="text-sm text-stone-500 dark:text-[#8B95A7]">
                No budgets saved yet.
              </p>
            </div>
          )}
        </Panel>
      </section>
    </div>
  );
}
