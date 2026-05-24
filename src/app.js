const express = require('express');

const tracingMiddleware =
  require('./middleware/tracing.middleware');

const errorMiddleware =
  require('./middleware/error.middleware');

const apiRoutes =
  require('./routes/api.routes');

const app = express();

app.use(express.json({
  limit: '1mb'
}));

app.use(tracingMiddleware);

app.use('/api', apiRoutes);

app.get('/', (req, res) => {

  return res.status(200).json({
    service: 'traffic-gateway',
    status: 'running'
  });
});

app.use(errorMiddleware);

module.exports = app;