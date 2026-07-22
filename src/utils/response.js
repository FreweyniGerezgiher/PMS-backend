function ok(res, data = null, message = "Success", statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    error: null,
    statusCode,
    timestamp: new Date().toISOString()
  });
}

function fail(res, message = "Error", statusCode = 500, error = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    error,
    statusCode,
    timestamp: new Date().toISOString()
  });
}

module.exports = { ok, fail };
