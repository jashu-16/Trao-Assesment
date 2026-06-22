import { Router } from 'express';
import {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  regenerateDay,
  addActivity,
  removeActivity,
  createTripValidation,
} from '../controllers/tripController';
import { protect } from '../middleware/auth';
import { aiLimiter } from '../middleware/rateLimiter';

const router = Router();

// All trip routes require authentication
router.use(protect);

router.get('/', getTrips);
router.post('/', aiLimiter, createTripValidation, createTrip);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

// Itinerary modifications
router.post('/:id/regenerate-day', aiLimiter, regenerateDay);
router.post('/:id/days/:day/activities', addActivity);
router.delete('/:id/days/:day/activities/:actId', removeActivity);

export default router;
