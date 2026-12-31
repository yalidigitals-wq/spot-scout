import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimit';
import * as reportController from '../controllers/reportController';

const router = Router();

router.get('/', authenticate, generalLimiter, reportController.listReports);
router.post('/', authenticate, generalLimiter, reportController.submitReport);
router.get('/:id', authenticate, generalLimiter, reportController.getReport);

export default router;
