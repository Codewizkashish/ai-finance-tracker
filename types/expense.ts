export type Category =
  | "Food"
  | "Travel"
  | "Shopping"
  | "Bills"
  | "Health"
  | "Education"
  | "Entertainment"
  | "Other";

export interface ExpenseInput {
  amount: number;
  description: string;
  merchant: string;
  note: string;
  spentAt: string;
}

export interface ExpenseDTO extends ExpenseInput {
  _id: string;
  category: Category;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExpenseSummary {
  total: number;
  average: number;
  count: number;
  byCategory: Record<Category, number>;
  topCategory: Category;
  monthTotal: number;
  lastMonthTotal: number;
  monthChangePercent: number;
}

export interface ExpensesResponse {
  expenses: ExpenseDTO[];
  summary: ExpenseSummary;
  monthlyTrend: MonthlyTrendPoint[];
  recurring: RecurringExpense[];
}

export interface MonthlyTrendPoint {
  month: string;
  total: number;
}

export interface RecurringExpense {
  merchant: string;
  category: Category;
  count: number;
  averageAmount: number;
  lastSeen: string;
}

export interface BudgetDTO {
  _id?: string;
  category: Category;
  limit: number;
  period: "monthly";
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetStatus extends BudgetDTO {
  spent: number;
  remaining: number;
  percentUsed: number;
  status: "healthy" | "watch" | "exceeded";
}
