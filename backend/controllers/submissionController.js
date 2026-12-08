import Submission from '../models/Submission.js';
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
