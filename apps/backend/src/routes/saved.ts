import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimit';
import * as savedController from '../controllers/savedController';

const router = Router();

router.get('/', authenticate, generalLimiter, savedController.listSaved);
router.post('/:spotId', authenticate, generalLimiter, savedController.saveSpot);
router.delete('/:spotId', authenticate, generalLimiter, savedController.removeSaved);

export default router;
