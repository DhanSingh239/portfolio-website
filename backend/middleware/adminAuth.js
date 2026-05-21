function requireAdminAuth(req, res, next) {
  const adminApiKey = process.env.ADMIN_API_KEY;

  if (!adminApiKey) {
    return res.status(503).json({ error: 'Admin authentication is not configured' });
  }

  const authHeader = req.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const apiKey = req.get('x-admin-api-key') || bearerToken;

  if (apiKey !== adminApiKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}

module.exports = requireAdminAuth;
