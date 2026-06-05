const mongoose = require("mongoose");

const carModelSchema = new mongoose.Schema(
  {
    modelName: {
      type: String,
      required: true,
      trim: true,
    },
    baseSuffix: {
      type: String,
      required: true,
      trim: true,
    },
    variant: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

carModelSchema.index({ modelName: 1, baseSuffix: 1, variant: 1 }, { unique: true });

module.exports = mongoose.model("CarModel", carModelSchema);
