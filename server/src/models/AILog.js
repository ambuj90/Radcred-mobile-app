const mongoose = require('mongoose');

const aiLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['budget', 'savings', 'debt', 'credit', 'loan', 'general']
  },
  request: {
    type: String
  },
  response: {
    type: mongoose.Schema.Types.Mixed
  },
  feedback: {
    helpful: Boolean,
    comment: String,
    submittedAt: Date
  }
}, { timestamps: true });

aiLogSchema.index({ userId: 1, createdAt: -1 });
aiLogSchema.index({ userId: 1, type: 1 });

const AILog = mongoose.model('AILog', aiLogSchema);

module.exports = AILog;
