const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const apiRouter = require("./routes");
const {
  notFound,
  errorHandler
} = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins.includes("*") ? "*" : allowedOrigins
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "NMC Smart Civic API",
    health: "/api/v1/health"
  });
});

app.use("/api/v1", apiRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;