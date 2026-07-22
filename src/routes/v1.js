const express = require("express");
const authRoutes = require("./authRoutes");
const timelineAliasRoutes = require("./timelineAliasRoutes");
const userRoutes = require("./userRoutes");
const projectRoutes = require("./projectRoutes");
const notificationRoutes = require("./notificationRoutes");
const activityLogRoutes = require("./activityLogRoutes");
const reportRoutes = require("./reportRoutes");
const rbacRoutes = require("./rbacRoutes");
const { authRateLimiter } = require("../middlewares/rateLimitMiddleware");

const router = express.Router();

router.use("/auth", authRateLimiter, authRoutes);
router.use("/", timelineAliasRoutes);
router.use("/users", userRoutes);
router.use("/projects", projectRoutes);
router.use("/notifications", notificationRoutes);
router.use("/activity-logs", activityLogRoutes);
router.use("/reports", reportRoutes);
router.use("/rbac", rbacRoutes);

module.exports = router;
