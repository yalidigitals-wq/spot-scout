import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import { generalLimiter, voteLimiter } from '../middleware/rateLimit';
import * as voteController from '../controllers/voteController';

const router = Router();

router.get('/:spotId', optionalAuth, generalLimiter, voteController.getVotes);
router.post('/', authenticate, voteLimiter, voteController.submitVote);

export default router;
