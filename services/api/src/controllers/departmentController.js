const Department = require("../models/Department");
const {
  createDepartmentSchema
} = require("../validators/departmentValidator");

const createDepartment = async (req, res, next) => {
  try {
    const validation = createDepartmentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid department data",
        errors: validation.error.issues
      });
    }

    const { name, description, contactEmail } = validation.data;

    const existingDepartment = await Department.findOne({ name });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "A department with this name already exists"
      });
    }

    const department = await Department.create({
      name,
      description,
      contactEmail
    });

    return res.status(201).json({
      success: true,
      message: "Department created",
      data: {
        department
      }
    });
  } catch (error) {
    next(error);
  }
};

const getDepartments = async (_req, res, next) => {
  try {
    const departments = await Department.find({ isActive: true }).sort({
      name: 1
    });

    return res.status(200).json({
      success: true,
      data: {
        departments
      }
    });
  } catch (error) {
    next(error);
  }
};

const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: { department }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }
    next(error);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const { name, description, contactEmail, isActive } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (contactEmail !== undefined) updateData.contactEmail = contactEmail.trim();
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department updated",
      data: { department }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }
    next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department deactivated"
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }
    next(error);
  }
};

module.exports = {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
};