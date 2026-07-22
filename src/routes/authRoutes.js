const express = require("express");
const authController = require("../controllers/authController");
const validateRequest = require("../middlewares/validateRequest");
const authMiddleware = require("../middlewares/authMiddleware");
const {
	registerSchema,
	loginSchema,
	refreshSchema,
	logoutSchema,
	forgotPasswordSchema,
	resetPasswordSchema,
	verifyEmailSchema
} = require("../validators/authValidator");

const router = express.Router();

/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Authentication & lifecycle
 *
 * /api/v1/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *       '400': { $ref: '#/components/responses/Fail' }
 *
 * /api/v1/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and obtain tokens
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *       '401': { $ref: '#/components/responses/Fail' }
 *
 * /api/v1/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshRequest'
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *       '401': { $ref: '#/components/responses/Fail' }
 *
 * /api/v1/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request a password reset token
 *     security: []
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *
 * /api/v1/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout (revoke refresh token + blacklist access token if supported)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LogoutRequest'
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *       '401': { $ref: '#/components/responses/Fail' }
 *
 * /api/v1/auth/logout-all:
 *   delete:
 *     tags: [Auth]
 *     summary: Logout from all devices
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *       '401': { $ref: '#/components/responses/Fail' }
 *
 * /api/v1/auth/verify-email:
 *   post:
 *     tags: [Auth]
 *     summary: Verify email using token (body)
 *     security: []
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *
 * /api/v1/auth/verify-email/{token}:
 *   post:
 *     tags: [Auth]
 *     summary: Verify email using token (path)
 *     security: []
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *
 * /api/v1/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password using token (body)
 *     security: []
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 *
 * /api/v1/auth/reset-password/{token}:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password using token (path)
 *     security: []
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       '200': { $ref: '#/components/responses/Ok' }
 */

function bindTokenParamToBody(req, _res, next) {
	req.body = req.body || {};
	if (req.params.token && !req.body.token) {
		req.body.token = req.params.token;
	}
	return next();
}

router.post("/register", validateRequest(registerSchema), authController.register);
router.post("/login", validateRequest(loginSchema), authController.login);
router.post("/refresh", validateRequest(refreshSchema), authController.refresh);
router.post("/forgot-password", validateRequest(forgotPasswordSchema), authController.forgotPassword);
router.post("/logout", authMiddleware, validateRequest(logoutSchema), authController.logout);
router.delete("/logout-all", authMiddleware, authController.logoutAll);

// Dual-mode endpoints -> support both body-based (API) and URL-token (email link) flows
router.post("/verify-email", validateRequest(verifyEmailSchema), authController.verifyEmail);
router.post("/reset-password", validateRequest(resetPasswordSchema), authController.resetPassword);
router.post("/verify-email/:token", bindTokenParamToBody, validateRequest(verifyEmailSchema), authController.verifyEmail);
router.post("/reset-password/:token", bindTokenParamToBody, validateRequest(resetPasswordSchema), authController.resetPassword);

module.exports = router;
