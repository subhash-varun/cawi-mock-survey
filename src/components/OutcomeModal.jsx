import React from 'react';
import { AlertCircle, ArrowRight, ShieldAlert, CheckCircle2, X } from 'lucide-react';
import { buildCallbackUrl } from '../utils/urlHelper';

export default function OutcomeModal({
  isOpen,
  onClose,
  outcome,
  uid,
  devApiUrl,
  extraParams,
  onConfirm,
  isNavigating,
}) {
  if (!isOpen || !outcome) return null;

  const callbackUrl = uid ? buildCallbackUrl(outcome.path, uid, devApiUrl, extraParams) : '';

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: 16,
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: 12,
        maxWidth: 540,
        width: '100%',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '16px 20px',
          background: outcome.bgColor,
          borderBottom: `1px solid ${outcome.borderColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: outcome.color,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
            }}>
              ✓
            </span>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                Confirm Outcome: {outcome.label}
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Trigger outbound browser callback to LynkSample Dev
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isNavigating}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: isNavigating ? 'not-allowed' : 'pointer',
              color: '#64748b',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '20px' }}>
          <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.5, marginBottom: 16 }}>
            You are about to submit the mock survey with status <strong>{outcome.label}</strong>.
            The browser will now navigate directly to LynkSample Dev to process your session and redirect to the final vendor outcome page.
          </div>

          {/* Context Summary Cards */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: '12px 14px',
            marginBottom: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Respondent UID:</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0f172a' }}>
                {uid || '—'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Target Callback Path:</span>
              <span style={{ fontFamily: 'monospace', color: outcome.color, fontWeight: 700 }}>
                {outcome.path}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Expected Vendor Destination:</span>
              <span style={{ fontSize: 11, color: '#64748b', textAlign: 'right', maxWidth: 280, wordBreak: 'break-all' }}>
                {outcome.vendorDestinationSample.replace('{ID}', uid || '...') }
              </span>
            </div>
          </div>

          {/* Full Target Callback URL */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Full Browser Navigation URL:
            </div>
            <div style={{
              background: '#0f172a',
              color: '#38bdf8',
              fontFamily: 'monospace',
              fontSize: 12,
              padding: '10px 12px',
              borderRadius: 6,
              wordBreak: 'break-all',
              lineHeight: 1.4,
            }}>
              {callbackUrl}
            </div>
          </div>

          {/* Execution Note */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            padding: '10px 12px',
            borderRadius: 6,
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            fontSize: 12,
            color: '#166534',
          }}>
            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Native Browser 302 Flow:</strong> Clicking proceed navigates the browser directly via <code style={{ fontFamily: 'monospace' }}>window.location.href</code>. No AJAX simulation is used. LynkSample handles callback counting, quota updates, and the final vendor redirect.
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div style={{
          padding: '14px 20px',
          background: '#f8fafc',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 10,
        }}>
          <button
            onClick={onClose}
            disabled={isNavigating}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#475569',
              fontSize: 13,
              fontWeight: 600,
              cursor: isNavigating ? 'not-allowed' : 'pointer',
            }}
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={isNavigating || !uid}
            style={{
              padding: '8px 20px',
              borderRadius: 6,
              border: 'none',
              background: isNavigating ? '#94a3b8' : outcome.color,
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              cursor: isNavigating || !uid ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <span>{isNavigating ? 'Redirecting...' : 'Proceed with Callback'}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
