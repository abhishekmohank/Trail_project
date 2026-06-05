const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");
const CarModel = require("../models/CarModel");
const Sales = require("../models/Sales");

const buildMonthlySeries = (salesDocs) => {
  const map = new Map();

  for (const doc of salesDocs) {
    const key = `${doc.year}-${String(doc.month).padStart(2, "0")}`;
    if (!map.has(key)) {
      map.set(key, {
        monthKey: key,
        totalCars: 0,
        totalIncentive: 0,
      });
    }

    const row = map.get(key);
    row.totalCars += doc.totalCars;
    row.totalIncentive += doc.totalIncentive;
  }

  return Array.from(map.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .slice(-12);
};

const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const [totalSalesOfficers, totalCarModels, salesDocs] = await Promise.all([
    User.countDocuments({ role: "sales_officer" }),
    CarModel.countDocuments(),
    Sales.find().select("month year totalCars totalIncentive").lean(),
  ]);

  const totals = salesDocs.reduce(
    (acc, doc) => {
      acc.totalCarsSold += doc.totalCars;
      acc.totalIncentivesGenerated += doc.totalIncentive;
      return acc;
    },
    {
      totalCarsSold: 0,
      totalIncentivesGenerated: 0,
    }
  );

  const monthly = buildMonthlySeries(salesDocs);

  res.json({
    cards: {
      totalSalesOfficers,
      totalCarModels,
      totalCarsSold: totals.totalCarsSold,
      totalIncentivesGenerated: totals.totalIncentivesGenerated,
    },
    charts: {
      monthlySales: monthly.map((item) => ({
        month: item.monthKey,
        value: item.totalCars,
      })),
      monthlyIncentive: monthly.map((item) => ({
        month: item.monthKey,
        value: item.totalIncentive,
      })),
    },
  });
});

module.exports = {
  getDashboardAnalytics,
};
