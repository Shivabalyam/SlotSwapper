import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import Event, { EVENT_STATUS } from '../models/Event.js';
import SwapRequest, { REQUEST_STATUS } from '../models/SwapRequest.js';

export async function createSwapRequest(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { mySlotId, theirSlotId } = req.body;

  if (mySlotId === theirSlotId) return res.status(400).json({ message: 'Slots must be different' });

  const mySlot = await Event.findById(mySlotId);
  const theirSlot = await Event.findById(theirSlotId);
  if (!mySlot || !theirSlot) return res.status(404).json({ message: 'Slot not found' });
  if (String(mySlot.owner) !== req.user.id) return res.status(403).json({ message: 'mySlot must belong to requester' });
  if (String(theirSlot.owner) === req.user.id) return res.status(400).json({ message: 'Cannot request your own slot' });
  if (mySlot.status !== EVENT_STATUS.SWAPPABLE || theirSlot.status !== EVENT_STATUS.SWAPPABLE) {
    return res.status(400).json({ message: 'Both slots must be SWAPPABLE' });
  }

  mySlot.status = EVENT_STATUS.SWAP_PENDING;
  theirSlot.status = EVENT_STATUS.SWAP_PENDING;
  await mySlot.save();
  await theirSlot.save();

  const request = await SwapRequest.create({
    requester: req.user.id,
    responder: theirSlot.owner,
    mySlot: mySlot._id,
    theirSlot: theirSlot._id,
    status: REQUEST_STATUS.PENDING
  });

  res.status(201).json(request);
}

export async function listRequests(req, res) {
  const userId = req.user.id;
  const incoming = await SwapRequest.find({ responder: userId }).populate('mySlot theirSlot');
  const outgoing = await SwapRequest.find({ requester: userId }).populate('mySlot theirSlot');
  res.json({ incoming, outgoing });
}

export async function respondToSwap(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { requestId } = req.params;
  const { accept } = req.body;
  const sr = await SwapRequest.findById(requestId);
  if (!sr) return res.status(404).json({ message: 'Request not found' });
  if (String(sr.responder) !== req.user.id) return res.status(403).json({ message: 'Not your request to respond' });
  if (sr.status !== REQUEST_STATUS.PENDING) return res.status(400).json({ message: 'Request already resolved' });

  const mySlot = await Event.findById(sr.mySlot);
  const theirSlot = await Event.findById(sr.theirSlot);
  if (!mySlot || !theirSlot) return res.status(404).json({ message: 'Slot not found' });

  if (!accept) {
    sr.status = REQUEST_STATUS.REJECTED;
    await sr.save();
    mySlot.status = EVENT_STATUS.SWAPPABLE;
    theirSlot.status = EVENT_STATUS.SWAPPABLE;
    await mySlot.save();
    await theirSlot.save();
    return res.json({ ok: true, request: sr });
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    // Re-read inside the transaction to ensure fresh state
    const [txMySlot, txTheirSlot, txRequest] = await Promise.all([
      Event.findById(mySlot._id).session(session),
      Event.findById(theirSlot._id).session(session),
      SwapRequest.findById(sr._id).session(session)
    ]);

    if (!txMySlot || !txTheirSlot || !txRequest) throw new Error('Missing resources');
    if (txRequest.status !== REQUEST_STATUS.PENDING) throw new Error('Request not pending');
    if (txMySlot.status !== EVENT_STATUS.SWAP_PENDING || txTheirSlot.status !== EVENT_STATUS.SWAP_PENDING) {
      throw new Error('Slots not pending');
    }

    // Swap ownership
    const requesterId = String(txRequest.requester);
    const responderId = String(txRequest.responder);
    txMySlot.owner = responderId;
    txTheirSlot.owner = requesterId;
    txMySlot.status = EVENT_STATUS.BUSY;
    txTheirSlot.status = EVENT_STATUS.BUSY;
    txRequest.status = REQUEST_STATUS.ACCEPTED;

    await txMySlot.save({ session });
    await txTheirSlot.save({ session });
    await txRequest.save({ session });

    await session.commitTransaction();
    session.endSession();
    return res.json({ ok: true });
  } catch (e) {
    await session.abortTransaction();
    session.endSession();
    return res.status(409).json({ message: e.message || 'Swap failed' });
  }
}


