import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import emailService from '../utils/emailService';

export class RegisterController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  static async register(req: Request, res: Response): Promise<Response> {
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
      const existingUser = await User.findOne({ email: email.toLowerCase() });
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
      const userData: Partial<IUser> = {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: role || 'buyer',
        phone: phone?.trim(),
        address: address?.trim()
      };

      const user = new User(userData);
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

      const tokenOptions: SignOptions = { 
        expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn']
      };
      const refreshTokenOptions: SignOptions = { 
        expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as jwt.SignOptions['expiresIn']
      };

      const accessToken = jwt.sign(
        { userId: user._id },
        jwtSecret as string,
        tokenOptions
      );

      const refreshToken = jwt.sign(
        { userId: user._id },
        jwtRefreshSecret as string,
        refreshTokenOptions
      );

      // Save refresh token to user
      user.refreshToken = refreshToken;
      await user.save();

      // Send welcome email (don't wait for it to complete)
      emailService.sendWelcomeEmail(user.email, user.name).catch(error => {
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

    } catch (error: any) {
      console.error('Registration error:', error);

      // Handle mongoose validation errors
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map((err: any) => err.message);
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
