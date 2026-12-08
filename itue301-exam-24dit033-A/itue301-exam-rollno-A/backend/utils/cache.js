const NodeCache = require('node-cache');

// 60-second TTL in-memory cache
module.exports = new NodeCache({ stdTTL: 60, checkperiod: 120 });
