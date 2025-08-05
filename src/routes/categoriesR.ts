import { Router } from 'express';
import { CategoryController } from '../controllers/CategoryControllerr';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', CategoryController.getAllCategories);
router.get('/:id', CategoryController.getCategoryById);
router.get('/:id/stats', CategoryController.getCategoryStats);

// Protected routes (require authentication)
router.post('/', authenticate, CategoryController.createCategory);
router.put('/:id', authenticate, CategoryController.updateCategory);
router.delete('/:id', authenticate, CategoryController.deleteCategory);

export default router;