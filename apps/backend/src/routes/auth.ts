import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimit';
import * as authController from '../controllers/authController';

const router = Router();

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/verify-otp', authLimiter, authController.verifyOtp);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

export default router;
