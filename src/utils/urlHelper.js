import {
  DEFAULT_DEV_API_URL,
  DISALLOWED_PROD_HOSTS,
  ALLOWED_DEV_HOSTS,
  EXTRA_ALLOWED_HOSTS,
  ALLOW_PROD_TRAFFIC,
  normalizeHost,
} from './constants';

/**
 * Validates that an API URL is safe to use for Dev/Testing.
 *
 * Rules (in order):
 *  1. Explicitly allowed hosts (built-in Dev hosts + user-supplied extraHosts)
 *     are always accepted — this lets callers point at localhost, tunnels,
 *     LAN IPs, or self-hosted Dev backends.
 *  2. Live production LynkSample hosts are blocked unless they were explicitly
 *     allowlisted above (so dev-api.lynksample.com passes, api.lynksample.com does not).
 */
export const validateDevApiOrigin = (rawUrl, { extraHosts = [] } = {}) => {
  try {
    const url = new URL(rawUrl || DEFAULT_DEV_API_URL);
    const hostname = url.hostname.toLowerCase();

    const allowedHosts = [...EXTRA_ALLOWED_HOSTS, ...extraHosts.map(normalizeHost)];

    const isExplicitlyAllowed =
      ALLOWED_DEV_HOSTS.some(
        (devHost) => hostname === devHost || hostname.endsWith(`.${devHost}`)
      ) ||
      allowedHosts.some(
        (host) => host && (hostname === host || hostname.endsWith(`.${host}`))
      );

    const isProductionHost = DISALLOWED_PROD_HOSTS.some(
      (prodHost) => hostname === prodHost || hostname.endsWith(`.${prodHost}`)
    );

    if (isProductionHost && !isExplicitlyAllowed && !ALLOW_PROD_TRAFFIC) {
      return {
        valid: false,
        isProduction: true,
        error: `Security constraint violated: "${hostname}" is a live production origin. Only LynkSample Dev environments are permitted.`,
      };
    }

    return {
      valid: true,
      origin: url.origin,
      isProduction: isProductionHost,
    };
  } catch (err) {
    return {
      valid: false,
      isProduction: false,
      error: `Invalid URL format: ${err.message}`,
    };
  }
};

/**
 * Extracts and normalizes incoming respondent context from query parameters.
 * Supports standard LynkSample macro variables as well as common vendor query keys.
 */
export const extractRespondentContext = (searchParams) => {
  const params = {};
  for (const [k, v] of searchParams.entries()) {
    params[k] = v;
  }

  // Respondent UID parameter candidates in order of priority:
  // LynkSample standard: uid
  // WebSamp client standard: resp
  // Other vendor standards: srid, id, respid, respondent_id, participant_id
  const uidCandidateKeys = ['uid', 'resp', 'srid', 'id', 'respid', 'respondent_id', 'participant_id'];
  let detectedUid = null;
  let uidParamKey = null;

  for (const key of uidCandidateKeys) {
    const val = searchParams.get(key);
    if (val && val.trim().length > 0) {
      detectedUid = val.trim();
      uidParamKey = key;
      break;
    }
  }

  // Allocation / Link ID candidates:
  const allocCandidateKeys = ['allocId', 'allocationId', 'linkId', 'id', 'psCode', 'surveyId'];
  let detectedAllocId = null;
  let allocParamKey = null;

  for (const key of allocCandidateKeys) {
    // Skip if this parameter was already matched as the respondent UID
    if (key === uidParamKey) continue;
    const val = searchParams.get(key);
    if (val && val.trim().length > 0) {
      detectedAllocId = val.trim();
      allocParamKey = key;
      break;
    }
  }

  const isTestFlag =
    searchParams.get('isTest') === 'true' ||
    searchParams.get('test') === 'true' ||
    searchParams.get('test') === '1';

  return {
    rawParams: params,
    uid: detectedUid,
    uidParamKey,
    allocId: detectedAllocId,
    allocParamKey,
    surveyId: searchParams.get('surveyId') || null,
    isTest: isTestFlag,
    hasValidUid: Boolean(detectedUid && detectedUid.length > 0),
  };
};

/**
 * Generates the external survey URL template suitable for pasting into LynkSample
 * project creation or TargetGroup configuration.
 */
export const buildSurveyTemplateUrl = (surveyId, macroType = '[UID]', origin = window.location.origin) => {
  const baseUrl = `${origin.replace(/\/+$/, '')}/survey/${surveyId}`;
  if (macroType === '[UID]') {
    return `${baseUrl}?uid=[UID]`;
  }
  if (macroType === '[XXXX]') {
    return `${baseUrl}?resp=[XXXX]`;
  }
  if (macroType === '[RESPONDENT_ID]') {
    return `${baseUrl}?respid=[RESPONDENT_ID]`;
  }
  return `${baseUrl}?uid=[UID]`;
};

/**
 * Constructs the LynkSample callback endpoint URL for a given outcome and respondent UID.
 */
export const buildCallbackUrl = (outcomePath, uid, devApiUrl = DEFAULT_DEV_API_URL, extraParams = {}) => {
  const originValidation = validateDevApiOrigin(devApiUrl);
  const base = originValidation.valid ? originValidation.origin : DEFAULT_DEV_API_URL;
  const cleanPath = outcomePath.startsWith('/') ? outcomePath : `/${outcomePath}`;

  const url = new URL(`${base}${cleanPath}`);
  url.searchParams.set('uid', uid);

  // Optional extra parameters if present (e.g. surveyId)
  if (extraParams.surveyId) {
    url.searchParams.set('surveyId', extraParams.surveyId);
  }

  return url.toString();
};
