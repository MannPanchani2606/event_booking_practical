import express from 'express';
import { BOOKINGS } from '../constants/routeConstant.js';
import {
  createBooking,
  cancelBookingById,
} from '../controllers/bookingController.js';
import authenticate from '../middleware/authMiddleware.js';

const router = express.Router();

router.post(BOOKINGS.create, authenticate, createBooking);

router.patch(BOOKINGS.cancel, authenticate, cancelBookingById);

export default router;
