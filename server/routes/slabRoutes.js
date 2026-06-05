const express = require("express");
const { body } = require("express-validator");
const {
  listSlabs,
  createSlab,
  updateSlab,
  deleteSlab,
} = require("../controllers/slabsController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(listSlabs)
  .post(
    authorize("admin"),
    [
      body("minCars").isInt({ min: 1 }).withMessage("minCars must be at least 1"),
      body("maxCars")
        .optional({ nullable: true })
        .isInt({ min: 1 })
        .withMessage("maxCars must be at least 1"),
      body("incentivePerCar")
        .isFloat({ gt: 0 })
        .withMessage("incentivePerCar must be positive"),
    ],
    validateRequest,
    createSlab
  );

router
  .route("/:id")
  .put(authorize("admin"), validateRequest, updateSlab)
  .delete(authorize("admin"), deleteSlab);

module.exports = router;
