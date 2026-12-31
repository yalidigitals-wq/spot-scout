import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimit';
import * as spotController from '../controllers/spotController';

const router = Router();

router.get('/', optionalAuth, generalLimiter, spotController.listSpots);
router.get('/nearby', optionalAuth, generalLimiter, spotController.nearbySpots);
router.get('/:id', optionalAuth, generalLimiter, spotController.getSpot);
router.post('/', authenticate, spotController.createSpot);
router.get('/:id/crowd', optionalAuth, generalLimiter, spotController.getCrowd);

export default router;
