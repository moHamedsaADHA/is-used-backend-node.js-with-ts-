"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const User_1 = __importDefault(require("../models/User"));
const emailService_1 = __importDefault(require("../utils/emailService"));
class AuthController {
    /**
     * User login
     * POST /api/auth/login
     */
    static async login(req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and password are required'
                });
            }
            // Find user and include password for comparison
            const user = await User_1.default.findOne({ email: email.toLowerCase() }).select('+password');
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }
            // Check password
            const isPasswordValid = await user.comparePassword(password);
            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }
            // Generate tokens
            const jwtSecret = process.env.JWT_SECRET;
            const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
            if (!jwtSecret || !jwtRefreshSecret) {
                return res.status(500).json({
                    success: false,
                    message: 'Server configuration error'
                });
            }
            const tokenOptions = {
                expiresIn: (process.env.JWT_EXPIRES_IN || '7d')
            };
            const refreshTokenOptions = {
                expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d')
            };
            const accessToken = jsonwebtoken_1.default.sign({ userId: user._id }, jwtSecret, tokenOptions);
            const refreshToken = jsonwebtoken_1.default.sign({ userId: user._id }, jwtRefreshSecret, refreshTokenOptions);
            // Save refresh token
            user.refreshToken = refreshToken;
            await user.save();
            return res.status(200).json({
                success: true,
                message: 'Login successful',
                data: {
                    user: user.toJSON(),
                    tokens: {
                        accessToken,
                        refreshToken
                    }
                }
            });
        }
        catch (error) {
            console.error('Login error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error during login'
            });
        }
    }
    /**
     * User logout
     * POST /api/auth/logout
     */
    static async logout(req, res) {
        try {
            if (req.user) {
                req.user.refreshToken = undefined;
                await req.user.save();
            }
            return res.status(200).json({
                success: true,
                message: 'Logged out successfully'
            });
        }
        catch (error) {
            console.error('Logout error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error during logout'
            });
        }
    }
    /**
     * Get current user profile
     * GET /api/auth/me
     */
    static async getMe(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not authenticated'
                });
            }
            return res.status(200).json({
                success: true,
                data: {
                    user: req.user.toJSON()
                }
            });
        }
        catch (error) {
            console.error('Get me error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Refresh access token
     * POST /api/auth/refresh-token
     */
    static async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    message: 'Refresh token is required'
                });
            }
            const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
            const jwtSecret = process.env.JWT_SECRET;
            if (!jwtRefreshSecret || !jwtSecret) {
                return res.status(500).json({
                    success: false,
                    message: 'Server configuration error'
                });
            }
            // Verify refresh token
            const decoded = jsonwebtoken_1.default.verify(refreshToken, jwtRefreshSecret);
            const user = await User_1.default.findById(decoded.userId);
            if (!user || user.refreshToken !== refreshToken) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid refresh token'
                });
            }
            // Generate new access token
            const tokenOptions = {
                expiresIn: (process.env.JWT_EXPIRES_IN || '7d')
            };
            const newAccessToken = jsonwebtoken_1.default.sign({ userId: user._id }, jwtSecret, tokenOptions);
            return res.status(200).json({
                success: true,
                data: {
                    accessToken: newAccessToken
                }
            });
        }
        catch (error) {
            console.error('Refresh token error:', error);
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid refresh token'
                });
            }
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Change password
     * POST /api/auth/change-password
     */
    static async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;
            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Current password and new password are required'
                });
            }
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User not authenticated'
                });
            }
            // Get user with password
            const user = await User_1.default.findById(req.user._id).select('+password');
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            // Verify current password
            const isCurrentPasswordValid = await user.comparePassword(currentPassword);
            if (!isCurrentPasswordValid) {
                return res.status(400).json({
                    success: false,
                    message: 'Current password is incorrect'
                });
            }
            // Validate new password
            if (newPassword.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must be at least 6 characters long'
                });
            }
            // Update password
            user.password = newPassword;
            await user.save();
            return res.status(200).json({
                success: true,
                message: 'Password changed successfully'
            });
        }
        catch (error) {
            console.error('Change password error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Forgot password - send reset link
     * POST /api/auth/forgot-password
     */
    static async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is required'
                });
            }
            const user = await User_1.default.findOne({ email: email.toLowerCase() });
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User with this email does not exist'
                });
            }
            // Generate reset token
            const resetToken = crypto_1.default.randomBytes(32).toString('hex');
            const resetTokenExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
            user.resetPasswordToken = resetToken;
            user.resetPasswordExpires = resetTokenExpires;
            await user.save();
            // Send password reset email
            const emailSent = await emailService_1.default.sendPasswordResetEmail(user.email, user.name, resetToken);
            if (!emailSent) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to send password reset email. Please try again.'
                });
            }
            return res.status(200).json({
                success: true,
                message: 'Password reset email sent successfully'
            });
        }
        catch (error) {
            console.error('Forgot password error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Reset password using token
     * POST /api/auth/reset-password
     */
    static async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;
            if (!token || !newPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Reset token and new password are required'
                });
            }
            // Find user with valid reset token
            const user = await User_1.default.findOne({
                resetPasswordToken: token,
                resetPasswordExpires: { $gt: new Date() }
            });
            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired reset token'
                });
            }
            // Validate new password
            if (newPassword.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'New password must be at least 6 characters long'
                });
            }
            // Update password and clear reset token
            user.password = newPassword;
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();
            return res.status(200).json({
                success: true,
                message: 'Password reset successfully'
            });
        }
        catch (error) {
            console.error('Reset password error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=AuthController.js.map