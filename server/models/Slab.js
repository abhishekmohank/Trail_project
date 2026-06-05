const mongoose = require("mongoose");

const slabSchema = new mongoose.Schema(
  {
    minCars: {
      type: Number,
      required: true,
      min: 1,
    },
    maxCars: {
      type: Number,
      default: null,
      validate: {
        validator(v) {
          return v === null || v >= this.minCars;
        },
        message: "maxCars must be greater than or equal to minCars",
      },
    },
    incentivePerCar: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true }
);

slabSchema.index({ minCars: 1, maxCars: 1 }, { unique: true });

module.exports = mongoose.model("Slab", slabSchema);
