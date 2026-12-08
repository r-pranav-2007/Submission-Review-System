import mongoose from 'mongoose';
import { SUBMISSION_STATUSES } from './Submission.js';

export const AUDIT_ACTIONS = ['SUBMIT', 'RESUBMIT', 'APPROVE', 'REJECT', 'BLOCKED'];

// Append-only: every field is immutable once the entry has been written.
const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, enum: AUDIT_ACTIONS, required: true, immutable: true },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: true,
      immutable: true,
    },
    // null is allowed because a first submission has no previous status
    fromStatus: { type: String, enum: [...SUBMISSION_STATUSES, null], immutable: true },
    toStatus: { type: String, enum: [...SUBMISSION_STATUSES, null], immutable: true },
    message: { type: String, immutable: true },
    timestamp: { type: Date, default: Date.now, immutable: true },
  },
  { collection: 'audit_logs', versionKey: false }
);

auditLogSchema.index({ submission: 1, timestamp: 1 });

export default mongoose.model('AuditLog', auditLogSchema);
