const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Department = require("../models/Department");
const { createUserSchema } = require("../validators/authValidator");

const createUser = async (req, res, next) => {
  try {
    const validation = createUserSchema.safeParse(req.body);

    if (!validation.success) {
      const issueMsg = validation.error.issues.map((i) => i.message).join(". ");
      return res.status(400).json({
        success: false,
        message: issueMsg || "Invalid user data",
        errors: validation.error.issues
      });
    }

    const { name, email, phone, password, role, department } =
      validation.data;

    if (department) {
      const departmentExists = await Department.findOne({
        _id: department,
        isActive: true
      });

      if (!departmentExists) {
        return res.status(400).json({
          success: false,
          message: "Department does not exist"
        });
      }
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      phone,
      password: passwordHash,
      role,
      department: role === "admin" ? null : department
    });

    return res.status(201).json({
      success: true,
      message: "User created",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          department: user.department
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { role, department, search } = req.query;
    const filter = { isActive: true };

    // If staff requests users, they can only view field workers
    if (req.user.role === "staff") {
      filter.role = "field_worker";
    } else if (role) {
      filter.role = role;
    }

    if (department) {
      filter.department = department;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .populate("department", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { users }
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("department", "name");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, phone, role, department, isActive } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (role) updateData.role = role;
    if (department !== undefined) updateData.department = department || null;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .select("-password")
      .populate("department", "name");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated",
      data: { user }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deactivated"
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    next(error);
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
};