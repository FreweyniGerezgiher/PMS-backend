const express = require("express");
const path = require("path");
const routes = require("./routes");
const logger = require("./utils/logger");
const devBypass = require("./middlewares/devBypass");
const securityHeadersMiddleware = require("./middlewares/securityHeadersMiddleware");
const { apiRateLimiter } = require("./middlewares/rateLimitMiddleware");
const activityLoggerMiddleware = require("./middlewares/activityLoggerMiddleware");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");
const env = require("./config/env");

const app = express();
app.disable("x-powered-by");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (env.swaggerEnabled) {
	const { swaggerUi, swaggerSpec, swaggerUiOptions } = require("./docs/swagger");
	app.get("/openapi.json", (_req, res) => res.json(swaggerSpec));
	app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
}

app.use(securityHeadersMiddleware);
app.use("/api", apiRateLimiter);
app.use(logger.http);
app.use("/uploads", express.static(path.resolve(env.uploadDir)));
app.use(devBypass);
app.use(activityLoggerMiddleware);
app.use(routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
