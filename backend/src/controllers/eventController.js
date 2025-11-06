import { validationResult } from 'express-validator';
import Event, { EVENT_STATUS } from '../models/Event.js';

export async function createEvent(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { title, startTime, endTime, status } = req.body;
  const event = await Event.create({
    title,
    startTime,
    endTime,
    status: status || EVENT_STATUS.BUSY,
    owner: req.user.id
  });
  res.status(201).json(event);
}

export async function getMyEvents(req, res) {
  const events = await Event.find({ owner: req.user.id }).sort({ startTime: 1 });
  res.json(events);
}

export async function updateEvent(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { id } = req.params;
  const event = await Event.findOne({ _id: id, owner: req.user.id });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const updatable = ['title', 'startTime', 'endTime', 'status'];
  for (const key of updatable) {
    if (req.body[key] !== undefined) event[key] = req.body[key];
  }
  await event.save();
  res.json(event);
}

export async function deleteEvent(req, res) {
  const { id } = req.params;
  const event = await Event.findOneAndDelete({ _id: id, owner: req.user.id });
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ ok: true });
}

export async function getSwappableSlots(req, res) {
  const events = await Event.find({
    owner: { $ne: req.user.id },
    status: EVENT_STATUS.SWAPPABLE
  }).sort({ startTime: 1 });
  res.json(events);
}


