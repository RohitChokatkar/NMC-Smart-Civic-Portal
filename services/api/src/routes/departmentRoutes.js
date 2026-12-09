const express = require("express");

const {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} = require("../controllers/departmentController");
const {
  authenticate,
  authorize
} = require("../middleware/authenticate");

const router = express.Router();

router.get("/", getDepartments);
router.post("/", authenticate, authorize("admin"), createDepartment);
router.get("/:id", getDepartmentById);
router.patch("/:id", authenticate, authorize("admin"), updateDepartment);
router.delete("/:id", authenticate, authorize("admin"), deleteDepartment);

module.exports = router;