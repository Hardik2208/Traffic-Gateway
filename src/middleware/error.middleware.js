function errorMiddleware(
  err,
  req,
  res,
  next
) {

  console.error(
    '🔥 Unhandled Error'
  );

  console.error({
    message: err.message,
    stack: err.stack,
    trace_id: req.traceId,
    request_id: req.requestId
  });

  return res.status(500).json({

    success: false,

    message: 'Internal Server Error',

    request_id: req.requestId,

    trace_id: req.traceId
  });
}

module.exports = errorMiddleware;