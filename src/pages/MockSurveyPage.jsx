import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  Info,
  Clock,
  Sparkles,
  HelpCircle,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { getMockSurveyById, getAppSettings } from '../services/mockSurveyStorage';
import { extractRespondentContext } from '../utils/urlHelper';
import { OUTCOMES, DEFAULT_DEV_API_URL } from '../utils/constants';
import { triggerBrowserCallback } from '../services/callbackService';
import { getSurveyDefinition } from '../data/surveyDefinitions';
import OutcomeModal from '../components/OutcomeModal';
import DevDebugPanel from '../components/DevDebugPanel';
import SurveyRunner from '../components/SurveyRunner';

export default function MockSurveyPage({ surveyId, onBack }) {
  const definition = getSurveyDefinition(surveyId);
  const [survey, setSurvey] = useState(null);
  const [context, setContext] = useState(null);
  const [selectedOutcome, setSelectedOutcome] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [devApiUrl, setDevApiUrl] = useState(DEFAULT_DEV_API_URL);

  // Interactive mock survey questions (legacy surveys without a definition)
  const [q1Answer, setQ1Answer] = useState('tech_enthusiast');
  const [q2Answer, setQ2Answer] = useState('daily');
  const [q3Satisfaction, setQ3Satisfaction] = useState(9);
  const [q4OpenEnded, setQ4OpenEnded] = useState('');
  const [q5OpenEnded, setQ5OpenEnded] = useState('');

  useEffect(() => {
    const s = getMockSurveyById(surveyId) || getSurveyDefinition(surveyId);
    setSurvey(s);

    const searchParams = new URLSearchParams(window.location.search);
    const parsedContext = extractRespondentContext(searchParams);
    setContext(parsedContext);

    const appSettings = getAppSettings();
    if (appSettings?.devApiUrl) {
      setDevApiUrl(appSettings.devApiUrl);
    }
  }, [surveyId]);

  const handleSelectOutcome = (outcome) => {
    setErrorMessage(null);
    if (!context?.hasValidUid) {
      setErrorMessage(
        'Missing Respondent UID: This mock survey was opened without an incoming respondent identifier (e.g. ?uid=... or ?resp=...). In live fielding, LynkSample /start automatically passes the respondent UID. You can add ?uid=YOUR_TEST_ID to this URL to test manually.'
      );
      return;
    }
    setSelectedOutcome(outcome);
    setIsModalOpen(true);
  };

  const handleConfirmCallback = () => {
    if (!selectedOutcome || !context?.uid) return;
    setIsNavigating(true);
    try {
      triggerBrowserCallback({
        outcome: selectedOutcome,
        uid: context.uid,
        devApiUrl,
        extraParams: { surveyId: context.surveyId },
      });
    } catch (err) {
      setIsNavigating(false);
      setErrorMessage(err.message);
    }
  };

  // Configuration-driven surveys use the reusable multi-step renderer.
  if (definition) {
    return (
      <SurveyRunner
        survey={survey || definition}
        definition={definition}
        context={context}
        devApiUrl={devApiUrl}
        onBack={onBack}
      />
    );
  }

  if (!survey) {
    return (
      <div style={{ maxWidth: 640, margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <div style={{ background: '#ffffff', padding: 32, borderRadius: 12, border: '1px solid #e2e8f0' }}>
          <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>
            Mock Survey Not Found
          </h2>
          <p style={{ color: '#64748b', fontSize: 13, marginBottom: 20 }}>
            No mock survey with ID <code style={{ fontFamily: 'monospace', fontWeight: 700 }}>{surveyId}</code> exists in this environment.
          </p>
          <button
            onClick={onBack}
            style={{
              padding: '8px 18px',
              borderRadius: 6,
              background: '#0d3535',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ← Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto', padding: '24px 20px 80px' }}>
      {/* ── Top Bar / Back navigation ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <ArrowLeft size={15} />
          <span>Back to Mock Provider Dashboard</span>
        </button>

        <span style={{ fontSize: 12, color: '#94a3b8', fontFamily: 'monospace' }}>
          Survey ID: <strong>{survey.id}</strong>
        </span>
      </div>

      {/* ── Survey Container ── */}
      <div style={{
        background: '#ffffff',
        borderRadius: 12,
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
      }}>
        {/* Survey Banner Header */}
        <div style={{
          background: 'linear-gradient(135deg, #0d3535 0%, #1e5e5e 100%)',
          color: '#ffffff',
          padding: '24px 28px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{
              background: 'rgba(255, 255, 255, 0.15)',
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}>
              CAWI Research Questionnaire
            </span>
            <span style={{ fontSize: 12, opacity: 0.8, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={13} /> {survey.estimatedLoi} min
            </span>
          </div>

          <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800, letterSpacing: '-0.3px' }}>
            {survey.title}
          </h1>
          <p style={{ margin: 0, fontSize: 13.5, opacity: 0.9, lineHeight: 1.5, maxWidth: 680 }}>
            {survey.description}
          </p>
        </div>

        {/* Respondent Session Badge Bar */}
        <div style={{
          padding: '10px 28px',
          background: context?.hasValidUid ? '#f0fdfa' : '#fef2f2',
          borderBottom: context?.hasValidUid ? '1px solid #ccfbf1' : '1px solid #fecaca',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          fontSize: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Respondent UID: </span>
              <strong style={{ fontFamily: 'monospace', color: context?.hasValidUid ? '#0f766e' : '#dc2626' }}>
                {context?.uid || 'Not Provided (Screening Blocked)'}
              </strong>
            </div>

            {context?.allocId && (
              <div>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Allocation ID: </span>
                <strong style={{ fontFamily: 'monospace', color: '#334155' }}>
                  {context.allocId}
                </strong>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: context?.hasValidUid ? '#10b981' : '#ef4444',
            }} />
            <span style={{ fontWeight: 600, color: context?.hasValidUid ? '#065f46' : '#991b1b' }}>
              {context?.hasValidUid ? 'Session Ready for Callback' : 'Missing Identifier'}
            </span>
          </div>
        </div>

        {/* Survey Body & Simulated Questions */}
        <div style={{ padding: '28px' }}>
          {errorMessage && (
            <div style={{
              padding: '12px 16px',
              borderRadius: 8,
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              fontSize: 13,
              marginBottom: 20,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
            }}>
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>{errorMessage}</div>
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
              Simulated Research Questions (Interactive)
            </div>

            {/* Question 1 */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
                1. Which of the following best describes your primary interaction with modern technology?
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  { value: 'tech_enthusiast', label: 'Early adopter — I actively seek out and test new platforms.' },
                  { value: 'pragmatic_user', label: 'Mainstream user — I adopt technology once proven and reliable.' },
                  { value: 'minimalist', label: 'Conservative user — I use technology strictly when required.' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 6,
                      background: q1Answer === opt.value ? '#f0fdfa' : '#f8fafc',
                      border: q1Answer === opt.value ? '1px solid #2e9fa5' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      fontSize: 13,
                      color: '#334155',
                    }}
                  >
                    <input
                      type="radio"
                      name="q1"
                      value={opt.value}
                      checked={q1Answer === opt.value}
                      onChange={() => setQ1Answer(opt.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Question 2 */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
                2. How frequently do you participate in consumer market research studies?
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  { value: 'daily', label: 'Multiple times per week' },
                  { value: 'weekly', label: 'Once every week or two' },
                  { value: 'monthly', label: 'A few times per year' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 6,
                      background: q2Answer === opt.value ? '#f0fdfa' : '#f8fafc',
                      border: q2Answer === opt.value ? '1px solid #2e9fa5' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      fontSize: 13,
                      color: '#334155',
                    }}
                  >
                    <input
                      type="radio"
                      name="q2"
                      value={opt.value}
                      checked={q2Answer === opt.value}
                      onChange={() => setQ2Answer(opt.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Question 3 - Rating scale */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
                3. How satisfied are you with the technology products you currently use? (0 = not at all, 10 = extremely satisfied)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={q3Satisfaction}
                  onChange={(e) => setQ3Satisfaction(Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#2e9fa5', cursor: 'pointer' }}
                />
                <span style={{
                  minWidth: 44,
                  textAlign: 'center',
                  fontFamily: 'monospace',
                  fontWeight: 800,
                  fontSize: 14,
                  color: '#0f766e',
                  background: '#f0fdfa',
                  border: '1px solid #99f6e4',
                  borderRadius: 6,
                  padding: '4px 8px',
                }}>
                  {q3Satisfaction}
                </span>
              </div>
            </div>

            {/* Open-ended Questions */}
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#0d9488', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Open-Ended Questions (Free Text)
                </span>
                <span style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  background: '#f5f3ff',
                  color: '#6d28d9',
                  border: '1px solid #ddd6fe',
                  padding: '1px 8px',
                  borderRadius: 10,
                }}>
                  Optional
                </span>
              </div>

              {/* Question 4 - Open ended */}
              <div style={{ marginBottom: 20 }}>
                <label htmlFor="q4-open-ended" style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
                  4. What is the single biggest factor that influences your decision when adopting a new technology product? Please explain in your own words.
                </label>
                <textarea
                  id="q4-open-ended"
                  rows={3}
                  placeholder="Type your answer here..."
                  value={q4OpenEnded}
                  onChange={(e) => setQ4OpenEnded(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 6,
                    border: '1px solid #cbd5e1',
                    fontSize: 13,
                    color: '#334155',
                    resize: 'vertical',
                    lineHeight: 1.5,
                  }}
                />
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, textAlign: 'right' }}>
                  {q4OpenEnded.length} characters
                </div>
              </div>

              {/* Question 5 - Open ended */}
              <div style={{ marginBottom: 20 }}>
                <label htmlFor="q5-open-ended" style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
                  5. Describe a recent experience where technology either exceeded or fell short of your expectations.
                </label>
                <textarea
                  id="q5-open-ended"
                  rows={3}
                  placeholder="Type your answer here..."
                  value={q5OpenEnded}
                  onChange={(e) => setQ5OpenEnded(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 6,
                    border: '1px solid #cbd5e1',
                    fontSize: 13,
                    color: '#334155',
                    resize: 'vertical',
                    lineHeight: 1.5,
                  }}
                />
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, textAlign: 'right' }}>
                  {q5OpenEnded.length} characters
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 6,
                background: '#f0fdfa',
                border: '1px solid #ccfbf1',
                fontSize: 12,
                color: '#0f766e',
              }}>
                <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  Open-ended answers are captured locally for simulation only and are <strong>not</strong> transmitted to LynkSample. Only the selected outcome triggers the callback redirect.
                </span>
              </div>
            </div>
          </div>

          {/* Outcome Simulation Dispatch Panel */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 10,
            padding: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0d3535' }}>
                  Simulate Survey Disposition &amp; Trigger Callback
                </h3>
                <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                  Select the respondent outcome to trigger a real browser redirect to LynkSample Dev.
                </div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, background: '#e2e8f0', color: '#475569', padding: '2px 8px', borderRadius: 10 }}>
                Real 302 Navigation
              </span>
            </div>

            {/* Outcome Buttons Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
            }}>
              {OUTCOMES.slice(0, 4).map((outcome) => {
                return (
                  <button
                    key={outcome.key}
                    onClick={() => handleSelectOutcome(outcome)}
                    disabled={isNavigating}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 8,
                      border: `1.5px solid ${outcome.borderColor}`,
                      background: outcome.bgColor,
                      color: '#0f172a',
                      textAlign: 'left',
                      cursor: isNavigating ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      transition: 'all 0.15s ease',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isNavigating) e.currentTarget.style.borderColor = outcome.color;
                    }}
                    onMouseLeave={(e) => {
                      if (!isNavigating) e.currentTarget.style.borderColor = outcome.borderColor;
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 800, fontSize: 14, color: outcome.color }}>
                        {outcome.label}
                      </span>
                      <ArrowRight size={14} color={outcome.color} />
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.35 }}>
                      {outcome.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Developer Diagnostics Panel ── */}
      {context && (
        <DevDebugPanel
          surveyId={survey.id}
          context={context}
          devApiUrl={devApiUrl}
          selectedOutcome={selectedOutcome || OUTCOMES[0]}
        />
      )}

      {/* ── Pre-Navigation Confirmation Modal ── */}
      <OutcomeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        outcome={selectedOutcome}
        uid={context?.uid}
        devApiUrl={devApiUrl}
        extraParams={{ surveyId: context?.surveyId }}
        onConfirm={handleConfirmCallback}
        isNavigating={isNavigating}
      />
    </div>
  );
}
