const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// Single shared instance used by routes and listeners
module.exports = new ParcelEvents();
