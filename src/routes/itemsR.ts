import { Router } from 'express';
import { ItemController } from '../controllers/ItemControllerr';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', ItemController.getAllItems);
router.get('/category/:categoryId', ItemController.getItemsByCategory);
router.get('/:id', ItemController.getItemById);

// Protected routes (require authentication)
router.post('/', authenticate, ItemController.createItem);
router.put('/:id', authenticate, ItemController.updateItem);
router.delete('/:id', authenticate, ItemController.deleteItem);
router.post('/:id/sell/:userId', authenticate, ItemController.sellItem);
router.post('/:id/buy/:userId', authenticate, ItemController.buyItem);

export default router;