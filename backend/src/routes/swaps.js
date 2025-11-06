import { Router } from 'express';
import { body, param } from 'express-validator';
import { authRequired } from '../middleware/auth.js';
import { createSwapRequest, listRequests, respondToSwap } from '../controllers/swapController.js';

const router = Router();

router.post(
  '/swap-request',
  authRequired,
  [body('mySlotId').isMongoId(), body('theirSlotId').isMongoId()],
  createSwapRequest
);

router.get('/requests', authRequired, listRequests);

router.post('/swap-response/:requestId', authRequired, [param('requestId').isMongoId(), body('accept').isBoolean()], respondToSwap);

export default router;


