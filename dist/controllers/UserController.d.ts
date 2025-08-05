import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare class UserController {
    /**
     * Create a new user
     * POST /api/users
     */
    static createUser(req: Request, res: Response): Promise<Response>;
    /**
     * Get all users
     * GET /api/users
     */
    static getAllUsers(req: Request, res: Response): Promise<Response>;
    /**
     * Get user by ID
     * GET /api/users/:id
     */
    static getUserById(req: Request, res: Response): Promise<Response>;
    /**
     * Update user
     * PUT /api/users/:id
     */
    static updateUser(req: AuthRequest, res: Response): Promise<Response>;
    /**
     * Delete user
     * DELETE /api/users/:id
     */
    static deleteUser(req: AuthRequest, res: Response): Promise<Response>;
    /**
     * Get items sold by user
     * GET /api/users/:id/sold-items
     */
    static getUserSoldItems(req: Request, res: Response): Promise<Response>;
    /**
     * Get items bought by user
     * GET /api/users/:id/bought-items
     */
    static getUserBoughtItems(req: Request, res: Response): Promise<Response>;
}
//# sourceMappingURL=UserController.d.ts.map