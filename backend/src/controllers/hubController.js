import { cache, HUBS_CACHE_KEY } from '../config/cache.js';
import { Hub } from '../models/Hub.js';

/**
 * GET /api/v1/hubs
 * Public: serves hubs from node-cache (60s TTL, X-Cache: HIT) or MongoDB (X-Cache: MISS).
 */
export async function getHubs(_req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs, 60);

    res.set('X-Cache', 'MISS');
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
 * Agent only: toggles isOperational and invalidates cached hubs key.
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

    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}
