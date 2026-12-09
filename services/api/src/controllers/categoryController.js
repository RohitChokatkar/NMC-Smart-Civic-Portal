const ComplaintCategory = require("../models/ComplaintCategory");
const Department = require("../models/Department");
const {
  createCategorySchema
} = require("../validators/categoryValidator");

const createCategory = async (req, res, next) => {
  try {
    const validation = createCategorySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category data",
        errors: validation.error.issues
      });
    }

    const { name, description, defaultDepartment } = validation.data;
    const department = await Department.findById(defaultDepartment);

    if (!department) {
      return res.status(400).json({
        success: false,
        message: "Default department does not exist"
      });
    }

    const existingCategory = await ComplaintCategory.findOne({ name });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists"
      });
    }

    const category = await ComplaintCategory.create({
      name,
      description,
      defaultDepartment
    });

    return res.status(201).json({
      success: true,
      message: "Complaint category created",
      data: { category }
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (_req, res, next) => {
  try {
    const categories = await ComplaintCategory.find({ isActive: true })
      .populate("defaultDepartment", "name")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, description, defaultDepartment, isActive } = req.body;
    const updateData = {};

    if (name) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (defaultDepartment) {
      const department = await Department.findById(defaultDepartment);
      if (!department) {
        return res.status(400).json({
          success: false,
          message: "Default department does not exist"
        });
      }
      updateData.defaultDepartment = defaultDepartment;
    }
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const category = await ComplaintCategory.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate("defaultDepartment", "name");

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated",
      data: { category }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await ComplaintCategory.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deactivated"
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }
    next(error);
  }
};

module.exports = {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
};

