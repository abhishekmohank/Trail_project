const express = require("express");
const { body } = require("express-validator");
const {
  listSales,
  createSales,
  getSalesById,
} = require("../controllers/salesController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(listSales)
  .post(
    [
      body("month").isInt({ min: 1, max: 12 }).withMessage("Month must be 1 to 12"),
      body("year").isInt({ min: 2000 }).withMessage("Year is invalid"),
      body("salesOfficer").optional().isMongoId().withMessage("Invalid sales officer id"),
      body("salesItems").isArray().withMessage("salesItems must be an array"),
      body("salesItems.*.carModel").isMongoId().withMessage("Invalid car model id"),
      body("salesItems.*.quantity")
        .isInt({ min: 0 })
        .withMessage("Quantity must be 0 or greater"),
    ],
    validateRequest,
    createSales
  );

router.get("/:id", getSalesById);

module.exports = router;
