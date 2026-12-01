export const notFound = (req, res) =>
  res.status(404).json({ message: "Route not found" });

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({
      message: "Duplicate value",
      errors: err.errors.map((e) => ({ field: e.path, message: e.message })),
    });
  }
  if (err.name === "SequelizeValidationError") {
    return res.status(422).json({
      message: "Validation failed",
      errors: err.errors.map((e) => ({ field: e.path, message: e.message })),
    });
  }
  res
    .status(err.status || 500)
    .json({ message: err.message || "Server error" });
};
