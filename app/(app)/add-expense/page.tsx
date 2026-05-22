"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/finance";

const defaultExpenseCategories = CATEGORIES.filter((category) => category !== "Other");

export default function AddExpensePage() {
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<string[]>(defaultExpenseCategories);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");

  const [form, setForm] = useState({
    amount: "",
    description: "",
    merchant: "",
    spentAt: new Date().toISOString().slice(0, 10),
    note: "",
  });

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories");
        const data = await response.json();

        setCategories(data.categories?.length ? data.categories : defaultExpenseCategories);
      } catch {
        setCategories(defaultExpenseCategories);
      }
    }

    loadCategories();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setStatus("");

    try {
      let category = customCategory.trim() || selectedCategory;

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

      const response = await fetch("/api/expense", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
          ...(category ? { category } : {}),
          spentAt: form.spentAt,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add expense.");
      }

      setForm({
        amount: "",
        description: "",
        merchant: "",
        spentAt: new Date().toISOString().slice(0, 10),
        note: "",
      });
      setCustomCategory("");

      setStatus(`Expense added as ${data.expense.category}.`);
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to add expense."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-[479px]:space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-4xl max-[479px]:text-2xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Add Expense
        </h1>

        <p className="mt-2 text-lg max-[479px]:text-sm text-stone-600 dark:text-[#B6BDC9]">
          Track your expenses with AI-powered categorization.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-stone-200 bg-white p-5 max-[479px]:p-4 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230]"
      >
        {/* Top */}
        <div className="mb-6 flex items-start justify-between gap-4 max-[479px]:flex-col max-[479px]:items-stretch">
          <div>
            <h2 className="text-xl max-[479px]:text-lg font-semibold text-stone-900 dark:text-[#F3F4F6]">
              Expense Details
            </h2>

            <p className="mt-1 text-sm max-[479px]:text-xs text-stone-500 dark:text-[#8B95A7]">
              AI automatically categorizes transactions.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="
              rounded-xl bg-teal-700 px-5 py-3 max-[479px]:w-full
              text-sm font-semibold text-white
              transition-colors duration-300 hover:bg-teal-800 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488]
              disabled:cursor-not-allowed
              disabled:bg-stone-400
            "
          >
            {saving ? "Saving..." : "Add Expense"}
          </button>
        </div>

        {/* Fields */}
        <div className="grid gap-5 max-[479px]:gap-4">
          {/* Amount */}
          <Field label="Amount">
            <input
              required
              min="1"
              step="0.01"
              type="number"
              value={form.amount}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  amount: event.target.value,
                }))
              }
              className="input"
              placeholder="1250"
            />
          </Field>

          {/* Date */}
          <Field label="Date">
            <input
              required
              type="date"
              value={form.spentAt}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  spentAt: event.target.value,
                }))
              }
              className="input"
            />
          </Field>

          {/* Description */}
          <Field label="Description">
            <input
              required
              maxLength={140}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              className="input"
              placeholder="What did you buy?"
            />
          </Field>

          {/* Merchant */}
          <Field label="Merchant">
            <input
              maxLength={80}
              value={form.merchant}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  merchant: event.target.value,
                }))
              }
              className="input"
              placeholder="Where did you buy it?"
            />
          </Field>

          {/* Category */}
          <Field label="Category">
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="input"
            >
              <option value="">AI categorization</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>

          {/* Custom Category */}
          <Field label="Or add custom category">
            <input
              maxLength={60}
              value={customCategory}
              onChange={(event) => setCustomCategory(event.target.value)}
              className="input"
              placeholder="Gym, Rent, Netflix..."
            />
          </Field>

          {/* Note */}
          <Field label="Note">
            <textarea
              rows={4}
              maxLength={240}
              value={form.note}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  note: event.target.value,
                }))
              }
                className="
                w-full rounded-xl border border-stone-300 dark:border-[#374151]
                bg-white dark:bg-[#111827] px-4 py-3 min-h-11 outline-none
                text-stone-900 dark:text-[#F3F4F6] placeholder:text-stone-400 dark:placeholder:text-[#8B95A7]
                transition-colors duration-300 focus:border-teal-700 dark:focus:border-teal-500 dark:focus:ring-2 dark:focus:ring-teal-500/20
              "
              placeholder="Optional notes"
            />
          </Field>

          {/* Success Message */}
          {status ? (
            <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 max-[479px]:p-4 dark:border-teal-500/30 dark:bg-[rgba(20,184,166,0.12)]">
              <p className="text-sm font-medium text-teal-900 dark:text-[#2DD4BF]">
                Expense added successfully.
              </p>

              <Link
                href="/dashboard"
                className="
                  mt-4 inline-flex w-full sm:w-auto items-center justify-center
                  rounded-xl bg-teal-700 px-4 py-2
                  text-sm font-semibold text-white
                  transition-colors duration-300 hover:bg-teal-800 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488]
                "
              >
                View on Dashboard
              </Link>
            </div>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm max-[479px]:text-xs font-medium text-stone-700 dark:text-[#B6BDC9]">
        {label}
      </span>

      {children}
    </label>
  );
}
