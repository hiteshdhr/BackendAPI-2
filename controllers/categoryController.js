const Category = require("../models/Category");

const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const category = new Category({
      name,
      userId: req.user.id,
    });
    await category.save();

    res.status(201).json({ message: "Category created", category });
  } catch (err) {
    next(err);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (category.userId !== req.user.id) {
      return res.status(403).json({ message: "Not allowed to update this category" });
    }

    category.name = name || category.name;
    await category.save();

    res.json({ message: "Category updated", category });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (category.userId !== req.user.id) {
      return res.status(403).json({ message: "Not allowed to delete this category" });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    next(err);
  }
};

module.exports = { createCategory, getCategories, updateCategory, deleteCategory };
