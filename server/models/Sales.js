const mongoose = require("mongoose");

const salesItemSchema = new mongoose.Schema(
  {
    carModel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CarModel",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const salesSchema = new mongoose.Schema(
  {
    salesOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
    },
    salesItems: {
      type: [salesItemSchema],
      default: [],
    },
    totalCars: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    slabUsed: {
      type: String,
      required: true,
      default: "N/A",
    },
    incentivePerCar: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalIncentive: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true }
);

salesSchema.index({ salesOfficer: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("Sales", salesSchema);
