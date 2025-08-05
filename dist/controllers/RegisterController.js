"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterController = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const emailService_1 = __importDefault(require("../utils/emailService"));
class RegisterController {
    /**
     * Register a new user
     * POST /api/auth/register
     */
    static async register(req, res) {
        try {
            const { name, email, password, role, phone, address } = req.body;
            // Validate required fields
            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Name, email, and password are required'
                });
            }
            // Check if user already exists
            const existingUser = await User_1.default.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }
            // Validate password strength
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'Password must be at least 6 characters long'
                });
            }
            // Validate role
            const validRoles = ['buyer', 'seller', 'both'];
            if (role && !validRoles.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid role. Must be buyer, seller, or both'
                });
            }
            // Create new user
            const userData = {
                name: name.trim(),
                email: email.toLowerCase().trim(),
                password,
                role: role || 'buyer',
                phone: phone?.trim(),
                address: address?.trim()
            };
            const user = new User_1.default(userData);
            await user.save();
            // Generate JWT tokens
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
            // Save refresh token to user
            user.refreshToken = refreshToken;
            await user.save();
            // Send welcome email (don't wait for it to complete)
            emailService_1.default.sendWelcomeEmail(user.email, user.name).catch(error => {
                console.error('Failed to send welcome email:', error);
            });
            // Return success response
            return res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: {
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        phone: user.phone,
                        address: user.address,
                        avatar: user.avatar,
                        isEmailVerified: user.isEmailVerified,
                        createdAt: user.createdAt
                    },
                    tokens: {
                        accessToken,
                        refreshToken
                    }
                }
            });
        }
        catch (error) {
            console.error('Registration error:', error);
            // Handle mongoose validation errors
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    success: false,
                    message: 'Validation error',
                    errors
                });
            }
            // Handle duplicate key error
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: 'Email already exists'
                });
            }
            return res.status(500).json({
                success: false,
                message: 'Internal server error during registration'
            });
        }
    }
}
exports.RegisterController = RegisterController;
//# sourceMappingURL=RegisterController.js.map