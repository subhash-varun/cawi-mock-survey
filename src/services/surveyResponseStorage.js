/**
 * Persists survey drafts and final submissions against a respondent session.
 *
 * Drafts are written on every answer change (keyed by survey + respondent UID)
 * so a respondent can leave and resume. Submissions are appended to a durable
 * log plus stored under the respondent's own key.
 */

const SUBMISSIONS_KEY = 'cawi_survey_submissions_v1';
const DRAFT_PREFIX = 'cawi_survey_draft_v1_';
const MAX_SUBMISSIONS = 500;

const sessionSuffix = (uid) => (uid && String(uid).trim() ? String(uid).trim() : 'anonymous');

const draftKey = (surveyId, uid) => `${DRAFT_PREFIX}${surveyId}_${sessionSuffix(uid)}`;
const submissionKey = (surveyId, uid) => `cawi_submission_${surveyId}_${sessionSuffix(uid)}`;

const safeParse = (raw, fallback) => {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const getDraftResponse = (surveyId, uid) => {
  try {
    const raw =
      sessionStorage.getItem(draftKey(surveyId, uid)) ||
      localStorage.getItem(draftKey(surveyId, uid));
    return safeParse(raw, null);
  } catch {
    return null;
  }
};

export const saveDraftResponse = ({ surveyId, uid, answers, currentIndex, expectedLanguage }) => {
  const record = {
    surveyId,
    uid: uid || null,
    expectedLanguage: expectedLanguage || null,
    answers: answers || {},
    currentIndex: currentIndex || 0,
    updatedAt: new Date().toISOString(),
  };
  try {
    const serialized = JSON.stringify(record);
    sessionStorage.setItem(draftKey(surveyId, uid), serialized);
    localStorage.setItem(draftKey(surveyId, uid), serialized);
  } catch (_) {}
  return record;
};

export const clearDraftResponse = (surveyId, uid) => {
  try {
    sessionStorage.removeItem(draftKey(surveyId, uid));
    localStorage.removeItem(draftKey(surveyId, uid));
  } catch (_) {}
};

export const saveSubmittedResponse = ({
  surveyId,
  surveyTitle,
  uid,
  answers,
  expectedLanguage,
}) => {
  const submission = {
    responseId: `resp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    surveyId,
    surveyTitle: surveyTitle || surveyId,
    uid: uid || null,
    expectedLanguage: expectedLanguage || null,
    answers: answers || {},
    answerCount: Object.keys(answers || {}).length,
    submittedAt: new Date().toISOString(),
  };

  try {
    const existing = safeParse(localStorage.getItem(SUBMISSIONS_KEY), []);
    const list = Array.isArray(existing) ? existing : [];
    list.unshift(submission);
    localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list.slice(0, MAX_SUBMISSIONS)));
    localStorage.setItem(submissionKey(surveyId, uid), JSON.stringify(submission));
    sessionStorage.setItem(`cawi_last_submission_${surveyId}`, JSON.stringify(submission));
  } catch (_) {}

  clearDraftResponse(surveyId, uid);
  return submission;
};

export const getSubmissions = () => {
  try {
    const list = safeParse(localStorage.getItem(SUBMISSIONS_KEY), []);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

export const getSubmissionForRespondent = (surveyId, uid) => {
  try {
    return safeParse(localStorage.getItem(submissionKey(surveyId, uid)), null);
  } catch {
    return null;
  }
};
