const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action_type: { 
    type: String, 
    enum: ['REPLAN_TRIGGERED', 'AUTH_FAILURE', 'CRITICAL_ERROR', 'USER_LOGIN'], 
    required: true 
  },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  trip_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  details: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
