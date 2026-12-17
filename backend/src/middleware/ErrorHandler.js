import { ZodError } from "zod";
import logger from "../config/logger.js";

const errorHandler = (err, req, res, next) => {
  // Default response for unexpected errors
  let statusCode = 500;
  let message = "Internal Server error";
  let zodDetails;

  if (err instanceof ZodError) {
    statusCode = 422;
    message = "Validation failed";

    zodDetails = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

  } else if (err.code === "23505") {
    statusCode = 409;
    message = "Resource already exists";

  } else if (err.code === "23503") {
    statusCode = 409;
    message = "Operation conflicts with a related resource";

  } else if (err.code === "22P02") {
    statusCode = 400;
    message = "Invalid input format";

  } else if (
    Number.isInteger(err.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode <= 599
  ) {
    // Preserve existing errors that supply an HTTP status.
    statusCode = err.statusCode;

    if (statusCode !== 500) {
      message = err.message;
    }
  }

  // Log using the status chosen above
  const logFields = {
    requestId: req.requestId,
    statusCode
  };

  if (statusCode >= 500) {
    logger.error(logFields, "Request failed");
  } else {
    logger.warn(logFields, "Request failed");
  }

  // Build the error response
  const errorResponse = {
    code: statusCode,
    message
  };

  if (zodDetails !== undefined) {
    errorResponse.details = zodDetails;
  }

  return res.status(statusCode).json({
    success: false,
    error: errorResponse,
    requestId: req.requestId
  });
};

export default errorHandler;