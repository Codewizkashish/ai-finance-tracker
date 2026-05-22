import { Schema, model, models } from "mongoose";

const CategorySchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 60,
    },
  },
  {
    timestamps: true,
  },
);

CategorySchema.index({ userId: 1, name: 1 }, { unique: true });

const Category = models.Category || model("Category", CategorySchema);

export default Category;
