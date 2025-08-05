"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const RegisterController_1 = require("../controllers/RegisterController");
const AuthController_1 = require("../controllers/AuthController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Authentication routes
router.post('/register', RegisterController_1.RegisterController.register);
router.post('/login', AuthController_1.AuthController.login);
router.post('/logout', auth_1.authenticate, AuthController_1.AuthController.logout);
router.get('/me', auth_1.authenticate, AuthController_1.AuthController.getMe);
router.post('/refresh-token', AuthController_1.AuthController.refreshToken);
router.post('/change-password', auth_1.authenticate, AuthController_1.AuthController.changePassword);
router.post('/forgot-password', AuthController_1.AuthController.forgotPassword);
router.post('/reset-password', AuthController_1.AuthController.resetPassword);
exports.default = router;
//# sourceMappingURL=auth.js.map