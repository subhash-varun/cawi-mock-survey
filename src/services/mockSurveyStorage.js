import { DEFAULT_DEV_API_URL } from '../utils/constants';
import { getSurveySummaries } from '../data/surveyDefinitions';

const STORAGE_KEY = 'cawi_mock_surveys_v1';
const SETTINGS_KEY = 'cawi_mock_settings_v1';

const LEGACY_SURVEYS = [
  {
    id: 'mock-001',
    title: 'Consumer Technology & Smart Device Ownership Study',
    description: 'A 10-minute consumer attitudes survey measuring IoT, smart wearable, and home automation adoption.',
    status: 'active',
    estimatedLoi: 10,
    targetAudience: 'General Population (Age 18-65)',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-002',
    title: 'Enterprise Cloud Architecture & DevOps Benchmarking',
    description: 'A B2B survey assessing multi-cloud deployment trends, containerization, and platform engineering budgets.',
    status: 'active',
    estimatedLoi: 15,
    targetAudience: 'IT Decision Makers & Technical Leads',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'mock-003',
    title: 'Automotive Electric Vehicle (EV) Transition Survey',
    description: 'Consumer perception research exploring battery range anxiety, public charging infrastructure, and brand affinity.',
    status: 'active',
    estimatedLoi: 8,
    targetAudience: 'Vehicle Owners & Prospective Buyers',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

// Existing hand-written surveys + all configuration-driven definitions.
// New definition-based surveys are merged into an existing localStorage list
// on read so returning users automatically see newly added surveys.
const DEFAULT_SURVEYS = [...LEGACY_SURVEYS, ...getSurveySummaries()];

const mergeDefaultSurveys = (surveys) => {
  const existingIds = new Set(surveys.map((s) => s.id));
  const missing = DEFAULT_SURVEYS.filter((s) => !existingIds.has(s.id));
  if (missing.length === 0) return surveys;
  const merged = [...surveys, ...missing];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch (_) {}
  return merged;
};

export const getMockSurveys = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SURVEYS));
      return DEFAULT_SURVEYS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? mergeDefaultSurveys(parsed) : DEFAULT_SURVEYS;
  } catch (err) {
    console.error('Failed to read mock surveys from localStorage:', err);
    return DEFAULT_SURVEYS;
  }
};

export const getMockSurveyById = (id) => {
  const surveys = getMockSurveys();
  return surveys.find((s) => s.id.toLowerCase() === (id || '').toLowerCase()) || null;
};

export const createMockSurvey = ({ id, title, description, status = 'active', estimatedLoi = 10, targetAudience = 'General Population' }) => {
  const surveys = getMockSurveys();
  const slug = (id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')).trim();

  if (surveys.some((s) => s.id === slug)) {
    throw new Error(`A mock survey with ID "${slug}" already exists.`);
  }

  const newSurvey = {
    id: slug,
    title: title.trim(),
    description: (description || 'A mock CAWI research questionnaire.').trim(),
    status,
    estimatedLoi: Number(estimatedLoi) || 10,
    targetAudience: (targetAudience || 'General Population').trim(),
    createdAt: new Date().toISOString(),
  };

  const updated = [newSurvey, ...surveys];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return newSurvey;
};

export const updateMockSurvey = (id, updates) => {
  const surveys = getMockSurveys();
  const index = surveys.findIndex((s) => s.id === id);
  if (index === -1) {
    throw new Error(`Mock survey "${id}" not found.`);
  }

  surveys[index] = { ...surveys[index], ...updates };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));
  return surveys[index];
};

export const deleteMockSurvey = (id) => {
  const surveys = getMockSurveys();
  const filtered = surveys.filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
};

export const getAppSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : { devApiUrl: DEFAULT_DEV_API_URL };
  } catch {
    return { devApiUrl: DEFAULT_DEV_API_URL };
  }
};

export const saveAppSettings = (settings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  try {
    window.dispatchEvent(new CustomEvent('cawi:settings-changed', { detail: settings }));
  } catch (_) {}
};
