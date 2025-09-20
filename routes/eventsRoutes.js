import express from 'express';
import { EVENTS } from '../constants/routeConstant.js';
import { createEvent, listEvents } from '../controllers/eventController.js';
import authenticate from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post(EVENTS.create, authenticate, authorizeRoles('admin'), createEvent);

router.get(EVENTS.list, listEvents);

export default router;
