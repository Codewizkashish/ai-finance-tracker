"use client";

import { useEffect, useMemo, useState } from "react";
import { useSettings } from "@/lib/settings-context";
import { formatCurrency } from "@/lib/currency";
import {
  Search,
  Trash2,
  ArrowUpDown,
  Wallet,
} from "lucide-react";

type Expense = {
  _id: string;
  amount: number;
  category: string;
  description: string;
  merchant?: string;
  spentAt: string;
  note?: string;
};

export default function TransactionsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [sortNewest, setSortNewest] = useState(true);
  const { settings } = useSettings();

  async function fetchExpenses() {
    try {
      setLoading(true);

      const response = await fetch("/api/expense");

      const data = await response.json();

      setExpenses(data.expenses || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchExpenses();
  }, []);

  async function deleteExpense(id: string) {
    try {
      setDeletingId(id);

      const response = await fetch(`/api/expense?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete expense");
      }

      setExpenses((current) =>
        current.filter((expense) => expense._id !== id)
      );
    } catch (error) {
      console.error(error);
    } finally {
      setDeletingId("");
    }
  }

  const filteredExpenses = useMemo(() => {
    const filtered = expenses.filter((expense) => {
      const text = `
        ${expense.description}
        ${expense.category}
        ${expense.merchant || ""}
      `.toLowerCase();

      return text.includes(search.toLowerCase());
    });

    return filtered.sort((a, b) => {
      const dateA = new Date(a.spentAt).getTime();
      const dateB = new Date(b.spentAt).getTime();

      return sortNewest ? dateB - dateA : dateA - dateB;
    });
  }, [expenses, search, sortNewest]);

  return (
    <div className="space-y-5 max-[479px]:space-y-4 md:space-y-8">
      {/* Heading */}
      <div>
        <h1 className="text-2xl max-[479px]:text-xl md:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Transactions
        </h1>

        <p className="mt-1 md:mt-2 text-sm max-[479px]:text-xs md:text-base lg:text-lg text-stone-600 dark:text-[#B6BDC9]">
          View and manage all your expense transactions.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:gap-4 rounded-2xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-3 max-[479px]:p-3 sm:p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-md flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-[#8B95A7]" />

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full rounded-xl border border-stone-300 dark:border-[#374151]
              py-3 pl-11 pr-4 text-sm outline-none bg-white dark:bg-[#111827] text-stone-900 dark:text-[#F3F4F6]
              transition-colors duration-300 focus:border-teal-600 dark:focus:border-teal-500 dark:focus:ring-2 dark:focus:ring-teal-500/20
            "
          />
        </div>

        {/* Sort */}
        <button
          onClick={() => setSortNewest((prev) => !prev)}
          className="
            inline-flex items-center justify-center gap-2
            rounded-xl border border-stone-300 dark:border-[#374151]
            px-4 py-3 text-sm font-medium
            text-stone-700 dark:text-[#B6BDC9] transition-colors duration-300
            hover:bg-stone-100 dark:hover:bg-[#273244] bg-white dark:bg-[#1F2937]
            whitespace-nowrap
          "
        >
          <ArrowUpDown className="h-4 w-4" />
          <span className="hidden sm:inline">
            {sortNewest ? "Newest First" : "Oldest First"}
          </span>
          <span className="sm:hidden">
            {sortNewest ? "Newest" : "Oldest"}
          </span>
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-hidden rounded-3xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] shadow-sm">
        {/* Header */}
        <div className="grid grid-cols-12 border-b border-stone-200 dark:border-[#2B3548] bg-stone-50 dark:bg-[#111827] px-6 py-4 text-xs sm:text-sm font-semibold text-stone-600 dark:text-[#B6BDC9]">
          <div className="col-span-4">Description</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Merchant</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-1 text-right">Amount</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-stone-500 dark:text-[#8B95A7]">
            Loading transactions...
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Wallet className="h-10 w-10 text-stone-300 dark:text-[#374151]" />

            <h3 className="mt-4 text-lg font-semibold text-stone-800 dark:text-[#F3F4F6]">
              No transactions found
            </h3>

            <p className="mt-1 text-sm text-stone-500 dark:text-[#8B95A7]">
              Try adding expenses or changing your search.
            </p>
          </div>
        ) : (
          <div>
            {filteredExpenses.map((expense) => (
              <div
                key={expense._id}
                className="
                  grid grid-cols-12 items-center
                  border-b border-stone-100 dark:border-[#2B3548]
                  px-6 py-5 transition
                  hover:bg-stone-50 dark:hover:bg-[#212938]
                "
              >
                {/* Description */}
                <div className="col-span-4 min-w-0">
                  <p className="font-medium text-stone-900 dark:text-[#F3F4F6] truncate">
                    {expense.description}
                  </p>

                  {expense.note ? (
                    <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-[#8B95A7] truncate">
                      {expense.note}
                    </p>
                  ) : null}
                </div>

                {/* Category */}
                <div className="col-span-2 min-w-0">
                  <span
                    className="
                      inline-flex rounded-full
                      bg-stone-100 dark:bg-[#151922] px-2 sm:px-3 py-1
                      text-xs font-medium text-stone-700 dark:text-[#B6BDC9]
                      truncate
                    "
                  >
                    {expense.category}
                  </span>
                </div>

                {/* Merchant */}
                <div className="col-span-2 text-xs sm:text-sm text-stone-700 dark:text-[#B6BDC9] truncate">
                  {expense.merchant || "-"}
                </div>

                {/* Date */}
                <div className="col-span-2 text-xs sm:text-sm text-stone-600 dark:text-[#8B95A7] truncate">
                  {new Date(expense.spentAt).toLocaleDateString()}
                </div>

                {/* Amount */}
                <div className="col-span-1 text-right font-semibold text-stone-900 dark:text-[#F3F4F6] text-xs sm:text-sm truncate">
                  {formatCurrency(expense.amount, settings?.currency as any)}
                </div>

                {/* Delete */}
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => deleteExpense(expense._id)}
                    disabled={deletingId === expense._id}
                    className="
                      rounded-lg p-2 text-stone-500 dark:text-[#8B95A7]
                      transition hover:bg-red-50 dark:hover:bg-red-950/20
                      hover:text-red-600 dark:hover:text-red-400
                      shrink-0
                    "
                    title="Delete transaction"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-stone-500 dark:text-[#8B95A7]">
            Loading transactions...
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Wallet className="h-10 w-10 text-stone-300 dark:text-[#374151]" />

            <h3 className="mt-4 text-lg font-semibold text-stone-800 dark:text-[#F3F4F6]">
              No transactions found
            </h3>

            <p className="mt-1 text-sm text-stone-500 dark:text-[#8B95A7]">
              Try adding expenses or changing your search.
            </p>
          </div>
        ) : (
          filteredExpenses.map((expense) => (
            <div
              key={expense._id}
              className="rounded-2xl border border-stone-200 dark:border-[#2B3548] bg-white dark:bg-[#1B2230] p-4 max-[479px]:p-3 shadow-sm"
            >
              <div className="space-y-3">
                {/* Header with description and delete */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-stone-900 dark:text-[#F3F4F6] text-sm truncate">
                      {expense.description}
                    </h3>
                    {expense.note && (
                      <p className="text-xs text-stone-500 dark:text-[#8B95A7] mt-1 truncate">
                        {expense.note}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteExpense(expense._id)}
                    disabled={deletingId === expense._id}
                    className="
                      rounded-lg p-2 text-stone-400 dark:text-[#8B95A7]
                      transition hover:bg-red-50 dark:hover:bg-red-950/20
                      hover:text-red-600 dark:hover:text-red-400
                      shrink-0
                    "
                    title="Delete transaction"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Amount and category row */}
                <div className="flex items-center justify-between gap-2 max-[479px]:flex-col max-[479px]:items-start">
                  <span className="text-lg font-bold text-stone-900 dark:text-[#F3F4F6]">
                    {formatCurrency(expense.amount, settings?.currency as any)}
                  </span>
                  <span className="inline-flex rounded-full bg-stone-100 dark:bg-[#151922] px-3 py-1 text-xs font-medium text-stone-700 dark:text-[#B6BDC9]">
                    {expense.category}
                  </span>
                </div>

                {/* Details row */}
                <div className="flex items-center justify-between text-xs text-stone-500 dark:text-[#8B95A7] pt-2 border-t border-stone-100 dark:border-[#2B3548] max-[479px]:flex-col max-[479px]:items-start max-[479px]:gap-1">
                  <span>{expense.merchant || "No merchant"}</span>
                  <span>{new Date(expense.spentAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
