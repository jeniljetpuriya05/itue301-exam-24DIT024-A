import { Hub } from '../models/Hub.js';

/**
 * GET /api/v1/hubs
 * Public: lists all regional hubs.
 */
export async function getHubs(_req, res, next) {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/hubs/:id
 * Agent only: toggles a hub's isOperational boolean flag.
 */
export async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}
