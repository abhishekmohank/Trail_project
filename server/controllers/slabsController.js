const asyncHandler = require("../utils/asyncHandler");
const Slab = require("../models/Slab");

const hasOverlap = async ({ minCars, maxCars, ignoreId }) => {
  const slabs = await Slab.find(ignoreId ? { _id: { $ne: ignoreId } } : {}).lean();

  return slabs.some((slab) => {
    const currentMax = slab.maxCars == null ? Number.MAX_SAFE_INTEGER : slab.maxCars;
    const incomingMax = maxCars == null ? Number.MAX_SAFE_INTEGER : maxCars;

    return minCars <= currentMax && slab.minCars <= incomingMax;
  });
};

const ensureLastSlabRule = async ({ minCars, maxCars, ignoreId }) => {
  if (maxCars != null) return;
  const existingOpenEnded = await Slab.findOne(
    ignoreId
      ? { _id: { $ne: ignoreId }, maxCars: null }
      : { maxCars: null }
  );

  if (existingOpenEnded) {
    throw new Error("Only one open-ended slab (maxCars null) is allowed");
  }

  const higher = await Slab.findOne(
    ignoreId
      ? { _id: { $ne: ignoreId }, minCars: { $gt: minCars } }
      : { minCars: { $gt: minCars } }
  );

  if (higher) {
    throw new Error("Open-ended slab must be the last slab with highest minCars");
  }
};

const listSlabs = asyncHandler(async (req, res) => {
  const slabs = await Slab.find().sort({ minCars: 1 });
  res.json(slabs);
});

const createSlab = asyncHandler(async (req, res) => {
  const { minCars, maxCars = null, incentivePerCar } = req.body;

  if (minCars == null || incentivePerCar == null) {
    res.status(400);
    throw new Error("minCars and incentivePerCar are required");
  }

  if (maxCars != null && maxCars < minCars) {
    res.status(400);
    throw new Error("maxCars must be greater than or equal to minCars");
  }

  if (incentivePerCar <= 0) {
    res.status(400);
    throw new Error("incentivePerCar must be positive");
  }

  await ensureLastSlabRule({ minCars, maxCars });

  const overlap = await hasOverlap({ minCars, maxCars });
  if (overlap) {
    res.status(400);
    throw new Error("Slab overlaps with existing slabs");
  }

  const slab = await Slab.create({ minCars, maxCars, incentivePerCar });
  res.status(201).json(slab);
});

const updateSlab = asyncHandler(async (req, res) => {
  const { minCars, maxCars = null, incentivePerCar } = req.body;

  if (minCars == null || incentivePerCar == null) {
    res.status(400);
    throw new Error("minCars and incentivePerCar are required");
  }

  if (maxCars != null && maxCars < minCars) {
    res.status(400);
    throw new Error("maxCars must be greater than or equal to minCars");
  }

  if (incentivePerCar <= 0) {
    res.status(400);
    throw new Error("incentivePerCar must be positive");
  }

  const slab = await Slab.findById(req.params.id);
  if (!slab) {
    res.status(404);
    throw new Error("Slab not found");
  }

  await ensureLastSlabRule({ minCars, maxCars, ignoreId: slab._id });

  const overlap = await hasOverlap({ minCars, maxCars, ignoreId: slab._id });
  if (overlap) {
    res.status(400);
    throw new Error("Updated slab overlaps with existing slabs");
  }

  slab.minCars = minCars;
  slab.maxCars = maxCars;
  slab.incentivePerCar = incentivePerCar;

  const updated = await slab.save();
  res.json(updated);
});

const deleteSlab = asyncHandler(async (req, res) => {
  const slab = await Slab.findById(req.params.id);
  if (!slab) {
    res.status(404);
    throw new Error("Slab not found");
  }

  await slab.deleteOne();
  res.json({ message: "Slab deleted successfully" });
});

module.exports = {
  listSlabs,
  createSlab,
  updateSlab,
  deleteSlab,
};
