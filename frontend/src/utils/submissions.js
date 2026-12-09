export const MAX_RESUBMISSIONS = 2

export const STATUS_LABELS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

// The attempt currently on screen: 1 for the original, 2 and 3 for resubmissions.
export const currentVersion = (submission) => submission.resubmissionCount + 1

// The server refused for a reason the form cannot fix (stale, already reviewed,
// limit reached, gone): it answered, but not with per-field validation errors.
export const isFinalRejection = (error) =>
  Boolean(error.response) && !error.response.data?.errors
