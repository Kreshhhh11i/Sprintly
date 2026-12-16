import { ZodError } from "zod";

const errorHandler = (err, req, res, next) => {
  console.error("ACTUAL ERROR:", err);

  // Zod validation errors
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    return res.status(422).json({
      success: false,
      error: {
        code: 422,
        message: "Validation failed",
        details
      }
    });
  }

  // PostgreSQL: unique constraint violation
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      error: {
        code: 409,
        message: "Resource already exists"
      }
    });
  }

  // PostgreSQL: foreign key constraint violation
  if (err.code === "23503") {
    return res.status(409).json({
      success: false,
      error: {
        code: 409,
        message: "Operation conflicts with a related resource"
      }
    });
  }

  // PostgreSQL: invalid value format
  if (err.code === "22P02") {
    return res.status(400).json({
      success: false,
      error: {
        code: 400,
        message: "Invalid input format"
      }
    });
  }

  // Existing ApiError handling and unexpected errors
  const errCode = err.statusCode || 500;

  const message = errCode === 500
    ? "Internal Server error"
    : err.message;

  return res.status(errCode).json({
    success: false,
    error: {
      code: errCode,
      message
    }
  });
};

export default errorHandler;