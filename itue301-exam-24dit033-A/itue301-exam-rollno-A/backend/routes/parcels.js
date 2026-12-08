const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge } = require('../utils/charge');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () => `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

// POST /api/v1/parcels  (customer)
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge: calculateCharge(weightKg, serviceType), // client-sent charge is ignored
    });

    // Fire-and-forget background work: response is NOT delayed by the notification
    const customer = await Customer.findById(req.user.id).lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    res.status(201).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my  (customer)
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel  (owner only, only while 'booked')
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only parcels with status "booked" can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status  (agent) forward-only, one step at a time
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const current = FLOW.indexOf(parcel.status);
    if (current === -1) {
      return res.status(400).json({ success: false, message: `Parcel is ${parcel.status} and cannot be moved` });
    }
    // If body.status is provided it must be exactly the next step; otherwise advance automatically
    const next_ = req.body && req.body.status ? FLOW.indexOf(req.body.status) : current + 1;
    if (next_ !== current + 1 || next_ >= FLOW.length) {
      return res.status(400).json({
        success: false,
        message: current === FLOW.length - 1
          ? 'Parcel is already delivered'
          : `Invalid move. Next allowed status is "${FLOW[current + 1]}"`,
      });
    }
    parcel.status = FLOW[next_];
    await parcel.save();
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
