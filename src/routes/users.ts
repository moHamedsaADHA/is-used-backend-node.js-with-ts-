import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authenticate } from '../middleware/auth';

const router = Router();

// User management routes
router.post('/', UserController.createUser);
router.get('/', UserController.getAllUsers);
router.get('/:id', UserController.getUserById);
router.put('/:id', authenticate, UserController.updateUser);
router.delete('/:id', authenticate, UserController.deleteUser);

// User-specific item routes
router.get('/:id/sold-items', UserController.getUserSoldItems);
router.get('/:id/bought-items', UserController.getUserBoughtItems);

export default router;
