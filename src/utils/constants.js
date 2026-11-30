// LynkSample Dev API Configuration & Security Boundaries
export const DEFAULT_DEV_API_URL =
  import.meta.env.VITE_LYNKSAMPLE_DEV_API_URL || 'https://dev-api.lynksample.com';

// WebSamp vendor status endpoint base used for sample destination URLs
export const WEBSAMP_STATUS_BASE_URL =
  import.meta.env.VITE_WEBSAMP_STATUS_BASE_URL || 'https://api.in.websamp.com/api/v1/status';

// Sample identifiers used in the integration guide examples
export const SAMPLE_ALLOCATION_ID =
  import.meta.env.VITE_SAMPLE_ALLOCATION_ID || '6af4b0c382af2c7854a1c734';
export const SAMPLE_RESPONDENT_UID = import.meta.env.VITE_SAMPLE_RESPONDENT_UID || '34983998';

export const SAMPLE_START_URL = `${DEFAULT_DEV_API_URL}/start?id=${SAMPLE_ALLOCATION_ID}&uid=${SAMPLE_RESPONDENT_UID}`;
export const SAMPLE_CALLBACK_URL = `${DEFAULT_DEV_API_URL}/api/callback/complete?uid=${SAMPLE_RESPONDENT_UID}`;
export const SAMPLE_VENDOR_DESTINATION_URL = `${WEBSAMP_STATUS_BASE_URL}/complete?srid=${SAMPLE_RESPONDENT_UID}`;

// Security: Disallow any production hostnames to prevent accidental test traffic on live projects
export const DISALLOWED_PROD_HOSTS = [
  'api.lynksample.com',
  'app.lynksample.com',
  'lynksample.com',
  'www.lynksample.com',
];

export const ALLOWED_DEV_HOSTS = [
  'dev-api.lynksample.com',
  'dev.lynksample.com',
  'localhost',
  '127.0.0.1',
];

export const normalizeHost = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split(':')[0];

const parseHostList = (raw) =>
  String(raw || '')
    .split(/[\s,]+/)
    .map(normalizeHost)
    .filter(Boolean);

// Build-time allowlist additions (e.g. tunnels, LAN hosts, self-hosted dev backends).
// Set as a comma/space separated list: VITE_EXTRA_ALLOWED_HOSTS="staging.example.com,10.0.0.5"
export const EXTRA_ALLOWED_HOSTS = parseHostList(import.meta.env.VITE_EXTRA_ALLOWED_HOSTS);

// Deliberate, build-time opt-in that lets callbacks target live production hosts.
// Defaults to false; must be explicitly enabled via VITE_ALLOW_PROD_TRAFFIC=true.
export const ALLOW_PROD_TRAFFIC =
  String(import.meta.env.VITE_ALLOW_PROD_TRAFFIC || '').toLowerCase() === 'true';

export const OUTCOMES = [
  {
    key: 'complete',
    label: 'Complete',
    badge: 'Success',
    color: '#10b981',
    bgColor: '#ecfdf5',
    borderColor: '#a7f3d0',
    path: '/api/callback/complete',
    description: 'Respondent successfully qualified and finished all survey sections.',
    vendorDestinationSample: `${WEBSAMP_STATUS_BASE_URL}/complete?srid={ID}`,
  },
  {
    key: 'terminate',
    label: 'Terminate / Screenout',
    badge: 'Disqualified',
    color: '#f97316',
    bgColor: '#fff7ed',
    borderColor: '#fed7aa',
    path: '/api/callback/terminate',
    description: 'Respondent screened out due to demographics, location, or disqualifying answers.',
    vendorDestinationSample: `${WEBSAMP_STATUS_BASE_URL}/terminate?srid={ID}`,
  },
  {
    key: 'quota',
    label: 'Quota Full',
    badge: 'Overquota',
    color: '#eab308',
    bgColor: '#fefce8',
    borderColor: '#fef08a',
    path: '/api/callback/quota',
    description: 'The target complete volume for the respondent demographic cell has already been fulfilled.',
    vendorDestinationSample: `${WEBSAMP_STATUS_BASE_URL}/quota?srid={ID}`,
  },
  {
    key: 'security',
    label: 'Security / Fraud',
    badge: 'Rejected',
    color: '#ef4444',
    bgColor: '#fef2f2',
    borderColor: '#fecaca',
    path: '/api/callback/security',
    description: 'Flagged for high bot probability, speeding, VPN/proxy, or duplicated device footprint.',
    vendorDestinationSample: `${WEBSAMP_STATUS_BASE_URL}/security?srid={ID}`,
  },
  {
    key: 'recontact',
    label: 'Recontact Link',
    badge: 'Optional',
    color: '#8b5cf6',
    bgColor: '#f5f3ff',
    borderColor: '#ddd6fe',
    path: '/api/callback/recontact',
    description: 'Signed longitudinal re-engagement callback produced by LynkSample recontact generator.',
    vendorDestinationSample: `${WEBSAMP_STATUS_BASE_URL}/complete?srid={ID}`,
  },
];
