"use client";

import { useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type ParsedExpense = {
  amount: number;
  description: string;
  merchant: string;
  category: string;
  date: string;
};

export default function ImportPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState<ParsedExpense[]>([]);

  async function handleFileUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);
    setStatus("");
    setPreview([]);

    try {
      const text = await file.text();

      const rows = text.split("\n").filter(Boolean);

      if (rows.length < 2) {
        throw new Error("Invalid CSV file.");
      }

      const parsedRows = rows.slice(1).map((row) => {
        const cols = row.split(",");

        return {
          amount: Number(cols[0] || 0),
          description: cols[1] || "",
          merchant: cols[2] || "",
          category: cols[3] || "",
          date: cols[4] || "",
        };
      });

      setPreview(parsedRows);
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  }

  async function importExpenses() {
    try {
      setLoading(true);
      setStatus("");

      const response = await fetch("/api/expense", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          expenses: preview.map((expense) => ({
            amount: expense.amount,
            description: expense.description,
            merchant: expense.merchant,
            category: expense.category,
            spentAt: expense.date,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to import expenses");
      }

      setStatus("success");
      setPreview([]);
      setFileName("");

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      console.error(error);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-[479px]:space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-4xl max-[479px]:text-2xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Import Expenses
        </h1>

        <p className="mt-2 text-lg max-[479px]:text-sm text-stone-600 dark:text-[#B6BDC9]">
          Upload CSV files and bulk import your expenses.
        </p>
      </div>

      {/* Success */}
      {status === "success" && (
        <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 max-[479px]:p-4 dark:border-teal-500/30 dark:bg-[rgba(20,184,166,0.12)]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-teal-700 dark:text-[#2DD4BF]" />

          <div>
            <h3 className="font-semibold text-teal-900 dark:text-[#D5FFFA]">
              Import successful
            </h3>

            <p className="mt-1 text-sm text-teal-700 dark:text-[#2DD4BF]">
              Expenses were imported successfully.
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 max-[479px]:p-4 dark:border-red-500/30 dark:bg-[rgba(239,68,68,0.12)]">
          <AlertCircle className="mt-0.5 h-5 w-5 text-red-600 dark:text-[#FCA5A5]" />

          <div>
            <h3 className="font-semibold text-red-900 dark:text-[#FCA5A5]">
              Import failed
            </h3>

            <p className="mt-1 text-sm text-red-700 dark:text-[#FCA5A5]">
              Please check your CSV format and try again.
            </p>
          </div>
        </div>
      )}

      {/* Upload Card */}
      <div className="rounded-3xl border border-stone-200 bg-white p-5 max-[479px]:p-4 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230]">
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 px-8 py-14 max-[479px]:px-4 max-[479px]:py-8 text-center dark:border-[#374151] dark:bg-[#151922]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 dark:bg-[#111827]">
            <Upload className="h-8 w-8 text-stone-600 dark:text-[#B6BDC9]" />
          </div>

          <h2 className="mt-5 text-xl max-[479px]:text-lg font-semibold text-stone-900 dark:text-[#F3F4F6]">
            Upload CSV File
          </h2>

          <div className="mt-3 space-y-3">
  <p className="max-w-md text-sm max-[479px]:text-xs text-stone-500 dark:text-[#8B95A7] leading-relaxed">
    Import expenses in bulk using a CSV file with amount,
    description, merchant, category, and date columns.
  </p>

  <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 max-w-2xl dark:border-teal-500/30 dark:bg-[rgba(20,184,166,0.12)]">
    <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-[#2DD4BF]">
      Required CSV Format
    </p>

    <code className="mt-2 block overflow-x-auto text-sm max-[479px]:text-xs font-medium text-teal-900 dark:text-[#D5FFFA]">
      amount,description,merchant,category,date
    </code>
  </div>
</div>

          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden"
            id="csv-upload"
          />

          <label
            htmlFor="csv-upload"
            className="
              mt-6 inline-flex cursor-pointer max-[479px]:w-full max-[479px]:justify-center
              items-center gap-2 rounded-xl
              bg-teal-700 px-5 py-3
              text-sm font-semibold text-white
              transition-colors duration-300 hover:bg-teal-800 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488]
            "
          >
            <Upload className="h-4 w-4" />
            Choose CSV File
          </label>

          {fileName && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-stone-100 px-4 py-3 text-sm max-[479px]:text-xs text-stone-700 dark:bg-[#111827] dark:text-[#B6BDC9]">
              <FileSpreadsheet className="h-4 w-4" />

              {fileName}
            </div>
          )}
        </div>
      </div>

      {/* Preview */}
      {preview.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-stone-200 px-4 py-4 max-[479px]:flex-col max-[479px]:items-stretch max-[479px]:gap-3 sm:px-6 sm:py-5 dark:border-[#2B3548] dark:bg-[#111827]">
            <div>
              <h2 className="text-lg max-[479px]:text-base font-semibold text-stone-900 dark:text-[#F3F4F6]">
                Import Preview
              </h2>

              <p className="mt-1 text-sm max-[479px]:text-xs text-stone-500 dark:text-[#8B95A7]">
                {preview.length} expenses ready to import.
              </p>
            </div>

            <button
              onClick={importExpenses}
              disabled={loading}
              className="
                inline-flex items-center gap-2 max-[479px]:w-full max-[479px]:justify-center
                rounded-xl bg-teal-700 px-5 py-3
                text-sm font-semibold text-white
                transition-colors duration-300 hover:bg-teal-800 dark:bg-[#14B8A6] dark:hover:bg-[#0D9488]
                disabled:cursor-not-allowed
                disabled:opacity-70
              "
            >
              {loading ? "Importing..." : "Import Expenses"}
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-stone-50 dark:bg-[#111827]">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-stone-600 dark:text-[#B6BDC9]">
                    Description
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold text-stone-600 dark:text-[#B6BDC9]">
                    Merchant
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold text-stone-600 dark:text-[#B6BDC9]">
                    Category
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold text-stone-600 dark:text-[#B6BDC9]">
                    Date
                  </th>

                  <th className="px-6 py-4 text-right text-sm font-semibold text-stone-600 dark:text-[#B6BDC9]">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {preview.map((expense, index) => (
                  <tr
                    key={index}
                    className="border-t border-stone-100 dark:border-[#2B3548]"
                  >
                    <td className="px-6 py-4 text-sm text-stone-900 dark:text-[#F3F4F6]">
                      {expense.description}
                    </td>

                    <td className="px-6 py-4 text-sm text-stone-700 dark:text-[#B6BDC9]">
                      {expense.merchant}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className="
                          inline-flex rounded-full
                          bg-stone-100 dark:bg-[#151922] px-3 py-1
                          text-xs font-medium text-stone-700 dark:text-[#B6BDC9]
                        "
                      >
                        {expense.category}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-stone-600 dark:text-[#8B95A7]">
                      {expense.date}
                    </td>

                    <td className="px-6 py-4 text-right font-semibold text-stone-900 dark:text-[#F3F4F6]">
                      ₹{expense.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
