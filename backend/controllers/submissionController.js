import Submission, { MAX_RESUBMISSIONS } from '../models/Submission.js';
import asyncHandler from '../utils/asyncHandler.js';
import { logAction } from '../utils/audit.js';

const fail = (res, statusCode, message) => res.status(statusCode).json({ success: false, message });

const listSubmissions = async (res, filter, status, withContributor) => {
  const query = Submission.find(status ? { ...filter, status } : filter)
    .sort({ createdAt: -1 })
    .populate('reviewedBy', 'name');
  if (withContributor) query.populate('contributor', 'name email');

  const submissions = await query;
  res.json({ success: true, count: submissions.length, submissions });
};

export const createSubmission = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;

  const submission = await Submission.create({
    title,
    description,
    category: category || undefined,
    contributor: req.user.id,
    status: 'PENDING',
    resubmissionCount: 0,
    history: [{ version: 1, title, description, status: 'PENDING', submittedAt: new Date() }],
  });

  await logAction({
    action: 'SUBMIT',
    performedBy: req.user.id,
    submission: submission._id,
    toStatus: 'PENDING',
  });

  res.status(201).json({ success: true, submission });
});

export const getMySubmissions = asyncHandler(async (req, res) => {
  await listSubmissions(res, { contributor: req.user.id }, req.query.status, false);
});

export const getAllSubmissions = asyncHandler(async (req, res) => {
  await listSubmissions(res, {}, req.query.status, true);
});

export const getSubmissionById = asyncHandler(async (req, res) => {
  const submission = await Submission.findById(req.params.id)
    .populate('contributor', 'name email')
    .populate('reviewedBy', 'name');

  if (!submission) return fail(res, 404, 'Submission not found');

  const isOwner = submission.contributor?.id === req.user.id;
  if (req.user.role !== 'REVIEWER' && !isOwner) {
    return fail(res, 403, 'You can only view your own submissions');
  }

  res.json({ success: true, submission });
});

export const reviewSubmission = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { decision, comment, version } = req.body;
  const reviewComment = comment || null;
  const alreadyReviewed = 'Submission has already been reviewed';
  const outdated = 'Submission has changed since you loaded it, please refresh';
  // Without a version, the review applies to whatever attempt is current.
  const isOutdated = (doc) => version !== undefined && doc.resubmissionCount !== version - 1;

  const current = await Submission.findById(id);
  if (!current) return fail(res, 404, 'Submission not found');
  if (isOutdated(current)) return fail(res, 409, outdated);
  if (current.status !== 'PENDING') return fail(res, 400, alreadyReviewed);

  // history[n] is the attempt made after n resubmissions. Keeping the count in the
  // filter guarantees that this index still points at the latest attempt.
  // With a version, the filter pins the attempt the reviewer actually saw.
  const resubmissionCount = version !== undefined ? version - 1 : current.resubmissionCount;
  const submission = await Submission.findOneAndUpdate(
    { _id: id, status: 'PENDING', resubmissionCount },
    {
      $set: {
        status: decision,
        reviewedBy: req.user.id,
        reviewComment,
        reviewedAt: new Date(),
        [`history.${resubmissionCount}.status`]: decision,
        [`history.${resubmissionCount}.reviewComment`]: reviewComment,
      },
    },
    { returnDocument: 'after', runValidators: true }
  );

  if (!submission) {
    const latest = await Submission.findById(id);
    if (!latest) return fail(res, 404, 'Submission not found');
    return isOutdated(latest) ? fail(res, 409, outdated) : fail(res, 400, alreadyReviewed);
  }

  await logAction({
    action: decision === 'APPROVED' ? 'APPROVE' : 'REJECT',
    performedBy: req.user.id,
    submission: submission._id,
    fromStatus: 'PENDING',
    toStatus: decision,
    message: reviewComment ?? undefined,
  });

  res.json({ success: true, submission });
});

// Explains why the atomic resubmit matched nothing.
const rejectResubmit = async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  if (!submission) return fail(res, 404, 'Submission not found');
  if (!submission.contributor.equals(req.user.id)) {
    return fail(res, 403, 'You can only resubmit your own submissions');
  }
  if (submission.status !== 'REJECTED') {
    return fail(res, 400, 'Only rejected submissions can be resubmitted');
  }
  if (submission.resubmissionCount >= MAX_RESUBMISSIONS) {
    await logAction({
      action: 'BLOCKED',
      performedBy: req.user.id,
      submission: submission._id,
      fromStatus: 'REJECTED',
      toStatus: 'REJECTED',
      message: 'Resubmission limit reached',
    });
    return fail(res, 400, `Maximum resubmission limit reached (${MAX_RESUBMISSIONS})`);
  }
  return fail(res, 409, 'Submission was modified, please refresh');
};

export const resubmitSubmission = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, category } = req.body;

  const current = await Submission.findById(id);
  if (!current) return fail(res, 404, 'Submission not found');
  const count = current.resubmissionCount;

  // Ownership, status and the limit are all enforced by this single atomic filter.
  // $eq pins the count that was read, so the history version cannot go stale.
  const submission = await Submission.findOneAndUpdate(
    {
      _id: id,
      contributor: req.user.id,
      status: 'REJECTED',
      resubmissionCount: { $eq: count, $lt: MAX_RESUBMISSIONS },
    },
    {
      $set: {
        title,
        description,
        // An omitted category keeps the previous one; "" clears it.
        ...(category !== undefined && { category }),
        status: 'PENDING',
        reviewedBy: null,
        reviewComment: null,
        reviewedAt: null,
      },
      $inc: { resubmissionCount: 1 },
      $push: {
        history: {
          version: count + 2,
          title,
          description,
          status: 'PENDING',
          submittedAt: new Date(),
        },
      },
    },
    { returnDocument: 'after', runValidators: true }
  );

  if (!submission) return rejectResubmit(req, res);

  await logAction({
    action: 'RESUBMIT',
    performedBy: req.user.id,
    submission: submission._id,
    fromStatus: 'REJECTED',
    toStatus: 'PENDING',
  });

  res.json({ success: true, submission });
});
