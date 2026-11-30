import React, { useState, useEffect } from 'react';
import {
  Plus,
  Copy,
  Check,
  ExternalLink,
  Play,
  Trash2,
  CheckCircle2,
  Layers,
  Settings,
  HelpCircle,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  getMockSurveys,
  createMockSurvey,
  deleteMockSurvey,
  updateMockSurvey,
  getAppSettings,
  saveAppSettings,
} from '../services/mockSurveyStorage';
import { buildSurveyTemplateUrl, validateDevApiOrigin } from '../utils/urlHelper';
import { DEFAULT_DEV_API_URL } from '../utils/constants';

export default function DashboardPage({ onNavigateToSurvey }) {
  const [surveys, setSurveys] = useState([]);
  const [copiedKey, setCopiedKey] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [macroFormat, setMacroFormat] = useState('[UID]');
  const [settings, setSettings] = useState(getAppSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [devApiInput, setDevApiInput] = useState(settings.devApiUrl || DEFAULT_DEV_API_URL);
  const [settingsError, setSettingsError] = useState(null);
  const devApiInputIsProduction = validateDevApiOrigin(devApiInput).isProduction;

  // Form State
  const [newId, setNewId] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLoi, setNewLoi] = useState('10');
  const [formError, setFormError] = useState(null);

  // Quick Start URL tester input
  const [startUrlInput, setStartUrlInput] = useState('');

  useEffect(() => {
    setSurveys(getMockSurveys());
  }, []);

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      if (!newTitle.trim()) {
        setFormError('Survey title is required.');
        return;
      }
      createMockSurvey({
        id: newId,
        title: newTitle,
        description: newDesc,
        estimatedLoi: newLoi,
      });
      setSurveys(getMockSurveys());
      setIsCreateOpen(false);
      setNewId('');
      setNewTitle('');
      setNewDesc('');
      setNewLoi('10');
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`Are you sure you want to delete mock survey "${title}"?`)) {
      deleteMockSurvey(id);
      setSurveys(getMockSurveys());
    }
  };

  const handleToggleStatus = (survey) => {
    const updated = updateMockSurvey(survey.id, {
      status: survey.status === 'active' ? 'inactive' : 'active',
    });
    setSurveys(getMockSurveys());
  };

  const handleSaveSettings = () => {
    setSettingsError(null);
    const validation = validateDevApiOrigin(devApiInput);
    if (!validation.valid) {
      setSettingsError(validation.error);
      return;
    }
    const newSettings = { ...settings, devApiUrl: validation.origin };
    saveAppSettings(newSettings);
    setSettings(newSettings);
    setSettingsOpen(false);
  };

  const handleOpenStartUrl = () => {
    if (!startUrlInput.trim()) return;
    try {
      const url = new URL(startUrlInput.trim());
      window.open(url.toString(), '_blank');
    } catch {
      alert('Please enter a valid HTTP/HTTPS Start URL generated from LynkSample.');
    }
  };

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 20px 60px' }}>
      {/* ── Page Intro Banner ── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: '24px',
        marginBottom: 24,
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0d3535', letterSpacing: '-0.4px' }}>
                Mock CAWI Provider Dashboard
              </h1>
              <span style={{
                background: '#ecfdf5',
                color: '#065f46',
                border: '1px solid #a7f3d0',
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 12,
              }}>
                Ready for LynkSample Dev
              </span>
            </div>
            <p style={{ margin: 0, color: '#64748b', fontSize: 13.5, maxWidth: 720, lineHeight: 1.5 }}>
              Create reusable mock survey URLs to test the complete respondent lifecycle (Complete, Terminate, Quota Full, and Security) without needing live external survey platforms.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setSettingsOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Settings size={15} />
              <span>Dev Settings</span>
            </button>

            <button
              onClick={() => setIsCreateOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                borderRadius: 8,
                border: 'none',
                background: '#0d3535',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(13, 53, 53, 0.2)',
              }}
            >
              <Plus size={16} />
              <span>Create Mock Survey</span>
            </button>
          </div>
        </div>

        {/* Workflow Steps Indicator */}
        <div style={{
          marginTop: 20,
          paddingTop: 16,
          borderTop: '1px solid #f1f5f9',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#f0fdfa', color: '#0d9488', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, border: '1px solid #99f6e4' }}>1</span>
            <span>Copy Mock Survey URL</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#f0fdfa', color: '#0d9488', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, border: '1px solid #99f6e4' }}>2</span>
            <span>Configure in LynkSample CAWI Project</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#f0fdfa', color: '#0d9488', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, border: '1px solid #99f6e4' }}>3</span>
            <span>Generate Respondent Start URL</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#f0fdfa', color: '#0d9488', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, border: '1px solid #99f6e4' }}>4</span>
            <span>Land Here &amp; Test Outcomes</span>
          </div>
        </div>
      </div>

      {/* ── Macro Format Selector & Quick Launcher ── */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}>
        {/* Macro Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
            URL Placeholder Macro:
          </span>
          <div style={{ display: 'flex', background: '#f1f5f9', padding: 2, borderRadius: 6 }}>
            {[
              { id: '[UID]', label: '?uid=[UID] (LynkSample Standard)' },
              { id: '[XXXX]', label: '?resp=[XXXX] (WebSamp Standard)' },
              { id: '[RESPONDENT_ID]', label: '?respid=[RESPONDENT_ID]' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMacroFormat(m.id)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 5,
                  border: 'none',
                  background: macroFormat === m.id ? '#ffffff' : 'transparent',
                  color: macroFormat === m.id ? '#0d3535' : '#64748b',
                  fontWeight: macroFormat === m.id ? 700 : 500,
                  fontSize: 12,
                  cursor: 'pointer',
                  boxShadow: macroFormat === m.id ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Start URL Opener */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 320, flex: 1, maxWidth: 520 }}>
          <input
            type="text"
            placeholder="Paste LynkSample Start URL (e.g. /start?id=...&uid=...)"
            value={startUrlInput}
            onChange={(e) => setStartUrlInput(e.target.value)}
            style={{
              flex: 1,
              padding: '7px 12px',
              fontSize: 12,
              borderRadius: 6,
              border: '1px solid #cbd5e1',
              fontFamily: 'monospace',
            }}
          />
          <button
            onClick={handleOpenStartUrl}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '7px 12px',
              borderRadius: 6,
              background: '#0f766e',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: 12,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Play size={13} />
            <span>Launch</span>
          </button>
        </div>
      </div>

      {/* ── Mock Surveys List ── */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        {surveys.map((survey) => {
          const templateUrl = buildSurveyTemplateUrl(survey.id, macroFormat);

          return (
            <div
              key={survey.id}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 10,
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
              }}
            >
              {/* Top Row: Meta and Actions */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{
                      fontFamily: 'monospace',
                      fontSize: 12,
                      fontWeight: 800,
                      background: '#f1f5f9',
                      color: '#0d3535',
                      padding: '2px 8px',
                      borderRadius: 4,
                      border: '1px solid #cbd5e1',
                    }}>
                      {survey.id}
                    </span>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1e293b' }}>
                      {survey.title}
                    </h3>
                    <span
                      onClick={() => handleToggleStatus(survey)}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '1px 8px',
                        borderRadius: 12,
                        cursor: 'pointer',
                        background: survey.status === 'active' ? '#dcfce7' : '#f1f5f9',
                        color: survey.status === 'active' ? '#15803d' : '#94a3b8',
                      }}
                      title="Click to toggle active state"
                    >
                      {survey.status === 'active' ? '● Active' : '○ Inactive'}
                    </span>
                  </div>

                  <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
                    {survey.description}
                  </p>

                  {(survey.category || survey.expectedLanguageLabel || survey.questionCount) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {survey.category && (
                        <span style={{ fontSize: 10.5, fontWeight: 700, background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                          {survey.category}
                        </span>
                      )}
                      {survey.expectedLanguageLabel && (
                        <span style={{ fontSize: 10.5, fontWeight: 700, background: '#f5f3ff', color: '#6d28d9', padding: '2px 8px', borderRadius: 10, border: '1px solid #ddd6fe' }}>
                          Language: {survey.expectedLanguageLabel}
                        </span>
                      )}
                      {typeof survey.questionCount === 'number' && (
                        <span style={{ fontSize: 10.5, fontWeight: 700, background: '#f0fdfa', color: '#0f766e', padding: '2px 8px', borderRadius: 10, border: '1px solid #99f6e4' }}>
                          {survey.questionCount} questions
                        </span>
                      )}
                      {typeof survey.openEndedCount === 'number' && (
                        <span style={{ fontSize: 10.5, fontWeight: 700, background: '#fff7ed', color: '#c2410c', padding: '2px 8px', borderRadius: 10, border: '1px solid #fed7aa' }}>
                          {survey.openEndedCount} open-ended
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    onClick={() => onNavigateToSurvey(survey.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '7px 12px',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#1e293b',
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <span>Open Survey View</span>
                    <ExternalLink size={13} color="#64748b" />
                  </button>

                  <button
                    onClick={() => handleDelete(survey.id, survey.title)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      padding: 6,
                    }}
                    title="Delete survey"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Bottom Row: Copyable URL Box */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', flexShrink: 0 }}>
                    CAWI Live URL:
                  </span>
                  <code style={{
                    fontFamily: 'monospace',
                    fontSize: 12.5,
                    color: '#0d9488',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {templateUrl}
                  </code>
                </div>

                <button
                  onClick={() => copyText(templateUrl, survey.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '5px 12px',
                    borderRadius: 6,
                    border: '1px solid #2e9fa5',
                    background: copiedKey === survey.id ? '#10b981' : '#f0fdfa',
                    color: copiedKey === survey.id ? '#ffffff' : '#0f766e',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all 0.15s ease',
                  }}
                >
                  {copiedKey === survey.id ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === survey.id ? 'Copied!' : 'Copy for LynkSample'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Create Mock Survey Modal ── */}
      {isCreateOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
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
            maxWidth: 480,
            width: '100%',
            overflow: 'hidden',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0d3535' }}>
                Create New Mock Survey
              </h3>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Generate an endpoint to test external CAWI respondent fielding
              </div>
            </div>

            <form onSubmit={handleCreate} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {formError && (
                <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, color: '#dc2626', fontSize: 12.5 }}>
                  {formError}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Survey Identifier (Slug / ID)
                </label>
                <input
                  type="text"
                  placeholder="e.g. mock-004 or tech-survey-2026"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, fontFamily: 'monospace' }}
                />
                <span style={{ fontSize: 11, color: '#94a3b8' }}>Leave blank to auto-generate from title.</span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Survey Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fintech Mobile App Adoption Study"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief description of the research objectives"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Estimated LOI (Length of Interview in Minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={newLoi}
                  onChange={(e) => setNewLoi(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 18px', borderRadius: 6, border: 'none', background: '#0d3535', color: '#ffffff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                  Create Survey
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Settings Modal ── */}
      {settingsOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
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
            maxWidth: 480,
            width: '100%',
            overflow: 'hidden',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0d3535' }}>
                LynkSample Dev Environment Settings
              </h3>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Configure the target LynkSample Dev backend for callback redirects
              </div>
            </div>

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {settingsError && (
                <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, color: '#dc2626', fontSize: 12.5 }}>
                  {settingsError}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  LynkSample Dev API URL
                </label>
                <input
                  type="text"
                  value={devApiInput}
                  onChange={(e) => setDevApiInput(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, fontFamily: 'monospace' }}
                />
                <span style={{ fontSize: 11, color: '#64748b', display: 'block', marginTop: 4 }}>
                  Default: <code style={{ color: '#0d9488' }}>{DEFAULT_DEV_API_URL}</code>. Any non-production host is allowed (localhost, LAN, tunnel), while live production domains remain blocked.
                </span>
                {devApiInputIsProduction && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    marginTop: 8,
                    padding: '8px 12px',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#b91c1c',
                  }}>
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    <div>
                      <strong>Production host in use.</strong> This build was compiled with
                      {' '}<code>VITE_ALLOW_PROD_TRAFFIC=true</code>, so live production
                      callbacks are permitted. Real respondent/outcome traffic may be recorded.
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  style={{ padding: '8px 18px', borderRadius: 6, border: 'none', background: '#0d3535', color: '#ffffff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
