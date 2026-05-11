import mongoose, { Schema, Document } from "mongoose";

export type Currency = "INR" | "USD" | "EUR" | "GBP";

export interface ISettings extends Document {
  userId: string;
  currency: Currency;
  darkMode: boolean;
  emailNotifications: boolean;
  budgetAlerts: boolean;
  aiInsights: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    userId: {
      type: String,
      required: [true, "User ID is required"],
      unique: true,
      index: true,
    },
    currency: {
      type: String,
      enum: ["INR", "USD", "EUR", "GBP"],
      default: "INR",
    },
    darkMode: {
      type: Boolean,
      default: false,
    },
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    budgetAlerts: {
      type: Boolean,
      default: true,
    },
    aiInsights: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model<ISettings>("Settings", SettingsSchema);
