import React, { useState } from 'react';
import { Copy, Check, ExternalLink, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { OUTCOMES, DEFAULT_DEV_API_URL, SAMPLE_START_URL, SAMPLE_CALLBACK_URL, SAMPLE_VENDOR_DESTINATION_URL, SAMPLE_RESPONDENT_UID } from '../utils/constants';

export default function IntegrationGuidePage() {
  const [copiedKey, setCopiedKey] = useState(null);

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const sampleMockUrl = `${window.location.origin}/survey/mock-001?uid=[UID]`;
  const sampleStartUrl = SAMPLE_START_URL;
  const devApiHost = new URL(DEFAULT_DEV_API_URL).hostname;

  return (
    <div style={{ maxWidth: 940, margin: '0 auto', padding: '24px 20px 80px' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0d3535', margin: '0 0 6px', letterSpacing: '-0.4px' }}>
          LynkSample CAWI Integration &amp; Testing Guide
        </h1>
        <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
          Step-by-step walkthrough for configuring LynkSample with this Mock CAWI Provider and testing WebSamp vendor redirects.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Step 1 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#0d3535', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>
              1
            </span>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f172a' }}>
              Create a CAWI Project in LynkSample Dev
            </h2>
          </div>

          <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.5, margin: '0 0 14px' }}>
            Open your LynkSample Dev environment (<a href={DEFAULT_DEV_API_URL} target="_blank" rel="noreferrer" style={{ color: '#0d9488', fontWeight: 600 }}>{devApiHost}</a> or your local frontend) and create a new CAWI research survey. Set the <strong>Hosting Type</strong> to <strong>Third-Party / CAWI</strong> and paste the Mock Survey URL as the <strong>Live Survey URL</strong>:
          </p>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}>
            <code style={{ fontFamily: 'monospace', color: '#0f766e', fontSize: 13, wordBreak: 'break-all' }}>
              {sampleMockUrl}
            </code>
            <button
              onClick={() => copyText(sampleMockUrl, 'mockUrl')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                borderRadius: 6,
                border: '1px solid #2e9fa5',
                background: copiedKey === 'mockUrl' ? '#10b981' : '#f0fdfa',
                color: copiedKey === 'mockUrl' ? '#ffffff' : '#0f766e',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {copiedKey === 'mockUrl' ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === 'mockUrl' ? 'Copied' : 'Copy URL'}</span>
            </button>
          </div>
        </div>

        {/* Step 2 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#0d3535', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>
              2
            </span>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f172a' }}>
              Assign WebSamp Vendor &amp; Configure Outcome Redirects
            </h2>
          </div>

          <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.5, margin: '0 0 14px' }}>
            In LynkSample's Target Group / Vendor Allocation tab, assign <strong>WebSamp</strong> as a panel supplier. Configure WebSamp's redirect URL templates for all four outcomes:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {OUTCOMES.slice(0, 4).map((o) => (
              <div
                key={o.key}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 6,
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <span style={{ fontWeight: 700, fontSize: 12, color: o.color, marginRight: 8 }}>
                    {o.label}:
                  </span>
                  <code style={{ fontFamily: 'monospace', fontSize: 12, color: '#334155' }}>
                    {o.vendorDestinationSample}
                  </code>
                </div>
                <button
                  onClick={() => copyText(o.vendorDestinationSample, o.key)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                  title="Copy URL template"
                >
                  {copiedKey === o.key ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#0d3535', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>
              3
            </span>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f172a' }}>
              Launch Respondent via LynkSample Start URL
            </h2>
          </div>

          <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.5, margin: '0 0 14px' }}>
            Always begin the test from LynkSample's generated <strong>Start URL</strong>, not by opening the mock survey directly. This ensures LynkSample records the session in MongoDB before redirecting into this mock survey:
          </p>

          <div style={{
            background: '#0f172a',
            color: '#38bdf8',
            fontFamily: 'monospace',
            fontSize: 12.5,
            padding: '12px 14px',
            borderRadius: 8,
            marginBottom: 12,
            wordBreak: 'break-all',
          }}>
            {sampleStartUrl}
          </div>

          <div style={{ fontSize: 12.5, color: '#64748b', lineHeight: 1.5 }}>
            LynkSample resolves the allocation, creates a session with status <code style={{ color: '#0f766e' }}>pending</code>, replaces the <code style={{ color: '#0f766e' }}>[UID]</code> macro with the actual respondent ID (<code style={{ color: '#0f766e' }}>{SAMPLE_RESPONDENT_UID}</code>), and redirects the browser into this Mock Provider.
          </div>
        </div>

        {/* Step 4 */}
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#0d3535', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>
              4
            </span>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f172a' }}>
              Verify End-to-End Callback and Vendor Redirect
            </h2>
          </div>

          <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.5, margin: '0 0 14px' }}>
            On the Mock Survey Page, click <strong>Complete</strong> (or Terminate, Quota Full, Security). Verify the browser follows this complete chain:
          </p>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: '16px',
            fontSize: 13,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: 11 }}>1. MOCK SURVEY</span>
              <span>Selects "Complete" outcome</span>
            </div>
            <div style={{ color: '#94a3b8', paddingLeft: 20 }}>↓ Native Browser Navigation</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: 11 }}>2. LYNKSAMPLE DEV</span>
              <code style={{ fontSize: 12 }}>{SAMPLE_CALLBACK_URL}</code>
            </div>
            <div style={{ color: '#94a3b8', paddingLeft: 20 }}>↓ HTTP 302 Direct Redirect</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: 11 }}>3. WEBSAMP VENDOR</span>
              <code style={{ fontSize: 12, color: '#059669', fontWeight: 700 }}>{SAMPLE_VENDOR_DESTINATION_URL}</code>
            </div>
          </div>

          <div style={{
            marginTop: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12.5,
            color: '#15803d',
            background: '#f0fdf4',
            padding: '10px 14px',
            borderRadius: 6,
            border: '1px solid #bbf7d0',
          }}>
            <CheckCircle2 size={16} />
            <span>
              <strong>Clean URL Verification:</strong> Notice that the final WebSamp URL contains <em>only</em> the <code style={{ color: '#047857' }}>srid</code> parameter with the actual respondent ID. No unwanted parameters (<code style={{ color: '#047857' }}>surveyId</code>, <code style={{ color: '#047857' }}>sig</code>, <code style={{ color: '#047857' }}>ts</code>, or extra <code style={{ color: '#047857' }}>uid</code>) are appended.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
