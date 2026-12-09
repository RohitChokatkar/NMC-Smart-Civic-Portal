const express = require("express");

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
} = require("../controllers/userController");
const {
  authenticate,
  authorize
} = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);

// Staff and Admin can view users (Staff gets filtered to field_workers)
router.get("/", authorize("admin", "staff"), getUsers);

// Only Admin can create, inspect, update, or deactivate users
router.post("/", authorize("admin"), createUser);
router.get("/:id", authorize("admin"), getUserById);
router.patch("/:id", authorize("admin"), updateUser);
router.delete("/:id", authorize("admin"), deleteUser);

module.exports = router;