import { validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

const createBooking = async (req, res, next) => {
  try {
    // Validate request body
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { eventId, seats } = req.body;
    const userId = req.user._id;

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // Fetch event inside transaction
      const event = await Event.findById(eventId).session(session);

      if (!event) {
        throw new Error('Event not found');
      }

      if (event.availableSeats < seats) {
        throw new Error('Not enough seats available');
      }

      // Reduce available seats and save inside transaction
      event.availableSeats -= seats;
      await event.save({ session });

      // Create booking document inside transaction
      const [booking] = await Booking.create(
        [
          {
            user: userId,
            event: event._id,
            seats,
          },
        ],
        { session }
      );

      await session.commitTransaction();
      session.endSession();

      return res.status(201).json({ booking });
    } catch (txErr) {
      await session.abortTransaction();
      session.endSession();

      // Fallback logic: try updating seats and creating booking without transaction
      const updatedEvent = await Event.findOneAndUpdate(
        { _id: eventId, availableSeats: { $gte: seats } },
        { $inc: { availableSeats: -seats } },
        { new: true }
      );

      if (!updatedEvent) {
        return res
          .status(400)
          .json({ message: 'Not enough seats or event not found' });
      }

      const booking = await Booking.create({
        user: userId,
        event: eventId,
        seats,
      });
      return res.status(201).json({ booking });
    }
  } catch (err) {
    next(err);
  }
};

const cancelBookingById = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id: bookingId } = req.params;
  const userId = req.user._id;

  try {
    // Fetch booking along with its associated event
    const booking = await Booking.findById(bookingId).populate('event');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (!booking.user.equals(userId)) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Already cancelled' });
    }

    // Start transaction for cancelling booking
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // Update booking status and increment available seats in event
      booking.status = 'cancelled';
      await booking.save({ session });

      booking.event.availableSeats += booking.seats;
      await booking.event.save({ session });

      await session.commitTransaction();
      session.endSession();

      return res.json({ message: 'Cancelled', booking });
    } catch (txErr) {
      await session.abortTransaction();
      session.endSession();

      booking.status = 'cancelled';

      await booking.save();

      await Event.findByIdAndUpdate(booking.event._id, {
        $inc: { availableSeats: booking.seats },
      });

      return res.json({ message: 'Cancelled', booking });
    }
  } catch (err) {
    next(err);
  }
};

export { createBooking, cancelBookingById };
