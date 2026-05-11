"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  UserCircle2,
  Mail,
  CalendarDays,
  IndianRupee,
  ReceiptText,
  Wallet,
  TrendingUp,
  BadgeCheck,
} from "lucide-react";

import type { ExpenseDTO, ExpensesResponse } from "@/types/expense";
import { formatCurrency } from "@/lib/finance";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [expenses, setExpenses] = useState<ExpenseDTO[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/sign-in");
    }
  }, [status, router]);

  useEffect(() => {
    async function loadProfileStats() {
      try {
        setLoadingStats(true);
        const response = await fetch("/api/expense");
        const data = (await response.json()) as ExpensesResponse & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile stats.");
        }

        setExpenses(data.expenses || []);
      } catch {
        setExpenses([]);
      } finally {
        setLoadingStats(false);
      }
    }

    if (status === "authenticated") {
      loadProfileStats();
    }
  }, [status]);

  const user = session?.user;
  const userName = user?.name || user?.email || "User";

  const initials = useMemo(() => {
    const parts = userName.trim().split(" ").filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }, [userName]);

  const profileStats = useMemo(() => {
    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    const totalTransactions = expenses.length;

    const byCategory: Record<string, number> = {};
    for (const expense of expenses) {
      byCategory[expense.category] =
        (byCategory[expense.category] || 0) + expense.amount;
    }

    const topCategory =
      Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    return {
      totalSpent,
      totalTransactions,
      topCategory,
      averageSpend:
        totalTransactions > 0 ? totalSpent / totalTransactions : 0,
    };
  }, [expenses]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-stone-600 dark:text-[#B6BDC9]">Loading profile...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="space-y-6 max-[479px]:space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-4xl max-[479px]:text-2xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Profile
        </h1>
        <p className="mt-2 text-lg max-[479px]:text-sm text-stone-600 dark:text-[#B6BDC9]">
          View your account details and personal spending summary.
        </p>
      </div>

      {/* Top grid */}
      <div className="grid gap-5 max-[479px]:gap-4 xl:grid-cols-[380px_1fr]">
        {/* Profile card */}
        <section className="rounded-3xl border border-stone-200 bg-white p-4 max-[479px]:p-4 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230] dark:hover:bg-[#212938]">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-24 w-24 max-[479px]:h-16 max-[479px]:w-16 items-center justify-center rounded-full bg-stone-900 text-2xl max-[479px]:text-lg font-bold text-white dark:bg-[#212938] dark:ring-1 dark:ring-[#374151]">
              {initials}
            </div>

            <h2 className="mt-5 text-2xl max-[479px]:mt-4 max-[479px]:text-lg font-semibold text-stone-900 dark:text-[#F3F4F6]">
              {userName}
            </h2>

            <p className="mt-1 text-sm text-stone-500 dark:text-[#8B95A7]">
              Personal Finance Tracker User
            </p>

            <div className="mt-6 w-full space-y-4 text-left">
              <InfoRow
                icon={<Mail className="h-4 w-4" />}
                label="Email"
                value={user?.email || "Not available"}
              />

              <InfoRow
                icon={<BadgeCheck className="h-4 w-4" />}
                label="Account"
                value="Active"
              />

              <InfoRow
                icon={<CalendarDays className="h-4 w-4" />}
                label="Joined"
                value="Recently"
              />
            </div>
          </div>
        </section>

        {/* Summary cards */}
        <section className="space-y-6">
          <div className="grid gap-4 max-[539px]:grid-cols-1 min-[540px]:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Spent"
              value={
                loadingStats
                  ? "..."
                  : formatCurrency(profileStats.totalSpent)
              }
              icon={<IndianRupee className="h-5 w-5" />}
              tone="teal"
            />

            <StatCard
              label="Transactions"
              value={
                loadingStats
                  ? "..."
                  : String(profileStats.totalTransactions)
              }
              icon={<ReceiptText className="h-5 w-5" />}
              tone="amber"
            />

            <StatCard
              label="Top Category"
              value={loadingStats ? "..." : profileStats.topCategory}
              icon={<Wallet className="h-5 w-5" />}
              tone="rose"
            />

            <StatCard
              label="Average Spend"
              value={
                loadingStats
                  ? "..."
                  : formatCurrency(profileStats.averageSpend)
              }
              icon={<TrendingUp className="h-5 w-5" />}
              tone="indigo"
            />
          </div>

          <section className="rounded-3xl border border-stone-200 bg-white p-4 max-[479px]:p-4 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230] dark:hover:bg-[#212938]">
            <div className="flex items-start justify-between gap-4 max-[479px]:flex-col max-[479px]:items-start">
              <div>
                <h2 className="text-xl max-[479px]:text-lg font-semibold text-stone-900 dark:text-[#F3F4F6]">
                  Account Overview
                </h2>
                <p className="mt-1 text-sm max-[479px]:text-xs text-stone-500 dark:text-[#8B95A7]">
                  Your profile summary and spending snapshot.
                </p>
              </div>

              <UserCircle2 className="h-10 w-10 text-stone-400 dark:text-[#8B95A7]" />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <SummaryTile
                label="Total Expenses"
                value={
                  loadingStats
                    ? "Loading..."
                    : String(profileStats.totalTransactions)
                }
              />
              <SummaryTile
                label="Total Tracked"
                value={
                  loadingStats
                    ? "Loading..."
                    : formatCurrency(profileStats.totalSpent)
                }
              />
              <SummaryTile
                label="Primary Category"
                value={loadingStats ? "Loading..." : profileStats.topCategory}
              />
              <SummaryTile
                label="Status"
                value="Tracking Enabled"
              />
            </div>
          </section>
        </section>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 max-[479px]:px-3 max-[479px]:py-2.5 dark:border-[#2B3548] dark:bg-[#151922]">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-stone-600 dark:bg-[#111827] dark:text-[#B6BDC9]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-[#8B95A7]">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-stone-900 dark:text-[#F3F4F6]">
          {value}
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "teal" | "amber" | "rose" | "indigo";
}) {
  const toneClass = {
    teal: "border-teal-200 bg-teal-50 text-teal-950 dark:border-teal-500/30 dark:bg-[rgba(20,184,166,0.12)] dark:text-teal-100",
    amber: "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-[rgba(245,158,11,0.12)] dark:text-amber-100",
    rose: "border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-500/30 dark:bg-[rgba(239,68,68,0.12)] dark:text-rose-100",
    indigo: "border-indigo-200 bg-indigo-50 text-indigo-950 dark:border-indigo-500/30 dark:bg-[rgba(99,102,241,0.12)] dark:text-indigo-100",
  }[tone];

  return (
    <div className={`rounded-3xl border p-5 max-[479px]:p-4 shadow-sm ${toneClass}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium opacity-75">{label}</p>
        <div className="opacity-80">{icon}</div>
      </div>
      <p className="mt-4 text-2xl font-bold">{value}</p>
    </div>
  );
}

function SummaryTile({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 max-[479px]:p-3 dark:border-[#2B3548] dark:bg-[#151922]">
      <p className="text-sm font-medium text-stone-500 dark:text-[#8B95A7]">{label}</p>
      <p className="mt-2 text-lg font-semibold text-stone-900 dark:text-[#F3F4F6]">{value}</p>
    </div>
  );
}