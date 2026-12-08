import AuditLog from '../models/AuditLog.js';

// Records an action. A logging failure is reported but never fails the request.
export const logAction = async ({
  action,
  performedBy,
  submission,
  fromStatus = null,
  toStatus = null,
  message,
} = {}) => {
  try {
    await AuditLog.create({ action, performedBy, submission, fromStatus, toStatus, message });
  } catch (error) {
    console.error(`Audit log failed (${action}, submission ${submission}): ${error.message}`);
  }
};
