const express = require('express');
const Hub = require('../models/Hub');
const cache = require('../utils/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs  (public, cached 60s; X-Cache: HIT | MISS)
router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }
    const hubs = await Hub.find().sort({ city: 1 }).lean();
    cache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, data: hubs });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/hubs/:id  (agent) toggles isOperational and invalidates cache
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(CACHE_KEY);
    res.status(200).json({ success: true, data: hub });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
