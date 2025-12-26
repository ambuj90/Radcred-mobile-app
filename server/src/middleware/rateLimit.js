const requestCounts = new Map();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 100;

const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [key, data] of requestCounts.entries()) {
    if (now - data.windowStart > WINDOW_MS) {
      requestCounts.delete(key);
    }
  }
}, WINDOW_MS);

if (cleanupInterval.unref) {
  cleanupInterval.unref();
}

const rateLimit = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();

  let data = requestCounts.get(ip);

  if (!data || now - data.windowStart > WINDOW_MS) {
    data = { count: 1, windowStart: now };
    requestCounts.set(ip, data);
    return next();
  }

  data.count++;

  if (data.count > MAX_REQUESTS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - data.windowStart)) / 1000);
    res.set('Retry-After', retryAfter);
    return res.status(429).json({
      success: false,
      error: 'Too many requests. Please try again later.',
      retryAfter
    });
  }

  next();
};

module.exports = { rateLimit };
