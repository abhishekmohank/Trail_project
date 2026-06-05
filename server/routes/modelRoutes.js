const express = require("express");
const { body } = require("express-validator");
const {
  listModels,
  createModel,
  updateModel,
  deleteModel,
} = require("../controllers/modelsController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(listModels)
  .post(
    authorize("admin"),
    [
      body("modelName").notEmpty().withMessage("Model name is required"),
      body("baseSuffix").notEmpty().withMessage("Base suffix is required"),
      body("variant").notEmpty().withMessage("Variant is required"),
    ],
    validateRequest,
    createModel
  );

router
  .route("/:id")
  .put(authorize("admin"), validateRequest, updateModel)
  .delete(authorize("admin"), deleteModel);

module.exports = router;
