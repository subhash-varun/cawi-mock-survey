import React from 'react';
import { ExternalLink, Database, HelpCircle, Layers } from 'lucide-react';
import { DEFAULT_DEV_API_URL } from '../utils/constants';

export default function Header({ activeTab, onTabChange, devApiUrl }) {
  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      padding: '0 24px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 40,
      boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
    }}>
      {/* Brand Identity */}
      <div
        onClick={() => onTabChange && onTabChange('dashboard')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: 'linear-gradient(135deg, #0d3535 0%, #2e9fa5 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: 16,
          boxShadow: '0 2px 6px rgba(13, 53, 53, 0.25)',
        }}>
          M
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', letterSpacing: '-0.3px' }}>
              Mock CAWI Provider
            </span>
            <span style={{
              fontSize: 10.5,
              fontWeight: 700,
              background: '#f1f5f9',
              color: '#475569',
              padding: '1px 6px',
              borderRadius: 4,
              border: '1px solid #cbd5e1',
            }}>
              v1.0
            </span>
          </div>
          <div style={{ fontSize: 11, color: '#64748b' }}>
            External Survey Simulation Gateway
          </div>
        </div>
      </div>

      {/* Navigation Pills */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={() => onTabChange && onTabChange('dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 6,
            border: activeTab === 'dashboard' ? '1px solid #2e9fa5' : '1px solid transparent',
            background: activeTab === 'dashboard' ? '#f0fdfa' : 'transparent',
            color: activeTab === 'dashboard' ? '#0f766e' : '#64748b',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Layers size={15} />
          <span>Surveys &amp; Setup</span>
        </button>

        <button
          onClick={() => onTabChange && onTabChange('guide')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 6,
            border: activeTab === 'guide' ? '1px solid #2e9fa5' : '1px solid transparent',
            background: activeTab === 'guide' ? '#f0fdfa' : 'transparent',
            color: activeTab === 'guide' ? '#0f766e' : '#64748b',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <HelpCircle size={15} />
          <span>Integration Guide</span>
        </button>

        <a
          href={devApiUrl || DEFAULT_DEV_API_URL}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 6,
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            color: '#334155',
            fontSize: 13,
            fontWeight: 600,
            textDecoration: 'none',
            marginLeft: 8,
          }}
        >
          <span>LynkSample Dev</span>
          <ExternalLink size={13} color="#94a3b8" />
        </a>
      </nav>
    </header>
  );
}
