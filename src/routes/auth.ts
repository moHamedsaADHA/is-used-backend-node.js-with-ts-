import { Router } from 'express';
import { RegisterController } from '../controllers/RegisterController';
import { AuthController } from '../controllers/AuthController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Authentication routes
router.post('/register', RegisterController.register);
router.post('/login', AuthController.login);
console.log('حمل اهو يبقي المشكله مش هنا');
router.post('/logout', authenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.getMe);
router.post('/refresh-token', AuthController.refreshToken);
router.post('/change-password', authenticate, AuthController.changePassword);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);

export default router;
