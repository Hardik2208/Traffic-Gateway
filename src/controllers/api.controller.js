const buildEvent =
  require('../utils/eventBuilder');

const {
  calculateLatency
} = require('../utils/latency');

const {
  sendLogEvent
} = require('../services/kafkaProducer.service');

async function processHandler(
  req,
  res,
  next
) {

  try {

    await new Promise(resolve =>
      setTimeout(resolve, 50)
    );

    const latency = calculateLatency(
      req.requestStartTime
    );

    const event = buildEvent(
      req,
      latency,
      200
    );

    await sendLogEvent(event);

    return res.status(200).json({

      success: true,

      message: 'Request processed',

      request_id: req.requestId,

      trace_id: req.traceId,

      latency_ms: latency
    });

  } catch (err) {

    console.error(
      '❌ Process handler failed'
    );

    console.error(err.message);

    next(err);
  }
}

module.exports = {
  processHandler
};