import { Schema, model, models } from "mongoose";

const BudgetSchema = new Schema(
  {
    category: {
      type: String,
      required: true,
      enum: ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Entertainment"],
      unique: true,
    },
    limit: {
      type: Number,
      required: true,
      min: 0,
      max: 10_000_000,
    },
    period: {
      type: String,
      enum: ["monthly"],
      default: "monthly",
    },
  },
  {
    timestamps: true,
  },
);

const Budget = models.Budget || model("Budget", BudgetSchema);

export default Budget;
