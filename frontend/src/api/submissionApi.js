import api, { getErrorMessage } from './axios.js'

// Re-exported so the dashboards can import everything submission-related from one place.
export { getErrorMessage }

const statusParams = (status) => (status ? { params: { status } } : undefined)

export const createSubmission = (data) =>
  api.post('/submissions', data).then((response) => response.data.submission)

export const getMySubmissions = (status) =>
  api.get('/submissions/my', statusParams(status)).then((response) => response.data.submissions)

export const getAllSubmissions = (status) =>
  api.get('/submissions', statusParams(status)).then((response) => response.data.submissions)

export const getSubmission = (id) =>
  api.get(`/submissions/${id}`).then((response) => response.data.submission)

// `version` is the attempt the reviewer saw (resubmissionCount + 1); the backend
// answers 409 when the submission has been resubmitted since.
export const reviewSubmission = (id, { decision, comment, version }) =>
  api
    .patch(`/submissions/${id}/review`, { decision, comment, version })
    .then((response) => response.data.submission)

export const resubmitSubmission = (id, data) =>
  api.put(`/submissions/${id}/resubmit`, data).then((response) => response.data.submission)
