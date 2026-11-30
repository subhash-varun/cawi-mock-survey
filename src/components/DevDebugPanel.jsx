import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Copy, Check, Info, ShieldCheck, AlertCircle } from 'lucide-react';
import { OUTCOMES } from '../utils/constants';
import { buildCallbackUrl } from '../utils/urlHelper';

export default function DevDebugPanel({
  surveyId,
  context,
  devApiUrl,
  selectedOutcome,
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const currentCallbackUrl = context.uid && selectedOutcome
    ? buildCallbackUrl(selectedOutcome.path, context.uid, devApiUrl, { surveyId: context.surveyId })
    : null;

  return (
    <div style={{
      background: '#0f172a',
      borderRadius: 10,
      border: '1px solid #1e293b',
      color: '#e2e8f0',
      overflow: 'hidden',
      marginTop: 24,
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)',
    }}>
      {/* Drawer Toggle Header */}
      <div
        onClick={() => setIsExpanded((prev) => !prev)}
        style={{
          padding: '12px 16px',
          background: '#1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Terminal size={16} color="#38bdf8" />
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.02em', color: '#f8fafc' }}>
            Developer Integration Diagnostics
          </span>
          <span style={{
            fontSize: 10.5,
            fontWeight: 700,
            background: context.hasValidUid ? '#065f46' : '#991b1b',
            color: context.hasValidUid ? '#34d399' : '#fca5a5',
            padding: '1px 8px',
            borderRadius: 10,
          }}>
            {context.hasValidUid ? 'UID Verified' : 'Missing Respondent UID'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
          <span>{isExpanded ? 'Collapse' : 'Expand Details'}</span>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {isExpanded && (
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Key Context Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}>
            {/* Mock Survey ID */}
            <div style={{ background: '#1e293b', padding: '10px 12px', borderRadius: 6 }}>
              <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Mock Survey ID
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8', marginTop: 2, fontFamily: 'monospace' }}>
                {surveyId || '—'}
              </div>
            </div>

            {/* Respondent UID */}
            <div style={{
              background: '#1e293b',
              padding: '10px 12px',
              borderRadius: 6,
              border: context.hasValidUid ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid rgba(239, 68, 68, 0.4)',
            }}>
              <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Detected Respondent UID
              </div>
              <div style={{
                fontSize: 13,
                fontWeight: 700,
                color: context.hasValidUid ? '#34d399' : '#f87171',
                marginTop: 2,
                fontFamily: 'monospace',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span>{context.uid || 'None Detected'}</span>
                {context.uid && (
                  <button
                    onClick={() => copyToClipboard(context.uid, 'uid')}
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
                    title="Copy UID"
                  >
                    {copiedKey === 'uid' ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                  </button>
                )}
              </div>
            </div>

            {/* Allocation ID */}
            <div style={{ background: '#1e293b', padding: '10px 12px', borderRadius: 6 }}>
              <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Allocation / Link ID
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginTop: 2, fontFamily: 'monospace' }}>
                {context.allocId || '—'}
              </div>
            </div>

            {/* Target Dev API */}
            <div style={{ background: '#1e293b', padding: '10px 12px', borderRadius: 6 }}>
              <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Target LynkSample Dev Host
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', marginTop: 2, fontFamily: 'monospace' }}>
                {devApiUrl}
              </div>
            </div>
          </div>

          {/* Active / Preview Callback URL */}
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 4,
            }}>
              <span style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
                Resolved Callback Endpoint for {selectedOutcome?.label || 'Selected Outcome'}:
              </span>
              {currentCallbackUrl && (
                <button
                  onClick={() => copyToClipboard(currentCallbackUrl, 'callback')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#38bdf8',
                    cursor: 'pointer',
                    fontSize: 11,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  {copiedKey === 'callback' ? <Check size={12} color="#34d399" /> : <Copy size={12} />}
                  <span>{copiedKey === 'callback' ? 'Copied' : 'Copy Callback URL'}</span>
                </button>
              )}
            </div>

            <div style={{
              background: '#020617',
              border: '1px solid #1e293b',
              padding: '8px 12px',
              borderRadius: 6,
              fontFamily: 'monospace',
              fontSize: 11.5,
              color: currentCallbackUrl ? '#38bdf8' : '#64748b',
              wordBreak: 'break-all',
            }}>
              {currentCallbackUrl || 'Awaiting valid respondent UID to construct callback URL.'}
            </div>
          </div>

          {/* Incoming Parameters Inspector */}
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>
              Raw Query Parameters Received:
            </div>
            <div style={{
              background: '#020617',
              border: '1px solid #1e293b',
              padding: '8px 12px',
              borderRadius: 6,
              fontFamily: 'monospace',
              fontSize: 11,
              color: '#cbd5e1',
              maxHeight: 100,
              overflowY: 'auto',
            }}>
              {Object.keys(context.rawParams).length === 0 ? (
                <span style={{ color: '#64748b', fontStyle: 'italic' }}>
                  No query parameters detected in browser URL.
                </span>
              ) : (
                JSON.stringify(context.rawParams, null, 2)
              )}
            </div>
          </div>

          {/* Validation Advice */}
          {!context.hasValidUid && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              padding: '10px 12px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 6,
              fontSize: 12,
              color: '#fca5a5',
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Missing Respondent UID:</strong> LynkSample start redirect must pass a respondent identifier (e.g. <code style={{ color: '#ffffff' }}>?uid=12345</code> or <code style={{ color: '#ffffff' }}>?resp=12345</code>). When launching from LynkSample, ensure the live survey URL template configured in LynkSample includes <code style={{ color: '#ffffff' }}>[UID]</code> or <code style={{ color: '#ffffff' }}>[XXXX]</code>.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
