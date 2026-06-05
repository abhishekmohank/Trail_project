const express = require("express");
const { body } = require("express-validator");
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  resetPassword,
} = require("../controllers/usersController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect, authorize("admin"));

router
  .route("/")
  .get(listUsers)
  .post(
    [
      body("name").notEmpty().withMessage("Name is required"),
      body("email").isEmail().withMessage("Valid email is required"),
      body("employeeId").notEmpty().withMessage("Employee ID is required"),
      body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
      body("role").optional().isIn(["admin", "sales_officer"]),
    ],
    validateRequest,
    createUser
  );

router
  .route("/:id")
  .put(
    [body("email").optional().isEmail().withMessage("Valid email is required")],
    validateRequest,
    updateUser
  )
  .delete(deleteUser);

router.post(
  "/:id/reset-password",
  [
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validateRequest,
  resetPassword
);

module.exports = router;
