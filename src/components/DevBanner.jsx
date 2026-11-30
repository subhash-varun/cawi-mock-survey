import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { validateDevApiOrigin } from '../utils/urlHelper';

export default function DevBanner({ devApiUrl }) {
  const isProduction = validateDevApiOrigin(devApiUrl).isProduction;

  return (
    <div style={{
      background: 'linear-gradient(90deg, #0d3535 0%, #134e4e 100%)',
      color: '#e6fffa',
      padding: '8px 16px',
      fontSize: 12.5,
      fontWeight: 500,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid rgba(46, 159, 165, 0.3)',
      flexWrap: 'wrap',
      gap: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          background: '#f59e0b',
          color: '#78350f',
          padding: '2px 8px',
          borderRadius: 4,
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: '0.04em',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
        }}>
          <AlertTriangle size={12} />
          DEV TESTING ONLY
        </span>
        {isProduction && (
          <span style={{
            background: '#ef4444',
            color: '#ffffff',
            padding: '2px 8px',
            borderRadius: 4,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: '0.04em',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}>
            <AlertTriangle size={12} />
            PRODUCTION TRAFFIC ENABLED
          </span>
        )}
        <span>
          Standalone Mock CAWI Survey Provider — Simulating external survey respondent flows for LynkSample Dev.
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#99f6e4' }}>
        <ShieldCheck size={14} color="#2dd4bf" />
        <span>Target Dev API:</span>
        <code style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '2px 6px',
          borderRadius: 4,
          color: '#ffffff',
          fontFamily: 'monospace',
          fontSize: 11,
        }}>
          {devApiUrl}
        </code>
      </div>
    </div>
  );
}
