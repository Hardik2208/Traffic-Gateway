const { v4: uuidv4 } = require('uuid');

function tracingMiddleware(
  req,
  res,
  next
) {

  try {

    req.requestId = uuidv4();

    req.traceId = uuidv4();

    req.requestStartTime = Date.now();

    res.setHeader(
      'x-request-id',
      req.requestId
    );

    res.setHeader(
      'x-trace-id',
      req.traceId
    );

    next();

  } catch (err) {

    next(err);
  }
}

module.exports = tracingMiddleware;