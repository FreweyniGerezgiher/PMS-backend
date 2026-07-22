const helmet = require("helmet");

const securityHeadersMiddleware = helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
});

module.exports = securityHeadersMiddleware;
