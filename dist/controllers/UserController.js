"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const User_1 = __importDefault(require("../models/User"));
const Item_1 = __importDefault(require("../models/Item"));
class UserController {
    /**
     * Create a new user
     * POST /api/users
     */
    static async createUser(req, res) {
        try {
            const { name, email, password, role, phone, address } = req.body;
            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Name, email, and password are required'
                });
            }
            const existingUser = await User_1.default.findOne({ email: email.toLowerCase() });
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }
            const user = new User_1.default({
                name: name.trim(),
                email: email.toLowerCase().trim(),
                password,
                role: role || 'buyer',
                phone: phone?.trim(),
                address: address?.trim()
            });
            await user.save();
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: { user }
            });
        }
        catch (error) {
            console.error('Create user error:', error);
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    success: false,
                    message: 'Validation error',
                    errors
                });
            }
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Get all users
     * GET /api/users
     */
    static async getAllUsers(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const skip = (page - 1) * limit;
            const users = await User_1.default.find()
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 });
            const total = await User_1.default.countDocuments();
            return res.status(200).json({
                success: true,
                data: {
                    users,
                    pagination: {
                        current: page,
                        pages: Math.ceil(total / limit),
                        total
                    }
                }
            });
        }
        catch (error) {
            console.error('Get all users error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Get user by ID
     * GET /api/users/:id
     */
    static async getUserById(req, res) {
        try {
            const { id } = req.params;
            const user = await User_1.default.findById(id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            return res.status(200).json({
                success: true,
                data: { user }
            });
        }
        catch (error) {
            console.error('Get user by ID error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Update user
     * PUT /api/users/:id
     */
    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const { name, email, role, phone, address, avatar } = req.body;
            // Check if user exists
            const user = await User_1.default.findById(id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            // Check if user is updating their own profile or is admin
            if (req.user && req.user._id.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: 'You can only update your own profile'
                });
            }
            // Check if email is being changed and is unique
            if (email && email.toLowerCase() !== user.email) {
                const existingUser = await User_1.default.findOne({ email: email.toLowerCase() });
                if (existingUser) {
                    return res.status(409).json({
                        success: false,
                        message: 'Email already exists'
                    });
                }
            }
            // Update user fields
            if (name)
                user.name = name.trim();
            if (email)
                user.email = email.toLowerCase().trim();
            if (role && ['buyer', 'seller', 'both'].includes(role))
                user.role = role;
            if (phone !== undefined)
                user.phone = phone?.trim();
            if (address !== undefined)
                user.address = address?.trim();
            if (avatar !== undefined)
                user.avatar = avatar?.trim();
            await user.save();
            return res.status(200).json({
                success: true,
                message: 'User updated successfully',
                data: { user }
            });
        }
        catch (error) {
            console.error('Update user error:', error);
            if (error.name === 'ValidationError') {
                const errors = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    success: false,
                    message: 'Validation error',
                    errors
                });
            }
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Delete user
     * DELETE /api/users/:id
     */
    static async deleteUser(req, res) {
        try {
            const { id } = req.params;
            const user = await User_1.default.findById(id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            // Check if user is deleting their own account
            if (req.user && req.user._id.toString() !== id) {
                return res.status(403).json({
                    success: false,
                    message: 'You can only delete your own account'
                });
            }
            await User_1.default.findByIdAndDelete(id);
            return res.status(200).json({
                success: true,
                message: 'User deleted successfully'
            });
        }
        catch (error) {
            console.error('Delete user error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Get items sold by user
     * GET /api/users/:id/sold-items
     */
    static async getUserSoldItems(req, res) {
        try {
            const { id } = req.params;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const skip = (page - 1) * limit;
            const user = await User_1.default.findById(id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            const soldItems = await Item_1.default.find({ seller: id })
                .populate('category', 'name')
                .populate('buyer', 'name email')
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 });
            const total = await Item_1.default.countDocuments({ seller: id });
            return res.status(200).json({
                success: true,
                data: {
                    items: soldItems,
                    pagination: {
                        current: page,
                        pages: Math.ceil(total / limit),
                        total
                    }
                }
            });
        }
        catch (error) {
            console.error('Get user sold items error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
    /**
     * Get items bought by user
     * GET /api/users/:id/bought-items
     */
    static async getUserBoughtItems(req, res) {
        try {
            const { id } = req.params;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const skip = (page - 1) * limit;
            const user = await User_1.default.findById(id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            const boughtItems = await Item_1.default.find({ buyer: id })
                .populate('category', 'name')
                .populate('seller', 'name email')
                .skip(skip)
                .limit(limit)
                .sort({ updatedAt: -1 });
            const total = await Item_1.default.countDocuments({ buyer: id });
            return res.status(200).json({
                success: true,
                data: {
                    items: boughtItems,
                    pagination: {
                        current: page,
                        pages: Math.ceil(total / limit),
                        total
                    }
                }
            });
        }
        catch (error) {
            console.error('Get user bought items error:', error);
            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=UserController.js.map