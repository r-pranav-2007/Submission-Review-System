import mongoose from 'mongoose';

export const SUBMISSION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];
export const MAX_RESUBMISSIONS = 2;

const historySchema = new mongoose.Schema(
  {
    version: Number,
    title: String,
    description: String,
    status: { type: String, enum: SUBMISSION_STATUSES },
    reviewComment: String,
    submittedAt: Date,
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    contributor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: SUBMISSION_STATUSES, default: 'PENDING' },
    resubmissionCount: { type: Number, default: 0, min: 0, max: MAX_RESUBMISSIONS },
    maxResubmissions: { type: Number, default: MAX_RESUBMISSIONS, immutable: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewComment: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
    history: [historySchema],
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

submissionSchema.virtual('remainingResubmissions').get(function () {
  return this.maxResubmissions - this.resubmissionCount;
});

submissionSchema.virtual('canResubmit').get(function () {
  return this.status === 'REJECTED' && this.resubmissionCount < this.maxResubmissions;
});

submissionSchema.index({ contributor: 1, createdAt: -1 });
submissionSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Submission', submissionSchema);
