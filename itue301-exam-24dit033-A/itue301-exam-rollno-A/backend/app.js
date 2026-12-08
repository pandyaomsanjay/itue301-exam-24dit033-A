const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandlers');

const app = express();

app.use(requestLogger);                       // 1. global logger
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', exposedHeaders: ['X-Cache'] }));
app.use(express.json());                      // 2. body parser

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));

app.use(notFound);                            // 3. 404
app.use(errorHandler);                        // 4. global error handler (last)

module.exports = app;
