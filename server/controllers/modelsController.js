const asyncHandler = require("../utils/asyncHandler");
const CarModel = require("../models/CarModel");

const listModels = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search || "";

  const query = {
    $or: [
      { modelName: { $regex: search, $options: "i" } },
      { baseSuffix: { $regex: search, $options: "i" } },
      { variant: { $regex: search, $options: "i" } },
    ],
  };

  const [items, total] = await Promise.all([
    CarModel.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    CarModel.countDocuments(query),
  ]);

  res.json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const createModel = asyncHandler(async (req, res) => {
  const { modelName, baseSuffix, variant } = req.body;

  if (!modelName || !baseSuffix || !variant) {
    res.status(400);
    throw new Error("Model name, base suffix and variant are required");
  }

  const existing = await CarModel.findOne({ modelName, baseSuffix, variant });
  if (existing) {
    res.status(409);
    throw new Error("Car model already exists");
  }

  const model = await CarModel.create({ modelName, baseSuffix, variant });
  res.status(201).json(model);
});

const updateModel = asyncHandler(async (req, res) => {
  const { modelName, baseSuffix, variant } = req.body;
  const model = await CarModel.findById(req.params.id);

  if (!model) {
    res.status(404);
    throw new Error("Car model not found");
  }

  model.modelName = modelName ?? model.modelName;
  model.baseSuffix = baseSuffix ?? model.baseSuffix;
  model.variant = variant ?? model.variant;

  const duplicate = await CarModel.findOne({
    _id: { $ne: model._id },
    modelName: model.modelName,
    baseSuffix: model.baseSuffix,
    variant: model.variant,
  });

  if (duplicate) {
    res.status(409);
    throw new Error("Another model with same values already exists");
  }

  const updated = await model.save();
  res.json(updated);
});

const deleteModel = asyncHandler(async (req, res) => {
  const model = await CarModel.findById(req.params.id);

  if (!model) {
    res.status(404);
    throw new Error("Car model not found");
  }

  await model.deleteOne();
  res.json({ message: "Car model deleted successfully" });
});

module.exports = {
  listModels,
  createModel,
  updateModel,
  deleteModel,
};
