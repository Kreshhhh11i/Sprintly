import "dotenv/config";
import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import pool from "./config/db.js";

import ApiError from "./utils/ApiError.js";
import errorHandler from "./middleware/ErrorHandler.js";

import projectRoutes from "./routes/projects.routes.js"
import taskRoutes from "./routes/task.routes.js"
import authRoutes from "./routes/auth.routes.js"
import dashboardRoutes from "./routes/dashboard.routes.js";
import alltasksRoute from './routes/allTask.routes.js'
import teamRoutes from "./routes/team.routes.js"
import { requestId } from "./middleware/requestId.js";
import pinoHttp from "pino-http";
import logger from "./config/logger.js";

const app = express();

// Global middleware
app.use(requestId);
app.use(pinoHttp({
  logger,

  genReqId: (req) => req.requestId,

  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method
      };
    },

    res(res) {
      return {
        statusCode: res.statusCode
      };
    }
  }
}));
if (process.env.NODE_ENV === "development") {
  app.use(morgan(":method :status :response-time ms"));
}

app.use(express.json());
app.use(cookieParser());


// Server health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Sprintly server is running",
  });
});

// Database health check
app.get("/health/db", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    logger.error(
      { requestId: req.requestId },
      "Database readiness check failed"
    );

    next(new ApiError(503, "Database is unavailable"));
  }
});

// Temporary test route
app.get("/test-error", (req, res, next) => {
  next(new ApiError(404, "Project not found"));
});


app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/projects/:projectId/tasks", taskRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", alltasksRoute);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/teams", teamRoutes);



// Centralized error handler
app.use(errorHandler);

export default app;