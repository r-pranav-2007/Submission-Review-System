import { Router } from 'express';
import {
  createSubmission,
  getAllSubmissions,
  getMySubmissions,
  getSubmissionById,
  resubmitSubmission,
  reviewSubmission,
} from '../controllers/submissionController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import validate from '../middleware/validate.js';
import {
  contentRules,
  idRules,
  reviewRules,
  statusFilterRules,
} from '../validators/submissionValidators.js';

const router = Router();
const contributor = authorize('CONTRIBUTOR');
const reviewer = authorize('REVIEWER');

router.use(protect);

router.post('/', contributor, contentRules, validate, createSubmission);
// Must stay above "/:id", which would otherwise match "my".
router.get('/my', contributor, statusFilterRules, validate, getMySubmissions);
router.get('/', reviewer, statusFilterRules, validate, getAllSubmissions);
// Owner-or-reviewer is checked in the controller.
router.get('/:id', idRules, validate, getSubmissionById);
router.patch('/:id/review', reviewer, idRules, reviewRules, validate, reviewSubmission);
router.put('/:id/resubmit', contributor, idRules, contentRules, validate, resubmitSubmission);

export default router;
