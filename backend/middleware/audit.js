const AuditLog = require('../models/AuditLog');

const auditMiddleware = (req, res, next) => {
  // Capture the original send/json methods to read the response
  const originalJson = res.json;
  const originalSend = res.send;
  let responseBody;

  res.json = function (body) {
    responseBody = body;
    return originalJson.call(this, body);
  };

  res.send = function (body) {
    responseBody = body;
    return originalSend.call(this, body);
  };

  // When response finishes, write audit log asynchronously
  res.on('finish', async () => {
    // Only log if successful and it's a relevant operation
    if (res.statusCode >= 200 && res.statusCode < 300) {
      let action = 'read';
      if (req.method === 'POST') action = 'create';
      if (req.method === 'PUT' || req.method === 'PATCH') action = 'update';

      // For a read, the recordId might be in the params, or if multiple, we might skip or log general.
      // Assuming individual record access for simplicity, or taking from response.
      let recordId = req.params.id || (responseBody && responseBody._id);
      
      // If we don't have a recordId and it's a create, maybe it's in the responseBody
      
      if (recordId) {
        try {
          await AuditLog.create({
            userId: req.user._id,
            role: req.user.role,
            action: action,
            recordId: recordId,
            before: req.auditBeforeState || null,
            after: action === 'update' || action === 'create' ? responseBody : null,
          });
        } catch (err) {
          console.error('Audit Log failed:', err);
        }
      }
    }
  });

  next();
};

module.exports = auditMiddleware;
