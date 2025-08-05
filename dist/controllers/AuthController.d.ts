import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare class AuthController {
    /**
     * User login
     * POST /api/auth/login
     */
    static login(req: Request, res: Response): Promise<Response>;
    /**
     * User logout
     * POST /api/auth/logout
     */
    static logout(req: AuthRequest, res: Response): Promise<Response>;
    /**
     * Get current user profile
     * GET /api/auth/me
     */
    static getMe(req: AuthRequest, res: Response): Promise<Response>;
    /**
     * Refresh access token
     * POST /api/auth/refresh-token
     */
    static refreshToken(req: Request, res: Response): Promise<Response>;
    /**
     * Change password
     * POST /api/auth/change-password
     */
    static changePassword(req: AuthRequest, res: Response): Promise<Response>;
    /**
     * Forgot password - send reset link
     * POST /api/auth/forgot-password
     */
    static forgotPassword(req: Request, res: Response): Promise<Response>;
    /**
     * Reset password using token
     * POST /api/auth/reset-password
     */
    static resetPassword(req: Request, res: Response): Promise<Response>;
}
//# sourceMappingURL=AuthController.d.ts.map