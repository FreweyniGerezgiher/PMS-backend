const express = require("express");
const { health } = require("../controllers/healthController");
const v1Routes = require("./v1");

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [System]
 *     summary: Health check
 *     security: []
 *     responses:
 *       '200':
 *         $ref: '#/components/responses/Ok'
 */

const router = express.Router();

router.get("/health", health);
router.use("/api/v1", v1Routes);

module.exports = router;
