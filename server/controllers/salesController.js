const asyncHandler = require("../utils/asyncHandler");
const Sales = require("../models/Sales");
const Slab = require("../models/Slab");
const User = require("../models/User");
const { calculateIncentive } = require("../utils/incentiveCalculator");

const listSales = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const month = req.query.month ? Number(req.query.month) : null;
  const year = req.query.year ? Number(req.query.year) : null;
  const employee = req.query.employee || null;

  const query = {};
  if (month) query.month = month;
  if (year) query.year = year;

  if (req.user.role === "sales_officer") {
    query.salesOfficer = req.user._id;
  } else if (employee) {
    query.salesOfficer = employee;
  }

  const [items, total] = await Promise.all([
    Sales.find(query)
      .populate("salesOfficer", "name email employeeId")
      .populate("salesItems.carModel", "modelName baseSuffix variant")
      .sort({ year: -1, month: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Sales.countDocuments(query),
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

const createSales = asyncHandler(async (req, res) => {
  const { month, year, salesItems = [], salesOfficer } = req.body;

  if (!month || !year) {
    res.status(400);
    throw new Error("Month and year are required");
  }

  const officerId =
    req.user.role === "admin" && salesOfficer ? salesOfficer : req.user._id;

  const officer = await User.findById(officerId);
  if (!officer) {
    res.status(404);
    throw new Error("Sales officer not found");
  }

  const sanitizedItems = salesItems
    .map((item) => ({
      carModel: item.carModel,
      quantity: Number(item.quantity || 0),
    }))
    .filter((item) => item.carModel && item.quantity >= 0);

  const totalCars = sanitizedItems.reduce((sum, item) => sum + item.quantity, 0);
  const slabs = await Slab.find().sort({ minCars: 1 }).lean();
  const { slabUsed, incentivePerCar, totalIncentive } = calculateIncentive({
    totalCars,
    slabs,
  });

  const existing = await Sales.findOne({ salesOfficer: officerId, month, year });

  if (existing) {
    existing.salesItems = sanitizedItems;
    existing.totalCars = totalCars;
    existing.slabUsed = slabUsed;
    existing.incentivePerCar = incentivePerCar;
    existing.totalIncentive = totalIncentive;

    const updated = await existing.save();
    const populated = await updated.populate([
      { path: "salesOfficer", select: "name email employeeId" },
      { path: "salesItems.carModel", select: "modelName baseSuffix variant" },
    ]);

    return res.json(populated);
  }

  const created = await Sales.create({
    salesOfficer: officerId,
    month,
    year,
    salesItems: sanitizedItems,
    totalCars,
    slabUsed,
    incentivePerCar,
    totalIncentive,
  });

  const populated = await created.populate([
    { path: "salesOfficer", select: "name email employeeId" },
    { path: "salesItems.carModel", select: "modelName baseSuffix variant" },
  ]);

  res.status(201).json(populated);
});

const getSalesById = asyncHandler(async (req, res) => {
  const sale = await Sales.findById(req.params.id)
    .populate("salesOfficer", "name email employeeId role")
    .populate("salesItems.carModel", "modelName baseSuffix variant");

  if (!sale) {
    res.status(404);
    throw new Error("Sales record not found");
  }

  if (
    req.user.role !== "admin" &&
    String(sale.salesOfficer._id) !== String(req.user._id)
  ) {
    res.status(403);
    throw new Error("Forbidden: cannot view this record");
  }

  res.json(sale);
});

module.exports = {
  listSales,
  createSales,
  getSalesById,
};
