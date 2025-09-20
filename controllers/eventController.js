import { validationResult } from 'express-validator';
import Event from '../models/Event.js';

const createEvent = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // Destructure request body and rename variables for clarity
  const {
    title: eventName,
    description: eventDescription,
    location: eventLocation,
    date: eventDate,
    availableSeats: eventAvailableSeats,
    price: eventPrice,
  } = req.body;

  try {
    // Create a new event in the database
    const event = await Event.create({
      title: eventName,
      description: eventDescription,
      location: eventLocation,
      date: eventDate,
      availableSeats: eventAvailableSeats,
      price: eventPrice,
    });

    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
};

const listEvents = async (req, res, next) => {
  // Extract pagination parameters from query string with defaults
  const pageNumber = parseInt(req.query.page, 10) || 1;
  const pageSize = Math.min(parseInt(req.query.limit, 10) || 10, 100);
  const skip = (pageNumber - 1) * pageSize;

  try {
    // Fetch upcoming events sorted by date
    const events = await Event.find({ date: { $gte: new Date() } }) // Only future events
      .sort({ date: 1 }) // Sort ascending by date
      .skip(skip) // Skip previous pages
      .limit(pageSize) // Limit results per page
      .lean(); // Convert Mongoose documents to plain JS objects for efficiency

    // Get total number of upcoming events
    const total = await Event.countDocuments({ date: { $gte: new Date() } });

    res.json({ pageNumber, pageSize, total, events });
  } catch (err) {
    next(err);
  }
};

export { createEvent, listEvents };
