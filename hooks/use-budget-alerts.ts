import { useMemo } from "react";
import type { BudgetDTO, ExpenseDTO } from "@/types/expense";

export interface BudgetAlert {
  category: string;
  limit: number;
  spent: number;
  percentage: number;
  status: "ok" | "warning" | "alert" | "exceeded";
}

export function useBudgetAlerts(
  budgets: BudgetDTO[],
  expenses: ExpenseDTO[],
  enabled: boolean = true
): BudgetAlert[] {
  return useMemo(() => {
    if (!enabled || !budgets.length) return [];

    const alerts: BudgetAlert[] = [];

    for (const budget of budgets) {
      const spent = expenses
        .filter((exp) => exp.category === budget.category)
        .reduce((sum, exp) => sum + exp.amount, 0);

      const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;

      let status: "ok" | "warning" | "alert" | "exceeded";
      if (percentage >= 100) {
        status = "exceeded";
      } else if (percentage >= 90) {
        status = "alert";
      } else if (percentage >= 80) {
        status = "warning";
      } else {
        status = "ok";
      }

      alerts.push({
        category: budget.category,
        limit: budget.limit,
        spent,
        percentage: Math.round(percentage),
        status,
      });
    }

    return alerts;
  }, [budgets, expenses, enabled]);
}
