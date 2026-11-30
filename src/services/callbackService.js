import { buildCallbackUrl, validateDevApiOrigin } from '../utils/urlHelper';

/**
 * Executes a REAL browser navigation to the LynkSample callback endpoint.
 *
 * CRITICAL CONSTRAINT:
 * - Does NOT use fetch / AJAX.
 * - Does NOT simulate the final vendor redirect in the client.
 * - Navigates the actual browser window directly to LynkSample so LynkSample
 *   processes the callback, records the stats, checks vendor redirects, and
 *   returns its real HTTP 302 redirect to the vendor's outcome page.
 */
export const triggerBrowserCallback = ({ outcome, uid, devApiUrl, extraParams = {} }) => {
  if (!uid || typeof uid !== 'string' || uid.trim().length === 0) {
    throw new Error('Cannot trigger callback: Respondent UID is missing or empty.');
  }

  const originValidation = validateDevApiOrigin(devApiUrl);
  if (!originValidation.valid) {
    throw new Error(`Callback aborted due to security violation: ${originValidation.error}`);
  }

  const targetCallbackUrl = buildCallbackUrl(outcome.path, uid.trim(), devApiUrl, extraParams);

  // Informative debug record in sessionStorage for post-redirect auditing
  try {
    const auditRecord = {
      timestamp: new Date().toISOString(),
      outcome: outcome.key,
      outcomeLabel: outcome.label,
      uid: uid.trim(),
      callbackUrl: targetCallbackUrl,
      devApiUrl,
      extraParams,
    };
    sessionStorage.setItem('last_cawi_callback_dispatch', JSON.stringify(auditRecord));
  } catch (_) {}

  // Trigger full top-level browser navigation
  window.location.href = targetCallbackUrl;
};
