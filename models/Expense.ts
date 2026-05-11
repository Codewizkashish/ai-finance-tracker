import mongoose, { Schema, model, models } from "mongoose";

const ExpenseSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
      max: 10_000_000,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 140,
    },
    category: {
      type: String,
      required: true,
      enum: ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"],
      default: "Other",
    },
    merchant: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    note: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "",
    },
    spentAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

ExpenseSchema.index({ userId: 1, spentAt: -1 });
ExpenseSchema.index({ userId: 1, category: 1, spentAt: -1 });

const Expense = models.Expense || model("Expense", ExpenseSchema);

export default Expense;
