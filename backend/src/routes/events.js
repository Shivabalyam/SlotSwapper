import { Router } from 'express';
import { body, param } from 'express-validator';
import { authRequired } from '../middleware/auth.js';
import { createEvent, getMyEvents, updateEvent, deleteEvent, getSwappableSlots } from '../controllers/eventController.js';

const router = Router();

router.post(
  '/events',
  authRequired,
  [
    body('title').isString().notEmpty(),
    body('startTime').isISO8601(),
    body('endTime').isISO8601(),
    body('status').optional().isIn(['BUSY', 'SWAPPABLE', 'SWAP_PENDING'])
  ],
  createEvent
);

router.get('/events/me', authRequired, getMyEvents);

router.patch(
  '/events/:id',
  authRequired,
  [
    param('id').isMongoId(),
    body('title').optional().isString(),
    body('startTime').optional().isISO8601(),
    body('endTime').optional().isISO8601(),
    body('status').optional().isIn(['BUSY', 'SWAPPABLE', 'SWAP_PENDING'])
  ],
  updateEvent
);

router.delete('/events/:id', authRequired, [param('id').isMongoId()], deleteEvent);

router.get('/swappable-slots', authRequired, getSwappableSlots);

export default router;


